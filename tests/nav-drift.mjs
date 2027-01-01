import assert from "node:assert/strict";
import {vectors} from "../js/viz/windtri.js";
import {diagramTest} from "./viz-driver.mjs";
const r=Math.PI/180;
let count=0;
for(const course of [0,5,90,210,265,355])for(let from=0;from<360;from+=5)for(let speed=0;speed<=60;speed+=5)for(let tas=80;tas<=160;tas+=5){
  for(const crab of [true,false]){
    const {actual,track,heading,ground,cross}=vectors(course,from,speed,tas,crab);
    const x=tas*Math.sin(heading*r)-speed*Math.sin(from*r);
    const y=-tas*Math.cos(heading*r)+speed*Math.cos(from*r);
    assert(Math.abs(x-actual[0])<1e-8&&Math.abs(y-actual[1])<1e-8);
    assert(Math.abs(x-ground*Math.sin(track*r))<1e-8&&Math.abs(y+ground*Math.cos(track*r))<1e-8);
    assert(Math.abs(x*Math.cos(course*r)+y*Math.sin(course*r)+(crab?0:cross))<1e-8);
    if(crab)assert.equal(track,course);
    else assert.equal(heading,course);
    count++;
  }
}
console.log(count,"corrected and uncorrected wind vector checks");
await diagramTest(async({open,fit,press})=>{
  const f=await open("gl14/wind",".wind-diagram");
  const result=()=>f.locator(".caption").innerText();
  assert.match(await result(),/13.6° left/);
  assert.match(await f.locator("svg.full").getAttribute("aria-label"),/Heading 076°, track 090°, 88 kt/);
  await press(f.locator("[data-v=straight]"));
  assert.match(await result(),/4.7 NM right/);
  // Use only the map scale and the projected leg to recover the
  // distance. A one-hour chart would display six times the drift.
  const measured=await f.locator("svg.full").evaluate(svg=>{
    const mark=svg.querySelector(".drift-offset path");
    const scale=svg.querySelector(".wind-scale");
    return mark.getTotalLength()*parseFloat(scale.textContent)/scale.querySelector("path").getTotalLength();
  });
  assert.ok(Math.abs(measured-40*Math.sin(Math.PI/4)/6)<.001);
  assert.match(await f.locator("svg.full").getAttribute("aria-label"),/Heading 090°, track 107°, 96 kt/);
  for(const [wind,speed,course,tas] of [[135,40,90,120],[0,60,90,80],[0,0,0,160],[270,40,90,120],[90,40,90,120],[180,5,185,80],[125,60,355,150]]){
    for(const [i,n] of [wind,speed,course,tas].entries())await f.locator("input").nth(i).fill(String(n));
    for(const step of ["straight","crab"]){
      await press(f.locator("[data-v='"+step+"']"));
      assert.doesNotMatch(await f.locator("svg.full").innerHTML(),/NaN|undefined/);
      await fit(f);
    }
  }
});
