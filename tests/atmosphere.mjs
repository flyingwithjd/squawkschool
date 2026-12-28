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

  for (const key of ["gl5/da","wx4/da"]) {
    const view=await open(key,"figure.density");
    const shortcut=view.locator("details.da-shortcut");
    const toggle=shortcut.locator("summary");
    assert.equal(await shortcut.evaluate(el=>el.open),false);
    await press(toggle);
    const adjust=async(elev,alt,temp)=>{
      for (const [i,value] of [elev,alt,temp].entries()) {
        await view.locator("input[type=range]").nth(i).fill(String(value));
      }
    };
    for (const [settings,expected,model] of [
      [[5000,30.10,30],"4,820 + 25 × 120 ≈ 7,800 ft","7,580 ft"],
      [[5000,29.92,25],"5,000 + 20 × 120 ≈ 7,400 ft","7,260 ft"],
      [[5000,29.92,5],"Quick estimate ≈ 5,000 ft","4,990 ft"],
      [[0,29.92,-5],"0 − 20 × 120 ≈ -2,400 ft","-2,480 ft"],
      [[0,30.92,-20],"-1,000 − 37 × 120 ≈ -5,400 ft","-5,770 ft"],
      [[9000,28.80,45],"10,120 + 50 × 120 ≈ 16,100 ft","15,450 ft"],
    ]) {
      await adjust(...settings);
      assert.equal(await shortcut.locator(".da-math").innerText(),expected);
      assert.ok((await shortcut.innerText()).includes(model));
      assert.equal(await view.locator(".da-value b").textContent(),model);
      await fit(view);
    }
    await press(toggle);
    await fit(view);
  }
});
