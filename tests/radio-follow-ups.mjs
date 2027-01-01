// ATC asks for one omitted detail. Every response must stand on its own.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {collectP7Corpus} from "./radio-p7-corpus.mjs";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {clarifications,isShortAnswer,repeatParts} from "../radio/js/clarifications.js";
import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";

const rows=collectP7Corpus().filter(t=>t.context.airport.type==="towered" && t.kind==="transmit");
const seen=new Set();
let count=0;
for(const t of rows){
  const step={kind:t.kind,evalSpec:t.spec};
  const {weather}=t.context;
  for(const tail of ["N172SP","N12345","N234B"]){
    const callsign=buildCallsign(tail);
    const ctx={...t.context,callsign,positionReport:true};
    for(const query of clarifications(step,weather,callsign,ctx.abbrevAllowed)){
      const {hint,spec,key}=query;
      seen.add(key);
      function check(text,ok,negative=false){
        assert.ok(isShortAnswer(text,query,callsign),t.id+" "+text);
        for(const voice of [true,false]){
          const r=evaluateTransmission(text,spec,{...ctx,voice});
          const msg=JSON.stringify({id:t.id,text,voice,key,score:r.score,check:r.checklist});
          if(ok)assert.equal(r.score,100,msg);
          assert.equal(r.passed,ok,msg);
          if(ok)assert.equal(!!r.needsAtis,negative,msg);
          count++;
        }
      }
      const answer=hint.split(",")[0];
      check(hint,true);
      check(answer+", "+callsign.displayFull,true);
      check(answer,false);
      check(answer+", Skyhawk 991K",false);
      if(ctx.abbrevAllowed && spec.allowAbbrev)check(answer+", "+callsign.slangSpoken,true);
      if(key==="direction"){
        check(spec.travel+" departure, "+callsign.fullSpoken,true);
        check("Request departure to the "+spec.travel+", "+callsign.fullSpoken,true);
        assert.ok(!isShortAnswer("Ready runway two four, request "+spec.travel+" departure, "+callsign.fullSpoken,query,callsign));
      }
      if(key==="atis"){
        check("affirmative "+callsign.fullSpoken,true);
        check("negative "+callsign.fullSpoken,true,true);
        check("negative ATIS, "+callsign.fullSpoken,true,true);
        check(callsign.fullSpoken+" we don't have it",true,true);
        check("negative, with information "+weather.atisWord+", "+callsign.fullSpoken,false);
        const stale=weather.atisWord==="Mike"?"Echo":"Mike";
        check("we have "+stale+", "+callsign.fullSpoken,false);
        check("affirmative information "+stale+", "+callsign.fullSpoken,false);
      }
    }
  }
}
assert.deepEqual([...seen].sort(),["altitude","atis","direction","position"]);
{
  const cs=buildCallsign("N316MF");
  const id=cs.abbrevSpoken;
  const f="departure frequency one two five point two",s="squawk four two six three";
  const pair={role:"ground",text:`${id}, ${f}, ${s}.`};
  assert.deepEqual(repeatParts(pair,cs),{frequency:`${id}, ${f}.`,code:`${id}, ${s}.`});
  for(const changed of [{text:pair.text.replace(id,"Cherokee Two Mike")},{role:"traffic1"},
    {text:pair.text.replace(f,"after crossing, "+f)},{text:pair.text.replace(f,"departure frequency when able point nine")},
    {text:pair.text.replace(s,s+", correction, squawk four two six two")},{trafficId:"other"}]){
    assert.deepEqual(repeatParts({...pair,...changed},cs),{});
  }
  for(const [phrase,part] of [["Squawk Ground, say again the frequency","frequency"],["say the squawk code again","code"],
    ["could you repeat the heading","heading"],["say again your last",undefined],["repeat heading and altitude",undefined],
    ["say again altitude please","altitude"],["say again all after heading",undefined],["say again departure frequency","frequency"]]){
    const request=evaluateTransmission(phrase+", six mike foxtrot",{callsign:true,allowAbbrev:true},
      {...rows[0].context,abbrevAllowed:true,callsign:cs});
    assert.equal(request.sayAgain,true,phrase);
    assert.equal(request.repeatPart,part,phrase);
    assert.equal(request.score,null);
  }
}
console.log(count+" typed and spoken follow-up checks");

