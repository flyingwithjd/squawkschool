import assert from "node:assert/strict";
import {levelTurn} from "../js/viz/turn-space.js";
import {diagramTest} from "./viz-driver.mjs";

for(const a of [20,30,45])for(let v=80;v<=120;v+=5){
  const p=levelTurn(v,a);
  const ref=v*v/(11.26*Math.tan(Math.PI*a/180));
  // PHAK uses 11.26. Converting standard g and 1,852 m per NM gives about 11.29.
  assert.ok(Math.abs(1-p.feet/ref)<.004);
  assert.ok(Math.abs(p.deg*p.seconds-90)<1e-8);
  assert.ok(Math.abs(p.feet*4-levelTurn(v*2,a).feet)<1e-7);
}
await diagramTest(async({open,press,fit})=>{
  const plot=await open("fl2/turn","figure.turn-space");
  for(const a of [20,30,45]){
    await press(plot.locator(`[data-v="${a}"]`));
    for(const v of [80,90,120]){
      await plot.locator("input").fill(String(v));
      await fit(plot);
      const t=await plot.locator("svg").getAttribute("aria-label");
      assert.ok(t.includes(a+"° of bank"));
      assert.ok(t.includes(v===90?"coincide":v===120?"78% more":"21% less"),t);
    }
  }
  const fig=await open("fl2/att",".switch-lesson-view");
  await press(fig.locator("button").nth(1));
  const strip=fig.locator("..").locator(".sight-picture");
  await strip.waitFor();
  for(const [i,phrase] of ["Level wings","Right wing low","Left wing low"].entries()){
    const button=strip.locator(`[data-v="${i}"]`);
    await press(button);
    await fit(strip);
    assert.equal(await strip.locator("clipPath").count(),0);
    await press(strip.locator(".crosscheck"));
    await fit(strip);
    assert.ok((await strip.innerText()).includes(phrase));
    assert.equal(await strip.locator("clipPath").count(),1);
  }
});
