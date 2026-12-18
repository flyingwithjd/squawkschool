import assert from "node:assert/strict";
import {course} from "../radio/data/school.js";
import {createAirport} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {buildCallsign,canAbbreviate} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";

const airport=createAirport("KSQI");
const weather={atisCode:"M",atisWord:"Mike",windDir:220,windSpd:6,
  observedUTC:"1853",altimeter:"30.02",temp:18,dew:8};
const callsign=buildCallsign("N172SP");
const mission=course.find(m=>m.id==="international-arrival");
const {steps}=runwayPlan(airport.id).scenario(mission.build(callsign,weather,"real",{}));
const step=id=>steps.find(s=>s.id===id);
const ctx={airport,weather,callsign};
const grade=(text,spec={},extra={})=>evaluateTransmission(text,spec,{...ctx,abbrevAllowed:true,...extra});

// Approach may shorten the ID. That permission ends on changing to Tower,
// even though the pilot just read back the Tower frequency in short form.
assert.ok(step("initial").atcReply.text.startsWith(callsign.fullSpoken));
assert.equal(step("inbound").arrivalAtc.setsAbbrev,true);
assert.ok(step("tower").atcReply.text.startsWith(callsign.fullSpoken));
assert.equal(step("report").atcReply.setsAbbrev,true);
for(const [id,allowed] of [["initial",false],["bravo",true],["handoff",true],
  ["tower",false],["entry",false],["report",false],["check",true],
  ["land",true],["readback-point-seven",true],["call-ground-ramp",false]]){
  const {hint,evalSpec}=step(id);
  const example=allowed?callsign.abbrevSpoken:callsign.fullSpoken;
  assert.ok(hint.includes(example),hint);
  for(const voice of [false,true]){
    const score=who=>grade(hint.replace(example,who),evalSpec,{voice,abbrevAllowed:allowed});
    assert.equal(score(callsign.fullSpoken).score,100,hint);
    for(const who of [callsign.abbrevSpoken,callsign.slangSpoken,"November two Sierra Papa","2SP"]){
      const result=score(who);
      assert.equal(result.passed,true,id+" "+who);
      assert.equal(result.score,allowed?100:92,id+" "+who);
      assert.equal(result.needsReadback,false);
      assert.equal(result.polishTips.filter(t=>t.includes("cost points")).length,allowed?0:1);
      if(!allowed)assert.match(result.polishTips[0],/cost points.+handoff.+AIM 4-2-4/);
    }
    for(const wrong of ["Skyhawk one eight two Sierra Papa","three Sierra Papa",""]){
      assert.ok(score(wrong).missingCritical.includes("Callsign (Skyhawk 172SP)"),id+" "+wrong);
    }
  }
}

// Runtime tuning state takes precedence over static readback defaults.
assert.equal(grade("2SP",{allowAbbrev:false}).score,100);
assert.equal(grade("2SP",{allowAbbrev:true},{abbrevAllowed:false}).score,92);
assert.equal(canAbbreviate(buildCallsign("N2SP")),false);
assert.equal(canAbbreviate(callsign,[{label:"Express 412"}]),true);
for(const label of ["Skyhawk 982SP","Bonanza 2PS","Cherokee 3SP"]){
  const traffic=[{label}];
  assert.equal(canAbbreviate(callsign,traffic),false,label);
  const short=grade("Skyhawk 2SP",{},{traffic});
  assert.equal(short.needsReadback,true,label);
  assert.match(short.retryHint,/similar callsign/);
  assert.equal(grade("Skyhawk 172SP",{},{traffic}).score,100,label);
}

// With no pauses, adjacent numeric reports still need independent IDs.
for(const [tail,text,spec] of [
  ["N576Y","hold short runway three two seven six Yankee",{holdShort:"32"}],
  ["N12345","Tower one one eight point one three four five",{freq:"118.1"}],
  ["N1181","Tower 1181 Skyhawk one eight one",{freq:"118.1"}],
  ["N12345","squawk four two six three three four five",
    {keywords:[{label:"Code",any:["squawk 4263"],critical:true}]}],
  ["N7392K","Skyhawk 92K",{}]
]){
  assert.equal(grade(text,spec,{callsign:buildCallsign(tail)}).score,100,text);
}
for(const text of ["heading three four five","Tower point three four five","Skyhawk 92345"]){
  assert.equal(grade(text,{},{callsign:buildCallsign("N12345")}).passed,false,text);
}
console.log("ATC abbreviations, handoffs, similar callsigns and numeric sign-offs passed.");
