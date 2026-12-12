import {createRequire} from "module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
import {clipsByText} from "../radio/data/natural.js";
import {pilotVoices,voiceParts} from "../radio/js/voice-pack.js";
import {phrases} from "../radio/data/phrases.js";
import {questions} from "../radio/js/drills.js";
import {existsSync} from "node:fs";
for(const q of questions) assert.ok(clipsByText[q.text],q.text);
for(const id of Object.values(clipsByText))assert.ok(existsSync(new URL("../radio/audio/"+id+".mp3",import.meta.url)),id);
try {
  const p=await b.newPage({viewport:{width:390,height:844}});
  const errors=[],clips=[];
  p.on("request",r=>{if(r.url().endsWith(".mp3"))clips.push(r.url())});
  p.on("pageerror",e=>errors.push(e));
  p.setDefaultTimeout(7500);
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    if(!localStorage.getItem("sqs.radio.v1"))localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N831FW",light:true,natural:false,pilotVoice:"control"}));
    window.spoken=[];
    speechSynthesis.speak=u=>{if(u.text.trim())window.spoken.push(u.text);u.onstart?.();setTimeout(()=>u.onend?.(),15)};
    window.started=0;
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.sampleRate && !this.loop && this.buffer.duration>2) window.started++;
      return start.apply(this,args);
    };
  });
  await p.goto("http://127.0.0.1:8765/radio/");
  await p.click(".rd-prefs:has(#rd-voice-sel) summary");
  await p.click("#natural-test");
  await p.waitForFunction(()=>window.started>0);
  assert.equal(await p.locator("#natural").count(),0);
  assert.ok(clips.some(u=>u.endsWith("/mfc426775cbfc.mp3")));
  await p.click("#natural-test");
  const sel=p.locator("#rd-voice-sel");
  assert.equal(await sel.inputValue(),"pilot");
  const tower="Skyhawk five seven five Yankee, traffic on a two mile final. Report in sight.";
  for(const [i,id] of Object.keys(pilotVoices).entries()){
    assert.deepEqual(Object.keys(phrases[id]),Object.keys(phrases.pilot));
    assert.deepEqual(voiceParts(tower,"tower",id),voiceParts(tower,"tower"));
    clips.length=0;
    await sel.selectOption(id);
    await p.click("#rd-voice-test");
    await p.waitForFunction(n=>window.started===n,i+2);
    assert.ok(clips.some(u=>u.endsWith("/"+phrases[id]["right downwind"]+".mp3")),id);
    await p.click("#rd-voice-test");
  }
  await p.reload();
  await p.click(".rd-prefs:has(#rd-voice-sel) summary");
  assert.equal(await sel.inputValue(),"am_onyx");
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.click("[data-mission='sqf-busy-saturday']");
  await p.waitForFunction(()=>window.started>0);
  assert.equal(await p.locator("#fs-listen-next").count(),0);
  await p.waitForTimeout(120);
  assert.equal(await p.evaluate(()=>window.__rd.state.stepIdx),0);
  await p.click("#fs-exit");
  await p.waitForSelector("#launch");
  assert.equal(await p.evaluate(()=>window.spoken.length),0);
  await p.route("**/*.mp3",r=>r.abort());
  await p.click("#launch");
  await p.waitForFunction(()=>window.spoken.length>0);
  assert.match(await p.evaluate(()=>window.spoken.at(-1)),/bonanza/i);
  assert.deepEqual(errors,[]);
  console.log("Natural preview, playback, cancellation and fallback passed");
} finally {await b.close()}
