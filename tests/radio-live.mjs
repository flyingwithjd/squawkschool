// Run against localhost:8765. Advance the test clock between samples;
// production Checkride never exposes a seek/skip switch.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {responseClock} from "../radio/js/checkride.js";
import {linkedPractice} from "../radio/data/school.js";
import {randomSituations} from "../radio/data/situations.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html";
let elapsed=0,expired=0;
const clock=responseClock({classList:{toggle(){},remove(){}}},()=>expired++,()=>elapsed);
clock.start({kind:"readback"},false);
elapsed=14999;
assert.ok(clock.tick());
clock.released();
elapsed=18000;
clock.released();
elapsed=18500;
assert.ok(!clock.tick());
assert.equal(expired,1);
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]});
try{
const p=await b.newPage({viewport:{width:390,height:844}});
const errors=[];
p.on("pageerror",e=>{errors.push(e.message);console.error(e)});
p.setDefaultTimeout(7000);
// Exercise the mocked device voice without waiting for real recordings.
await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
await p.addInitScript(history=>{
  localStorage.setItem("sqs.access","1");
  if(location.search.includes("twin"))history=history.filter(id=>id!=="radio-crosswind").concat("radio-distance");
  localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N576Y",mode:location.search.includes("accelerated")?"checkride":"learn",light:!location.search.includes("webgl"),situationHistory:history}));
  window.said=[];
  window.offset=0;
  const real=performance.now.bind(performance);
  performance.now=()=>real()+window.offset;
  const frame=requestAnimationFrame;
  window.requestAnimationFrame=cb=>frame(t=>cb(t+window.offset));
  // With recordings blocked, each simulated pilot needs a different
  // device voice. Use plain utterances so WebKit also accepts the mocks.
  const voices=Array.from({length:6},(_,i)=>({lang:"en-US",name:"Test pilot "+i}));
  Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class {
    constructor(text){this.text=text}
  }});
  Object.defineProperty(window,"speechSynthesis",{value:{
    getVoices:()=>voices,addEventListener(){},cancel(){},
    speak(u){
      if(u.text.trim())window.said.push(u.text);
      u.onstart?.();
      setTimeout(()=>u.onend?.(),15);
    }
  }});
},[...randomSituations,...linkedPractice].filter(m=>m.id!=="radio-distance").map(m=>m.id));
const advance=async ms=>p.evaluate(ms=>new Promise(resolve=>{
  window.offset+=ms;
  requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()));
}),ms);
const ready=async ()=>{
  const start=p.locator("#fs-app #start-live");
  await start.waitFor();
  assert.equal(await p.locator("#launch,#random-situation,#cancel-live").count(),0);
  const snapshot=()=>p.evaluate(()=>{
    const {scene,state}=window.__rd;
    const coords=({x,y,z})=>[x,y,z];
    return [coords(scene.getState()),...scene.getTrafficPositions().map(coords),state.radioLog.length,window.said.length];
  });
  const before=await snapshot();
  await advance(120000);
  assert.deepEqual(await snapshot(),before);
  assert.ok(await p.evaluate(()=>window.__rd.state.standby && !window.__rd.state.radioLog.length));
  assert.equal(await p.innerText("#fs-clock"),"");
  assert.equal(await p.locator("#fs-type-in,#fs-ptt-btn,#fs-listen-next").count(),0);
  assert.ok(await start.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
  await start.click();
  assert.ok(!await p.evaluate(()=>window.__rd.state.standby));
  assert.equal(await start.count(),0);
};
const open=async (id,query="")=>{
  await p.goto(home+query);
  await p.waitForSelector("#launch");
  assert.equal(await p.getAttribute("[data-realism=learn]","aria-pressed"),"true");
  await p.click("[data-realism=checkride]");
  if(id.startsWith("[data-mission"))await p.click("#choose-flight");
  await p.click(id);
  await ready();
};
const tx=async text=>{
  await p.fill("#fs-type-in",text);
  await p.click("#fs-type-form button");
};
const pose=()=>p.evaluate(()=>window.__rd.scene.getState());
await open("#launch");
await p.waitForFunction(()=>window.__rd.step.id==="ctaf-taxi");
assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"ramp");
assert.equal(await p.evaluate(()=>window.__rd.state.activeFreq),"118.325");
await p.click("[data-fkey=ctaf]");
assert.equal(await p.locator("#fs-listen-next,#fs-hint-btn,#fs-sayagain,#fs-toggletxt,#fs-skip-anim").count(),0);
await tx(await p.evaluate(()=>window.__rd.step.hint));
await p.waitForFunction(()=>window.__rd.state.moving);
const ramp=await pose();
await advance(4000);
const taxi=await pose();
assert.ok(Math.hypot(taxi.x-ramp.x,taxi.z-ramp.z)>2 && Math.hypot(taxi.x-ramp.x,taxi.z-ramp.z)<22);
assert.equal(await p.locator("#fs-skip-anim,#fs-continue-btn,.fs-taxi-btn,#fs-type-in,#fs-ptt-btn").count(),0);
await advance(200000);
await p.waitForFunction(()=>window.__rd.step.id==="ctaf-depart");
const hold=await pose();
await advance(4000);
assert.equal((await pose()).x,hold.x);
await p.click("#fs-gps");
await advance(45000);
await p.waitForSelector(".rd-result");
assert.match(await p.innerText(".rd-debrief-h"),/failed/i);
assert.ok(!await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")).missions["sqf-first-flight"]));
await open("[data-mission=sqf-pattern-first]",process.env.WEBKIT?"":"?webgl");
if(!process.env.WEBKIT)await p.waitForSelector("#fs-canvas canvas");
const start=await pose();
await advance(3200);
const moving=await pose();
assert.ok(!moving.onGround && Math.hypot(start.x-moving.x,start.z-moving.z)>4);
await p.click("#fs-exit");
await p.selectOption("#scenario-level","medium");
await p.click("#random-situation");
await ready();
await p.waitForSelector("#fs-app");
assert.equal(await p.evaluate(()=>window.__rd.meta.id),"radio-distance");
assert.equal(await p.evaluate(()=>window.__rd.meta.level),"medium");
const visitor=()=>p.evaluate(()=>window.__rd.scene.getTrafficPositions()[0]);
const far=await visitor();
await advance(2500);
const near=await visitor();
assert.ok(Math.hypot(near.x-far.x,near.z-far.z)>1);
await p.click("#fs-reset");
await p.click("#confirm-reset");
await p.waitForSelector("#fs-app #start-live");
const reset=await visitor();
assert.ok(Math.hypot(reset.x-far.x,reset.z-far.z)<3);
await p.click("#fs-exit");
await p.waitForSelector("#launch");
await advance(120000);
assert.equal(await p.locator(".rd-result").count(),0);
await p.goto(home);
await p.click("[data-realism=checkride]");
await p.click("[data-tab='7']");
await p.click("[data-situation=radio-continue]");
await ready();
await p.waitForSelector("#fs-type-in");
// The fallback voice may speak the traffic advisory as a second sentence.
const last=await p.evaluate(()=>window.said);
assert.match(last.join(" "),/continue/i);
await advance(29000);
await tx("International Tower Skyhawk Five Seven Six Yankee say again please");
await p.waitForFunction(count=>window.said.length>=count*2 && document.querySelector("#fs-type-in"),last.length).catch(async err=>{
  console.error(await p.evaluate(()=>[window.said,window.__rd.state.radioLog, document.body.innerText.slice(0,280)]));
  throw err;
});
assert.deepEqual(await p.evaluate(()=>window.said),[...last,...last]);
assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),0);
await p.keyboard.press("Escape");
await p.evaluate(()=>document.activeElement.blur());
await p.keyboard.press("r");
assert.equal(await p.evaluate(()=>window.said.length),last.length*2);
await advance(7200);
await tx(await p.evaluate(()=>window.__rd.step.hint));
await p.waitForFunction(()=>window.__rd.state.moving);
await advance(55000);
await p.waitForFunction(()=>window.__rd.step.id==="continue-2");
await tx(await p.evaluate(()=>window.__rd.step.hint));
// The last readback now flies the landing through the exit.
await p.waitForFunction(()=>window.__rd.state.moving);
assert.ok(!(await pose()).onGround);
await advance(180000);
await p.waitForSelector(".rd-debrief");
assert.match(await p.innerText(".rd-debrief-h"),/passed/i);
assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),2);
// When we reach the normal turn, the straight-in arrival is still on final.
// It lands during the extension and clears before the drill ends.
await p.goto(home+"?accelerated&flight=radio-spacing");
await ready();
await p.waitForSelector("#fs-type-in");
await tx(await p.evaluate(()=>window.__rd.step.hint));
await p.waitForFunction(()=>window.__rd.state.moving);
await advance(70000);
const spacing=await p.evaluate(()=>{
  const {airport,scene}=window.__rd;
  const [arrival]=scene.getTrafficPositions();
  const distance=p=>Math.hypot(p.x-airport.nodes.dw_30.x,p.z-airport.nodes.dw_30.z);
  return {passedTurn:distance(scene.getState())>distance(airport.nodes.dw_30_ext),
    stillOnFinal:arrival.y>airport.nodes.short_fin.y};
});
assert.deepEqual(spacing,{passedTurn:true,stillOnFinal:true});
await advance(45000);
await p.waitForSelector(".rd-debrief");
assert.match(await p.innerText(".rd-debrief-h"),/passed/i);
assert.ok(await p.evaluate(()=>{
  const {airport,scene}=window.__rd;
  const [arrival]=scene.getTrafficPositions();
  const exit=airport.nodes.clear_mid;
  return !!arrival && Math.hypot(arrival.x-exit.x,arrival.z-exit.z)<.1;
}));
// The visitor has a longer track to short final than we have to midfield.
// Both must reach those reporting points together, before the next call.
await p.goto(home+"?accelerated&twin");
await p.selectOption("#scenario-level","hard");
await p.click("#random-situation");
await ready();
await p.waitForSelector("#fs-type-in");
assert.equal(await p.evaluate(()=>window.__rd.meta.id),"radio-crosswind");
const ahead=await visitor();
const shortFinal=await p.evaluate(()=>window.__rd.airport.nodes.short_fin);
await tx(await p.evaluate(()=>window.__rd.step.hint));
await p.waitForFunction(()=>window.__rd.state.moving);
await advance(60000);
const middle=await pose();
assert.ok(middle.moving && (await visitor()).y>shortFinal.y);
await advance(60000);
await p.waitForSelector("#fs-type-in");
assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"dw_30");
assert.match(await p.evaluate(()=>window.__rd.state.lastAtc.text),/short final Runway 30/i);
assert.match(await p.evaluate(()=>window.__rd.step.hint),/right downwind.*extending to follow/i);
const arrival=await visitor();
assert.equal(arrival.label,ahead.label);
assert.ok(Math.hypot(arrival.x-shortFinal.x,arrival.y-shortFinal.y,arrival.z-shortFinal.z)<4);
assert.equal(await p.innerText(".fs-plan strong"),"Full stop");
// The pilot behind us has a much shorter track. That aircraft should
// report midfield when we reach extended base, not be on final already.
await tx(await p.evaluate(()=>window.__rd.step.hint));
await p.waitForFunction(()=>window.__rd.state.moving);
for(let i=0;i<30;i++){
  const {moving,nodeId}=await p.evaluate(()=>window.__rd.state);
  if(nodeId==="wide_base_30")break;
  if(moving)await advance(9500);
  else await p.waitForTimeout(60); // Optional clear call between the two legs.
}
await p.waitForSelector("#fs-type-in");
assert.ok(await p.evaluate(()=>{
  const {airport,scene,state}=window.__rd;
  const behind=scene.getTrafficPositions().find(t=>t.id==="trailing");
  const n=airport.nodes.dw_30;
  return state.nodeId==="wide_base_30" && state.lastAtc.trafficId==="trailing" &&
    behind && Math.hypot(behind.x-n.x,behind.y-n.y,behind.z-n.z)<6;
}),"The pilot on downwind passed their reported position");
// Advance the simulated clock only during travel, never past a new radio call.
if(process.argv.includes("--course")) {
  for(const id of ["international-lahso","international-alignment","international-verify","international-cargo",
      "international-correction","international-taxi","international-hotel","county-go-around",
      "twin-departure-gap","liberty-full-stop","regional-revision","sqr-holdshort-hs1",
      "sqr-arrival","radio-short","radio-blocked","radio-crossing"]){
    await p.goto(home+"?accelerated&flight="+id);
    await ready();
    for(let i=0;i<220;i++) {
      await p.waitForTimeout(50);
      const frame=await p.evaluate(()=>{
        if(document.querySelector(".rd-debrief"))return {finished:true};
        const {state,step,airport,scene}=window.__rd;
        if(state.finished)return {finished:true};
        return {step,moving:state.moving,alt:scene.getState().y,
          tune:step.freqKey && airport.freqs[step.freqKey]?.freq!==state.activeFreq,
          typing:!!document.querySelector("#fs-type-in"),shortcut:!!document.querySelector(".fs-taxi-btn,#fs-skip-anim")};
      });
      if(frame.finished)break;
      const {step}=frame;
      assert.equal(frame.shortcut,false,id+" "+step.id);
      if(frame.moving)await advance(8000);
      else if(frame.tune)await p.click('[data-fkey="'+step.freqKey+'"]');
      else if(frame.typing && step.hint){
        if(step.id==="decline-lahso"){
          await advance(5000);
          assert.ok((await pose()).y<frame.alt,"Do not start a go-around before the response");
        }
        await tx(step.hint);
      }
    }
    assert.match(await p.innerText(".rd-debrief-h"),/passed/i,id);
    console.log(id,"Checkride passed");
  }
}
assert.deepEqual(errors,[]);
console.log("Live flight, traffic, no pre-start timer, frequency, real taxi, hold, timeout, say again and landing readback passed");
}finally{await b.close()}
