import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {standardC,pressure,height} from "../js/viz/isa.js";
import {compute} from "../js/viz/densalt.js";

for(const [ft,c,hg] of [[0,15,29.92],[6000,3.1,23.98],[18000,-20.7,14.94],[20000,-24.6,13.75]]){
  assert.equal(+standardC(ft).toFixed(1),c);
  assert.equal(+pressure(ft).toFixed(2),hg);
}
for(let ft=-1000;ft<=20000;ft+=500){
  assert.ok(Math.abs(height(pressure(ft))-ft)<1e-7);
  assert.ok(pressure(ft-500)-pressure(ft)>pressure(ft)-pressure(ft+500));
  const standard=compute(ft,29.92,standardC(ft));
  assert.ok(Math.abs(standard.da-ft)<1e-7);
  assert.equal(standard.isa,standardC(ft));
  assert.ok(compute(ft,29.92,standard.isa+10).da>ft);
}
await diagramTest(async({open,press,fit})=>{
  const fig=await open("gl3/atmo","figure.standard-air");
  const input=fig.locator("input");
  const caption=()=>fig.locator("svg.full").getAttribute("aria-label");
  for(let ft=0;ft<=20000;ft+=500){
    await input.fill(String(ft));
    assert.ok((await caption()).includes(standardC(ft).toFixed(1)+" °C"));
    assert.ok((await caption()).includes(pressure(ft).toFixed(2)+" inHg"));
    await fit(fig);
  }
  for(const ft of [0,6000,18000]){
    await press(fig.locator(`[data-v="${ft}"]`));
    assert.equal(await input.inputValue(),String(ft));
    assert.equal(await fig.locator(".chip.on").count(),1);
  }
  assert.match(await caption(),/50% of sea level/);
  assert.match(await fig.innerText(),/0\.61 inHg/);
});
