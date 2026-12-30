// Run with node tests/radio-live-runup-return.mjs. From an actual
// landing, request the bay rather than taxiing straight to the hold.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {ends} from "../radio-live/runways.js";
import {localRunway} from "../radio/data/frequency-calls.js";

const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
function watch(s){
  const {flight,w}=s,f=w.frame;
  const tick=flight.tick.bind(flight);
  let previous=w.own.p,parallel=false;
  flight.tick=dt=>{
    tick(dt);
    const p=w.own.p;
    assert.equal(p.ft,0);
    assert.ok(Math.abs(p.v-f.center)>27,"Entered the runway");
    assert.ok(distance(previous,p)<5,"Jumped on the taxiway");
    if(p.u>f.exit.u+28&&p.u<f.bayPath[0].u-10){
      assert.ok(Math.abs(p.v-f.lane)<.01,"Missed the parallel");
      parallel=true;
    }
    for(const a of w.planes.values())if(a.p.ft<10)
      assert.ok(distance(p,a.p)>=15,[w.field.short,w.now,w.own.phase,a.id,a.phase].join(" "));
    previous=p;
  };
  return ()=>{flight.tick=tick;return parallel;};
}

for(const field of ["KSQA","KSQT","KSQM"])for(const {heading:wind,rw,via} of ends[field]){
  const s=pilot({mission:"free",field,start:"arrival",wind,seed:via==="B"?3:1});
  const {w,air,flight}=s,f=w.frame,tower=w.field.tower;
  assert.equal(w.field.rw,rw);
  air.duration=q=>recordedSeconds(w,q);
  s.drive(w=>w.need==="clear");
  assert.equal(w.own.phase,"clear");
  const observed=watch(s);
  const direct=flight.help().alternative;
  assert.equal(w.preview(direct).act,tower?"taxiBack":"returnToHold");
  const request=direct.replace("for departure","to the run-up area");
  const wrongHand=w.field.entryHand==="left"?"right":"left";
  for(const voice of [false,true])
    assert.equal(w.preview(request,voice).act,tower?"taxiBack":"toBay",request);
  for(const bad of [request.replace(localRunway(w.field),"Runway one eight"),
    request.replace(w.field.exit,tower?"Charlie":"Alpha Four"),
    request.replace("to the run-up area","to the ramp and run-up area"),
    request.replace("to the run-up area","past the run-up area")])
    assert.ok(w.preview(bad).issue,bad);
  if(tower){
    assert.ok(w.preview(request.replace("request taxi","taxiing")).issue);
    const progressive=wind===140;
    s.send(progressive?request.replace("request taxi","request progressive taxi"):request);
    s.drive(w=>w.need==="bay");
    const lane=w.field.taxiway;
    assert.match(w.air.lastOwn.text,new RegExp("taxi to the run-up area via "+lane,"i"));
    const r=flight.help().example;
    assert.equal(w.preview(r.replace(lane,w.field.entryHand+" on "+lane)).act,"toBay");
    for(const bad of [wrongHand+" on "+lane,lane+", "+w.field.hold,lane+", ramp",lane==="Alpha"?"Bravo":"Alpha"])
      assert.ok(w.preview(r.replace(lane,bad)).issue,bad);
    assert.equal(w.legs,0);
    assert.ok(distance(w.own.p,f.exit)<.01);
    s.send(r);
  }else{
    for(const bad of ["via Bravo","on Bravo","via "+w.field.hold,wrongHand+" on Alpha"])
      assert.ok(w.preview(request.replace("via Alpha",bad)).issue,bad);
    assert.ok(w.preview(request.replace("taxiing","request taxi")).issue);
    s.send(request.replace("via Alpha",w.field.entryHand+" on Alpha"));
  }
  s.drive(w=>w.need==="runupReady");
  assert.ok(distance(w.own.p,f.bayPath[24])<.01);
  assert.equal(w.legs,1);
  assert.equal(w.parkings,0);
  assert.equal(w.own.phase,"runup");
  assert.equal(w.tuned,tower?"ground":"ctaf");
  assert.match(flight.help().example,/run-up/i);
  if(tower){
    s.send(flight.help().alternative);
    s.drive(w=>w.need==="runupReady");
    assert.equal(w.air.lastOwn.instruction,"ground.bayWait");
  }
  s.advance(12);
  assert.ok(distance(w.own.p,f.bayPath[24])<.01);
  s.drive(w=>w.need==="departure");
  assert.ok(observed());
  assert.equal(w.legs,1);
  assert.equal(w.retries,0);
  assert.equal(w.tuned,tower?"tower":"ctaf");
  assert.equal(w.own.phase,"hold");
  assert.ok(distance(w.own.p,f.hold)<.01);
  if(tower)assert.ok(s.seen.has(wind===140?"second":"bayExit"));
  else assert.ok(s.heard.every(q=>!q.own));
  s.drive(w=>w.parkings===1);
  assert.equal(w.legs,2);
}

// Join while the pilot on the apron is waiting to announce a taxi.
// Yield at the exit, then follow on the parallel once the route is free.
for(const bay of [false,true]){
  const s=pilot({mission:"taxi-in",field:"KSQA",wind:240,seed:5},120);
  const {w,air,flight}=s;
  air.duration=q=>recordedSeconds(w,q);
  s.join();
  s.drive(w=>w.need==="clear");
  const other=[...w.planes.values()].find(a=>a.phase==="ramp");
  assert.ok(other);
  const orig=flight.help().example;
  const request=orig.split(", taxi")[0]+", taxiing via Alpha to the run-up area, Butler County.";
  const observed=watch(s);
  s.send(bay?request:orig);
  assert.ok(w.taxiQueue);
  s.until(()=>other.phase==="taxi");
  assert.equal(w.own.phase,"clear");
  assert.ok(distance(w.own.p,w.frame.exit)<.01);
  if(bay){
    s.drive(w=>w.need==="runupReady",undefined,300);
    assert.equal(w.own.phase,"runup");
    assert.ok(observed());
  }else{
    s.complete();
    assert.equal(w.own.phase,"parked");
    assert.equal(flight.goalResult,"met");
  }
}
console.log("Return to run-up passed on all eight local runway ends, including progressive and shared taxiways.");
