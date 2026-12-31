import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

// The edge nearest the eye sits lower. Check actual screen positions, not
// just the color or text chosen by the face-on view.
await diagramTest(async({open,fit,p})=>{
  const gyro=await open("gl13/gyro",".gyro-lab");
  const key=value=>gyro.locator('[data-v="'+value+'"]').press("Enter");
  const view=gyro.locator("svg.full");
  await key("pre");
  for(const [spin,away] of [["cw",[3,6,9,12]],["ccw",[9,12,3,6]]]){
    await key(spin);
    for(const [i,n] of [12,3,6,9].entries()){
      await key(n);
      const far=away[i], near=away[(i+2)%4];
      assert.equal(await gyro.locator(".chip.on:focus").getAttribute("data-v"),String(n));
      const text=await view.getAttribute("aria-label");
      assert.ok(text.includes("away from you at "+far+" o’clock and toward you at "+near+" o’clock"));
      await p.waitForFunction(()=>Math.abs(document.querySelector(".gyro-lab [data-disc]").transform.baseVal[0]?.angle)>1);
      const ys=await view.locator("[data-end]").evaluateAll(ends=>
        Object.fromEntries(ends.map(e=>[e.textContent,e.getBoundingClientRect().y])));
      assert.ok(ys[far]<ys[near],"Edge view and dial disagree");
    }
  }
  await key("rig");
  assert.equal(await view.locator("[data-rotor]").count(),0);
  await key("pre");
  assert.equal(await gyro.locator(".chip.effect").innerText(),"6");
  await fit(gyro);
},{widths:"390,1366"});
