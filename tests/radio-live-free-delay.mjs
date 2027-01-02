// node tests/radio-live-free-delay.mjs
// Ordinary free flights, actual clip lengths, no injected traffic or
// artificial runway releases. A hold always precedes a queue update.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedFlight,recordedSeconds} from "./radio-live-duration.mjs";
import {queuedAhead} from "../radio-live/departure-queue.js";

import {spellString} from "../radio/js/callsign.js";

const voices=recordedFlight(9);
const body=voices.tail.slice(1);
const id="November "+spellString(body);
const wrong=spellString((body.startsWith("8")?"7":"8")+body.slice(1));
function startFlight(field,start,seed,wind=320,rate=1){
  const s=pilot({mission:"free",field,start,seed,wind,...voices,direction:"north"});
  const {w,air}=s;
  air.duration=q=>recordedSeconds(w,q,rate);
  s.gap=()=>!air.busy&&!w.pending&&!air.pendingCorrection();
  s.wait=need=>s.until(()=>s.gap()&&w.need===need);
  s.talk=words=>s.send(words+", "+id,{voice:true});
  s.held=()=>{
    assert.equal(w.own.phase,"hold");
    assert.ok(!w.takingOff&&!w.own.track&&w.runway!=="own"&&w.slot!=="own");
  };
  s.launch=()=>{
    s.drive(w=>w.need==="takeoff");
    assert.ok(!w.blocked&&!w.takingOff&&w.slot==="own");
    assert.equal(s.send().act,"takeoff");
    assert.ok(w.takingOff&&w.runway==="own");
  };
  s.drive(w=>w.need==="departure");
  assert.equal(w.tuned,"tower");
  s.held();
  return s;
}

// A ready report with a question still needs a valid arrival at the
// hold point. The prior departure takes priority over this aircraft.
for(const [field,start,seed,question,key] of [
  ["KSQX","hold",4,"What number are we for departure?","queueSecond"],
  ["KSQM","hold",1,"Are we next?","queueLanding"],
  ["KSQX","ramp",4,"How long is the wait?","queueEstimate"],
  ["KSQM","ramp",22,"Any idea how much longer?","queueEstimate"]
]){
  const s=startFlight(field,start,seed),{w,flight,air}=s;
  const report=flight.help().example+" "+question;
  for(const voice of [false,true]){
    assert.ok(w.preview(report.replace("three two","one four"),voice).issue);
    assert.ok(w.preview(report.replace(spellString(body),wrong),voice).issue);
    assert.equal(w.preview(report,voice).act,"depart");
    assert.ok(!w.readyInquiry&&!w.departureQuery);
  }
  s.send(report,{voice:true});
  s.wait("hold");s.held();
  assert.match(air.lastOwn.text,/hold short/i);
  assert.ok(!w.departureQuery);
  s.send();
  s.until(()=>air.active?.own&&/tower\.queue/.test(air.active.key));
  assert.equal(air.active.key,"tower."+key);
  if(key==="queueSecond")assert.ok(queuedAhead(w));
  if(key==="queueLanding")assert.equal(w.ahead?.phase,"final");
  s.held();
  s.until(()=>s.gap()&&w.waiting);
  assert.ok(w.departureQuery&&!w.readyInquiry);
  s.launch();
}

// A pilot need not ask. Tower can check once during a sustained delay.
// A change of departure direction affects the actual release.
for(const [field,start,seed] of [["KSQM","hold",1],["KSQX","ramp",1]]){
  const s=startFlight(field,start,seed),{w,air}=s;
  s.drive(w=>w.need==="hold");
  s.send();
  const at=w.now;
  s.until(()=>air.active?.own&&w.need==="sequenceReady");
  assert.ok(w.now>at+12&&!w.departureQuery&&(w.blocked||w.arrivalSoon()));
  assert.match(air.active.text,/ready when I call/i);
  s.wait("sequenceReady");s.held();
  for(const voice of [false,true]){
    const opposite=w.field.side==="left"?"right":"left";
    for(const phrase of ["ready now northbound and southbound","ready for "+opposite+" closed traffic","we didn't say we're ready"])
      assert.ok(w.preview(id+", "+phrase,voice).issue,phrase);
    assert.equal(w.preview(id+", ready now if we can finish our checks",voice).act,"askTime");
  }
  if(field==="KSQM"){
    assert.equal(w.depart,"closed");
    assert.equal(s.talk("Ready now, request northbound departure").act,"queueReady");
    assert.equal(w.depart,"north");
  }else{
    assert.equal(s.talk("Negative, we need some extra time").act,"askTime");
    s.wait("timeNeeded");s.held();
    assert.equal(s.talk("About a minute, we'll advise when ready").act,"more");
    s.wait("departure");s.advance(110);s.held();
    assert.ok(!w.waiting&&!w.depart&&w.need==="departure");
  }
  s.launch();
  assert.equal(s.heard.filter(q=>q.own&&/ready when I call/i.test(q.text)&&!q.repeat).length,1);
}

