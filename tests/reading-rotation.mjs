// A phone rotation can shrink a paragraph by several lines. A tablet can
// move the whole exercise to another column. Both should keep our place.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p,width,press}) => {
  const height = width === 390 ? 844 : width === 820 ? 1180 : 768;
  async function orient(w,h) {
    await p.setViewportSize({width:w,height:h});
    await p.waitForFunction(([w,h])=>innerWidth === w && innerHeight === h,[w,h]);
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  const center = async node => {
    await node.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(130); // allow the reading position to settle
  };
  const visible = async node => {
    const {y,bottom,top,limit} = await node.evaluate(e=>{
      const r = e.getBoundingClientRect(), nav = document.querySelector("#nav");
      return {
        y:r.top, bottom:r.bottom,
        top:Math.max(...["#top",".prog"].map(s=>document.querySelector(s).getBoundingClientRect().bottom)),
        limit:getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight
      };
    });
    assert(y >= top-1 && Math.min(bottom,y+20) <= limit,
      width+" target at "+y+" should be inside "+top+"–"+limit);
  };
  const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
  await p.goto(base+"/course"); // use the app's viewport meta tag on touch screens
  for (const [key,link] of [["gl1/papers",".study-links button"],["gl1/parts",".study-part"],
                            ["gl2/elec",".study-links button"],["vs1/approach",".study-links button"]]) {
    await orient(width,height);
    await p.goto(base+"/lesson/"+key);
    await p.locator(".study-ask").waitFor();
    await p.evaluate(()=>document.fonts.ready);
    const id = await p.evaluate(()=>history.state.sqsNav.id);
    if (key === "gl1/papers") {
      await p.locator("[data-viz] > *").first().waitFor();
      const sections = p.locator(".study-reading .prose h4");
      const heading = sections.nth(Math.floor(await sections.count() * .66));
      await center(heading);
      await orient(height,width);
      await visible(heading);
      await p.waitForTimeout(130);
      await orient(width,height);
      await visible(heading);
    }
    const from = p.locator(link).first();
    await center(from);
    await press(from);
    const focus = p.locator(key === "gl1/parts" ? ".page-visual" : ".study-focus");
    await focus.waitFor();
    await p.waitForTimeout(130);
    await orient(height,width);
    await visible(focus);
    await press(p.locator(".study-jump.is-return"));
    await visible(from);
    assert(await from.evaluate(e=>document.activeElement===e));
    assert.equal(await p.evaluate(()=>history.state.sqsNav.id),id);
  }
}, {widths:"390,820,1024"});
