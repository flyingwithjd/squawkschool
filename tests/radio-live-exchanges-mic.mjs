// Exercise the actual recorder, decoder, PTT and flight controls with
// local pilot examples. A question must leave the runway lock intact.
import assert from "node:assert/strict";
import {withMicrophone} from "./radio-live-mic.mjs";

await withMicrophone("N172SP",async({p,begin,sayExample:say,ready})=>{
  const full="Skyhawk One Seven Two Sierra Papa",short="Skyhawk Two Sierra Papa";
  await begin({field:"KSQM",flight:"delay",seed:3,wind:320,direction:"north"});
  await say("Liberty Tower, "+full+", holding short of Runway three two at Mike, ready for departure, northbound.","depart");
  await ready("hold");
  await say("Hold short of Runway three two, "+full+".","hold");
  await ready("sequenceQuery");
  await say(full+", what number are we for departure?","queue");
  await ready("sequenceReady");
  await say(short+", negative, we need a little more time.","askTime");
  await ready("timeNeeded");
  await say("About two minutes, we’ll advise when ready, "+short+".","more");
  assert.equal(await p.evaluate(()=>sim.w.own.phase),"hold");

  await begin({field:"KSQX",flight:"exit-crossing",wind:50,seed:44});
  await say("Summit Tower, "+full+", clear of Runway five right at Bravo, north ramp.","exitReport");
  await ready("exitHold");
  await say(full+", confirm hold short of Runway five left.","repeat");
  await ready("exitHold");
  await say("Bravo, hold short of Runway five left, "+full+".","exitHold");
  await ready("exitCross");
  await say(short+", verify the runway crossing.","repeat");
  await ready("exitCross");
  assert.ok(await p.evaluate(()=>!sim.w.surfaceRoute.moving&&!sim.w.exitCrossing.crossed));
  await say("Cross Runway five left at Bravo, "+short+".","exitCross");

  await begin({field:"KSQA",flight:"arrival",wind:240,seed:2});
  await say("Butler County traffic, "+full+", left downwind Runway two four, full stop, number two following November Three Six Delta on final, Butler County.","report");
});
console.log("Recorded pilot calls passed through PTT during a delay, hold, crossing and CTAF arrival.");
