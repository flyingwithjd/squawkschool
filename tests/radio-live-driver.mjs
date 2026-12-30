// The same clock, half-duplex channel, and flight controls as the page.
// Audio completes at simulated key-up. Nothing teleports between phases.
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {takeFor} from "../radio-live/channel.js";

// Most paired exchanges share a suffix. The rest have a distinct
// pilot reply, e.g. a pilot reads back the issued departure direction.
export const readbacks={radar:"copy",release:"out",enterSouth:"enter",cancel:"hold",holdLine:"hold",contact:"clear",askRunup:"needRunup",north:"northRead",south:"southRead",
  wind0:"trafficThanks",wind1:"trafficThanks",wind2:"trafficThanks"};

export function pilot(options,idle=0){
  const flight=new Flight(options,idle>0),w=flight.world,air=w.air;
  const heard=[],phases=new Set(),seen=new Set(),stations=new Set();
  let end=0,checkAt=0;
  function advance(t=.25){
    assert.ok(Number.isFinite(t)&&t>=0,"Invalid duration in "+w.own.phase);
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
      assert.equal(w.tuned,q.station);
      if(/frequency change approved/i.test(q.text)){
        const a=q.own?w.own:w.planes.get(q.target||q.who?.id);
        assert.ok(a&&w.frame.outside(a.p),q.key+" inside the Delta at "+(a&&w.frame.range(a.p))+" NM");
      }
      assert.ok(takeFor(w.field,q.key,q),q.key);
      if(!w.field.tower)assert.ok(!q.own&&q.who);
      if(q.key.startsWith("tower.lineup-"))assert.equal(w.runway,null);
      if(q.who)assert.equal(w.planes.get(q.who.id)?.actor,q.who);
      if(q.own)assert.ok(!flight.monitoring);
      assert.ok(!air.key()&&!air.take());
      heard.push(q);
      // Tuning into a transmission already in progress only plays
      // the remainder. Match the live receiver's playback clock.
      end=w.now+Math.max(.05,(q.seconds??air.duration(q))-(q.offset||0));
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
      // Quiet fields have fewer movements. Check the entire recording
      // for dead air, including the gaps before the first and last calls.
      const ground=w.station==="ground",quiet=w.field.density==="quiet";
      const period=quiet?(ground?65:32):(ground?42:23);
      const maxGap=quiet?(ground?400:280):(ground?260:155);
      assert.ok(heard.length>idle/period,heard.length+" calls in "+idle+" seconds");
      const times=[0,...heard.map(q=>q.time),idle];
      for(let i=1;i<times.length;i++)assert.ok(times[i]-times[i-1]<maxGap,"Stalled "+w.station+" after "+times[i-1]);
    }
    until(()=>flight.canJoin&&!air.busy,260);
    const traffic=[...w.planes.values()];
    assert.ok(flight.join());
    assert.deepEqual([...w.planes.values()],traffic);
  }
  function drive(stop,select,limit=1700){
    const start=w.now;
    let next=start+.4;
    while(!w.done&&w.now-start<limit){
      advance();
      if(air.busy||w.pending||w.done||w.now<next)continue;
      if(stop(w,flight))return;
      if(w.need==="tune"){assert.ok(flight.changeStation(w.handoff));continue;}
      const go=flight.mission.around&&!flight.pilotFinalGo&&w.own.phase==="final";
      if(w.need==="listen"&&!w.question&&!go)continue;
      if(w.need==="departure"&&!w.field.tower&&(w.blocked||w.ahead))continue;
      seen.add(w.need);stations.add(w.station);
      send(select?.(w,flight.help(),flight));next=w.now+.9;
    }
    assert.ok(stop(w,flight),"Unfinished "+JSON.stringify([w.seed,w.need,w.own.phase,w.notes.slice(-2)]));
  }
  function complete(){drive(w=>w.done&&!w.done.incomplete);}
  return {flight,w,air,heard,phases,seen,stations,advance,until,send,drive,complete,join};
}
