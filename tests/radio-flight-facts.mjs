import assert from "node:assert/strict";
import {AIRPORTS} from "../radio/data/airports.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {secondLeg} from "../radio/data/missions.js";
import {runwayPlan} from "../radio/data/runways.js";
import {course} from "../radio/data/school.js";
import {situations} from "../radio/data/situations.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {missionFacts} from "../radio/js/checkride.js";

const cs=buildCallsign("N172SP"),weather={atisCode:"M",atisWord:"Mike",altimeter:"30.01"};
// Follow automatic legs to the next call just as Practice and Checkride do.
function cues(meta,scenario=meta.build(cs,weather,"real",{})){
  const plan=runwayPlan(meta.airportId),ap=AIRPORTS[meta.airportId],run=plan.scenario(scenario);
  let at=run.startNode;
  return Object.fromEntries(run.steps.map(step=>{
    const facts=missionFacts(step,meta,ap.nodes[at],run,weather,plan);
    const leg=step.choices?.find(c=>c.correct);
    at=leg?.path.at(-1) || step.replyPath?.at(-1) || at;
    return [step.id,{facts,step}];
  }));
}
const lesson=id=>cues(course.find(m=>m.id===id));
const county=lesson("county-go-around");
assert.match(county["go-around"].facts,/go-around/);
assert.doesNotMatch(county["go-around"].facts,/full stop|Runway 24/); // Already shown in the position.
assert.match(lesson("sqf-first-flight")["ctaf-taxi"].facts,/Runway 24 · Left traffic/);
assert.match(county["second-final"].facts,/full stop/);
assert.match(county.clear.facts,/FBO/);
assert.match(lesson("twin-departure-gap")["clear-call"].facts,/Northbound/);
const liberty=lesson("liberty-full-stop");
assert.equal(liberty.midfield.step.kind,"transmit");
assert.match(liberty.midfield.facts,/report.*full stop/);
assert.equal(liberty.departure.facts,""); // No clues during the takeoff readback.
const busy=lesson("sqf-busy-saturday");
assert.match(busy["ctaf-sequence"].facts,/follow/);
assert.doesNotMatch(busy["busy-base"].facts,/follow/);
assert.doesNotMatch(lesson("sqf-teardrop")["td-call-dw"].facts,/overhead/i);
assert.doesNotMatch(cues(secondLeg)["report-midfield"].facts,/flight following/i);

// Random departures have the same internal route but opposite traffic patterns.
const depart=situations.find(m=>m.id==="radio-depart");
const raw=buildEncounter(depart,situations,cs,weather,{level:"easy"});
for(const [airportId,heading] of [["KSQA","south"],["KSQT","north"]]){
  const leg=Object.values(cues({...depart,airportId},raw)).find(({step})=>step.hint?.includes("crosswind"));
  assert.ok(leg.facts.includes(heading) && leg.step.hint.includes(heading),airportId);
}
console.log("Pilot goals match the current radio call after automatic movement.");
