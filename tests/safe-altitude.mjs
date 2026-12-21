import assert from "node:assert/strict";
import {altitudeCheck} from "../js/viz/safe-altitude.js";
import {diagramTest} from "./viz-driver.mjs";
const limits=[["town",3650],["land",2350],["boat",400]];
for(const [place,h] of limits){
  for(const offset of [-100,-50,-1,0,1,50,100]){
    const v=altitudeCheck(place,h+offset);
    assert.equal(Math.sign(v.delta),Math.sign(offset));
    if(place==="boat")assert.ok(Math.abs(Math.sqrt(300**2+(h+offset)**2)-v.separation)<1e-7);
  }
}
if(process.env.BROWSER)await diagramTest(async({p,open,fit,press})=>{
  const f=await open("rg3/alt",".safe-altitude");
  const input=f.locator('input[type=range]');
  for(const [i,[k,h]] of limits.entries()){
    await press(f.locator(".chip").nth(i));
    const {min,max,step}=await input.evaluate(el=>({min:+el.min,max:+el.max,step:+el.step}));
    assert.ok(min<h&&max>h);
    for(let n=min;n<=max;n+=step){
      await input.evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event("input",{bubbles:true}));},n);
      await fit(f);
      assert.equal(await f.locator("h3").textContent(),altitudeCheck(k,n).verdict);
      assert.match(await f.locator("svg").first().getAttribute("aria-label"),new RegExp(n.toLocaleString("en-US")+" ft"));
    }
  }
});
