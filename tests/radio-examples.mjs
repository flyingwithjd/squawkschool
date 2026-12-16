import assert from "node:assert/strict";
import {MISSION_CATALOG,secondLeg,generateRandomMission} from "../radio/data/missions.js";
import {drawSituation,situations} from "../radio/data/situations.js";
import {randomWeather,createAirport} from "../radio/data/airports.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {spokenExample} from "../radio/js/phraseology.js";
import {runwayPlan} from "../radio/data/runways.js";

// Exercise the actual example text and its spoken form across fixed and
// generated flights, including unusual registration lengths and all runways.
const problems=new Map();
let checked=0,seed=7348;
const orig=Math.random;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
try {
  for(let n=1;n<=36;n++){
    const c=buildCallsign(["N831FW","N576Y","N82","N73001"][n%4],n%5?"Skyhawk":"November"),store={};
    for(const m of [...MISSION_CATALOG,secondLeg,...situations,...situations.map(()=>drawSituation(store)),generateRandomMission("towered"),generateRandomMission("nontowered")]){
      const sel={field:n,tower:n},airport=createAirport(m.airportId,sel),weather=randomWeather(m.airportId,airport);
      const run=runwayPlan(airport.id,sel).scenario(m.build(c,weather,"guided",{intents:n%2?["tng","full"]:[],unable:n%3===0}));
      for(const step of run.steps.filter(s=>s.evalSpec)){
        for(const voice of [false,true]){
          const input=voice?spokenExample(step.hint).replace(/[,.]/g,""):step.hint;
          const result=evaluateTransmission(input,step.evalSpec,{airport,weather,callsign:c,abbrevAllowed:true,voice});
          if(!result.passed)problems.set(m.id+" "+step.id,[input,result.summary]);
          checked++;
        }
      }
    }
  }
} finally {Math.random=orig}
for(const problem of [...problems].slice(0,25))console.log(...problem);
console.log(checked,"typed and spoken examples checked",problems.size,"issues");
assert.equal(problems.size,0);
