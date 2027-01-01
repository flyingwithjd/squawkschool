// Exercise frequency changes, pauses, moving traffic and readbacks through
// the real phone controls. Recognition and take quality have separate tests.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {scenarios} from "../radio/data/scenario-lessons.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html";
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]});
const failures=[];
let total=0;
try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  page.setDefaultTimeout(10500);
  page.on("pageerror",e=>failures.push(String(e)));
  await page.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N816CM",type:"Skyhawk",mode:"practice",light:true}));
    // This walkthrough checks navigation and grading with a fast, simulated
    // radio. Fail the audio fetch in this tab so each constituent word and
    // its retry do not queue thousands of Playwright network round trips.
    const originalFetch=window.fetch.bind(window);
    window.fetch=(resource,options)=>{
      const path=new URL(resource.url??resource,location.href).pathname;
      if(path.includes("/radio/audio/")&&/\.(?:mp3|ogg)$/.test(path))
        return Promise.reject(new TypeError("Test uses device speech"));
      return originalFetch(resource,options);
    };
    // WebKit may recreate the speechSynthesis wrapper between calls.
    // Install the fake on window for the entire life of this document.
    const voices=Array.from({length:7},(_,i)=>({lang:"en-US",name:"Test speaker "+i}));
    Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class {constructor(text){this.text=text}}});
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>voices,cancel(){},
      speak(u){u.onstart?.();setTimeout(()=>u.onend?.(),10)}
    }});
  });
  const items=scenarios;
  for(const item of items){
    if(process.argv.length>2 && !process.argv.slice(2).includes(item.id))continue;
    try{
      await page.goto(home+"?flight="+item.meta.id);
      await page.waitForSelector("#fs-app");
      await page.locator('#fs-fast[aria-pressed="false"]').evaluate(e=>e.click());
      let last,answered=0;
      const expected=await page.evaluate(()=>window.__rd.run.steps.filter(x=>x.evalSpec).length);
      for(let i=0;i<=expected;i++){
        const task=await page.waitForFunction(previous=>{
          const {state,step,airport}=window.__rd;
          if(state.finished)return {finished:true,marks:state.attempts.map(a=>a.score)};
          if(document.documentElement.scrollWidth>innerWidth+1)throw Error("Horizontal overflow at "+step.id);
          if(state.waitingForContinue||state.moving||step.id===previous){
            document.getElementById("fs-skip-anim")?.click();
            document.getElementById("fs-continue-btn")?.click();
            return false;
          }
          if(step.freqKey&&state.activeFreq!==airport.freqs[step.freqKey]?.freq){
            const tuner=document.querySelector('[data-fkey="'+step.freqKey+'"]');
            if(!tuner)throw Error("Missing "+step.freqKey+" control");
            tuner.click();
            return false;
          }
          if(step.kind==="listen"){
            const b=document.getElementById("fs-listen-next");
            if(b?.textContent.includes("Play call"))b.click();
            else if(step.freqKey==="atis" && b && !b.disabled){
              const letter=step.broadcast.text.match(/information (\w+)/i)?.[1];
              const next=window.__rd.run.steps[state.stepIdx+1];
              if(!letter || !next.hint.includes("information "+letter))throw Error("ATIS did not match");
              b.click();
            }
            if(step.pauseMs && document.getElementById("fs-ptt-btn"))throw Error("PTT during stand by");
            return false;
          }
          if(!step.evalSpec)return false;
          return {id:step.id,example:step.hint,node:state.nodeId};
        },last);
        const s=await task.jsonValue();
        if(s.finished){
          assert.equal(s.marks.length,expected);
          assert.ok(s.marks.every(x=>x===100),JSON.stringify(s));
          break;
        }
        if(!await page.isVisible("#fs-type-in"))await page.click('[data-inmode="type"]');
        await page.fill("#fs-type-in",s.example);
        await page.click("#fs-type-form button[type=submit]");
        answered++;
        last=s.id;
      }
      assert.equal(answered,expected);
      assert.equal(await page.evaluate(()=>window.__rd.state.finished),true);
      // Open each example in place. This must use the actual flight and
      // preserve the attempt, including its callsign and traffic.
      await page.waitForSelector(".rd-debrief");
      assert.equal(await page.locator("[data-study]").count(),answered);
      for(let k=0;k<answered;k++){
        await page.locator("#rd-attempt-"+k+" summary").evaluate(e=>e.click());
        await page.locator('[data-study="'+k+'"]').evaluate(e=>e.click());
        await page.waitForSelector(".sc-review .sc-art",{timeout:3200});
        const display=await page.evaluate(()=>{
          const card=document.querySelector(".sc-review");
          return {
            active:document.querySelectorAll(".sc-review").length,
            text:card.querySelector("#sc-answer p").textContent,
            id:card.querySelector(".sc-strip").textContent,
            fits:document.documentElement.scrollWidth<=innerWidth+1
          };
        });
        assert.equal(display.active,1);
        assert.ok(display.fits,"Overflow in debrief "+k);
        assert.ok(display.text.length>8);
        assert.match(display.id,/816CM/);
      }
      await page.locator('[data-study][aria-expanded="true"]').evaluate(e=>e.click());
      assert.equal(await page.locator(".sc-review").count(),0);
      total+=answered;
    }catch(e){
      const state=await page.evaluate(()=>{
        const r=window.__rd;
        const s=r?.state;
        return {step:r?.step?.id,freq:s?.activeFreq,feedback:s?.feedback?.title,marks:s?.attempts.map(a=>a.score),
          moving:s?.moving,waiting:s?.waitingForContinue,speaking:s?.pendingExchange?.speaking,
          busy:s?.pendingExchange?.busy,button:document.getElementById("fs-continue-btn")?.textContent};
      }).catch(()=>[]);
      console.error(item.id,e.message.slice(0,200),state);
      failures.push(item.id);
    }
  }
  assert.deepEqual(failures,[]);
  console.log(total,"student calls completed on the phone layout with frequency changes, traffic and inline review.");
}finally{await browser.close()}
