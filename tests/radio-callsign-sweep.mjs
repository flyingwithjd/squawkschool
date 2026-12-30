// A matching pilot readback should score the same with or without the
// aircraft prefix once this controller has actually shortened the ID.
// Exercise the scripted and runtime permission separately. The smaller
// radio-abbreviations test covers first contact and mistaken identities.
import assert from "node:assert/strict";
import {course,practiceCases,randomPractice} from "../radio/data/school.js";
import {buildCallsign,RANDOM_TAILS} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {beforeCall} from "../radio/js/call-navigation.js";
import {spokenExample} from "../radio/js/phraseology.js";
import {randomWeather,createAirport} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";

const original=Math.random;
let seed=52191;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let total=0;
try {
  const decks=["easy","medium","hard"].map(level=>({level}));
  const list=[...course,...practiceCases,...decks.flatMap(d=>Array.from({length:48},()=>randomPractice(d,"towered")))];
  const tails=new Set(["N172SP","N12345","N3467K","N254DP","N1699","N9829P","N51877","N576Y",...RANDOM_TAILS]);
  for(const tail of tails){
    const callsign=buildCallsign(tail);
    for(const m of list){
      const airport=createAirport(m.airportId,m.runways);
      if(airport.type!=="towered")continue;
      const weather=randomWeather(m.airportId,airport);
      const run=runwayPlan(m.airportId,m.runways).scenario(m.build(callsign,weather,"real",{intents:["full"]}));
      for(const [i,s] of run.steps.entries()){
        if(!s.evalSpec)continue;
        const {abbrevAllowed}=beforeCall(run,i);
        const label=[m.id,s.id,tail].join(" ");
        assert.equal(!!abbrevAllowed,!!s.evalSpec.allowAbbrev,label);
        if(!abbrevAllowed)continue;
        assert.ok(s.hint.includes(callsign.abbrevSpoken),label+" "+s.hint);
        const content=s.hint.replace(callsign.abbrevSpoken,"").replace(/,\s*,/g,",").replace(/^[, ]+|[,. ]+$/g,"");
        const variants=new Set([s.hint.replace(callsign.abbrevSpoken,callsign.shortChars),
          s.hint.replace(callsign.abbrevSpoken,callsign.slangSpoken)]);
        if(!s.evalSpec.facility){
          variants.add(callsign.slangSpoken+", "+content);
          variants.add(content+", "+callsign.slangSpoken+" thanks");
        }
        for(const voice of [true,false])for(const phrase of variants){
          const text=voice?spokenExample(phrase).replace(/[,.]/g,"").toLowerCase():phrase;
          const r=evaluateTransmission(text,s.evalSpec,{callsign,airport,weather,abbrevAllowed,voice,positionReport:s.kind==="transmit"});
          total++;
          assert.equal(r.score,100,[label,text,...r.missingCritical,...r.polishTips].join(" · "));
        }
      }
    }
  }
}finally{Math.random=original}
assert.ok(total>50000);
console.log(total+" controller-approved suffix variants passed");
