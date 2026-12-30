import assert from "node:assert/strict";
import {practiceCases,linkedPractice} from "../radio/data/school.js";
import {createAirport} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";

const weather={atisWord:"Mike",atisCode:"M"};
// Cover the whole easy CTAF deck, including draws that a single hub run can miss.
for(const scenario of linkedPractice.filter(m=>m.levels.includes("easy") && ["KSQA","KSQT"].includes(m.airportId))){
  const run=scenario.build(buildCallsign("N172SP"),weather,"real");
  assert.ok(run.steps.filter(step=>step.evalSpec).length>=3,scenario.id);
}
function lastCall(name,id,tail,voice){
  const airport=createAirport(id),callsign=buildCallsign(tail);
  const m=practiceCases.find(m=>m.id==="radio-"+name);
  const run=runwayPlan(id).scenario(m.build(callsign,weather,"real"));
  const {evalSpec}=run.steps.filter(s=>s.evalSpec).at(-1);
  return text=>evaluateTransmission(text,evalSpec,{airport,callsign,weather,voice,abbrevAllowed:evalSpec.allowAbbrev});
}

for(const voice of [false,true]){
  const taxi=lastCall("combined","KSQR","N4849E",voice);
  const parking="squawk tower skyhawk four eight four nine echo clear of runway two eight right at foxtrot we will taxi to the f b o via bravo stay with you four eight four nine echo";
  assert.equal(taxi(parking).score,100);
  assert.equal(taxi("Skyhawk 4849E, clear of 28R on Foxtrot, taxi to the FBO via Bravo, staying with you").score,100);
  for(const route of ["","via Charlie","via Foxtrot Bravo","via Bravo Delta","via Mike then via Bravo"]){
    const result=taxi(parking.replace("via bravo",route));
    assert.ok(result.missingCritical.includes("Taxi via B"),route);
  }
  assert.equal(taxi(parking.replace("foxtrot","bravo").replace("via bravo","")).passed,false);
  assert.equal(taxi(parking.replace("stay with you","switching to ground")).passed,false);

  const approach=lastCall("new-service","KSQM","N198TX",voice);
  const call="squawk five one four two for one nine eight tango xray";
  assert.equal(approach(call).score,100);
  for(const correct of ["squawk 5142 for 198TX","squawk five one four two for Skyhawk one nine eight tango x-ray",
    "squawking five one four two for November one niner eight tango xray"]){
    assert.equal(approach(correct).score,100,correct);
  }
  for(const wrong of [call.replace("two for","three for"),call.replace("two for","two four"),
    call.replace("nine","seven"),call.replace("xray","echo"),"squawk 5142","squawk 51421 for 198TX",
    "squawk 514 for 198TX","squawk 5142 for 298TX"]){
    assert.equal(approach(wrong).passed,false,wrong);
  }
  assert.equal(approach("squawk 5142 for 8TX").score,92);

  for(const [id,name,runway] of [["KSQA","Butler County","24"],["KSQT","Twin Star","30"]]){
    const grade=lastCall("ramp",id,"N198TX",voice);
    const call=who=>grade(name+" traffic, "+who+", FBO ramp, taxiing to runway "+runway+", "+name);
    for(const who of ["Skyhawk 8TX","eight tango x-ray","November eight tango xray","8TX"]){
      const r=call(who);
      assert.ok(r.perfect && r.score===100 && !r.earlyAbbrev,who);
      assert.doesNotMatch(r.polishTips.join(" "),/cost points/);
    }
    for(const who of ["","Skyhawk 7TX","Skyhawk 298TX","Cherokee 8TX"])assert.equal(call(who).passed,false,who);
  }
}
console.log("Instructor transcripts, position versus route, code sign-offs and CTAF identification passed.");
