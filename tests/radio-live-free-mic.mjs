// Exercise free-flight voice turns through the actual offline recognizer.
// The input is the recorded pilot, including the short answer to Ground.
import assert from "node:assert/strict";
import {withMicrophone} from "./radio-live-mic.mjs";

await withMicrophone("N172SP",async({p,begin,say,sayExample,ready})=>{
  await begin({field:"KSQT",flight:"free",wind:120,seed:0});
  await sayExample("Twin Star traffic, Skyhawk One Seven Two Sierra Papa, taxiing from the ramp to Runway one two via Alpha, Twin Star.","via");
  assert.equal(await p.evaluate(()=>sim.w.own.phase),"taxi");

  const id="Skyhawk One Seven Two Sierra Papa";
  await begin({field:"KSQM",flight:"free",wind:140,start:"hold",seed:4});
  await say("Liberty Tower, "+id+", holding short of Runway one four left.","departureCheck",.11);
  await ready("departure");
  assert.equal(await p.evaluate(()=>sim.w.air.lastOwn.instruction),"tower.checkReady");
  await say("Ready for departure, "+id+".","depart",.11);
  await ready("direction");
  assert.ok(!await p.evaluate(()=>sim.w.air.received.some(q=>q.own&&/position/.test(q.text))));

  await begin({field:"KSQM",flight:"free",wind:320,seed:0});
  await say("Liberty Ground, "+id+", at the FBO ramp with information Bravo, request taxi for departure.","groundStart",.09);
  await ready("bayQuery");
  const answer=await say("Negative for One Seven Two Sierra Papa.","bayChoice",.05);
  assert.match(answer.tx,/negative (?:for )?one seven two sierra papa/i);
  assert.equal(await p.evaluate(()=>sim.w.own.phase),"ramp");
});
console.log("Free PTT · CTAF taxi, split departure, run-up question and complete spoken tail passed.");
