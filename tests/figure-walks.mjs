// Local QA. Set WEBKIT=1 for Safari's browser engine. Optional SHOTS=path
// records each of the 63 locations on the original raster at phone width.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { FIGS } from "../data/figures.js";
import { QUESTIONS } from "../data/index.js";
import { FIGURE_ANSWERS } from "../data/figure-answers.js";
import { FIGURE_GUIDES } from "../data/figure-guides.js";
const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const shots = process.env.SHOTS;
if (shots) mkdirSync(shots,{recursive:true});
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
assert.deepEqual(Object.keys(FIGS), Object.keys(FIGURE_GUIDES));
try {
  for (const [width,height] of [[320,665],[390,844],[820,1070],[1366,868]]) {
    const page = await browser.newPage({ viewport:{width,height}, isMobile:width < 1024, hasTouch:width < 1024, reducedMotion:width===390 ? "no-preference" : "reduce" });
    const errors=[];
    page.setDefaultTimeout(6000);
    page.on("pageerror",err=>errors.push(err.message));
    await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    const visit = async route => {
      await page.goto(base+"/"+route);
      await page.waitForFunction(p => location.pathname === "/"+p+"/",route);
    };
    const check = async () => assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),true,"horizontal overflow "+page.url());
    await visit("figures");
    await page.locator(".figrow").first().waitFor();
    assert.equal(await page.locator(".figrow").count(),Object.keys(FIGS).length);
    assert.equal(await page.locator(".figure-start button").count(),0);
    await check();
    let views = 0;
    for (const [n,steps] of Object.entries(FIGURE_GUIDES)) {
      await visit("figures/"+n);
      await page.locator(`.figv img[src$="/f${n}.webp"]`).waitFor();
      await page.evaluate(()=>document.querySelector(".figv img").decode());
      const act = page.locator(".fig-steps .pri");
      assert.equal(steps.length,3);
      for(const [j,step] of steps.entries()) {
        const id = `${width}px · Fig ${n}.${j+1}`;
        await act.click();
        await page.getByRole("heading",{name:step.title,exact:true}).waitFor();
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        await check();
        const metrics = await page.evaluate(()=>{
          const box = document.querySelector(".figv-box"), mark = document.querySelector(".figv-frame");
          const img = box.firstElementChild, v = box.getBoundingClientRect(), m = mark.getBoundingClientRect();
          const rect = img.getBoundingClientRect();
          const borders = [m.left-v.left,m.top-v.top,v.right-m.right,v.bottom-m.bottom];
          return { edge:Math.min(...borders), target:[(m.left-rect.left)/rect.width,(m.top-rect.top)/rect.height,
            (m.right-rect.left)/rect.width,(m.bottom-rect.top)/rect.height], loaded:img.naturalWidth, zoom:box.scrollWidth };
        });
        assert.equal(metrics.loaded,FIGS[n].w,id+" image resolution");
        assert.ok(metrics.edge>=-2,id+" region outside viewport "+metrics.edge);
        assert.ok(metrics.target.every((v,i)=>Math.abs(v-step.rect[i])<.004),id+" highlight is misaligned");
        if (shots && width === 390) await page.locator(".figv-box").screenshot({path:`${shots}/f${n}-${j+1}.png`});
        if (j===1 && n==="8") {
          await page.locator(".figv-fit").click();
          assert.equal(await page.locator(".figv-frame").isVisible(),false);
          await page.locator(".fig-center").click();
          assert.equal(await page.locator(".figv-frame").isVisible(),true);
          await page.locator(".fig-steps .btn:not(.pri)").click();
          await page.getByRole("heading",{name:steps[0].title,exact:true}).waitFor();
          await act.click();
        }
        views++;
      }
      await act.click();
      assert.equal(await page.locator(".figv-frame").isVisible(),false);
      assert.equal(await page.locator(".figv-lvl").textContent(),"1×");
    }
    await visit("lesson/gl5/calc");
    const dialog = page.locator(".walk-dialog");
    await page.locator(".lesson-extras > summary").click();
    const fromPage = page.locator(".lesson-extras .fig-resources .walk-button").first();
    await fromPage.click();
    await dialog.locator(".figv-frame").waitFor();
    assert.equal(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1), true);
    await page.keyboard.press("Escape");
    await dialog.waitFor({state:"detached"});
    assert.equal(await fromPage.evaluate(b=>b===document.activeElement),true);
    await page.locator('.figlink[href="/figures/32"]').click();
    // A figure link is a reference. Finish the source page to unlock its questions.
    await page.locator(".figure-start a").waitFor();
    assert.equal(await page.locator(".figure-start button").count(),0);
    await page.locator(".figure-start a").click();
    await page.locator(".secnav .pg.next").click();
    await visit("figures/32");
    await page.locator(".figure-start button").click();
    await page.locator(".quiz .figv").waitFor();
    assert.equal(await page.locator(".quiz .fig-guide").count(),0);
    const tabs = page.locator(".figv-tabs button");
    assert.equal(await tabs.count(),2);
    await tabs.last().click();
    assert.equal(await tabs.last().getAttribute("aria-pressed"),"true");
    await page.locator('.figv-z[aria-label="Zoom in"]').click();
    assert.equal(await page.locator(".figv-box.zoomed").count(),1);
    await check();
    assert.equal(await page.locator(".walk-button").count(),0);
    await page.locator(".choice").first().click();
    await page.locator(".conf .chip").first().click();
    const text=await page.locator(".qtext").textContent();
    const question=Object.values(QUESTIONS).find(q=>q.q===text);
    assert.ok(question,"unknown question "+text);
    const triggers=page.locator(".answer-figures .walk-button");
    assert.equal(await triggers.count(),2);
    const before=await page.locator(".verdict .review-note").innerText();
    const mag=await page.locator(".figv-lvl").innerText();
    const source=page.locator(".verdict .answer-refs summary");
    if(await source.count()) {
      await source.focus();
      await page.keyboard.press("Enter");
      assert.equal(await source.evaluate(el=>el.parentElement.open),true);
    }
    for(const n of [32,33]) {
      const trigger=triggers.filter({hasText:String(n)});
      await trigger.click();
      await dialog.locator(`.figv img[src$="/f${n}.webp"]`).waitFor();
      for(const step of FIGURE_ANSWERS[n](question.id)){
        await dialog.getByRole("heading",{name:step.title,exact:true}).waitFor();
        assert.equal(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1),true);
        await dialog.locator(".fig-steps .pri").click();
      }
      await dialog.waitFor({state:"detached"});
      assert.equal(await trigger.evaluate(b=>b===document.activeElement),true);
      assert.equal(await page.locator(".verdict .review-note").innerText(),before);
      assert.equal(await page.locator(".figv-lvl").innerText(),mag);
      assert.equal(await tabs.last().getAttribute("aria-pressed"),"true");
    }
    await page.locator(".qend").click();
    await page.locator(".qend").click();
    if (!await page.locator(".fig-guide").count()) await page.getByRole("button",{name:/^(Back|Done)$/}).last().click();
    await page.locator(".fig-guide").waitFor();
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(width,views,"chart steps and practice return OK");
  }
} finally { await browser.close(); }
