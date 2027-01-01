import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {newCircuit, planCircuit, validCircuit, resumeCircuit, circuitStops, decisionCount} from "../js/core/circuit.js";
import {planFlight} from "../js/core/flight-plan.js";
import {situations} from "../radio/data/situations.js";

assert(!validCircuit({...newCircuit(37)}));
assert(!validCircuit({...newCircuit(),phase:decisionCount}));
assert(!validCircuit({...newCircuit(),answers:[null,"0",...Array(decisionCount-2).fill(null)]}));
assert(!validCircuit({...newCircuit(),v:1,phase:6,answers:Array(6).fill(null)}));
assert.equal(decisionCount,12);
const weatherCases=new Set(), exits=new Set();
const variants = new Set();
for(let r=1;r<=36;r++) for(let seed=0;seed<128;seed++) {
  const lab = newCircuit(r,seed*973723);
  assert(validCircuit(lab));
  const plan = planCircuit(lab);
  assert.deepEqual(plan,planCircuit(JSON.parse(JSON.stringify(lab))));
  assert.equal(Math.abs(plan.other-r),18);
  assert.equal((plan.wind-plan.angle+360)%360, r*10%360);
  assert.equal(plan.steps.length,6);
  const full = planFlight(lab);
  assert.deepEqual(full,planFlight(JSON.parse(JSON.stringify(lab))));
  assert.equal(full.steps.length,decisionCount);
  const saved = {...lab,v:1,phase:seed%7,answers:plan.steps.map(step=>step.correct)};
  const upgraded=resumeCircuit(saved);
  assert(validCircuit(upgraded));
  assert.equal(upgraded.phase,circuitStops[saved.phase]??0);
  circuitStops.forEach((index,i)=>{
    assert.equal(full.steps[index].stop,i);
    assert.equal(upgraded.answers[index],full.steps[index].correct);
    assert.deepEqual(full.steps[index].options,plan.steps[i].options);
  });
  const wx=full.weather;
  assert.equal(wx.wind, String(plan.wind||360).padStart(3,"0")+String(plan.kt).padStart(2,"0")+"KT");
  assert.equal(wx.hold,wx.ceiling<3000 || wx.sm<6);
  assert(wx.groups.some(([code])=>/^(BKN|OVC)/.test(code)&&Number(code.slice(3))*100===wx.ceiling));
  const fuel=full.steps[3];
  assert.equal(fuel.options[fuel.correct],`${1+full.burn*(1+full.minutes/60)} gal`);
  weatherCases.add([wx.sm,wx.ceiling].join("/"));
  exits.add(full.clear);
  for(const step of full.steps) {
    assert.equal(new Set(step.options).size,3);
    assert(step.options[step.correct]);
    if(step.radio) assert(situations.some(s=>s.id==="radio-"+step.radio && s.airportId==="KSQF"));
  }
  variants.add(plan.conflict+plan.fault);
}
assert.equal(variants.size,6);
assert.equal(weatherCases.size,5);
assert.equal(exits.size,2);
console.log("4,608 repeatable flights across 36 runway directions, including legacy save migration");

