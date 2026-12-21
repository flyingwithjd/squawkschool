import assert from "node:assert/strict";
import {turnLoad} from "../js/viz/loadfactor.js";
import {diagramTest} from "./viz-driver.mjs";

for (const flaps of ["up","10","30"]) {
  const base=turnLoad(0,flaps,true);
  for (let bank=0;bank<=80;bank++) {
    const pull=turnLoad(bank,flaps,true),ease=turnLoad(bank,flaps,false);
    assert.ok(Math.abs(pull.vertical-1)<1e-7);
    assert.ok(Math.abs(pull.n*ease.vertical-1)<1e-7);
    assert.ok(Math.abs(pull.kcas**2/base.kcas**2-pull.n)<1e-6);
    assert.equal(ease.n,1);
    assert.equal(ease.kias,base.kias);
    assert.equal(pull.kias!==undefined,[0,30,45,60].includes(bank));
    assert.equal(pull.over,bank>=(flaps==="up"?75:71));
  }
}
assert.equal(turnLoad(60,"up",true).kias,68);
assert.equal(turnLoad(60,"up",false).kias,48);
assert.ok(Math.abs(turnLoad(60,"up",false).vertical-.5)<1e-7);

await diagramTest(async({open,press,fit})=>{
  const fig=await open("gl3/load","figure.load-factors");
  const check=async(expr)=>{
    await fit(fig);
    assert.match(await fig.locator(".stage svg").getAttribute("aria-label"),expr);
  };
  const set=async v=>press(fig.locator(`[data-v="${v}"]`));
  await check(/45°.*1.41 G.*57 knots/);
  await set("60");await check(/60°.*2.00 G.*68 knots/);
  await set("unload");await check(/60°.*1.00 G.*50%.*48 knots/);
  await set("10");await check(/42 knots/);
  await set("level");await check(/59 knots/);
  await fig.locator("[type=range]").fill("80");
  await check(/5.76 G.*Above/);
});
