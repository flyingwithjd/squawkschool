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

// A rare leading station may lose to the shorter call under the pair
// prior. Only promote an entire, stronger acoustic alternative, and keep
// the original transcription available for the pilot to review.
const stationWords=["","liberty","municipal","tower","ground","skyhawk","one","seven","two","sierra","papa",
  "approach","squawk","unable","hold","short","left","right","three","zero","thousand","inbound"];
const stationContext={ids:stationWords.map((_,i)=>i),protected:stationWords.map((_,i)=>i>5),pairs:{}};
function reading(total,text){
  const ids=text.split(" ").map(word=>stationWords.indexOf(word));
  assert.ok(ids.every(id=>id>0));
  return hypothesis(total,...ids);
}
const station=(a,b,c)=>recognition(stationWords,a,b,stationContext,c);
const tail="skyhawk one seven two sierra papa";
for(const facility of ["tower","ground","municipal tower","municipal ground"]){
  const bare=facility+" "+tail, named="liberty "+bare;
  const a=[reading(.56,bare),reading(.44,named)],b=[reading(.78,named),reading(.22,bare)];
  assert.equal(transcript(stationWords,a,b,stationContext).text,bare);
  assert.deepEqual(station(a,b),{text:named,confidence:0,alternatives:[bare]});
  assert.deepEqual(station(b,a),station(a,b));
  assert.equal(station(a).text,bare);
  assert.equal(station(a,a).text,bare);
  // A tiny beam tail in one timing, or more total evidence for the
  // bare call, cannot trigger a promotion.
  assert.equal(station([reading(.89,bare),reading(.11,named)],
    [reading(.97,named),reading(.03,bare)]).text,bare);
  assert.equal(station([reading(.77,bare),reading(.23,named)],
    [reading(.58,named),reading(.42,bare)]).text,bare);
  // The named version can have the most pooled mass while never winning
  // a single timing. A weaker alternate alone must not supply a station.
  const other=named+" hold short";
  assert.equal(station([reading(.43,bare),reading(.36,named),reading(.21,other)],
    [reading(.47,other),reading(.45,named),reading(.08,bare)]).text,bare);
  // A third reading can outrank both the bare and named readings in
  // aggregate. Only the strongest complete call is eligible.
  assert.equal(station([reading(.40,named),reading(.33,bare),reading(.27,other)],
    [reading(.52,other),reading(.25,named),reading(.23,bare)]).text,bare);
  // The third timing is eligible only if it passes the protected-word checks.
  assert.equal(station(a,[reading(.53,named),reading(.47,bare)],b).text,named);
}
// A full airport name can be inside a call. The word-pair prior favored
// "inbound municipal" even though two timings clearly heard the full name.
{
  const bare="inbound municipal "+tail,named="inbound liberty municipal "+tail;
  const a=[reading(.84,named),reading(.14,bare)];
  const b=[reading(.67,bare),reading(.32,named)];
  const c=[reading(.96,named),reading(.04,bare)];
  assert.equal(transcript(stationWords,a,b,stationContext).text,bare);
  assert.deepEqual(station(a,b,c),{text:named,confidence:0,alternatives:[bare]});
  assert.equal(station(b,b).text,bare);
}
for(const [initial,alternative] of [
  ["inbound municipal "+tail+" left","inbound liberty municipal "+tail+" right"],
  ["inbound municipal "+tail,"inbound squawk municipal "+tail],
  ["tower "+tail,"squawk tower "+tail],
  ["approach "+tail,"liberty approach "+tail],
  [tail+" tower",tail+" liberty tower"],
  ["tower "+tail,"liberty tower skyhawk one two seven sierra papa"],
  ["tower "+tail,"liberty tower skyhawk one seven two papa sierra"],
  ["tower skyhawk one seven two papa","liberty tower "+tail],
  ["ground "+tail+" hold short","liberty ground "+tail+" unable hold short"],
  ["tower "+tail+" two thousand","liberty tower "+tail+" three thousand"],
  ["tower "+tail+" three zero left","liberty tower "+tail+" three zero right"],
]){
  const a=[reading(.6,initial),reading(.4,alternative)],b=[reading(.72,alternative),reading(.28,initial)];
  const old=transcript(stationWords,a,b,stationContext);
  assert.equal(old.text,initial);
  assert.equal(station(a,b).text,old.text);
}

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
console.log("Acoustic alternatives, station names, disputed digits, silence and quiet microphone checks passed");
