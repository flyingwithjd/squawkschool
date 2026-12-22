// Show the correct gauge for each engine, keep the gauge mounted, clear
// residual ice and remove inapplicable controls in the alternate-air case.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({p,open,press,fit})=>{
  const f=await open("gl2/induct","figure.carb3d");
  const key=id=>press(f.locator(`button[data-v="${id}"]`));
  const check=async key=>assert.equal(await f.getAttribute("data-air-path"),key);
  const wait=async txt=>p.waitForFunction(t=>document.querySelector(".carb3d .caption").textContent.includes(t),txt,{timeout:12500});
  const out=()=>f.locator(".corner.tr").innerText();
  await key("desc");
  await check("carburetor");
  const plot=await f.locator(".vstrip svg g").first().elementHandle();
  await wait("Restricted intake");
  assert.match(await out(),/RPM/);
  await fit(f);
  await key("on");
  await check("heated");
  if(process.env.MOTION)await wait("Ice melting");
  await wait("Ice cleared");
  assert(await plot.evaluate(el=>el.isConnected));
  await key("cs");
  if(process.env.MOTION)await p.waitForTimeout(800);
  assert.match(await out(),/INHG/i);
  await fit(f);
  await key("fi");await check("filter");
  if(process.env.MOTION)await p.waitForTimeout(1600);
  assert.equal(await f.locator("input[type=range]:visible").count(),0);
  assert.equal(await f.locator("[data-v=on]:visible").count(),0);
  await fit(f);
  await key("blk");
  await check("alternate");
  if(process.env.MOTION)await p.waitForTimeout(1600);
  assert.match(await out(),/90%/);
  assert.match(await f.locator(".stage").textContent(),/door open/i);
  await fit(f);
  await key("blk");await check("filter");
  await key("fp");await check("carburetor");
  assert.equal(await f.locator("input[type=range]:visible").count(),2);

  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.last());
  const plate=p.locator("figure.fuel-entry");
  const stage=plate.locator(".stage svg");
  const click=k=>press(plate.locator(`[data-v="${k}"]`));
  const drawings=new Set();
  for(const [k,desc] of [["bowl","before the throttle"],["pressure","past the throttle"],["ports","each intake port"]]){
    await click(k);
    for(const power of ["low","open"]){
      await click(power);
      const alt=await stage.getAttribute("aria-label");
      assert.ok(alt.includes(desc),alt);
      assert.ok(alt.includes(power==="open"?"wide open":"partly closed"),alt);
      drawings.add(await stage.innerHTML());
      await fit(plate);
    }
  }
  assert.equal(drawings.size,6);
  await press(tabs.first());
  await f.waitFor();
  await press(tabs.last());
  await stage.waitFor();
  assert.match(await stage.getAttribute("aria-label"),/wide open.*each intake port/);
});
