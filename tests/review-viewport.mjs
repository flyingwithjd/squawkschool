// Opening a review at the foot of the sheet must expose its content.
// Deliberately click the visible summary. A second scrollIntoView would
// conceal a below-the-fold failure on a phone.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async({p,open})=>{
  await open("gl1/check1",".reader .sec");
  for(const [id,selector,ready,repeat] of [
    ["gl5-08",".compare-diagram",".review-diagram:not([aria-busy]) .stage",true],
    ["gl6-16",".compare-diagram",".review-diagram:not([aria-busy]) .stage",true],
    ["gl5-19",".math-inline",".math-card",false],
    ["gl2c-79",".compare-reading",".prose p:not([role])",true],
    ["gl19-06",".compare-model","p",true]
  ]){
    const before=await p.evaluate(async ({id,repeat})=>{
      const v=document.querySelector("meta[name=build]").content;
      const load=x=>import("/"+x+".js?v="+v);
      const {workThrough}=await load("js/views/work-through");
      const {openStudyDialog}=await load("js/views/studyhelp");
      const {QUESTIONS,secKey}=await load("data/index");
      const host=document.querySelector(".reader .sec");
      const trigger=document.createElement("button");
      host.append(trigger);
      const d=openStudyDialog(host,trigger,"Practice","");
      d.classList.add("quiz-work");
      const q=QUESTIONS[id];
      await workThrough(d,secKey(q),q,repeat);
      await document.fonts.ready;
      return [scrollY,location.href];
    },{id,repeat});
    const panel=p.locator(".quiz-work "+selector);
    const heading=panel.locator(":scope > summary");
    if(selector===".compare-diagram") {
      assert.equal(await heading.locator(".label").innerText().then(t=>t.toLowerCase()),"lesson example");
    }
    for(let i=0;i<2;i++){
      await heading.click();
      await panel.locator(ready).first().waitFor();
      const data=await panel.evaluate(async (e,ready)=>{
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const d=e.closest("dialog");
        const top=d.querySelector(".study-head").getBoundingClientRect().bottom;
        const bottom=d.getBoundingClientRect().bottom;
        const label=e.firstElementChild.getBoundingClientRect();
        const content=e.querySelector(ready).getBoundingClientRect();
        return {label:label.top-top, room:bottom-content.top, height:content.height,
          visible:bottom-label.bottom, page:[scrollY,location.href]};
      },ready);
      const note=id+" "+selector+" "+JSON.stringify(data);
      assert.ok(data.label>=-2&&data.visible>0,note);
      assert.ok(data.room>=Math.min(data.height-2,180),note);
      assert.deepEqual(data.page,before,note);
      await heading.click();
      await panel.locator(ready).first().waitFor({state:"hidden"});
    }
    await p.locator(".quiz-work .study-head button").click();
    await p.locator(".quiz-work").waitFor({state:"detached"});
  }
});
