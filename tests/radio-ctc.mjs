import assert from "node:assert/strict";
import {rankWords,transcript} from "../radio/asr/p1/ctc.mjs";
import {situations} from "../radio/data/situations.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";

const words=["","seven","two"];
const rank=frames=>rankWords(Float32Array.from(frames.flat()),words.length);
const hear=frames=>transcript(words,rank(frames));
const seven=[0,1,0],two=[0,0,1],blank=[1,0,0];
assert.deepEqual(hear([blank,blank]),{text:"",confidence:0});
assert.equal(hear([seven,seven,two]).text,"seven two");
assert.equal(hear([seven,blank,seven,two]).text,"seven seven two");
const long=rank(Array(370).fill([.01,.97,.02]));
assert.ok(long.every(h=>Number.isFinite(h.total)));
assert.ok(Math.abs(long.reduce((sum,h)=>sum+h.total,0)-1)<1e-6);

// Compare the beam to an exhaustive enumeration of short alignments.
// Each individual frame favors silence. Together they support one word.
const soft=[.61,.39,0];
const out=hear([soft,soft,soft]);
assert.equal(out.text,"seven");
assert.ok(Math.abs(out.confidence-(1-.61**3-.39**2*.61))<1e-6);
const frames=[[.3,.4,.3],[.24,.55,.21],[.1,.35,.55]];
const exact=new Map();
function visit(i,last,key,mass){
  if(i===frames.length){exact.set(key,(exact.get(key)||0)+mass);return}
  frames[i].forEach((p,id)=>visit(i+1,id,id && id!==last?key+String.fromCharCode(id):key,mass*p));
}
visit(0,0,"",1);
const actual=rank(frames);
const top=[...exact.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8);
const mass=top.reduce((sum,[,p])=>sum+p,0);
assert.deepEqual(actual.map(h=>h.key),top.map(([key])=>key));
for(const h of actual)assert.ok(Math.abs(h.total-exact.get(h.key)/mass)<1e-6);

const weak=rank([[0,.46,.54]]),confident=rank([[0,.99,.01]]);
assert.equal(transcript(words,weak).text,"two");
const checked=transcript(words,weak,confident);
assert.equal(checked.text,"seven");
assert.ok(checked.confidence<.65,"conflicting reads require review");
assert.equal(transcript(words,confident,confident).text,"seven");
const clash=transcript(words,rank([[.05,.95,0]]),rank([[.05,0,.95]]));
assert.equal(clash.text,"seven");
assert.equal(clash.confidence,0);

// The grader must still reject a wrong digit or omission even if both were
// plausible recognizer errors. Never use the assigned identifier as a hint.
const airport=createAirport("KSQR"),weather=randomWeather("KSQR",airport);
for(const [tail,digit] of [["N575Y","seven"],["N525Y","two"]]){
  const callsign=buildCallsign(tail);
  const spec=situations.find(m=>m.id==="radio-intersection").build(callsign,weather).steps.at(-1).evalSpec;
  for(const spoken of ["seven","two"])for(const full of [true,false]){
    const raw="unable request "+(full?"full ":"")+"length skyhawk five "+spoken+" five yankee";
    const result=evaluateTransmission(raw,spec,{voice:true,airport,callsign,weather});
    assert.equal(result.passed,full && spoken===digit,tail+" "+raw);
  }
}
console.log("CTC timing, repeated digits, review and full-length readback controls passed");
