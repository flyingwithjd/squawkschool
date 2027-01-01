import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";
import {practiceCases as situations} from "../radio/data/school.js";
// Run with WEBKIT=1 for native WebKit. Device profiles exercise our iOS paths,
// but a physical device is still needed to check the speaker and Silent Mode.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit,devices}=createRequire(import.meta.url)("playwright-core");
const base=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});

function instrument({scenario,history}={}) {
  localStorage.setItem("sqs.access","1");
  localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",light:true,inputMode:"ptt",tap:false,mode:"learn",natural:true}));
  if(scenario) {
    // Leave a single entry in the easy deck while exercising the real random button.
    const prefs=JSON.parse(localStorage.getItem("sqs.radio.v1"));
    prefs.situationHistory=history;
    prefs.natural=scenario!=="parking"; // A stale opt-out must not silence the new voices.
    localStorage.setItem("sqs.radio.v1",JSON.stringify(prefs));
  }
  if (!navigator.audioSession) Object.defineProperty(navigator,"audioSession",{value:{type:"auto"}});
  window.synth=[];
  speechSynthesis.speak=u=>{
    if(u.text.trim()) {
      window.synth.push(u.text);
      if(scenario)return; // Simulate a device voice that never starts.
    }
    u.onstart?.();
    setTimeout(()=>u.onend?.(),15);
  };

  // Measure actual decoded audio at the last output node, then silence the test.
  const connect=AudioNode.prototype.connect;
  let monitor;
  AudioNode.prototype.connect=function(...args){
    const c=this.context;
    if(c instanceof AudioContext && args[0]===c.destination) {
      if(!monitor) {
        monitor=c.createAnalyser();
        const silence=c.createGain();
        silence.gain.value=0;
        connect.call(monitor,silence);
        connect.call(silence,c.destination);
        const data=new Float32Array(monitor.fftSize);
        setInterval(()=>{
          if(!window.sample || c.currentTime<window.sample.after) return;
          monitor.getFloatTimeDomainData(data);
          window.sample.peak=Math.max(window.sample.peak,...data);
        },40);
      }
      args[0]=monitor;
    }
    return connect.apply(this,args);
  };
  window.calls=0;
  window.staticStarts=0;
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    // Do not let receiver hiss pass the speech check. The short key click
    // has also ended before the first measurement at 300 ms.
    if(this.loop){window.staticStarts++;this.disconnect()}
    if(this.context instanceof AudioContext && !this.loop && this.buffer?.duration>2){
      window.output=this.context;
      window.calls++;
      window.sample={type:navigator.audioSession.type,state:this.context.state,peak:0,after:this.context.currentTime+.3};
    }
    return start.apply(this,args);
  };
}

