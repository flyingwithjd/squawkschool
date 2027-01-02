// A rotating registration is a precise identifier, never a hint to the
// intent scorer about the answer expected by the simulation.
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {inspectCall} from "../radio-live/receiver.js";
import {makeCast} from "../radio-live/roster.js";
import {AIRCRAFT_TYPES,radioPrefixes,spellString} from "../radio/js/callsign.js";
import {tails} from "../radio-live/cast.js";
import {pilot} from "./radio-live-driver.mjs";

let guarded=0,readiness=0;
for(const field of ["KSQM","KSQX"])for(const {id:type} of AIRCRAFT_TYPES){
  const cfg=makeCast({type});
  cfg.cast.info="Oscar";
  const w=new Flight({field,type,mission:"free",seed:41,...cfg}).world;
  const station=w.field.short+" Ground, ",id=w.cs.fullSpoken;
  const ramp=w.field.metro?"north ramp":"F B O ramp";
  const request="at the "+ramp+" with information Oscar, ready to taxi for departure to the south";
  const first=inspectCall(w,station+id+", "+request,true);
  assert.equal(first.local.act,"groundStart");
  assert(first.use);
  assert.equal(first.sentence,"at the "+(w.field.metro?"":"fbo ")+"ramp ready to taxi for departure");
  for(const line of ["November "+spellString(w.cs.body)+", "+request,request+", "+id]){
    const r=inspectCall(w,station+line,true);
    assert.equal(r.sentence,first.sentence,line);
    assert.deepEqual(r.local,first.local);
  }
  const neighbor=w.cs.body.replace(/.$/,c=>/\d/.test(c)?String((Number(c)+1)%10):c==="P"?"M":"P");
  const other=inspectCall(w,station+"November "+spellString(neighbor)+", "+request,true);
  assert.equal(other.local.reply,"sayFull");
  assert(!other.use);
  for(const traffic of [...radioPrefixes,"Bonanza","Mooney","Skylane"]){
    const call=station+id+" behind "+traffic+" four one two mike, requesting progressive taxi";
    assert.equal(inspectCall(w,call,true).use,false,call);
    guarded++;
  }
}

// Keep the previous clearance in the world. A question or a delayed
// readiness report must never count as a completed run-up.
for(const [i,tail] of tails.entries()){
  const s=pilot({field:"KSQM",direction:"north",mission:"depart-ramp",seed:i%12,tail:"N"+tail,wind:140});
  const {w,air}=s,id=w.cs.fullSpoken;
  s.send("Liberty Ground, "+id+", with a request");
  s.until(()=>air.active?.own);s.until(()=>!air.busy);
  s.send("Liberty Ground, "+id+", request taxi to the run-up area");
  s.until(()=>w.need==="spot"&&!air.busy);
  s.drive(w=>w.need==="runupReady");
  const side=w.field.rw==="14R"?"right":"left";
  const done=[
    "run up complete ready to taxi to runway one four "+side+" when able",
    "we finished the run up","ready to taxi","engine checks are done",
    "ground checks complete ready to proceed","we are done in the run up area",
    "run up complete request progressive taxi","run up completed",
    "I finished my run up ready to taxi","I did my run up ready to continue"
  ];
  const pending=[
    "not all set in the run up area","we have not finished our run up","not yet ready to proceed",
    "run up complete but not ready to taxi","run up complete but we are waiting for our passenger",
    "something is wrong with the engine run up complete","i think my run up is complete",
    "we will be ready to taxi when the run up is done","ready to copy","we still need another minute",
    "need to finish checks","request progressive taxi when our run up is complete",
    "run up not done ready to listen","we have no brakes run up complete",
    "I didn't finish my run up","I still need to finish my checks"
  ];
  for(const t of [...done,...pending]){
    for(const raw of ["liberty ground uh "+id+" "+t,t+" "+id,t+" november "+spellString(tail)]){
      const {local}=inspectCall(w,raw,true);
      assert.equal(local.act==="bayReady",done.includes(t),raw);
      readiness++;
    }
  }
}
console.log("PASS",guarded,"other traffic references and",readiness,"run-up readiness checks");

let checks=0;
for(const [i,tail] of tails.entries()){
  const w=new Flight({field:"KSQM",mission:"free",seed:41,tail:"N"+tail}).world;
  const own=spellString(tail),other=spellString(tails[(i+11)%tails.length]);
  const info=w.weather.atisWord;
  const request=address=>inspectCall(w,"Liberty Ground, "+address+", at the ramp with information "+info+", request taxi for departure south",true);
  const expected=request("Skyhawk "+own);
  assert(expected.use);
  assert.equal(expected.local.act,"groundStart");
  for(const start of ["Skyhawk "+other,"November "+other,"N"+tails[(i+11)%tails.length]]){
    for(const fix of [own,"Skyhawk "+own,"November "+own,"N"+tail]){
      const msg=start+", correction, "+fix;
      const result=request(msg);
      assert.deepEqual(result.local,expected.local,msg);
      assert.equal(result.sentence,expected.sentence,msg);
      checks++;
    }
  }
  for(const address of [
    "Skyhawk "+own+" correction "+other,
    "Skyhawk "+own+" correction "+w.cs.slangSpoken,
    "Skyhawk "+own+" correction niner three five",
    "Skyhawk "+own+" sorry I mean November eight six",
    "November "+own+" make that Skyhawk eight",
    "Skyhawk "+other+" correction Cherokee "+own,
    "Cherokee "+other+" correction "+own,
    "following the Skyhawk "+other+" correction "+own,
    "behind traffic Skyhawk "+other+" correction "+own
  ]){
    const result=request(address);
    assert.equal(result.local.reply,"sayFull",address);
    assert.equal(result.use,false,address);
    checks++;
  }
  for(const phrase of ["I didn't catch the last part say again","I missed that say again","I did not copy say again"]){
    const result=inspectCall(w,"November "+own+" "+phrase,true);
    assert.equal(result.local.act,"repeat",own+" "+phrase);
    checks++;
  }
  if(/\d[A-Z]$/.test(tail)){
    const result=request("Skyhawk "+own+" India");
    assert.equal(result.local.reply,"sayFull",tail);
    checks++;
  }
}
console.log("PASS",checks,"corrected and mistaken IDs, short forms, pronouns and sanitized requests");
