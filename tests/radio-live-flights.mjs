// Run with node tests/radio-live-flights.mjs. Drive the same clock and half-duplex
// receiver as the page, including time spent talking and listening.
import assert from "node:assert/strict";
import {frequencyFields,available,directions} from "../radio-live/flight.js";
import {pilot} from "./radio-live-driver.mjs";

const seeds=process.env.LIVE_SEEDS?.split(",").map(Number)||[100,101,148];
let flown=0,failures=0;
for(const f of frequencyFields)for(const m of available(f.id).filter(m=>!m.free))for(const seed of seeds){
  const opts={field:f.id,seed,mission:m.id,direction:f.tower?directions[seed%directions.length]:"straight"};
  const sim=pilot(opts,seed===148?193:0);
  try{
    sim.join();
    sim.complete();
    assert.equal(sim.flight.goalResult,"met",sim.flight.outcome+" / "+JSON.stringify(sim.flight.maneuvers));
    assert.equal(sim.w.retries,0);
    if(f.tower&&m.start==="ramp")assert.deepEqual([...sim.stations],m.id==="taxi"?["ground"]:["ground","tower"]);
    flown++;
  }catch(e){
    failures++;
    if(failures<15)console.error(opts.field,m.id,seed,Math.round(sim.w.now),e.message.slice(0,260));
    if(process.env.DEBUG)throw e;
  }
}
console.log(flown,"complete flights,",failures,"failures");
assert.equal(failures,0);
for(const field of frequencyFields.map(f=>f.id))for(const mission of ["touch","arrival","pattern"]){
  const sim=pilot({field,seed:100,mission},1800);
  sim.join();
  sim.complete();
  assert.equal(sim.flight.goalResult,"met");
}
console.log("All 12 half-hour listening sessions joined and completed.");
