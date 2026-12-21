import assert from "node:assert/strict";
import {contributions} from "../js/viz/dragcurve.js";
import {diagramTest} from "./viz-driver.mjs";
const speeds=Array.from({length:91},(_,i)=>i+55);
for(const k of speeds){
  const {induced,parasite,total,power}=contributions(k);
  assert.ok(Math.abs(induced+parasite-total)<1e-8);
  assert.ok(Math.abs(total*k/100-power)<1e-8);
  assert.equal(Math.sign(k-100),Math.sign(parasite-induced));
}
for(const [key,min] of [["total",100],["power",76]]){
  assert.equal(speeds.reduce((v,k)=>contributions(k)[key]<contributions(v)[key]?k:v),min);
}
await diagramTest(async({p,open,press,fit})=>{
  const chart=await open("gl3/drag",".viz.drag-cost");
  for(const [curve,speed,val] of [["induced",55,"1.65"],["parasite",120,"0.72"],["total",100,"1.00"]]){
    await press(chart.locator("[data-v="+curve+"]"));
    await chart.getByRole("slider").fill(String(speed));
    assert.ok((await chart.getByRole("img").textContent()).includes(val+"×"));
    await fit(chart,44);
  }
  const wake=await open("gl3/vortex",".viz.wake-flow");
  for(const [mode,first,last] of [["land","Jet lands","You land"],["dep","You rotate","Jet rotates"],["after","You land","Jet rotates"]]){
    await press(wake.locator("[data-v="+mode+"]"));
    const at=async t=>Number(await wake.locator("svg").getByText(t,{exact:true}).getAttribute("x"));
    assert.ok((await at(first))<(await at(last)));
    assert.equal(await wake.getByRole("slider").count(),0);
    await fit(wake,44);
  }
  await press(wake.locator("[data-v=xw]"));
  const cores=await p.evaluate(async()=>{
    const {corePositions}=await import("./js/viz/wake.js");
    return Array.from({length:17},(_,i)=>corePositions(i-8));
  });
  for(let i=0;i<=16;i++) {
    const [l,r]=cores[i];
    assert.equal(l,360-cores[16-i][1]);
    assert.ok(l<r&&l>21&&r<339);
    if(i)assert.ok(l>cores[i-1][0]);
  }
  assert.equal(cores[11][0],138);
  assert.equal(cores[5][1],222);
  for(const v of [-8,-3,0,3,8]){
    await wake.getByRole("slider").fill(String(v));
    assert.equal(await wake.locator("[data-core]").count(),2);
    assert.ok((await wake.getByRole("img").getAttribute("aria-label")).includes(!v?"Calm":v>0?"from left":"from right"));
    await fit(wake,44);
  }
  const motion=await p.evaluate(()=>matchMedia("(prefers-reduced-motion:reduce)").matches);
  const spin=wake.locator("[data-core]").first();
  const read=()=>spin.getAttribute("transform");
  const start=await read();
  await p.waitForTimeout(200);
  assert.equal(start===await read(),motion);
  await press(wake.locator("[data-v=land]"));
  assert.equal(await wake.locator("[data-core]").count(),0);
});
