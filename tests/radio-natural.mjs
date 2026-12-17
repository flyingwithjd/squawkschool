import {createRequire} from "module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
import {clipsByText} from "../radio/data/natural.js";
import {pilotVoices,voiceParts} from "../radio/js/voice-pack.js";
import {phrases} from "../radio/data/phrases.js";
import {questions} from "../radio/js/drills.js";
import {existsSync,readFileSync} from "node:fs";
import {recordings} from "../radio/data/recordings.js";
import {recordedLine,prepareBank} from "../radio/js/recordings.js";
function expected(text,name,role){
  const bank=JSON.parse(readFileSync(new URL("../radio/audio/"+recordings[name]+".json",import.meta.url)));
  return recordedLine(prepareBank(name,bank),text,role);
}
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
  await p.click("#audio-open");
  const total=2; // The Tower preview should stay on Marius across replays.
  for(let i=0;i<total;i++){
    clips.length=0;
    await p.click("#natural-test");
    await p.waitForFunction(n=>window.started===n,i+1);
    assert.equal(await p.innerText("#controller-name"),"Tower · Marius");
    const call=expected("Skyhawk eight three one Foxtrot Whiskey, turn right base now, Runway three two, cleared to land.","tower","tower");
    assert.ok(call?.some(id=>id.startsWith("takes/mt")));
    assert.ok(call.every(id=>clips.some(u=>u.endsWith("/"+id+".mp3"))));
    await p.click("#natural-test");
  }
  assert.equal(await p.locator("#natural").count(),0);
  const sel=p.locator("#rd-voice-sel");
  assert.equal(await sel.inputValue(),"pilot");
  const towerExample="Skyhawk five seven six Yankee, turn right base now, Runway three two, cleared to land.";
  for(const [i,id] of Object.keys(pilotVoices).entries()){
    assert.deepEqual(Object.keys(phrases[id]),Object.keys(phrases.pilot));
    assert.deepEqual(voiceParts(towerExample,"tower",id),voiceParts(towerExample,"tower"));
    clips.length=0;
    await sel.selectOption(id);
    await p.click("#rd-voice-test");
    await p.waitForFunction(n=>window.started===n,total+i+1);
    const line=expected("Twin Star traffic, Skyhawk eight three one Foxtrot Whiskey, right downwind runway three zero, Twin Star.",id,"pilot");
    assert.ok(line?.length && line.every(file=>clips.some(u=>u.endsWith("/"+file+".mp3"))),id);
    await p.click("#rd-voice-test");
  }
  await p.reload();
  await p.click("#audio-open");
  assert.equal(await sel.inputValue(),"am_onyx");
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.selectOption("#choose-stage","KSQT");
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
  assert.equal(tower,"marius");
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
