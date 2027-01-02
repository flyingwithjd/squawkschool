// Revisit a later page and work through a backlog without breaking the
// review interval. Use real controls and the same store as ordinary study.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { historyFor } from "./study-fixture.mjs";
import { QUESTIONS, secKey } from "../data/index.js";
import { CORE } from "../data/core.js";
const core = new Set(CORE.flatMap(c=>c.qs));
const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try {
  for (const [width,height] of [[320,640],[390,844],[820,1024],[1366,860]]) {
    const page = await browser.newPage({viewport:{width,height},isMobile:width<1024,hasTouch:width<1024,reducedMotion:"reduce"});
    const errors = [];
    page.setDefaultTimeout(6500);
    page.on("pageerror", e=>errors.push(e.message));
    const state = historyFor({lessons:["gl1"],answers:110,miss:110});
    // Extra-practice misses keep their own per-question schedule.
    const ids = Object.keys(state.items).filter(id=>!core.has(id)).slice(0,60);
    for (const id of Object.keys(state.items)) if (!ids.includes(id)) { delete state.items[id]; delete state.blind[id]; }
    const count = new Set(ids.map(id=>secKey(QUESTIONS[id]))).size;
    assert(count>6);
    for (const id of ids.slice(31)) state.items[id].due=Date.now()+10*3600000;
    await page.addInitScript(s=>{
      localStorage.setItem("sqs.access","1");
      if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1",JSON.stringify(s));
    },state);
    const el = s => page.locator(s);
    const go = async route => page.goto(base+"/"+route,{waitUntil:"domcontentloaded"});
    const fits = async () => assert.deepEqual(await page.evaluate(()=>[
      ...document.querySelectorAll(".blind-lesson .prow,.btn,.qhead,.review-note")
    ].filter(n=>n.offsetWidth && n.scrollWidth > n.clientWidth+2).map(n=>n.className)
      .concat(document.documentElement.scrollWidth>innerWidth+1 ? ["page"] : [])),[]);
    await go("");
    assert.equal(await el(".review-status a").innerText(),"Review 20 now");
    await go("blindspots");
    await el(".bl-more").waitFor();
    assert.equal(await el(".blind-lesson .prow:visible").count(),6);
    await el(".bl-more summary").click();
    assert.equal(await el(".blind-lesson .prow:visible").count(),count);
    await fits();
    await el(".bl-more .prow").last().click();
    await el(".bl-where a").waitFor();
    const url = page.url(), target = await el(".bl-where a").getAttribute("href");
    assert(url.endsWith(target.replace("/lesson/","/blindspots/")+"/"));
    await page.reload();
    await el(".bl-where").waitFor();
    assert.equal(await el(".bl-where a").getAttribute("href"),target);
    assert(!/Loading…/.test(await el(".blind-lesson .sec").innerText()));
    await go("blindspots");
    await el("#bl-skip").click();
    const prompts = new Set();
    for (const [index,size] of [20,11].entries()) {
      if(index) await el(".next-btns [data-primary]").click();
      await el(".choice").first().waitFor();
      assert((await el(".qhead").innerText()).includes("0 / "+size));
      for (let i=0;i<size;i++) {
        const prompt = await el(".qtext").innerText();
        assert(!prompts.has(prompt));
        prompts.add(prompt);
        await el(".blind-tag").waitFor();
        await el(".choice").first().click();
        await el(".conf .chip").last().click();
        await el(".verdict [data-primary]").click();
      }
      await el(".quiz-results").waitFor();
      await fits();
    }
    assert.equal(prompts.size,31);
    assert.equal(await el(".next-btns [data-primary]").count(),0);
    const touched = await page.evaluate(()=>Object.entries(JSON.parse(localStorage.getItem("ppg.v1")).items)
      .filter(([,v])=>v.n>1).map(([id])=>id));
    assert.deepEqual(touched.sort(),ids.slice(0,31).sort());
    await go("blindspots");
    await el("#bl-read").waitFor();
    assert.equal(await el("#bl-skip").count(),0);
    await go("blindspots/quiz");
    await el(".sec h2").waitFor();
    assert.match(await el(".sec h2").innerText(),/caught up/);
    assert.equal(await el("#bl-start,.choice").count(),0);
    assert.deepEqual(errors,[]);
    console.log(width+"px",count+" topic links, saved reread, reviews of 20 + 11, 29 waiting protected");
    await page.close();
  }
} finally { await browser.close(); }
