// Run with node tests/radio-p8.mjs. Exercise the production tables with
// competing readings, without relying on a microphone or a specific lesson.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
import {recognizeP8,runwayRetry} from "../radio/asr/p1/phrases.mjs";
import {rankWords} from "../radio/asr/p1/ctc.mjs";
import {files} from "../radio/js/pilot-pack.mjs";
import {extendHead,extendPhrases} from "../radio/asr/p1/vocabulary.mjs";

const asset=name=>readFileSync(new URL("../radio/asr/p1/"+name,import.meta.url));
const current=Object.keys(files).find(x=>x.startsWith("head-"));
const patch=asset(current);
assert.equal(createHash("sha256").update(patch).digest("hex"),files[current].sha256);
const head=Buffer.from(extendHead(gunzipSync(patch),gunzipSync(asset("words-v10.bin"))));
const {words,context}=JSON.parse(head.subarray(4,4+head.readUInt32LE(0)));
const packed=asset("phrases-v8.bin");
const hash=createHash("sha256").update(packed).digest("hex");
assert.equal(hash,files["phrases-v8.bin"].sha256);
const lm=JSON.parse(gunzipSync(packed));
extendPhrases(words,lm);
assert.equal(lm.ids.length,words.length);
const id=w=>{
  const i=words.indexOf(w);
  assert.ok(i>0,w);
  return i;
};
for(const group of ["zero one two three four five six seven eight nine niner",
  "alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec romeo sierra tango uniform victor whiskey xray yankee zulu",
  "left right"]){
  const indices=group.split(" ").map(id);
  assert.equal(new Set(indices.map(i=>lm.ids[i])).size,1);
  assert.ok(indices.every(i=>context.protected[i]));
}
const hyp=(text,total)=>({key:text?String.fromCharCode(...text.split(" ").map(id)):"",total});
function listen(...passes){
  const result=recognizeP8(words,context,lm,passes);
  const keys=new Set(passes.flat().map(h=>h.key));
  for(const t of [result.text,...result.alternatives])assert.ok(keys.has(hyp(t).key));
  assert.ok(!result.alternatives.includes(result.text));
  assert.ok(result.confidence>=0 && result.confidence<=1);
  return result;
}
const read="skyhawk five one two juliet is turning base";
const alt=read.replace("one","seven");
const filler=read.replace(" is","");
const same=[hyp(read,.70),hyp(filler,.30)];
assert.equal(listen(same,same).text,read);
assert.ok(listen(same,same).confidence>=.79);
assert.equal(listen(same).confidence,.7);
for(const other of [alt,read.replace("juliet","charlie"),read.replace("base","final")]){
  assert.equal(listen(same,[hyp(other,1)]).confidence,0);
}
const wrong="skyhawk five zero zero juliet is turning base";
const conflict=listen([hyp(read,1)],[hyp(alt,1)],[hyp(wrong,1)]);
assert.notEqual(conflict.text,wrong);
assert.equal(conflict.confidence,0);

for(const addr of ["liberty tower","squawk ground","twin star traffic","butler county traffic"]){
  const named=addr+" "+read;
  const bare=addr.split(" ").at(-1)+" "+read;
  assert.equal(listen([hyp(bare,1)],[hyp(bare,1)]).text,bare);
  assert.equal(listen([hyp(bare,.51),hyp(named,.49)],[hyp(named,1)]).confidence,0);
}
for(const instruction of ["cross runway two eight","hold short runway two eight","line up and wait"]){
  const a=[hyp(instruction+" "+read,.76),hyp(instruction+" "+filler,.24)];
  assert.ok(listen(a,a).confidence<.79);
}
const blank=rankWords(Float32Array.of(1,0,0,1,0,0),3,24,.0003);
assert.deepEqual(listen(blank,blank),{text:"",confidence:0,alternatives:[]});

// The 80 ms stride can drop either syllable in a fast parallel runway.
// Two additional offsets must agree, including all other words.
for(const [a,b,side] of [["two","eight","right"],["one","three","left"],["two","two","center"]]){
  const short="runway "+a+" "+side;
  const other="runway "+b+" "+side;
  const full="runway "+a+" "+b+" "+side;
  const first=[hyp(short,.6),hyp(full,.4)],second=[hyp(other,.8),hyp(full,.2)];
  const extra=[hyp(full,.8),hyp(short,.2)];
  assert.ok(runwayRetry(words,[first,second,extra]));
  assert.notEqual(listen(first,second,extra).text,full);
  assert.equal(listen(first,second,extra,extra).text,full);
  assert.notEqual(listen(first,second,extra,second).text,full);
  assert.notEqual(listen(first,[hyp(other,1)],extra,extra).text,full);
  assert.equal(listen([hyp(short,1)],[hyp(short,1)]).text,short);
  const different=[hyp(full.replace(side,side==="right"?"left":"right"),1)];
  assert.notEqual(listen(first,second,extra,different).text,full);
}
console.log("P8 phrase model, ID symmetry, complete readings, review and silence passed");
