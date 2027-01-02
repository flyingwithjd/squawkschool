import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {reading} from "../js/viz/dme.js";
for(let n=0;n<=40;n++)for(let h=1;h<=8;h++)for(const leg of ["in","out","arc"]){
  const {range,rate}=reading(n/10,h/4,leg);
  assert(Math.abs(range**2-((n/10)**2+(h/4)**2))<1e-9);
  const dt=.000001;
  const dx=(leg==="in"?-1:leg==="out"?1:0)*dt;
  const after=Math.sqrt((n/10+dx)**2+(h/4)**2);
  assert(Math.abs(Math.abs(after-range)*100/dt-rate)<.501);
}
if(process.env.BROWSER)await diagramTest(async({open,fit,press})=>{
  const f=await open("gl14/gps/view/3",".dme-triangle");
  const alt=()=>f.locator(".stage svg").getAttribute("aria-label");
  const change=(i,n)=>f.locator("input").nth(i).fill(String(n));
  // The lesson opens on the circle its question describes.
  assert.match(await alt(),/1.41 NM.*Constant range.*0 kt/);
  await press(f.locator(".chip").nth(0));
  assert.match(await alt(),/1.41 NM.*71 kt/);
  await change(0,0);
  assert.match(await alt(),/1.00 NM.*Overhead.*0 kt/);
  await press(f.locator(".chip").nth(1));
  assert.match(await alt(),/1.41 NM.*Constant range.*0 kt/);
  for(const [leg,n,h] of [[0,.1,.25],[1,4,1],[1,.1,2],[2,4,2],[1,0,2]]){
    await press(f.locator(".chip").nth(leg));
    await change(0,n);
    await change(1,h);
    await fit(f);
    assert((await alt()).includes(reading(n,h,"in").range.toFixed(2)+" NM"));
  }
});
