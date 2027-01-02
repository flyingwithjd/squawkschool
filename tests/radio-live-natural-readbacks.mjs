// Conversational variants on real flight states. Include close but
// conflicting reports, so accepting a preposition never erases a number.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedFlight,recordedSeconds} from "./radio-live-duration.mjs";
import {normalizeAviationText, evaluateTransmission} from "../radio/js/evaluator.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {tails} from "../radio-live/cast.js";

let checked=0;
function visit(cfg,n,probes){
  const s=pilot({mission:"free",field:"KSQM",start:"ramp",seed:0,wind:140,
    direction:"north",type:"Archer",tail:"N648DL",...cfg});
  const {w,air}=s;air.duration=q=>recordedSeconds(w,q);
  let turn=0,found=0;
  s.drive(()=>turn===n,(w,h)=>{
    if(!h.example)return;
    const visit=probes[++turn];if(!visit)return;
    found++;
    const [need,check]=visit;
    assert.equal(w.need,need,JSON.stringify(cfg)+" "+turn);
    assert(air.key());
    try{
      for(const voice of [false,true]){
        const test=(text,act,details={})=>{
          const line=text.replace("@",w.cs.fullSpoken);
          const p=w.preview(line,voice);
          const message=JSON.stringify([turn,voice,line,p]);
          if(!act)assert.ok(p.issue||p.incursion||p.act==="repeat",message);
          else{
            assert(!p.issue&&!p.incursion,message);
            assert.equal(p.act,act,message);
            for(const [k,v]of Object.entries(details))assert.equal(p[k],v,message);
          }
          checked++;
        };
        check(test,w);
      }
    }finally{air.unkey();}
  },2100);
  assert.equal(found,Object.keys(probes).length);
}
visit({},9,{
  1:["ramp",t=>{
    t("Liberty Ground @ at the ramp can we get taxi out for some closed traffic with Bravo","groundStart",{advised:"closed"});
    t("Liberty Ground @ at the ramp with Bravo request taxi for a couple of circuits","groundStart",{advised:"closed"});
    t("Liberty Ground @ at the ramp with Bravo request taxi runway one four right closed traffic");
    t("Liberty Ground @ at the ramp request taxi runway four for some closed traffic with Bravo");
  }],
  2:["bayQuery",t=>{
    t("yeah we'll need a stop for checks @","bayChoice",{wants:true});
    t("we won't need the pad today thanks @","bayChoice",{wants:false});
    t("we'll need the run up pad for runway 14 right @");
  }],
  3:["limit",t=>{
    t("via Alpha to one four left short of Hotel we'll hold short of Hotel @","limit");
    t("via Alpha to one four left short of Hotel @");
    t("via Alpha to one four left short of Whiskey we'll hold short of Hotel @");
    t("via Alpha to one four right holding short of Hotel @");
  }],
  8:["switch",t=>{
    t("we'll go to one eighteen point one @","switch");
    t("we'll go to one eighteen point three @");
    t("we'll go to one two one point seven @");
  }],
  9:["departure",t=>{
    t("Liberty Tower @ holding short one four left at Kilo ready for departure planning to stay in left traffic","depart",{depart:"closed"});
    t("Liberty Tower @ holding short one four left ready for departure we'll be staying with you for a few laps","depart",{depart:"closed"});
    t("Liberty Tower @ holding short one four right ready for departure we'll be staying with you for a few laps");
    t("Liberty Tower @ holding short one four right at Kilo ready for departure planning to stay in left traffic");
  }]
});
visit({field:"KSQX",type:"Cherokee",...recordedFlight(9),seed:3,wind:50},16,{
  3:["taxiRead",t=>{
    t("Kilo cross runway three two right we'll stop and hold short of three two left @","taxiCopy",{key:"path32RK32L"});
    t("Kilo cross runway three two left we'll stop and hold short of three two right @");
    t("Kilo cross runway three two right we'll stop and hold short of three two right @");
  }],
  4:["taxiRead",t=>{
    t("crossing runway three two left at Kilo via Kilo Romeo remaining short of five left hold short runway five left @","taxiCopy",{key:"path32LKR5L"});
    t("crossing runway three two left at Kilo via Kilo Romeo remaining short of five right hold short runway five left @");
    t("crossing runway three two left at Kilo via Kilo Tango remaining short of five left hold short runway five left @");
  }],
  13:["extend",t=>{
    t("roger staying out on the right downwind you'll call my base @","extend");
    t("roger staying out on the right downwind we'll call our base @");
  }],
  16:["clear",t=>{
    t("Summit ground @ off runway five left onto Papa taxi to north ramp please","metroTaxi",{back:false});
    t("Summit ground @ off runway five left onto Bravo taxi to north ramp please");
  }]
});
visit({start:"hold",seed:3},2,{
  2:["hold",t=>{
    t("we'll be holding short at one four right @","hold");
    t("we'll be holding short at one four @");
    t("holding short at runway one four left @");
    t("holding short at one four right and holding short at one four left @");
  }]
});
visit({start:"hold",seed:4,tail:"N738SB",type:"Cessna"},4,{
  4:["takeoff",t=>{
    t("cleared to take off runway one four left left closed traffic @","takeoff");
    t("cleared to take off runway one four right left closed traffic @");
    t("not cleared to take off runway one four left left closed traffic @");
  }]
});
visit({start:"hold",mission:"vectors",seed:1,wind:320},2,{
  2:["radarCode",t=>{
    t("@ can you give me the transponder code again","repeat",{part:"code"});
    t("@ give me the departure frequency again","repeat",{part:"frequency"});
    t("@ give me the transponder code and frequency again","repeat",{part:undefined});
  }]
});
visit({field:"KSQT",seed:1,wind:120},12,{
  2:["departure",t=>t("Twin Star traffic @ number two holding short of runway one two for departure Twin Star","yield")],
  4:["report",t=>t("Twin Star traffic @ right downwind midfield for one two touch and go coming up Twin Star","report",{plan:"tng"})],
  12:["clear",t=>{
    t("Twin Star traffic @ just cleared one two on Alpha Three Twin Star","clear");
    t("Twin Star traffic @ cleared to land one two on Alpha Three Twin Star");
    t("Twin Star traffic @ just cleared three zero on Alpha Three Twin Star");
  }]
});
visit({field:"KSQT",mission:"touch",seed:5,wind:120},7,{
  7:["crosswind",t=>t("Twin Star traffic @ back on right crosswind after the touch and go runway one two Twin Star","crosswind",{plan:null})]
});
visit({field:"KSQA",seed:1,wind:60},1,{
  1:["ramp",t=>{
    t("Butler County traffic @ taxi from the ramp on Alpha out to six Butler County","via");
    t("Butler County traffic @ taxi from the ramp on Alpha out to two four Butler County");
  }]
});
for(const tail of tails){
  const callsign=buildCallsign("N"+tail);
  for(const text of ["cleared to take off","planning to stay in left traffic","a stop for checks","we won't need it"]){
    const digits=normalizeAviationText(text,callsign).digitText;
    assert(!/\d/.test(digits),digits);
    checked++;
  }
  for(const [line,expected]of [["holding short at one four right",true],["hold short of one four left",false],
    ["holding short at Alpha for runway one four right",false],["holding short at one four right and hold short of one four left",false]]){
    const p=evaluateTransmission(line+", "+callsign.fullSpoken,{callsign:true,holdShort:"14R"},{callsign,liveID:true,voice:true});
    assert.equal(p.passed,expected,line+" "+tail);
    checked++;
  }
}
console.log("Natural readbacks passed",checked,"checks across all 4 fields and",tails.length,"registrations.");
