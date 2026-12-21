// Valve motion, pressure timing and the comparison control on both tabs.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({p,open,press,fit})=>{
  const engine=await open("gl1/engine","figure.eng4");
  for(const [stroke,id] of ["Intake","Compression","Power","Exhaust"].map((name,i)=>[name,i])){
    await press(engine.getByRole("button",{name:stroke,exact:true}));
    assert.equal(await engine.getAttribute("data-reading"),"stroke"+id);
    assert.equal(await engine.locator('input[type=range]').inputValue(),String(90+180*id));
    await fit(engine,37);
  }
  const crank=engine.locator('input[type=range]');
  await crank.fill("720");
  assert.equal(await crank.inputValue(),"720");
  assert.equal(await engine.getAttribute("data-reading"),"stroke3");
  await press(p.locator(".switch-lesson-view button").nth(1));
  const f=p.locator("figure.cyl3d");
  const wheel=f.locator("input[type=range]");
  await wheel.fill("-28");
  for(const k of ["pre","det","normal"]){
    await press(f.locator("[data-v="+k+"]"));
    assert.equal(await wheel.inputValue(),"-28");
    assert.match(await wheel.getAttribute("aria-valuetext"),/before/);
    const label=await f.locator(".vstrip svg").getAttribute("aria-label");
    assert.match(label,k==="det"?/spikes/:k==="pre"?/hot spot/:/peaks just after/);
    await fit(f);
    await wheel.fill("14");
    await fit(f);
    await wheel.fill("-28");
  }
  const timing=await p.evaluate(async()=>{
    const {press,crownX}=await import("./js/viz/combustion.js");
    return [Math.abs(crownX(360)-crownX(0))<1e-6,crownX(90)>crownX(5),
      press("pre",-28)>press("normal",-28), press("normal",-28)===press("det",-28),
      press("det",14)>press("normal",14)];
  });
  assert.ok(timing.every(Boolean));
  await press(f.locator(".e4-play"));
  await p.waitForFunction(()=>+document.querySelector("figure.cyl3d input[type=range]").value>0);
  await press(f.locator(".e4-play"));
  const paused=await wheel.inputValue();
  await p.waitForTimeout(100);
  assert.equal(await wheel.inputValue(),paused);
});
