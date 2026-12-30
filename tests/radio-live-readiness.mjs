// Check the words the pilot used before Tower offers or releases a
// departure slot. A student can call early and then report ready later.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

const full="November Eight One Six Charlie Mike";
const delayed=["almost ready for departure","nearly ready","just about ready to go","getting ready",
  "we're not yet ready","we aren’t quite ready","we'll be ready for departure in a minute",
  "we should be ready shortly","we need another thirty seconds to be ready",
  "we’ll call you when we’re ready","will report ready","ready to go in thirty seconds",
  "ready shortly","ready for departure in two","ready after our run-up",
  "ready as soon as the checklist is done","ready once checks are complete"];
const ready=["ready","ready to go","ready for immediate departure","ready for takeoff",
  "ready for departure in sequence","we’re ready when you are","ready if you are",
  "run-up complete, ready to go","ready for departure, ready to copy"];
for(const [field,seed] of [["KSQX",9],["KSQM",9],["KSQM",27]]){
  const s=pilot({field,mission:"departure",seed,wind:320,tail:"N816CM"});
  const {flight,w,air}=s;
  air.duration=q=>recordedSeconds(w,q);
  const report=flight.help().example.replace(w.cs.fullSpoken,full+", student pilot");
  const call=phrase=>report.replace("ready for departure",phrase);
  for(const voice of [false,true]){
    for(const phrase of delayed){
      const choice=w.preview(call(phrase),voice);
      assert.equal(choice.act,"more",phrase+" / "+choice.hint);
      assert.ok(choice.studentPilot);
    }
    for(const phrase of ready)assert.equal(w.preview(call(phrase),voice).act,"depart",phrase);
    for(const phrase of ["ready to copy","ready to taxi","ready for instructions"])
      assert.ok(w.preview(call(phrase),voice).issue,phrase);
    const radar=w.preview(call("ready to copy")+", request flight following",voice);
    assert.ok(radar.act==="requestRadar"&&radar.waiting);
    assert.equal(w.preview(call("not ready")+", request flight following",voice).act,"more");
    const later=call("almost ready");
    for(const wrong of [later.replace(full,"November Six Charlie Mike"),
      later.replace("Tower","Ground"),later.replace("three two","one four")])
      assert.ok(w.preview(wrong,voice).issue,wrong);
  }
  assert.ok(!w.calls&&!w.contact&&!air.studentPilot);

  // With the runway available, a premature "ready" would immediately
  // put the student in the departure sequence.
  const gap=()=>!w.blocked&&!w.arrivalSoon()&&w.now>=(w.departureUntil||0)&&!air.busy&&!w.pending;
  const response=()=>!air.busy&&!w.pending&&w.need!=="listen";
  s.until(gap);
  assert.equal(s.send(call("almost ready for departure"),{voice:true}).act,"more");
  s.until(gap);
  assert.equal(w.need,"departure");
  assert.equal(w.own.phase,"hold");
  assert.ok(!w.waiting&&w.slot!=="own"&&w.runway!=="own");
  assert.match(air.lastOwn.text,/advise when ready/i);
  assert.equal(s.send(call("ready now")).act,"depart");
  s.until(response);
  if(seed===27){
    assert.equal(w.need,"immediate");
    assert.equal(w.preview(full+", ready for immediate departure").can,true);
    assert.ok(w.preview(full+", ready to copy").issue);
    assert.equal(s.send(full+", we'll be ready in a minute.").can,false);
  }else{
    assert.equal(w.need,"takeoff");
    assert.ok(w.preview(flight.help().example+" Almost ready.").issue);
    assert.equal(s.send(full+", nearly ready.").act,"more");
  }
  s.until(response);
  assert.equal(w.need,"hold");
  assert.equal(w.own.phase,"hold");
  assert.ok(w.standby&&w.slot!=="own"&&w.runway!=="own");
  s.send();
  s.until(response);
  assert.equal(w.need,"departure");
}
console.log("Future readiness, immediate departures and fresh readiness calls passed.");
