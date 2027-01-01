// Student routes to a call, using the actual menu and graded flight.
// Voice recognition and the recording inventory have separate audio tests.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {course,practiceCases,linkedPractice,randomPractice} from "../radio/data/school.js";
import {arrivalFor} from "../radio/data/cross-country.js";
import {flightVariation} from "../radio/data/practice-topics.js";
import {comparisons,matchingCases,practiceSet} from "../radio/js/practice-library.js";
import {radioDefinition,termify} from "../radio/js/terms.js";
import {RADIO_TERMS,TERM_PATTERNS} from "../radio/data/terms.js";
import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";

const find=search=>matchingCases({search}).map(m=>m.id);
for(const flight of course){
  const store={weak:[],missions:{}};
  const suggest=attempts=>flightVariation(flight,attempts,store,practiceCases);
  for(let i=0;i<2;i++){
    const other=suggest([]);
    assert.equal(other?.airportId,arrivalFor(flight.id)?.airportId || flight.airportId,flight.id);
    store.missions[other.id]={done:true};
  }
  assert.equal(suggest([]),undefined);
  if(flight.kind==="towered"){
    assert.equal(suggest([{earlyAbbrev:true,checks:[]}]).id,"radio-last-three");
    assert.equal(suggest([{checks:[],firstChecks:[{label:"Frequency 121.7",ok:false}]}]).id,"radio-contact-ground");
  }
}
for(const phrase of ["crosswind departure to the southeast","departing SE on cross wind","uncontrolled crosswind departure"]){
  assert.ok(find(phrase).includes("radio-crosswind-departure"),phrase);
}
assert.deepEqual(find("last 3"),["radio-last-three","radio-similar-callsigns"]);
for(const phrase of ["Do I have to say Skyhawk?", "Can I leave off Cessna?", "last 3 digits",
  "Do I say November?", "Can I drop November?", "N-number",
  "Am I allowed to abbreviate my tail number?", "When can I just use the last three?"]){
  assert.equal(find(phrase)[0],"radio-last-three",phrase);
  assert.equal(radioDefinition(phrase)?.term,"Aircraft callsign",phrase);
}
for(const [phrase,id] of [
  ["What do I say on crosswind if I’m leaving?","crosswind-departure"],
  ["How do I ask for my crosswind departure to the southeast?","crosswind-departure"],
  ["How do I ask Tower for a right-hand turnout?","turnout-request"],
  ["How do I ask for progressive taxi?","unfamiliar"],
  ["How do I ask to go through Class D?","delta-transition"],
  ["How do I ask for flight following?","flight-following"],
  ["I missed the heading","vector"],["say again squawk","copy-code"],
  ["Extend my downwind","base"],["You’ll call our base","base"],
  ["report base","base-report"],["report left base","after-the-touch"],
  ["what do I say when departing downwind","downwind-departure"]
])assert.equal(find(phrase)[0],"radio-"+id,phrase);
assert.ok(!find("east departure").includes("radio-turnout-request"));
assert.ok(!find("north departure").includes("radio-crosswind-request"));
assert.ok(find("northeast departure").includes("radio-crosswind-request"));
for(const [key,value] of Object.entries(RADIO_TERMS)){
  assert.equal(radioDefinition(key)?.term,value.term,key);
  assert.equal(radioDefinition(value.term)?.term,value.term,key);
}
assert.equal(radioDefinition("What does you'll call our base mean?")?.term,"I’ll call your base");
assert.ok(!termify("Squawk Ground, Squawk Regional").includes('data-rterm="squawk"'));
assert.ok(termify("Squawk four two six three").includes('data-rterm="squawk"'));
assert.deepEqual(find("360"),["radio-spacing-turn","radio-heading-check"]);
assert.equal(find("three sixty")[0],"radio-spacing-turn");
assert.equal(find("three six zero")[0],"radio-heading-check");
assert.equal(find("what does roger mean?")[0],"radio-following-unavailable");
assert.equal(find("go ahead")[0],"radio-flight-following");
assert.equal(find("speak slower")[0],"radio-taxi-again");
assert.equal(find("say again")[0],"radio-taxi-again");
assert.equal(find("progressives")[0],"radio-unfamiliar");
assert.ok(find("mid field entry").includes("radio-direct-midfield"));
assert.equal(find("radio check")[0],"radio-radio-check");
assert.equal(find("Class Bravo")[0],"radio-entry-ksqi");
assert.ok(matchingCases({search:"Class B"}).every(m=>m.airportId==="KSQI"));
assert.equal(radioDefinition("What does “go ahead” mean?").term,"Go ahead");
assert.equal(radioDefinition("stand by").term,"Stand by");
assert.equal(radioDefinition("last 3").term,"Aircraft callsign");
assert.equal(radioDefinition("class bravo").term,"Class B airspace");
assert.equal(radioDefinition("progressive taxi instructions").term,"Progressive taxi");
assert.equal(radioDefinition("alternate midfield entry").term,"Direct midfield entry");
assert.equal(radioDefinition("What does teardrop to the 45 mean?").term,"Teardrop (midfield crossing)");
assert.match(termify("Direct midfield entry or teardrop to the forty-five?"),/data-rterm="direct midfield".*data-rterm="teardrop".*data-rterm="45°"/);
assert.ok(find("making a direct midfield entry for the downwind for runway 12").includes("radio-direct-midfield"));
for(const side of ["teardrop-45","teardrop-right"])assert.ok(find("teardrop to 45 into the pattern").includes("radio-"+side));
assert.equal(radioDefinition("What does remain on this frequency mean?").term,"Remain this frequency");
assert.match(termify("Hold position. Correction. Say parking."),/data-rterm="hold position".*data-rterm="correction".*data-rterm="say parking"/);
assert.match(termify("Cleared to land and hold short of Runway two two."),/data-rterm="LAHSO"/);
for(const [key,re] of TERM_PATTERNS){
  assert.ok(RADIO_TERMS[key],key);
  // termify combines the patterns, using exactly one capture per term.
  assert.equal(new RegExp("(?:"+re.source+")|").exec("").length,1,key);
}
assert.match(termify("Roger. Your ID establishes two-way communication in Class C."),/data-rterm="roger".*data-rterm="two-way".*data-rterm="Class C"/);
assert.ok(find("abbreviated call sign").includes("radio-last-three"));
assert.ok(find("contact ground").includes("radio-contact-ground"));
assert.ok(find("monitor ground").includes("radio-monitor-ground"));
assert.equal(matchingCases({topic:"Tower",airport:"KSQA"}).length,0);
assert.equal(matchingCases().length,practiceCases.length);
const fields=matchingCases({airport:"nontowered"}),controlled=matchingCases({airport:"towered"});
assert.equal(fields.length+controlled.length,practiceCases.length);
assert.ok(fields.length>=72 && controlled.length>=124);
assert.ok(fields.every(m=>["KSQT","KSQA"].includes(m.airportId)||m.airportId==="KSQM"&&m.runways?.towerClosed));
assert.equal(fields.filter(m=>m.runways?.towerClosed).length,4);
assert.ok(controlled.every(m=>!m.runways?.towerClosed));
assert.ok(controlled.every(m=>["KSQM","KSQR","KSQI"].includes(m.airportId)));
for(const [key,,...ids] of comparisons)assert.deepEqual(
  matchingCases({topic:"compare-"+key}).map(m=>m.id),ids.map(k=>"radio-"+k),key);
