// Decode complete pilot transmissions with the installed offline recognizer.
// Each trio uses the same pilot and registration. Only PCM and a numeric
// request ID go to the worker, never an airport, frequency or expected call.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/");
const cirrus="november four three six two sierra",cherokee="november four one two mike";
const cases=[
  ["KSQX/full/tr-cirrus.toGround.taxi","summit ground "+cirrus],
  ["KSQX/full/tr-cirrus.toGround.checkedV","ground "+cirrus],
  ["KSQM/full/tr-cirrus.toGround.taxi","liberty ground "+cirrus],
  ["KSQM/full/tr-cherokee.toTower.windCheck","liberty tower "+cherokee],
  ["KSQX/full/tr-cherokee.toTower.windCheck","summit tower "+cherokee],
  ["KSQX/full/14R/tr-cherokee.toTower.southReady","tower "+cherokee]
];
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
try{
  const page=await browser.newPage();
  await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  await page.goto(home.href);
  const heard=await page.evaluate(async keys=>{
    const {windTakes}=await import("./wind-takes.js");
    const {decodeTake}=await import("./clip-time.js");
    const {audioFile}=await import("../radio/js/voice-pack.js");
    const context=new OfflineAudioContext(1,1,16000);
    const worker=new Worker("../radio/asr/p1/worker.mjs",{type:"module"});
    const post=msg=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error("Recognition timeout")),40000);
      worker.onerror=e=>{clearTimeout(timer);reject(Error(e.message));};
      worker.onmessage=({data})=>{
        if(data.progress!=null)return;
        clearTimeout(timer);
        if(msg.init?data.ready:!data.error&&data.id===msg.id)resolve(data);
        else reject(Error("Recognition failed for "+(keys[msg.id]||"initialization")));
      };
      worker.postMessage(msg);
    });
    try{
      await post({init:true});
      const results=[];
      for(const [id,key] of keys.entries()){
        if(!windTakes[key])throw Error("Missing recording for "+key);
        const response=await fetch("../radio/audio/"+audioFile(windTakes[key]));
        if(!response.ok)throw Error("Cannot load "+key+" ("+response.status+")");
        const clip=await decodeTake(context,await response.arrayBuffer());
        // Leave 200 ms of silence at both ends without trimming any speech.
        const pcm=new Float32Array(clip.length+6400);
        pcm.set(clip.getChannelData(0),3200);
        results.push((await post({id,pcm})).text);
      }
      return results;
    }finally{worker.terminate();}
  },cases.map(([key])=>key));
  // Check the winning reading, including the adjacent full callsign.
  // Later taxi instructions and runway words have their own tests.
  const failures=[];
  for(const [i,[key,address]] of cases.entries()){
    if(!heard[i]?.startsWith(address+" "))failures.push({key,expected:address,heard:heard[i]});
  }
  assert.deepEqual(failures,[]);
  console.log("Summit, Liberty and unnamed Ground and Tower calls retained their station and full registration.");
}finally{await browser.close();}
