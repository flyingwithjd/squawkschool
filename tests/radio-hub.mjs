import {createRequire} from "module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
import {practiceCases as situations,linkedPractice} from "../radio/data/school.js";
// Linked situations keep the runway and traffic side they were written
// for. Other easy encounters still use Butler County or Liberty.
const easyField=(id,standard)=>linkedPractice.find(m=>m.id===id && m.levels.includes("easy"))?.airportId || standard;
const home=new URL("radio/", process.env.BASE || "http://127.0.0.1:8765/").href;
try {
 const p=await b.newPage();
 const errors=[];
 p.on("pageerror",e=>{errors.push(e);console.error(e)});
 p.setDefaultTimeout(5500);
 // Exercise the mocked device voice without waiting for real recordings.
 await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
 await p.addInitScript(()=>{
   localStorage.setItem("sqs.access","1");
   if(!localStorage.getItem("sqs.radio.v1")) localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N831FW",inputMode:"type",light:true,runways:{field:21,tower:35}}));
   speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
   Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied=text}}});
 });
 const nav=()=>p.locator("#top a, #activity-list a").evaluateAll(links=>links.map(a=>[a.innerText,a.href]));
 const current=()=>p.locator('[data-nav].on[aria-current="page"]').evaluateAll(links=>links.map(a=>a.dataset.nav));
 for(const width of [1366,768,390,320]) {
   await p.setViewportSize({width,height:width<700?844:960});
   await p.goto(home);
   await p.waitForSelector("#random-situation");
   await p.evaluate(()=>document.fonts.ready);
   await p.waitForSelector(".rd-asr[data-phase=needed]");
   assert.ok(await p.isHidden("#rd-settings"));
   assert.equal(await p.locator("#pilot-asr").count(),1);
   assert.equal(await p.locator("#lighting,#haze").count(),0);
   const download=await p.locator("#pilot-asr").boundingBox();
   assert.ok(download.height>=44 && download.x>=0 && download.x+download.width<=width);
   assert.ok(download.y+download.height<=(width<700?568:760),"Voice setup is visible before scrolling");
   const level=p.getByRole("combobox",{name:"Scenario difficulty"});
   assert.equal(await level.count(),1);
   assert.deepEqual(await level.locator("option").allTextContents(),["Easy","Medium","Hard"]);
   assert.equal(await level.inputValue(),"easy");
   const nextTitle=await p.innerText("#next-title");
   await level.selectOption("hard");
   assert.equal(await p.getAttribute("[data-realism=learn]","aria-pressed"),"true");
   assert.match(await p.innerText("#rd-level-desc"),/revised clearances/);
   await p.click("[data-realism=practice]");
   assert.equal(await level.inputValue(),"hard");
   assert.equal(await p.innerText("#next-title"),nextTitle);
   await p.reload();
   assert.equal(await level.inputValue(),"hard");
   assert.equal(await p.getAttribute("[data-realism=practice]","aria-pressed"),"true");
   await p.click("[data-realism=learn]");
   await level.selectOption("easy");
   const radioNav=await nav();
   assert.deepEqual(await current(),["radio"]);
   assert.ok(await p.locator("#activities.active").isVisible());
   await p.click("#top .brand");
   await p.waitForSelector('#main[data-page="home"]');
   assert.deepEqual(await current(),["home"]);
   await p.click('#activities');
   await p.click('#activity-list [data-nav="flight"]');
   await p.waitForSelector('#main[data-page="flight"]');
   assert.deepEqual(await current(),["flight"]);
   assert.deepEqual(await nav(),radioNav);
   await p.click('#activities');
   await p.click('#activity-list [data-nav="radio"]');
   await p.waitForSelector("#random-situation");
   assert.deepEqual(await p.locator("[data-stage] strong").allTextContents(),
     ["Butler County","Twin Star","Liberty Municipal","Squawk Regional","Squawk International","Twin Star ↔ Regional"]);
   assert.equal(await p.inputValue("#rd-cs-tail"),"N831FW");
   assert.ok(await p.isHidden("#school-course"));
   assert.ok(await p.isHidden("#rd-cs-rand"));
   assert.equal(await p.locator("a[href='?training=study']").count(),1);
   assert.equal(await p.locator(".rd-paths > *").count(),4);
   assert.equal(await p.locator("a[href='?training=frequency']").count(),1);
   await p.click("#audio-open");
   assert.ok(await p.isVisible("#rd-cs-rand"));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.click("#settings-done");
   await p.click("#choose-flight");
   assert.deepEqual(await p.locator("[data-mission]:visible").evaluateAll(list=>list.map(el=>el.dataset.mission)),
     ["sqf-first-flight","sqf-pattern-first","sqf-dep","county-go-around"]);
   await p.locator("#choose-stage").selectOption("trip",{force:true});
   assert.deepEqual(await p.locator("[data-mission]:visible").evaluateAll(list=>list.map(el=>el.dataset.mission)),
     ["field-to-regional","regional-to-twin"]);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.locator("#choose-stage").selectOption("KSQA",{force:true});
   const share=p.locator("[data-share=sqf-pattern-first]");
   await p.waitForTimeout(400);
   await p.screenshot({path:"/tmp/hub"+width+".png"});
   await p.locator(".rd-flight-row").first().screenshot({path:"/tmp/row"+width+".png"});
   await share.click();
   const url=home+"?flight=sqf-pattern-first";
   assert.equal(await p.evaluate(()=>window.copied),url);
   await share.focus();
   await p.keyboard.press("Enter");
   assert.ok(await p.locator("#school-course").isVisible());
   await p.click("#rd-collapse");
   assert.equal(await p.evaluate(()=>document.activeElement.id),"choose-flight");
   assert.ok(await p.locator("#random-situation").isVisible());
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.click("[data-tab='7']");
   assert.equal(await p.locator(".rd-case:visible").count(),situations.length);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 // Check the roster through a page reload, a saved flight and an explicit restart.
 await p.goto(home+"?flight=sqr-pattern-slang");
 await p.waitForSelector("#fs-exit");
 const roster=()=>p.evaluate(()=>window.__rd.state.controllers);
 const assigned=await roster();
 assert.equal(assigned.tower,"Jeffrey");
 assert.equal(new Set(Object.values(assigned)).size,4);
 await p.click("#fs-exit");
 await p.goto(home);
 await p.click("#launch");
 await p.waitForSelector("#fs-exit");
 assert.equal(await p.evaluate(()=>window.__rd.meta.id),"sqr-pattern-slang");
 assert.deepEqual(await roster(),assigned);
 await p.click("#fs-reset");
 await p.click("#confirm-reset");
 assert.deepEqual(await roster(),assigned);
 await p.goto(home+"?flight=sqf-pattern-first");
 await p.waitForSelector("#fs-exit");
 assert.ok(await p.locator("#top").isHidden());
 await p.click("#fs-exit");
 await p.selectOption("#random-scope","nontowered");
 await p.click("#random-situation");
 await p.waitForSelector("#fs-dock");
 const first=await p.evaluate(()=>window.__rd.meta.id);
 assert.equal(await p.evaluate(()=>window.__rd.airport.id),easyField(first,"KSQA"));
 const firstTail=await p.innerText(".fs-radio-tail");
 assert.notEqual(firstTail,"N831FW");
 const finish=async()=>{
   for(let k=0;k<32;k++) {
     if(await p.locator(".rd-debrief").count())break;
     const step=await p.evaluate(()=>window.__rd.step);
     if(step.freqKey && !await p.locator('[data-fkey="'+step.freqKey+'"].on').count())await p.click('[data-fkey="'+step.freqKey+'"]');
     if(step.kind==="listen"){if(await p.isVisible("#fs-listen-next"))await p.click("#fs-listen-next")}
     else if(step.kind!=="taxi"){
       assert.ok(await p.isVisible("#hear-example"));
       await p.click("#hear-example");
       if(!await p.isVisible("#fs-type-in"))await p.click("[data-inmode=type]");
       await p.fill("#fs-type-in",step.hint);
       await p.click("#fs-type-form button");
       if(await p.locator("#fs-continue-btn").count())await p.click("#fs-continue-btn");
     }
     await p.waitForFunction(id=>document.querySelector(".rd-debrief,.fs-action-bar #fs-skip-anim") || window.__rd.step?.id!==id,step.id);
     if(await p.evaluate(id=>window.__rd.step?.id===id && window.__rd.state.moving,step.id))await p.click(".fs-action-bar #fs-skip-anim");
     await p.waitForFunction(id=>document.querySelector(".rd-debrief")||window.__rd.step?.id!==id,step.id);
   }
   await p.waitForSelector(".rd-debrief");
   assert.deepEqual(await current(),["radio"]);
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")).resume.id),"sqf-pattern-first");
 };
 assert.ok(await p.evaluate(()=>window.__rd.run.steps.filter(s=>s.evalSpec).length>=3));
 await finish();
 await p.click("#rd-next-rand");
 const draw=()=>p.evaluate(()=>{
   const {meta,run}=window.__rd;
   const prefs=JSON.parse(localStorage.getItem("sqs.radio.v1"));
   return {id:meta.id,airport:meta.airportId,tail:document.querySelector(".fs-radio-tail").innerText,history:prefs.recentFlights,steps:run.steps.map(s=>s.id)};
 });
 const second=await draw();
 assert.notEqual(second.id,first);
 assert.notEqual(second.tail,firstTail);
 assert.equal(second.airport,easyField(second.id,"KSQA"));
 assert.deepEqual(second.history.slice(-2),[first,second.id]);
 await p.click("#fs-exit");
 await p.reload();
 assert.equal(await p.inputValue("#rd-cs-tail"),"N831FW");
 assert.equal(await p.inputValue("#random-scope"),"nontowered");
 await p.selectOption("#random-scope","towered");
 await p.click("#random-situation");
 await p.waitForSelector("#fs-dock");
 const third=await draw();
 assert.deepEqual(third.history.slice(-3),[first,second.id,third.id]);
 assert.equal(third.airport,easyField(third.id,"KSQM"));
 assert.notEqual(third.tail,second.tail);
 assert.notDeepEqual(third.steps,second.steps);
 await p.click("#fs-reset");
 await p.click("#confirm-reset");
 assert.deepEqual(await draw(),third,"Restart should replay the same flight and leave the deck alone");
 await p.click("#fs-exit");
 await p.click("[data-tab='7']");
 await p.click("[data-situation='radio-blocked']");
 await finish();
 await p.click("#rd-next-m");
 assert.equal(await p.evaluate(()=>window.__rd.meta.id),"radio-searching");
 assert.deepEqual(errors,[]);
 console.log("Share by keyboard and tap, airport progression, randomized callsigns, random and ordered practice, resume passed");
} finally {await b.close()}
