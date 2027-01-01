import {audioFile} from "../radio/js/voice-pack.js";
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
import {isTrafficCall,recordedLine,prepareBank} from "../radio/js/recordings.js";
function expected(text,name,role){
  const bank=JSON.parse(readFileSync(new URL("../radio/audio/"+recordings[name]+".json",import.meta.url)));
  return recordedLine(prepareBank(name,bank),text,role);
}
const base=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
for(const {text} of questions) {
  // CTAF drills use the same full pilot transmissions as flight traffic.
  if(isTrafficCall("traffic1",text)){
    const line=expected(text,"traffic1","traffic1");
    assert.equal(line?.length,1,text);
    assert.ok(existsSync(new URL("../radio/audio/"+audioFile(line[0]),import.meta.url)),text);
  }else assert.ok(clipsByText[text],text);
}
for(const id of Object.values(clipsByText))assert.ok(existsSync(new URL("../radio/audio/"+audioFile(id),import.meta.url)),id);
try {
  const p=await b.newPage({viewport:{width:390,height:844}});
  const errors=[],clips=[];
  p.on("request",r=>{if(/\.(?:mp3|ogg)$/.test(r.url()))clips.push(r.url())});
  p.on("pageerror",e=>errors.push(e));
  p.setDefaultTimeout(7500);
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    if(!localStorage.getItem("sqs.radio.v1"))localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N831FW",light:true,natural:false,pilotVoice:"control"}));
    window.spoken=[];
    speechSynthesis.speak=u=>{if(u.text.trim())window.spoken.push(u.text);u.onstart?.();setTimeout(()=>u.onend?.(),15)};
    window.started=0;
    window.durations=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.sampleRate && !this.loop && this.buffer.duration>2){
        window.started++;
        window.durations.push([this.buffer.duration,this.playbackRate.value]);
      }
      return start.apply(this,args);
    };
  });
  const stations=[
    ["KSQM","Liberty · Jamie","turn right base now, Runway three two, cleared to land."],
    ["KSQR","Regional · Jeffrey","Runway two eight right, cleared to land."],
    ["KSQI","International · Nick","Runway two two right, cleared to land."]
  ];
  // An old recording catalog can coexist with a new selector in a cached tab.
  // Neither Marius nor device speech should impersonate a tower preview.
  const catalog=/\/radio\/data\/recordings\.js(?:\?.*)?$/;
  const old=Object.fromEntries(Object.entries(recordings).filter(([name])=>!name.startsWith("tower-")));
  await p.route(catalog,r=>r.fulfill({contentType:"text/javascript",body:"export const recordings="+JSON.stringify(old)}));
  await p.goto(base);
  await p.click("#audio-open");
  for(const [id,name] of stations){
    await p.selectOption("#controller-name",id);
    await p.click("#natural-test");
    await p.waitForSelector("#natural-test:not([data-playing])");
    assert.ok((await p.innerText("#tower-preview-status")).includes(name.split(" · ")[1]));
  }
  assert.deepEqual(clips,[]);
  assert.deepEqual(await p.evaluate(()=>[window.started,window.spoken]),[0,[]]);
  await p.unroute(catalog);
  await p.reload();
  await p.click("#audio-open");
  const unavailable="**/radio/audio/takes/*.{mp3,ogg}";
  await p.route(unavailable,r=>r.abort());
  await p.selectOption("#controller-name","KSQM");
  await p.click("#natural-test");
  await p.waitForSelector("#natural-test:not([data-playing])");
  assert.match(await p.innerText("#tower-preview-status"),/Jamie/);
  assert.ok(clips.length && clips.every(url=>url.includes("/takes/")));
  assert.deepEqual(await p.evaluate(()=>[window.started,window.spoken]),[0,[]]);
  await p.unroute(unavailable);
  let total=0;
  for(const [id,name,line] of [...stations,stations[0]]){
    await p.selectOption("#controller-name",id);
    assert.equal(await p.innerText("#controller-name option:checked"),name);
    clips.length=0;
    await p.click("#natural-test");
    await p.waitForFunction(n=>window.started===n,++total);
    assert.doesNotMatch(await p.innerText("#tower-preview-status"),/refresh/);
    const call=expected("November eight three one Foxtrot Whiskey, "+line,"tower-"+id.toLowerCase(),"tower");
    assert.ok(call?.length);
    assert.deepEqual(clips.map(s=>s.split("/audio/").at(-1)).sort(),call.map(audioFile).sort());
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
    assert.ok(line?.length && line.every(file=>clips.some(u=>u.endsWith("/"+audioFile(file)))),id);
    await p.click("#rd-voice-test");
  }
  await p.reload();
  await p.click("#audio-open");
  assert.equal(await sel.inputValue(),"am_onyx");
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.click("#choose-flight");
  await p.selectOption("#choose-stage","KSQT");
  await p.click("[data-mission='sqf-busy-saturday']");
  await p.waitForFunction(()=>window.started>0);
  assert.equal(await p.locator("#fs-listen-next").count(),0);
  await p.waitForTimeout(120);
  assert.equal(await p.evaluate(()=>window.__rd.state.stepIdx),0);
  await p.click("#fs-exit");
  await p.waitForSelector("#launch");
  assert.equal(await p.evaluate(()=>window.spoken.length),0);
  await p.route("**/*.{mp3,ogg}",r=>r.abort());
  // Resuming this same call uses the original recording even offline.
  const beforeResume=await p.evaluate(()=>window.started);
  await p.click("#launch");
  await p.waitForFunction(n=>window.started>n,beforeResume);
  assert.deepEqual(await p.evaluate(()=>window.spoken),[]);
  // A new session starting offline can still use a device voice on first contact.
  const missing=await p.evaluate(async()=>{
    const {createRadioAudio}=await import("./js/audio.js");
    const audio=createRadioAudio();
    audio.unlock();
    return audio.speak({role:"traffic2",text:"Twin Star traffic, Bonanza four four Bravo, final Runway three zero, Twin Star."});
  });
  assert.equal(missing.spoken,true);
  assert.match(await p.evaluate(()=>window.spoken.at(-1)),/bonanza/i);
  // Real Tower traffic and Replay must use the exact same assigned voice,
  // even when the pilot's selected voice is also in the controller pool.
  await p.unroute("**/*.{mp3,ogg}");
  await p.route("**/*.{mp3,ogg}",route=>route.continue());
  clips.length=0;
  await p.goto(base);
  await p.click("[data-tab='7']");
  await p.click("[data-situation=radio-base]");
  await p.waitForSelector("#fs-exit");
  const {tower}=await p.evaluate(()=>window.__rd.state.controllers);
  assert.equal(tower,"Jeffrey");
  await p.waitForFunction(()=>window.started===1);
  const assertTower=()=>{
    assert.ok(clips.length);
    const regional=new Set(Object.values(JSON.parse(readFileSync(new URL("../radio/audio/"+recordings["tower-ksqr"]+".json",import.meta.url)))));
    assert.ok(clips.every(url=>regional.has(url.split("/audio/").at(-1).slice(0,-4))),clips.join(", "));
  };
  assertTower();
  const first=[...clips].sort();
  clips.length=0;
  await p.click("#fs-sayagain");
  await p.waitForFunction(()=>window.started===2);
  assert.deepEqual(clips.sort(),first);
  assert.deepEqual(await p.evaluate(()=>window.spoken),[]);
  // Slow replay plays through the same natural voice bank. The buffer
  // gets longer while the speaker's pitch and normal speed stay put.
  clips.length=0;
  if(!await p.isVisible("#fs-slower"))await p.click("#fs-toggletxt");
  await p.click("#fs-slower");
  await p.waitForFunction(()=>window.started===3);
  assert.deepEqual(clips.sort(),first);
  const [normal,replayed,slow]=await p.evaluate(()=>window.durations);
  assert.deepEqual(replayed,normal);
  assert.equal(slow[1],normal[1]);
  assert.ok(Math.abs(slow[0]*.75-normal[0])<.001);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  // One caller, two different lines, then the other approved voice on
  // another flight. A fresh audio session can restore the original cast.
  await p.goto(base);
  clips.length=0;
  const calls=["right downwind","short final"].map(leg=>
    "Twin Star traffic, Skyhawk five zero niner kilo, "+leg+" Runway three zero, Twin Star.");
  await p.evaluate(async calls=>{
    const {createRadioAudio}=await import("./js/audio.js");
    for(const seed of [256,0,256]){
      const audio=createRadioAudio();
      audio.unlock();
      audio.resetTrafficVoices(seed);
      for(const text of calls){
        let started;
        const first=new Promise(resolve=>started=resolve);
        const playing=audio.speak({role:"traffic3",text,recordingOnly:true,onStart:()=>started(true)});
        if(!await Promise.race([first,playing.then(()=>false)]))throw Error("No traffic audio for "+text);
        audio.stop();
        await playing;
      }
    }
  },calls);
  assert.deepEqual(clips.map(url=>url.split("/audio/").at(-1)),
    ["traffic3-v2","traffic3","traffic3-v2"].flatMap(bank=>
      calls.map(text=>audioFile(expected(text,bank,"traffic3")[0]))));
  assert.deepEqual(errors,[]);
  console.log("Natural preview, playback, cancellation and fallback passed");
} finally {await b.close()}
