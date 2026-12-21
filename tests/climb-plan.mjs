import assert from "node:assert/strict";
import {plan} from "../js/viz/climb-plan.js";
import {compute} from "../js/viz/densalt.js";
import {diagramTest} from "./viz-driver.mjs";

// Independent transcription by column from C172S Nav III Fig 5-7.
// Includes the 4-minute jump and 0.6 gal in the final 1,000 ft.
const time=[0,1,3,4,6,8,10,12,14,17,20,24,28];
const fuel=[0,.4,.8,1.2,1.5,1.9,2.2,2.6,3,3.4,3.9,4.4,5];
const miles=[0,2,4,6,8,10,13,16,19,22,27,32,38];
let total=0;
for(let start=0;start<6;start++)for(let stop=6;stop<=12;stop++)for(const hot of [0,10,20]){
  const c=plan(start,stop,hot);
  const from=[time,fuel,miles].map(d=>d[start]), to=[time,fuel,miles].map(d=>d[stop]);
  assert.deepEqual(c.from,from);
  assert.deepEqual(c.to,to);
  from.forEach((n,k)=>{
    assert.ok(Math.abs(c.standard[k]-(to[k]-n))<1e-8);
    assert.ok(Math.abs(c.adjusted[k]-(to[k]-n)*(1+hot*.01))<1e-8);
  });
  assert.ok(Math.abs(c.total-c.adjusted[1]-1.4)<1e-8);
  total++;
}
assert.throws(()=>plan(5,5,0));
assert.throws(()=>plan(2,13,10));
assert.equal(plan(2,6,10).total,2.94);
assert.equal(plan(4,6,0).total,2.1);
assert.equal(Math.round(compute(6000,29.92,27).da/100),87);
console.log(total,"climb segments and the Figure 8 cross-check passed");
await diagramTest(async({open,fit,press,p})=>{
  const d=await open("gl5/da",".viz.density");
  const inp=d.locator("input");
  const read=d.locator(".da-plot svg");
  for(const [field,setting,t] of [[5000,30.1,30],[6000,29.92,27],[0,31,-20],[9000,28.8,45],[0,29.92,15]]){
    for(const [i,x] of [field,setting,t].entries())await inp.nth(i).fill(String(x));
    await fit(d);
    const {pa,da}=compute(field,setting,t);
    const label=await read.getAttribute("aria-label");
    const fmt=n=>n.toLocaleString("en-US")+" ft";
    assert.ok(label.includes(fmt(Math.round(pa)))&&label.includes(fmt(Math.round(da/10)*10)),label);
    const pos=await read.locator("circle").last().evaluate(n=>[n.cx.baseVal.value,n.cy.baseVal.value]);
    assert.ok(Math.abs((pos[0]-66)/4.2-20-t)<.001);
    assert.ok(Math.abs((201-pos[1])/.00775-6000-da)<5.01);
    await press(d.locator('[data-v="bars"]'));
    assert.equal(await d.locator(".da-value b").innerText(),fmt(Math.round(da/10)*10));
    await fit(d);
    await press(d.locator('[data-v="chart"]'));
  }
  await open("gl5/speeds",".climb-compare");
  await press(p.locator(".switch-lesson-view button").nth(1));
  const cp=p.locator(".climb-plan");
  await cp.waitFor();
  const values=async()=>cp.locator("tbody tr").last().innerText();
  await fit(cp);
  const base=await cp.locator(".ctrl").boundingBox();
  await press(cp.locator('[data-v="10"]'));
  const next=await cp.locator(".ctrl").boundingBox();
  assert.ok(Math.abs(base.height-next.height)<2);
  assert.match(await cp.locator("h3").innerText(),/2\.94 gal/);
  assert.match(await values(),/7\.7\s+1\.54\s+9\.9/);
  for(const from of [0,5])for(const to of [6,12])for(const temp of [0,10,20]){
    await cp.locator("input").first().fill(String(from));
    await cp.locator("input").last().fill(String(to));
    await press(cp.locator('[data-v="'+temp+'"]'));
    await fit(cp);
    const pos=await cp.locator("svg").evaluate(s=>{
      const p=s.querySelector("image").getBoundingClientRect();
      const x=[...s.querySelectorAll("circle")].map(c=>c.cx.baseVal.value);
      return {x,clash:[...s.querySelectorAll("text")].some(t=>{
        const r=t.getBoundingClientRect();
        return r.right>p.left&&r.left<p.right&&r.bottom>p.top&&r.top<p.bottom;
      })};
    });
    assert.ok(!pos.clash,"aircraft label overlap at "+to);
    assert.ok(Math.abs((pos.x[1]-pos.x[0])/5.95-plan(from,to,temp).adjusted[2])<.01);
  }
});
