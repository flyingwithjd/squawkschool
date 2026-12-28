// Test the actual Web Audio buffers, including the device-voice fallback.
// The synthetic dropout must not change an audio clip held in the cache.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {interruptedCall} from "../radio/js/audio.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
for(const sampleRate of [24000,44100,48000]){
  const c={sampleRate,createBuffer:(_,length)=>{
    const data=new Float32Array(length);
    return {length,getChannelData:()=>data};
  }};
  const clip=c.createBuffer(1,sampleRate*2);
  const samples=clip.getChannelData(0);
  samples.fill(.1);
  const original=samples.slice(),broken=interruptedCall(c,clip).getChannelData(0);
  assert.deepEqual(samples,original);
  assert.deepEqual(broken.slice(0,sampleRate),original.slice(0,sampleRate));
  assert.ok(broken.length>sampleRate*3);
  const noise=interruptedCall(c).getChannelData(0);
  function rms(t){
    const chunk=noise.slice(Math.round(sampleRate*t),Math.round(sampleRate*(t+.04)));
    return Math.sqrt(chunk.reduce((sum,x)=>sum+x*x,0)/chunk.length);
  }
  assert.ok(rms(.22)>.025 && rms(.34)<rms(.22)*.1 && rms(.78)<rms(.60)*.1);
  assert.deepEqual(noise.slice(-sampleRate),broken.slice(-sampleRate));
}
const base=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/";
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
async function check(id,variant){
  const p=await browser.newPage(),errors=[];
  p.setDefaultTimeout(18000);
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(variant=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",mode:"practice",light:true,radioVolume:variant==="silent"?0:1,trafficVolume:0}));
    window.messages=[];
    speechSynthesis.speak=u=>{
      if(u.text.trim())window.messages.push(u.text);
      u.onstart?.();
      setTimeout(()=>u.onend?.(),10);
    };
    window.bursts=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.duration>1.2){
        const b=this.buffer,s=b.getChannelData(0);
        function energy(t){
          const i=s.length-Math.round((1.23-t)*b.sampleRate);
          return s.slice(i,i+1024).reduce((v,x)=>v+x*x,0);
        }
        if(energy(.16)>.1 && energy(.34)<energy(.16)*.05 && energy(.78)<energy(.6)*.05)window.bursts.push(b.duration);
      }
      return start.apply(this,args);
    };
  },variant);
  if(variant==="device")await p.route("**/radio/audio/**/*.mp3",r=>r.abort());
  try{
    await p.goto(base+"?flight=radio-"+id);
    await p.waitForSelector("#fs-app");
    const play=p.locator("#fs-listen-next");
    if(await play.count() && /Play call/.test(await play.textContent()))await play.click();
    await p.waitForFunction(()=>window.__rd?.step?.evalSpec?.requestRepeat);
    const start=await p.evaluate(()=>window.__rd.state.nodeId);
    const partial=await p.evaluate(()=>window.__rd.state.lastAtc);
    assert.ok(partial.breakup);
    const missing=id==="blocked"?/hold short/i:id==="say-again-code"?/four two six three|4263/i:/mike/i;
    assert.doesNotMatch(partial.text,missing);
    assert.match(await p.locator("body").innerText(),/stay stopped.*say again/i);
    if(variant==="silent")assert.match(await p.locator("#fs-atc").innerText(),/static/i);
    if(variant!=="silent"){
      const bursts=await p.evaluate(()=>window.bursts);
      assert.equal(bursts.length,1,JSON.stringify(bursts));
      assert.equal(bursts[0]>1.25,variant==="recorded");
      assert.equal((await p.evaluate(()=>window.messages.length))>0,variant==="device");
      if(variant==="device"){
        await p.click("#fs-sayagain");
        await p.waitForFunction(()=>window.bursts.length===2);
        assert.doesNotMatch(await p.evaluate(()=>window.messages.join(" ")),missing);
        assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),0);
        await p.waitForFunction(()=>!document.querySelector(".rd-com-led.rx"));
      }
    }
    if(!await p.locator("#fs-type-in").isVisible())await p.click('[data-inmode="type"]');
    await p.fill("#fs-type-in","Skyhawk 172SP, say again");
    await p.click("#fs-type-form button[type=submit]");
    await p.waitForFunction(()=>window.__rd?.step?.evalSpec && !window.__rd.step.evalSpec.requestRepeat);
    const state=await p.evaluate(()=>window.__rd.state);
    assert.match(state.lastAtc.text,missing);
    assert.ok(!state.lastAtc.breakup);
    assert.equal(state.nodeId,start);
    assert.equal(state.attempts[0].score,100);
    assert.deepEqual(errors,[]);
    console.log(id,variant,"OK");
  }catch(e){
    console.error(id,variant,await p.evaluate(()=>[window.bursts,window.messages,document.body.innerText.slice(-550)]),errors);
    throw e;
  }finally{await p.close()}
}
try{
  await Promise.all([check("taxi-again","recorded"),check("blocked","device"),check("blocked","silent")]);
  await check("say-again-code","recorded");
}finally{await browser.close()}
