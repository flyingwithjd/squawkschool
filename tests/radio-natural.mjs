import {createRequire} from "module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
import {controllers} from "../radio/js/controller-voices.js";
import {clipsByText} from "../radio/data/natural.js";
import {pilotVoices,voiceParts} from "../radio/js/voice-pack.js";
import {phrases} from "../radio/data/phrases.js";
import {questions} from "../radio/js/drills.js";
import {existsSync} from "node:fs";
const base=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/";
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
  await p.goto(base);
  await p.click(".rd-prefs:has(#rd-voice-sel) summary");
  const previewed=new Set();
  const total=Object.keys(controllers).length;
  for(let i=0;i<total;i++){
    clips.length=0;
    await p.click("#natural-test");
    await p.waitForFunction(n=>window.started===n,i+1);
    const name=(await p.innerText("#controller-name")).split(" · ")[1];
    const voice=Object.keys(controllers).find(id=>controllers[id]===name);
    assert.ok(voice,name);
    const call=voiceParts("Skyhawk eight three one Foxtrot Whiskey","tower",undefined,voice);
    assert.ok(call?.length && call.every(id=>clips.some(u=>u.endsWith("/"+id+".mp3"))),voice);
    previewed.add(voice);
    await p.click("#natural-test");
  }
  assert.equal(previewed.size,14);
  assert.equal(await p.locator("#natural").count(),0);
  const sel=p.locator("#rd-voice-sel");
  assert.equal(await sel.inputValue(),"pilot");
  const towerExample="Skyhawk five seven five Yankee, traffic on a two mile final. Report in sight.";
  for(const [i,id] of Object.keys(pilotVoices).entries()){
    assert.deepEqual(Object.keys(phrases[id]),Object.keys(phrases.pilot));
    assert.deepEqual(voiceParts(towerExample,"tower",id),voiceParts(towerExample,"tower"));
    clips.length=0;
    await sel.selectOption(id);
    await p.click("#rd-voice-test");
    await p.waitForFunction(n=>window.started===n,total+i+1);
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
  // Real Tower traffic and Replay must use the exact same assigned voice,
  // even when the pilot's selected voice is also in the controller pool.
  await p.unroute("**/*.mp3");
  await p.route("**/*.mp3",route=>route.continue());
  clips.length=0;
  await p.goto(base);
  await p.click("[data-tab='7']");
  await p.click("[data-situation=radio-base]");
  await p.waitForSelector("#fs-exit");
  const {tower}=await p.evaluate(()=>window.__rd.state.controllers);
  assert.notEqual(tower,"am_onyx");
  await p.waitForFunction(()=>window.started===1);
  const assertTower=()=>{
    assert.ok(clips.length);
    const prefix=tower==="marius"?"m":"c1-"+tower+"-m";
    assert.ok(clips.every(url=>url.split("/").at(-1).startsWith(prefix)),clips.join(", "));
  };
  assertTower();
  const first=[...clips].sort();
  clips.length=0;
  await p.click("#fs-sayagain");
  await p.waitForFunction(()=>window.started===2);
  assert.deepEqual(clips.sort(),first);
  assert.deepEqual(await p.evaluate(()=>window.spoken),[]);
  assert.deepEqual(errors,[]);
  console.log("Natural preview, playback, cancellation and fallback passed");
} finally {await b.close()}
