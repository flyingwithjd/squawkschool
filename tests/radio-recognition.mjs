import assert from "node:assert/strict";
import {recognition,transcript} from "../radio/asr/p1/ctc.mjs";
import {speechWindow} from "../radio/asr/p1/signal.mjs";

const words=["","one","seven","two","three","thousand","sierra","papa","unable"];
const hypothesis=(total,...tokens)=>({key:String.fromCharCode(...tokens),total});
const pilot=hypothesis(.6,4,5,1,2,3,6,7);
const differentAltitude=hypothesis(.4,3,5,1,2,3,6,7);
const differentCallsign=hypothesis(.3,4,5,1,3,2,6,7);
const negation=hypothesis(.01,8,4,5,1,2,3,6,7);
const first=[pilot,differentAltitude];
const second=[differentAltitude,differentCallsign,{...pilot,total:.29},negation];
const call="three thousand one seven two sierra papa";

// Every alternative must be a complete reading of this recording. Never
// merge the other altitude and the other call sign into a new transcript.
const result=recognition(words,first,second);
assert.equal(result.text,call);
assert.equal(result.confidence,0);
assert.deepEqual(result.alternatives,[
  "two thousand one seven two sierra papa",
  "three thousand one two seven sierra papa"
]);
const decisive=[{...pilot,total:.99},negation];
assert.deepEqual(recognition(words,decisive),{text:call,confidence:.99,alternatives:[]});
const agreed=recognition(words,first,first);
assert.equal(agreed.text,transcript(words,first).text);
assert.equal(agreed.confidence,.6);
assert.equal(agreed.alternatives.length,1);

// A third acoustic read can break a tie only with agreement. The
// confidence must still force review even when the last read was strong.
const revised=recognition(words,first,second,undefined,[{...differentAltitude,total:1}]);
assert.equal(revised.text,"two thousand one seven two sierra papa");
assert.equal(revised.confidence,0);
assert.ok(revised.alternatives.includes(call));
const split=recognition(words,first,second,undefined,[{...differentCallsign,total:.5}]);
assert.equal(split.text,call);
assert.equal(split.confidence,0);

// Even very strong acoustic evidence in a tie-break cannot introduce a
// third, unsupported digit sequence or alter an important instruction.
const context={ids:words.map((_,i)=>i),protected:words.map(()=>true),pairs:{}};
const invented=[hypothesis(1,4,5,2,3,6,7)];
const ignored=recognition(words,first,second,context,invented);
assert.deepEqual(ignored,recognition(words,first,second,context));

const windows=(n,level)=>new Float32Array(n*320).fill(level);
assert.throws(()=>speechWindow(windows(1501,0)),/Duration/);
assert.equal(speechWindow(windows(300,0)),undefined);
assert.equal(speechWindow(windows(100,.001)),undefined);
const hiss=Float32Array.from(windows(100,0),(_,i)=>.002*Math.sin(i*.36));
assert.equal(speechWindow(hiss),undefined);
const clicks=windows(100,0);
clicks.set(windows(7,.2),320*40);
assert.equal(speechWindow(clicks),undefined);

// The trim leaves 200 ms on each side. Normal audio takes the zero-copy
// path. A quiet call remains audible without changing the source buffer.
for(const gain of [1,.01]){
  const pcm=windows(100,0);
  pcm.set(windows(40,.08*gain),320*25);
  const original=pcm.slice();
  const audio=speechWindow(pcm);
  assert.equal(audio.length,60*320);
  assert.ok(audio[10*320]>.06);
  assert.equal(audio[10*320-1],0);
  assert.equal(audio.buffer===pcm.buffer,gain===1);
  assert.deepEqual(pcm,original);
}
const paused=windows(500,0);
paused.set(windows(12,.00075),320*425);
assert.equal(speechWindow(paused).length,32*320);
console.log("Acoustic alternatives, disputed digits, silence and quiet microphone checks passed");
