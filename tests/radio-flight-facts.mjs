import {arrivals} from "../radio/data/cross-country.js";
import assert from "node:assert/strict";
import {AIRPORTS} from "../radio/data/airports.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {secondLeg} from "../radio/data/missions.js";
import {runwayPlan} from "../radio/data/runways.js";
import {course,practiceCases,randomPractice} from "../radio/data/school.js";
import {situations} from "../radio/data/situations.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {missionFacts,landingPlan} from "../radio/js/checkride.js";
import {reviewExample} from "../radio/js/phraseology.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";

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
// The preliminary report, actual crossing and entry are distinct calls.
const teardrop=lesson("sqf-teardrop");
const approach=teardrop["td-8mi"];
assert.match(approach.facts,/4,500 ft.*plan to overfly midfield at 1,500 ft/i);
assert.match(approach.step.hint,/inbound to overfly midfield/i);
assert.match(teardrop["td-call-mid"].facts,/crossing midfield at 1,500 ft/i);
assert.doesNotMatch(teardrop["td-call-dw"].facts,/overhead|overfly|teardrop/i);
const overfly=situations.find(s=>s.id==="radio-overfly");
const arrival=Object.values(cues({...overfly,airportId:"KSQT"},buildEncounter(overfly,situations,cs,weather,{level:"medium"})))
  .filter(({step})=>step.evalSpec?.altitude);
assert.equal(arrival.length,2);
assert.ok(arrival[0].facts.includes(arrival[0].step.evalSpec.altitude.toLocaleString("en-US")+" ft"));
assert.match(arrival[0].step.hint,/inbound to overfly midfield for right downwind/i);
assert.match(arrival[1].facts,/crossing midfield at 1,500 ft/i);
assert.match(arrival[1].step.hint,/overflying midfield/);
for(const m of [course.find(m=>m.id==="sqf-inbound"),practiceCases.find(m=>m.id==="radio-inbound")]){
  const entry=Object.values(cues(m)).find(({step})=>step.evalSpec?.altitude);
  const side=m.airportId==="KSQA"?"left":"right";
  assert.ok(entry.facts.includes("Plan to join "+side+" downwind"));
  assert.ok(entry.step.hint.includes("inbound for "+side+" downwind"));
}
const first=lesson("sqr-pattern-slang")["opt-request"].step;
assert.match(first.prompt,/full callsign/);
assert.ok(first.hint.includes(cs.fullSpoken));
assert.doesNotMatch(cues(secondLeg)["report-midfield"].facts,/flight following/i);

// Random departures have the same internal route but opposite traffic patterns.
const depart=situations.find(m=>m.id==="radio-depart");
const raw=buildEncounter(depart,situations,cs,weather,{level:"easy"});
for(const [airportId,heading] of [["KSQA","south"],["KSQT","north"]]){
  const calls=Object.values(cues({...depart,airportId},raw));
  const before=calls.find(({step})=>step.hint?.includes("taking Runway"));
  const after=calls.find(({step})=>step.hint?.includes("outbound"));
  assert.ok(before.facts.includes(heading) && before.step.hint.includes(heading),airportId);
  assert.ok(after.facts.includes("Six miles "+heading) && after.step.hint.includes("six miles "+heading),airportId);
  assert.doesNotMatch(after.step.hint,/crosswind/);
}
console.log("Pilot goals match the current radio call after automatic movement.");

