// Run against local Pages on :8765. Feed synthetic audio into MediaRecorder,
// never the system mic. Do not stub recognition or the grading engine.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {phrases} from "../radio/data/phrases.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT ? await webkit.launch({executablePath:process.env.WEBKIT_PATH}) : await chromium.launch({executablePath,args:["--enable-unsafe-swiftshader"]});
try{
 const context=await b.newContext({viewport:{width:390,height:844}});
 const p=await context.newPage();
 const timeout=process.env.RADIO_URL?.startsWith("https:") ? 90000 : 19000;
 p.setDefaultTimeout(timeout);
 const errors=[],assets=[],posts=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("request",r=>{
  if(r.url().includes("/asr/"))assets.push(r.url());
  if(r.method()!=="GET")posts.push(r.url());
 });
 await context.addInitScript(()=>{
   localStorage.setItem("sqs.access","1");
   localStorage.setItem("sqs.radio.v1",JSON.stringify({natural:false,tail:"N172SP",runways:{field:23,tower:28},tap:true,light:true}));
   window.browserCalls=0;
   window.SpeechRecognition=window.webkitSpeechRecognition=class{start(){window.browserCalls++}};
   // Keep the patched MediaDevices object alive across WebKit garbage collection.
   window.testDevices=navigator.mediaDevices;
   window.testDevices.getUserMedia=async()=>{
     const ctx=window.testAudio;
     await ctx.resume();
     const dest=ctx.createMediaStreamDestination();
     window.stream=dest.stream;
     const gain=ctx.createGain();
     gain.connect(dest);
     let time=ctx.currentTime+.2;
     for(const clip of window.testClips){
       const src=ctx.createBufferSource();
       src.buffer=clip;src.connect(gain);
       src.start(time);time+=clip.duration+.04;
     }
     window.played=new Promise(resolve=>setTimeout(resolve,(time-ctx.currentTime+.25)*1000));
     return dest.stream;
   };
 });
 const url=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
 await p.goto(url);
 await p.waitForSelector(".rd-asr[data-phase=needed]");
 assert.ok(await p.isHidden("#rd-settings"));
 assert.equal(assets.length,0);
 assert.match(await p.innerText("#pilot-title"),/Voice input/);
 assert.match(await p.innerText("#pilot-status"),/on this device/);
 assert.match(await p.innerText("#pilot-asr"),/Add voice.*58 MB/);
 assert.ok(await p.isHidden("#mic-test"));
 await p.evaluate(()=>{
   const progress=document.querySelector("#pilot-progress");
   window.percents=[];
   new MutationObserver(()=>window.percents.push(progress.value)).observe(progress,{attributes:true,attributeFilter:["value"]});
 });
 await p.click("#pilot-asr");
 await p.waitForSelector(".rd-asr[data-phase=ready]");
 assert.ok(assets.some(x=>x.endsWith("/pilot.bin")));
 assert.ok(await p.evaluate(()=>window.percents.some(n=>n>0 && n<100) && window.percents.at(-1)===100));
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const prepare=async words=>p.evaluate(async files=>{
   window.played=null;
   const ctx=window.testAudio??=new AudioContext();
   const player=await import("/radio/js/voice-pack.js");
   window.testClips=await Promise.all(files.map(file=>player.composeVoice(ctx,[file],new AbortController().signal)));
 },words.map(w=>{assert.ok(phrases.pilot[w],w);return phrases.pilot[w]}));
 async function say(btn,words){
   await prepare(words);
   await p.click(btn);
   await p.waitForFunction(()=>!!window.played);
   await p.evaluate(()=>window.played);
   await p.click(btn);
   // The recorder flushes the final audio packets before closing its track.
   await p.waitForFunction(()=>window.stream.getTracks().every(t=>t.readyState==="ended"),null,{timeout:2000});
 }
 for(const digit of ["seven","two"]){
   await say("#mic-test",["unable","request full length","skyhawk","five",digit,"six","yankee"]);
   await p.waitForFunction(()=>document.querySelector("#mic-test").textContent==="Test mic");
   assert.equal(await p.innerText("#mic-status"),"Heard “unable request full length skyhawk five "+digit+" six yankee”");
 }
 await say("#mic-test",["skyhawk one seven two sierra papa"]);
 await p.waitForFunction(()=>document.querySelector("#mic-status").textContent.includes("sierra papa"));
 await say("#mic-test",["twin star traffic","skyhawk one seven two sierra papa","right crosswind","runway two","remaining in the pattern","twin star"]);
 await p.waitForFunction(()=>document.querySelector("#mic-test").textContent==="Test mic");
 assert.match(await p.innerText("#mic-status"),/right crosswind runway two remaining in the pattern/);
 await p.click("#audio-open");
 await p.selectOption("#press","tap");
 await p.check("#record");
 await p.click("#choose-flight");
 await p.locator('[data-mission="sqf-pattern-first"]').first().click();
 const practice=runway=>say("#fs-ptt-btn",["butler county traffic","skyhawk one seven two sierra papa","left downwind",runway,"butler county"]);
 await practice("runway one two");
 await p.waitForSelector(".fs-review-call");
 assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),0);
 assert.match(await p.inputValue("#fs-type-in"),/runway one two/);
 await practice("runway two four");
 await p.waitForSelector(".fs-review-call, .fs-fb");
 if(await p.isVisible(".fs-review-call"))await p.click(".fs-review-call [type=submit]");
 await p.waitForSelector(".fs-fb");
 const attempt=await p.evaluate(()=>window.__rd.state.attempts[0]);
 assert.equal(attempt.score,100,JSON.stringify(attempt));
 assert.equal(await p.evaluate(()=>window.browserCalls),0);
 // A fresh tab shares the browser cache, without any session preference.
 const other=await p.context().newPage();
 other.setDefaultTimeout(timeout);
 const watchDownloads=page=>page.on("request",r=>{
   if(/(pilot|runtime|phrases-v8|head-v\d+|words-v\d+)\.bin$/.test(r.url()))assets.push(r.url());
 });
 watchDownloads(other);
 await other.goto(url);
 await other.waitForSelector(".rd-asr[data-phase=ready]");
 assert.ok(await other.isHidden("#rd-settings"));
 assert.ok(await other.isHidden("#pilot-asr"));
 assert.match(await other.innerText("#pilot-title"),/Hold to talk/);
 assert.ok(await other.isVisible("#mic-test"));
 assert.equal(assets.filter(x=>x.endsWith("/pilot.bin")).length,1);
 assert.equal(assets.filter(x=>x.endsWith("/runtime.bin")).length,1);
 assert.equal(await other.evaluate(()=>window.stream===undefined && !window.browserCalls),true);
 const heads=()=>assets.filter(x=>x.endsWith("/head-v9.bin")).length;
 assert.equal(heads(),1);
 // An older installation already has the complete acoustic model. Updating
 // the language model must not trigger another large download.
 const packs=()=>assets.filter(x=>x.endsWith("/phrases-v8.bin")).length;
 assert.equal(packs(),1);
 // WebKit stores new downloads in IndexedDB. Exercise the same faults in
 // both backing stores and verify that the failure was actually injected.
 const changeModel=(file,corrupt=false,tab=other)=>tab.evaluate(async({file,corrupt})=>{
   const {modelURL,modelStore,storedModels}=await import("./js/pilot-pack.mjs?pack=13");
   const store=await modelStore(),key=modelURL(file);
   if(!(await storedModels()).has(key))throw Error("Missing "+file);
   if(file!=="pilot.bin"&&!new URL(key).searchParams.has("rev"))throw Error("Missing revision for "+file);
   await store.forget(key);
   if((await storedModels()).has(key))throw Error("Could not evict "+file);
   if(corrupt){
     if(!await store.save(key,new Uint8Array(20)))throw Error("Could not write "+file);
     const hit=await store.read(key);
     if((hit instanceof Response?await hit.arrayBuffer():hit)?.byteLength!==20)throw Error("Failed to corrupt "+file);
   }
 },{file,corrupt});
 await changeModel("phrases-v8.bin");
 await other.reload();
 await other.waitForSelector(".rd-asr[data-phase=ready]");
 assert.equal(packs(),2);
 assert.equal(heads(),1);
 assert.equal(assets.filter(x=>x.endsWith("/pilot.bin")).length,1);
 assert.equal(assets.filter(x=>x.endsWith("/runtime.bin")).length,1);
 // An older installation needs the P9 classifier as well.
 await other.evaluate(async()=>{
   const c=await caches.open("sqs-pilot-p1");
   await c.put("./asr/p1/head-v5.bin",new Response(new Uint8Array(20)));
   await c.put("./asr/p1/head-v6.bin",new Response(new Uint8Array(20)));
   await c.put("./asr/p1/head-v7.bin",new Response(new Uint8Array(20)));
 });
 await changeModel("head-v9.bin");
 await other.reload();
 await other.waitForSelector(".rd-asr[data-phase=ready]");
 assert.equal(heads(),2);
 assert.ok(!assets.some(x=>x.endsWith("/radio.json")||/head-v[234567]\.bin$/.test(x)));
 const words=()=>assets.filter(x=>x.endsWith("/words-v10.bin")).length;
 assert.equal(words(),1);
 // With P9 cached, only download the extra words. Reject a corrupt
 // update before accepting any mic input and retain the complete P9.
 await changeModel("words-v10.bin");
 await other.reload();
 await other.waitForSelector(".rd-asr[data-phase=ready]");
 assert.equal(words(),2);
 await changeModel("words-v10.bin",true);
 await other.reload();
 await other.waitForSelector(".rd-asr[data-phase=error]");
 await other.click("#pilot-asr");
 await other.waitForSelector(".rd-asr[data-phase=ready]");
 assert.equal(words(),3);
 assert.equal(heads(),2);
 assert.equal(assets.filter(x=>x.endsWith("/pilot.bin")).length,1);
 assert.equal(assets.filter(x=>x.endsWith("/runtime.bin")).length,1);
 // Reject an invalid cached classifier, then recover with a fresh download.
 await changeModel("head-v9.bin",true);
 await other.reload();
 await other.waitForSelector(".rd-asr[data-phase=error]");
 assert.match(await other.innerText("#pilot-asr"),/Retry/);
 assert.ok(await other.isHidden("#rd-settings"));
 await other.click("#pilot-asr");
 await other.waitForSelector(".rd-asr[data-phase=ready]");
 assert.equal(heads(),3);
 assert.equal(assets.filter(x=>x.endsWith("/pilot.bin")).length,1);
 assert.equal(assets.filter(x=>x.endsWith("/runtime.bin")).length,1);
 await other.close();
 // Fresh profile, direct flight link, interrupted download and recovery.
 const fresh=await b.newPage({viewport:{width:320,height:568}});
 fresh.setDefaultTimeout(timeout);
 fresh.on("pageerror",e=>errors.push(e.message));
 watchDownloads(fresh);
 await fresh.addInitScript(()=>{
   localStorage.setItem("sqs.access","1");
   localStorage.setItem("sqs.radio.v1",JSON.stringify({natural:false,light:true}));
   window.micCalls=0;
   // Keep the patched MediaDevices object alive across WebKit garbage collection.
   window.testDevices=navigator.mediaDevices;
   window.testDevices.getUserMedia=async()=>{window.micCalls++;throw Error("unexpected mic")};
   window.SpeechRecognition=window.webkitSpeechRecognition=class{start(){window.micCalls++}};
 });
 await fresh.goto(url+"?flight=sqf-pattern-first");
 await fresh.waitForSelector("#fs-download:enabled");
 assert.ok(await fresh.isDisabled("#fs-ptt-btn"));
 await fresh.keyboard.press("Space");
 await fresh.click('[data-inmode="type"]');
 await fresh.fill("#fs-type-in","my draft");
 assert.equal(assets.filter(x=>x.endsWith("/pilot.bin")).length,1);
 await fresh.route("**/pilot.bin",r=>r.abort(),{times:1});
 await fresh.click("#fs-download");
 await fresh.waitForSelector("#fs-download:enabled");
 assert.match(await fresh.innerText("#fs-download"),/Retry/);
 assert.equal(await fresh.inputValue("#fs-type-in"),"my draft");
 await fresh.click('[data-inmode="type"]');
 assert.equal(await fresh.locator("#fs-type-in").count(),0);
 await fresh.click("#fs-download");
 await fresh.waitForSelector("#fs-ptt-btn:enabled");
 assert.ok(await fresh.isHidden("#fs-download"));
 assert.equal(await fresh.evaluate(()=>window.micCalls),0);
 assert.equal(await fresh.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await changeModel("pilot.bin",false,fresh);
 const seen=assets.length;
 await fresh.goto(url);
 await fresh.waitForSelector(".rd-asr[data-phase=needed]");
 assert.equal(assets.length,seen,"No automatic redownload after cache eviction");
 assert.deepEqual(posts,[]);
 assert.deepEqual(errors,[]);
 console.log("Voice setup, local recognition, wrong runway review, scoring, cache reuse, eviction and retry passed");
} finally {await b.close()}
