// Exercise actual navigation, interrupted checks and the first hand-off in a
// new browser context. Set WEBKIT=1 or CHROME_PATH to select the browser.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { guidedFor } from "./study-fixture.mjs";
const FIRST_LOOK = { gl1: await guidedFor("gl1") };
const { webkit, chromium } = createRequire(import.meta.url)("playwright-core");
const root = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
if (process.env.SHOTS) mkdirSync(process.env.SHOTS,{recursive:true});
try {
  for (const [width,height] of [[320,640],[390,844],[768,1024],[1366,880]]) {
    const compact=width<1000;
    const ctx=await browser.newContext({viewport:{width,height}, isMobile:compact, hasTouch:compact, reducedMotion:"reduce"});
    await ctx.addInitScript(origin=>{
      if (location.origin===origin) localStorage.setItem("sqs.access","1");
    },root);
    let page, n=0;
    const errors=[];
    ctx.on("page",p=>p.on("pageerror",e=>errors.push([p.url(),e.message])));
    const one = selector => page.locator(selector);
    const shot = name => process.env.SHOTS && page.screenshot({path:`${process.env.SHOTS}/${name}-${width}.png`});
    const start = async()=>{
      page=await ctx.newPage();
      page.setDefaultTimeout(12000);
      await page.goto(root+"/");
    };
    const click = async selector => {
      const b=one(selector);
      if(compact) await b.tap(); else await b.click();
    };
    const read = async()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
    try {
      await start();
      await click("#begin");
      await one(".ramp-inputs").waitFor();
      await page.evaluate(()=>document.fonts.ready);
      assert(await page.evaluate(()=>{
        const bounds=document.querySelector(".ramp-inputs").getBoundingClientRect();
        const nav=document.querySelector("#nav");
        return bounds.bottom <= (getComputedStyle(nav).position==="fixed"?nav.getBoundingClientRect().top:innerHeight)+1;
      }),"Flight controls must be visible at "+width);
      await shot("ramp");
      await click(".prog-trig");
      if(compact) {
        assert.equal(await one(".prog-group:visible").count(),6);
        assert.equal(await one(".prog-topic").innerText(),"Find your airplane");
      }
      await click(".prog-trig");
      let pages=0;
      const done=new Set();
      // Use the actual Next buttons, including the stop after the last page.
      for(let i=0;i<24;i++){
        await one(".secnav .pg.next, .cp-btns .btn.pri").first().waitFor();
        const key=new URL(page.url()).pathname.split("/").filter(Boolean).at(-1);
        if (/^\d+$/.test(key)){
          assert.equal(+key,pages);
          assert.equal((await read()).lessons.gl1.read.length,pages++);
          assert.match(await one(".secnav .pg.next").innerText(),/finish page/i);
          assert.equal(await one(".sec .prose").first().isVisible(),true);
          assert.equal(await one(".sec .prose details:not(.worked),.sec details.lesson-depth").count(),0);
          await click(".secnav .pg.next");
          continue;
        }
        const ids=FIRST_LOOK.gl1[key];
        assert(ids && !done.has(key),key);
        done.add(key);
        await click(".cp-btns .btn.pri");
        for(let index=0;index<ids.length;index++) {
          await one(".qtext").waitFor();
          assert.equal(await one(".qhead .label").first().innerText().then(s=>s.toLowerCase()),"answered "+index+" / "+ids.length);
          if(await one(".choice").count()>0) await click(".choice:first-child");
          else await one(".order-pick").evaluateAll(buttons=>buttons.slice(0,-1).forEach(b=>b.click()));
          await click(".conf .chip:last-child");
          await one(".verdict .btn.pri").waitFor();
          const saved=await read();
          assert.equal(saved.items[ids[index]]?.n,1,ids[index]);
          assert.equal(Object.keys(saved.items).length,++n);
          if(index===0 && (key==="check1" || key==="wrap")){
            const snapshot=saved.lessons.gl1.checksInProgress[key];
            assert.deepEqual(snapshot.left,ids.slice(1));
            await page.close();
            await start();
            await one("#next-go").waitFor();
            assert.equal(await one("#next-go").getAttribute("href"),"/lesson/gl1/"+key);
            assert.match(await one("#next-step").innerText(),new RegExp((ids.length-1)+" questions? left","i"));
            await shot("resume-"+key);
            await click("#next-go");
            await one(".cp-btns .btn.pri").waitFor();
            assert.match(await one(".cp-btns .btn.pri").innerText(),/Resume/i);
            await click(".cp-btns .btn.pri");
          } else {
            await click(".verdict .btn.pri");
          }
        }
        await one(".next-btns .pri").waitFor();
        assert.match(await one(".quiz h2").first().innerText(),new RegExp("of "+ids.length+" correct","i"));
        assert(!(await read()).lessons.gl1.checksInProgress?.[key]);
        const shown=await one(".quiz-results").evaluate(el=>{
          const heading=el.querySelector("h2");
          const r=heading.getBoundingClientRect();
          const button=el.querySelector(".next-btns .pri").getBoundingClientRect();
          const top=document.querySelector(".top")?.getBoundingClientRect().bottom||0;
          const nav=document.querySelector(".nav");
          const bottom=nav && getComputedStyle(nav).position==="fixed" ? nav.getBoundingClientRect().top : innerHeight;
          return {visible:r.top>=top && r.bottom<bottom && getComputedStyle(el).opacity==="1",
            focused:document.activeElement===heading, next:button.top>=top && button.bottom<=bottom, y:r.top, by:button.bottom,bottom};
        });
        assert.ok(shown.visible && shown.focused && shown.next,JSON.stringify(shown));
        if (key==="wrap") {
          assert.equal(await one(".next-btns .pri").getAttribute("href"),"/lesson/fw1");
          await shot("wrap");
          await click(".next-btns .pri");
          break;
        }
        // After a miss, the primary action may offer a practice problem.
        // Follow the explicit continuation to exercise the next lesson page.
        await click('.next-btns button:has-text("Continue ·")');
      }
      assert.equal(pages,18);
      assert.equal(done.size,6);
      assert.equal(n,Object.values(FIRST_LOOK.gl1).flat().length);
      await page.waitForURL(/\/lesson\/fw1(?:\/0)?\/$/);
      await one(".secnav .pg.next").waitFor();
      assert.deepEqual((await read()).lessons.fw1.read,[],"opening the next lesson does not finish its first page");
      const final = await read();
      assert(final.lessons.gl1.fin);
      assert.equal(final.lessons.gl1.read.length,18);
      assert.deepEqual(errors,[]);
      console.log(width, `passed. 18 pages, ${n} unique answers, two interrupted checks, next lesson.`);
    } catch(err) {
      await shot("failed");
      console.error(page.url(),errors,(await one("main").innerText()).slice(0,310));
      throw err;
    } finally { await ctx.close(); }
  }
} finally { await browser.close(); }
