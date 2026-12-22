// The hidden-storm lesson depends on identical returns in two different
// skies. Compare only the simulated display, not the explanatory caption.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const art=await open("gl8/atcwx/view/2",".viz.radar-shadow");
  const panel=art.locator(".stage svg");
  const choose=async key=>{
    const chip=art.locator('[data-v="'+key+'"]');
    await press(chip);
    assert.equal(await chip.getAttribute("aria-pressed"),"true");
    await fit(art);
  };
  const returns=()=>art.locator("[data-scope]").innerHTML();
  const desc=()=>panel.getAttribute("aria-label");
  const both=await returns(),sky=await panel.innerHTML();
  assert.match(await desc(),/A storm is behind it.*Only the near echo/);
  await choose("empty");
  assert.match(await desc(),/No rain farther out/);
  assert.notEqual(await panel.innerHTML(),sky);
  assert.equal(await returns(),both);
  await choose("light");
  const single=await returns();
  assert.notEqual(single,both);
  await choose("storm");
  assert.match(await desc(),/Both echoes appear/);
  assert.notEqual(await returns(),single);
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.first());
  await p.locator(".worked-example").waitFor();
  await press(tabs.last());
  await panel.waitFor();
  assert.match(await desc(),/Both echoes appear/);
  await choose("heavy");
  assert.equal(await returns(),both);
  assert.equal(await panel.innerHTML(),sky);
});
