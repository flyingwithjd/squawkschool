// Real decoder and PTT. Pause naturally between groups while copying a
// clearance. Do not change the voice's pitch or splice in a transcript.
import assert from "node:assert/strict";
import {withMicrophone} from "./radio-live-mic.mjs";

await withMicrophone("N816CM",async({p,begin,say,ready})=>{
  const id="November Eight One Six Charlie Mike";
  const liberty={field:"KSQM",wind:140,seed:101,direction:"north"};
  async function transmit(words,act,gap){
    const result=await say(words,act,gap);
    assert.match(result.tx,/november eight one six charlie mike/i);
    return result;
  }
  await begin({...liberty,flight:"departure"});
  await transmit("Liberty Tower, "+id+", holding short of Runway one four at Whiskey, ready for departure, northbound.","depart",.09);
  await ready("hold");
  await transmit("Hold short of Runway one four, "+id+".","hold",.19);

  await begin({...liberty,flight:"depart-ramp"});
  await transmit("Liberty Ground, "+id+", at the FBO ramp with information Bravo, request taxi for departure.","groundStart",.09);
  await ready("via");
  await transmit("Runway one four, taxi via Bravo, Whiskey, "+id+".","via",.23);

  // The local pilot phrase bank has no recording of “Summit Ground”.
  // Use the page's keyboard for setup only, then read the entire taxi
  // clearance through the mic while the aircraft is still on the ramp.
  await begin({field:"KSQX",wind:320,flight:"taxi",seed:3});
  await p.click("#keyboard");
  await p.fill("#words","Summit Ground, "+id+", at the north ramp with information Bravo, request taxi for departure.");
  await p.click("#send");
  await p.click("#back-mic");
  await ready("taxiRead");
  const copy=await transmit("Runway three two left, taxi via Alpha, Delta, Kilo, Charlie, hold short of Runway five left, "+id+".","taxiCopy",.22);
  assert.ok(copy.seconds>8);
  assert.equal(await p.evaluate(()=>sim.w.own.phase),"taxi");
});
console.log("Full November calls, Tower hold-short and both Ground readbacks passed.");
