// Short practice, previews, timing and rereading from the actual result.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {historyFor} from "./study-fixture.mjs";
import {QUESTIONS, secKey} from "../data/index.js";
const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try {
  for (const [width,height] of [[320,640],[390,844],[768,1024],[1024,768],[1366,890]]) {
    const page = await browser.newPage({viewport:{width,height},isMobile:width<1200,hasTouch:width<1200,reducedMotion:"reduce"});
    const errors = [];
    page.setDefaultTimeout(6500);
    page.on("pageerror",e=>errors.push(e.message));
    const state = historyFor({lessons:["gl1"],answers:7,miss:7,kt:true});
    const [first,...waiting] = Object.keys(state.items);
    for (const id of waiting) state.items[id].due = Date.now()+11*3600000;
    await page.addInitScript(s=>{
      Math.random=()=>.999999;
      localStorage.setItem("sqs.access","1");
      if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1",JSON.stringify(s));
    },state);
    const go = route=>page.goto(base+"/"+route,{waitUntil:"domcontentloaded"});
    const el = selector=>page.locator(selector);
    const read = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
    const fits = async () => assert.deepEqual(await page.evaluate(()=>[
      ...document.querySelectorAll(".timed-card,.timed-history,.btn,.qhead,.qright,.q-clock,.qend,.q-count")
    ].filter(n=>n.offsetWidth && n.scrollWidth > n.clientWidth+2).map(n=>n.className)
      .concat(document.documentElement.scrollWidth>innerWidth+1 ? ["page"] : [])),[]);
    await go("sim");
    await el(".timed-sets").waitFor();
    assert.equal(await el(".timed-card").count(),4);
    assert.equal(await el(".timed-history").count(),0);
    await fits();
    await el(".timed-card").first().click();
    assert.equal(await el("#short-set").innerText(),"Try 5 untimed");
    assert.equal(await el(".q-clock").count(),0);
    await el(".set-topics summary").click();
    assert.equal(await el(".set-topics a").count(),6);
    await fits();
    await el("#short-set").click();
    assert.equal(await el(".q-clock").count(),0);
    await el(".choice").first().click();
    await el(".conf .chip").last().click();
    await el(".verdict").waitFor();
    const saved=await read();
    assert.equal(saved.items[first].n,2);
    for (const id of waiting) assert.equal(saved.items[id].n,1);
    assert.equal(saved.sims.length,state.sims.length);
    await fits();
    // Two later applications are taught on GL1's aircraft paperwork page.
    await go("check/s2/written");
    assert.equal(await el("#short-set").innerText(),"Try 2 untimed");
    await go("check/s3/written");
    await el("#begin-set").waitFor();
    assert.equal(await el("#short-set").count(),0);
    await go("sim/s4");
    await el("#begin-set").click();
    assert.match(await el(".q-clock").innerText(),/^(2:00:00|1:59:\d\d)$/);
    assert.equal(await el(".q-count").innerText(),"1 / 60");
    await fits();
    // The deterministic shuffle puts the correct answer first.
    await el(".choice").nth(1).click();
    await el(".conf .chip").last().click();
    await el(".q-count").waitFor();
    assert.equal(await el(".q-count").innerText(),"2 / 60");
    assert.equal(await el(".verdict").count(),0);
    await el(".qend").click();
    await el(".qend").click();
    await el("#kt-start").waitFor();
    const result=(await read()).sims.at(-1);
    assert.equal(result.stage,"s4");
    assert.equal(result.answered,1);
    assert.equal(result.missed.length,1);
    const link="/lesson/"+secKey(QUESTIONS[result.missed[0]]);
    assert.equal(await el("#kt-start").getAttribute("href"),link);
    await fits();
    await el("#kt-start").click();
    await el(".sec h2").first().waitFor();
    assert(page.url().endsWith(link+"/"));
    await go("sim");
    await el(".check-pages summary").click();
    assert.equal(await el(".timed-history").count(),1);
    await fits();
    await el(".timed-card").first().click();
    await el("#begin-set").click();
    await el(".choice").first().click();
    await el(".conf .chip").last().waitFor();
    // Simulate a tab resuming after the deadline before its next tick.
    await page.evaluate(()=>{
      const end = Date.now()+61*60000;
      Date.now=()=>end;
      document.querySelector(".conf .chip:last-child").click();
    });
    await el(".quiz-results").waitFor();
    assert.match(await el(".quiz-results").innerText(),/No answers submitted/);
    assert.equal((await read()).sims.length,state.sims.length+1);
    assert.deepEqual(errors,[]);
    console.log(width,"preview, eligible short practice, clock, missed page and expiry passed");
    await page.close();
  }
} finally { await browser.close(); }
