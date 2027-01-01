// The same correctly classified request may be phrased as help with
// directions, a lost pilot, or a request for smaller pieces of a route.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {inspectCall} from "../radio-live/receiver.js";

const call=", Skyhawk One Seven Two Sierra Papa";
function waiting(prepare){
  const s=pilot({field:"KSQX",mission:"free",wind:50,start:"ramp",seed:3});
  s.drive(w=>w.need==="taxiRead");
  prepare?.(s.w);
  assert(s.air.key());
  s.advance(3);
  return s;
}
function review(w,text,voice=true){
  const {sentence}=inspectCall(w,text,voice);
  // A deliberately confident prediction also exercises the safety checks.
  const model={sentence,result:{best:"progressive",score:.99,margin:.98}};
  return {parsed:w.preview(text,voice,model),model};
}
const questions=[
  "could you take us through there in small chunks",
  "could we get that in smaller pieces",
  "i could use someone to guide me to the runway",
  "i cannot find my way out of here",
  "show me the way to the runway",
  "would you mind leading us through the turns",
  "could you take us through in stages as we go"
];
for(const phrase of questions){
  const s=waiting(),{w,flight,heard}=s;
  const text=phrase+call;
  const {parsed,model}=review(w,text);
  assert.equal(parsed.act,"taxiHelp",phrase);
  assert.equal(review(w,text,false).parsed.act,"taxiHelp",phrase);
  const n=heard.filter(q=>q.own).length;
  const before={...w.own.p};
  const answer=flight.send(text,{voice:true,model});
  assert(!answer.issue,phrase);
  s.until(()=>heard.filter(q=>q.own).length>n,60);
  const next=heard.filter(q=>q.own).at(-1);
  assert.match(next.text,/taxi via Alpha, hold short of Charlie/i,phrase);
  assert(w.progressive&&!w.surfaceRoute.moving&&!w.pilot?.ground?.motion,phrase);
  assert.equal(w.need,"taxiRead",phrase);
  assert.deepEqual(w.own.p,before,phrase);
}

const {w}=waiting();
const help="show me the way to the runway";
function reject(text,world=w){
  const {parsed}=review(world,text);
  assert(!["taxiHelp","taxiCopy","groundStart","progressive"].includes(parsed.act),text);
}
for(const text of [
  help, help+", Skyhawk One Seven Three Sierra Papa",
  "Liberty Ground "+help+call, "Summit Tower "+help+call,
  "don't "+help+call, help+" one four right"+call, help+" 14R"+call,
  help+" and cross runway five left"+call, help+" via Bravo"+call,
  "hold short of Charlie and "+help+call, "i cannot stop "+help+call,
  "i cannot find my way out of here brake failure"+call
])reject(text);
// The flight snapshots the outstanding clearance when the mic is keyed.
for(const prepare of [
  w=>w.surfaceRoute.issued.cross="32R",
  w=>w.surfaceRoute.issued.wait=true,
  w=>w.surfaceRoute.issued.runwayChange=true,
  w=>w.surfaceRoute.moving=true,
  w=>w.surfaceRoute.holdDue=w.surfaceRoute.issued,
  w=>w.air.missed=w.air.lastOwn
])reject(help+call,waiting(prepare).w);
console.log("Ground reissues one leg for seven help requests. No readback, release or motion is inferred.");
