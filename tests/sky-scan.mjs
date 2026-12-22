// Check unmarked views, legibility, and the fourth illustration selector
// on a phone. A reveal must not move the traffic toward the pilot.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({p,open,press,fit})=>{
  const art=await open("gl10/other/view/4",".sky-scan");
  const tabs=p.locator(".switch-lesson-view");
  await fit(tabs);
  assert.equal(await tabs.locator("button").count(),4);
  assert.equal(await tabs.locator("button[aria-pressed=true]").innerText(),"Sky scan");
  const svg=art.locator(".stage svg");
  const toggle=art.locator(".ctrl>button");
  for(const id of ["balloon","jump"]){
    await press(art.locator('[data-v="'+id+'"]'));
    await fit(art);
    assert.equal(await svg.locator("text").count(),0);
    const target=svg.locator("[data-traffic]");
    const before=await target.innerHTML();
    const bounds=()=>target.evaluate(e=>{
      const {x,y,width,height}=e.getBBox();
      return [x,y,width,height];
    });
    const shape=await bounds();
    const alt=await svg.getAttribute("aria-label");
    await press(toggle);
    await fit(art);
    assert.equal(await target.innerHTML(),before);
    assert.deepEqual(await bounds(),shape);
    assert.notEqual(await svg.getAttribute("aria-label"),alt);
    assert.match(await svg.textContent(),id==="balloon"?/Trailing wire/:/Freefall/);
    await press(toggle);
    assert.equal(await svg.getAttribute("aria-label"),alt);
    await press(toggle);
  }
  await press(tabs.locator("button").first());
  await p.locator(".viz.mtr-view").waitFor();
  await press(tabs.locator("button").last());
  await art.waitFor();
  assert.match(await svg.textContent(),/Freefall/);
});
