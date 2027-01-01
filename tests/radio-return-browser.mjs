import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html";
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--disable-webgl"]});
try{
  const errors=[];
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  p.setDefaultTimeout(12000);
  p.on("pageerror",e=>errors.push(String(e)));
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    if(!localStorage.getItem("sqs.radio.v1"))localStorage.setItem("sqs.radio.v1",JSON.stringify({
      tail:"N816CM",type:"Skyhawk",mode:"practice",light:true
    }));
    speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),15)};
  });
  await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
  async function ready(last){
    try{
      const result=await p.waitForFunction(prev=>{
        if(document.querySelector(".rd-debrief"))return {done:true};
        if(!window.__rd?.step)return false;
        const {state,step,meta,airport}=window.__rd;
        if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Overflow at "+step.id);
        const click=s=>document.querySelector(s)?.click();
        if(state.waitingForContinue||state.moving||step.id===prev){
          click("#fs-skip-anim");click("#fs-continue-btn");
          return false;
        }
        if(step.freqKey&&state.activeFreq!==airport.freqs[step.freqKey].freq){
          click('[data-fkey="'+step.freqKey+'"]');return false;
        }
        if(step.kind==="listen"){
          const btn=document.getElementById("fs-listen-next");
          if(btn&&!btn.disabled&&(/Play call/.test(btn.textContent)||["awos","atis"].includes(step.freqKey)))btn.click();
          return false;
        }
        if(!step.evalSpec||!document.querySelector("#fs-ptt-btn,#fs-type-in"))return false;
        const node=airport.nodes[state.nodeId];
        return {airport:airport.id,arrival:!!meta.arrival,id:step.id,hint:step.hint,
          heading:node.hdg,height:node.altFt,frequency:state.activeFreq,runway:airport.activeRunway,
          attempts:state.attempts.length};
      },last||"");
      return result.jsonValue();
    }catch(err){
      console.error(await p.evaluate(()=>[window.__rd?.step?.id,window.__rd?.state?.activeFreq,document.getElementById("fs-dock")?.innerText]));
      throw err;
    }
  }
  async function send(call){
    if(!await p.isVisible("#fs-type-in"))await p.click('[data-inmode="type"]');
    await p.fill("#fs-type-in",call.hint);
    await p.click("#fs-type-form button[type=submit]");
    return ready(call.id);
  }
  const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")));
  const launch=async()=>{
    await p.goto(home+"?flight=regional-to-twin");
    await p.waitForSelector("#fs-app");
    await p.locator('#fs-fast[aria-pressed="false"]').evaluate(e=>e.click());
    return ready();
  };
  const calls=[];
  let q=await launch();
  while(!q.done&&calls.length<16){
    const i=calls.length;
    assert.equal(q.attempts,i);
    assert.equal(q.airport,i<8?"KSQR":"KSQT");
    assert.equal(q.runway,i<8?"10R":"30");
    assert.equal(q.arrival,i>=8);
    if(i===0)assert.match(q.hint,/VFR east/i);
    if(i===7)assert.match(q.hint,/squawk VFR, frequency change approved/i);
    if(i===8){
      const saved=(await data()).resume;
      assert.equal(saved.airportId,"KSQT");
      assert.equal(saved.priorLeg.runways.tower,10);
      assert.equal(saved.attempts.length,8);
      assert.ok(saved.attempts.every(a=>!("text" in a)&&!("clip" in a)));
      await p.reload();
      await p.waitForSelector("#launch");
      assert.match(await p.innerText(".rd-brief"),/Twin Star/);
      await p.click("#launch");
      await p.waitForSelector("#fs-app");
      const current=await ready();
      assert.deepEqual(current,q);
      assert.match(q.hint,/ten miles southwest/i);
    }
    if(i===9||i===10)assert.equal(q.height,i===9?1500:1000);
    calls.push(q);
    q=await send(q);
  }
  assert.equal(calls.length,15);
  assert.ok(q.done);
  assert.equal(await p.locator("[data-repeat]").count(),15);
  assert.equal((await data()).missions["regional-to-twin"].bestScore,100);
  assert.equal((await data()).resume,null);
  // The Ground readback happened before the reload. Recover the original
  // ATIS, aircraft, runway and prompt from that leg rather than Twin Star.
  await p.click("#rd-attempt-0 summary");
  await p.click('[data-repeat="0"]');
  q=await ready();
  assert.equal(q.airport,"KSQR");
  assert.equal(q.hint,calls[0].hint);
  assert.ok((await send(q)).done);
  // The single-call picker can address the other side of the same trip.
  await p.goto(home+"?training=practice");
  await p.click('[data-library="4"]');
  const entry=p.locator('[data-call="regional-to-twin/twin-overhead-2"]');
  await entry.waitFor({state:"attached"});
  await entry.evaluate(btn=>{btn.closest("details").open=true;btn.click()});
  q=await ready();
  assert.equal(q.airport,"KSQT");
  assert.equal(q.height,1500);
  assert.equal(q.hint,calls[9].hint);
  assert.ok((await send(q)).done);
  assert.deepEqual(errors,[]);
  console.log("Regional to Twin Star, all 15 calls including resume, Ground retry and single overhead report passed.");
}finally{await b.close()}
