import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { replayTranscripts } from "./fixtures/radio-transcripts.mjs";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")});
const home=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
try {
  const p=await b.newPage({viewport:{width:320,height:568}});
  p.setDefaultTimeout(6500);
  const errors=[];
  p.on("pageerror",e=>errors.push(e));
  await replayTranscripts(p);
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    const mode=location.search.includes("live")?"checkride":"practice";
    localStorage.setItem("sqs.radio.v1",JSON.stringify({mode,tail:"N172SP",light:true,radioVolume:0,trafficVolume:0}));
    speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),5)};
  });
  async function begin(id){
    await p.goto(home+"?flight="+id);
    if(id.includes("live"))await p.click("#start-live");
    await p.waitForSelector("#fs-ptt-btn");
    assert.equal(await p.locator("#fs-skip-call").count(),0);
  }
  async function expectSkip(){
    await p.waitForSelector(".fs-fb #fs-skip-call");
    assert.ok(await p.locator("#fs-skip-call").evaluate(el=>{
      const b=el.getBoundingClientRect();
      return b.height>=40 && b.left>0 && b.right<=innerWidth && b.bottom<=innerHeight &&
        el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
    }));
  }
  async function say(edit){
    await p.evaluate(edit=>{
      const hint=window.__rd.step.hint;
      window.heard=edit==="silence"?"":edit==="miss"?"Skyhawk One Seven Two Sierra Papa":
        edit==="short"?hint.replace(/(?:left|right) downwind/i,"downwind"):hint;
      window.localResult={confidence:.1};
    },edit);
    await p.locator("#fs-ptt-btn").click({delay:70});
  }

  // Uncertainty alone must not block a complete or coachable report.
  for(const version of ["correct","short"]){
    await begin("sqf-pattern-first");
    await say(version);
    const attempt=await p.evaluate(()=>window.__rd.state.attempts.at(-1));
    assert.ok(attempt?.passed && attempt.score===(version==="short"?92:100),JSON.stringify(attempt));
    assert.equal(await p.locator(".fs-review-call,#fs-skip-call").count(),0);
  }
  await begin("radio-finish");
  await say("silence");
  assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),0);
  await expectSkip();
  await say("miss");
  await p.waitForSelector(".fs-review-call");
  assert.equal(await p.locator("#fs-skip-call").count(),0);
  await say("silence");
  await expectSkip();
  await p.click("#fs-skip-call");
  await p.waitForFunction(()=>window.__rd.step?.kind==="readback");
  const s=await p.evaluate(()=>window.__rd.state);
  assert.match(s.lastAtc.text,/cleared to land/i);
  assert.equal(s.attempts.length,1);
  assert.equal(s.attempts[0].skipped,true);
  assert.equal(s.radioLog.filter(t=>t.kind==="pilot").length,0);

  // A rejected transmission remains in the review. Skip plays the same
  // flight path as the readback, without creating a successful attempt.
  await p.click("[data-inmode=type]");
  await p.fill("#fs-type-in","Wrong runway");
  await p.click("#fs-type-form button[type=submit]");
  await p.waitForSelector(".fs-fb");
  await expectSkip();
  await p.click("#fs-skip-call");
  await p.waitForSelector("#fs-skip-anim");
  assert.equal(await p.locator("#fs-skip-call").count(),0);
  await p.click("#fs-skip-anim");
  await p.waitForSelector(".rd-debrief");
  const report=await p.innerText(".rd-debrief");
  assert.match(report,/2 calls skipped/);
  assert.doesNotMatch(report,/Clean flight|100%/);
  await p.click(".rd-errors [data-review-call]");
  await p.waitForSelector(".rd-prefs[open] .miss");
  assert.match(await p.innerText(".rd-prefs[open] summary"),/Critical error/);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")).missions["radio-finish"]?.done),undefined);

  for(const live of ["","&live"]){
    await begin("radio-unfamiliar"+live);
    if(live)assert.equal(await p.locator("#fs-next-call").count(),0);
    for(const [i,node] of ["twy_b_f","twy_b_f","twy_b_f","b_before_m"].entries()){
      // Live mode runs the taxi animation and the next instruction in
      // real time, even for a skipped call. Practice has a skip button.
      await p.waitForFunction(id=>window.__rd.step?.id===id && !window.__rd.state.moving,"unfamiliar-"+i,
        {timeout:live && i===3 ? 120000 : 15000});
      await p.waitForSelector("#fs-ptt-btn:enabled");
      assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),node);
      assert.equal(await p.locator("#fs-skip-call").count(),0);
      await say("silence");
      await p.click("#fs-skip-call");
      if(i>=2 && !live)await p.click("#fs-skip-anim");
    }
    await p.waitForSelector(".rd-debrief",{timeout:40000});
    assert.match(await p.innerText(".rd-debrief"),/4 calls skipped/);
    assert.match(await p.innerText(".rd-stats"),/—/);
    assert.doesNotMatch(await p.innerText(".rd-debrief"),/passed|100%|Clean flight|0 of 0/);
    if(live)assert.match(await p.innerText(".rd-debrief-h"),/unscored/i);
  }
  assert.deepEqual(errors,[]);
  console.log("Strong uncertain calls, skipped voice, typed retries, ATC replies, movement and unscored debriefs passed");
} finally {await b.close()}