// A queue question alone never satisfies the hold. A complete readback
// and question can share a transmission, even before Help mentions one.
{
  const s=startFlight("KSQX","hold",4),{w,flight,air}=s;
  s.drive(w=>w.need==="hold");
  const hold=flight.help().example;
  for(const voice of [false,true]){
    assert.equal(w.preview(id+", what number are we?",voice).act,"repeat");
    for(const question of ["What number are we for departure?","Are we next?","How long is the delay?"]){
      const text=hold+" "+question;
      assert.ok(w.preview(text,voice).inquiry);
      assert.ok(w.preview(text.replace("three two right","three two left"),voice).issue);
      assert.ok(w.preview(text.replace("three two right","three two"),voice).issue);
    }
  }
  assert.equal(s.send(hold+" What number are we?",{voice:true}).act,"hold");
  s.until(()=>air.active?.own&&/tower\.queue/.test(air.active.key));
  assert.match(air.active.text,queuedAhead(w)?/number two/i:/number one/i);
  s.until(()=>s.gap()&&w.waiting);s.held();
  assert.equal(s.talk("We'll be ready when you call").act,"queueReady");
  s.until(()=>s.gap()&&w.waiting);s.held();
  s.launch();
}

// Extra time before and after the hold readback. Saying “not ready”
// does not surrender the hold requirement, or buy a timed clearance.
for(const when of ["before","with","after","estimate"]){
  const s=startFlight("KSQX","hold",1),{w,air,flight}=s;
  s.drive(w=>w.need==="hold");
  const hold=flight.help().example;
  if(when==="before"){
    assert.equal(s.talk("Not ready").act,"more");
    s.wait("hold");s.held();
    assert.ok(w.standby);
    assert.match(air.lastOwn.text,/hold short.*advise when ready/i);
    s.send();
  }else if(when==="estimate"){
    assert.equal(s.send(hold+" We need another minute.",{voice:true}).act,"more");
  }else{
    if(when==="after")s.send();
    const tx=when==="after"?id+", not ready":hold+" We're not quite ready.";
    assert.equal(s.send(tx,{voice:true}).act,"askTime");
    s.wait("timeNeeded");s.held();
    assert.equal(s.talk("Another thirty seconds").act,"more");
  }
  s.wait("departure");s.advance(100);s.held();
  assert.ok(!w.waiting&&!w.standby&&!w.depart&&w.need==="departure");
  s.launch();
}

// An offer to wait isn't an acceptance of an immediate departure.
{
  const s=startFlight("KSQM","ramp",10),{w}=s;
  s.drive(w=>w.need==="immediate");
  for(const voice of [false,true]){
    for(const phrase of ["we can wait","we'll wait","we can hold","we're not sure"])
      assert.equal(w.preview(id+", "+phrase,voice).can,false,phrase);
    for(const phrase of ["ready for our checklist","ready for the run-up"])
      assert.ok(w.preview(id+", "+phrase,voice).issue,phrase);
    for(const phrase of ["yes, no problem","we're good to go","we're all set"])
      assert.equal(w.preview(id+", "+phrase,voice).can,true,phrase);
  }
  assert.equal(s.talk("We can wait").can,false);
  s.wait("hold");s.held();
  s.send();
  s.wait("departure");s.held();
  s.launch();
}

// An open runway should not acquire a delay just because the student
// asked about one. A fast first departure gets regular ATC handling.
{
  const s=startFlight("KSQM","ramp",1),{flight,w}=s;
  s.send(flight.help().example+" How long is the delay?",{voice:true});
  s.wait("takeoff");
  assert.ok(!w.waiting&&!w.departureQuery&&!s.heard.some(q=>q.own&&q.key.startsWith("tower.queue")));
  s.launch();
}
console.log("Free-flight delays passed at both ramps and hold points, with live traffic, unprompted updates and fresh ready reports.");
