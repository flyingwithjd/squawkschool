import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {windPoint} from "../js/viz/circulation.js";

// On a north-up plot positive y is south. Tangents clockwise around a
// high have a positive cross product. A surface low must also converge.
let samples=0;
for(const high of [true,false])for(const sfc of [true,false]){
  for(let lane=0;lane<(sfc?4:3);lane++)for(let j=0;j<=250;j++){
    const [x,y,a]=windPoint(lane,j/250,sfc,high);
    const u=Math.cos(a*Math.PI/180),v=Math.sin(a*Math.PI/180);
    const outward=x*u+y*v,rotation=x*v-y*u;
    assert.equal(rotation>0,high);
    assert.ok(sfc?(high?outward>0:outward<0):Math.abs(outward)<1e-8);
    samples++;
  }
}
console.log(samples,"airflow vectors verified");
await diagramTest(async({open,fit,press})=>{
  const f=await open("gl7/circ","figure.circ");
  const sky=f.locator("svg");
  for(const [k,t] of [["sfc","Counterclockwise, in"],["aloft","High pressure"],["east","North of high"],["west","South of high"]]){
    await press(f.locator("[data-v="+k+"]"));
    await fit(f);
    assert.ok((await sky.textContent()).includes(t));
    if(k==="east"||k==="west"){
      assert.ok((await sky.textContent()).includes(k==="east"?"South of low":"North of low"));
      assert.equal(await sky.locator(".map-plane").count(),2);
      assert.match(await sky.getAttribute("aria-label"),k==="east"?/east across/:/west across/);
    }
  }
});
