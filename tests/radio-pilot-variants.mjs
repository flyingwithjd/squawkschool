// Handwritten comprehension probes include colloquial and incorrect calls.
// Grade meaning independently of coaching. Both inputs start from text, so
// a pass here only tests transcript grading, never microphone accuracy.
import assert from "node:assert/strict";
import {MISSION_CATALOG, secondLeg} from "../radio/data/missions.js";
import {situations} from "../radio/data/situations.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {randomWeather, createAirport} from "../radio/data/airports.js";
import {buildCallsign, spellString} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {altitudeWords} from "../radio/js/phraseology.js";

const callsign=buildCallsign("N172SP");
const who=callsign.fullSpoken;
const failures=[];
let accepted=0,rejected=0;
function check(ctx,step,raw,expected) {
  for (const voice of [false,true]) {
    const line=voice?raw.replace(/[,.]/g,""):raw;
    const result=evaluateTransmission(line,step.evalSpec,{...ctx,voice});
    if(expected)accepted++;else rejected++;
    if(result.passed!==expected)failures.push([step.id,voice?"voice transcript":"typed",expected?"false rejection":"false pass",line,result.summary]);
  }
}
function environment(m){
  const airport=createAirport(m.airportId);
  const weather={...randomWeather(m.airportId,airport),atisWord:"Alfa",atisCode:"A"};
  return {airport,weather,callsign};
}
function run(m){
  const ctx=environment(m);
  const {steps}=m.build(callsign,ctx.weather,"guided",{});
  return {ctx,steps:steps.filter(s=>s.evalSpec)};
}
const coveredDrills=new Set(), coveredFlights=new Set();
function compare(ctx,step,format,yes,no) {
  assert.ok(step?.evalSpec);
  for(const body of yes)check(ctx,step,format(body),true);
  for(const body of no)check(ctx,step,format(body),false);
}
const field=body=>"Squawk Field traffic, "+who+", "+body+", Squawk Field";
const tower=body=>"Squawk Tower, "+who+", "+body;
const ground=body=>"Squawk Ground, "+who+", "+body;
const ack=body=>body+", "+who;

