import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const fig=await open("gl15/land",".night-field");
  const pick=v=>press(fig.locator('[data-v="'+v+'"]'));
  const title=fig.locator(".explain h3");
  const shapes=fig.locator("svg.full");
  for(const [n,solution] of ["A","B","Neither"].entries()){
    await pick(n);
    await fit(fig,44);
    assert.match(await title.textContent(),/Which lights/);
    const clues=await shapes.getAttribute("aria-label");
    assert.doesNotMatch(clues,/runway|taxiway|highway/i);
    assert.equal(clues.includes("blue edges"),n>0);
    assert.equal(clues.includes("bend"),n!==1);
    const markers=await shapes.locator('.nf-runway circle[fill="#6affaf"]').evaluateAll(lamps=>lamps.filter(d=>Number(d.getAttribute("cy"))>175).map(d=>Number(d.getAttribute("cx"))));
    assert.equal(markers.length,n===2?0:8);
    if(n!==2){
      assert.equal(markers.every(x=>x<180),n===0);
    }
    for(const guess of ["A","B","Neither"]){
      await pick(guess);
      await fit(fig,44);
      assert.ok((await title.textContent()).startsWith(solution));
      assert.equal((await fig.locator(".explain").textContent()).includes("You caught it"),guess===solution);
      assert.equal(await shapes.getAttribute("aria-label"),clues);
    }
  }
  const slope=await open("gl15/land/view/2",".airport-lighting");
  assert.equal(await slope.locator(".lt-guide").count(),4);
  await fit(slope,44);
});
