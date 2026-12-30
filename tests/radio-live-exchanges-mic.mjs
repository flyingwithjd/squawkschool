// Exercise the actual recorder, decoder, PTT and flight controls with
// local pilot examples. A question must leave the runway lock intact.
import assert from "node:assert/strict";
import {withMicrophone} from "./radio-live-mic.mjs";

await withMicrophone("N172SP",async({p,begin,sayExample:say,ready})=>{
  const full="Skyhawk One Seven Two Sierra Papa",short="Skyhawk Two Sierra Papa";
  await begin({field:"KSQM",flight:"delay",seed:3,wind:320,direction:"north"});
  assert.equal(await p.evaluate(()=>sim.w.field.rw),"32L");
  await say("Liberty Tower, "+full+", holding short of Runway three two left at Mike, ready for departure, northbound.","depart");
  await ready("hold");
  await say("Hold short of Runway three two left, "+full+".","hold");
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

  // Asking for airport information never starts the taxi. On CTAF only
  // the pilot we addressed should report back, with their current position.
  await begin({field:"KSQM",flight:"taxi",wind:140,seed:17});
  await say("Liberty Ground, "+full+", say runway in use.","service");
  await p.waitForFunction(()=>sim.w.air.received.some(q=>q.key==="ground.active"));
  const ground=await p.evaluate(()=>[sim.w.need,sim.w.own.phase,!sim.w.own.track,sim.w.air.received.find(q=>q.key==="ground.active").text]);
  assert.deepEqual(ground.slice(0,3),["ramp","ramp",true]);
  assert.match(ground[3],/expect runway one four left for departure/i);

  for(const [field,station,start,question] of [
    ["KSQM","Liberty Ground","ramp","departure"],["KSQX","Summit Tower","inbound","landing"]
  ]){
    await begin({field,flight:"free",start,wind:320,seed:1});
    await say(station+", "+full+", which runway should I expect for "+question+"?","service");
    await p.waitForFunction(()=>sim.w.air.received.some(q=>q.own&&q.key===sim.w.station+".active"));
    const check=await p.evaluate(()=>[sim.w.need,sim.w.own.phase,!!sim.w.own.track,!!sim.w.accepted,!!sim.w.air.lastOwn]);
    assert.deepEqual(check,[start,start,start==="inbound",false,false]);
  }

  await begin({field:"KSQA",flight:"free",start:"ramp",wind:240,seed:0});
  await say("Butler County traffic, "+full+", Mooney on final, which runway are you landing on? Butler County.","query");
  await p.waitForFunction(()=>sim.w.air.received.some(q=>q.actor==="tr-mooney"&&q.time>sim.w.air.received.find(q=>q.key==="pilot").time));
  const ctaf=await p.evaluate(()=>[sim.w.need,sim.w.own.phase,!sim.w.own.track,sim.w.air.received.findLast(q=>q.actor==="tr-mooney").text]);
  assert.deepEqual(ctaf.slice(0,3),["ramp","ramp",true]);
  assert.match(ctaf[3],/runway two four/i);
  assert.match(ctaf[3],/final/i);

  await begin({field:"KSQA",flight:"arrival",wind:240,seed:2});
  await say("Butler County traffic, "+full+", left downwind Runway two four, full stop, number two following November Three Six Delta on final, Butler County.","report");
});
console.log("Recorded pilot calls passed through PTT during a delay, hold, crossing, runway questions and CTAF arrival.");
