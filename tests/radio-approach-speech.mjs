import assert from "node:assert/strict";
import {situations} from "../radio/data/situations.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {runwayPlan} from "../radio/data/runways.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {createAirport} from "../radio/data/airports.js";
import {evaluateTransmission,transcriptEdits} from "../radio/js/evaluator.js";

const settings={tower:5};
const ctx={voice:true,callsign:buildCallsign("N172SP","Skyhawk"),airport:createAirport("KSQI",settings),
  weather:{atisCode:"B",atisWord:"Bravo",windDir:60,windSpd:10,altimeter:"29.92"}};
const arrival=situations.find(m=>m.id==="radio-entry-ksqi");
const original=Math.random;
let run;
try {
  Math.random=()=>.54;
  run=runwayPlan("KSQI",settings).scenario(buildEncounter(arrival,situations,ctx.callsign,ctx.weather,{level:"hard"}));
}finally{Math.random=original}
const [initial,remain,entry]=run.steps.filter(s=>s.evalSpec).map(s=>s.evalSpec);
const cs="skyhawk one seven two sierra papa";
const contact="enter international approach "+cs+" two miles southwest three zero five zero with information bravo request bravo clearance full stop";
const hold="remaining out outside bravo airspace "+cs;
const clearance="cleared bravo airspace proceed to right "+cs;
const grade=(s,spec)=>evaluateTransmission(s,spec,ctx);
const revise=(s,spec)=>transcriptEdits(s,spec).reduce((text,{from,to})=>text.replace(from,to),s);
assert.deepEqual(grade(contact,initial).missingCritical,["Altitude (3,500 ft)","12 miles southwest"]);
assert.equal(transcriptEdits(contact,initial).length,2);
assert.ok(grade(revise(contact,initial),initial).passed);
assert.ok(!grade(revise(contact,initial).replace("southwest","south"),initial).passed);
assert.ok(!grade(revise(contact,initial).replace("international","municipal"),initial).passed);
assert.ok(grade(hold,remain).passed);
for(const bad of ["not "+hold,hold.replace("out outside","inside"),hold.replace("bravo","charlie")])assert.ok(!grade(bad,remain).passed,bad);
assert.deepEqual(grade(clearance,entry).missingCritical,["direct"]);
assert.ok(grade(revise(clearance,entry),entry).passed);
assert.ok(grade("cleared to into class bravo airspace proceed direct "+cs,entry).passed);
assert.ok(grade("cleared into bravo direct squawk international "+cs,entry).passed);
assert.ok(!grade("cleared into bravo direct squawk regional "+cs,entry).passed);
assert.ok(!grade("cleared into bravo direct to the runway "+cs,entry).passed);
assert.ok(!grade("not cleared to into class bravo airspace proceed direct "+cs,entry).passed);
assert.ok(!evaluateTransmission(clearance,entry,{...ctx,voice:false}).passed);
for(const bad of ["not "+revise(clearance,entry),"cleared charlie airspace proceed direct "+cs,"remain outside bravo proceed direct "+cs,"cleared bravo airspace turn right "+cs]){
  assert.ok(!grade(bad,entry).passed,bad);
  assert.deepEqual(transcriptEdits(bad,entry),[]);
}
console.log("All three International Approach calls, targeted review, wrong numbers, directions and restrictions passed");
