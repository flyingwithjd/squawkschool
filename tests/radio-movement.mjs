// Run against localhost:8765. Exercise the real 3D scene and radio console
// with a controllable monotonic clock, including missed animation frames.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";
import {randomSituations as situations} from "../radio/data/situations.js";
import {linkedPractice} from "../radio/data/school.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try {
  const p=await browser.newPage({viewport:{width:390,height:844}});
  await replayTranscripts(p);
  const errors=[];
  p.on("pageerror",e=>{errors.push(e);console.error(e)});
  p.setDefaultTimeout(9000);
  await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
  await p.addInitScript(history=>{
    localStorage.setItem("sqs.access","1");
    const test=location.hash.slice(1);
    const resume=test==="random"?null:{
      id:test==="ground"?"sqr-holdshort-hs1":"sqr-arrival",
      stepId:test==="ground"?"taxi-to-hs28r":["mic","draft"].includes(test)?"fly-midfield":"fly-extend",stepIdx:5,
      traffic:[{id:"ch412",nodeId:"final_2mi",label:"Cherokee 412M",model:"pa28",role:"traffic1"}],
      nodeId:test==="ground"?"ramp":["mic","draft"].includes(test)?"outside":"dw_mid",activeFreq:test==="ground"?"121.7":"118.1",
      intents:[],attempts:[],radioLog:[],tips:[],incursions:0,kb:{}
    };
    if(test==="inbound")Object.assign(resume,{
      id:"sqf-inbound",airportId:"KSQT",stepId:"ctaf-fly-base",nodeId:"dw_30_ext",activeFreq:"122.8",
      traffic:[{id:"tr-cherokee",nodeId:"runup",label:"Cherokee 412M",model:"pa28",role:"traffic1"}]
    });
    if(test==="turnoff")Object.assign(resume,{
      id:"twin-departure-gap",airportId:"KSQT",stepId:"wait",nodeId:"hs_30",activeFreq:"122.8",traffic:[]
    });
    localStorage.setItem("sqs.radio.v1",JSON.stringify({
      tail:"N576Y",mode:["ground","mic"].includes(test)?"learn":"practice",
      light:test==="map",level:"hard",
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
  },[...situations,...linkedPractice].filter(m=>m.id!=="radio-searching").map(m=>m.id));
  const jump=ms=>p.evaluate(ms=>new Promise(done=>{
    window.offset+=ms;
    requestAnimationFrame(()=>requestAnimationFrame(()=>done()));
  }),ms);
  let attempt=0;
  const open=async name=>{
    await p.goto(home+"?test="+name+"&attempt="+(++attempt)+"#"+name);
    if(name==="mic"){
      await p.click("#audio-open");
      await p.selectOption("#press","tap");
    }
    await p.click(name==="random"?"#random-situation":"#launch");
    await p.waitForSelector("#fs-canvas canvas");
  };
  // Skip replaces the mic until the aircraft reach their reporting positions.
  const moving=async ()=>{
    await p.waitForSelector(".fs-action-bar #fs-skip-anim");
    assert.equal(await p.locator(".fs-taxi-btn,#fs-skip-preview,#fs-ptt-btn,#fs-type-in").count(),0);
    assert.ok(await p.evaluate(()=>window.__rd.state.moving));
    assert.ok(await p.isVisible("#fs-movement") || await p.isVisible("#fs-spk-pill.traffic"));
  };
  const step=()=>p.evaluate(()=>window.__rd.step.id);

  // Extending downwind while sequencing behind traffic needs both airplanes.
  await open("random");
  assert.equal(await p.evaluate(()=>window.__rd.meta.id),"radio-searching");
  await p.click("[data-inmode=type]");
  for(let i=0;i<2;i++) {
    await p.waitForSelector("#fs-type-in");
    const {id,hint}=await p.evaluate(()=>window.__rd.step);
    await p.fill("#fs-type-in",hint);
    await p.click("#fs-type-form button");
    await p.click("#fs-continue-btn");
    await p.waitForFunction(prev=>window.__rd.step.id!==prev,id);
  }
  await moving();
  await jump(3700);
  assert.ok(await p.evaluate(()=>window.__rd.state.moving && window.__rd.scene.getState().moving));
  assert.ok(await p.isHidden("#fs-type-in"));
  await p.click("#fs-skip-anim");
  await p.waitForSelector("#fs-type-in");
  assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"extend_28r");

  // A paused flight can't prompt a report early. Once established at
  // midfield, the student can type at their own pace.
  await open("draft");
  await moving();
  await jump(2100);
  const progress=await p.evaluate(()=>window.__rd.scene.getState().animProgress);
  assert.ok(progress>0 && progress<1,progress);
  await p.evaluate(()=>window.__rd.scene.setPaused(true));
  await jump(60000);
  await p.waitForTimeout(260);
  await moving();
  await p.evaluate(()=>window.__rd.scene.setPaused(false));
  await jump(35000);
  await p.click(".fs-action-bar [data-inmode=type]");
  assert.equal(await step(),"report-midfield");
  assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"dw_mid");
  await p.fill("#fs-type-in","midfield right downwind");
  await jump(20000);
  assert.equal(await p.inputValue("#fs-type-in"),"midfield right downwind");

  // Tower waits for the inbound to clear. Offscreen completion must still
  // advance the radio, and a saved lesson must have the correct traffic.
  await p.setViewportSize({width:1366,height:800});
  await open("air");
  assert.equal(await step(),"fly-extend");
  await moving();
  await p.evaluate(()=>{document.getElementById("fs-canvas").style.display="none"});
  await p.waitForFunction(()=>!window.__rd.scene.isAnimating(),null,{polling:100});
  assert.ok(await p.evaluate(()=>!window.playing && window.__rd.scene.getState().moving));
  await jump(35000);
  await p.waitForFunction(()=>window.playing);
  assert.ok(await p.isVisible("#fs-skip-audio"));
  assert.ok(await p.evaluate(()=>!window.__rd.scene.getState().moving));
  await p.click("#fs-skip-audio");
  await p.click("[data-inmode=type]");
  await p.waitForSelector("#fs-type-in");
  assert.equal(await step(),"readback-land");
  assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"extend_28r");
  assert.ok(await p.evaluate(()=>{
    const {airport}=window.__rd;
    const t=JSON.parse(localStorage.getItem("sqs.radio.v1")).resume.traffic.find(t=>t.id==="ch412");
    return t.x===airport.nodes.clear_c_s.x && t.z===airport.nodes.clear_c_s.z;
  }));
  await p.fill("#fs-type-in","cleared");
  await jump(10400);
  assert.ok(await p.evaluate(()=>{
    const {airport,scene}=window.__rd;
    const t=scene.getTrafficPositions().find(t=>t.id==="ch412");
    return t.x===airport.nodes.clear_c_s.x && t.z===airport.nodes.clear_c_s.z;
  }));
  assert.equal(await p.inputValue("#fs-type-in"),"cleared");
  assert.equal(await step(),"readback-land");

  // Skipping traffic can release the next leg immediately, but the same
  // press must leave that newly started flight animation playing.
  assert.ok(await p.evaluate(()=>{
    const {scene}=window.__rd;
    scene.animateTraffic([{id:"ch412",path:["hs_28r_f"]}],{
      onDone:()=>scene.animateToNodes(["dw_mid"])
    });
    scene.skipAnimation();
    return scene.getState().moving;
  }));

  // A taxi and a hold are distinct. Check actual positions before, during
  // and after rollout, plus pause and the timing of the crossing call.
  await open("ground");
  await moving();
  await jump(30000);
  assert.equal(await step(),"wait-28r-traffic");
  const traffic=()=>p.evaluate(()=>window.__rd.scene.getTrafficPositions().find(t=>t.id==="sw412"));
  await moving();
  assert.equal(await p.getAttribute("[data-camera=traffic]","aria-pressed"),"true");
  // The HUD reconciles camera controls on its next tick after the jump.
  await p.waitForSelector("[data-look=left]",{state:"hidden",timeout:1000});
  const approach=await traffic();
  assert.ok(approach.y>0);
  await jump(6000);
  const touchdown=await traffic();
  assert.ok(touchdown.y<.1 && Math.abs(approach.x-touchdown.x)>50);
  assert.ok(await p.evaluate(()=>{
    const {airport,scene,state}=window.__rd;
    const own=scene.getState(),hold=airport.nodes.hs_28r_f;
    return state.holding && !own.moving && own.x===hold.x && own.z===hold.z &&
      !window.playing && scene.getSpeakerFocus()?.traffic.id==="sw412";
  }));
  await p.evaluate(()=>window.__rd.scene.setPaused(true));
  assert.equal(await p.locator(".fs-look:visible").count(),1,"Only the active camera controls should be visible");
  await p.click("[data-camera=own]");
  assert.ok(await p.evaluate(()=>!window.__rd.scene.getSpeakerFocus() && window.__rd.state.holding));
  assert.equal(await p.locator(".fs-look:visible").count(),1);
  await p.click("[data-camera=traffic]");
  assert.ok(await p.evaluate(()=>window.__rd.scene.getSpeakerFocus().watchTraffic));
  const stopped=await traffic();
  await jump(60000);
  await p.waitForTimeout(300);
  assert.deepEqual(await traffic(),stopped);
  await p.evaluate(()=>window.__rd.scene.setPaused(false));
  await jump(5000);
  assert.ok((await traffic()).x<touchdown.x-60);
  assert.equal(await step(),"wait-28r-traffic");
  assert.ok(await p.evaluate(()=>!window.playing));
  await jump(30000);
  await p.waitForFunction(()=>window.playing);
  assert.equal(await step(),"wait-28r-traffic");
  assert.ok(await p.evaluate(()=>{
    const {airport,scene,state}=window.__rd;
    const t=scene.getTrafficPositions().find(t=>t.id==="sw412");
    return state.nodeId==="hs_28r_f" && !scene.getState().moving &&
      t.x===airport.nodes.twy_b_w.x && t.z===airport.nodes.twy_b_w.z;
  }));
  await p.evaluate(()=>{window.finishAudio=true;window.playing.onend()});
  await p.click("[data-inmode=type]");
  await p.waitForSelector("#fs-type-in");
  await jump(30000);
  assert.equal(await step(),"readback-cross28r");
  // Jump from the approach to the taxi exit in one tap. Automatic skips
  // should arrive at exactly the same crossing clearance as a normal hold.
  await p.setViewportSize({width:320,height:568});
  for(const automatic of [false,true]){
    await open("ground");
    assert.equal(await p.getAttribute("#fs-fast","aria-pressed"),"false");
    await moving();
    if(automatic){
      await p.click(".fs-tools summary");
      await p.click("#fs-fast");
      assert.equal(await p.getAttribute("#fs-fast","aria-pressed"),"true");
    }else{
      await p.click("#fs-skip-anim");
      await moving();
      assert.equal(await step(),"wait-28r-traffic");
      assert.ok((await traffic()).y>0);
      const button=p.getByRole("button",{name:"Skip animation",exact:true});
      const box=await button.boundingBox();
      assert.ok(box.x>=0 && box.x+box.width<=320 && box.y+box.height<=568);
      await button.click();
    }
    await p.waitForSelector("#fs-skip-audio");
    assert.equal(await step(),"wait-28r-traffic");
    assert.ok(await p.evaluate(()=>{
      const {state,airport,scene}=window.__rd;
      const jet=scene.getTrafficPositions().find(t=>t.id==="sw412");
      return !state.moving && !state.holding && state.nodeId==="hs_28r_f" &&
        jet.x===airport.nodes.twy_b_w.x && jet.z===airport.nodes.twy_b_w.z &&
        document.querySelector("#fs-watch").hidden;
    }));
    await p.click("#fs-skip-audio");
    await p.waitForFunction(()=>__rd.step.id==="readback-cross28r");
  }
  // Follow the same aircraft through rollout, the turn off the runway
  // and its immediate call clear. No cut back to the hold line in between.
  await open("turnoff");
  await moving();
  assert.equal(await step(),"wait");
  await p.evaluate(()=>{
    const {scene}=window.__rd;
    window.landingPilot=scene.getSpeakerFocus().traffic;
  });
  await jump(4200);
  assert.ok(await p.evaluate(()=>{
    const {scene}=window.__rd;
    const t=scene.getSpeakerFocus().traffic;
    return t===window.landingPilot && t.state.onGround && t.anim && scene.getState().onGround;
  }));
  await jump(6500);
  await p.waitForFunction(()=>window.playing);
  assert.ok(await p.evaluate(()=>{
    const {scene,state,airport}=window.__rd;
    const focus=scene.getSpeakerFocus(),exit=airport.nodes.clear_mid;
    return focus?.traffic===window.landingPilot && focus.wide && !focus.watchTraffic &&
      state.lastAtc.trafficId===focus.traffic.id && state.nodeId==="hs_30" &&
      Math.hypot(focus.traffic.state.x-exit.x,focus.traffic.state.z-exit.z)<.01;
  }));
  await p.evaluate(()=>window.playing.onend());
  await p.waitForFunction(()=>!window.__rd.scene.getSpeakerFocus());

  // The other pilot taxis while we turn base and holds as we call final.
  await open("inbound");
  const distanceToHold=()=>p.evaluate(()=>{
    const {airport,scene}=window.__rd;
    const t=scene.getTrafficPositions().find(t=>t.id==="tr-cherokee");
    const stop=airport.nodes.hs_30;
    return Math.hypot(t.x-stop.x,t.z-stop.z);
  });
  const before=await distanceToHold();
  await moving();
  await jump(2200);
  const during=await distanceToHold();
  assert.ok(during>0 && during<before,"departure taxiing toward the hold line");
  await jump(20000);
  assert.equal(await step(),"ctaf-final");
  assert.ok(await distanceToHold()<.01,"other aircraft stopped at the hold line");
  // Clean, unopposed CTAF calls show feedback briefly, then the flight
  // continues without asking the pilot to confirm a landing a second time.
  await p.click("[data-inmode=type]");
  const finalCall=await p.evaluate(()=>{window.finishAudio=true;return window.__rd.step.hint.replace("30","three zero")});
  await p.fill("#fs-type-in",finalCall);
  await p.click("#fs-type-form button");
  await p.waitForFunction(()=>window.__rd.state.attempts.at(-1)?.score===100);
  assert.equal(await step(),"ctaf-final");
  await moving();
  assert.equal(await step(),"ctaf-land");
  await p.click("#fs-skip-anim");
  await p.waitForSelector(".fs-action-bar #fs-type-in");
  assert.equal(await step(),"ctaf-clear");
  assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"clear_mid");
  // Skip to the report. Remaining animation callbacks cannot reset the
  // microphone, advance the step, or lose the recording.
  await p.setViewportSize({width:390,height:844});
  await open("mic");
  await moving();
  await p.click(".fs-action-bar #fs-skip-anim");
  await p.waitForSelector("#fs-ptt-btn:enabled");
  assert.equal(await step(),"report-midfield");
  assert.ok(await p.evaluate(()=>!window.__rd.scene.getState().moving && window.__rd.state.nodeId==="dw_mid"));
  await p.evaluate(()=>window.heard=window.__rd.step.hint);
  await p.click("#fs-ptt-btn");
  await p.waitForFunction(()=>window.__rd.state.pttLive);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")).tap),undefined);
  await jump(35000);
  assert.ok(await p.evaluate(()=>window.__rd.state.pttLive));
  await p.click("#fs-ptt-btn");
  await p.waitForFunction(()=>window.__rd.state.attempts.at(-1)?.passed);
  assert.equal(await step(),"report-midfield");

  await p.goto(home+"?test=map#map");
  await p.click("#launch");
  await p.waitForSelector(".rd-map-only");
  const initial=await p.evaluate(()=>window.__rd.scene.getTrafficPositions()[0].x);
  await moving();
  await jump(2800);
  await p.waitForTimeout(240);
  assert.ok(await p.evaluate(x=>!window.playing && Math.abs(window.__rd.scene.getTrafficPositions()[0].x-x)>1,initial));
  await p.click("#fs-skip-anim");
  await p.waitForFunction(()=>window.playing);
  await p.click("#fs-skip-audio");
  await p.click("[data-inmode=type]");
  await p.waitForSelector("#fs-type-in");
  assert.ok(await p.isHidden("#fs-skip-anim"));
  assert.equal(await step(),"readback-land");
  assert.deepEqual(errors,[]);
  console.log("Automatic Practice and Learn movements, typing, voice, skip, offscreen completion, resume and ground holds passed.");
} finally { await browser.close() }
