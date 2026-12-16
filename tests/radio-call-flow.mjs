// Vary the whole exchange, including callsign placement, instead of just
// feeding the example line back to the evaluator. No microphone is involved.
import assert from "node:assert/strict";
import {MISSION_CATALOG,secondLeg,generateRandomMission} from "../radio/data/missions.js";
import {drawSituation,situations} from "../radio/data/situations.js";
import {randomWeather,createAirport} from "../radio/data/airports.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {spokenExample} from "../radio/js/phraseology.js";
import {runwayPlan} from "../radio/data/runways.js";

const errors=new Map(), paths=new Set(), counts={accept:0,reject:0,falsePass:0,falseFail:0};
const original=Math.random;
let seed=532109;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
try {
  const callsign=buildCallsign("N172SP");
  const decks=["easy","medium","hard"].map(level=>({level}));
  for(const n of [28,5,12,36]){
    const missions=[...MISSION_CATALOG, secondLeg, ...situations,
      ...decks.flatMap(store=>situations.map(()=>drawSituation(store))),
      ...Array.from({length:16},(_,i)=>generateRandomMission(i%2?"towered":"nontowered"))];
    for(const m of missions){
      const selection={field:n,tower:n};
      const airport=createAirport(m.airportId,selection),weather=randomWeather(m.airportId,airport);
      const options={contact:n===5?"searching":"sighted", intents:n===12?["tng","full"]:["full"], unable:n===36};
      const run=runwayPlan(m.airportId,selection).scenario(m.build(callsign,weather,"guided",options));
      const calls=run.steps.filter(s=>s.evalSpec);
      paths.add(m.id.replace(/^(rand-\w+)-\w+$/,"$1")+" "+calls.map(s=>s.id).join(","));
      for(const {id,hint,evalSpec:spec} of calls){
        const identity=[callsign.fullSpoken,callsign.abbrevSpoken,callsign.slangSpoken].find(s=>hint.includes(s));
        assert.ok(identity,hint);
        const contents=hint.replace(identity,"").replace(/,\s*,/g,",").replace(/^[, ]+|[,. ]+$/g,"");
        const good=spec.facility || spec.ctafClosing
          ? ["Good afternoon, "+hint.replace(identity,"Cessna One Seven Two Sierra Papa"),
             hint.replace(identity,"November One Seven Two Sierra Papa").replace(/with information/i,"we have")]
          : [callsign.fullSpoken+", "+contents, contents+", "+callsign.fullSpoken+" thanks"];
        if(spec.atis && /with information/i.test(hint))good.push(hint.replace(/with information/i,"with"));
        if(spec.taxiways?.length===2)good.push(hint.replace(/(Bravo|Alfa),? (Foxtrot|Mike)/,"$1 then $2"));
        const bad=[hint.replace(identity,"Skyhawk One Eight Two Sierra Papa"),contents];
        for(const voice of [false,true]){
          function check(line,pass){
            const text=voice ? spokenExample(line).replace(/[,.]/g,"") : line;
            const res=evaluateTransmission(text,spec,{airport,weather,callsign,abbrevAllowed:true,voice});
            counts[pass?"accept":"reject"]++;
            if(res.passed!==pass){
              counts[pass?"falseFail":"falsePass"]++;
              errors.set(id+" "+(pass?"accept":"reject")+" "+(voice?"spoken":"typed"),[text,res.summary]);
            }
          }
          for(const line of new Set(good))check(line,true);
          for(const line of bad)check(line,false);
        }
      }
    }
  }
}finally{Math.random=original}
console.log(MISSION_CATALOG.length,"missions plus the second leg,",situations.length,"situations,",paths.size,"distinct sequences",counts);
for(const error of [...errors].slice(0,25))console.log(...error);
assert.equal(errors.size,0);
