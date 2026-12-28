import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,press,fit})=>{
  const d=await open("gl17/dcs",".wx-view.dive");
  for(const stop of [false,true]){
    await press(d.locator('[data-v="'+(stop?"d":"n")+'"]'));
    let last=Infinity;
    for(const h of [4000,6500,8000,8500,10500,12000]){
      await d.getByRole("slider",{name:"Highest altitude"}).evaluate((el,h)=>{el.value=h;el.dispatchEvent(new Event("input"));},h);
      await fit(d,44);
      const s=await d.locator("svg.full").textContent();
      assert.ok(s.includes(h.toLocaleString("en-US")+" ft"));
      const wait=h>8000||stop?24:12;
      assert.ok(s.includes("AIM ≥ "+wait+" h")&&s.includes(stop?"Stop required":"No stop needed"));
      assert.match(await d.locator(".explain p").first().innerText(),new RegExp("at least "+wait+" hours"));
      assert.match(await d.locator(".assumptions").innerText(),/at least 24 hours after any scuba dive.*timer alone can’t tell/);
      assert.match(await d.locator("svg.full").getAttribute("aria-label"),new RegExp("at least "+wait+" hours"));
      for(const elapsed of [0,wait-1,wait,24,15]){
        await d.getByRole("slider",{name:"Since surfacing"}).fill(String(elapsed));
        assert.ok((await d.locator("svg.full").textContent()).includes(elapsed+" h since dive"));
        assert.ok((await d.innerText()).includes(elapsed<wait?(wait-elapsed)+" h short":"AIM minimum reached"));
      }
      const y=(await d.locator("svg image").boundingBox()).y;
      assert.ok(y<last);
      last=y;
    }
  }
});
