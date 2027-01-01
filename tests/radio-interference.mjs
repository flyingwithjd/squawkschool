// Check the actual radio audio, the device-voice fallback and the clear repeat.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {recordings} from "../radio/data/recordings.js";
import {recordedLine,prepareBank,indexFor} from "../radio/js/recordings.js";
import {assignControllers} from "../radio/js/controller-voices.js";
import {atSpeed} from "../radio/js/voice-pack.js";
import {buildScenario,findScenario,radioLine} from "../radio/data/scenario-lessons.js";
import {interruptedCall,receiverNoise,deviceGap} from "../radio/js/reception.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const cases={
  "say-again-code":{heard:/squawk four \[static\] three/i,full:/squawk (four two six three|4263)/i,tail:/^three\b/i},
  "taxi-again":{heard:/taxi via \[static\], Mike/i,full:/via Bravo, Mike/i,tail:/^Mike\b/i},
  blocked:{heard:/, \[static\] Runway 22R/i,full:/hold short Runway (22R|two two right)/i,tail:/^Runway two two right\b/i}
};
function rms(samples){
  return Math.sqrt(samples.reduce((sum,x)=>sum+x*x,0)/samples.length);
}
for(const [id,{heard,full}] of Object.entries(cases)){
  const scene=buildScenario(findScenario(id),{tail:"N605CJ",type:"Diamond"});
  const [broken,clear]=scene.calls.map(c=>radioLine(c.incoming[0]));
  assert.match(broken.transcript,heard);
  assert.doesNotMatch(broken.transcript,full);
  assert.match(clear.transcript,full);
  const station=assignControllers("pilot",null,scene.airport.id)[broken.role];
  const name=indexFor(broken.role,null,station);
  const bank=prepareBank(name,JSON.parse(readFileSync(new URL("../radio/audio/"+recordings[name]+".json",import.meta.url))));
  const line=recordedLine(bank,broken.text,broken.role,broken.breakup);
  assert.ok(line.length>1);
  const take=line.at(-1),kind=broken.breakup.kind;
  assert.equal(take,recordedLine(bank,clear.text,clear.role).at(-1));
  for(const sampleRate of [24000,44100,48000]){
    const c={sampleRate,createBuffer:(_,length)=>{
      const data=new Float32Array(length);
      return {sampleRate,length,duration:length/sampleRate,getChannelData:()=>data};
    }};
    const clean=c.createBuffer(1,sampleRate*3),other=c.createBuffer(1,clean.length);
    const original=clean.getChannelData(0).fill(.1).slice();
    other.getChannelData(0).fill(-.1);
    const out=interruptedCall(c,clean,take,kind);
    const samples=out.getChannelData(0);
    const opposite=interruptedCall(c,other,take,kind).getChannelData(0);
    assert.deepEqual(clean.getChannelData(0),original);
    assert.equal(out.length,clean.length);
    const first=samples.findIndex((x,i)=>x!==original[i]);
    const last=samples.findLastIndex((x,i)=>x!==original[i]);
    assert.ok(first>=sampleRate-1 && last<clean.length-sampleRate*.26);
    const size=(last-first)/sampleRate;
    assert.ok(size>.22 && size<.90,id);
    const edge=Math.ceil(sampleRate*.02);
    // Opposite input speech yields identical samples throughout the gap.
    assert.deepEqual(samples.slice(first+edge,last-edge),opposite.slice(first+edge,last-edge));
    // Safari can preserve extra MP3 encoder padding. The gap must still
    // fall on precisely the same syllables.
    const padded=c.createBuffer(1,clean.length+Math.round(sampleRate*.046));
    padded.getChannelData(0).set(original);
    assert.deepEqual(interruptedCall(c,padded,take,kind).getChannelData(0).slice(0,clean.length),samples);
    assert.ok(rms(samples.slice(first+edge,first+edge*4))>.012);
    const gated=first+Math.round((last-first)*.61);
    assert.ok(rms(samples.slice(gated,gated+edge))<.007);
    for(const speed of [.75,1,1.15]){
      const slow=atSpeed(c,out,speed).getChannelData(0);
      assert.ok(Math.abs(slow.length-samples.length/speed)<1);
      assert.ok(rms(slow.slice(-edge*6,-edge))>.08,"lost the words after the dropout");
      const noise=receiverNoise(c,kind,deviceGap(kind,speed));
      assert.ok(noise.duration<1.05 && noise.duration>.2);
      assert.ok(rms(noise.getChannelData(0))>.006);
    }
    assert.throws(()=>interruptedCall(c,clean,"new take",kind),/Unaligned/);
  }
}

