import assert from "node:assert/strict";
import {overlapGate,receiverMix} from "../radio/js/overlap.js";

const normal=overlapGate(()=>0);
assert.equal(normal("occasional","first",0),false);
assert.equal(normal("occasional","second",1),true);
assert.equal(normal("occasional","second",1),false);
assert.equal(normal("occasional","third",8),false,"one double per normal flight");
const busy=overlapGate(()=>.19);
assert.equal(busy("off","a",1),false);
assert.equal(busy("busy","a",1),true);
assert.equal(busy("busy","a",12),false,"never double the same call");
assert.equal(busy("busy","b",2),false);
assert.equal(busy("busy","c",3),false);
assert.equal(busy("busy","d",4),true);
assert.equal(busy("busy","e",7),true);
assert.equal(busy("busy","f",10),false);
let rolls=0;
const maybe=overlapGate(()=>++rolls===1?.9:0);
assert.equal(maybe("occasional","a",1),false);
assert.equal(maybe("occasional","a",1),false);
assert.equal(rolls,1);
assert.equal(maybe("next","b",0),true);
assert.equal(maybe("next","b",0),false);

const buf=pcm=>({getChannelData:()=>pcm});
for(const sampleRate of [16000,24000,44100,48000,96000]){
  const context={sampleRate,createBuffer:(_,n)=>buf(new Float32Array(n))};
  const voice=f=>Float32Array.from({length:sampleRate*1.45},(_,i)=>.23*Math.sin(i*f*2*Math.PI/sampleRate));
  const a=voice(440),b=voice(770),copy=a.slice();
  for(const i of [0,1]){
    const data=receiverMix(context,buf(a),buf(b),i).getChannelData(0);
    assert.deepEqual(a,copy,"do not change other radio calls");
    assert.ok(data.length<sampleRate*1.65);
    assert.equal(Math.abs(data[0]),0);
    assert.equal(Math.abs(data.at(-1)),0);
    assert.ok(data.every(x=>Number.isFinite(x)&&Math.abs(x)<.30));
    assert.ok(data.some(x=>Math.abs(x)>.09));
    const silent=receiverMix(context,buf(a),buf(b.map(()=>0)),i).getChannelData(0);
    assert.ok(data.some((x,j)=>Math.abs(x-silent[j])>.02),"second pilot audible");
    assert.deepEqual(data.slice(-sampleRate*.3),silent.slice(-sampleRate*.3),"one voice comes out clear");
  }
}
console.log("Overlap timing, one-shot, cooldown, receiver levels and both voices passed at 5 sample rates.");
