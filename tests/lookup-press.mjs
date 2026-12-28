// Slow secondary indexing must not replace a link between press and release.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;

await diagramTest(async ({p,width})=>{
  const {promise,resolve}=Promise.withResolvers();
  await p.route("**/searchpages.js*",async route=>{await promise;await route.continue();});
  try {
    await p.goto(base+"/course/");
    const input=p.locator("#cq");
    await input.fill("Introduction to the airplane");
    const link=p.locator('#clist a.srow[href="/lesson/gl1"]');
    await link.waitFor();
    await link.scrollIntoViewIfNeeded();
    const old=await link.elementHandle();
    const touch=width<=1024;
    if (touch) {
      // Simulate scrolling away from a pending tap. The remaining matches
      // must still appear after the browser cancels the pointer.
      await link.dispatchEvent("pointerdown",{pointerType:"touch",pointerId:7,isPrimary:true,button:0});
    } else {
      const {x,y,width:w,height:h}=await link.boundingBox();
      await p.mouse.move(x+w/2,y+h/2);
      await p.mouse.down();
    }
    resolve();
    await p.evaluate(async()=>{
      const v=document.querySelector("meta[name=build]").content;
      await (await import("/js/core/course-search.js?v="+v)).loadSearchText();
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    });
    assert.ok(await old.evaluate(node=>node.isConnected),"The first match vanished mid-press");
    if (touch) {
      await link.dispatchEvent("pointercancel",{pointerType:"touch",pointerId:7,isPrimary:true});
      await p.locator("#clist .srow").nth(1).waitFor();
      await link.tap();
    } else await p.mouse.up();
    await p.waitForURL("**/lesson/gl1/");
    await p.locator(".ramp-figure").waitFor();
  } finally { resolve(); }
},{widths:"390,1366"});
