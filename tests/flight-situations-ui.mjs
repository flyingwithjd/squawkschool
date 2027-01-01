import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { situations } from "../js/core/circuit.js";
import { planFlight } from "../js/core/flight-plan.js";

const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
const base=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
try {
  for (const width of [320,390,1280]) {
    const p=await browser.newPage({viewport:{width,height:width===320?568:850},isMobile:width<600,hasTouch:width<600,reducedMotion:"reduce"});
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    p.on("console",m=>{if(m.type()==="error" && m.text().includes("viz failed")) errors.push(m.text())});
    p.setDefaultTimeout(7500);
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    await p.goto(base+"/flight");
    const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).lab);
    const select=p.locator("#lab-mode");
    assert.equal(await select.inputValue(),"shuffle");
    await p.evaluate(()=>document.fonts.ready);
    const practices = new Set();
    for (const [mode] of situations) {
      await select.selectOption(mode);
      const initial=await read();
      assert.equal(initial.mode,mode);
      const {steps}=planFlight(initial);
      for (const [i,s] of steps.entries()) {
        const key=width+" / "+mode+" / "+s.title;
        const ui=await p.evaluate(()=>({
          title:document.querySelector(".lab-task h2").textContent,
          prompt:document.querySelector(".lab-task > p").innerText,
          options:Array.from(document.querySelectorAll("[data-option]"),e=>e.lastChild.textContent),
          note:document.querySelector(".lab-update")?.textContent,
          data:Array.from(document.querySelectorAll(".lab-readings dd"),e=>e.textContent),
          map:Array.from(document.querySelectorAll(".lab-chart svg text"),e=>e.textContent),
          overflow:document.documentElement.scrollWidth>innerWidth+1 ||
            [...document.querySelectorAll(".lab-chart,.lab-options button,.lab-header,.lab-update")].some(e=>e.scrollWidth>e.clientWidth+1)
        }));
        assert.equal(ui.title,s.title,key);
        assert(ui.prompt.includes(s.question),key+" missing question");
        assert.deepEqual(ui.options,s.options,key);
        assert.equal(ui.note,s.note,key);
        assert.deepEqual(ui.data,s.evidence?.rows.map(([,value])=>String(value)) || [], key);
        assert(!ui.overflow, key+" overflow");
        for (const t of s.traffic) assert(ui.map.includes(t.label),key+" missing "+t.label);
        const practice=s.viz.type+"/"+(s.viz.opts?.flow||"");
        if (!practices.has(practice)) {
          practices.add(practice);
          await p.locator(".lab-practice > summary").click();
          await p.waitForSelector("#lab-model .viz");
          assert.deepEqual(errors,[],key);
          await p.locator(".lab-practice > summary").click();
          await p.waitForSelector("#lab-model .viz",{state:"detached"});
        }
        const incorrect=i===4;
        const answer=(s.correct + Number(incorrect))%3;
        await p.locator('[data-option="'+answer+'"]').evaluate(b=>b.click());
        assert.equal(await p.locator("#lab-result").textContent(),incorrect?"Review this decision":"Correct",key);
        assert.equal(await p.locator("#lab-note").textContent(),s.explanation,key);
        assert.equal((await read()).answers[i],answer);
        if (i===4 && mode==="weather") {
          const before=await read();
          p.once("dialog",d=>d.dismiss());
          await select.selectOption("traffic");
          assert.equal(await select.inputValue(),mode);
          assert.deepEqual(await read(),before);
          await p.reload();
          await p.waitForSelector(".lab-answer");
          assert.deepEqual(await read(),before);
          assert.equal(await p.locator("[data-option]:disabled").count(),3);
        }
        const next=p.locator("#lab-next");
        assert(await next.evaluate(b=>{
          const box=b.getBoundingClientRect();
          return b.scrollWidth<=b.clientWidth+1 && box.left>=-1 && box.right<=innerWidth+1 &&
            document.documentElement.scrollWidth<=innerWidth+1;
        }),key+" next button overflows after answering");
        await next.evaluate(b=>b.click());
      }
      assert.equal(await p.locator(".lab-summary h2").textContent(),"11 of 12 correct");
      assert.equal(await p.locator(".lab-row").count(),12);
      assert.deepEqual(errors,[]);
    }
    await p.click("#lab-again");
    const mixed=await read();
    assert.equal(mixed.mode,"shuffle");
    await p.click("#lab-new");
    const next=await read();
    assert.equal(next.round,1);
    assert.equal(next.deck,mixed.deck);
    assert.equal(await p.locator(".lab-options button:enabled").count(),3);
    console.log(width+"px · 84 decisions, "+practices.size+" practices, saved progress, grading, shuffle and debrief passed");
    await p.close();
  }
} finally {await browser.close()}
