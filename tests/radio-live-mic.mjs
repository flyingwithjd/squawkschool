// Full push-to-talk path. Supply a local pilot recording through a browser
// audio graph. No physical microphone, recognition stub, or network upload.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {recordings} from "../radio/data/recordings.js";
import {prepareBank,recordedLine} from "../radio/js/recordings.js";
const bank=prepareBank("pilot",JSON.parse(readFileSync(new URL("../radio/audio/"+recordings.pilot+".json",import.meta.url),"utf8")));
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
export async function withMicrophone(tail,run){
  const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--disable-webgl","--mute-audio"]});
  try{
    const p=await b.newPage({viewport:{width:1195,height:818}});
    const errors=[],posts=[],worker=[];
    p.setDefaultTimeout(26000);
    p.on("pageerror",e=>errors.push(e.message));
    p.on("request",r=>{
      if(r.method()==="POST")posts.push(r.url());
      if(/\/asr\/p1\/worker/.test(r.url()))worker.push(r.url());
    });
    // Add an observer to this isolated test page only. No training controls
    // or test clock exist in the shipped app.
    await p.route("**/radio-live/main.js*",async route=>{
      const r=await route.fetch();
      await route.fulfill({response:r,body:(await r.text()).replace("w=flight.world;","w=flight.world;window.sim={w,rx};")});
    });
    await p.addInitScript(tail=>{
      localStorage.setItem("sqs.access","1");
      localStorage.setItem("sqs.radio.v1",JSON.stringify({type:"Skyhawk",tail,light:true,overlap:"off",mode:"practice"}));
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
          t+=clip.duration+window.gap;
        }
        window.seconds=t-ctx.currentTime-window.gap-.28;
        window.playing=new Promise(resolve=>setTimeout(resolve,(window.seconds+.58)*1000));
        return result;
      };
    },tail);
    async function say(text,expect,gap=.025,example=false){
      const files=example?null:recordedLine(bank,text,"pilot");
      if(!example)assert.ok(files?.length,text);
      await p.evaluate(async ({files,gap,text})=>{
        window.playing=null;
        window.gap=gap;
        const ctx=window.ctx??=new AudioContext();
        if(files){
          window.clips=await Promise.all(files.map(async file=>ctx.decodeAudioData(await(await fetch("../radio/audio/"+file+".mp3")).arrayBuffer())));
        }else{
          const {exampleParts,examplePauses}=await import("./example.js");
          const {decodeTake}=await import("./clip-time.js");
          const {composeVoice}=await import("../radio/js/voice-pack.js");
          const parts=exampleParts(text);
          window.clips=[await composeVoice(ctx,parts,new AbortController().signal,decodeTake,examplePauses(text,parts))];
        }
      },{files,gap,text});
      const before=await p.evaluate(()=>sim.w.calls);
      const mic=p.locator("#ptt:enabled[data-mode=talk]");
      await mic.waitFor();
      const r=await mic.boundingBox();
      await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
      await p.mouse.down();
      await p.waitForFunction(()=>!!window.playing);
      await p.evaluate(()=>window.playing);
      await p.mouse.up();
      await p.waitForFunction(()=>!sim.rx.state);
      // WebKit and Chromium encode the input differently. A correct
      // but low-confidence example may require one explicit review.
      // Only send unedited words, and check the text before authorizing it.
      const review=await p.inputValue("#words");
      if(example&&review){
        const spoken=s=>s.toLowerCase().replace(/[.,?]/g,"").replace(/we['’]ll/g,"we will").trim();
        assert.equal(spoken(review),spoken(text));
        assert.equal(await p.evaluate(()=>sim.w.calls),before);
        console.log("Confirmed exact transcript:",review);
        await p.click("#send");
        await p.click("#back-mic");
      }
      const result=await p.evaluate(()=>{
        const w=sim.w;
        const tx=w.air.received.filter(e=>e.key==="pilot").at(-1);
        return {calls:w.calls,retries:w.retries,tx:tx?.text,act:tx?.act,review:document.querySelector("#words").value,hint:w.repair,seconds:window.seconds};
      });
      console.log(text,"→",result);
      assert.equal(result.act,expect,JSON.stringify(result));
      assert.equal(result.calls,before+1);
      assert.equal(result.retries,0);
      assert.equal(result.review,"");
      return result;
    }
    async function begin(options){
      await p.goto(home+"?"+new URLSearchParams(options));
      await p.click("#sound");
      await p.click("#start");
      await p.waitForSelector("#ptt:enabled");
      if(await p.isVisible("#ptt[data-mode=load]"))await p.click("#ptt");
      await p.waitForFunction(()=>sim.rx.voice&&!sim.w.air.busy);
      assert.equal(await p.evaluate(()=>sim.w.field.id),options.field);
    }
    const ready=need=>p.waitForFunction(n=>sim.w.need===n&&!sim.w.air.busy&&!sim.w.pending,need);
    const sayExample=(words,act)=>say(words,act,0,true);
    await run({p,begin,say,sayExample,ready});
    assert.ok(worker.length);
    assert.deepEqual(posts,[]);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  await withMicrophone("N172SP",async({p,begin,say,ready})=>{
    for(const [field,wind,words] of [
      ["KSQM",320,"Liberty Tower, Skyhawk One Seven Two Sierra Papa, midfield right downwind Runway three two, full stop"],
      ["KSQA",240,"Butler County traffic, Skyhawk One Seven Two Sierra Papa, left downwind Runway two four, full stop, Butler County"]
    ]){
      await begin({field,wind,flight:"arrival",seed:101});
      await say(words,"report");
      if(field==="KSQM"){
        await ready("traffic");
        await say("Skyhawk One Seven Two Sierra Papa, negative contact","search");
        await p.waitForFunction(()=>sim.w.need==="extend");
      }
    }
  });
  console.log("Squawk Radio microphone, on-device recognition, Tower and CTAF passed.");
}
