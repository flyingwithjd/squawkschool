// Real decoder and PTT. Pause naturally between groups while copying a
// clearance. Do not change the voice's pitch or splice in a transcript.
import assert from "node:assert/strict";
import {withMicrophone} from "./radio-live-mic.mjs";

await withMicrophone("N816CM",async({p,begin,say,ready})=>{
  const id="November Eight One Six Charlie Mike";
  const liberty={field:"KSQM",wind:140,direction:"north"};
  async function transmit(words,act,gap){
    const result=await say(words,act,gap);
    assert.match(result.tx,/november eight one six charlie mike/i);
    return result;
  }
  // Wind fixes the heading. Use both assignments so that the runway
  // suffix and its actual connector have to survive the decoder.
  await begin({...liberty,flight:"departure",seed:3});
  assert.equal(await p.evaluate(()=>sim.w.field.rw),"14R");
  await transmit("Liberty Tower, "+id+", holding short of Runway one four right at Whiskey, ready for departure, northbound.","depart",.09);
  await ready("hold");
  await transmit("Hold short of Runway one four right, "+id+".","hold",.19);

  for(const [seed,rw,side,route] of [[28,"14R","right","Bravo, Whiskey"],[101,"14L","left","Alpha, Kilo"]]){
    await begin({...liberty,flight:"depart-ramp",seed});
    assert.equal(await p.evaluate(()=>sim.w.field.rw),rw);
    await transmit("Liberty Ground, "+id+", at the FBO ramp with information Bravo, request taxi for departure.","groundStart",.09);
    await ready("via");
    if(seed===101){
      const prior=await p.evaluate(()=>sim.w.air.lastOwn.serial);
      const repeated=await say(id+", say again the runway.","repeat",0,true);
      assert.match(repeated.tx,/say again (?:the )?runway/i);
      await p.waitForFunction(serial=>sim.w.air.received.some(q=>q.repeatOf===serial),prior);
      await ready("via");
      assert.ok(await p.evaluate(()=>sim.w.own.phase==="ramp"&&!sim.w.own.track));
    }
    const taxi=await transmit(`Runway one four ${side}, taxi via ${route}, ${id}.`,"via",.23);
    assert.ok(taxi.tx.toLowerCase().includes("one four "+side),taxi.tx);
    assert.equal(await p.evaluate(()=>sim.w.own.phase),"taxi");
  }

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
console.log("Full November calls, Tower hold-short, both Liberty taxi routes and Summit Ground readback passed.");
