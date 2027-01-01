import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {quiet} from "../radio-live/quiet.js";
import {paceTake,onAirMs} from "../radio-live/clip-time.js";
import {audioFile} from "../radio/js/voice-pack.js";
import {takeMs} from "../tools/radio-airtime.mjs";

function createBuffer(numberOfChannels,length,sampleRate){
  const y=new Float32Array(length);
  return {numberOfChannels,length,sampleRate,duration:length/sampleRate,getChannelData(){return y;}};
}
let count=0,joins=0;
for(const [id,cuts] of Object.entries(quiet)){
  const ms=takeMs(readFileSync(new URL("../radio/audio/"+audioFile(id),import.meta.url)),id);
  let last=0,reduction=0;
  assert.ok(cuts.length&&!(cuts.length%2));
  for(let i=0;i<cuts.length;i+=2){
    const [start,duration]=cuts.slice(i,i+2).map(n=>n*5);
    assert.ok(start>=last+5&&duration>0&&start+duration<ms-4,id);
    last=start+duration;
    reduction+=duration;joins++;
  }
  assert.equal(onAirMs(id,ms),ms-reduction);
  for(const rate of [44100,48000]){
    const b=createBuffer(1,Math.round(rate*ms/1000),rate);
    const y=b.getChannelData();
    y[0]=.5;y[y.length-1]=.75;
    const x=paceTake({createBuffer},b,id);
    assert.ok(Math.abs(x.duration*1000-(ms-reduction))<.03,id);
    assert.equal(x.getChannelData()[0],.5);
    assert.equal(x.getChannelData().at(-1),.75);
    assert.equal(paceTake({createBuffer},b,"other"),b);
  }
  count++;
}
console.log(count,"timed recordings,",joins,"joins at both 44.1 and 48 kHz");
