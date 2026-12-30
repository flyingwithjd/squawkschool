// Use the recording lengths, not a word-count estimate. The original
// Bonanza readback timed out while the *controller* recording was playing.
import assert from "node:assert/strict";
import {pilot,readbacks} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

let sessions=0,checked=0,crossings=0,furthest=0,nearestRelease=Infinity,signoffs=0;
function listen(seed,mission,rate,seconds){
  const s=pilot({field:"KSQM",mission,seed},1);
  const {w,air,heard}=s;
  air.duration=q=>recordedSeconds(w,q,rate);
  const take=air.take.bind(air),crossing=new Set();
  air.take=()=>{
    const q=take();
    if(q&&/\.fromTower\.enter(?:South)?$/.test(q.key)){
      assert.ok(!crossing.size,"Two simultaneous crossing clearances");
      crossing.add(q.target);
    }
    const a=q&&w.planes.get(q.target||q.who?.id);
    if(q?.key.endsWith(".toTower.out")&&!a.gate?.liberty)assert.ok(crossing.delete(q.who.id));
    if(q?.key.endsWith(".toTower.overhead")){
      assert.equal(a.phase,"overhead");
      assert.equal(a.p.ft,2500);
      furthest=Math.max(furthest,w.frame.range(a.p));
    }
    if(q&&/\.(?:from|to)Tower\.out$/.test(q.key)){
      const d=w.frame.range(a.p);
      assert.ok(d>w.field.delta.radius,q.key+" at "+d+" NM");
      if(a.gate?.liberty){
        assert.equal(a.phase,"departStrip");
        assert.ok(a.p.u<-w.frame.end);
      }else{
        assert.equal(a.phase,"overhead");
        assert.equal(w.frame.relative(a.p).z>0,a.southbound);
      }
      nearestRelease=Math.min(nearestRelease,d);
      if(q.target)signoffs++;
    }
    return q;
  };
  s.advance(seconds);
  // Follow even a clearance issued in the last second to its readback
  // and sign-off. A pilot in a holding turn can take another full orbit.
  const count=heard.length,open=[...crossing];
  s.advance(22);
  if(open.length)s.until(()=>open.every(id=>!crossing.has(id)),244);
  const ids=heard.map(q=>q.instruction??q.key);
  for(const [i,key] of ids.slice(0,count).entries()){
    const m=/^(tr-\w+)\.from(\w+)\.(\w+)$/.exec(key);
    const at=heard[i].time;
    if(!m||m[3]==="roger")continue;
    const [,id,station,call]=m;
    const hint=[seed,mission,rate,Math.round(at),key].join(" ");
    assert.equal(ids[i+1],id+".to"+station+"."+(readbacks[call]??call),hint);
    assert.ok(heard[i+1].time-at<=air.duration(heard[i])+2,hint);
    checked++;
    if(!["enter","enterSouth"].includes(call))continue;
    const later=ids.slice(i+1).filter(q=>q.startsWith(id+".")).slice(0,5);
    assert.deepEqual(later,["toTower.enter","toTower.overhead","fromTower.roger","fromTower.out","toTower.out"].map(q=>id+"."+q),hint);
    crossings++;
  }
  if(seed===32&&mission==="vectors"){
    const i=ids.indexOf("tr-bonanza.fromTower.enter");
    assert.ok(i>=0&&heard[i].time<60);
    assert.match(heard[i].text,/^November Five Two Eight Eight Bravo,/i);
    assert.match(heard[i+1].text,/at or above two thousand five hundred, report midfield, November Five Two Eight Eight Bravo/i);
  }
  sessions++;
}
const seeds=new Set([32,...Array.from({length:Number(process.env.SEEDS||7)},(_,i)=>i)]);
for(const rate of [.8,.9,1,1.1])for(const mission of ["pattern","vectors"])for(const seed of seeds)
  listen(seed,mission,rate,Number(process.env.DUR||1200));
assert.ok(checked>0&&crossings>0&&signoffs>0);
assert.ok(furthest<.6,"Delayed midpoint report at "+furthest+" NM");
// With a student blocking the apron, the last pilot used to land
// after 20–30 minutes. Tower and CTAF then stayed silent indefinitely.
// Wait twice, flying a complete sortie between the two stops.
let resumed=0;
for(const [field,start,seed] of [["KSQM","ramp",3],["KSQX","hold",1],
  ["KSQT","ramp",4],["KSQA","hold",2]]){
  const s=pilot({field,start,seed,mission:"free"}),{flight,w,air,heard}=s;
  air.duration=q=>recordedSeconds(w,q);
  const {traffic}=w,spawn=traffic.spawn.bind(traffic);
  let flying=false,returning=false;
  traffic.spawn=(actor,p,phase)=>{
    if(traffic.visits.get(actor.id)?.parked){
      if(flying&&w.own.phase!=="ramp")returning=true;
      assert.equal(p.ft,0,"Parked aircraft reappeared in flight");
      if(field==="KSQM"){
        const stand=w.frame.toChart(p),ramp=w.frame.toChart(w.frame.ramp);
        const visitor=w.frame.toChart(w.frame.visitorPark.at(-1));
        const at=q=>Math.hypot(stand.u-q.u,stand.v-q.v)<.01;
        assert.ok(at(ramp)||at(visitor),"Visitor moved to the wrong stand or opposite apron");
      }
    }
    return spawn(actor,p,phase);
  };
  const wait=()=>{
    const phase=w.own.phase;
    if(w.field.tower&&w.tuned!=="tower")assert.ok(flight.changeStation("tower"));
    s.advance(2600);
    assert.equal(w.own.phase,phase);
    assert.ok(heard.some(q=>q.who&&q.time>w.now-420),field+" went silent on "+w.tuned);
    if(w.tuned!==w.station)assert.ok(flight.changeStation(w.station));
  };
  wait();
  flying=true;
  s.drive(w=>w.parkings>0,undefined,2100);
  assert.ok(returning,field+" failed to resume departures");
  flying=false;
  wait();
  resumed++;
}
console.log({sessions,checked,crossings,furthestReportNM:furthest,signoffs,nearestReleaseNM:nearestRelease,resumed});
