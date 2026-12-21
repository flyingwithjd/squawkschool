import assert from "node:assert/strict";
import {cruiseRows} from "../js/viz/cruise-table.js";
import {diagramTest} from "./viz-driver.mjs";

// Rows transcribed by temperature from the 6,000-foot section of Fig 5-8.
const cells=[
  [[83,122,11.1],[78,120,10.6],[70,115,9.6],[62,109,8.6],[54,103,7.8],[48,96,7.1]],
  [[77,122,10.4],[73,119,9.9],[65,114,9],[57,108,8.2],[51,101,7.4],[45,94,6.7]],
  [[72,121,9.8],[68,118,9.4],[60,112,8.5],[54,106,7.7],[48,99,7],[43,92,6.4]],
];
let count=0;
for(const [i,delta] of [-20,0,20].entries()){
  for(let wind=-10;wind<=45;wind++){
    const table=cruiseRows(delta,wind);
    assert.deepEqual(table.map(t=>t.rpm),[2650,2600,2500,2400,2300,2200]);
    for(const [j,t] of table.entries()){
      assert.deepEqual([t.power,t.speed,t.gph],cells[i][j]);
      if(t.power<45||t.power>75){
        assert.equal(t.time,null);assert.equal(t.range,null);
      }else{
        assert.ok(Math.abs(t.time*t.gph-10)<1e-6);
        assert.ok(Math.abs(t.range/t.time+wind-t.speed)<1e-6);
        assert.ok(t.range<160);
      }
      count++;
    }
  }
}
console.log(count,"cruise settings and wind comparisons");
await diagramTest(async({p,open,fit,press})=>{
  const curves=await open("gl5/cruise",".curve-demo");
  await press(curves.locator(".worked-choice button").nth(1));
  const modes=p.locator(".switch-lesson-view button");
  await press(modes.nth(1));
  const tool=p.locator(".viz.cruise-table");
  const select=key=>press(tool.locator('[data-v="'+key+'"]'));
  await tool.waitFor();
  await fit(tool);
  const value=()=>tool.locator("h3").innerText();
  const read=()=>tool.locator(".explain").innerText();
  assert.match(await value(),/73 min · 132 NM/);
  await select(2200);
  assert.match(await value(),/90 min · 140 NM/);
  await tool.locator("input").fill("40");
  assert.match(await value(),/90 min · 81 NM/);
  await select(2400);
  assert.match(await value(),/73 min · 83 NM/);
  assert.match(await read(),/2,200 RPM lasts longest/);
  await select(2650);
  assert.match(await read(),/full rich/i);
  await select(20);
  assert.match(await value(),/min/);
  await select(2200);
  assert.match(await read(),/starts at 45%/);
  await select(-20);
  assert.match(await value(),/min/);
  await fit(tool);
  await press(modes.nth(0));
  await curves.waitFor();
  assert.equal(await curves.locator(".worked-choice button").nth(1).getAttribute("aria-pressed"),"true");
  await press(modes.nth(1));
  await tool.waitFor();
  assert.equal(await tool.locator(".ct-rows .on").getAttribute("data-v"),"2200");
  assert.equal(await tool.locator("input").inputValue(),"40");
  assert.equal(await tool.locator(".ctrl .on").getAttribute("data-v"),"-20");
});
