// Run with node tests/radio-live-flights.mjs. Drive the same clock and half-duplex
// receiver as the page, including time spent talking and listening.
import assert from "node:assert/strict";
import {Flight,frequencyFields,available,directions} from "../radio-live/flight.js";
import {frequencyTakes} from "../radio/data/frequency-audio.js";

function pilot(options,idle=0){
  const flight=new Flight(options,idle>0),w=flight.world,air=w.air;
  const heard=[],phases=new Set(),seen=new Set(),stations=new Set();
  let end=0,checkAt=0;
  function advance(t=.25){
    while(t>.001&&!w.done){
      const delta=Math.min(.25,t);
      t-=delta;
      flight.tick(delta);
      if(!phases.has(w.own.phase)||w.now>=checkAt){
        checkAt=w.now+1;
        const occupied=[w.own,...w.planes.values()].filter(p=>["lined","entering","rolling","rollout","stopped","braking"].includes(p.phase));
        assert.ok(occupied.length<=1,"Conflicting runway occupancy "+occupied.map(a=>a.id+" "+a.phase));
        if(occupied.length)assert.equal(w.runway,occupied[0].id);
        if(["hold","clear"].includes(w.own.phase))assert.ok(Math.abs(w.own.p.v-w.frame.center)>27);
        if(w.own.phase==="entering"){
          const h=flight.help();
          if(w.takingOff){
            assert.match(h.title,/Departing/i);
            assert.equal(h.detail.includes("Tower cleared"),!!w.field.tower);
          }else{
            assert.ok(w.field.tower);
            assert.equal(h.title,"Line up and wait");
          }
        }
        if(w.own.phase==="lined")assert.ok(!w.own.track&&Math.abs(w.own.p.v-w.frame.center)<.02);
        for(const a of [w.own,...w.planes.values()])assert.ok([a.p.ft,a.p.u,a.p.v,a.hdg].every(Number.isFinite),a.phase);
      }
      phases.add(w.own.phase);
      if(air.active&&w.now>=end)air.finish(air.active.serial);
      const q=air.take();
      if(!q)continue;
      assert.equal(w.station,q.station);
      assert.ok(frequencyTakes[w.field.id+"/"+q.key],q.key);
      if(!w.field.tower)assert.ok(!q.own&&q.who);
      if(q.key.startsWith("tower.lineup-"))assert.equal(w.runway,null);
      if(q.who)assert.equal(w.planes.get(q.who.id)?.actor,q.who);
      if(q.own)assert.ok(!flight.monitoring);
      assert.ok(!air.key()&&!air.take());
      heard.push(q);
      end=w.now+air.duration(q);
    }
  }
  function until(fn,limit=180){
    const start=w.now;
    while(!fn()&&w.now-start<limit&&!w.done)advance();
    assert.ok(fn(),"Waiting for "+fn);
  }
  function send(text=flight.help().example,{issue=false,voice=false}={}){
    assert.ok(text,"No example for "+w.need+" at "+w.own.phase);
    assert.ok(air.key(),"Channel busy");
    advance(Math.min(5,text.split(" ").length*.235));
    const result=flight.send(text,{voice});
    assert.equal(!!result.issue,issue,[text,result.hint,w.need,w.own.phase].join(" / "));
    assert.ok(!air.keyed);
    return result;
  }
  function join(){
    if(!idle)return;
    advance(idle);
    assert.equal(w.own.phase,"observer");
    assert.ok(!w.done&&w.now>=idle);
    assert.ok(heard.every(q=>!q.own));
    if(idle>300){
      assert.ok(heard.length>idle/(w.station==="ground"?42:23),heard.length+" calls in "+idle+" seconds");
      assert.ok(heard.at(-1).time>idle-134);
    }
    until(()=>flight.canJoin&&!air.busy,260);
    const traffic=[...w.planes.values()];
    assert.ok(flight.join());
    assert.deepEqual([...w.planes.values()],traffic);
  }
  function complete(){
    let next=w.now+.4;
    const start=w.now;
    while(!w.done&&w.now-start<1600){
      advance();
      if(air.busy||w.pending||w.done||w.now<next)continue;
      if(w.need==="tune"){assert.ok(flight.changeStation(w.station==="ground"?"tower":"ground"));continue;}
      const go=flight.mission.around&&!flight.pilotFinalGo&&w.own.phase==="final";
      if(w.need==="listen"&&!w.question&&!go)continue;
      if(w.need==="departure"&&!w.field.tower&&(w.blocked||w.ahead))continue;
      seen.add(w.need);stations.add(w.station);
      send();next=w.now+.9;
    }
    assert.ok(w.done&&!w.done.incomplete,"Unfinished "+JSON.stringify([w.need,w.own.phase,w.notes.slice(-2)]));
  }
  return {flight,w,air,heard,phases,seen,stations,advance,until,send,complete,join};
}
const seeds=process.env.LIVE_SEEDS?.split(",").map(Number)||[100,101,148];
let flown=0,failures=0;
for(const f of frequencyFields)for(const m of available(f.id))for(const seed of seeds){
  const opts={field:f.id,seed,mission:m.id,direction:f.tower?directions[seed%directions.length]:"straight"};
  const sim=pilot(opts,seed===148?193:0);
  try{
    sim.join();
    sim.complete();
    assert.equal(sim.flight.goalResult,"met",sim.flight.outcome+" / "+JSON.stringify(sim.flight.maneuvers));
    assert.equal(sim.w.retries,0);
    if(f.tower&&m.start==="ramp")assert.deepEqual([...sim.stations],["ground","tower"]);
    flown++;
  }catch(e){
    failures++;
    if(failures<15)console.error(opts.field,m.id,seed,Math.round(sim.w.now),e.message.slice(0,260));
    if(process.env.DEBUG)throw e;
  }
}
console.log(flown,"complete flights,",failures,"failures");
assert.equal(failures,0);
for(const field of ["KSQM","KSQA","KSQT"])for(const mission of ["touch","arrival","pattern"]){
  const sim=pilot({field,seed:100,mission},1800);
  sim.join();
  sim.complete();
  assert.equal(sim.flight.goalResult,"met");
}
console.log("All 9 half-hour listening sessions joined and completed.");
