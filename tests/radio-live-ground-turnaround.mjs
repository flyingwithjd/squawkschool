// node tests/radio-live-ground-turnaround.mjs
// Keep a student listening on Ground past the original scheduled visits.
// A fresh taxi request can arrive while the returning pilot is still on
// the apron. Fly both clearances with the recorded transmission lengths.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {localRunway} from "../radio/data/frequency-calls.js";
import {pilotIDs} from "../radio-live/contacts.js";

const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
let sessions=0,returns=0;
for(const field of ["KSQM","KSQX"])for(const wind of field==="KSQM"?[140,320]:[320])for(const seed of [1,3]){
  const {flight,w,air,advance,send,drive,until,heard}=pilot({field,mission:"free",start:"ramp",seed,wind});
  air.duration=q=>recordedSeconds(w,q);
  const {frame:f,traffic}=w,origin={...w.own.p},parked=new Map();
  const leave=traffic.leave.bind(traffic),tick=flight.tick.bind(flight);
  traffic.leave=(a,...args)=>{
    if(a.phase==="parking")parked.set(a.id,{...a.p});
    return leave(a,...args);
  };
  const seen=new Set();
  flight.tick=dt=>{
    tick(dt);
    for(const a of w.planes.values()){
      if(!a.fromStand||!["ramp","taxi","runup","joining"].includes(a.phase))continue;
      if(!seen.has(a)){
        assert.equal(a.phase,"ramp");
        assert.equal(w.own.phase,"ramp");
        assert.equal(w.need,"ramp");
        assert.ok(distance(a.p,parked.get(a.id))<.01,"Moved to a different stand");
        assert.ok(distance(a.p,f.visitorPark.at(-1))<.01);
        seen.add(a);
      }
      assert.equal(a.p.ft,0);
      assert.ok(Math.abs(a.p.v-f.center)>27,"Taxi encroached on the runway");
      if(field==="KSQX")assert.ok(f.toChart(a.p).u>f.secondary.east+25,"Crossed another runway");
      for(const b of [w.own,...w.planes.values()])if(b!==a&&b.p.ft<10)
        assert.ok(distance(a.p,b.p)>=15,[field,w.field.rw,w.now,a.id,b.id].join(" "));
      if(field==="KSQM")assert.ok(distance(w.own.p,origin)<.01,"Student left a blocked apron");
    }
  };
  advance(2700);
  assert.equal(w.tuned,"ground");
  assert.equal(w.calls,0);
  assert.ok(seen.size>=2,"No more departing pilots");
  assert.ok(heard.some(q=>q.who&&q.time>w.now-500),w.field.rw+" Ground went silent");
  let visitor;
  until(()=>!air.busy&&(visitor=[...w.planes.values()].find(a=>a.fromStand&&a.phase==="ramp")),1200);
  const start=visitor.appeared;
  assert.equal(send(flight.help().example).act,"groundStart");
  let held=false;
  drive(w=>w.need==="departure",(w,h)=>{
    if(w.need==="surfaceHold"){
      held=true;
      assert.ok(!w.own.track&&distance(w.own.p,origin)<.01);
    }
    return h.example;
  },1200);
  if(field==="KSQM")assert.ok(held,"Ground did not protect the departing visitor");
  assert.equal(w.own.phase,"hold");
  assert.equal(w.tuned,"tower");
  assert.equal(w.retries,0);
  const calls=heard.filter(q=>q.time>=start&&q.who?.id===visitor.id&&q.station==="ground");
  assert.ok(calls[0]?.text.includes(pilotIDs(visitor.actor).full));
  const readbacks=calls.map(q=>q.instruction.split(".").at(-1));
  assert.deepEqual(readbacks.slice(-3),["runup","checked","bayExit"]);
  const last=calls.at(-1).text;
  for(const expected of [localRunway(w.field),w.field.taxiway,w.field.hold,"Tower"])
    assert.ok(last.includes(expected),last);
  sessions++;
  returns+=seen.size;
}
console.log({sessions,returns});