const {chromium}=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
const home=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
try {
  for(const [width,height] of [[390,844],[1366,850],[768,1024],[320,568]]) {
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:width===320?"reduce":"no-preference"});
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    p.on("console",m=>{if(m.type()==="error" && m.text().includes("viz failed"))errors.push(m.text())});
    p.setDefaultTimeout(14000);
    // Exercise the mocked device voice without waiting for real recordings.
    await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
    await p.addInitScript(()=>{
      localStorage.setItem("sqs.access","1");
      if(!localStorage.getItem("sqs.radio.v1"))localStorage.setItem("sqs.radio.v1",JSON.stringify({runways:{field:30,tower:14},inputMode:"type"}));
      speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
    });
    const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).lab);
    const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url()+" overflow at "+width);
    await p.goto(home+"/");
    await p.locator('main a[href="/flight"]').first().click();
    await p.selectOption("#lab-mode","classic");
    await p.selectOption("#lab-runway","36");
    const lab=await read(), plan=planFlight(lab);
    assert.equal(lab.runway,36);
    await p.evaluate(()=>document.fonts.ready);
    const optionOffset=()=>p.locator(".lab-options").evaluate(el=>el.offsetTop);
    const origin=await optionOffset();
    await p.click('[data-token="3"]');
    assert.equal(await optionOffset(),origin,"Decoding wind must not shift the answers");
    assert.match(await p.locator(".lab-meaning").innerText(),new RegExp(`${plan.wind||360}° true at ${plan.kt} knots`));
    await p.reload();
    await p.waitForSelector('[data-token="3"][aria-pressed="true"]');
    await p.click('[data-token="3"]');
    for(let i=0;i<decisionCount;i++) {
      const step=plan.steps[i];
      assert.equal(await p.locator(".lab-task h2").innerText(),step.title);
      await fits();
      assert.deepEqual(await p.locator(".lab-options button").evaluateAll(btns=>btns.map(b=>b.lastChild.textContent)),step.options);
      if(width===1366 || width===390) {
        await p.click(".lab-practice summary");
        const visual = await p.waitForSelector("#lab-model .viz");
        const integrated = await visual.evaluate(el => {
          const style = getComputedStyle(el);
          const summary = el.closest("details").querySelector("summary");
          return style.borderWidth === "0px" && style.borderRadius === "0px" && style.margin === "0px"
            && Math.abs(el.getBoundingClientRect().top - summary.getBoundingClientRect().bottom) < 1;
        });
        assert(integrated, "Flight Lab should have a single frame at " + width + "px, phase " + i);
        await fits();
        if (i!==0) {
          await p.click(".lab-practice summary");
          await p.waitForSelector("#lab-model .viz",{state:"detached"});
        }
      }
      const chosen=(step.correct+(step.stop===1?1:0))%3;
      // Capture at activation so Playwright's own scroll to the control
      // doesn't count against the page. Rebuilding the chart loses state.
      const choice=p.locator(`[data-option="${chosen}"]`);
      await choice.evaluate(btn=>btn.addEventListener("click",()=>{
        window.labBefore={btn, y:scrollY, top:btn.getBoundingClientRect().top,
          chart:document.querySelector(".lab-chart"), viz:document.querySelector("#lab-model .viz")};
      },{once:true}));
      if(i===1) await choice.press("Enter");
      else if(width<900) await choice.tap();
      else await choice.click();
      const stable = await p.evaluate(async()=>{
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const {btn,y,top,chart,viz}=window.labBefore;
        return btn.isConnected && btn.disabled && chart.isConnected && (!viz || viz.isConnected) &&
          Math.abs(scrollY-y)<1 && Math.abs(btn.getBoundingClientRect().top-top)<1;
      });
      assert(stable,`Answer shifted or replaced the task at ${width}px, decision ${i+1}`);
      assert.equal(await p.locator(".lab-answer strong").textContent(),step.stop===1?"Review this decision":"Correct");
      assert.equal((await read()).answers[i],chosen);
      if(i===1) {
        await p.keyboard.press("Tab");
        assert(await p.locator("#lab-next").evaluate(b=>{
          const r=b.getBoundingClientRect(), nav=document.querySelector(".nav");
          const footer=getComputedStyle(nav).position==="fixed"?nav.getBoundingClientRect().top:innerHeight;
          return b===document.activeElement && r.top>=document.querySelector(".top").getBoundingClientRect().bottom && r.bottom<=footer;
        }),"The next Tab stop should be visible above the bottom navigation");
        await p.click(".lab-position button");
        assert.equal((await read()).phase,0);
        assert.equal(await p.locator(".lab-options button:disabled").count(),3);
        await p.click("#lab-next");
        assert.equal((await read()).phase,i);
      }
      if(step.stop===1) {
        await p.reload();
        await p.waitForSelector(".lab-answer");
        await p.click('.lab-links a[href*="radio/"]');
        await p.waitForFunction(()=>window.__rd?.meta.fromLab);
        assert.deepEqual(await p.evaluate(()=>[window.__rd.meta.id,window.__rd.airport.defaultWind.dir]),["radio-wait",360]);
        await p.click("#fs-exit");
        await p.waitForSelector(".lab-answer");
        assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")).runways.field),30);
        assert.equal((await read()).answers[i],chosen);
      }
      if(step.stop===2 || width===1366) {
        await p.click(`.lab-links a[href="/lesson/${step.lessonId}"]`);
        if(step.stop!==undefined || step.panel==="exit") {
          await p.click(".sec .lesson-extras > summary");
        }
        if(step.stop===undefined) {
          await p.waitForSelector(".sec");
          if(step.panel==="exit") {
            // The holding-position lesson links to taxi, even when opened on exit.
            await p.click('.sec a[href="/flight/1"]');
            await p.waitForSelector(".lab-answer");
            assert.equal((await read()).phase,circuitStops[1]);
            await p.click("#page-back");
            await p.waitForSelector(".sec");
          }
          await p.click("#page-back");
        } else await p.click(`.sec a[href="/flight/${step.stop}"]`);
        await p.waitForSelector(".lab-answer");
        assert.equal((await read()).phase,i);
      }
      await p.click("#lab-next");
    }
    assert.match(await p.locator(".lab-summary h2").textContent(),/11 of 12/);
    await fits();
    await p.click('.lab-summary [data-phase="1"]');
    assert.equal(await p.locator(".lab-options button:disabled").count(),3);
    await p.click("#lab-next");
    await p.click("#lab-again");
    assert.deepEqual((await read()).answers,Array(decisionCount).fill(null));
    assert.deepEqual(errors,[]);
    console.log(width,"decision flow, debrief, persistence, lesson and radio return OK");
    await p.close();
  }
} finally { await browser.close(); }
