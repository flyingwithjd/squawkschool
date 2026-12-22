import assert from "node:assert/strict";
import {swapResult} from "../js/viz/seat-swap.js";
import {diagramTest} from "./viz-driver.mjs";

// Use a full moment table to check each placement, then check the
// independently computed net shift and its direction.
const pairs={same:[160,160],a:[180,140],b:[140,180]};
for(const [name,[a,b]] of Object.entries(pairs)){
  const s=swapResult(name);
  assert.equal(s.weight,2000);
  assert.equal(s.initial,(70560+37*a+73*b)/2000);
  assert.equal(s.final,(70560+37*b+73*a)/2000);
  assert.equal(s.moment,36*(a-b));
  assert.equal(s.shift,36*(a-b)/2000);
  assert.ok(Math.abs(s.final-s.initial-s.shift)<1e-9);
}
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  const view=await open("gl5/shift/view/2",".viz.seat-swap");
  for(const [name,[a,b]] of Object.entries(pairs)){
    const s=swapResult(name);
    const stage=view.locator("svg.full");
    const select=v=>press(view.locator('[data-v="'+v+'"]'));
    await select(name);
    assert.equal(await view.locator('[data-v=before]').getAttribute("aria-pressed"),"true");
    for(const after of [false,true]){
      if(after)await select("after");
      const alt=await stage.getAttribute("aria-label");
      assert.ok(alt.includes(after?"B, "+b+" lb at 37":"A, "+a+" lb at 37"),alt);
      assert.ok(alt.includes(after?"A, "+a+" lb at 73":"B, "+b+" lb at 73"),alt);
      const cg=(after?s.final:s.initial).toFixed(2);
      assert.ok(alt.includes(cg+" inches"));
      assert.ok((await stage.textContent()).includes(cg+" in"));
      if(after)assert.match(await view.locator("h3").innerText(),a===b?/Same balance/:a>b?/0\.72 in aft/:/0\.72 in forward/);
      await fit(view);
    }
  }
});
console.log("Passenger swap positions, weights and moments passed");
