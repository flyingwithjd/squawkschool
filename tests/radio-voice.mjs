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
   const tower=location.search.includes("radio-continue");
   const busy=location.search.includes("sqf-busy-saturday");
   const spacing=location.search.includes("radio-spacing");
   const occupied=location.search.includes("radio-occupied");
   const departure=location.search.includes("radio-depart");
   const params=new URLSearchParams(location.search);
   const runway=Number(params.get("legacy"));
   const final=params.has("final");
   const practice=location.search.includes("radio-touch")||tower||occupied||spacing||runway===2||runway===23||departure;
   // The school now has fixed runways. Old checkpoints still open at Squawk
   // Field with their original heading and provide the clipped-name fixtures.
   const resume=runway?{
     id:"sqf-pattern-first",runways:{field:runway},
     stepId:final?"pf-final":"pf-downwind",stepIdx:final?4:0,
     nodeId:final?"final_30":"dw_30",activeFreq:"122.8",
     intents:[],attempts:[],radioLog:[],tips:[],incursions:0,kb:{},tngCount:0,abbrevAllowed:false
   }:null;
   localStorage.setItem("sqs.radio.v1",JSON.stringify({mode:busy?"practice":"learn",tail:params.has("clipped")?"N172SP":practice?"N576Y":"N831FW",resume,inputMode:"ptt",light:true}));
   if(busy) speechSynthesis.speak=u=>{u.onstart?.();if(u.text.trim()) window.lastVoice=u};
   if(practice) speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
 });
 async function resumePattern(runway,final=false){
   await p.goto("http://127.0.0.1:8765/radio/?legacy="+runway+(final?"&final":""));
   await p.click("#launch");
   await p.waitForSelector("#fs-ptt-btn");
   assert.deepEqual(await p.evaluate(()=>[window.__rd.airport.id,window.__rd.airport.activeRunway,window.__rd.step.id]),["KSQF",String(runway),final?"pf-final":"pf-downwind"]);
 }
 await resumePattern(30);
 // A request to repeat before any broadcast should leave the mic usable.
 await p.evaluate(()=>window.heard="say again");
 await p.locator("#fs-ptt-btn").click({delay:100});
 await p.waitForSelector("#fs-ptt-btn:enabled");
 assert.match(await p.innerText("#fs-ptt-btn"),/Hold to Talk/);
 async function say(t,others=[]) {
   await p.evaluate(([t,others])=>{window.heard=t;window.others=others},[t,others]);
   await p.locator("#fs-ptt-btn").click({delay:100});
   await p.waitForSelector(".fs-fb");
 }
 await say("quack field traffic skyhawk eight three one foxtrot whiskey right downwind three zero quackfield");
 assert.match(await p.innerText(".fs-fb"),/Excellent/);
 await p.click("#fs-continue-btn");
 await p.click(".fs-action-bar #fs-skip-anim");
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")));
 assert.ok(saved.resume.attempts.length);
 assert.ok(saved.resume.attempts.every(a=>!("text" in a || "original" in a || "clip" in a)));
 assert.ok(saved.resume.radioLog.every(entry=>entry.kind!=="pilot"));
 assert.ok(!("inputMode" in saved || "tap" in saved || "record" in saved));
 await say("scott field traffic skyhawk 1 foxtrot whiskey turning right base 30 rockfield");
 assert.match(await p.innerText(".fs-fb"),/Excellent/);
 await p.click(".fs-interpret summary");
 assert.match(await p.innerText(".fs-fb"),/Squawk Field traffic.*Squawk Field/);
 await p.click("#fs-retry-btn");
 await say("scott field traffic skyhawk 1 foxtrot whiskey turning left base 30 rockfield");
 assert.equal(await p.locator("#fs-continue-btn").count(),0);
 await p.click("#fs-exit");
 await p.click("#find-situation");
 await p.click("[data-library='4']");
 const departure=p.locator('#single-list details:has([data-call="sqf-dep/ctaf-depart"])');
 await departure.locator("summary").click();
 await departure.locator('[data-call="sqf-dep/ctaf-depart"]').click();
 assert.ok(await p.evaluate(()=>{
   const {airport,scene,step}=window.__rd;
   const ahead=scene.getTrafficPositions().find(t=>t.id==="eul-c172");
   return ahead.x===airport.nodes.dep_axis.x && ahead.z===airport.nodes.dep_axis.z &&
     step.trafficMoves.some(m=>m.id==="eul-c172");
 }),"Single calls restore the other pilot beyond the departure runway");
 assert.ok(await p.isVisible("#hear-example"));
 assert.match(await p.innerText(".fs-hint"),/Runway two four/i);
 await say("Butler County traffic Skyhawk 1 foxtrot whiskey taking Runway 24 for departure to the south Butler County");
 assert.match(await p.innerText(".fs-fb"),/Excellent/);
 await p.goto("http://127.0.0.1:8765/radio/?flight=sqf-inbound");
 await say("Twin Star traffic Skyhawk 831 Fox Trot whiskey 10 miles north east at 4500 inbound for right downwind Runway 30 squat traffic");
 assert.match(await p.innerText(".fs-fb"),/✓ Position/);
 await p.click("#fs-edit-heard");
 const transcript=await p.inputValue("#fs-type-in");
 await p.fill("#fs-type-in",transcript.replace("squat traffic","Twin Star"));
 await p.click("#fs-type-form button");
 assert.match(await p.innerText(".fs-fb"),/Excellent/);
 assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),1);
 await p.click("#fs-continue-btn");
 await p.click("#fs-reset");
 await p.click("#cancel-reset");
 assert.equal(await p.evaluate(()=>window.__rd.state.stepIdx),1);
 await p.click("#fs-reset");
 await p.click("#confirm-reset");
 assert.deepEqual(await p.evaluate(()=>[window.__rd.state.stepIdx,window.__rd.state.attempts.length]),[0,0]);
 await p.goto("http://127.0.0.1:8765/radio/?flight=sqf-pattern-first&clipped");
 const clipped="Butler County traffic Skyhawk 172 Sierra Pop left downwind runway 24 Butler County";
 await say(clipped);
 assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/);
 assert.equal(await p.innerText(".fs-heard p"),clipped);
 await p.click(".fs-interpret summary");
 assert.equal(await p.innerText(".fs-interpret p"),clipped.replace("Sierra Pop","Sierra Papa"));
 await resumePattern(23);
 const rawLeg="Squawk Field traffic Skyhawk 576 Yankee right down one for runway 23 Squawk Field";
 const interpretedLeg=rawLeg.replace("down one","downwind");
 await say(rawLeg);
 assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/);
 assert.equal(await p.innerText(".fs-heard p"),rawLeg);
 await p.click(".fs-interpret summary");
 assert.equal(await p.innerText(".fs-interpret p"),interpretedLeg);
 await p.click("#fs-retry-btn");
 await say(rawLeg.replace("down one","town won"),[rawLeg,rawLeg,rawLeg,interpretedLeg]);
 assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/);
 await p.click("#fs-retry-btn");
 await say(rawLeg.replace("23","32"),[interpretedLeg]);
 assert.equal(await p.locator("#fs-continue-btn").count(),0);
 await p.click("#fs-edit-heard");
 assert.equal(await p.inputValue("#fs-type-in"),interpretedLeg.replace("23","32"));
 await resumePattern(2);
 const fieldName="squac field traffic Skyhawk 576 Yankee right down when Runway 2 at 1,000 ft squawkfield";
 await say(fieldName);
 assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/);
 assert.equal(await p.innerText(".fs-heard p"),fieldName);
 assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.at(-1).checks.map(c=>c.ok)),Array(5).fill(true));
 await p.click(".fs-interpret summary");
 assert.match(await p.innerText(".fs-interpret p"),/^Squawk Field traffic .*right downwind Runway 2 at 1,000 ft Squawk Field$/);
 // Fly the touch-and-go branch, where the reported crosswind call occurs.
 for(const text of ["right base runway two","final runway two touch and go","right cross runway two remaining the pattern"]){
   await p.click("#fs-continue-btn");
   await p.click(".fs-action-bar #fs-skip-anim");
   await say("squawk field traffic skyhawk five seven six yankee "+text+" squawk field");
   assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/,text);
 }
 assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.at(-1).checks.map(c=>c.ok)),Array(6).fill(true));
 await p.click(".fs-interpret summary");
 assert.match(await p.innerText(".fs-interpret p"),/right crosswind runway two remaining in the pattern/i);
 await resumePattern(2,true);
 for(const opening of ["squawkfield","Scofield"]){
   const raw=opening+" traffic Skyhawk 576 Yankee final Runway to full stop squawkfield";
   await say(raw);
   assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/);
   assert.equal(await p.innerText(".fs-heard p"),raw);
   await p.click(".fs-interpret summary");
   assert.match(await p.innerText(".fs-interpret"),/Squawk Field traffic.*Runway 2 full stop Squawk Field/);
   assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.at(-1).checks.map(c=>c.ok)),Array(6).fill(true));
   if(opening==="squawkfield")await p.click("#fs-retry-btn");
 }
 async function openCall(id){
   await p.goto("http://127.0.0.1:8765/radio/?flight="+id);
   await p.waitForSelector("#fs-dock");
   const play=p.locator("#fs-listen-next").filter({hasText:"Play call"});
   if(await play.isVisible())await play.click();
 }
 await openCall("radio-depart&lab=11");
 await p.waitForSelector("#fs-ptt-btn");
 const departing="squawkfield traffic Skyhawk 76 Yankee taking Runway 114 departure to the southeast Scofield";
 await say(departing);
 assert.equal(await p.innerText(".fs-heard p"),departing);
 assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/);
 assert.match(await p.innerText(".fs-fb"),/full callsign/i);
 const departChecks=await p.evaluate(()=>window.__rd.state.attempts.at(-1).checks);
 assert.ok(departChecks.every(c=>c.ok));
 assert.ok(departChecks.some(c=>/southeast/i.test(c.label)));
 await p.click(".fs-interpret summary");
 assert.match(await p.innerText(".fs-interpret p"),/taking Runway 11 for departure/);
 await p.click("#fs-retry-btn");
 await say(departing.replace("114","124"),[departing.replace("114","11 for")]);
 assert.equal(await p.locator("#fs-continue-btn").count(),0);
 await openCall("radio-spacing&lab=34");
 await p.waitForSelector("#fs-ptt-btn");
 await say("squawkfield traffic Skyhawk 76 Yankee extending right down when Runway 34 to follow squawk field");
 assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/);
 assert.deepEqual(await p.evaluate(()=>window.__rd.state.attempts.at(-1).checks.map(c=>c.ok)),Array(6).fill(true));
 await openCall("radio-occupied&lab=11");
 await p.waitForSelector("#fs-ptt-btn");
 await say("going around Skyhawk 576 Yankee");
 // Omitting the airport still costs points, even with the full callsign.
 assert.match(await p.innerText(".fs-fb"),/Good call · 92%/);
 assert.match(await p.innerText(".fs-fb"),/Nearby airports/);
 await p.click("#fs-continue-btn");
 await p.click("#fs-skip-anim");
 assert.equal(await p.locator(".rd-stat b").first().innerText(),"92%");
 await p.click("#restart-top");
 await p.waitForSelector("#fs-ptt-btn");
 await say("Squawk Field traffic Skyhawk 576 Yankee going around runway 11 Squawk Field");
 assert.match(await p.innerText(".fs-fb"),/Excellent · 100%/);
 assert.doesNotMatch(await p.innerText(".fs-fb"),/each digit/);
 assert.equal(await p.evaluate(()=>window.__rd.state.attempts.at(-1).score),100);
 await p.click("#fs-continue-btn");
 await p.click("#fs-skip-anim");
 assert.equal(await p.locator(".rd-stat b").first().innerText(),"100%");
 await openCall("radio-continue");
 await p.waitForSelector("#fs-ptt-btn");
 await say("continuing Runway 22 right Skyhawk 576 Yankee");
 await p.click(".fs-action-bar #fs-skip-anim");
 await p.waitForFunction(()=>window.__rd.step.id==="continue-2");
 await say("clear DeLand Runway 22 right Skyhawk 576 Yankee");
 assert.match(await p.innerText(".fs-fb"),/Excellent/);
 await p.click(".fs-interpret summary");
 assert.match(await p.innerText(".fs-fb"),/cleared to land/i);
 await openCall("radio-continue");
 await p.waitForSelector("#fs-ptt-btn");
 await say("continue Runway two to write Skyhawk 576 Yankee");
 await p.click(".fs-action-bar #fs-skip-anim");
 await p.waitForFunction(()=>window.__rd.step.id==="continue-2");
 assert.equal(await p.evaluate(()=>window.__rd.state.attempts[0].score),100);
 // Looking at a breakdown pauses automatic progression. On the next
 // clean readback the full circuit plays, even though it ends where it began.
 await openCall("radio-touch");
 await p.waitForSelector("#fs-ptt-btn:enabled");
 await say(await p.evaluate(()=>window.__rd.step.hint));
 await p.click(".fs-checklist summary");
 await p.waitForTimeout(2300);
 assert.ok(await p.isVisible("#fs-continue-btn"));
 await p.click("#fs-continue-btn");
 await p.waitForFunction(()=>window.__rd.step.id==="touch-1");
 await p.waitForSelector("#fs-ptt-btn:enabled");
 const {hint,replyPath}=await p.evaluate(()=>window.__rd.step);
 await say(hint);
 await p.waitForSelector(".fs-action-bar #fs-skip-anim");
 assert.deepEqual(await p.evaluate(()=>window.__rd.state.movePath),replyPath);
 await p.click("#fs-skip-anim");
 await p.waitForSelector(".rd-debrief");
 await openCall("sqf-busy-saturday");
 await p.waitForFunction(()=>window.lastVoice);
 assert.equal(await p.locator("#fs-listen-next,#fs-ptt-btn").count(),0);
 // The first playback is cancelled on Replay. Only the replacement can open the mic.
 await p.evaluate(()=>window.firstVoice=window.lastVoice);
 await p.click("#fs-listen-replay");
 await p.waitForFunction(()=>window.lastVoice!==window.firstVoice);
 assert.equal(await p.evaluate(()=>window.__rd.step.id),"listen-busy-1");
 await p.evaluate(()=>window.lastVoice.onend());
 await p.waitForFunction(()=>window.__rd.step.id==="ctaf-sequence");
 await p.waitForSelector("#fs-ptt-btn");
 assert.ok(await p.isVisible("#fs-sayagain"));
 assert.deepEqual(errors,[]);
 console.log("Voice paths passed");
} finally {await b.close()}
