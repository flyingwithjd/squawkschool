// Replay the instructor's transcripts through the mic handoff, grading
// and feedback card. The ASR model itself is tested by clarification-audio.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const base=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({executablePath:process.env.CHROME_PATH ||
  (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]});
try{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  p.on("pageerror",e=>errors.push(e));
  p.setDefaultTimeout(13000);
  await replayTranscripts(p);
  await p.addInitScript(()=>{
    const scene=location.hash==="#scene";
    const tail=location.search.includes("combined")?"N4849E":"N198TX";
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({mode:"practice",tail,light:!scene,radioVolume:0,trafficVolume:0}));
  });
  async function open(id,skip=0,scene=false){
    await p.goto(base+"?flight=radio-"+id+(scene?"#scene":""));
    await p.waitForSelector("#fs-app");
    for(let n=0;n<skip;n++)await p.click("#fs-next-call");
    if(await p.locator("#fs-listen-next").filter({hasText:"Play call"}).count())await p.click("#fs-listen-next");
    await p.waitForSelector("#fs-ptt-btn:enabled");
  }
  async function say(text){
    await p.evaluate(t=>window.heard=t,text);
    await p.locator("#fs-ptt-btn").click({delay:100});
    await p.waitForSelector(".fs-fb");
    const feedback=await p.innerText(".fs-fb");
    assert.match(feedback,/Excellent · 100%/,feedback);
    assert.ok(await p.evaluate(()=>window.__rd.state.attempts.at(-1).checks.every(c=>c.ok)));
    return feedback;
  }
  await open("combined");
  await say("liberty tower skyhawk four eight four niner echo clear of runway three two at foxtrot we will taxi to the f b o via bravo stay with you four eight four niner echo");
  await open("new-service",2);
  await say("squawk five one four two for one nine eight tango xray");
  await open("direct-midfield");
  assert.equal(await p.evaluate(()=>window.__rd.airport.activeRunway),"12");
  const direct=await say("butler county traffic skyhawk eight tango xray making a direct midfield entry for the downwind for runway one two butler county");
  assert.match(direct,/full callsign/i);
  await open("teardrop-45");
  await say("butler county traffic skyhawk eight tango xray over midfield at fifteen hundred teardrop to the forty five into the pattern runway two four butler county");
  await open("departure-check",1,true);
  const altitude=p.locator(".fs-altitude");
  await p.waitForFunction(()=>document.querySelector(".fs-altitude")?.textContent.includes("1,200"));
  for(const [width,height] of [[390,844],[844,390],[1024,768],[1440,900]]){
    await p.setViewportSize({width,height});
    await p.waitForFunction(()=>!document.querySelector(".fs-altitude")?.hidden);
    assert.match((await altitude.textContent()).replace(/\s+/g," ").trim(),/Climbing 1,200 FT MSL/i);
    const bounds=await altitude.boundingBox();
    assert.ok(bounds?.x>=0 && bounds.y>=0 && bounds.x+bounds.width<=width && bounds.y+bounds.height<=height);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await open("combined",0,true);
  assert.equal(await altitude.isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log("Instructor readbacks, CTAF entry reports, airborne and ground views passed.");
}finally{await browser.close()}
