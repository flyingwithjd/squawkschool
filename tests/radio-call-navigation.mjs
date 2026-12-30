import {arrivals} from "../radio/data/cross-country.js";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {course,practiceCases} from "../radio/data/school.js";
import {beforeCall,callNavigation} from "../radio/js/call-navigation.js";
import {randomWeather,createAirport} from "../radio/data/airports.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {runwayPlan} from "../radio/data/runways.js";
import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";

const cs=buildCallsign("N172SP");
let stops=0;
for(const meta of [...course,...arrivals,...practiceCases]){
  const plan=meta.runways || (meta.crosswindBank?{crosswindBank:true}:{});
  const airport=createAirport(meta.airportId,plan);
  const weather=randomWeather(meta.airportId,airport);
  const run=runwayPlan(meta.airportId,plan).scenario(meta.build(cs,weather,"real",{intents:[]}));
  const {steps}=run;
  for(let i=0;i<steps.length;i++){
    const step=steps[i];
    if(!step.evalSpec)continue;
    const nav=callNavigation(steps,i),entry=beforeCall(run,i);
    const name=meta.id+"/"+step.id;
    assert.ok(airport.nodes[entry.nodeId] && airport.freqs[step.freqKey],name);
    if(nav.previous!=null)assert.equal(callNavigation(steps,nav.previous).next,i,name);
    if(nav.next!=null)assert.equal(callNavigation(steps,nav.next).previous,i,name);
    if(step.kind==="readback")assert.ok(entry.lastAtc,name);
    stops++;
  }
}
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH ||
  (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]});
