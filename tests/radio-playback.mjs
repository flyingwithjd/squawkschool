import {createRequire} from "module";
import assert from "node:assert/strict";
import {buildCallsign} from "../radio/js/callsign.js";
import {spokenPilotCall} from "../radio/js/phraseology.js";
const cs=buildCallsign("N576Y");
assert.equal(spokenPilotCall("Skyhawk 576Y, Runway 28R, Tower 118.1",cs),"Skyhawk Five Seven Six Yankee, Runway two eight right, Tower one one eight point one");
assert.equal(spokenPilotCall("N576Y, heading 090, 4500",cs),"November Five Seven Six Yankee, heading Zero Niner Zero, four thousand five hundred");
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
try{
 const p=await b.newPage({viewport:{width:320,height:650}});
 p.setDefaultTimeout(6500);
 const errors=[];
 p.on("pageerror",e=>errors.push(e));
 // Exercise the mocked device voice without waiting for real recordings.
 await p.route("**/radio/audio/*.mp3",r=>r.abort());
 await p.addInitScript(()=>{
   localStorage.setItem("sqs.access","1");
   localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N576Y",light:true,pilotVoice:"am_onyx"}));
   window.said=[];
   speechSynthesis.speak=u=>{
     u.onstart?.();
     if(!u.text.trim())return u.onend?.();
     window.said.push(u.text);
     if(window.hold)window.current=u;
     else setTimeout(()=>u.onend?.(),15);
   };
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
     if(this.buffer?.duration>1 && !this.loop)window.naturalStarted=true;
     return start.apply(this,args);
   };
 });
 const open=async id=>{
   await p.goto("http://127.0.0.1:8765/radio/?flight="+id);
   await p.waitForSelector("#fs-dock");
   const play=p.locator("#fs-listen-next").filter({hasText:"Play call"});
   if(await play.isVisible())await play.click();
   if(id!=="sqr-cold-dep")await p.click("[data-inmode=type]",{timeout:15000});
 };
 const send=async text=>{
   await p.fill("#fs-type-in",text);
   await p.click("#fs-type-form button");
 };
 const log=()=>p.evaluate(()=>window.said);
 const end=()=>p.evaluate(()=>window.current.onend());
 await open("sqf-pattern-first");
 await send("Wrong");
 assert.equal((await log()).length,0);
 await p.evaluate(()=>window.hold=true);
 const line="Butler County traffic Skyhawk 576Y left downwind runway 24 Butler County";
 await send(line);
 await p.click("#fs-continue-btn");
 assert.deepEqual(await log(),["Butler County traffic Skyhawk Five Seven Six Yankee left downwind Runway two four Butler County"]);
 assert.equal(await p.evaluate(()=>window.__rd.state.stepIdx),0);
 await end();
 await p.waitForSelector(".fs-taxi-btn");
 await open("radio-searching");
 await p.waitForSelector("#fs-type-in");
 await p.evaluate(()=>window.hold=true);
 await send("Traffic in sight, Skyhawk 576Y");
 await p.click("#fs-continue-btn");
 await p.waitForTimeout(360);
 assert.equal((await log()).length,2);
 assert.match((await log())[1],/^traffic in sight, Skyhawk Five Seven Six Yankee/i);
 await end();
 await p.waitForFunction(()=>window.said.length===3);
 assert.match((await log())[2],/number two,? follow the (?:Cherokee|Bonanza)/i);
 await end();
 await p.waitForFunction(()=>window.__rd.state.stepIdx===2);
 assert.match(await p.evaluate(()=>window.__rd.step.hint),/number two/i);
 assert.equal((await log()).length,3);
 await open("radio-sighted");
 await p.waitForSelector("#fs-type-in");
 await p.evaluate(()=>window.hold=true);
 await send("Negative contact, Skyhawk 576Y");
 await p.click("#fs-retry-btn");
 await p.waitForTimeout(390);
 assert.equal((await log()).length,2);
 await p.evaluate(()=>window.hold=false);
 await send("Negative contact, Skyhawk 576Y");
 await p.waitForFunction(()=>window.__rd.state.stepIdx===2);
 assert.match((await log()).at(-1),/extend downwind/i);
 await p.unroute("**/radio/audio/*.mp3");
 const requested=[];
 p.on("request",r=>{if(r.url().endsWith(".mp3"))requested.push(r.url().split("/").at(-1))});
 await open("sqf-pattern-first");
 await send(line);
 await p.waitForFunction(()=>window.naturalStarted);
 assert.deepEqual(await log(),[]);
 const {voiceParts}=await import("../radio/js/voice-pack.js");
 for(const id of voiceParts(spokenPilotCall(line,cs),"pilot","am_onyx"))assert.ok(requested.includes(id+".mp3"));
 await p.click("#fs-retry-btn");
 await p.locator("#fs-mute-btn").evaluate(btn=>btn.click());
 await p.evaluate(()=>window.naturalStarted=false);
 await send(line);
 await p.click("#fs-continue-btn");
 await p.waitForSelector(".fs-taxi-btn");
 assert.equal(await p.evaluate(()=>window.naturalStarted),false);
 // Exercise recorded pilot audio after the incoming controller finishes.
 await open("radio-searching");
 await p.waitForSelector("#fs-type-in",{timeout:15000});
 requested.length=0;
 const beforeReply=await log();
 await p.evaluate(()=>window.naturalStarted=false);
 await send("Traffic in sight, Skyhawk 576Y");
 await p.waitForFunction(()=>window.naturalStarted);
 for(const id of voiceParts("Traffic in sight, Skyhawk Five Seven Six Yankee","pilot","am_onyx")){
   assert.ok(requested.includes(id+".mp3"));
 }
 assert.deepEqual(await log(),beforeReply);
 await p.route("**/radio/audio/*.mp3",r=>r.abort());
 await open("sqr-cold-dep");
 await p.click("#fs-listen-next");
 await p.waitForFunction(()=>window.__rd.step.id==="call-ground");
 assert.equal(await p.evaluate(()=>window.__rd.state.activeFreq),"127.4");
 assert.equal(await p.locator("#fs-type-in").count(),0);
 await p.click('[data-fkey="tower"]');
 assert.equal(await p.locator("#fs-type-in").count(),0);
 await p.click('[data-fkey="ground"]');
 await p.click("[data-inmode=type]");
 await p.waitForSelector("#fs-type-in");
 assert.ok(await p.locator(".fs-freq").evaluateAll(all=>all.length===5 && all.every(btn=>{
   const r=btn.getBoundingClientRect();
   return r.left>=0 && r.right<=innerWidth && btn.scrollWidth<=btn.clientWidth+1;
 })));
 assert.deepEqual(errors,[]);
 console.log("Pilot playback, channel controls, natural audio and both visual reports passed");
}finally{await b.close()}
