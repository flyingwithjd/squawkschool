// Exercise real browser audio decoders, and simulate a browser with no
// Ogg support. Compare speech, terminal silence and the time on the COM
// clock. No speaker, TTS or microphone is used here.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT_PATH}):await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
const issues=[],loaded=[];
try{
  const p=await b.newPage();
  p.on("pageerror",e=>issues.push(e.message));
  p.on("response",r=>{
    if(r.status()>=400)issues.push(r.url()+" "+r.status());
    if(r.url().includes("opus-decoder-"))loaded.push(r.url());
  });
  await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  await p.goto(home);
  const results=await p.evaluate(async n=>{
    const {decodeTake}=await import("./clip-time.js");
    const {audioFile}=await import("../radio/js/voice-pack.js");
    const {liveTakes}=await import("./takes.js");
    const {windTakes}=await import("./wind-takes.js");
    const picks=new Set();
    for(const bank of [liveTakes,windTakes]){
      const ids=[...new Set(Object.values(bank))].filter(id=>id.startsWith("takes/op")).sort();
      for(let i=0;i<ids.length;i+=Math.max(1,Math.floor(ids.length/n)))picks.add(ids[i]);
    }
    const samples=[];
    for(const id of picks){
      const response=await fetch("../radio/audio/"+audioFile(id));
      if(!response.ok)throw Error(id+" missing");
      samples.push({id,data:await response.arrayBuffer()});
    }
    const results=[];
    for(const rate of [44100,48000]){
      const c=new OfflineAudioContext(1,1,rate);
      let nativeAttempts=0;
      const older={sampleRate:rate,createBuffer:c.createBuffer.bind(c),decodeAudioData(){
        nativeAttempts++;
        return Promise.reject(new Error("Codec unavailable"));
      }};
      for(const {id,data} of samples){
        const native=await decodeTake(c,data.slice(0));
        const fallback=await decodeTake(older,data.slice(0));
        const a=native.getChannelData(0),b=fallback.getChannelData(0);
        let dot=0,na=0,nb=0;
        for(let i=0;i<Math.min(a.length,b.length);i++){
          dot+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i];
        }
        results.push({rate,id,correlation:dot/Math.sqrt(na*nb),rms:Math.sqrt(nb/b.length),delta:Math.abs(a.length-b.length)});
      }
      if(nativeAttempts!==1)throw Error("Repeated failed native decodes");
    }
    return results;
  },Number(process.env.OPUS_SAMPLE||8));
  assert.deepEqual(issues,[]);
  assert.equal(loaded.length,1);
  assert.ok(results.length>=16);
  for(const item of results){
    assert.ok(item.correlation>.98&&item.rms>.003&&item.delta<=1,JSON.stringify(item));
  }
  console.log(process.env.WEBKIT?"WebKit":"Chromium",results.length,"paired decodes. Minimum correlation",
    Math.min(...results.map(r=>r.correlation)).toFixed(4),"maximum length difference",Math.max(...results.map(r=>r.delta)),"samples");
}finally{await b.close();}
