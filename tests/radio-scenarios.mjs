import {createRequire} from "module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
try {
 const p=await b.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(4500);
 const errors=[];
 p.on("pageerror",e=>{errors.push(e);console.error(e)});
 // Exercise the mocked device voice without waiting for real recordings.
 await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
 await p.addInitScript(()=>{
   localStorage.setItem("sqs.access","1");
   localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N831FW",light:true}));
   speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
 });
 for (const [flight,branch] of [["regional-to-twin"],["sqr-cold-dep"],["sqr-holdshort-hs1"],["sqr-standby-trap"],["municipal-departure"],["municipal-arrival"],["international-arrival"],["international-hotel"],["international-taxi"],["international-lahso"],["international-correction"],["international-cargo"],["international-alignment"],["international-verify"],["county-go-around"],["twin-departure-gap"],["liberty-full-stop"],["regional-revision"],["sqr-pattern-slang","unable"],["sqf-pattern-first","early intent"],["sqf-pattern-first","low approach"],["sqf-pattern-first","stop and go"],["field-to-regional"],["sqr-arrival","clarify"]]) {
   await p.goto("http://127.0.0.1:8765/radio/?flight="+flight);
   await p.waitForSelector("#fs-dock");
   const seen=[];
   const expected={ "county-go-around":"KSQA","twin-departure-gap":"KSQT","liberty-full-stop":"KSQM","international-correction":"KSQI","international-cargo":"KSQI","international-verify":"KSQI","international-alignment":"KSQI","international-lahso":"KSQI","municipal-departure":"KSQM","municipal-arrival":"KSQM","international-arrival":"KSQI","international-hotel":"KSQI","international-taxi":"KSQI","sqr-arrival":"KSQR","sqf-pattern-first":"KSQA","field-to-regional":"KSQT" };
   assert.equal(await p.evaluate(()=>window.__rd.airport.id),expected[flight]||"KSQR");
   for(let n=0;n<60;n++) {
     if(await p.locator(".rd-debrief").count()) break;
     const st=await p.evaluate(()=>window.__rd.step);
     seen.push(st.id);
     if(st.freqKey && st.kind!=="taxi") await p.locator('[data-fkey="'+st.freqKey+'"]').click();
     if(st.kind==="listen") {
       if(await p.isVisible("#fs-listen-next"))await p.click("#fs-listen-next");
     } else if(st.kind!=="taxi") {
       // The second airport of a cross-country opens a new flight console.
       const type=p.locator("[data-inmode=type]");
       if(await type.getAttribute("aria-pressed")==="false")await type.click();
       let text=st.hint;
       if(branch==="unable" && st.id==="readback-option") text="Unable short approach Skyhawk 831FW";
       if(branch==="early intent"){
         const plan=await p.locator(".fs-plan strong").allInnerTexts().then(lines=>lines[0]);
         if(st.id==="pf-downwind"){
           assert.equal(plan,"Full stop or touch-and-go");
           text=text.replace(", Butler County.",", touch and go, Butler County.");
         }
         if(st.id==="pf-final"){
           assert.equal(plan,"Touch-and-go");
           assert.match(text,/touch and go/i);
         }
         if(st.id==="pf-l1-final")assert.equal(plan,"Full stop or touch-and-go");
       }else if(st.id==="pf-final" && branch)text=text.replace("full stop",branch);
       const say=async t=>{await p.fill("#fs-type-in",t);await p.locator("#fs-type-form button").click()};
       if(branch==="clarify" && st.id==="inbound-approach") {
         await say(text.replace(" at 5,500",""));
         assert.ok(await p.evaluate(()=>window.__rd.state.partial));
         text="5500 Skyhawk 831FW";
       }
       await say(text);
       if(await p.locator("#fs-continue-btn").count()) await p.locator("#fs-continue-btn").click();
     }
     try {
       // A readback can start its own movement or advance into a chain of taxi legs.
       // Skip only this step so the next leg is still observed and checked.
       await p.waitForFunction(id=>document.querySelector(".rd-debrief,.fs-action-bar #fs-skip-anim") || window.__rd.step?.id!==id,st.id);
       if(await p.evaluate(id=>window.__rd.step?.id===id && window.__rd.state.moving,st.id)){
         assert.equal(await p.locator(".fs-taxi-btn,#fs-ptt-btn,#fs-type-in").count(),0,st.id);
         await p.click(".fs-action-bar #fs-skip-anim");
       }
       await p.waitForFunction(id=>document.querySelector(".rd-debrief") || window.__rd.step?.id!==id,st.id);
     }
     catch(e){console.error(flight,st.id,await p.innerText("#fs-dock"));throw e}
     if (flight==="municipal-arrival" && st.id==="initial") {
       assert.equal(await p.evaluate(()=>window.__rd.state.radioLog.filter(x=>x.text==="Aircraft calling Liberty Tower, standby.").length),1);
     }
   }
   assert.ok(await p.locator(".rd-debrief").count());
   if(branch==="unable") assert.ok(seen.includes("normal-base")&&!seen.includes("fly-short-app"));
   if(branch==="stop and go") assert.ok(seen.includes("pf-stopped"));
   if(branch==="early intent")assert.ok(seen.includes("pf-l1-final"));
   if(branch==="low approach") assert.ok(seen.includes("pf-l1-final"));
   if(["international-hotel","international-taxi"].includes(flight))assert.ok(seen.includes("scan-final"));
   if(flight==="international-hotel")assert.ok(seen.includes("taxi-hotel") && seen.includes("november-turn"));
   if(flight==="international-taxi")assert.deepEqual(seen.slice(-10),["crossing-clearance","clear-parallel","center-clearance","kilo-decision","handoff","tower-luaw-call","readback-hold","wait-intersection","lineup-readback","lineup"]);
   if(flight==="regional-to-twin")assert.ok(seen.includes("ack-release")&&seen.includes("awos")&&seen.includes("twin-overhead-7"));
   if(flight==="field-to-regional") assert.ok(seen.includes("following")&&seen.includes("taxi-to-fbo"));
   assert.equal(errors.length,0);
   console.log(flight,branch || "",seen.length,"steps passed");
 }
} finally {await b.close()}
