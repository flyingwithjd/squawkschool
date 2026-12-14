// Check routing and samples at the simulator's output. A physical phone is
// still needed to check the speaker with the ringer switched off.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit,devices}=createRequire(import.meta.url)("playwright-core");
const base=process.env.LANDING_URL || new URL("landing/",process.env.BASE || "http://127.0.0.1:8765/").href;
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
});

function instrument(device){
  localStorage.setItem("sqs.access","1");
  if(device.startsWith("iPad")){
    Object.defineProperty(navigator,"platform",{value:"MacIntel"});
    Object.defineProperty(navigator,"maxTouchPoints",{value:5});
    Object.defineProperty(navigator,"userAgent",{value:"Macintosh Safari"});
  }
  if(!navigator.audioSession)Object.defineProperty(navigator,"audioSession",{value:{type:"auto"}});
  const probe=window.probe={starts:[],block:false};
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer?.length===1)probe.starts.push(navigator.audioSession.type);
    return start.apply(this,args);
  };
  const resume=AudioContext.prototype.resume;
  AudioContext.prototype.resume=function(){
    if(probe.block)return Promise.reject(new DOMException("Gesture needed","NotAllowedError"));
    return resume.call(this);
  };
  // Meter the real mix without playing test sounds on the developer's speakers.
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(...args){
    const ctx=this.context;
    if(args[0]===ctx.destination){
      if(probe.ctx!==ctx){
        const meter=ctx.createAnalyser(), mute=ctx.createGain();
        mute.gain.value=0;
        connect.call(meter,mute);connect.call(mute,ctx.destination);
        const data=new Float32Array(meter.fftSize);
        probe.ctx=ctx;
        probe.meter=meter;
        probe.peak=()=>{meter.getFloatTimeDomainData(data);return Math.max(...data)};
      }
      args[0]=probe.meter;
    }
    return connect.apply(this,args);
  };
}
async function check(device,launch){
  const p=await browser.newPage(devices[device]);
  p.setDefaultTimeout(7000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(instrument,device);
  const apple=device.startsWith("i");
  async function playing(){
    // Let a fresh block move past the meter after a suspended flight.
    const after=await p.evaluate(()=>probe.ctx.currentTime+.12);
    await p.waitForFunction(t=>probe.ctx.state==="running" && probe.ctx.currentTime>t && probe.peak()>.01,after);
    assert.equal(await p.evaluate(()=>navigator.audioSession.type),apple?"playback":"auto");
  }
  async function sleeping(){
    await p.waitForFunction(()=>probe.ctx.state==="suspended" && navigator.audioSession.type==="auto");
  }
  await p.goto(base);
  await p.tap(".course-card[data-field=easy]");
  await p.tap(launch);
  if(launch!=="#watch"){
    assert.equal(await p.locator(".sim").getAttribute("data-mode"),"fly");
    assert.ok(await p.evaluate(()=>!!probe.ctx),"The first gesture should prime audio");
  }
  await playing();
  if(apple)assert.equal(await p.evaluate(()=>probe.starts[0]),"playback");
  await p.tap("#sound");
  await sleeping();
  // A transient refusal must not permanently disable the volume control.
  await p.evaluate(()=>probe.block=true);
  await p.tap("#sound");
  await p.waitForTimeout(80);
  assert.ok(await p.isEnabled("#sound"));
  await p.evaluate(()=>probe.block=false);
  await p.tap("#control");
  await playing();
  // Simulate the output context coming back suspended after an interruption.
  await p.evaluate(async()=>{
    await probe.ctx.suspend();
    window.dispatchEvent(new Event("focus"));
  });
  await playing();
  await p.tap("#pause");
  await sleeping();
  await p.tap("#options .primary");
  await playing();
  await p.tap("#restart");
  await sleeping();
  await p.tap("#guide");
  await p.tap("#listen");
  await playing();
  await sleeping();
  assert.deepEqual(errors,[]);
  console.log(device,launch,"passed playback, mute, retry, pause and horn");
  await p.close();
}
try{
  await check("iPhone 14","#control");
  await check("iPad Pro 11","#fly");
  await check("Pixel 7","#watch");
}finally{await browser.close()}
