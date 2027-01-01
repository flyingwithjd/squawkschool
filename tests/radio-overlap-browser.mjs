import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const b=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--disable-webgl"]});
const home=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  const errors=[];
  p.on("pageerror",e=>errors.push(e));
  p.setDefaultTimeout(8500);
  await replayTranscripts(p);
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",mode:"practice",light:true}));
    window.starts=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.duration>1 && this.buffer.duration<1.8){
        const data=this.buffer.getChannelData(0);
        window.starts.push({duration:this.buffer.duration,peak:data.reduce((a,t)=>Math.max(a,Math.abs(t)),0)});
      }
      return start.apply(this,args);
    };
  });
  const ptt=p.locator("#fs-ptt-btn");
  const cue=()=>p.locator("#fs-ptt-btn.fs-blocked[aria-disabled=true]").waitFor();
  const ready=()=>p.locator("#fs-ptt-btn:not([aria-disabled]):enabled").waitFor();
  const at=()=>p.evaluate(()=>{
    const {state:s,step}=window.__rd;
    return [step.id,s.stepIdx,s.activeFreq,s.lastAtc,s.attempts,s.radioLog,s.pttLive,s.feedback];
  });
  const listen=async()=>{
    await p.click('[data-tab="3"]');
    await p.click("#overlap-preview");
    await p.waitForFunction(()=>window.starts.length>0);
    await p.waitForSelector("#overlap-preview:not([data-playing])");
    assert.match(await p.innerText("#overlap-status"),/listen for a gap/i);
    const [{duration,peak}]=await p.evaluate(()=>window.starts);
    assert.ok(duration>1.1 && duration<1.75 && peak>.04 && peak<.30);
    await p.click("#rd-collapse");
  };
  const load=async({tap=false,mode="practice",setting="next",clean=false}={})=>{
    await p.click(`[data-realism="${mode}"]`);
    await p.click("#audio-open");
    assert.equal(await p.inputValue("#overlap"),"occasional");
    await p.selectOption("#overlap",setting);
    if(tap)await p.selectOption("#press","tap");
    if(clean)await p.check("#clean");
    await p.click("#settings-done");
    await p.click("#choose-flight");
    await p.click("[data-mission=sqf-pattern-first]");
    await ready();
    await p.evaluate(()=>{window.heard=window.__rd.step.hint});
  };
  await p.goto(home);
  await listen();
  await load();
  const before=await at();
  await p.keyboard.down("Space");
  await cue();
  assert.deepEqual(await at(),before);
  await p.keyboard.up("Space");
  await p.keyboard.press("Space");
  assert.deepEqual(await at(),before);
  await ready();
  assert.match(await ptt.innerText(),/Hold to retry/);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")).overlap),"off");
  assert.equal(await p.evaluate(()=>window.starts.length),2);
  assert.deepEqual(await at(),before);
  await p.keyboard.press("Space");
  await p.waitForSelector("#fs-continue-btn");
  assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.map(a=>a.score)),[100]);

  await p.goto(home);
  await listen();
  await load({tap:true});
  await ptt.click();
  await cue();
  await ready();
  assert.match(await ptt.innerText(),/Tap to retry/);
  await ptt.click();
  assert.equal(await p.evaluate(()=>window.__rd.state.pttLive),true);
  await ptt.click();
  await p.waitForSelector("#fs-continue-btn");
  assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.map(a=>a.score)),[100]);

  // The cue is cancellable. Leaving a blocked flight may never update the next one.
  await p.goto(home);
  await listen();
  await load();
  await ptt.click();
  await cue();
  await p.click("#fs-exit");
  await p.waitForSelector("#launch");
  assert.ok(await p.isHidden(".fs-blocked"));
  assert.ok(await p.isHidden("#rd-settings"));

  for(const opts of [{setting:"off"},{mode:"learn"},{clean:true}]){
    await p.goto(home);
    await load(opts);
    await ptt.click();
    await p.waitForSelector("#fs-continue-btn");
    assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.map(a=>a.score)),[100]);
  }
  await p.goto(home);
  await load();
  await p.click('[data-inmode="type"]');
  await p.fill("#fs-type-in",await p.evaluate(()=>window.heard));
  await p.click("#fs-type-form button[type=submit]");
  await p.waitForSelector("#fs-continue-btn");
  assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.map(a=>a.score)),[100]);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")).overlap),"next");
  await p.route("**/radio/audio/takes/*.{mp3,ogg}",route=>route.abort());
  await p.goto(home);
  await load();
  await ptt.click();
  await p.waitForSelector("#fs-continue-btn");
  assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.map(a=>a.score)),[100]);
  assert.deepEqual(errors,[]);
  console.log("Real receiver preview, hold, tap, rapid re-key, no score loss, one-shot reset, exit and bypasses passed.");
}finally{await b.close()}
