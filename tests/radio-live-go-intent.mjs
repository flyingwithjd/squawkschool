// A pilot can discontinue an approach without a perfect runway report.
// No one else's call, question or possible future action starts a climb.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {speakRunway} from "../radio/js/callsign.js";

const cases=[
  ["KSQM",320,1,"missing"],["KSQM",320,3,"wrong"],
  ["KSQM",140,1,"wrong"],["KSQM",140,3,"missing"],
  ["KSQX",50,1,"wrong"],["KSQA",240,8,"wrong"],["KSQT",120,0,"wrong"]
];
for(const [field,wind,seed,kind] of cases){
  const s=pilot({field,wind,seed,mission:"around",tail:"N172SP"}),{w,air,flight}=s;
  air.duration=q=>recordedSeconds(w,q);
  s.drive(w=>w.own.phase==="final");
  const f=w.field,cs=w.cs.fullSpoken,rw=f.rw,side=f.side,other=side==="right"?"left":"right";
  const named=speakRunway(rw),wrong=speakRunway(f.parallel?.rw||"18");
  const spoken=kind==="missing"?speakRunway(String(parseInt(rw,10))):wrong;
  const call=phrase=>f.tower?cs+", "+phrase:f.short+" traffic, "+cs+", "+phrase+", "+f.short;
  for(const voice of [true,false]){
    assert.equal(w.preview("Going around, "+cs,voice).act,"go");
    if(f.tower)assert.equal(w.preview(call("going around, request "+side+" traffic"),voice).act,"go");
    for(const phrase of ["going around","we’re going around now","making a go-around","initiating a go-around",
        "we need to go around","I'm going to go around",
        "negative contact, going around","going around, runway occupied","traffic on the runway, we are going around",
        "unable to land, going around","on short final Runway "+named+", going around",
        "going around Runway "+named+", staying in the pattern"]){
      const parsed=w.preview(call(phrase),voice);
      assert.equal(parsed.act,"go",[field,rw,phrase,parsed.hint].join(" / "));
      assert.ok(!parsed.tip,phrase);
    }
    for(const phrase of ["are we going around","do you want us to go around","should I go around",
        "going around?","is the Mooney going around","traffic on final going around",
        "a Cherokee is going around","following someone going around","I see an airplane going around",
        "go around Mooney","go around the Bonanza","we may go around","we might need to go around","we’ll go around if needed",
        "requesting a go around","going around is that what you said","go around as needed","going around or landing",
        "if traffic is still there we’ll go around","ready for a go-around","unable to go around",
        "not going around","we won't go around","cleared to land and going around"])
      assert.notEqual(w.preview(call(phrase),voice).act,"go",phrase);
    if(f.parallel)for(const designation of [named+" or "+other,named+" correction "+other]){
      const parsed=w.preview(call("going around Runway "+designation),voice);
      assert.equal(parsed.act,"go",designation);
      assert.ok(parsed.tip?.includes(rw),designation);
    }
  }
  assert.equal(w.own.phase,"final");
  assert.ok(!flight.pilotFinalGo);
  const result=s.send(call("going around Runway "+spoken),{voice:true});
  assert.equal(result.act,"go");
  assert.ok(result.tip?.includes(rw),[field,rw,spoken,result.tip].join(" / "));
  assert.equal(air.received.at(-1).tip,result.tip);
  assert.equal(w.own.phase,"around");
  assert.ok(flight.pilotFinalGo&&!w.accepted&&w.slot!=="own"&&w.runway!=="own");
  assert.equal(w.field.rw,rw);
  assert.equal(w.field.side,side);
  const before=w.own.p.ft;
  s.advance(3);
  assert.ok(w.own.p.ft>=before);
  assert.ok(Math.abs(w.own.p.v-w.frame.center)<.5);
  s.complete();
  assert.equal(w.retries,0);
  assert.equal(flight.goalResult,"met");
}
console.log("Go-around reports, runway coaching, questions and traffic references passed at all four airports.");
