// Spoken and typed replies to a question already addressed to this aircraft.
// Use the live COM state and real pilot turns, never inject a clearance.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {Receiver} from "../radio-live/receiver.js";
import {spellString} from "../radio/js/callsign.js";

const tail="one seven two sierra papa",plain="negative "+tail,linked="negative for "+tail,asr="negative four "+tail;
function ask(seed=0,tail="N172SP"){
  const s=pilot({field:"KSQM",wind:320,seed,tail,mission:"free"});
  s.air.receiverTime=recordedSeconds;
  const {w}=s;
  for(const msg of [plain,linked,asr,"Liberty Ground 172SP at the FBO with information Bravo ready to taxi"])
    assert.ok(w.preview(msg,true).issue,msg);
  s.drive(w=>w.need==="bayQuery");
  assert.equal(w.contact,true);
  assert.equal(w.air.short,false);
  return s;
}
for(const [answer,yes] of [[plain,false],[linked,false],[asr,false],["Negative, 172SP.",false],
    ["affirmative for 172SP",true],["affirmative, one seven two sierra papa",true],
    ["negative for Skyhawk "+tail,false],["negative four November "+tail,false]]){
  const s=ask(),{w,air}=s;
  const id=air.lastOwn.serial;
  for(const voice of [false,true]){
    const p=w.preview(answer,voice);
    assert.equal(p.act,"bayChoice",answer);
    assert.equal(p.wants,yes);
    assert.equal(air.lastOwn.serial,id);
    assert.ok(!w.retries&&!w.repair&&!air.short);
  }
  const p=s.send(answer,{voice:true});
  const q=air.received.at(-1);
  assert.equal(p.wants,yes);
  assert.ok(!q.hint&&!w.retries);
  assert.equal(q.text,answer.replace(/\bfour\b/,"for"));
  if(answer===asr)assert.equal(q.original,asr);
  if(!/skyhawk|november/i.test(answer))assert.match(q.tip,/Skyhawk One Seven Two Sierra Papa/);
  else assert.ok(!q.tip);
  s.until(()=>air.active?.own);
  assert.ok(!air.active.key.endsWith("sayFull"));
  assert.equal(w.own.phase,"ramp");
}
{
  const s=ask(),{w}=s;
  const assess=(...choices)=>Receiver.prototype.assessVoice.call({w},asr,{confidence:.52,choices}).uncertain;
  assert.equal(assess(asr,linked,plain),false);
  for(const other of ["affirmative "+tail,plain+" ready for takeoff","negative one seven three sierra papa","negative","negative Skyhawk "+tail])
    assert.equal(assess(asr,other),true);
  assert.ok(assess(asr));
  for(const t of ["negative two sierra papa","negative four one seven three sierra papa",
        "negative, Skyhawk one seven three sierra papa","negative November 4172SP","negative 4172SP",
        "negative four four "+tail,asr+" line up and wait",asr+" runway four",asr+" cleared for takeoff"]){
    for(const voice of [true,false])assert.ok(w.preview(t,voice).issue,t);
  }
  assert.ok(!w.retries);
}
{
  // A two-part question cannot be answered by guessing which half
  // “negative” refers to. Let Ground ask for clarification.
  const s=ask(9),{w}=s;
  assert.equal(w.air.lastOwn.key,"ground.needBay_2");
  assert.ok(s.send(asr,{voice:true}).ambiguous);
  s.until(()=>!w.pending&&!s.air.busy&&w.need==="bayConfirm");
  assert.equal(s.send(plain).wants,false);
}
for(const tail of ["N412SP","N1723P","N12345","N12SP"]){
  const s=ask(0,tail),id=spellString(tail.slice(1));
  const reply=s.w.preview("negative "+id,true);
  assert.equal(reply.wants,false);
  assert.equal(!!s.w.preview("negative four "+id,true).issue,tail.length<6);
}
for(const idOnly of [false,true]){
  const s=ask(),{w,air}=s;
  s.send("negative two sierra papa",{issue:true,voice:true});
  s.until(()=>!air.busy&&air.received.at(-1)?.key.endsWith(".sayFull"));
  assert.ok(!w.contact&&!air.short);
  if(idOnly)assert.equal(s.send(w.cs.fullSpoken).act,"identify");
  else{
    const p=s.send(asr,{issue:true,voice:true});
    assert.match(p.hint,/Include “Skyhawk”/);
    assert.equal(air.received.at(-1).explainID,true);
  }
  // No loop. Ground repeats the outstanding question, without
  // accepting or inventing an answer on the pilot's behalf.
  s.until(()=>air.active?.own);
  assert.match(air.active.key,/^ground.needBay/);
  s.until(()=>!air.busy);
  assert.equal(w.need,"bayQuery");
  assert.equal(s.send("Negative, "+w.cs.fullSpoken).wants,false);
}
console.log("Addressed replies · for/four, voice alternatives, wrong/short IDs, either/or, full ID repair and first-call checks");
