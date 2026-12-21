import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({p,open,fit,press})=>{
  const path=await open("gl1/cert",".viz.pilotpath");
  for(const i of [0,1,2,3]) {
    const button=path.locator(".pp-list button").nth(i);
    await press(button);
    assert.equal(await button.getAttribute("aria-pressed"),"true");
    assert.ok((await path.locator(".explain p").textContent()).length>78);
    await fit(path);
  }
  const seats=await open("gl1/certs",".viz.pilot-seats");
  for(const [pilot,count] of [[0,0],[1,1],[2,1],[3,3],[4,3],[5,3]]) {
    await press(seats.locator("[aria-label='Pilot certificate'] button").nth(pilot));
    for(const n of [0,1,2,3]){
      await press(seats.locator("[aria-label='Friends on board'] button").nth(n));
      const alt=await seats.locator("svg[role=img]").getAttribute("aria-label");
      assert.equal(alt.includes("Within the passenger limit"),n<=count,alt);
      assert.ok(alt.includes(n+" passengers"),alt);
    }
    await fit(seats);
  }
});
