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
for(let height=200;height<=700;height+=25)for(let across=0;across<=600;across+=25){
  const {separation,delta}=altitudeCheck("boat",height,across);
  assert.ok(Math.abs(separation-Math.sqrt(across**2+height**2))<1e-8);
  assert.equal(Math.sign(delta),Math.sign(across**2+height**2-500**2));
}
assert.equal(altitudeCheck("boat",700,600).verdict,"421 ft of margin");
if(process.env.BROWSER)await diagramTest(async({p,open,fit,press})=>{
  const f=await open("rg3/alt",".safe-altitude");
  const input=f.getByRole("slider",{name:"Height",exact:true});
  const across=f.getByRole("slider",{name:"Side distance",exact:true});
  assert.equal(await across.count(),0);
  for(const [i,[k,h]] of limits.entries()){
    await press(f.locator(".chip").nth(i));
    assert.equal(await across.count(),k==="boat"?1:0);
    const {min,max,step}=await input.evaluate(el=>({min:+el.min,max:+el.max,step:+el.step}));
    assert.ok(min<h&&max>h);
    for(let n=min;n<=max;n+=step){
      await input.evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event("input",{bubbles:true}));},n);
      await fit(f);
      assert.equal(await f.locator("h3").textContent(),altitudeCheck(k,n).verdict);
      assert.match(await f.locator("svg").first().getAttribute("aria-label"),new RegExp(n.toLocaleString("en-US")+" ft"));
    }
  }
  for(const [a,h] of [[300,400],[400,300],[0,400],[0,600],[600,200],[600,700],[25,500]]){
    await input.fill(String(h));
    await across.fill(String(a));
    await fit(f);
    const check=altitudeCheck("boat",h,a);
    assert.equal(await f.locator("h3").textContent(),check.verdict);
    const strip=(await f.locator("svg.full text").allTextContents()).slice(-2);
    if(check.delta===0)assert.deepEqual(strip,["To boat 500 ft","At limit"]);
    if(a===25&&h===500){
      assert.deepEqual(strip,["To boat 500.6 ft","0.6 ft margin"]);
      assert.match(await f.locator("svg.full").getAttribute("aria-label"),/To boat 500\.6 ft/);
    }
    const [dx,dy,r]=await f.locator("svg").first().evaluate(svg=>{
      const [ring,boat,plane]=[...svg.querySelectorAll("circle")].filter(c=>c.r.baseVal.value>=3);
      return [boat.cx.baseVal.value-plane.cx.baseVal.value,boat.cy.baseVal.value-plane.cy.baseVal.value,ring.r.baseVal.value];
    });
    assert.ok(Math.abs(Math.hypot(dx,dy)*500/r-check.separation)<.001);
  }
  await press(f.locator(".chip").first());
  assert.equal(await across.count(),0);
});