const base=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
async function check(id,variant){
  const p=await browser.newPage(),errors=[];
  const {heard,full,tail}=cases[id];
  p.setDefaultTimeout(22000);
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(variant=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",mode:"practice",light:true,radioVolume:variant==="silent"?0:1,trafficVolume:0}));
    window.calls=[];
    speechSynthesis.speak=u=>{
      if(u.text.trim())window.calls.push(u.text);
      u.onstart?.();
      setTimeout(()=>u.onend?.(),10);
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer && args.length<=2 && (args[1]??0)===0 && !this.loop && this.buffer.duration>.2){
        const b=this.buffer,s=b.getChannelData(0);
        // Measure the speech on either side and the middle of the closed
        // squelch. Padding after the last audible word varies by decoder.
        let end=s.length-1;
        while(end>0 && Math.abs(s[end])<.04)end--;
        function power(from,to){
          const a=end-Math.round(from*b.sampleRate),z=end-Math.round(to*b.sampleRate);
          if(a<0)return 0;
          return s.slice(a,z).reduce((v,x)=>v+x*x,0)/(z-a);
        }
        window.calls.push({duration:b.duration,tail:power(.20,.025),
          quiet:power(.46,.42),earlyGap:power(1.59,1.46),before:power(2.98,2.13)});
      }
      return start.apply(this,args);
    };
  },variant);
  if(variant==="device")await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
  try{
    await p.goto(base+"?flight=radio-"+id);
    await p.waitForSelector("#fs-app");
    const play=p.locator("#fs-listen-next");
    if(await play.count() && /Play call/.test(await play.textContent()))await play.click();
    await p.waitForFunction(()=>window.__rd?.step?.evalSpec?.requestRepeat);
    const start=await p.evaluate(()=>window.__rd.state.nodeId);
    const partial=await p.evaluate(()=>window.__rd.state.lastAtc);
    assert.ok(partial.breakup);
    assert.match(partial.text,heard);
    assert.doesNotMatch(partial.text,full);
    assert.match(await p.locator("body").innerText(),/stay stopped.*say again/i);
    if(variant==="silent")assert.match(await p.locator("#fs-atc").innerText(),heard);
    const calls=await p.evaluate(()=>window.calls);
    if(variant==="recorded"){
      assert.equal(calls.length,1,JSON.stringify(calls));
      const [clip]=calls;
      assert.ok(clip.duration>2 && clip.before>.0001 && clip.tail>.0001,JSON.stringify(clip));
      assert.ok((id==="blocked"?clip.earlyGap:clip.quiet)<clip.tail*.03,JSON.stringify(clip));
    }
    if(variant==="device"){
      assert.equal(calls.length,3,JSON.stringify(calls));
      assert.ok(calls[1].duration>.2 && calls[1].duration<.9);
      assert.match(calls[2],tail);
      assert.doesNotMatch(calls.join(" "),full);
      assert.doesNotMatch(calls.join(" "),/static/i);
      if(id==="blocked")assert.doesNotMatch(calls.join(" "),/hold|short/i);
      await p.click("#fs-sayagain");
      await p.waitForFunction(()=>window.calls.length===6);
      assert.deepEqual(await p.evaluate(()=>window.calls.slice(3)),calls);
      assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),0);
      await p.waitForFunction(()=>!document.querySelector(".rd-com-led.rx"));
    }
    if(!await p.locator("#fs-type-in").isVisible())await p.click('[data-inmode="type"]');
    await p.fill("#fs-type-in","Skyhawk 172SP, say again");
    await p.click("#fs-type-form button[type=submit]");
    await p.waitForFunction(()=>window.__rd?.step?.evalSpec && !window.__rd.step.evalSpec.requestRepeat);
    const state=await p.evaluate(()=>window.__rd.state);
    assert.match(state.lastAtc.text,full);
    assert.ok(!state.lastAtc.breakup);
    assert.equal(state.nodeId,start);
    assert.equal(state.attempts[0].score,100);
    if(variant==="device")assert.match(await p.evaluate(()=>window.calls.at(-1)),full);
    assert.deepEqual(errors,[]);
    console.log(id,variant,"OK");
  }catch(e){
    console.error(id,variant,await p.evaluate(()=>[window.calls,document.body.innerText.slice(-450)]),errors);
    throw e;
  }finally{await p.close()}
}
try{
  for(const id of Object.keys(cases)){
    await Promise.all([check(id,"recorded"),check(id,"device"),check(id,"silent")]);
  }
}finally{await browser.close()}
