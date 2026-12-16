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

// Context can break a tie between competing acoustic hypotheses. It may
// never invent an alternative or silently accept a disputed transcript.
const phraseWords=["","request","full","length","left","seven","two","unable"];
const h=(total,...tokens)=>({key:String.fromCharCode(...tokens),total});
const context={ids:[0,1,2,3,4,5,5,6],protected:[false,false,true,false,true,true,true,true],
  pairs:{[1*512+2]:100,[2*512+3]:100,[3*512]:100}};
const phrase=(a,b)=>transcript(phraseWords,a,b,context);
const complete=h(.49,1,2,3),other=h(.51,1,2,4);
assert.deepEqual(phrase([other,complete],[h(.51,1,2,3),h(.49,1,2,4)]),{text:"request full length",confidence:0});
// P7 has more than 512 word classes and stores the row stride with the model.
const wide={...context,stride:2048,ids:[0,1,2,701,4,5,5,6],
  pairs:{[1*2048+2]:100,[2*2048+701]:100,[701*2048]:100}};
assert.deepEqual(transcript(phraseWords,[other,complete],[h(.50,1,2,3),h(.49,1,2,4)],wide),
  {text:"request full length",confidence:0});
const missing=h(.51,1,3),different=h(.51,1,4);
assert.equal(phrase([missing,complete],[different,complete]).text,"request length");
assert.equal(phrase([h(1,1,3)],[h(1,1,3)]).text,"request length");
assert.equal(phrase([h(.99,5),h(.01,1,2,3)],[h(.98,6)]).text,"seven");
// A rare candidate below the support floor stays out even if its pair
// score is large. Context classes for all digits have identical weights.
const rareContext={...context,pairs:{[1*512+3]:255,[3*512]:255}};
assert.equal(transcript(phraseWords,[h(.99,1),h(.01,1,3)],[h(1,5)],rareContext).text,"seven");
assert.equal(phrase([h(.8,1,5)],[h(.9,1,6)]).text,"request two");
assert.equal(phrase([h(.95,7,1,3)],[h(.91,7,1,4)]).text,"unable request length");

// The grader must still reject a wrong digit or omission even if both were
// plausible recognizer errors. Never use the assigned identifier as a hint.
const airport=createAirport("KSQR"),weather=randomWeather("KSQR",airport);
for(const [tail,digit] of [["N576Y","seven"],["N526Y","two"]]){
  const callsign=buildCallsign(tail);
  const spec=situations.find(m=>m.id==="radio-intersection").build(callsign,weather).steps.at(-1).evalSpec;
  for(const spoken of ["seven","two"])for(const full of [true,false]){
    const raw="unable request "+(full?"full ":"")+"length skyhawk five "+spoken+" six yankee";
    const result=evaluateTransmission(raw,spec,{voice:true,airport,callsign,weather});
    assert.equal(result.passed,full && spoken===digit,tail+" "+raw);
  }
}
console.log("CTC timing, repeated digits, review and full-length readback controls passed");
