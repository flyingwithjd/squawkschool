// Exercise both raw typed calls and interpreted mic transcripts. Colloquial
// calls here test understanding and are not suggested phraseology.
import assert from "node:assert/strict";
import {AIRPORTS} from "../radio/data/airports.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {situations} from "../radio/data/situations.js";

const callsign = buildCallsign("N172SP");
const weather = {atisCode:"A",atisWord:"Alfa"};
const who = "Skyhawk one seven two Sierra Papa";
const field = body => "Squawk Field traffic, "+who+", "+body+", Squawk Field";
let count=0;
function exercise(id, index, format, valid, invalid) {
  const mission = situations.find(m=>m.id==="radio-"+id);
  const spec = mission.build(callsign,weather).steps.filter(s=>s.evalSpec)[index].evalSpec;
  for (const voice of [false,true]) {
    const ctx = {voice,callsign,weather,airport:AIRPORTS[mission.airportId]};
    for (const body of [...valid,...invalid]) {
      const line = format(body);
      const result = evaluateTransmission(line,spec,ctx);
      assert.equal(result.passed,valid.includes(body),line+" / "+result.summary);
      count++;
    }
  }
}
const readback = body=>body+", "+who;
exercise("taxi",0,body=>"Good morning Squawk Regional Ground "+who+" at the FBO apron "+body,
  ["we've got Alpha ready to taxi","request taxi copied the ATIS Alfa","taxi with information Alpha"],
  ["we do not have Alpha ready for taxi","with Alfa we are not yet ready to taxi","request taxi without information Alfa","request taxi information Bravo","request taxi with Bravo information Alfa","not ready to taxi with Alpha"]);
exercise("taxi",1,readback,
  ["taxi to runway two eight right on Bravo Mike","runway 28R Bravo Mike have a good day","two eight right taxi Bravo to Mike","runway 28R via Bravo and then a right onto Mike","via taxiways Bravo and Mike runway 28R"],
  ["runway 28R taxi Mike then Bravo","runway 28R via Bravo then Charlie then Mike","runway 28R via Bravo","runway 28R via Bravo Mike Foxtrot"]);
exercise("crossing",1,readback,
  ["crossing runway 28 right on Foxtrot","cross two eight right at taxiway Foxtrot"],
  ["not crossing runway 28 right at Foxtrot","cross runway 28 left at Foxtrot","cross 28 right at Mike"]);
exercise("lineup",0,readback,
  ["lining up and waiting two eight right","two eight right line up and wait"],
  ["confirm line up and wait two eight right","line up and wait cleared for takeoff two eight right"]);
exercise("finish",1,readback,
  ["runway two eight right cleared for landing","clear to land 28R"],
  ["cleared to land 28R 28L","two eight right cleared to land two eight left","are we cleared to land 28R","cleared to land 28R cleared for the option","cleared to land 28 left","cleared to land 28R go around"]);
exercise("circuit",0,field,
  ["right midfield downwind runway 30 touch and go","turning right onto downwind runway 30 for a touch and go","left downwind correction right downwind runway 30 touch and go"],
  ["left downwind right downwind runway 30 touch and go","right downwind correction left downwind runway 30 touch and go","not right hand downwind runway 30 touch and go","right downwind runway 30 full stop touch and go"]);
exercise("local",0,field,
  ["taking runway 30 staying right closed","departing runway 30 right hand traffic"],
  ["holding short runway 30 right closed traffic","taking runway 30 left hand traffic","taking runway 30 left traffic right traffic"]);
exercise("clear",0,field,
  ["vacated runway 30 at Alpha two","off runway 30 on Alfa 2","clear of runway 30 at A2"],
  ["vacated runway 30 at Alpha","off runway 30 on Alpha three",
    "taking off runway 30 at Alpha two","not yet clear of runway 30 at Alpha two","will clear runway 30 at Alpha two"]);
for(const voice of [false,true]) {
  const ctx = {callsign,voice,weather,airport:AIRPORTS.KSQR};
  const status = (body,trafficReport="sequence") => evaluateTransmission(readback(body),{trafficReport},ctx);
  for (const call of ["got the traffic","we see him","Cherokee in sight","visual on the traffic","we see the Cherokee"]) {
    assert.equal(status(call).contact,"sighted",call);
    assert.equal(status(call,"unseen").passed,false,call);
  }
  for (const call of ["no traffic spotted","no joy","we don't have him yet","still looking","negative visual contact","we cannot see the traffic"]) {
    assert.equal(status(call).contact,"searching",call);
  }
  for (const call of ["we'll report him in sight","we'll report the Cherokee in sight","we have it on TCAS","we'll report traffic in sight","field in sight","we have the traffic on ADS-B","got him on the display","negative contact traffic in sight","roger"]) {
    assert.equal(status(call).passed,false,call);
  }
  const bravo = {...ctx,airport:AIRPORTS.KSQI,weather:{atisWord:"Bravo",atisCode:"B"}};
  const step = situations.find(m=>m.id==="radio-entry-ksqi").build(callsign,bravo.weather).steps[0];
  assert.ok(evaluateTransmission(step.hint,step.evalSpec,bravo).passed);
  assert.ok(!evaluateTransmission(step.hint.replace("request Bravo clearance","inbound"),step.evalSpec,bravo).passed);
}
console.log(count+" phrase checks plus traffic sighting and search responses passed");
