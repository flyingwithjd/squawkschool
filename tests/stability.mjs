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
  await press(pitch.getByRole("button",{name:"Gust", exact:true}));
  await open("gl3/lift", '.sec [data-viz="aoa"]');
  await open("gl3/stab", selector);
  assert.equal(await comparison.count(), 1);
});
