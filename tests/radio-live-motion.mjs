// Regression for an aircraft already authorized to line up. The original
// bug was visible for less than a second. Sample at display cadence.
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {directions} from "../radio/js/frequency-pilot.js";
import {takeoffTrack,TrackedAircraft} from "../radio/js/frequency-motion.js";
const yaw=(a,b)=>(b-a+540)%360-180;
let sampled=0;
for(const field of ["KSQM","KSQA","KSQT"]){
  const f=new Flight({field,mission:"touch",seed:100}),w=f.world,frame=w.frame;
  for(const [course,heading] of Object.entries({...directions,straight:frame.hdg})){
    const plane=new TrackedAircraft(w,null,{u:-frame.end-40,v:frame.center,ft:725,hdg:frame.hdg},"climb");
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
      const change=yaw(prior,plane.hdg);
      assert.ok(change>=-.03&&change<4,"Heading discontinuity at "+field+" "+plane.phase+" "+change);
      assert.ok(previous.u>=plane.p.u-.0001&&plane.p.v>=previous.v-.0001,"Backtracked");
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
console.log("Checked",sampled+num,"frames. Three fields, direct takeoff, staged line-up and live lead aircraft.");
