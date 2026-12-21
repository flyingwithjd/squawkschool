// The obstacle and the runway stay in place. Only the wind should reverse.
import {diagramTest} from "./viz-driver.mjs";
import assert from "node:assert/strict";

await diagramTest(async({open,p,fit,press})=>{
  const tabs=await open("wx3/mech",".switch-lesson-view");
  await press(tabs.locator("button").last());
  const f=p.locator(".viz.lee");
  await f.waitFor();
  const select=v=>press(f.locator(`button[data-v=${v}]`));
  const x=locator=>locator.evaluate(el=>el.getBoundingClientRect().x);
  const plane=await x(f.locator(".lee-trainer"));
  const runway=await x(f.locator("text").filter({hasText:"Runway"}));
  for(const shape of ["hangar","ridge"]){
    await select(shape);
    for(const dir of ["east","west"]){
      await select(dir);
      await fit(f,44);
      assert.equal(await x(f.locator(".lee-trainer")),plane);
      assert.equal(await x(f.locator("text").filter({hasText:"Runway"})),runway);
      const lee=f.locator("text").filter({hasText:"Lee side"});
      assert.equal((await x(lee))>plane,dir==="west");
      assert.equal(await f.getAttribute("data-side"),dir==="west"?"lee":"upwind");
      assert.match(await f.locator("svg").getAttribute("aria-label"),new RegExp(dir+".+?"+shape));
      const ray=f.locator(".current").first();
      const offset=()=>ray.evaluate(el=>getComputedStyle(el).strokeDashoffset);
      const before=await offset();
      await p.waitForTimeout(120);
      assert.equal(await offset()!==before,Boolean(process.env.MOTION));
    }
  }
});
