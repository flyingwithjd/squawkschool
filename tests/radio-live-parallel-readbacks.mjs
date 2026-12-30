// node tests/radio-live-parallel-readbacks.mjs
// Exercise the public parser and the actual sequence of instructions.
// Never set a position, a runway or a clearance on behalf of the pilot.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {speakRunway} from "../radio/js/callsign.js";

function start(config){
  const s=pilot({field:"KSQM",tail:"N172SP",direction:"north",...config});
  s.air.duration=q=>recordedSeconds(s.w,q);
  return s;
}
const coverage=new Map();
let checks=0;
function check(w,text,act){
  for(const voice of [false,true]){
    const p=w.preview(text,voice);
    const label=[w.field.rw,w.need,voice?"mic":"typed",text,p.act,p.hint].join(" / ");
    if(act)assert.equal(p.act,act,label);
    else assert.ok(p.issue,label);
    checks++;
  }
}
for(const wind of [320,140])for(const [mission,seeds] of [
  ["depart-ramp",[1,3]],["pattern",[1,3]],["touch",[1,3,4]],["straight",[1,3]],["inbound",[1,15]]
])for(const seed of seeds){
  const s=start({wind,seed,mission}),{w}=s;
  const {rw,parallel,side,hold,ops}=w.field;
  const named=speakRunway(rw),other=speakRunway(parallel.rw),bare=speakRunway(String(wind/10));
  const opposite=side==="left"?"right":"left";
  assert.equal(rw,String(wind/10)+side[0].toUpperCase());
  assert.equal(ops.hand,opposite);
  if(!coverage.has(rw))coverage.set(rw,new Set());
  const seen=coverage.get(rw);
  s.drive(w=>w.done,(w,h)=>{
    const model=h.example;
    if(!model)return;
    const accepted=w.preview(model,true);
    assert.ok(!accepted.issue,[rw,w.need,model,accepted.hint].join(" / "));
    if(model.includes(named)){
      seen.add(w.need);
      check(w,model.replaceAll(named,rw),accepted.act);
      for(const changed of [bare,other,parallel.rw,named+" or "+opposite,
        named+" and "+opposite,named+" correction "+opposite,named+" correction runway "+opposite])
        check(w,model.replaceAll(named,changed));
      if(["departure","hold","lineup","takeoff","land"].includes(w.need))
        check(w,model.replace(named,other+" correction "+named),accepted.act);
    }
    // Keep a complete runway designator while changing only the turn.
    // A student's one “left” cannot stand for both lefts in the example.
    const leg=new RegExp("\\b"+side+" (closed traffic|crosswind|base|downwind)\\b");
    if(leg.test(model))check(w,model.replace(leg,opposite+" $1"));
    const turnout=model.match(/\b(left|right) turnout\b/)?.[1];
    if(turnout&&w.need==="takeoff"){
      check(w,model.replace(turnout+" turnout",(turnout==="left"?"right":"left")+" turnout"));
      if(turnout===side)
        check(w,"Runway "+named+" turnout, cleared for takeoff, "+w.cs.fullSpoken);
    }
    if(w.need==="departure"){
      check(w,model.replace("at "+hold,"at Charlie"));
      const initial="Liberty Tower, "+w.cs.fullSpoken+", holding short of Runway ";
      check(w,initial+named+" ready for departure, request "+side+" closed traffic","depart");
      check(w,initial+named+" closed traffic, ready for departure");
    }
    if(w.need==="hold"){
      check(w,"Runway "+other+", "+model);
      check(w,parallel.rw+", "+model);
      check(w,"Runway "+bare+", "+model);
      check(w,"Runway "+named+", "+model,"hold");
    }
    if(w.need==="land"){
      // A student can always discontinue an approach.
      check(w,"Going around, "+w.cs.fullSpoken,"go");
      assert.ok(!w.accepted);
    }
    return model;
  });
  assert.equal(w.retries,0);
  assert.equal(s.flight.goalResult,"met");
}
assert.equal(coverage.size,4);
for(const [rw,seen] of coverage)for(const need of ["departure","takeoff","entryInstruction","report","land","clear"])
  assert.ok(seen.has(need),rw+" / "+need);
for(const need of ["hold","lineup"])assert.ok([...coverage.values()].some(set=>set.has(need)),need);

// A sighting on the other parallel must not put the student in
// sequence behind the wrong traffic. A negative contact or a clock
// bearing is independent of the runway assignment.
for(const wind of [320,140])for(const seed of [8,3]){
  const s=start({mission:"free",start:"arrival",wind,seed}),{w,air}=s;
  s.drive(w=>w.need==="traffic");
  const {rw,parallel,side}=w.field,other=side==="left"?"right":"left";
  const subject=w.lead.actor.short+" on final for ",id=", "+w.cs.fullSpoken;
  const sight=target=>subject+target+" in sight"+id;
  const correct=sight("Runway "+speakRunway(rw)),wrong=sight("Runway "+speakRunway(parallel.rw));
  assert.ok(air.lastOwn.text.includes(subject+"Runway "+speakRunway(rw)));
  for(const target of [parallel.rw,"Runway "+speakRunway(String(wind/10)),"the "+other])
    check(w,sight(target));
  for(const target of [speakRunway(parallel.rw),speakRunway(String(wind/10))])
    check(w,"traffic in sight for "+target+id);
  for(const report of [correct,sight(rw),sight("the "+side),"traffic in sight"+id,
      "traffic in sight for "+speakRunway(rw)+id,
      "traffic in sight on the "+other+id,"traffic in sight at two o'clock"+id])
    check(w,report,"visual");
  check(w,"Negative contact, looking for the traffic on Runway "+parallel.rw+id,"search");
  const gap=()=>!air.busy&&!w.pending&&!air.pendingCorrection();
  s.send(wrong,{voice:true,issue:true});
  s.until(gap);
  assert.equal(w.need,"traffic");
  assert.ok(!w.following&&!w.accepted);
  assert.equal(s.send(correct,{voice:true}).act,"visual");
  s.until(gap);
  assert.ok(["follow","continue","land"].includes(w.need));
  s.drive(w=>w.parkings===1);
  assert.equal(w.field.rw,rw);
  assert.equal(w.retries,1);
}

// A spacing circle turns away from the runway, then rejoins the
// assigned downwind. Check the words, readback and actual direction.
for(const seed of [15,16]){
  const s=start({mission:"free",start:"arrival",wind:320,seed}),{w,air,flight}=s;
  s.drive(w=>w.need==="orbitRead");
  const {side}=w.field,outside=side==="left"?"right":"left";
  const text=flight.help().example;
  assert.ok(air.lastOwn.text.includes(outside+" three sixty"));
  check(w,text,"orbitRead");
  check(w,text.replace(outside,side));
  assert.equal(s.send(text).act,"orbitRead");
  const distance=()=>Math.abs(w.own.p.v-w.frame.center),initial=distance();
  s.advance(9);
  assert.ok(distance()>initial+1);
  s.drive(w=>w.need==="backDownwind");
  assert.ok(flight.help().example.includes(side+" downwind"));
  s.send();
  s.drive(w=>w.parkings===1);
  assert.equal(w.retries,0);
}
console.log("Liberty parallel runway readbacks, pattern turns and outside 360s passed.",checks,"checks");