const weak="radio-crosswind-departure",done="radio-right-crosswind-departure";
for(let i=0;i<10;i++){
  const ids=practiceSet(matchingCases({search:"crosswind departure"}),{weak:[weak+"/crosswind-departure-0"],missions:{[done]:{done:true}}});
  assert.equal(ids[0],weak);
  assert.equal(new Set(ids).size,3);
  assert.ok(!ids.includes(done));
}
// Exercise the shuffled decks with and without filters. In particular,
// a local practice at Butler County must never appear as a towered call.
const rand=Math.random;
let seed=9510;
try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  for(const level of ["easy","medium","hard"]){
    const store={level},seen=new Set();
    for(let i=0;i<practiceCases.length*2;i++){
      const m=randomPractice(store);
      if(seen.has(m.id))break;
      seen.add(m.id);
      if(m.local)assert.ok(m.levels.includes(level));
    }
    for(const m of linkedPractice)assert.equal(seen.has(m.id),m.levels.includes(level),level+" "+m.id);
    for(const scope of ["nontowered","towered","any"]){
      for(let i=0;i<90;i++){
        const last=store.recentFlights?.at(-1);
        const m=randomPractice(store,scope);
        assert.notEqual(m.id,last);
        if(scope!=="any")assert.equal(["KSQA","KSQT"].includes(m.airportId) || !!m.runways?.towerClosed,scope==="nontowered");
      }
    }
  }
}finally{Math.random=rand}

