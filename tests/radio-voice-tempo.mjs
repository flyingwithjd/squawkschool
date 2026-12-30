// Timing checks on a synthetic voice-like signal. Each burst is separated
// by a gap, as in a weather transmission. No recording or browser required.
import assert from "node:assert/strict";
import {atSpeed} from "../radio/js/voice-pack.js";
const context={
  createBuffer(channels,length,sampleRate){
    assert.equal(channels,1);
    const samples=new Float32Array(length);
    return {sampleRate,duration:length/sampleRate,getChannelData:()=>samples};
  }
};
for(const hz of [16000,22050,24000,44100,48000]){
  const original=context.createBuffer(1,hz*2,hz);
  const input=original.getChannelData();
  const pitches=[137,212,305,156];
  for(let i=0;i<input.length;i++){
    const time=i/hz;
    const age=time%.5;
    if(age<.05 || age>.45)continue;
    const angle=2*Math.PI*pitches[Math.floor(2*time)]*time;
    input[i]=(.7*Math.sin(angle)+.1*Math.sin(angle*2))*Math.min(1,(age-.05)*50,(.45-age)*50);
  }
  const copy=input.slice();
  assert.equal(atSpeed(context,original),original);
  assert.equal(atSpeed(context,original,1),original);
  for(const rate of [.75,.76*1.07,.8*1.07,.9,1.07,1.15,1.1*1.07]){
    const output=atSpeed(context,original,rate).getChannelData();
    assert.equal(output.length,Math.round(input.length/rate));
    assert.ok(output.every(x=>Number.isFinite(x)&&Math.abs(x)<=.81));
    for(const [index,hzIn] of pitches.entries()){
      const sample=t=>Math.round((index*.5+t)*hz/rate);
      const data=output.subarray(sample(.11),sample(.39));
      let rising=0;
      for(let i=1;i<data.length;i++)if(data[i-1]<=0 && data[i]>0)rising++;
      const hzOut=rising*hz/data.length;
      assert.ok(Math.abs(hzIn-hzOut)<6,[hz,rate,hzIn,hzOut].join(" "));
      assert.ok(output.subarray(sample(.48),sample(.5)).every(x=>x===0),"keep pauses between numbers");
    }
    assert.deepEqual(input,copy,"a replay must not change the original audio");
  }
}
console.log("Playback duration, pitch and gaps passed at five sample rates.");
