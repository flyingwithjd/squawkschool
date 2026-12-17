import assert from "node:assert/strict";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {buildCallsign,speakRunway} from "../radio/js/callsign.js";
import {AIRPORTS} from "../radio/data/airports.js";
import {course} from "../radio/data/school.js";
import {runwayPlan} from "../radio/data/runways.js";

const crossingToHold={crossRunway:"22R",crossAt:"F",taxiways:["A","D"],holdShort:"22C"};
const center={crossRunway:"22C",crossAt:"D",taxiways:["S","M"],destination:"22L"};
const taxi={runway:"13R",runwayCritical:true,taxiways:["B","H"],holdShort:"13L"};
const hotel={crossRunway:"13L",crossAt:"H",taxiways:["N","T"],destination:"13R"};
const ready={facility:["international tower"],holdShort:"13R",readyAt:"Tango",
  keywords:[{label:"Ready for departure",any:["ready","departure"],critical:true}]};
const good=[
  [ready,["International Tower, holding short of runway 13R at Tango, ready for takeoff"]],
  [crossingToHold,[
    "Cross Runway 22 Right at Foxtrot, taxi via Alpha Delta, hold short of Runway 22 Center",
    "crossing two two right on Foxtrot, Alfa then Delta, holding short two two centre",
    "at taxiway Foxtrot cross runway 22R, via Alpha and Delta, hold short 22C",
    "cross at Foxtrot two two right then taxi Alpha Delta and hold short of the runway 22 C",
    "cross 22R at F via A D hold short of 22C",
    "cross Rwy 22R at F via Alpha to Delta and hold short of 22Centre",
    "via Alpha Delta to hold short 22 center after crossing 22 right at Foxtrot",
    "cross 22 right at Foxtrot via Alpha Delta, hold short of 22 left correction 22 center"
  ]],
  [center,[
    "cross runway 22 center at Delta, runway 22 left via Sierra Mike",
    "at Delta, crossing two two centre, via Sierra Mike to two two left",
    "22L, cross 22C at D, via S M",
    "Delta, crossing two two center, taxi via Sierra to Mike, runway 22L",
    "cross 22C Delta, via Sierra Mike to two two left",
    "cross at Delta runway two two center then Sierra Mike to Runway 22L",
    "crossing 22 C on Delta, taxi to runway 22 left via Sierra and Mike"
  ]],
  [taxi,[
    "runway 13 right via Bravo Hotel, hold short of Runway 13 Left",
    "one three right, taxi Bravo then Hotel, holding short one three left",
    "13R via B H hold short 13L"
  ]],
  [hotel,[
    "cross runway 13 left at Hotel, runway 13 right via November Tango",
    "crossing one three left on Hotel, November Tango to thirteen right",
    "runway 13R, cross 13L at H, taxi via N T",
    "via November Tango to runway one three right after crossing one three left on Hotel"
  ]]
];
const bad=[
  [ready,[
    "International Tower, holding short 13R at Tango ready for takeoff then cleared for takeoff",
    "International Tower, holding short 13R at Tango ready for departure then taking the runway"
  ]],
  [crossingToHold,[
    "cross 22R at F via A D",
    "via Alpha Delta hold short 22C",
    "cross 22C at F via A D hold short 22R",
    "cross 22R at F via A D hold short 22R",
    "cross 22R at F via A D hold short 22",
    "cross 22R at F via A D hold short 22C and 22L",
    "cross 22R at F via A D hold short 22C left",
    "cross 22R at F via A D hold short 22C correction 22L",
    "cross 22R at F via D A hold short 22C",
    "cross 22R at F via Alpha Kilo Delta hold short 22C",
    "cross 22R at Delta via Alpha Foxtrot hold short 22C",
    "cross 22R via Alpha Delta hold short 22C",
    "hold short 22C then cross 22R at F via A D",
    "Alpha Delta then cross 22R at F hold short 22C",
    "cross 22R at F after taxi via A D hold short 22C",
    "cross 22R at F via A D hold short 22C then cross 22C",
    "cross 22R at F via A D hold short 22C then take off 22C",
    "cross 22R at F via A D hold short 22C then enter 22C",
    "cross 22R at F hold short 22C then taxi via A D",
    "cross 22R at F via A D hold short 22C then proceed across 22 Center",
    "cross 22R at F via A D hold short 22C and line up and wait",
    "confirm cross 22R at F via A D hold short 22C",
    "unable to cross 22R at F via A D hold short 22C",
    "cross 22R at F via A D do not hold short 22C"
  ]],
  [center,[
    "cross 22L at D 22C via S M",
    "cross 22 at D 22L via S M",
    "cross 22C at D 22 via S M",
    "cross 22C at D 22R then 22L via S M",
    "cross 22C at D 22L via S M then 22R",
    "cross 22C at D 22L via S M then cross runway 22 right",
    "cross 22C at D 22L via S M hold short runway 22R",
    "cross 22C at F 22L via S M",
    "cross 22C at D 22L via M S",
    "cross 22C via Sierra Mike to 22L at Delta",
    "cross 22C at D via S M",
    "can we cross 22C at D via S M to 22L",
    "confirm crossing 22C at D then S M to 22L",
    "cross 22C at D via S M to 22L hold position",
    "via Sierra Mike then cross 22 center at Delta to 22 left",
    "cross 22C at D 22L via S M cleared for takeoff"
  ]],
  [taxi,[
    "runway 13 left via Bravo Hotel hold short 13 right",
    "runway 13 right via Bravo Hotel cross 13 left",
    "runway 13 right via Bravo Hotel hold short 13 left and cross 13 left",
    "runway 13 right via Hotel Bravo hold short 13 left",
    "runway 13 right via Bravo Hotel hold short of 13"
  ]],
  [hotel,[
    "cross runway one three left at Hotel taxi via Tango November to one three right",
    "cross 13R at H 13L via N T",
    "cross 13L at H via N T 13L",
    "cross 13L at H via N T to 13 right and cross runway 13 right"
  ]]
];

