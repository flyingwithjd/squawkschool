// Run against localhost:8765. Exercise the real 3D scene and radio console
// with a controllable monotonic clock, including missed animation frames.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {situations} from "../radio/data/situations.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/";
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try {
  const p=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  p.on("pageerror",e=>{errors.push(e);console.error(e)});
  p.setDefaultTimeout(9000);
  await p.route("**/radio/audio/*.mp3",r=>r.abort());
  await p.addInitScript(history=>{
    localStorage.setItem("sqs.access","1");
    const test=location.hash.slice(1);
    const resume=test==="random"?null:{
      id:test==="ground"?"sqr-holdshort-hs1":"sqr-arrival",
      stepId:test==="ground"?"taxi-to-hs28r":"fly-extend",stepIdx:5,
      nodeId:test==="ground"?"ramp":"dw_mid",activeFreq:test==="ground"?"121.7":"118.1",
      intents:[],attempts:[],radioLog:[],tips:[],incursions:0,kb:{}
    };
    localStorage.setItem("sqs.radio.v1",JSON.stringify({
      tail:"N575Y",mode:test==="ground"?"learn":"practice",inputMode:"type",level:"hard",
      situationHistory:history,resume
    }));
    const real=performance.now.bind(performance);
    window.offset=0;
    performance.now=()=>real()+window.offset;
    const raf=requestAnimationFrame;
    window.requestAnimationFrame=fn=>raf(t=>fn(t+window.offset));
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>[],addEventListener(){},cancel(){},
      speak(u){
        u.onstart?.();
        if(test==="random" || window.finishAudio || !u.text.trim())setTimeout(()=>u.onend?.(),20);
        else window.playing=u;
      }
    }});
  },situations.filter(m=>m.id!=="radio-searching").map(m=>m.id));
  const jump=ms=>p.evaluate(ms=>new Promise(done=>{
    window.offset+=ms;
    requestAnimationFrame(()=>requestAnimationFrame(()=>done()));
  }),ms);
  const open=async name=>{
    await p.goto(home+"?test="+name+"#"+name);
    await p.click(name==="random"?"#random-situation":"#launch");
    await p.waitForSelector("#fs-canvas canvas");
  };
  const choose=async ()=>{
    const label=await p.evaluate(()=>window.__rd.step.choices.find(c=>c.correct).label);
    await p.locator(".fs-taxi-btn").filter({hasText:label}).first().click();
    await p.waitForSelector("#fs-skip-anim");
  };
  const step=()=>p.evaluate(()=>window.__rd.step.id);

  // A long rollout used to freeze the student for another 20 seconds.
  await open("random");
  assert.equal(await p.evaluate(()=>window.__rd.meta.id),"radio-searching");
  for(let i=0;i<2;i++) {
    await p.waitForSelector("#fs-type-in");
    const {id,hint}=await p.evaluate(()=>window.__rd.step);
    await p.fill("#fs-type-in",hint);
    await p.click("#fs-type-form button");
    await p.click("#fs-continue-btn");
    await p.waitForFunction(prev=>window.__rd.step.id!==prev,id);
  }
  await choose();
  await jump(6100);
  await p.waitForFunction(()=>/Flying · [1-4]s/i.test(document.querySelector("#fs-movement")?.textContent));
  const progress=await p.evaluate(()=>window.__rd.scene.getState().animProgress);
  assert.ok(progress>.58 && progress<1,progress);
  // Intentional suspension is different from a slow or offscreen renderer.
  await p.evaluate(()=>window.__rd.scene.setPaused(true));
  await jump(60000);
  await p.waitForTimeout(260);
  assert.ok(await p.isVisible("#fs-skip-anim"));
  await p.evaluate(()=>window.__rd.scene.setPaused(false));
  await jump(4200);
  await p.waitForSelector("#fs-type-in");
  assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"extend_28r");
  assert.equal(await p.locator("#fs-skip-anim").count(),0);

  // A visible console must still progress when the canvas stops drawing.
  await p.setViewportSize({width:1366,height:800});
  await open("air");
  assert.equal(await step(),"fly-extend");
  await choose();
  await p.evaluate(()=>{document.getElementById("fs-canvas").style.display="none"});
  await p.waitForFunction(()=>!window.__rd.scene.isAnimating(),null,{polling:100});
  await jump(10400);
  await p.waitForFunction(()=>window.playing);
  assert.ok(await p.isVisible("#fs-skip-audio"));
  assert.equal(await p.locator("#fs-skip-anim").count(),0);
  assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"dw_ext");
  assert.ok(await p.evaluate(()=>{
    const {airport,scene}=window.__rd;
    const t=scene.getTrafficPositions().find(t=>t.id==="ch412");
    return t.x===airport.nodes.clear_c_s.x && t.z===airport.nodes.clear_c_s.z;
  }));
  await p.click("#fs-skip-audio");
  await p.waitForSelector("#fs-type-in");
  assert.equal(await step(),"readback-land");

  // A ground hold must still wait for traffic. Skip and normal audio
  // completion should advance exactly once, even after the old deadline.
  await open("ground");
  await choose();
  await jump(11000);
  await p.waitForFunction(()=>/Holding/i.test(document.querySelector("#fs-movement")?.textContent));
  assert.equal(await step(),"taxi-to-hs28r");
  assert.equal(await p.locator("#fs-skip-audio").count(),0);
  await p.click("#fs-skip-anim");
  await p.waitForFunction(()=>window.playing);
  await p.evaluate(()=>{window.finishAudio=true;window.playing.onend()});
  await p.waitForSelector("#fs-type-in");
  await jump(30000);
  assert.equal(await step(),"readback-cross28r");
  assert.deepEqual(errors,[]);
  console.log("Practice downwind, missed frames, offscreen completion, audio handoff, ground hold and skips passed.");
} finally { await browser.close() }
