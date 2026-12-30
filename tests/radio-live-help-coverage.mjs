// Verify the spoken models in Help with fresh weather, abbreviated
// addresses, different registrations and every aircraft students can pick.
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {pilot} from "./radio-live-driver.mjs";
import {frequencyFields,available,directions,AIRCRAFT_TYPES} from "../radio-live/flight.js";
import {callParts} from "../radio-live/call-parts.js";
import {exampleParts,examplePauses} from "../radio-live/example.js";
import {examples} from "../radio-live/help-takes.js";
import {moreCalls} from "../radio-live/cues.js";
import {recoveryCalls} from "../radio-live/guidance.js";
import {canUpdatePosition} from "../radio-live/ctaf.js";
import {routePhrases} from "../radio-live/ground-routes.js";
import {ends} from "../radio-live/runways.js";
import {recordingKey} from "../radio/js/voice-info.js";
import {audioFile} from "../radio/js/voice-pack.js";

const scripts=new Set(),files=new Set(),routes=new Set(),types=new Set();
function check(text){
  if(!text||scripts.has(text))return;
  scripts.add(text);
  const parts=exampleParts(text);
  assert.ok(parts?.length,"Missing example for "+text);
  const pauses=examplePauses(text,parts);
  if(text.includes(",")&&parts.length>1){
    assert.ok(pauses,"Unmatched clause boundary "+text);
    assert.equal(pauses.at(-1),0);
  }
  for(const id of parts){
    if(files.has(id))continue;
    files.add(id);
    const url=new URL("../radio/audio/"+audioFile(id),import.meta.url);
    assert.ok(existsSync(url),"Missing "+id+" from "+text);
  }
}
// Also exercise optional replies the default pilot never selects. In
// particular the UI normalizes curly apostrophes before looking up clips.
for(const text of Object.keys(examples))check(text);
for(const end of ends.KSQX){
  for(const [key,label] of routePhrases(end)){
    if(/^(keep|wait)/.test(key))continue;
    const text=label.slice(0,-1)+", Skyhawk Two Sierra Papa.";
    check(text);
    const w={field:{tower:true},station:"ground",cs:{fullSpoken:"Skyhawk Two Sierra Papa"}};
    for(const [,words] of callParts(w,text))check(words);
    const whole=examples[recordingKey(label)];
    assert.ok(whole,"Need an unbroken pilot route for "+label);
    assert.equal(exampleParts(text)[0],whole,"Split route "+label);
    routes.add(whole);
  }
}
let flights=0,checks=0,parts=0,optional=0;
const count=+(process.env.HELP_SEEDS||3);
for(const {id:field} of frequencyFields)for(const {id:mission} of available(field)){
  for(let turn=0;turn<count;turn++){
    const seed=turn+2,type=AIRCRAFT_TYPES[flights%AIRCRAFT_TYPES.length].id;
    const s=pilot({field,mission,seed,type,tail:seed%2?"N816CM":"N4567K",
      direction:directions[seed%directions.length],start:["hold","ramp","arrival","inbound"][seed%4]});
    const {flight,w}=s;
    types.add(w.cs.type);
    const start=flight.help().example;
    if(start)assert.ok(callParts(w,start),"Missing first-call study view for "+start);
    // The automatic pilot waits out landing traffic. Students can open
    // Help before then, including to ask for a position over CTAF.
    check(start);
    check(flight.help().alternative);
    if(start)assert.deepEqual(w.preview("“"+start+"”"),w.preview(start));
    function inspect(h){
      const rows=callParts(w,h.example);
      if(h.example&&w.need==="taxiRead")assert.ok(rows,"Missing route labels for "+h.example);
      if(rows){
        const withoutPunctuation=t=>t.replaceAll(", "," ").replace(/\.$/,"");
        assert.equal(withoutPunctuation(rows.map(([,text])=>text).join(" ")),withoutPunctuation(h.example));
        assert.ok(rows.every(([role,phrase])=>role&&phrase));
        for(const [,words] of rows)check(words);
        if(w.need==="taxiRead"){
          if(/cross Runway/i.test(h.example))assert.ok(rows.some(([key])=>key==="Where to cross"));
          if(/hold(?:ing)? short/i.test(h.example))assert.ok(rows.some(([key])=>key==="Where to stop"));
        }
        parts++;
      }
      const recovery=recoveryCalls(w,h).map(c=>c.text);
      const more=moreCalls(flight,h,recovery);
      const suggested=[h.example,h.alternative,...recovery,...more].filter(Boolean);
      assert.equal(suggested.length,new Set(suggested).size,"Repeated help for "+w.need);
      for(const text of suggested){
        checks++;
        check(text);
        const result=w.preview(text);
        assert.ok(!result.issue,[field,w.need,text,result.hint].join(" / "));
      }
      if(w.field.tower&&!w.contact&&h.example){
        const novice=h.example.replace(w.cs.fullSpoken,w.cs.fullSpoken+", student pilot");
        if(w.preview(novice).studentPilot)check(novice);
      }
      return suggested.length;
    }
    // The driver skips optional transmissions. Inspect Help once per
    // flight phase, fresh instruction or new CTAF mileage, without
    // transmitting anything or changing the student's flight.
    let sampled;
    s.drive(v=>{
      if(v.done||v.free&&v.parkings>0)return true;
      if(v.need!=="listen"||v.question||flight.goAroundDue)return;
      const miles=canUpdatePosition(v)?Math.round(v.frame.range(v.own.p)):"";
      const state=[v.own.phase,v.air.lastOwn?.serial,miles].join("/");
      if(state===sampled)return;
      sampled=state;
      optional+=inspect(flight.help());
    },(w,h)=>{
      sampled=null;
      inspect(h);
      if(seed%3===2&&!w.progressive&&/progressive taxi/i.test(h.alternative))return h.alternative;
      return h.example;
    },1800);
    flights++;
  }
}
assert.ok(optional>0,"No optional Help suggestions checked");
// Every button changes the optional announcement after the clearance.
{
  const s=pilot({field:"KSQM",mission:"option",seed:1,wind:320});
  s.drive(w=>w.need==="listen"&&w.canChoose);
  for(const plan of ["full","tng","low","stopgo"]){
    assert.ok(s.w.chooseOption(plan));
    const {example}=s.flight.help();
    const result=s.w.preview(example);
    assert.equal(result.act,"chooseOption",example);
    assert.equal(result.plan,plan,example);
    check(example);
  }
}
// A pilot turning from crosswind can be joining downwind at the
// moment the student reaches the 45, even before becoming established.
for(const where of ["on downwind","on the forty-five","in the pattern","joining downwind"]){
  check("Butler County traffic, Skyhawk One Seven Two Sierra Papa, staying outside the pattern for traffic "+where+", Runway two four, Butler County.");
}
// An inbound position changes even if the student never transmits.
for(const field of ["KSQM","KSQX","KSQT","KSQA"]){
  for(const mission of field==="KSQM"||field==="KSQX"?["inbound","transit"]:["inbound"]){
    const s=pilot({field,mission,seed:9});
    for(let seconds=0;seconds<=86;seconds++){
      const h=s.flight.help();
      check(h.example);check(h.alternative);
      for(const [,words] of callParts(s.w,h.example)||[])check(words);
      s.advance(1);
    }
  }
}
assert.ok(routes.size>500);
for(const type of AIRCRAFT_TYPES)assert.ok(types.has(type.id),type.id);
assert.equal(exampleParts("Taxi via an invented taxiway."),null);
console.log(flights,"flights,",checks,"suggestions ("+optional+" optional),",parts,"labelled calls,",scripts.size,"distinct examples,",routes.size,"continuous taxi routes and",files.size,"local clips passed.");
