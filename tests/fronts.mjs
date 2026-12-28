// Front profiles, two analysis times and the surface-modification exercise.
import {diagramTest} from "./viz-driver.mjs";
import {mass} from "../js/viz/models-weather.js";
import assert from "node:assert/strict";

const samples=new Set(), outcomes=new Map();
for(let n=0;n<120;n++){
  const result=mass.check(n);
  // Derive the outcome from the two temperatures, independent of the model.
  const [,air,surface]=result.desc.match(/at ([-\d]+) °C.+at ([-\d]+) °C/);
  const change=Math.sign(Number(surface)-Number(air));
  assert.equal(result.answer,["More stable, with less mixing","Little change in stability","Less stable, with more mixing"][change+1]);
  outcomes.set(change,(outcomes.get(change)||0)+1);
  samples.add(result.desc);
  assert.ok(result.art.includes(">?</text>"));
  assert.doesNotMatch(result.art,/from below|mixing|stable/i);
}
assert.equal(samples.size,120);
assert.deepEqual([-1,0,1].map(k=>outcomes.get(k)),[40,40,40]);
await diagramTest(async({open,fit,press,p})=>{
  const side=await open("gl7/front",".fr3d");
  const choose=async(root,key)=>press(root.locator(`button[data-v="${key}"]`));
  for(const kind of ["cold","warm"]){
    await choose(side,kind);
    const positions=new Set();
    for(const key of ["before","at","after"]){
      await choose(side,key);
      await fit(side);
      assert.equal(await side.locator(".fr-cmp dd").count(),6);
      positions.add(await side.locator(".fr-cmp").textContent());
      assert.equal(await side.locator(".fr3-tag.you").innerText(),"Field");
      assert.match(await side.locator(".fr3-tag.acc").textContent(),kind==="cold"?/Steep/:/Gentle/);
    }
    assert.equal(positions.size,3);
  }
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.nth(1));
  const plan=p.locator("figure.front-chart");
  for(const kind of ["cold","warm","stationary","occluded"]){
    await choose(plan,kind);
    for(const key of ["15Z","18Z"]){
      await choose(plan,key);
      await fit(plan);
      const art=plan.locator("svg");
      const desc=await art.getAttribute("aria-label");
      assert.ok(desc.startsWith(key));
      const east=key==="18Z"&&(kind==="cold"||kind==="occluded");
      assert.ok(desc.includes(east?"east of the field":"west of the field"));
      const colors=await art.locator("path").evaluateAll(ns=>[...new Set(ns.map(n=>n.getAttribute("fill")))]);
      assert.equal(colors.includes("#65afff"),kind==="stationary"||kind==="cold");
      assert.equal(colors.includes("#ff727b"),kind==="stationary"||kind==="warm");
      assert.equal(colors.includes("#d19afb"),kind==="occluded");
      if(kind==="warm") assert.ok(desc.includes(key==="15Z"?"OVC025":"OVC006"));
    }
  }
  await press(tabs.nth(0));
  await press(tabs.nth(1));
  assert.match(await plan.locator("svg").getAttribute("aria-label"),/18Z. Occluded/);
});
