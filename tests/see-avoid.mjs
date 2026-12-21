import assert from "node:assert/strict";
import {sight} from "../js/viz/clear-turn.js";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const fig=await open("gl4/row","figure.rowv");
  const choice=key=>fig.locator(`[data-v="${key}"]`);
  for(const [id,response] of Object.entries({conv:"A",swap:"B",head:"Both",over:"A",land:"B",cat:"B"})){
    await press(choice(id));
    const svg=fig.locator("svg.full");
    const text=fig.locator(".explain");
    await fit(fig);
    assert.ok((await text.innerText()).includes("Choose"));
    assert.equal(await fig.locator(".yield-question [aria-pressed=true]").count(),0);
    assert.equal(await svg.locator("g[stroke-dasharray]").count(),0);
    for(const guess of ["A","B","Both"]){
      await press(choice(guess));
      await fit(fig);
      assert.equal((await text.innerText()).startsWith("Correct"),response===guess);
      assert.ok((await svg.getAttribute("aria-label")).length>85);
      assert.equal(await svg.locator("g[stroke-dasharray]").count(),id==="head"?2:id==="land"?0:1);
    }
  }
  const tabs=await open("gl4/see",".switch-lesson-view");
  await press(tabs.locator("button").nth(1));
  const view=tabs.locator("..").locator(".clear-turn");
  await view.waitFor();
  const move=key=>press(view.locator(`[data-v="${key}"]`));
  for(const high of [true,false]){
    await move(high?"high":"low");
    for(const angle of [-10,0,10]){
      const clear=high?angle===10:angle===-10;
      assert.equal(sight(high,angle).clear,clear);
      await move(angle);
      await fit(view);
      assert.ok((await view.locator("svg").getAttribute("aria-label")).includes(clear?"Clear line":"blocks"));
    }
  }
});
