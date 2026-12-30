// node tests/radio-station.mjs
// Exercise station decisions independently of the grader and simulation.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {stationEvidence,restoreStation} from "../radio/asr/p1/station.mjs";

const packed=gunzipSync(readFileSync(new URL("../radio/asr/p1/head-v7.bin",import.meta.url)));
const {words}=JSON.parse(packed.subarray(4,4+packed.readUInt32LE(0)));
const width=words.length;
function listen(front,station="ground",rest=""){
  const tokens=[...front,station,...rest.split(" ")];
  const p=new Float32Array(tokens.length*width);
  for(const [i,token] of tokens.entries())p[i*width+words.indexOf(token)]=1;
  return stationEvidence(p,words);
}
assert.equal(stationEvidence(new Float32Array(31*width),words),undefined);
assert.equal(stationEvidence(new Float32Array(31*width),words.slice(1)),undefined);
assert.equal(listen([]),undefined);
assert.equal(listen([""]),undefined);
assert.equal(listen(new Array(21).fill("")),undefined);
const start=["","","","um","",""];
const first=listen(start);
assert.equal(first.station,"ground");
assert.ok(Number.isFinite(first.score));
assert.equal(listen(start,"tower").station,"tower");
assert.equal(listen(["","seven",""]).digit,1);
assert.deepEqual(first,listen(start,"ground","november two three cleared to cross runway five left at bravo"));
assert.deepEqual(first,listen(start,"ground","seven tower hold short of runway five right"));
const ground={station:"ground",score:4,digit:.12},tower={...ground,station:"tower"};
const suffix=" november eight one six charlie mike runway three two right hold short of runway five left at bravo";
const reading={text:"um ground"+suffix,confidence:.39,alternatives:["seven ground"+suffix]};
const corrected=restoreStation(reading,[ground,ground]);
assert.deepEqual(corrected,{...reading,text:"summit ground"+suffix});
assert.equal(reading.text,"um ground"+suffix);
assert.equal(restoreStation({...reading,text:"tower"+suffix},[tower]).text,"summit tower"+suffix);
assert.equal(restoreStation({...reading,text:"hello um at tower"+suffix},[tower,tower]).text,"hello summit tower"+suffix);
for(const votes of [[],[undefined],[tower],[ground,tower],[ground,undefined],[ground,{...ground,score:1.99}],[ground,{...ground,digit:.96}]]){
  assert.equal(restoreStation(reading,votes),reading);
}
for(const text of ["","uh","at ground","contact ground","hello liberty ground","liberty ground","summit ground",
  "two ground","one seven ground","grounded","correct tower ground","skyhawk seven ground"]){
  const r={...reading,text:text+suffix};
  assert.equal(restoreStation(r,[ground,ground]),r);
}
const seven={...reading,text:"seven ground"+suffix,confidence:.91,alternatives:["ground"+suffix]};
assert.equal(restoreStation(seven,[ground]),seven);
assert.equal(restoreStation(seven,[ground,{...ground,digit:.6}]),seven);
const disputed=restoreStation(seven,[ground,ground]);
assert.equal(disputed.text,"summit ground"+suffix);
assert.equal(disputed.confidence,0);
assert.deepEqual(disputed.alternatives,[seven.text,...seven.alternatives]);
console.log("Offline station boundaries, disagreement, digit protection and unedited instructions passed.");
