import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,press,fit})=>{
  const d=await open("gl17/dcs",".wx-view.dive");
  for(const stop of [false,true]){
    await press(d.locator('[data-v="'+(stop?"d":"n")+'"]'));
    let last=Infinity;
    for(const h of [4000,6500,8000,8500,10500,12000]){
      await d.locator('input').evaluate((el,h)=>{el.value=h;el.dispatchEvent(new Event("input"));},h);
      await fit(d,44);
      const s=await d.locator("svg.full").textContent();
      assert.ok(s.includes(h.toLocaleString("en-US")+" ft"));
      const wait=h>8000||stop?24:12;
      assert.ok(s.includes("At least "+wait+" h")&&s.includes(stop?"Stop required":"No stop needed"));
      assert.ok((await d.locator(".explain").textContent()).includes(wait+" hours"));
      const y=(await d.locator("svg image").boundingBox()).y;
      assert.ok(y<last);
      last=y;
    }
  }
});
