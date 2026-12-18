// Geometry and decision checks for the staggered International layout.
import assert from "node:assert/strict";
import {course} from "../radio/data/school.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {questions} from "../radio/js/drills.js";

const id="KSQI", plan=runwayPlan(id), airport=createAirport(id);
const cs=buildCallsign("N172SP");
const ctx={callsign:cs,airport,weather:randomWeather(id,airport),abbrevAllowed:false};
const get=name=>plan.scenario(course.find(m=>m.id==="international-"+name).build(cs,ctx.weather)).steps;

// Prove intersections of the finite runway centerlines, not just their bearings.
function cuts(a,b){
  const side=(x,z)=>(a.x2-a.x1)*(z-a.z1)-(a.z2-a.z1)*(x-a.x1);
  return side(b.x1,b.z1)*side(b.x2,b.z2)<0;
}
const crossings=[];
for (const [i,a] of airport.runways.entries())for(const b of airport.runways.slice(i+1)){
  if(cuts(a,b)&&cuts(b,a))crossings.push([a.ends[1],b.ends[0]].join("/"));
}
assert.deepEqual(crossings,["22C/13L","22C/13R","22L/13L","22L/13R"]);
assert.equal(questions.filter(q=>q.topic==="Changes on frequency").length,6);
for (const [flight,side] of [["hotel","right"],["taxi","left"]]){
  const steps=get(flight);
  const s=steps.find(s=>s.spotTraffic);
  assert.ok(s.waitForTraffic);
  assert.ok(s.choices.find(c=>c.correct).label.endsWith(side));
  const arrival=steps.find(s=>s.id==="call-ground-hs").stageTraffic[0];
  const approach=steps[steps.indexOf(s)-1].choices.find(c=>c.correct).trafficMoves[0];
  assert.equal(approach.id,arrival.id);
  assert.equal(approach.path.at(-1),flight==="hotel"?"short_19l":"short_fin");
  assert.equal(s.choices.find(c=>c.correct).trafficMoves[0].id,arrival.id);
  assert.ok(!s.stageTraffic,"Continue tracking the arrival through the hold without resetting it");
  assert.ok(s.choices.some(c=>c.incursion && !c.correct));
}
assert.equal(get("lahso").find(s=>s.id==="decline-lahso").approachPath.at(-1),"final_19l");
assert.ok(get("alignment").find(s=>s.id==="check-alignment").approachPath);
assert.ok(get("cargo").find(s=>s.id==="park-cargo").choices.every(c=>!c.incursion));
let total=0;
function check(name,id,good,bad){
  const {evalSpec}=get(name).find(step=>step.id===id);
  for(const voice of [false,true]) for(const [list,ok] of [[good,true],[bad,false]]) for(const text of list){
    const grade=evaluateTransmission(text+", "+cs.fullSpoken,evalSpec,{...ctx,voice});
    assert.equal(grade.passed,ok,[name,id,voice,text,grade.summary].join(" | "));
    total++;
  }
}
check("correction","corrected",[
  "Cleared for takeoff runway 22 center fly runway heading",
  "Runway two two center runway heading cleared for takeoff"
],[
  "Cleared for takeoff runway 22 right fly runway heading",
  "Runway 22 center cleared for takeoff",
  "22 center runway heading cleared for takeoff turn left",
  "Cleared for takeoff runway 22 left runway heading"
]);
check("lahso","decline-lahso",[
  "Unable","Unable student pilot request full length", "Unable to hold short request full runway"
],[
  "Unable to hear", "Will hold short of 22 center","Unable will land","Cleared to land hold short", "Unable but we will hold short"
]);
check("lahso","missed",["Going around flying runway heading"],["Going around turning right","Runway heading"]);
check("cargo","exit-readback",["Left on Charlie Ground 121.7"],["Right on Charlie Ground 121.7","Left at Kilo Ground point seven","Left at Charlie Ground 121.9"]);
check("cargo","route-cargo",[
  "Taxi to the Zulu ramp via Alfa Delta hold short of runway 22 center"
],["Via Delta Alpha hold short 22 center","Alpha Delta hold short 22 left"]);
check("cargo","center-to-kilo",[
  "Cross two two center at Delta Sierra Kilo hold short two two left"
],[
  "Cross 22 left at Delta via Sierra Kilo hold short 22 center",
  "Cross 22 center at Delta via Kilo Sierra hold short 22 left",
  "Cross 22 center at Kilo via Sierra Kilo hold short 22 left"
]);
check("cargo","kilo-to-zulu",[
  "Cross 22L at Kilo taxi to the Zulu ramp via Zulu",
  "Cross runway 22 left at Kilo via Zulu"
],[
  "Taxi via Zulu then cross runway 22 left at Kilo",
  "Cross 22 left at Kilo via Zulu to the terminal",
  "Cross 22 left at Mike via Zulu"
]);
check("verify","verify-position",[
  "Holding short runway two two left at Kilo confirm crossing",
  "At Kilo holding short of 22 left verify"
],[
  "At Mike holding short runway 22 left verify",
  "Verify crossing runway 22 left", "At Kilo runway 22 left crossing now verify", "At Kilo verify runway 22 right"
]);
check("alignment","alignment-report",["Going around"],["Continuing","Not going around","Cleared to land going around"]);
console.log(crossings.join(", "), "and",total,"International response checks passed.");
