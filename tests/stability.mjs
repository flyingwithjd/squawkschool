// A given sideways force causes opposite roll and yaw tendencies when
// applied above and aft of the CG. Both pictures must mirror together.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p,open,press,fit}) => {
  const selector = ".sec [data-sideslip] .slip-compare";
  const comparison = await open("gl3/stab", selector);
  const pitch = p.locator('.sec [data-viz="stability"]');
  const slider = pitch.locator("input[type=range]");
  const before = await slider.inputValue();
  // The opening question uses the forward limit, also used in the worked example.
  assert.equal(Number(before), 0);
  assert.deepEqual((await pitch.locator(".readout b").allTextContents()).slice(0,3), ["2,114 lb","164 lb","1,950 lb"]);
  for (const from of ["left", "right", "left"]) {
    const other = from === "left" ? "right" : "left";
    const button = comparison.getByRole("button", {name:"From " + from});
    await press(button);
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    assert.equal(await comparison.locator('[aria-pressed="true"]').count(), 1);
    assert.deepEqual(await comparison.locator(".slip-motion").allTextContents(), ["Roll " + other, "Yaw " + from]);
    const direction = await comparison.locator(".slip-arrows").evaluateAll(groups => groups.map(group => {
      const vector = group.querySelector("path");
      const at = d => vector.getPointAtLength(d).matrixTransform(vector.getScreenCTM());
      return Math.sign(at(vector.getTotalLength()).x - at(0).x);
    }));
    assert.deepEqual(direction, from === "left" ? [1,1] : [-1,-1]);
    await fit(comparison);
  }
  assert.equal(await slider.inputValue(), before);
  const gust=pitch.getByRole("button",{name:"Gust", exact:true});
  for (const [value,wing,tail] of [["0","2,114 lb","164 lb"],["1","1,984 lb","34 lb"]]) {
    const button=pitch.getByRole("button",{name:value==="0"?"Forward limit":"Aft limit",exact:true});
    await press(button);
    assert.equal(await slider.inputValue(), value);
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    assert.equal(await slider.getAttribute("aria-valuetext"),value==="0"?"35.0 inches":"47.3 inches");
    assert.deepEqual((await pitch.locator(".readout b").allTextContents()).slice(0,3),[wing,tail,"1,950 lb"]);
    await press(gust);
    assert.ok((await pitch.locator(".pitch-result").innerText()).length>26);
    await fit(pitch,39.99);
  }
  await slider.fill("1.01");
  assert.equal(await pitch.locator('.pitch-trial [aria-pressed="true"]').count(),0);
  assert.ok(await gust.isDisabled());
  await slider.fill(".4");
  await press(gust);
  await open("gl3/lift", '.sec [data-viz="aoa"]');
  await open("gl3/stab", selector);
  assert.equal(await comparison.count(), 1);
});