async function check(device){
  const p=await browser.newPage(devices[device]);
  const errors=[],clips=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("response",r=>{if(/\.(?:mp3|ogg)$/.test(r.url())&&r.ok())clips.push(r.url())});
  p.setDefaultTimeout(15000);
  await replayTranscripts(p);
  await p.addInitScript(instrument);
  async function expectVoice(count){
    await p.waitForFunction(n=>window.calls===n && window.sample.peak>.05,count);
    const {type,state,peak}=await p.evaluate(()=>window.sample);
    assert.equal(type,"playback");
    assert.equal(state,"running");
    assert.deepEqual(await p.evaluate(()=>window.synth),[]);
    console.log(device,"clip",count,"peak",peak.toFixed(3));
  }
  await p.goto(base);
  if(device.includes("iPhone")){
    await p.tap("#audio-open");
    await p.tap("#natural-test");
    await expectVoice(1);
    await p.tap("#natural-test");
    await p.tap("#mic-test");
    assert.equal(await p.evaluate(()=>navigator.audioSession.type),"auto");
    await p.tap("#mic-test");
    await p.waitForFunction(()=>navigator.audioSession.type==="playback");
    await p.tap("#natural-test");
    await expectVoice(2);
    assert.ok(clips.length);
    await p.goto(base+"?flight=sqf-busy-saturday");
    await p.waitForSelector("#fs-listen-next");
    assert.match(await p.innerText("#fs-listen-next"),/Play call/i);
    assert.equal(await p.evaluate(()=>window.calls),0);
    await p.tap("#fs-listen-next");
    await expectVoice(1);
    assert.equal(await p.evaluate(()=>window.__rd.state.stepIdx),0);
    await p.waitForSelector("#fs-listen-replay");
    assert.equal(await p.locator("#fs-listen-next").count(),0);
    await p.waitForSelector("#fs-ptt-btn");
    assert.ok(await p.isVisible("#fs-sayagain"));
  } else {
    await p.tap("#choose-flight");
    await p.tap("[data-mission=sqf-pattern-first]");
    await p.waitForSelector("#fs-dock");
    assert.ok(await p.isVisible("#hear-example"));
    await p.tap("#hear-example");
    await expectVoice(1);
    assert.equal(clips.length,1,"The default pilot example should use one take");
    assert.match(clips[0],/\/audio\/takes\/rt[0-9a-f]+\.(?:mp3|ogg)$/);
    await p.tap("#hear-example");
    await p.dispatchEvent("#fs-ptt-btn","pointerdown",{buttons:1,pointerId:1});
    assert.equal(await p.evaluate(()=>navigator.audioSession.type),"auto");
    await p.dispatchEvent("#fs-ptt-btn","pointerup",{pointerId:1});
    await p.waitForFunction(()=>navigator.audioSession.type==="playback");
    // Model a paused output clock when returning from another app.
    await p.evaluate(async()=>{
      await window.output.suspend();
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await p.waitForFunction(()=>window.output.state==="running");
    if(!await p.isVisible("#hear-example")) await p.tap("#fs-hint-btn");
    await p.tap("#hear-example");
    await expectVoice(2);
    await p.waitForFunction(()=>!document.querySelector("#hear-example").dataset.playing);
  }
  assert.deepEqual(errors,[]);
  await p.close();
}
async function randomFlight(scenario){
  const p=await browser.newPage(devices["iPhone 14"]);
  p.setDefaultTimeout(15000);
  await replayTranscripts(p);
  const history=situations.map(m=>m.id).filter(id=>id!=="radio-"+scenario);
  await p.addInitScript(instrument,{scenario,history});
  let firstClip,attempts=0;
  await p.route("**/*.{mp3,ogg}",async route=>{
    const url=route.request().url();
    firstClip??=url;
    if(url===firstClip && ++attempts===1) {
      if(scenario==="ramp")return route.fulfill({status:503});
      if(scenario==="taxi")await new Promise(resolve=>setTimeout(resolve,4800));
    }
    await route.continue();
  });
  await p.goto(base);
  if(scenario==="ramp") {
    // Make the radio filter return silence. The original clip must still play.
    await p.evaluate(()=>{
      OfflineAudioContext.prototype.startRendering=function(){
        window.silentFilter=true;
        return Promise.resolve(this.createBuffer(1,this.length,this.sampleRate));
      };
    });
  }
  await p.tap("#random-situation");
  await p.waitForSelector("#fs-dock");
  assert.equal(await p.evaluate(()=>window.__rd.meta.id),"radio-"+scenario);
  // Ground responds only after the pilot requests taxi, including after landing.
  if(scenario==="taxi" || scenario==="parking"){
    assert.equal(await p.evaluate(()=>window.__rd.step.kind),"transmit");
    await p.evaluate(()=>window.heard=window.__rd.step.hint);
    await p.tap("#fs-ptt-btn");
  }
  await p.waitForFunction(()=>window.sample?.peak>.05);
  assert.equal(await p.evaluate(()=>window.calls),1);
  assert.equal(await p.evaluate(()=>window.synth.length),0);
  assert.equal(attempts,scenario==="ramp"?2:1);
  if(scenario==="ramp")assert.ok(await p.evaluate(()=>window.silentFilter));
  console.log("Random",scenario,"voice peak",await p.evaluate(()=>window.sample.peak.toFixed(3)));
  await p.close();
}
try{
  await check("iPad (gen 7)");
  await check("iPhone 14");
  for(const scenario of ["ramp","taxi","parking"])await randomFlight(scenario);
} finally {await browser.close()}