async function checkCockpit(url){
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    p.setDefaultTimeout(8000);
    p.on("pageerror",e=>errors.push(e));
    await replayTranscripts(p);
    await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
    await p.addInitScript(()=>{
      Math.random=()=>0;
      localStorage.setItem("sqs.access","1");
      localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",mode:"practice",inputMode:"type",light:true,radioVolume:0,trafficVolume:0}));
      speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
    });
    async function start(id="entry-ksqm"){
      await p.goto(new URL("?flight=radio-"+id,url).href);
      await p.waitForSelector("#fs-ptt-btn, #fs-type-in");
      if(!await p.isVisible("#fs-type-in"))await p.click('[data-inmode="type"]');
      return p.evaluate(()=>window.__rd.step.hint);
    }
    const send=async text=>{
      await p.fill("#fs-type-in",text);
      await p.click("#fs-type-form button[type=submit]");
      return p.evaluate(()=>{
        const {partial,lastAtc,attempts}=window.__rd.state;
        return {question:lastAtc?.text,key:partial?.key,attempt:attempts.at(-1),hint:partial?.hint};
      });
    };
    const ask=async (text,key,pattern)=>{
      const r=await send(text);
      assert.equal(r.key,key,JSON.stringify({text,r}));
      assert.equal(r.attempt,undefined);
      assert.match(r.question,pattern);
      assert.equal(await p.locator("#fs-continue-btn").count(),0);
      assert.equal(await p.locator(".fs-fb .fs-miss button").count(),0);
    };
    const done=async (text,score=90)=>{
      const r=await send(text);
      assert.equal(r.attempt?.score,score,JSON.stringify({text,r}));
      assert.ok(r.attempt.passed);
      if(score===90)assert.ok(r.attempt.query);
      await p.waitForSelector("#fs-continue-btn");
    };
    const hint=await start();
    assert.match(hint,/3,000.+Bravo/i);
    const noPosition=hint.replace("twelve miles southeast, ","");
    const noAtis=hint.replace("with information Bravo, ","");
    await ask(noPosition,"position",/say position/i);
    await done("Liberty Tower, Skyhawk 172SP, twelve miles southeast");
    await start();
    await ask(noPosition,"position",/say position/i);
    await done(hint,100);
    await start();
    await ask(noAtis,"atis",/verify you have information Bravo/i);
    await done("affirmative, Skyhawk 172SP");
    await start();
    const negative=hint.replace("with information Bravo","negative ATIS");
    await ask(negative,"atis",/Bravo current, advise when you have Bravo/i);
    await done("with Bravo Skyhawk 172SP");
    await start();
    await ask(noAtis,"atis",/verify you have information Bravo/i);
    await ask("negative, Skyhawk 172SP","atis",/Bravo current, advise when you have Bravo/i);
    await p.click('[data-fkey="atis"]');
    await p.waitForFunction(()=>window.__rd.state.lastAtc?.role==="atis");
    await p.click('[data-fkey="tower"]');
    await p.waitForFunction(()=>window.__rd.state.lastAtc?.text.includes("Bravo current"));
    const denied=await send("affirmative Skyhawk 172SP");
    assert.equal(denied.attempt?.passed,false);
    await done("we have information Bravo, Skyhawk 172SP");
    await p.evaluate(()=>document.getElementById("fs-fast").click());
    await p.click("#fs-continue-btn");
    await p.waitForFunction(()=>window.__rd.step?.id==="entry-ksqm-1");
    await p.waitForSelector("#fs-type-in");
    await done(await p.evaluate(()=>window.__rd.step.hint),100);
    await p.click("#fs-continue-btn");
    // Wait to report until the airplane arrives. Tower first shortens
    // the registration in the landing clearance that follows the report.
    await p.waitForFunction(()=>window.__rd.step?.id==="entry-ksqm-2");
    await done("Midfield Skyhawk 172SP",100);
    await p.click("#fs-continue-btn");
    await p.waitForFunction(()=>window.__rd.step?.id==="entry-ksqm-3");
    await done("Three two cleared to land two Sierra Papa",100);
    await p.click("#fs-continue-btn");
    const review=p.locator("#rd-attempt-1");
    await review.locator("summary").click();
    assert.match(await p.innerText(".rd-debrief"),/3 of 4 calls accepted on your first try/);
    const atis=p.locator('.rd-skill-row progress[aria-label="Frequencies & ATIS"]');
    assert.equal(await atis.getAttribute("value"),"0");
    assert.equal(await atis.getAttribute("max"),"1");
    const lines=(await review.innerText()).toLowerCase();
    let cursor=-1;
    for(const phrase of [noAtis,"verify you have information Bravo","negative, Skyhawk 172SP","advise when you have Bravo","we have information Bravo, Skyhawk 172SP"]){
      cursor=lines.indexOf(phrase.toLowerCase(),cursor+1);
      assert.notEqual(cursor,-1,lines);
    }
    const saved=await p.evaluate(()=>localStorage.getItem("sqs.radio.v1"));
    assert.ok(!saved.includes("negative, Skyhawk 172SP") && !saved.includes("leadIn"));
    await start("turnout-request");
    await ask("Liberty Tower Skyhawk 172SP holding short Runway 32 at Mike ready for departure request right turnout","direction",/say direction of flight/i);
    await done("northeast departure Skyhawk 172SP");
    for(const incomplete of [
      hint.replace("southeast","southwest"),hint.replace("3,000","4,000"),
      hint.replace("Bravo","Charlie"),noPosition.replace("3,000, ",""),
      noAtis.replace("One Seven Two","One Eight Two"),
      noAtis.replace("Skyhawk One Seven Two","Two")
    ]){
      await start();
      const r=await send(incomplete);
      assert.ok(!r.key && r.attempt?.passed===false,JSON.stringify({incomplete,r}));
    }
    // Short repeats do not replace the full instruction or grade the
    // student. Both numbers still have to be read back at the end.
    const vector=await start("vector");
    const full=await p.evaluate(()=>window.__rd.state.lastAtc.text);
    assert.match(full,/fly heading .+, climb and maintain/i);
    for(const [request,expected] of [["say again heading",full.split(", climb")[0]+"."],
      ["say again altitude, speak slower",full.split(", fly")[0]+", climb"+full.split(", climb")[1]],
      ["say again",full]]){
      const r=await send(request+", Skyhawk 172SP");
      assert.equal(r.question,full);
      assert.equal(r.attempt,undefined);
      assert.equal(await p.evaluate(()=>window.__rd.state.radioLog[0].text),expected);
    }
    await done(vector,100);
    // The radio can repeat just the squawk or just the frequency in a
    // long flight as well. Re-addressing Squawk Ground isn't a request
    // for the squawk code. Stay on Ground until Tower hands us off.
    await p.goto(new URL("?flight=sqr-cold-dep",url).href);
    for(const id of ["call-ground","readback-taxi","copy-departure"]){
      await p.click("#fs-next-call");
      await p.waitForFunction(id=>window.__rd.step?.id===id,id);
    }
    if(!await p.isVisible("#fs-type-in"))await p.click('[data-inmode="type"]');
    await p.waitForSelector("#fs-type-in");
    const pair=await p.evaluate(()=>window.__rd.state.lastAtc.text);
    const beforeRepeats=await p.evaluate(()=>window.__rd.state.attempts.length);
    const short=pair.split(",")[0];
    assert.match(short,/^(?:November )?Two Sierra Papa$/);
    const frequency="departure frequency one two five point two";
    const code="squawk four two six three";
    assert.equal(pair,`${short}, ${frequency}, ${code}.`);
    for(const [request,expected] of [["say again squawk",`${short}, ${code}.`],
      ["Squawk Ground, say again departure frequency",`${short}, ${frequency}.`],
      ["say again both",pair]]){
      const r=await send(request+", two sierra papa");
      assert.equal(r.question,pair);
      assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),beforeRepeats);
      assert.equal(await p.evaluate(()=>window.__rd.state.radioLog[0].text),expected);
    }
    await done("Departure 125.2, squawk 4263, two sierra papa",100);
    // The pilot can decline a runway switch, then reconsider on retry.
    // The map, the next tower call and the review must all agree.
    await start("parallel-change");
    await done("Unable runway change, request 28 right, two sierra papa",100);
    const choice=()=>p.evaluate(()=>{
      const {step,state}=window.__rd;
      return {path:step.replyPath,clearance:step.atcReply?.text,node:state.nodeId,
        example:state.attempts.at(-1)?.example};
    });
    const declined=await choice();
    assert.equal(declined.path,undefined);
    assert.match(declined.clearance,/28R, cleared to land/);
    assert.match(declined.example,/unable runway change/i);
    await p.click("#fs-continue-btn");
    await p.waitForSelector("#fs-type-in");
    assert.equal((await choice()).node,"base_28r");
    await done("28 right cleared to land two sierra papa",100);
    assert.ok((await choice()).path.includes("rwy_28r_td"));
    await start("parallel-change");
    await done("Unable 2SP",100);
    await p.click("#fs-retry-btn");
    await done("Cleared to land 28L two sierra papa",100);
    const accepted=await choice();
    assert.ok(accepted.path.includes("rwy_28l_td"));
    assert.match(accepted.clearance,/hold short of Runway 28R/);
    await p.click("#fs-continue-btn");
    await p.click("#fs-skip-anim");
    await p.waitForSelector("#fs-type-in");
    assert.equal((await choice()).node,"rwy_28l_roll");
    await done("Foxtrot hold short 28R 2SP",100);
    assert.equal((await choice()).path.at(-1),"hs_28r_south");
    assert.deepEqual(errors,[]);
    console.log("Follow-ups, ATIS return, full retry and incorrect details passed");
  }finally{await browser.close()}
}
if(process.env.RADIO_URL)await checkCockpit(process.env.RADIO_URL);