function manual() {
  const cases=new Map(situations.map(m=>[m.id.slice(6),run(m)]));
  function drill(key,index,format,yes,no) {
    coveredDrills.add(key);
    const {ctx,steps}=cases.get(key);
    compare(ctx,steps[index],format,yes,no);
  }
  // The airport, leg, direction and runway must survive a change in phrasing.
  drill("ramp",0,field,
    ["taxiing out of the FBO for runway three zero","on the ramp taxi to three zero"],
    ["taxiing from the ramp for runway one two"]);
  drill("wait",0,field,
    ["we're holding short of runway three zero for traffic on final"],
    ["holding short of runway one two","not holding short of runway three zero"]);
  drill("depart",0,field,
    ["rolling on runway three zero northbound","departing to the north off three zero"],
    ["taking runway three zero southbound"]);
  drill("local",0,field,
    ["rolling three zero for right traffic"],
    ["departing runway three zero left closed"]);
  const arrivalAlt=id=>altitudeWords(cases.get(id).steps[0].evalSpec.altitude);
  drill("inbound",0,field,
    ["ten northeast at "+arrivalAlt("inbound")+" joining the right downwind for three zero"],
    ["ten miles northwest at "+arrivalAlt("inbound")+" right downwind three zero"]);
  drill("overfly",0,field,
    ["eight southwest at "+arrivalAlt("overfly")+" crossing midfield for the right downwind three zero"],
    ["eight southwest at "+arrivalAlt("overfly")+" crossing midfield for left downwind three zero"]);
  drill("spacing",0,field,
    ["right downwind three zero extending for spacing"],
    ["right downwind three zero unable to extend","right downwind three zero will not follow"]);
  drill("merge",0,field,
    ["remaining clear of the pattern we will follow on right downwind three zero","outside the pattern joining right downwind three zero behind you"],
    ["staying outside the pattern will follow on left downwind three zero"]);
  for (const key of ["unstable","occupied"]) drill(key,0,field,
    ["runway three zero we are going around","going around on three zero"],
    ["not going around runway three zero","going around runway one two"]);
  drill("clear",0,field,
    ["we're off three zero at taxiway Alfa two","clear of runway three zero on A2"],
    ["we're off three zero at taxiway Alfa","clear of runway three zero at Alpha Three","still on runway three zero near Alfa two"]);
  drill("crosswind",0,field,
    ["three zero right crosswind for another lap","turning right crosswind three zero staying in the pattern"],
    ["right crosswind three zero leaving the pattern"]);
  drill("distance",0,field,
    ["a mile final for runway three zero for a full stop"],
    ["three mile final runway three zero full stop"]);
  drill("circuit",0,field,
    ["turning right downwind three zero for a touch and go"],
    ["right downwind runway three zero touch and go correction full stop"]);
  // A taxiway can be a current location, a route, or the limit of a clearance.
  drill("taxi",0,ground,
    ["at the ramp ready to taxi with Alfa","with information Alfa at the FBO requesting taxi"],
    ["at the FBO with Bravo ready to taxi"]);
  drill("taxi",1,ack,
    ["taxi Bravo then Mike to runway two eight right"],
    ["taxi Mike then Bravo to runway two eight right"]);
  drill("unfamiliar",0,ground,
    ["at Foxtrot and Bravo could we get progressive taxi"],
    ["at Foxtrot and Mike requesting progressive taxi"]);
  drill("unfamiliar",1,ack,["stopped here","holding our position"],["continuing to taxi"]);
  drill("give-way",0,ack,["holding here for that truck"],["not holding position for the truck"]);
  drill("crossing",1,ack,
    ["at Foxtrot crossing runway two eight right"],
    ["at Foxtrot hold short of runway two eight right","at Mike cross runway two eight right"]);
  drill("intersection",0,ack,
    ["negative on the intersection we need the full runway","unable intersection we need the whole runway"],
    ["unable full length request intersection departure"]);
  for(const [target,other] of [["Mike","Foxtrot"],["Foxtrot","Mike"]]){
    drill("yield-"+target.toLowerCase(),0,ack,
      ["holding short of taxiway "+target],
      ["at "+target+" holding short of "+other]);
  }
  drill("parking",0,ground,
    ["off two eight right at Foxtrot taxi to parking"],
    ["clear two eight right on Mike taxi to parking via Foxtrot"]);
  drill("combined",0,ack,
    ["we'll stay with you Bravo to the FBO"],
    ["FBO via Bravo switching to ground"]);
  // Separate requests, acknowledgments and readbacks.
  drill("closed",1,ack,
    ["two eight right cleared takeoff making right traffic"],
    ["cleared takeoff runway two eight right left traffic"]);
  drill("touch",1,ack,
    ["cleared for a touch and go two eight right right closed"],
    ["two eight right cleared for the touch and go left traffic"]);
  drill("finish",0,tower,
    ["right downwind two eight right midfield for a full stop"],
    ["midfield right downwind two eight right touch and go"]);
  drill("base-report",0,ack,
    ["will call you turning right base","we'll report right base"],
    ["reporting left base","unable to report right base"]);
  drill("go-pattern",0,ack,["going around right closed"],["going around left closed"]);
  drill("short",0,tower,
    ["ready for departure holding short two eight right at Mike"],
    ["at Mike holding short two eight right not ready for departure"]);
  drill("lineup",0,ack,
    ["two eight right lining up and waiting"],
    ["line up and wait runway two eight left"]);
  drill("straight",0,ack,
    ["runway heading two eight right cleared takeoff"],
    ["turning right cleared for takeoff two eight right"]);
  drill("blocked",0,ack,
    ["say that again please","we missed the last part"],
    ["roger","cleared takeoff"]);
  drill("option",1,ack,
    ["cleared for the option two eight right"],
    ["requesting the option two eight right","cleared to land two eight right"]);
  drill("base",0,ack,
    ["extending my downwind you have my base","you call our base we will extend"],
    ["extending downwind I will call my own base"]);
  drill("searching",0,ack,["no visual on that traffic","we are still looking"],["roger"]);
  drill("sighted",0,ack,
    ["we see the traffic now","got that aircraft in sight"],
    ["traffic in sight on ADS B","we have the traffic in sight on our display"]);
  drill("sighted",1,ack,
    ["two eight right cleared to land number two"],
    ["number one following the traffic runway two eight right cleared to land"]);
  drill("continue",0,ack,
    ["continue approach two eight right"],
    ["continue runway two eight right cleared to land"]);
  drill("around",0,ack,["going around flying runway heading"],["going around turning crosswind"]);
  drill("transfer",0,ack,["over to ground point seven","ground twenty one point seven"],["over to ground point eight"]);
  // Position, altitude, airspace and vector instructions.
  for (const [id,station] of [["ksqm","Liberty Tower"],["ksqi","International Approach"],["ksqr","Squawk Approach"]]){
    const key="entry-"+id;
    const request=id==="ksqi"?" request clearance into the class Bravo to land":" inbound for a full stop";
    drill(key,0,body=>station+", "+who+", "+body,
      ["twelve east at "+arrivalAlt(key)+" with Alfa"+request],
      ["twelve west at "+arrivalAlt(key)+" with Alfa"+request]);
    if(id!=="ksqm"){
      const airspace=id==="ksqi"?"Bravo":"Charlie";
      drill(key,1,ack,
        ["we will hold outside the class "+airspace+" airspace","staying clear of the "+airspace],
        ["cannot remain outside the "+airspace]);
    }
  }
  const {heading,altitude}=cases.get("vector").steps[0].evalSpec;
  const hdg=spellString(heading),alt=altitudeWords(altitude);
  drill("vector",0,ack,
    ["turning "+hdg+" climb and maintain "+alt,"heading "+hdg+" climbing to "+alt],
    ["heading "+hdg+" descending to "+alt,"heading "+alt+" climbing to "+hdg,
      "heading "+hdg+" climbing from "+alt+" to "+altitudeWords(altitude+1000)]);
  assert.equal(coveredDrills.size,situations.length);
}
function fullFlights() {
  const flights=new Map(MISSION_CATALOG.map(m=>[m.id,run(m)]));
  flights.set("secondLeg",run(secondLeg));
  function exchange(id,key,format,yes,no){
    coveredFlights.add(id);
    const {ctx,steps}=flights.get(id);
    const step=steps.find(s=>s.id===key);
    assert.ok(step,id+"/"+key);
    compare(ctx,step,format,yes,no);
  }
  exchange("sqf-first-flight","first-tng-crosswind",field,
    ["established on right crosswind for runway three zero staying in the pattern"],
    ["right crosswind three zero leaving the pattern"]);
  exchange("municipal-arrival","check",body=>"Liberty Tower, "+who+", "+body,
    ["can you confirm landing clearance for two eight right"],
    ["cleared to land two eight right"]);
  exchange("sqr-pattern-slang","readback-goaround",body=>who+", "+body,
    ["going around for right closed traffic runway two eight right"],
    ["going around runway two eight right making left traffic"]);
  exchange("sqr-standby-trap","st-rb-entry",ack,
    ["still looking for the Mooney join right downwind for runway two eight right"],
    ["Mooney in sight entering left downwind for runway two eight right"]);
  exchange("sqf-pattern-first","pf-base",field,
    ["turning from downwind onto right base for three zero"],
    ["turning left base for runway three zero"]);
  for(const id of ["sqf-dep","field-to-regional"])exchange(id,"ctaf-depart",field,
    ["departing northbound off runway three zero"],
    ["taking runway one two for a northbound departure"]);
  exchange("sqf-inbound","ctaf-10mi",field,
    ["ten northeast at four thousand five hundred inbound to join right downwind three zero"],
    ["ten southwest at four thousand five hundred inbound right downwind runway three zero"]);
  exchange("sqf-busy-saturday","ctaf-sequence",field,
    ["right downwind three zero will follow the Bonanza number two"],
    ["right downwind three zero following the Bonanza number one"]);
  exchange("sqr-holdshort-hs1","readback-hs28r",body=>who+", "+body,
    ["taxi to two eight left via Bravo then Foxtrot hold short of two eight right"],
    ["taxi to two eight right via Bravo then Foxtrot hold short of two eight left"]);
  exchange("sqr-holdshort-hs1","readback-cross28r",ack,
    ["at Foxtrot cross runway two eight right then Alpha to runway two eight left tower one one eight point one"],
    ["cross two eight right at Alpha then Foxtrot to two eight left tower one one eight point one"]);
  exchange("sqr-cold-dep","copy-departure",ack,
    ["departure on one two five point two squawking four two six three"],
    ["departure one two five point two squawk four two six three correction squawk four two three six"]);
  exchange("sqr-arrival","inbound-approach",body=>"Squawk Approach, "+who+", "+body,
    ["five thousand five hundred twelve miles east inbound full stop with Alfa"],
    ["five thousand five hundred twelve miles west inbound full stop with Alfa"]);
  exchange("international-hotel","crossing-clearance",ack,
    ["cross one niner left at hotel runway one niner right via november tango"],
    ["cross one niner right at hotel runway one niner right via november tango",
     "cross one niner left at hotel runway one niner right via tango november"]);
  exchange("international-taxi","center-clearance",ack,
    ["cross two eight center at delta runway two eight left via sierra mike"],
    ["cross two eight right at delta runway two eight left via sierra mike",
     "cross two eight center at delta runway two eight right via sierra mike"]);
  exchange("international-taxi","crossing-clearance",ack,
    ["cross two eight right at foxtrot via alpha delta hold short of two eight center"],
    ["cross two eight left at foxtrot via alpha delta hold short of two eight center",
     "cross two eight right at foxtrot via delta alpha hold short of two eight center"]);
  exchange("international-arrival","bravo",ack,
    ["cleared into the Class Bravo maintaining five thousand five hundred"],
    ["not cleared into the Bravo maintain five thousand five hundred"]);
  exchange("secondLeg","transponder",ack,
    ["squawking four two six three","four two six three"],
    ["unable to squawk four two six three","squawking four six two three"]);
  exchange("secondLeg","release",ack,
    ["squawking V F R frequency change approved"],
    ["cannot squawk VFR"]);
  exchange("sqf-teardrop","td-8mi",field,
    ["eight miles southwest at forty five hundred overflying midfield at fifteen hundred for right downwind three zero"],
    ["eight miles southwest at fifteen hundred overflying midfield at forty five hundred for right downwind three zero",
      "eight miles southwest at forty five hundred overflying midfield at one thousand for right downwind three zero"]);
}

