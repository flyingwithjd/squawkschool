// Full push-to-talk path. Supply a local pilot recording through a browser
// audio graph. No physical microphone, recognition stub, or network upload.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {recordings} from "../radio/data/recordings.js";
import {prepareBank,recordedLine} from "../radio/js/recordings.js";
const bank=prepareBank("pilot",JSON.parse(readFileSync(new URL("../radio/audio/"+recordings.pilot+".json",import.meta.url),"utf8")));
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--disable-webgl"]});
const home=process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html";
try{
  const p=await b.newPage({viewport:{width:1195,height:818}});
  const errors=[],posts=[],worker=[];
  p.setDefaultTimeout(26000);
  p.on("pageerror",e=>errors.push(e.message));
  p.on("request",r=>{
    if(r.method()==="POST")posts.push(r.url());
    if(/\/asr\/p1\/worker/.test(r.url()))worker.push(r.url());
  });
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({type:"Skyhawk",tail:"N172SP",light:true,overlap:"off",mode:"practice"}));
    window.mics=navigator.mediaDevices;
    window.mics.getUserMedia=async()=>{
      const ctx=window.ctx;
      await ctx.resume();
      window.sink=ctx.createMediaStreamDestination();
      return sink.stream;
    };
    const start=MediaRecorder.prototype.start;
    MediaRecorder.prototype.start=function(...args){
      const result=start.apply(this,args);
      let t=ctx.currentTime+.28;
      for(const clip of clips){
        const src=ctx.createBufferSource();
        src.buffer=clip;src.connect(sink);src.start(t);
        t+=clip.duration+.025;
      }
      window.playing=new Promise(resolve=>setTimeout(resolve,(t-ctx.currentTime+.3)*1000));
      return result;
    };
  });
  async function say(text,expect){
    const files=recordedLine(bank,text,"pilot");
    assert.ok(files?.length,text);
    await p.evaluate(async files=>{
      window.playing=null;
      const ctx=window.ctx??=new AudioContext();
      const player=await import("/radio/js/voice-pack.js");
      window.clips=await Promise.all(files.map(file=>player.composeVoice(ctx,[file],new AbortController().signal)));
    },files);
    const before=await p.evaluate(()=>__rd.frequency.calls);
    const mic=p.locator("#fq-ptt[aria-disabled=false]");
    await mic.waitFor();
    const r=await mic.boundingBox();
    await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
    await p.mouse.down();
    await p.waitForFunction(()=>!!window.playing);
    await p.evaluate(()=>window.playing);
    await p.mouse.up();
    await p.waitForFunction(()=>!__rd.state().transmitting);
    const result=await p.evaluate(()=>{
      const w=__rd.frequency;
      const tx=w.air.received.filter(e=>e.key==="pilot").at(-1);
      return {calls:w.calls,retries:w.retries,tx:tx?.text,act:tx?.act,review:document.querySelector("#fq-text").value,hint:w.repair};
    });
    console.log(text,"→",result);
    assert.equal(result.act,expect,JSON.stringify(result));
    assert.equal(result.calls,before+1);
    assert.equal(result.retries,0);
  }
  for(const [field,words] of [
    ["KSQM","Liberty Tower, Skyhawk One Seven Two Sierra Papa, midfield right downwind Runway three two, full stop"],
    ["KSQA","Butler County traffic, Skyhawk One Seven Two Sierra Papa, left downwind Runway two four, full stop, Butler County"]
  ]){
    await p.goto(home+"?training=frequency&start=arrival&field="+field+"&seed=101");
    await p.click("#fq-launch");
    await p.click("#fq-sound");
    await p.waitForSelector("#fq-add:enabled:visible,#fq-ptt:visible");
    if(await p.isVisible("#fq-add"))await p.click("#fq-add");
    await p.waitForSelector("#fq-ptt:visible");
    await say(words,"report");
    if(field==="KSQM"){
      await p.waitForFunction(()=>__rd.frequency.need==="traffic"&&!__rd.frequency.air.busy);
      await say("Skyhawk One Seven Two Sierra Papa, negative contact","search");
      await p.waitForFunction(()=>__rd.frequency.need==="extend");
    }
  }
  assert.ok(worker.length);
  assert.deepEqual(posts,[]);
  assert.deepEqual(errors,[]);
  console.log("Busy frequency microphone, on-device recognition, Tower and CTAF passed.");
}finally{await b.close()}
