import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";
import {createRequire} from "module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
try {
 const p=await b.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(6000);
 const errors=[];
 p.on("pageerror",e=>errors.push(e));
 await replayTranscripts(p);
 // Exercise the mocked device voice without waiting for real recordings.
 await p.route("**/radio/audio/**/*.mp3",r=>r.abort());
 await p.addInitScript(()=>{
   localStorage.setItem("sqs.access","1");
   localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",inputMode:innerWidth===320?"builder":"type",tap:true,light:true,runways:{field:21,tower:35}}));
   speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
 });
 for(const [width,height] of [[390,844],[320,568],[844,390],[768,1024],[1366,768]]){
   await p.setViewportSize({width,height});
   await p.goto("http://127.0.0.1:8765/radio/?flight=sqf-dep");
   if(await p.isVisible("#fs-listen-next:text('Play call')"))await p.click("#fs-listen-next");
   await p.click("#fs-listen-next");
   // Legacy saved input modes must never override the initial microphone.
   await p.waitForSelector("#fs-ptt-btn:enabled");
   assert.equal(await p.locator("#fs-type-in,[data-inmode=builder],.fs-builder").count(),0);
   assert.match(await p.innerText("#fs-ptt-btn"),/hold to talk/i);
   await p.evaluate(()=>window.heard="butler county traffic skyhawk one seven two sierra pop taxiing from the FBO ramp to Runway 24 via Alpha butler county");
   await p.locator("#fs-ptt-btn").click({delay:100});
   await p.click(".fs-interpret summary");
   await p.waitForTimeout(250);
   const save=async key=>p.screenshot({path:"/tmp/"+key+width+".png"});
   await save("review");
   const visible=async sel=>assert.ok(await p.locator(sel).evaluate(el=>{
     const box=el.getBoundingClientRect(), flow=document.querySelector(".fs-flow").getBoundingClientRect();
     const actions=document.querySelector(".fs-action-bar").getBoundingClientRect();
     return box.bottom<=flow.bottom+1 && box.top>=flow.top-1 && flow.bottom<=actions.top+1 && actions.bottom<=innerHeight+1 && box.right<=innerWidth;
   }),width+" "+sel);
   await visible(".fs-interpret p");
   await p.click("#fs-continue-btn");
   await p.click(".fs-taxi-btn");
   await p.click("#fs-skip-anim");
   await p.click("[data-inmode=type]");
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")).inputMode),undefined);
   const call="Butler County traffic, Skyhawk One Seven Two Sierra Papa, departing Runway 24, southbound departure, Butler County";
   const wrong=call.replace("Runway 24","Runway 6");
   await p.fill("#fs-type-in",wrong);
   await p.click("#fs-type-form button");
   assert.match(await p.innerText(".fs-fb"),/✗ Runway 24/);
   await p.click(".fs-retry-hint");
   await p.click(".fs-retry-hint");
   assert.match(await p.innerText("#fs-call-help"),/runway two four/i);
   assert.equal(await p.inputValue("#fs-type-in"),wrong);
   await p.fill("#fs-type-in",call);
   await p.waitForTimeout(250);
   await save("typed");
   await p.locator("#fs-type-in").scrollIntoViewIfNeeded();
   await visible("#fs-type-in");
   await p.click("#fs-type-form button");
   await p.waitForSelector("#fs-continue-btn");
   // Explicitly choosing Type in one flight must not affect the next one.
   await p.click("#fs-exit");
   await p.click("[data-mission=sqf-pattern-first]");
   await p.waitForSelector("#fs-ptt-btn:enabled");
   assert.equal(await p.getAttribute("[data-inmode=type]","aria-pressed"),"false");
   assert.equal(await p.locator("#fs-type-in").count(),0);
   console.log(width,"voice default, expanded feedback and typed retry passed");
 }
 // Without browser microphone support, keep the typed form always usable.
 await p.unrouteAll();
 await p.addInitScript(()=>Object.defineProperty(navigator,"mediaDevices",{value:undefined}));
 await p.goto("http://127.0.0.1:8765/radio/?flight=sqf-pattern-first");
 await p.waitForSelector("#fs-type-in");
 assert.equal(await p.locator("#fs-ptt-btn,[data-inmode]").count(),0);
 await p.fill("#fs-type-in",await p.evaluate(()=>window.__rd.step.hint));
 await p.click("#fs-type-form button");
 await p.waitForSelector("#fs-continue-btn");
 assert.deepEqual(errors,[]);
}finally{await b.close()}