const home=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
try{
  const p=await b.newPage({viewport:{width:390,height:844}});
  p.setDefaultTimeout(8000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e));
  await replayTranscripts(p);
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",mode:"practice",
      light:location.hash!=="#scene",radioVolume:0,trafficVolume:0}));
    speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
  });
  const next=()=>p.click("#fs-next-call"),prev=()=>p.click("#fs-prev-call");
  const at=async(id,node,short)=>{
    const actual=await p.evaluate(()=>{
      const {state,step}=window.__rd;
      return [step.id,state.nodeId,state.abbrevAllowed,state.activeFreq===window.__rd.airport.freqs[step.freqKey].freq];
    });
    assert.deepEqual(actual,[id,node,short,true]);
  };
  await p.goto(home+"?flight=international-arrival");
  assert.ok(await p.isDisabled("#fs-prev-call"));
  await next();
  await next();
  await at("bravo","outside_hold",true);
  assert.match(await p.evaluate(()=>window.__rd.state.lastAtc.text),/direct Squawk International/);
  await p.click('.fs-freq[data-fkey="atis"]');
  assert.equal(await p.evaluate(()=>window.__rd.state.abbrevAllowed),false);
  await p.click('.fs-freq[data-fkey="approach"]');
  await at("bravo","outside_hold",true);
  assert.match(await p.evaluate(()=>window.__rd.state.lastAtc.text),/direct Squawk International/);
  await prev();
  await at("initial","outside",false);
  assert.equal(await p.evaluate(()=>window.__rd.state.lastAtc),null);
  await next();
  assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),1);
  await next();
  await next();
  await at("handoff","inbound_5mi",true);
  await next();
  await at("tower","inbound_5mi",false);
  // Approach shortened the ID. Tower hasn't.
  await p.evaluate(()=>window.heard="International Tower Skyhawk Two Sierra Papa inbound full stop");
  await p.click("#fs-ptt-btn");
  const attempt=await p.evaluate(()=>window.__rd.state.attempts.at(-1));
  assert.ok(attempt.passed && !attempt.critical && attempt.score<100,JSON.stringify(attempt));
  await next();
  await at("entry","inbound_5mi",false);
  assert.match(await p.innerText(".fs-cue"),/Report midfield when you reach it/);
  await next();
  await at("report","dw_mid",false);
  assert.equal(await p.evaluate(()=>window.__rd.scene.getTrafficPositions()[0].id),"departure");
  await next();
  await at("check","base_28r",true);
  assert.equal(await p.evaluate(()=>window.__rd.scene.getTrafficPositions().length),0);
  await prev();
  assert.equal(await p.evaluate(()=>window.__rd.scene.getTrafficPositions()[0].id),"departure");
  for(const [width,height] of [[320,568],[390,844],[568,320],[760,480],[880,720],[1024,768],[1440,900]]){
    await p.setViewportSize({width,height});
    const ok=await p.evaluate(()=>["#fs-prev-call","#fs-next-call","#fs-gps-mode"].every(sel=>{
      const el=document.querySelector(sel),b=el.getBoundingClientRect();
      return b.width>0 && b.left>=0 && b.right<=innerWidth && b.bottom<=innerHeight &&
        el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
    }));
    assert.ok(ok,"Visible controls at "+width);
    await p.click("#fs-gps-mode");
    await p.waitForSelector("#fs-modal-diag svg");
    assert.ok(await p.isVisible("#fs-modal-diag .rd-traffic"));
    await p.click("#fs-modal-close");
  }
  // Jump during motion, then re-fly the call. The old callback must not
  // advance the new exchange, and one skip can be recovered without a retry.
  await p.setViewportSize({width:320,height:568});
  await p.goto(home+"?flight=sqf-inbound#scene");
  await p.click("#fs-gps-mode");
  await p.click('[data-view="airport"]');
  await p.waitForSelector("#fs-modal-diag svg");
  assert.ok(await p.locator("#fs-modal-diag svg text").evaluateAll(nodes=>nodes.some(el=>{
    const b=el.getBoundingClientRect();
    return /^A[1-4]$/.test(el.textContent) && b.width>0 && b.left>=0 && b.right<=innerWidth;
  })),"Numbered exits visible in Airport view on phone");
  await p.click("#fs-modal-close");
  await next();
  await at("ctaf-downwind","dw_30",false);
  await prev();
  await p.evaluate(()=>window.heard=window.__rd.step.hint);
  await p.click("#fs-ptt-btn");
  await p.click("#fs-continue-btn");
  await p.waitForSelector("#fs-skip-anim");
  await prev();
  await next();
  await at("ctaf-downwind","dw_30",false);
  assert.ok(await p.evaluate(()=>!window.__rd.state.moving && window.__rd.state.attempts.every(a=>a.passed)));
  // The debrief must use the landing the student chose on this call.
  await next();
  await next();
  await at("ctaf-final","final_30",false);
  await p.evaluate(()=>window.heard=window.__rd.step.hint.replace("full stop","touch and go"));
  await p.click("#fs-ptt-btn");
  const final=await p.evaluate(()=>window.__rd.state.attempts.at(-1));
  assert.ok(final.passed);
  assert.match(final.example,/touch and go/);
  await p.goto(home+"?flight=sqf-teardrop");
  await p.waitForSelector("#fs-ptt-btn");
  await at("td-8mi","inbound_sw",false);
  assert.match(await p.innerText(".fs-cue"),/4,500 ft.*overfly midfield at 1,500 ft/);
  await p.evaluate(()=>window.heard=window.__rd.step.hint);
  await p.click("#fs-ptt-btn");
  await p.click("#fs-continue-btn");
  await p.waitForFunction(()=>document.querySelector("#fs-position")?.textContent==="Inbound to midfield");
  await p.click("#fs-skip-anim");
  await p.waitForFunction(()=>window.__rd.step.id==="td-call-mid");
  await at("td-call-mid","midfield_over",false);
  assert.match(await p.textContent("#fs-position"),/Overflying Midfield/);
  assert.match(await p.innerText(".fs-cue"),/Crossing midfield at 1,500 ft/);
  assert.deepEqual(errors,[]);
  console.log(stops,"call positions, seven map sizes, handoff, replay, traffic restoration and skip recovery passed");
}finally{await b.close()}
