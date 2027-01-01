// Compare to an independent linear quantile of each original log-power band.
import assert from "node:assert/strict";
import {limitFloor,speechWindow} from "../radio/asr/p1/signal.mjs";
let state=901;
function random(){state=1664525*state+1013904223>>>0;return state/4294967296;}
let bins=0;
for(const n of [36,37,80,121,465,799,1200,3000]){
  const bands=8,work=new Float32Array(n);
  const data=Float32Array.from({length:n*bands},(_,i)=>{
    const band=Math.floor(i/n);
    return i%n<Math.floor(.1*n)?-16.63:band===3?-7:-6+band+random()*1.4;
  });
  const before=data.slice();
  for(let b=0;b<bands;b++){
    const lo=n*b;
    const raw=before.slice(lo,lo+n);
    limitFloor(data,lo,work);
    const sorted=Array.from(raw).sort((a,b)=>a-b);
    const q=(n-1)*3/20,left=Math.floor(q),t=q-left;
    const threshold=sorted[left]*(1-t)+sorted[left+1]*t-1.8;
    for(let i=0;i<n;i++){
      assert(Math.abs(data[lo+i]-Math.max(raw[i],threshold))<.00001);
      assert(data[lo+i]>=raw[i]);bins++;
    }
    assert.deepEqual(data.slice(lo+n),before.slice(lo+n));
  }
}
assert.equal(speechWindow(new Float32Array(48000)),undefined);
const click=new Float32Array(16000);click[500]=1;
assert.equal(speechWindow(click),undefined);
const hiss=Float32Array.from(click,()=>.001*(random()-.5));
assert.equal(speechWindow(hiss),undefined);
console.log("Passed",bins,"log-mel samples and silence, click and hiss gates");
