import assert from "node:assert/strict";
import {localFlights} from "../radio/data/local-flights.js";
import {runwayPlan} from "../radio/data/runways.js";
import {createAirport} from "../radio/data/airports.js";
import {AIRCRAFT_TYPES,buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";

const weather={atisCode:"M",atisWord:"Mike"};
const fields=["KSQA","KSQT","KSQM","KSQR"];
assert.deepEqual(localFlights.map(m=>m.airportId),fields);
let examples=0,variants=0;

function launch(id,heading,tail="N172SP",type="Skyhawk"){
  const mission=localFlights.find(m=>m.airportId===id);
  const config={field:heading,tower:heading};
  const airport=createAirport(id,config),callsign=buildCallsign(tail,type);
  const context={airport,callsign,weather};
  const flight=runwayPlan(id,config).scenario(mission.build(callsign,weather,"real",{}));
  const grade=(step,text,voice)=>evaluateTransmission(text,step.evalSpec,{...context,voice});
  return {flight,airport,callsign,grade};
}

// The reference scripts rotate to student-facing signs, headings and traffic
// patterns. Check every heading, selected aircraft type, path and radio step.
for(const id of fields)for(let n=1;n<=36;n++)for(const type of AIRCRAFT_TYPES) {
  const {flight,airport,grade,callsign}=launch(id,n,"N412M",type.id);
  const node=key=>assert.ok(airport.nodes[key],id+" missing "+key);
  node(flight.startNode);
  assert.ok(Object.values(airport.freqs).some(f=>f.freq===flight.startFreq));
  const ids=new Set();
  const traffic=new Set();
  let decisions=0;
  const stage=actors=>{
    traffic.clear();
    for(const t of actors){
      assert.notEqual(t.label,callsign.displayFull);
      node(t.nodeId);
      traffic.add(t.id);
    }
  };
  stage(flight.initialTraffic);
  for(const step of flight.steps){
    const key=[id,n,step.id].join(" ");
    assert.ok(step.id && !ids.has(step.id),key);
    ids.add(step.id);
    if(step.stageTraffic)stage(step.stageTraffic);
    if(step.freqKey)assert.ok(airport.freqs[step.freqKey]);
    if(step.broadcast?.trafficId)assert.ok(traffic.has(step.broadcast.trafficId));
    if(step.kind==="taxi"){
      assert.equal(step.choices.filter(c=>c.correct).length,1,key);
      if(step.choices.length>1)decisions++;
      for(const choice of step.choices){
        if(!choice.correct)assert.ok(choice.lesson,key);
        else assert.ok(choice.path.length,key);
        for(const target of choice.path||[])node(target);
        for(const move of choice.trafficMoves||[]){
          assert.ok(traffic.has(move.id),key);
          for(const target of move.path)node(target);
        }
      }
    }else if(step.kind==="listen"){
      assert.ok(step.broadcast.text.includes(airport.shortName),key);
    }else{
      assert.ok(step.hint && step.evalSpec,key);
      for(const voice of [true,false]){
        const result=grade(step,step.hint,voice);
        assert.ok(result.passed,[key,step.hint,result.missingCritical].join(" / "));
        examples++;
      }
    }
  }
  assert.ok(decisions>=1,id);
}

// Each radio exchange accepts a realistic alternate phrasing and rejects a
// dangerous or contradictory one. Exercise typed and spoken grading.
function check(id,cases){
  const {flight,grade,callsign}=launch(id);
  assert.deepEqual(flight.steps.filter(s=>s.hint).map(s=>s.id),Object.keys(cases));
  for(const [key,[yes,no]] of Object.entries(cases)){
    const step=flight.steps.find(s=>s.id===key);
    for(const [pass,lines] of [[true,yes],[false,no]]){
      for(const text of lines)for(const voice of [true,false]){
        const result=grade(step,text,voice);
        assert.equal(result.passed,pass,[id,key,text,result.missingCritical].join(" / "));
        variants++;
      }
    }
    const address=step.evalSpec.allowAbbrev?callsign.abbrevSpoken:callsign.fullSpoken;
    assert.ok(step.hint.includes(address),key+" expected "+address);
    assert.equal(grade(step,step.hint.replace(address,""),false).passed,false,key+" missing callsign");
  }
}
const county=text=>"Butler County traffic, Skyhawk 172SP, "+text+", Butler County";
const twin=text=>"Twin Star traffic, Skyhawk 172SP, "+text+", Twin Star";
const end=text=>text+", Skyhawk 172SP";
check("KSQA",{
  "go-around":[[county("going around two four"),"Skyhawk 172SP going around"],
    [county("going around runway 6"),county("not going around runway 24"),county("going around runway 24 for a full stop")]],
  "second-downwind":[[county("midfield left downwind runway two four")],
    [county("right downwind runway 24"),county("left downwind runway 24 taking off"),county("left downwind runway 24 right downwind")]],
  "second-base":[[county("turning left onto base runway 24")],[county("right base runway 24")]],
  "second-final":[[county("one mile final runway 24 for a full stop")],
    [county("final runway 24 touch and go"),county("final runway 24 full stop touch and go")]],
  clear:[[county("vacated runway 24 on Alfa two")],[county("vacated runway 24"),county("not clear of runway 24 on Alfa two"),county("still on runway 24 on Alfa two")]]
});
check("KSQT",{
  holding:[[twin("hold short of three zero")],
    [twin("holding short runway 30 then crossing"),twin("departing runway 30"),twin("holding short runway 12")]],
  departing:[[twin("departing runway three zero to the north")],
    [twin("taking runway 30 southbound"),twin("taking runway 30 northbound right closed traffic"),twin("departing runway 30 northbound for left traffic"),twin("holding short runway 30 departing north")]],
  away:[[twin("6 miles north of the airport, outbound")],
    [twin("six miles north inbound"),twin("six miles south departing north"),twin("ten miles north departing the pattern")]]
});
check("KSQM",{
  request:[["Liberty Tower Skyhawk 172SP ready for departure runway 32 at Mike request right traffic"],
    ["Liberty Tower Skyhawk 172SP ready for departure runway 32 at Mike request left traffic",
     "Liberty Tower Skyhawk 172SP holding short runway 32 at Foxtrot ready for departure right closed traffic"]],
  departure:[[end("right traffic report midfield runway three two cleared for takeoff")],
    [end("right traffic report midfield runway 32 line up and wait"),end("runway 32 cleared for takeoff right traffic"),
     end("runway 32 cleared for takeoff left closed traffic report midfield"),end("runway 32 cleared for takeoff right traffic not reporting midfield")]],
  midfield:[[end("midfield right downwind three two for a full stop")],
    [end("midfield left downwind runway 32 full stop"),end("midfield right downwind runway 32 touch and go")]],
  decline:[[end("unable"),"Skyhawk 172SP negative",end("cannot make a short approach"),end("unable request normal pattern")],
    [end("roger"),end("unable to hear"),end("unable to make a normal approach"),end("affirm we can make short approach"),
     end("unable short approach cleared to land")]],
  extension:[[end("extend my downwind tower will call base")],
    [end("turning right base"),end("extend downwind I will call my own base"),end("extend downwind turning base now"),end("unable extend downwind you will call base")]],
  land:[[end("cleared to land runway 32 turning right base now")],
    [end("right base runway 32 cleared for the option"),end("left base runway 32 cleared to land"),
     end("right base runway 14 cleared to land"),end("right base runway 32 cleared to land going around")]]
});
const route=[
  [end("two eight right via Bravo then Mike"),end("runway 28R via Bravo Mike hold short of 28R")],
  [end("runway 28 right via Mike Bravo"),end("runway 28 right via Bravo Foxtrot Mike"),
    end("runway 28 left via Bravo Mike"),end("runway 28 right via Bravo Mike crossing 28R")]
];
check("KSQR",{
  request:[["Squawk Ground Skyhawk 172SP at the ramp with Mike ready to taxi"],
    ["Squawk Ground Skyhawk 172SP at the ramp with Foxtrot ready to taxi",
     "Squawk Tower Skyhawk 172SP at the ramp with Mike ready to taxi"]],
  original:route,
  amendment:[[end("hold short taxiway Foxtrot")],
    [end("hold short Mike"),end("hold short Foxtrot then cross Foxtrot"),end("negative hold short of Foxtrot")]],
  revised:route,
  handoff:[[end("over to Tower 118.1"),end("Squawk Ground over to Tower 118.1")],[end("tower 121.7"),end("ground 118.1")]]
});
console.log(examples+" rotated examples and "+variants+" pilot variants passed across four new flights.");
