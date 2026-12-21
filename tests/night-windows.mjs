import assert from "node:assert/strict";
import {windows} from "../js/viz/nightclock.js";
import {diagramTest} from "./viz-driver.mjs";

const flags=({lights,night,currency})=>[lights,night,currency].map(Number).join("");
for(let delta=20;delta<=50;delta+=5)for(let i=0;i<=180;i++){
  const pm=windows("pm",1110+i,delta),am=windows("am",270+i,delta);
  assert.equal(flags(pm),[i>=60,i>=60+delta,i>=120].map(Number).join(""));
  assert.equal(flags(am),[i<120,i<120-delta,i<60].map(Number).join(""));
}
console.log("Two 3-hour periods × 7 lengths of civil twilight at one-minute intervals passed");
await diagramTest(async({open,press,fit})=>{
  const fig=await open("gl15/def",".nightclock"),svg=fig.locator("svg.full");
  const slider=fig.locator("input");
  for(const m of ["pm","am"]){
    await press(fig.locator('[data-v="'+m+'"]'));
    for(const [tw,at,expected] of (m==="pm"?
      [[30,105,"110"],[30,59,"000"],[30,60,"100"],[50,109,"100"],[50,110,"110"],[50,120,"111"],[20,180,"111"]]:
      [[30,0,"111"],[30,60,"110"],[30,89,"110"],[30,90,"100"],[20,91,"110"],[20,120,"000"],[50,180,"000"]])){
      await slider.nth(1).fill(String(tw));
      await slider.first().fill(String(at));
      await fit(fig,44);
      assert.equal(await svg.getAttribute("data-windows"),expected);
      assert.ok((await svg.getAttribute("aria-label")).startsWith(await slider.first().getAttribute("aria-valuetext")));
      assert.equal(await svg.locator('circle[fill="#77ffc3"]').count()>0,expected[0]==="1");
      assert.equal(await svg.locator('circle[fill="#ff6555"]').count()>0,expected[0]==="1");
    }
  }
});
