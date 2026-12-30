// Regression for an aircraft already authorized to line up. The original
// bug was visible for less than a second. Sample at display cadence.
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {directions} from "../radio/js/frequency-pilot.js";
import {takeoffTrack,TrackedAircraft} from "../radio/js/frequency-motion.js";
const yaw=(a,b)=>(b-a+540)%360-180;
let sampled=0;
// Both reciprocal pairs at Liberty use aprons inside the parallels.
// A left turn onto one runway is a right turn onto its neighbor.
const ends=new Set();
for(const [field,wind,seed] of [["KSQM",320,3],["KSQM",320,1],["KSQM",140,3],["KSQM",140,1],
    ["KSQX"],["KSQA"],["KSQT"]]){
  const f=new Flight({field,mission:"touch",seed:seed??100,wind}),w=f.world,frame=w.frame;
  if(field==="KSQM")ends.add(w.field.rw);
  const turn=Math.sign(frame.center-frame.hold.v);
  for(const [course,heading] of Object.entries({...directions,straight:frame.hdg})){
    const plane=new TrackedAircraft(w,null,{...frame.climbOut,hdg:frame.hdg},"climb");
    plane.move("outbound",frame.flyOut(course),39);
    let outside=false;
    for(let i=1;i<=39*20;i++){
      w.now+=.05;plane.update(.05);sampled++;
      if(outside)assert.ok(frame.outside(plane.p),field+" re-entered the Delta departing "+course);
      outside=frame.outside(plane.p);
    }
    assert.ok(outside);
    assert.ok(Math.abs(yaw(plane.hdg,heading))<.1,[field,course,plane.hdg,heading].join(" "));
  }
  for(const initial of ["lined","hold"]){
    const plane=new TrackedAircraft(w,null,{...(initial==="lined"?frame.line:frame.hold)},initial);
    let launched=false,prior=plane.hdg,previous=plane.p,delta=0;
    assert.ok(Math.abs(yaw(plane.hdg,frame.hdg))<.02||initial==="hold");
    takeoffTrack(plane,()=>{launched=true;});
    for(let i=0;i<60*25&&!launched;i++){
      w.now+=1/60;plane.update(1/60);sampled++;
      const change=turn*yaw(prior,plane.hdg);
      assert.ok(change>=-.03&&change<4,"Heading discontinuity at "+field+" "+plane.phase+" "+change);
      assert.ok(previous.u>=plane.p.u-.0001&&turn*(plane.p.v-previous.v)>=-.0001,"Backtracked at "+field+" "+w.field.rw);
      if(plane.phase==="rolling"){
        assert.ok(Math.abs(plane.p.v-frame.center)<.01);
        assert.ok(Math.abs(yaw(plane.hdg,frame.hdg))<.02);
        const travel=previous.u-plane.p.u;
        assert.ok(travel>=delta-.002,["Slowed during takeoff",field,initial,i,travel,delta,plane.age,launched].join("/"));
        delta=travel;
      }
      prior=plane.hdg;previous=plane.p;
    }
    assert.ok(launched);
    assert.equal(plane.phase,"rolling");
  }
}
assert.deepEqual([...ends].sort(),["14L","14R","32L","32R"]);
// This must also be true on the actual two-way Tower exchange rather
// than just the path constructor.
const flight=new Flight({field:"KSQM",seed:100,mission:"touch"});
const w=flight.world,a=w.departingLead;
let last=a.p.u,num=0,until=0;
const phases=new Set();
while(w.now<36){
  flight.tick(1/60);
  if(w.air.active&&w.now>=until)w.air.finish(w.air.active.serial);
  const line=w.air.take();
  if(line)until=w.now+w.air.duration(line);
  assert.ok(last>=a.p.u-.001);
  assert.ok(Math.abs(yaw(a.hdg,w.frame.hdg))<.02);
  assert.ok(Math.abs(a.p.v-w.frame.center)<.01);
  phases.add(a.phase);
  last=a.p.u;num++;
}
assert.deepEqual([...phases],["lined","rolling","climb","outbound"]);
console.log("Checked",sampled+num,"frames. Four fields, direct takeoff, staged line-up and live lead aircraft.");