// Fly both final calls in a multi-lap encounter, then test instructions
// added between the short exercises in the longer Bravo and vector flights.
function encounter(key) {
  const m=situations.find(item=>item.id==="radio-"+key);
  const ctx=environment(m);
  const {steps}=buildEncounter(m,situations,callsign,ctx.weather,{level:"hard",variedTraffic:true});
  return (topic,format,yes,no)=>{
    const step=steps.find(s=>s.evalSpec && topic.test(s.hint));
    assert.ok(step,key+" / "+topic);
    compare(ctx,step,format,yes,no);
  };
}
const random=Math.random;
let seed=42971;
try {
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  manual();
  fullFlights();
  assert.equal(coveredFlights.size,MISSION_CATALOG.length+1);
  const circuit=encounter("local");
  const stop="turning final runway three zero for a full stop";
  const touch="turning final runway three zero for a touch and go";
  circuit(/final.*touch and go/i,field,[touch],[stop]);
  circuit(/final.*full stop/i,field,[stop],[touch]);
  const bravo=encounter("entry-ksqi");
  bravo(/cleared.*bravo/i,ack,["cleared into class Bravo direct to the airport"],["remaining outside Bravo proceeding direct"]);
  bravo(/tower one one eight/i,ack,["tower one one eight point one good day"],["tower one one eight point two"]);
  const vectors=encounter("vector");
  vectors(/negative contact/i,ack,["we do not see him yet"],["we see that aircraft"]);
  vectors(/own navigation/i,ack,["we will resume own nav"],["maintaining the assigned heading"]);
  vectors(/frequency change/i,ack,["squawking VFR frequency change approved"],["squawk four two six three frequency change approved"]);
}finally{Math.random=random}
console.log(accepted,"valid,",rejected,"invalid, across",coveredDrills.size,"drills,",coveredFlights.size,"flight legs and three extended encounters");
for(const f of failures) console.log(...f);
assert.equal(failures.length,0);