// Grade each alternative again. A successful refusal, visual report or
// change of plan should never teach the opposite response in the review.
function review(id,key,answer) {
  const meta=[...course,...practiceCases].find(m=>m.id===id);
  const {step}=cues(meta)[key];
  const ctx={callsign:cs,weather,airport:AIRPORTS[meta.airportId]};
  const result=evaluateTransmission(answer,step.evalSpec,ctx);
  assert.ok(result.passed,answer);
  const example=reviewExample(step,result,cs);
  const graded=evaluateTransmission(example,step.evalSpec,ctx);
  assert.equal(graded.score,100,example);
  for(const name of ["contact","declined","intent"])assert.equal(graded[name],result[name],example);
}
review("sqr-pattern-slang","readback-option","Unable short approach, "+cs.fullSpoken);
review("sqr-arrival","readback-extend","Extend downwind, traffic in sight, "+cs.fullSpoken);
review("sqr-standby-trap","st-rb-entry","Right downwind Runway 28 Right, Mooney in sight, "+cs.fullSpoken);
review("radio-sighted","sighted-1","Negative contact, "+cs.fullSpoken);
review("radio-searching","searching-1","Traffic in sight, "+cs.fullSpoken);
for(const plan of ["touch and go","stop and go","low approach","full stop"]){
  review("sqf-inbound","ctaf-final",`Twin Star traffic, ${cs.fullSpoken}, final Runway 30, ${plan}, Twin Star.`);
}

// Check the student's brief against their own example, independently of
// the grading keywords. Other pilots can have opposite intentions.
let checked=0;
function checkPlans(meta,intents=[]){
  const run=runwayPlan(meta.airportId).scenario(meta.build(cs,weather,"real",{intents}));
  const {steps}=run;
  for(const [i,s] of steps.entries()){
    const goal=landingPlan(steps,i,intents);
    const label=meta.id+" "+s.id;
    if(s.kind!=="transmit")continue;
    if(s.evalSpec.keywords?.some(k=>k.intent)){
      assert.equal(goal?.choice,!intents[s.lap||0],label);
    }else if(/touch and go/i.test(s.hint))assert.equal(goal?.now,"Touch-and-go",label);
    else if(/full stop/i.test(s.hint))assert.equal(goal?.now,"Full stop",label);
    else if(/request the option/i.test(s.hint))assert.equal(goal?.now,"Request the option",label);
    else continue;
    checked++;
  }
  return steps;
}
const original=Math.random;
try {
  let seed=971;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(const meta of [...course,...arrivals,...practiceCases]){
    checkPlans(meta);
    checkPlans(meta,["tng","full"]);
  }
  for(const level of ["easy","medium","hard"]){
    const store={level};
    for(let n=0;n<100;n++)checkPlans(randomPractice(store));
  }
}finally{Math.random=original}

const pattern=course.find(m=>m.id==="sqf-pattern-first");
const low=checkPlans(pattern,["low"]);
const pass=low.find(s=>s.id==="pf-tng-runway");
assert.ok(pass.choices[0].path.every(k=>!AIRPORTS.KSQA.nodes[k].ground));
assert.equal(landingPlan(low,low.indexOf(pass),["low"]).now,"Low approach");
const local=situations.find(s=>s.id==="radio-local");
const circuit=buildEncounter(local,situations,cs,weather,{level:"hard"});
const {steps}=circuit;
const lap=steps.findIndex(s=>s.tng);
assert.ok(lap>0);
for(let i=0;i<=lap;i++){
  const plan=landingPlan(steps,i);
  assert.equal(plan.now,"Touch-and-go");
  assert.equal(plan.next,"Full stop");
}
const final=steps.findIndex(s=>s.id==="traffic-final");
assert.ok(final>lap);
for(let i=lap+1;i<=final+1;i++)assert.equal(landingPlan(steps,i).now,"Full stop");
assert.equal(landingPlan(steps,steps.length-1),null);
const firstBase=Object.values(cues({...local,airportId:"KSQT"},circuit)).find(x=>/right base/i.test(x.step.hint));
assert.doesNotMatch(firstBase.facts,/land and park|full stop/i);
assert.equal(landingPlan([{kind:"readback",hint:"cleared to land"}],0),null);
const occupied=buildEncounter(situations.find(s=>s.id==="radio-occupied"),situations,cs,weather,{level:"hard"});
const go=occupied.steps.findIndex(s=>s.evalSpec?.ctafGoAround);
assert.equal(landingPlan(occupied.steps,go-1),null);
assert.equal(landingPlan(occupied.steps,go).now,"Go around");
assert.equal(landingPlan(occupied.steps,go+1),null);
assert.equal(landingPlan(occupied.steps,go+2).now,"Full stop");
console.log(checked,"landing plans checked across lessons, drills, random flights and pilot choices.");
