import {arrivals} from "../radio/data/cross-country.js";
// Exercise the same airport adaptation as a fresh launch in Radio Practice.
import assert from "node:assert/strict";
import {course,practiceCases,randomPractice,stages,nextFlight,flightLink} from "../radio/data/school.js";
import {AIRPORTS,randomWeather,createAirport} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {buildCallsign,validTail,randomTail} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";

assert.deepEqual(course.map(m=>m.id),stages.flatMap(stage=>stage.lessons));
for(const [id,active,strips,holds] of [
  ["KSQA","24",1,3],["KSQT","30",1,4],["KSQM","32",1,5],
  ["KSQR","28R",2,14],["KSQI","22R",5,64]
]){
  const ap=AIRPORTS[id];
  assert.equal(ap.activeRunway,active,id);
  assert.equal(ap.runways.length,strips,id);
  assert.equal(ap.holdLines.length,holds,id);
  const signs=ap.signs.filter(s=>s.type==="hold");
  assert.equal(signs.length,holds,id);
  for(const line of ap.holdLines){
    // A pilot approaching the solid bars should see the matching sign on the left.
    const leftX=-Math.cos(line.angle),leftZ=Math.sin(line.angle);
    const offset=line.width/2+5+Math.max(0,(line.rwy.length-3)*.5);
    const x=line.x+leftX*offset,z=line.z+leftZ*offset;
    assert.ok(signs.some(s=>s.text===line.rwy && s.loc===line.twy && s.angle===line.angle &&
      Math.hypot(s.x-x,s.z-z)<1.1),[id,line.rwy,line.twy]);
  }
  if(ap.type==="nontowered"){
    const {upwind_30:up,cross_30:cross}=ap.nodes;
    const turn=(cross.hdg-up.hdg+360)%360;
    assert.equal(turn,id==="KSQA"?270:90,id);
  }
}

const callsign=buildCallsign("N172SP");
let flights=0,hints=0;
function check(mission,mode){
  const selection=mission.runways || {crosswindBank:mission.crosswindBank};
  const airport=createAirport(mission.airportId,selection),weather=randomWeather(airport.id,airport);
  const run=runwayPlan(airport.id,selection).scenario(mission.build(callsign,weather,mode,{}));
  if(mission.id==="radio-direct-midfield")assert.equal(airport.activeRunway,"12");
  if(mission.id==="radio-yankee-tango")assert.equal(airport.activeRunway,"13L");
  const label=[mode,airport.id,mission.id].join(" ");
  const node=id=>assert.ok(airport.nodes[id],label+" missing node "+id);
  node(run.startNode);
  for(const t of run.initialTraffic||[])node(t.nodeId);
  assert.ok(Object.values(airport.freqs).some(f=>f.freq===run.startFreq),label+" unknown frequency "+run.startFreq);
  const ctx={callsign,weather,airport,abbrevAllowed:true};
  for(const step of run.steps){
    for(const t of step.stageTraffic||[])node(t.nodeId);
    for(const id of step.routeHint||[])node(id);
    for(const choice of step.choices||[]){
      for(const id of choice.path||[])node(id);
      for(const move of choice.trafficMoves||[])for(const id of move.path||[])node(id);
    }
    if(step.freqKey)assert.ok(airport.freqs[step.freqKey],label+" unknown station "+step.freqKey);
    if(!step.hint)continue;
    hints++;
    const grade=text=>evaluateTransmission(text,step.evalSpec,ctx);
    const result=grade(step.hint);
    assert.ok(result.passed,[label,step.id,step.hint,result.summary].join(" | "));
    if(mission.id==="international-taxi" && step.id==="crossing-clearance"){
      for(const wrong of ["Cross Runway 22 Left at Foxtrot, via Alpha Delta hold short of Runway 22 Center",
        "Cross Runway 22 Right at Foxtrot, via Delta Alpha hold short of Runway 22 Center",
        "Cross Runway 22 Right at Foxtrot, via Alpha Delta hold short of Runway 22 Left"]){
        assert.ok(!grade(wrong+", "+callsign.fullSpoken).passed,wrong);
      }
    }
  }
  flights++;
}

// Keep both the shuffled deck and the per-flight traffic and weather reproducible.
const original=Math.random;
let seed=0x575851;
try {
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(const mode of ["guided","real"]){
    for(const m of [...course,...arrivals,...practiceCases])check(m,mode);
    for(const level of ["easy","medium","hard"]){
      for(const scope of ["nontowered","towered","any"]){
        const store={level};
        for(let i=0;i<24;i++){
          const m=randomPractice(store,scope);
          // Check how the field is operating in this flight, including part-time towers.
          if(scope!=="any")assert.equal(createAirport(m.airportId,m.runways).type,scope,m.id);
          assert.equal(m.runway,runwayPlan(m.airportId,m.runways).number,m.id);
          check(m,mode);
        }
      }
    }
  }
} finally {
  Math.random=original;
}

// The aircraft type and the name of the field can both be Twin Star.
// A complete wrong sign-off or an opposing pattern must never earn a pass.
const twin=buildCallsign("N831FW","Twin Star");
for (const [id,stepId,name,other,side,opposite] of [
  ["sqf-first-flight","pf-downwind","Butler County","Twin Star","left","right"],
  ["sqf-first-flight","ctaf-depart","Butler County","Twin Star","left","right"],
  ["sqf-inbound","ctaf-downwind","Twin Star","Butler County","right","left"],
  ["municipal-departure","taxi-0","Liberty Ground","Squawk Ground"]
]) {
  const mission=course.find(m=>m.id===id);
  const airport=mission.crosswindBank?createAirport(mission.airportId,{crosswindBank:true}):AIRPORTS[mission.airportId],weather=randomWeather(airport.id,airport);
  const run=runwayPlan(airport.id).scenario(mission.build(twin,weather,"guided",{}));
  const step=run.steps.find(s=>s.id===stepId);
  const {hint,evalSpec}=step;
  assert.ok(hint.startsWith(name) && hint.includes(twin.fullSpoken));
  for(const voice of [false,true]){
    const passes=text=>evaluateTransmission(text,evalSpec,{airport,weather,voice,callsign:twin}).passed;
    assert.ok(passes(hint),hint);
    assert.ok(!passes(hint.replace(name,other)),hint);
    if(side){
      assert.ok(!passes(hint.replace(side,opposite)),hint);
      assert.ok(!passes(hint.slice(0,hint.lastIndexOf(name))+other),hint);
    }else{
      assert.ok(passes(hint.replace(name,"Liberty Municipal Ground")));
      assert.ok(!passes(hint.replace(name,"Liberty Tower")));
    }
  }
}
const progress={missions:{}};
for(const expected of course){
  assert.equal(nextFlight(progress).id,expected.id);
  progress.missions[expected.id]={done:true};
}
assert.equal(flightLink("radio-local",true).airportId,"KSQF");
assert.equal(flightLink("radio-local",false).airportId,"KSQA");
for(const n of ["N172SP","12345","N1A","N7BB","n832j"])assert.ok(validTail(n),n);
for(const n of ["N","N12","N012","N123456","N1A1","N1ZZZ","N123I","N172O"])assert.ok(!validTail(n),n);
let last="N831FW";
for(let i=0;i<200;i++){
  const tail=randomTail(last,"N172SP");
  assert.ok(validTail(tail) && tail!==last && tail!=="N172SP");
  last=tail;
}
console.log("Five airport layouts, "+flights+" flights and "+hints+" model responses passed.");