assert.equal(speakRunway("22C"),"two two center");
assert.equal(speakRunway("22 centre"),"two two center");
assert.equal(speakRunway("13R"),"one three right");
let count=0;
for(const voice of [false,true]){
  for(const id of ["N172SP","N814NT"]){
    const callsign=buildCallsign(id),ctx={callsign,airport:AIRPORTS.KSQI,voice,abbrevAllowed:false};
    for(const [cases,pass] of [[good,true],[bad,false]]){
      for(const [params,lines] of cases)for(const line of lines){
        const spec={callsign:true,taxiCritical:true,...params};
        const opening=params.facility ? line.replace("Tower,","Tower, "+callsign.fullSpoken+",") : callsign.fullSpoken+", "+line;
        for(const text of [line+", "+callsign.fullSpoken,opening]){
          const result=evaluateTransmission(text,spec,ctx);
          assert.equal(result.passed,pass,(voice?"Voice":"Type")+" | "+text+" | "+result.missingCritical.join(", "));
          count++;
        }
      }
    }
  }
}
// Exercise the authored scenarios separately. A correct key in a standalone
// test cannot catch a stale heading or a missing instruction in a lesson.
const airport=AIRPORTS.KSQI;
const weather={atisCode:"M",atisWord:"Mike",windDir:220,windSpd:6,
  observedUTC:"1853",altimeter:"30.02",temp:18,dew:8};
let hints=0;
for(const id of ["international-hotel","international-taxi"]){
  const mission=course.find(m=>m.id===id);
  assert.equal(mission.airportId,airport.id);
  for(let tower=1;tower<=36;tower++){
    const plan=runwayPlan(airport.id,{tower});
    for(const tail of ["N172SP","N814NT","N1313R","N22C","N22L","N1322D"]){
      const callsign=buildCallsign(tail);
      const run=plan.scenario(mission.build(callsign,weather,"real",{}));
      const crossings=run.steps.filter(s=>s.evalSpec?.crossRunway);
      assert.equal(crossings.length,id==="international-hotel"?1:2);
      for(const step of run.steps.filter(s=>s.hint))for(const voice of [true,false]){
        const result=evaluateTransmission(step.hint,step.evalSpec,{callsign,weather,airport,voice});
        assert.ok(result.passed,[id,step.id,step.hint,result.missingCritical].join(" | "));
        hints++;
      }
    }
  }
}
console.log(count+" international readbacks and "+hints+" example calls passed.");
