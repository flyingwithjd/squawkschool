// Test both the outcome and whether a pilot is coached for a different order.
import assert from "node:assert/strict";
import {MISSION_CATALOG} from "../radio/data/missions.js";
import {situations} from "../radio/data/situations.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {buildCallsign,spellString} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {altitudeWords} from "../radio/js/phraseology.js";

const callsign=buildCallsign("N172SP");
const cases=new Map();
for(const m of [...situations,...MISSION_CATALOG]){
  const airport=createAirport(m.airportId);
  const weather={...randomWeather(m.airportId,airport),atisCode:"A",atisWord:"Alfa"};
  const options=m.id==="sqr-arrival"?{intents:["tng","full"]}:{};
  for(const s of m.build(callsign,weather,"guided",options).steps){
    if(s.evalSpec)cases.set(m.id+"/"+s.id,{spec:s.evalSpec,airport,weather,positionReport:s.kind==="transmit"});
  }
}
const failures=[];
let count=0;
function check(key,text,expected=true,tip){
  const {spec,airport,weather,positionReport}=cases.get(key);
  for(const voice of [false,true]){
    const raw=text.replace("#",callsign.fullSpoken);
    const res=evaluateTransmission(voice?raw.replaceAll(",",""):raw,spec,{airport,weather,callsign,voice,positionReport});
    count++;
    const feedback=res.polishTips.join(" ")+" "+res.retryHint;
    if(res.passed!==expected || (tip && !tip.test(feedback)) || (tip===null && !res.perfect))
      failures.push({key,voice,raw,expected,summary:res.summary,feedback});
  }
}
const initial="radio-taxi/taxi-0";
check(initial,"Squawk Ground, #, request taxi from the ramp with Alfa",true,null);
check(initial,"Good morning Squawk Ground, #, with information Alfa, at the FBO ready for taxi",true,null);
check(initial,"Squawk Ground, on the ramp, #, request taxi with Alfa",true,/callsign right after/i);
check(initial,"# on the ramp, Squawk Ground, request taxi with Alfa",false);
check(initial,"Squawk Tower, #, on the ramp with Alfa, request taxi to Ground",false);
const dep="sqr-cold-dep/call-ground";
check(dep,"Squawk Ground, # at the north ramp with Alfa, taxi for a westbound departure");
check(dep,"Squawk Ground, # at the north ramp with Alfa, taxi for an eastbound departure",false);
const ctaf="sqf-dep/ctaf-taxi";
const pattern="sqf-inbound/ctaf-downwind";
check(pattern,"Squawk Field traffic, #, downwind runway 30, Squawk Field",true,/right downwind/i);
check(pattern,"Squawk Field traffic, #, downwind runway 30 right traffic, Squawk Field",true,null);
check(pattern,"Squawk Field traffic, #, downwind runway 30 left traffic, Squawk Field",false);
check(pattern,"Squawk Field traffic, #, not on downwind runway 30, Squawk Field",false);
check(pattern,"#, Squawk Field traffic, right downwind runway 30, Squawk Field",false);
check(pattern,"Squawk Field traffic, Piper 123CD, right downwind runway 30, following #, Squawk Field",false);
check(pattern,"Squawk Field traffic, #, right downwind runway 30, following Piper 123CD, Squawk Field",true,null);
check("radio-touch/touch-0","Squawk Tower, #, midfield downwind runway 28 right, request touch and go",true,/right downwind/i);
check("radio-touch/touch-0","Squawk Tower, #, midfield left downwind runway 28 right, request touch and go",false);
check("radio-touch/touch-0","Squawk Tower, #, midfield downwind runway 2 right, request touch and go",false);
check(ctaf,"Squawk Field traffic, #, taxiing to runway three zero, Squawk Field",true,/taxiway/i);
check(ctaf,"Squawk Field traffic, #, taxiing via Mike to runway three zero, Squawk Field",false);
check(ctaf,"Squawk Field traffic, #, taxiing from the ramp to runway three zero via Alpha",true,/end CTAF/i);
check(ctaf,"Squawk Field traffic, #, taxiing from the ramp to runway three zero via Alpha, Squawk Regional",false);
const via="radio-taxi/taxi-1";
check(via,"# taxi via Bravo then Mike, runway two eight right",true,null);
check(via,"runway two eight right taxi via Bravo Mike, #",true,null);
check(via,"runway two eight right, #, via Bravo Mike",true,/together/i);
check(via,"runway two eight right, taxi via Mike then Bravo, #",false,/order/i);
const limit="radio-yield-mike/yield-mike-1";
check(limit,"holding short of taxiway M, #");
check(limit,"at Mike holding short of Foxtrot, #",false);
const report="radio-short/short-0";
check(report,"Squawk Tower, # at Mike ready to go runway two eight right");
check(report,"Squawk Tower, # at Foxtrot ready to go runway two eight right",false);
check("radio-short/short-1","at Mike ready to go runway two eight right, #",false);
check("radio-short/short-1","runway two eight right holding short, #");
check("radio-short/short-1","holding short two eight right and holding short two eight left, #",false);
const crossing="sqr-holdshort-hs1/readback-cross28r";
const tower=", Tower one one eight point one, #";
for(const yes of [
  "at Foxtrot cross runway two eight right then Alpha to two eight left",
  "cross at Foxtrot runway two eight right then via Alpha to two eight left",
  "runway two eight left, cross two eight right at Foxtrot, via Alpha",
  "via Alpha to two eight left after crossing two eight right at Foxtrot"
])check(crossing,yes+tower);
for(const no of [
  "cross two eight left at Foxtrot via Alpha to two eight right",
  "cross two eight right at Alpha via Foxtrot to two eight left",
  "cross two eight right via Alpha to two eight left at Foxtrot",
  "not crossing two eight right at Foxtrot via Alpha to two eight left",
  "take Alpha then cross runway two eight right at Foxtrot to two eight left",
  "cross two eight right at Foxtrot via Alpha to two eight left then cross two eight left"
])check(crossing,no+tower,false);
const vector="radio-vector/vector-1";
const {heading,altitude}=cases.get(vector).spec;
const hdg=spellString(heading),ft=altitudeWords(altitude);
check(vector,"# heading "+hdg+" climb and maintain "+ft,true,null);
check(vector,"heading "+hdg+" climbing from "+(altitude-500)+" to "+altitude+", #");
check(vector,"heading "+hdg+" climbing from "+altitude+" to "+(altitude+500)+", #",false);
check(vector,"heading "+hdg+" descending to "+ft+", #",false);
check(vector,"climbing to "+ft+", heading "+hdg+", #",true,/order ATC/i);
check(vector,"climbing to "+ft+" then fly heading "+hdg+", #",false,/order ATC/i);
check(vector,"heading "+hdg+" after climbing to "+ft+", #",false);
check(vector,"climb to "+ft+" after turning heading "+hdg+", #",true,/order ATC/i);
check("sqr-pattern-slang/readback-option","request the option short approach two eight right, #",false);
check("sqr-pattern-slang/readback-option","short approach, two eight right cleared for the option, #");
check(vector,"heading "+hdg+" climb and maintain "+ft+" correction "+altitudeWords(altitude+500)+", #",false);
check("radio-sighted/sighted-2","number one, following number two cleared to land runway two eight right, #",false);
check("radio-sighted/sighted-1","we will call when traffic is in sight, #",false);
check("radio-sighted/sighted-1","tally that traffic, #");
check("radio-transfer/transfer-1","unable ground one two one point seven, #",false);
check("radio-parking/parking-0","Squawk Ground, # off two eight right on Foxtrot for parking");
check("radio-combined/combined-1","via Bravo to the FBO, we’ll stick with you, #",true,null);
check("radio-combined/combined-1","Bravo to parking, with you, #",true,null);
check("radio-combined/combined-1","# staying on this frequency, switching to Ground, via Bravo",false);
check("radio-combined/combined-1","taxi to parking via Mike with you, #",false);
check(initial,"Squawk Ground, #, with you at the ramp, request taxi with Alfa, over",true,null);
check("radio-combined/combined-1","via Bravo to the FBO we will not stay with you, #",false);
check("radio-short/short-1","hold short runway two eight right then enter runway two eight right, #",false);
check("radio-short/short-1","can we hold short of runway two eight right, #",false);
check("radio-continue/continue-1","not continuing two eight right, #",false);
check("radio-finish/finish-1","request to be cleared to land runway two eight right, #",false);
check("radio-base/base-1","extending downwind I will turn base, #",false);
check(via,"runway two eight right via Mike Bravo correction via Bravo Mike, #");
check(vector,"heading "+hdg+" up to "+ft+" from "+altitudeWords(altitude-500)+", #");
check("sqr-pattern-slang/readback-option","unable short approach, #");
check("sqr-pattern-slang/readback-option","negative on the short approach, #");
check("sqr-pattern-slang/readback-option","unable to hear you, #",false);
check("sqr-pattern-slang/readback-option","unable short approach, cleared for the option runway two eight right, #",false);
check("sqr-arrival/report-midfield","Squawk Tower, # midfield right downwind two eight right, request a touch and go");
check("sqr-arrival/readback-land","turning base two eight right, request a touch and go, right traffic, #",false);
check("sqr-arrival/readback-land","turning base two eight right, cleared touch and go, right traffic, #");
for(const failure of failures)console.error(failure);
assert.equal(failures.length,0);
console.log(count,"call order, sequencing and coaching checks passed");
