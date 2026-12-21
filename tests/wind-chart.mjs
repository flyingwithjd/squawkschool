import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const dial=await open("wx1/comp",".wind-lab");
  await fit(dial);
  const choose=i=>press(p.locator(".switch-lesson-view button").nth(i));
  await choose(1);
  const f=p.locator("figure.wind-chart");
  const read=f.locator(".wc-read");
  const phase=s=>press(f.locator(`button[data-v="${s}"]`));
  await phase("angle");await fit(f);
  assert.match(await read.textContent(),/zero/);
  await phase("arc");await fit(f);
  assert.match(await read.textContent(),/dot/);
  await phase("read");
  assert.deepEqual(await read.locator("strong").allTextContents(),["15.3 kt head","12.9 kt cross"]);
  await fit(f);
  const samples=await f.evaluate(root=>{
    const [a,v]=root.querySelectorAll("input");
    const change=(el,n)=>{el.value=n;el.dispatchEvent(new Event("input"));};
    const rows=[];
    for(let angle=0;angle<=90;angle+=10){
      change(a,angle);
      for(let kt=5;kt<=30;kt++){
        change(v,kt);
        const pt=root.querySelector("svg circle:last-child");
        const [h,c]=[...root.querySelectorAll(".wc-read strong")].map(b=>parseFloat(b.textContent));
        rows.push([angle,kt,h,c,+pt.getAttribute("cx"),+pt.getAttribute("cy")]);
      }
    }
    return rows;
  });
  for(const [a,v,h,c,x,y] of samples){
    const u=a*Math.PI/180;
    assert.ok(Math.abs(h-Math.cos(u)*v)<.051&&Math.abs(c-Math.sin(u)*v)<.051);
    assert.ok(Math.abs(h-(276-y)/7.5)<.051&&Math.abs(c-(x-58)/7.5)<.051);
  }
  await fit(f);await choose(0);await choose(1);
  await f.waitFor();
  assert.deepEqual(await read.locator("strong").allTextContents(),["0 kt head","30 kt cross"]);
});
