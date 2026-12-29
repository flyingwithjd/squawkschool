import assert from "node:assert/strict";
import {relative} from "../js/viz/bearing.js";
import {diagramTest} from "./viz-driver.mjs";
import {retinaHit} from "../js/viz/blindspot.js";

// A wider target separation shifts the inverted image along the same
// retinal arc. It should enter and then leave one fixed nerve opening.
const positions=Array.from({length:64},(_,i)=>retinaHit(i+20));
for (const [i,{x,y,slope}] of positions.entries()){
  assert.ok(Math.abs(Math.hypot(x,y)-60)<1e-8);
  assert.ok(Math.abs(x+(52+y)*slope)<1e-8);
  if(i)assert(x<positions[i-1].x);
}
assert.match(positions.map(p=>+p.disc).join(""),/^0+1+0+$/);
assert.equal(retinaHit(60).disc,true);

await diagramTest(async({open,press,fit})=>{
  const exercise=await open("gl4/see",".viz.lookout");
  const seconds=exercise.locator('input[type="range"]');
  const extent=()=>exercise.locator(".sight-target").evaluateAll(nodes=>nodes.map(el=>el.getBBox().width));
  const ranges=()=>exercise.locator(".sight-range").allTextContents();
  for(let i=0;i<4;i++){
    const start=await extent();
    const skip=exercise.locator(".lookout-step");
    for(const t of [5,10,15,20,0]){
      await press(skip);
      assert.equal(await seconds.inputValue(),String(t));
      assert.equal(await skip.innerText(),t===20?"Reset":"+5 s");
      assert.doesNotMatch(await seconds.getAttribute("aria-valuetext"),/nautical miles/);
    }
    assert.deepEqual(await ranges(),["",""]);
    const steady=Math.abs(relative(i,-1,20).bearing-relative(i,-1,0).bearing)<.01?0:1;
    await press(exercise.locator(".chip").nth(steady));
    const end=await extent();
    assert.ok(end[steady]>2.5*start[steady]);
    for(const t of [20,15,10,5,0]) {
      await seconds.fill(String(t));
      assert.deepEqual(await ranges(),[-1,1].map(side=>(side<0?"L ":"R ")+relative(i,side,t).distance.toFixed(2)+" NM"));
      await fit(exercise,40);
    }
    await press(exercise.getByText("New view"));
  }
  const tabs=await open("gl17/eyes",".switch-lesson-view");
  const root=tabs.locator("..");
  const view=root.locator(".scanb");
  const select=k=>press(view.locator('[data-v="'+k+'"]'));
  for(let n=1;n<=7;n++){
    await select(n);
    await fit(view,44);
    assert.ok((await view.locator("svg.full").getAttribute("aria-label")).startsWith("Block "+n+" of seven."));
  }
  await select(6);
  let pos=null;
  for(const side of ["center","left","right"]){
    await select(side);
    const {target,inPost}=await view.locator("svg.full").evaluate(svg=>{
      const target=svg.querySelector(".right-traffic").getBBox();
      const path=svg.querySelector(".right-post path");
      // The aircraft's wings span the widest part of its silhouette.
      return {target:[target.x,target.y,target.width,target.height],inPost:[0,.5,1].map(f=>{
        const pt=new DOMPoint(target.x+f*target.width,target.y+target.height*.5);
        return path.isPointInFill(pt.matrixTransform(svg.getCTM()).matrixTransform(path.getCTM().inverse()));
      })};
    });
    if(pos)assert.deepEqual(target,pos);
    pos=target;
    assert.ok(inPost.every(v=>v===(side==="center")));
    await fit(view,44);
  }
  const tab=i=>press(tabs.locator("button").nth(i));
  await tab(1);
  const blind=root.locator(".blind-spot");
  for(const eye of ["right","left"]){
    await press(blind.locator('[data-v="'+eye+'"]'));
    for(const n of [20,83]){
      await blind.locator("input").evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event("input",{bubbles:true}));},n);
      await fit(blind,44);
      assert.ok(await blind.locator("svg.full").evaluate((svg,side)=>{
        const [a,b]=[...svg.querySelectorAll(":scope > g")].map(el=>el.getBoundingClientRect());
        const frame=svg.getBoundingClientRect();
        return a.x>frame.x&&a.right<frame.right&&b.x>frame.x&&b.right<frame.right&&(side==="right"?b.x>a.right:b.right<a.x);
      },eye));
    }
    await press(blind.locator('[data-v=model]'));
    for (const n of [20,60,83]){
      await blind.locator("input").fill(String(n));
      const svg=blind.locator("svg.full");
      assert.match(await svg.getAttribute("aria-label"),new RegExp(eye+" eye"));
      assert.equal(await svg.locator("text").last().textContent(),n===60?"X on blind spot":"X on receptors");
      assert.doesNotMatch(await svg.innerHTML(),/NaN|Infinity/);
      await fit(blind,44);
    }
    await press(blind.locator('[data-v=try]'));
    assert.equal(await blind.locator("svg.full text").count(),0);
  }
  await tab(2);
  const traffic=root.locator(".lookout");
  await press(traffic.locator(".chip").nth(1));
  assert.match(await traffic.locator(".explain").textContent(),/Yes.*right airplane/);
  await fit(traffic,40);
  await tab(0);
  await view.waitFor();
  assert.equal(await view.locator('[data-v="6"]').getAttribute("aria-pressed"),"true");
  assert.equal(await view.locator('[data-v="right"]').getAttribute("aria-pressed"),"true");
  await tab(2);
  await traffic.waitFor();
  assert.match(await traffic.locator(".explain").textContent(),/Yes.*right airplane/);
});
