// Literal radio phrases are deliberately independent of the built-in
// examples. An asterisk inserts the complete aircraft ID in a call-up.
import assert from "node:assert/strict";
import {createFrequency} from "../radio/js/frequency-world.js";
import {readPilot} from "../radio/js/frequency-pilot.js";

let count=0;
function cases(base,need,act,inputs,forbid=[]){
  const w=createFrequency({seed:101,...base});
  Object.assign(w,{need,contact:true,plan:"full",...base,field:w.field});
  w.lead=["follow","traffic","extend"].includes(need)?w.ahead:null;
  w.air.short=true;
  for(const [s,expect] of [...inputs.map(x=>[x,act]),...forbid.map(x=>[x,null])]){
    const text=s.includes("*")?s.replace("*","Skyhawk 198TX"):
      s.includes("#")?s.replace("#","Skyhawk Eight Tango X-ray"):s+", Skyhawk Eight Tango X-ray";
    const reply=readPilot(w,text);
    assert.equal(reply.act||null,expect,need+" / "+text+" / "+(reply.hint||reply.act));
    count++;
  }
}

const hold={start:"hold"},ground={start:"ramp"},arr={start:"arrival"},tower={...hold,depart:"north"};
cases(hold,"departure","depart",[
  "Liberty Tower * holding short of 32 at Mike ready to go",
  "ready at mike runway 32 northbound",
  "ready for takeoff holding short 32",
  "holding short runway 32 ready straight out",
  "holding short of three two at Mike ready for departure to the northeast"
],[
  "holding short ready 23",
  "taking runway 32 at mike ready to go",
  "ready holding short three two at bravo",
  "ready to go holding short 32 not yet ready",
  "request runway 32 cleared for takeoff"
]);
cases(hold,"hold","hold",[
  "holding short 32",
  "hold short runway three two",
  "we'll hold short of runway 32"
],[
  "hold short 23",
  "cleared to cross runway 32",
  "holding short 32 and crossing runway 32",
  "hold short and line up and wait runway 32",
  "not holding short runway 32",
  "hold short 32 and ready for takeoff",
  "cleared to takeoff 32"
]);
cases(tower,"lineup","lineup",[
  "runway 32 line up and wait",
  "lining up and waiting three two",
  "three two line up and wait"
],[
  "runway 32 cleared for takeoff",
  "runway 32 not lining up and waiting",
  "hold short runway 32",
  "line up and wait 23",
  "line up and wait, 32, cleared for takeoff",
  "hold position runway 32"
]);
cases(tower,"takeoff","takeoff",[
  "cleared for takeoff runway 32 right turnout",
  "right turn approved three two cleared for takeoff",
  "runway 32 cleared for takeoff, northbound"
],[
  "runway 23 cleared for takeoff right turn",
  "right turnout runway 32 cleared for takeoff and hold short",
  "runway 32 cleared for takeoff left turn",
  "line up and wait three two",
  "request to be cleared for takeoff runway 32 right turn",
  "runway 32 cleared for takeoff right turn southbound"
]);
cases({...hold,askDeparture:true},"takeoff","takeoff",[
  "cleared for takeoff runway 32 we'll be northbound",
  "32 cleared for takeoff heading to the east"
],[
  "runway 32 cleared for takeoff",
  "cleared for takeoff 23 we'll be southbound"
]);
cases(ground,"via","via",[
  "taxi via bravo mike runway three two",
  "runway 32 via B M",
  "taxi to runway 32 via bravo mike",
  "via Bravo then Mike 32"
],[
  "runway 32 taxi via mike bravo",
  "runway 32 taxi via bravo",
  "cross runway 32 via Bravo Mike",
  "taxi via Bravo Mike hold short of 32",
  "taxi 23 via bravo mike",
  "not taxiing runway 32 via bravo mike"
]);
cases(ground,"first","limit",[
  "left on bravo hold short foxtrot",
  "bravo holding short of foxtrot"
],[
  "right on bravo hold short of foxtrot",
  "via bravo hold short runway 32",
  "left on bravo hold short foxtrot crossing runway 32"
]);
cases(ground,"last","last",[
  "right on mike holding short of runway 32",
  "mike hold short runway three two"
],[
  "left on mike hold short runway three two",
  "right on mike hold short runway 23",
  "right on mike hold short runway 32 then crossing"
]);
cases({...ground,squawkAssigned:true},"switch","switch",[
  "squawk 4263 tower 118.1",
  "over to tower one one eight point one squawk four two six three"
],[
  "tower 118.1",
  "squawk 4264, tower 118.1",
  "squawk 4263 tower 118.3"
]);
cases(hold,"vfr","vfr",[
  "squawk vfr",
  "squawk 1200",
  "squawking twelve hundred"
],[
  "squawk 1201",
  "squawk vfr ident",
  "squawk VFR four two six three"
]);
cases(arr,"traffic","visual",[
  "traffic in sight",
  "we've got the Cirrus",
  "we have him in sight"
],[
  "we have the airport in sight",
  "traffic in sight on ADS-B",
  "we'll report traffic in sight",
  "Cherokee in sight"
]);
cases(arr,"traffic","search",[
  "negative contact",
  "looking",
  "we do not see him",
  "traffic not in sight",
  "negative no traffic in sight yet but we're looking at 12"
]);
cases(arr,"follow","follow",[
  "we'll follow the Cirrus",
  "number two behind the Cirrus",
  "traffic in sight number two following",
  "following the Cirrus number two runway 32",
  "number two following Cirrus continuing runway 32"
],[
  "number one",
  "number two following Cherokee",
  "number one following Cirrus",
  "number three behind the Cirrus",
  "follow traffic runway 23"
]);
cases(arr,"extend","extend",[
  "extend downwind you'll call base",
  "extending right downwind you call my base",
  "extending downwind"
],[
  "extending downwind i'll call base",
  "extending downwind we'll call our base",
  "turning base",
  "extending downwind and turning right base",
  "extending, runway 23"
]);
cases(arr,"continue","continue",[
  "continuing 32",
  "runway 32 continue",
  "roger"
],[
  "cleared to land 32",
  "continuing, cleared to land runway 32",
  "continue runway 23"
]);
cases(arr,"land","land",[
  "cleared to land runway 32",
  "32 clear to land",
  "runway three two cleared to land"
],[
  "runway 32 cleared for takeoff",
  "runway 32 cleared touch and go",
  "not cleared to land runway 32",
  "runway 23 cleared to land",
  "runway three two cleared to land and go around",
  "am I cleared to land 32"
]);
cases({...arr,plan:"tng"},"land","land",[
  "runway 32 cleared touch and go",
  "runway 32 cleared for the touch and go"
],[
  "32 cleared for the option",
  "32 cleared to land",
  "cleared touch and go runway 32 and cleared to land"
]);
cases({...arr,plan:"option"},"land","land",[
  "runway 32 cleared option",
  "runway 32 cleared for the option"
],[
  "32 cleared touch and go"
]);
cases(arr,"report","report",[
  "midfield right downwind runway 32 full stop",
  "right downwind runway 32 touch and go",
  "right downwind runway three two request the option"
],[
  "negative right downwind runway 32 full stop",
  "left downwind 32 touch and go",
  "right downwind 23",
  "request to enter downwind runway 32",
  "not on right downwind 32"
]);
cases({...arr,field:"KSQA"},"report","report",[
  "Butler County traffic * left downwind runway 24 full stop Butler County",
  "Butler County traffic # left downwind two four touch and go Butler County"
],[
  "Butler County traffic * left downwind runway two four cleared to land Butler County",
  "Twin Star traffic * left downwind runway 24 full stop Twin Star"
]);
cases({...arr,plan:"low"},"land","land",["32 cleared low approach","cleared for a low approach runway 32"],["32 cleared to land"]);
cases({...arr,plan:"stopgo"},"land","land",["32 cleared stop and go"],["32 cleared touch and go"]);
cases(tower,"lineup","more",["unable","unable, need a minute","not ready"]);
cases(tower,"takeoff","more",["not ready, need a minute"]);
cases(arr,"traffic","repeat",["say again","say again slower","could you repeat that"]);
cases(ground,"second","second",["via bravo hold short of mike"],[
  "bravo cross foxtrot then hold short mike",
  "bravo hold short mike and line up",
  "bravo past mike hold short mike",
  "bravo not holding short of mike"
]);
cases({...hold,field:"KSQA"},"departure","query",[
  "Cirrus on final how far out are you",
  "Cirrus report your position",
  "Butler County traffic * traffic on base say distance Butler County"
],[
  "Twin Star traffic Cirrus how far out",
  "any traffic in the area say position",
  "Butler County traffic Cirrus are you clear taking the runway"
]);
const inbound={start:"inbound",contact:false};
cases(inbound,"inbound","inbound",[
  "Liberty Tower * ten miles southeast two thousand five hundred inbound full stop with Foxtrot",
  "Liberty Tower * 10 southeast 2500 inbound to land",
  "Liberty Tower * ten miles to the southeast at twenty five hundred inbound for the option",
  "Liberty Tower * 10 miles southeast at 2500 inbound runway 32 for touch and go"
],[
  "Liberty Tower * 8 miles southeast 2500 inbound full stop",
  "Liberty Tower * 10 miles southwest 2500 inbound full stop",
  "Liberty Tower * ten miles southeast 2500 inbound full stop runway 23",
  "Liberty Tower * 10 miles southeast at 2500 cleared to land 32",
  "Liberty Tower * ten miles southeast inbound full stop"
]);
cases(inbound,"entryInstruction","entryInstruction",[
  "straight in 32 report three mile final",
  "make straight in runway three two will call three miles on final",
  "straight in for 32 we’ll report a three mile final"
],[
  "straight in 32 report one mile final",
  "straight in 32 report 3 mile final cleared to land",
  "straight in runway 23 report 3 mile final",
  "straight in for 32 report 3 mile final and 5 mile final",
  "unable straight in 32 report three mile final"
]);
cases({...inbound,seed:100},"entryInstruction","entryInstruction",[
  "enter right downwind 32 will report midfield",
  "right hand downwind runway three two call midfield"
],[
  "enter right downwind 32 will report base",
  "left downwind 32 report midfield",
  "report midfield right downwind runway 23"
]);
cases(inbound,"threeFinal","threeFinal",[
  "three mile final runway three two",
  "three miles on final 32",
  "3 miles out on final runway 32",
  "reporting 3 mile final for 32",
  "3 mile final"
],[
  "one mile final for 32",
  "3 mile final 23",
  "3 mile final runway 32 cleared to land",
  "will report 3 mile final 32"
]);
cases(inbound,"continueOne","continueOne",[
  "continuing 32 will call one mile final",
  "report 1 mile final"
],["cleared to land will call 1 mile final","will call three mile final"]);
cases(inbound,"oneFinal","threeFinal",[
  "1 mile final 32","one mile on final runway 32"
],["report three mile final","one mile final 23"]);
cases({...inbound,field:"KSQT"},"inbound","inbound",[
  "Twin Star traffic # ten miles southwest 2500 inbound to overfly midfield runway 30 full stop Twin Star",
  "Twin Star traffic # 10 miles southwest twenty five hundred crossing overhead for the teardrop full stop Twin Star"
],[
  "Twin Star traffic # 10 miles southwest 2500 inbound for a straight in full stop 30 Twin Star",
  "Twin Star traffic # 10 miles northeast 2500 inbound to overfly midfield runway 30 full stop Twin Star"
]);
cases({...inbound,field:"KSQA"},"overhead","overhead",[
  "Butler County traffic # crossing midfield at fifteen hundred teardrop for left downwind runway 24 Butler County"
],[
  "Butler County traffic # crossing midfield at one thousand teardrop for left downwind runway 24 Butler County",
  "Butler County traffic # crossing midfield at fifteen hundred teardrop for right downwind runway 24 Butler County"
]);
cases({...inbound,field:"KSQT"},"on45","on45",[
  "Twin Star traffic # on the 45 for right downwind runway 30 Twin Star"
],["Twin Star traffic # on the 45 for left downwind runway 30 Twin Star"]);
console.log(count+" spoken and typed variants checked.");