const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")});
const url=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
try{
  const p=await browser.newPage({viewport:{width:390,height:844}});
  p.setDefaultTimeout(9000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e));
  await replayTranscripts(p);
  await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",mode:"practice",light:true,radioVolume:0,trafficVolume:0}));
    speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
  });
  const screenFits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const go=async id=>{
    await p.waitForFunction(key=>window.__rd?.step?.id===key && document.getElementById("fs-app"),id);
  };
  const transmit=async text=>{
    if(!await p.isVisible("#fs-type-in"))await p.click('[data-inmode="type"]');
    await p.fill("#fs-type-in",text);
    await p.click("#fs-type-form button[type=submit]");
  };
  const send=async text=>{
    await transmit(text);
    const attempt=await p.evaluate(()=>window.__rd.state.attempts.at(-1));
    assert.equal(attempt?.score,100,JSON.stringify({text,attempt}));
  };
  await p.goto(url);
  await p.click("#find-situation");
  const search=p.locator("#situations-search");
  assert.ok(await search.evaluate(el=>document.activeElement===el));
  for(const [key,first] of [["0","ramp"],["1","student-pilot"]]){
    await p.click('[data-first="'+key+'"]');
    assert.equal(await p.locator(".rd-case:visible").count(),3);
    assert.equal(await p.locator(".rd-case-study:visible").first().getAttribute("href"),"?training=study&case="+first);
    await p.click("#start-set");
    await p.waitForSelector("#fs-exit");
    assert.equal(await p.evaluate(()=>window.__rd.meta.id),"radio-"+first);
    await p.click("#fs-exit");
    await search.waitFor();
    await p.click("#clear-search");
  }
  await search.fill("Do I have to say Skyhawk?");
  assert.match(await p.innerText(".rd-definition:visible"),/last three alone/);
  assert.ok(await p.isVisible('[data-situation="radio-last-three"]'));
  await screenFits();
  await search.fill("What does roger mean?");
  assert.match(await p.innerText(".rd-definition:visible"),/whole transmission/);
  assert.ok(await p.isVisible('[data-situation="radio-following-unavailable"]'));
  await screenFits();
  await search.fill("crosswind departure");
  assert.equal(await p.locator(".rd-definition:visible").count(),0);
  assert.equal(await p.locator(".rd-case:visible").count(),find("crosswind departure").length);
  await p.selectOption("#situations-field","KSQA");
  await screenFits();
  await search.fill("crosswind departure southeast");
  await p.click('[data-situation="radio-crosswind-departure"]');
  await go("crosswind-departure-0");
  await p.click("#fs-hint-btn");
  const help=await p.innerText("#fs-call-help");
  assert.match(help,/left crosswind/i);
  assert.match(help,/southeast/i);
  assert.doesNotMatch(help,/right crosswind|northeast/i);
  await screenFits();
  await p.click("#fs-exit");
  await search.waitFor();
  assert.equal(await search.inputValue(),"crosswind departure southeast");
  assert.equal(await p.inputValue("#situations-field"),"KSQA");
  await search.fill("no such call");
  assert.equal(await p.locator(".rd-case:visible").count(),0);
  assert.ok(!await p.isVisible("#start-set"));
  await p.click("#clear-search");
  assert.equal(await p.locator(".rd-case:visible").count(),practiceCases.length);
  await p.selectOption("#situations-topic","compare-Crosswind");
  assert.equal(await p.locator(".rd-case:visible").count(),3);
  assert.match(await p.innerText(".rd-compare-question"),/staying in the pattern/);
  await screenFits();
  await p.click("#start-set");
  await p.waitForSelector("#fs-exit");
  assert.ok(["radio-crosswind","radio-crosswind-departure","radio-crosswind-request"].includes(
    await p.evaluate(()=>window.__rd.meta.id)));
  await p.click("#fs-exit");
  await search.waitFor();
  assert.equal(await p.inputValue("#situations-topic"),"compare-Crosswind");
  await p.click("#clear-search");
  assert.ok(!await p.isVisible(".rd-compare-question"));
  await p.click('[data-library="6"]');
  const term=p.locator(".rd-slang-sec input");
  const guideTopic=p.locator(".rd-slang-sec select");
  await term.fill("Go ahead");
  assert.ok(await p.isVisible('[data-guide-practice="radio-flight-following"]'));
  assert.match(await p.innerText(".rd-definition:visible"),/turn to speak/);
  await screenFits();
  await guideTopic.selectOption("Pattern");
  await term.fill("base");
  const firstTwo=await p.locator(".rd-slang-grid [data-guide-practice]:visible").evaluateAll(rows=>rows.slice(0,2).map(row=>row.dataset.guidePractice));
  assert.deepEqual(firstTwo,["radio-base","radio-base-report"]);
  await guideTopic.selectOption("Tower");
  await term.fill("luaw");
  assert.ok(await p.isVisible('[data-guide-practice="radio-lineup"]'));
  await screenFits();
  await term.fill("last 3");
  const short=p.locator('[data-guide-practice="radio-last-three"]');
  assert.ok(await short.isVisible());
  const card=short.locator("xpath=ancestor::article");
  const example=card.locator(".rd-slang-reply");
  assert.match(await card.locator(".rd-guide-cue span").first().innerText(),/^Two Sierra Papa,/i);
  assert.match(await example.innerText(),/Two Sierra Papa/i);
  assert.doesNotMatch(await example.innerText(),/Skyhawk/i);
  await example.locator('[data-rterm="cleared for takeoff"]').click();
  await p.evaluate(()=>window.dispatchEvent(new Event("scroll")));
  assert.match(await p.innerText(".rd-pop:visible"),/authorizes takeoff/);
  await p.keyboard.press("Escape");
  assert.ok(await p.isHidden(".rd-pop"));
  await p.click("#audio-open");
  await p.fill("#rd-cs-tail","N316MF");
  await p.locator("#rd-cs-tail").blur();
  assert.match(await example.innerText(),/Six Mike Foxtrot/i);
  await short.click();
  await go("last-three-0");
  if(!await p.isVisible("#fs-call-help"))await p.click("#fs-hint-btn");
  assert.ok(await p.isVisible("#hear-registration"));
  assert.match(await p.innerText("#fs-call-help"),/November Three One Six Mike Foxtrot/);
  assert.equal(await p.locator("#hear-short").count(),0);
  await p.click("#fs-next-call");
  await go("last-three-1");
  assert.equal(await p.locator("#hear-registration").count(),0);
  assert.match(await p.evaluate(()=>window.__rd.state.lastAtc.text),/^November Three One Six Mike Foxtrot,/);
  assert.equal(await p.locator("#hear-short").count(),0);
  await p.click("#fs-next-call");
  await go("last-three-2");
  assert.match(await p.evaluate(()=>window.__rd.state.lastAtc.text),/^Six Mike Foxtrot,/);
  if(!await p.isVisible(".fs-atc-txt"))await p.click("#fs-toggletxt");
  const phrase=p.locator('.fs-atc-txt [data-rterm="cleared for takeoff"]');
  await phrase.click();
  assert.equal(await phrase.getAttribute("aria-expanded"),"true");
  assert.match(await p.innerText(".rd-pop:visible"),/authorizes takeoff/);
  await p.keyboard.press("Escape");
  assert.ok(await p.isHidden(".rd-pop"));
  assert.equal(await p.evaluate(()=>window.__rd.step.id),"last-three-2");
  await p.click("#fs-hint-btn");
  await p.locator("#hear-short").waitFor();
  assert.match(await p.innerText("#fs-call-help"),/Six Mike Foxtrot/i);
  await p.click("#fs-prev-call");
  await go("last-three-1");
  assert.equal(await p.locator("#hear-short").count(),0);
  await p.click("#fs-next-call");
  await go("last-three-2");
  const beforeRepeat=await p.evaluate(()=>window.__rd.state.attempts.length);
  await transmit("say again, speak slower, six mike foxtrot");
  await p.waitForSelector(".fs-fb");
  assert.match(await p.innerText(".fs-fb"),/0.75×/);
  await go("last-three-2");
  assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),beforeRepeat);
  await send("cleared for takeoff three two six mike foxtrot");
  await p.click("#fs-exit");
  await term.waitFor();
  assert.equal(await term.inputValue(),"last 3");
  assert.equal(await guideTopic.inputValue(),"Tower");
  await p.click('[data-library="4"]');
  await p.fill("#single-list-search","When Tower shortens");
  await p.locator("#single-list details:visible").first().waitFor();
  await p.locator("#single-list .rd-answer:visible").last().click();
  await go("last-three-2");
  assert.ok(await p.evaluate(()=>window.__rd.state.abbrevAllowed));
  assert.equal(await p.locator("#fs-next-call").count(),0);
  await p.click("#fs-exit");
  await p.locator('#single-list [data-call="radio-last-three/last-three-2"]').waitFor();
  assert.equal(await p.inputValue("#single-list-search"),"When Tower shortens");
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.call),"radio-last-three/last-three-2");
  await p.setViewportSize({width:1366,height:768});
  await p.click("#find-situation");
  await p.selectOption("#situations-topic","Departures");
  await search.fill("crosswind departure");
  await p.click("#start-set");
  const finish=async()=>{
    await p.waitForSelector("#fs-app");
    const id=await p.evaluate(()=>window.__rd.meta.id);
    await p.evaluate(()=>document.getElementById("fs-fast").click());
    for(let j=0;j<40;j++){
      await p.waitForSelector('#rd-back-hub,#fs-type-in,[data-inmode=type],#fs-listen-next,#fs-continue-btn,[data-phase="tune"]').catch(async error=>{
        console.error(id,await p.locator("body").innerText(),errors);
        throw error;
      });
      if(await p.isVisible('[data-phase="tune"]')){
        const channel=await p.evaluate(()=>window.__rd.step.freqKey);
        await p.click(`.fs-freq[data-fkey="${channel}"]`);
        continue;
      }
      if(await p.isVisible("#fs-continue-btn")){
        await p.click("#fs-continue-btn");
        continue;
      }
      if(await p.isVisible("#rd-back-hub"))break;
      const step=await p.evaluate(()=>window.__rd.step);
      if(step.kind==="listen")await p.click("#fs-listen-next");
      else await send(step.hint);
      await p.waitForFunction(key=>document.getElementById("rd-back-hub") || window.__rd.step?.id!==key,step.id);
    }
    await p.locator(".rd-debrief").waitFor();
    return id;
  };
  const set=new Set();
  for(let i=1;i<=3;i++){
    const id=await finish();
    assert.ok(find("crosswind departure").includes(id) && !set.has(id));
    set.add(id);
    assert.equal(await p.locator("#rd-variation").count(),0);
    await p.locator(".rd-call-why").waitFor();
    assert.match(await p.innerText(".rd-debrief"),new RegExp("Practice set · "+i+" of 3","i"));
    if(i!==3)await p.click("#rd-next-m");
  }
  assert.ok(!await p.isVisible("#rd-next-m"));
  await p.click("#rd-back-hub");
  await search.waitFor();
  assert.equal(await p.inputValue("#situations-topic"),"Departures");
  assert.equal(await search.inputValue(),"crosswind departure");
  assert.equal(await p.locator(".rd-case-status.done:visible").count(),3);
  await screenFits();

  // Rehearse the clearance the pilot actually heard. The weather is
  // randomized at launch, and the earlier exchange unlocked the short ID.
  await p.evaluate(()=>{Math.random=()=>.95});
  await p.click("#clear-search");
  await p.click('[data-situation="radio-wind-check"]');
  await go("wind-check-1");
  await p.click("#fs-next-call");
  await go("wind-check-2");
  await p.click("#fs-next-call");
  await go("wind-check-3");
  const readback=()=>p.evaluate(()=>{
    const {state,step}=window.__rd;
    return {node:state.nodeId,tail:state.aircraft.tail,atc:state.lastAtc.text,short:state.abbrevAllowed,hint:step.hint};
  });
  const heard=await readback();
  assert.match(heard.atc,/wind .* at .*cleared to land/i);
  assert.ok(heard.short);
  await p.evaluate(()=>document.getElementById("fs-fast").click());
  await send("cleared to land runway three two six mike foxtrot");
  if(await p.isVisible("#fs-continue-btn"))await p.click("#fs-continue-btn");
  await p.locator("#rd-back-hub").waitFor();
  await p.evaluate(()=>{Math.random=()=>.01});
  await p.locator(".rd-prefs summary").last().click();
  await p.locator("[data-repeat]").last().click();
  await go("wind-check-3");
  assert.deepEqual(await readback(),heard);
  await p.click("#fs-reset");
  await p.click("#confirm-reset");
  await go("wind-check-3");
  assert.deepEqual(await readback(),heard);
  await p.setViewportSize({width:375,height:744});
  await p.goto(new URL("?flight=sqf-first-flight",url).href);
  assert.equal(await finish(),"sqf-first-flight");
  const next=await p.innerText("#rd-next-m");
  await screenFits();
  assert.match(await p.innerText("#rd-variation"),/Crosswind departure to the southeast/);
  await p.click("#rd-variation");
  assert.equal(await finish(),"radio-crosswind-departure");
  assert.equal(await p.locator("#rd-variation").count(),0);
  assert.equal(await p.innerText("#rd-next-m"),next.replace("Next ·","Next flight ·"));
  await p.click("#rd-next-m");
  await p.waitForSelector("#fs-app");
  assert.equal(await p.evaluate(()=>window.__rd.meta.id),course[1].id);
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")));
  assert.ok(saved.missions["sqf-first-flight"].done && saved.missions["radio-crosswind-departure"].done);
  assert.deepEqual(errors,[]);
  console.log("Phrase search, personalized examples, abbreviated calls, single calls and 3-situation set passed.");
}finally{await browser.close()}
