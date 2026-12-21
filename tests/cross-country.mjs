import assert from "node:assert/strict";
import {tripPlan} from "../js/viz/xcplan.js";
import {diagramTest} from "./viz-driver.mjs";

const plan=tripPlan();
assert.deepEqual(plan.log.at(-1),{fix:"Total",nm:86,ete:"43:11",gal:"6.1"});
assert.equal(plan.log.slice(0,-1).reduce((sum,leg)=>sum+leg.nm,0),86);
assert.deepEqual([plan.eta,plan.delayed,plan.updated,plan.actual,plan.updatedGal.toFixed(1)],["1753Z","2053Z","1758Z",108,"5.4"]);
assert.deepEqual([Math.round(plan.heading),Math.round(plan.gs),plan.arrival.toFixed(1)],[66,119,"30.9"]);
if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const f=await open("gl14/xc",".xcp");
  const choice=f.locator(".xcp-answers button");
  const next=f.locator(".xcp-next"), select=f.locator("select");
  const arts=new Set();
  await p.evaluate(()=>document.fonts.ready);
  for(const [i,correct] of [1,2,0,1,2,0,2,1,0,1].entries()){
    assert.equal(await select.inputValue(),String(i));
    assert.equal(await next.isVisible(),false);
    arts.add(await f.locator("svg").innerHTML());
    assert.equal(await f.locator("svg").getAttribute("aria-label").then(t=>t.length>20),true);
    for(const j of [(correct+1)%3,(correct+2)%3,correct]){
      await press(choice.nth(j));
      assert.equal(await next.isVisible(),j===correct);
      assert.match(await f.getByRole("status").innerText(),j===correct?/^That fits/ : /^Check again/);
      await fit(f,44);
    }
    if(i===4)assert.equal(await f.locator("tbody tr").count(),5);
    if(i===8)assert.match(await next.textContent(),/on-time/);
    if(i===9){
      await press(f.getByRole("button",{name:"Previous planning step"}));
      assert.match(await f.getByRole("status").innerText(),/ends at Ashford/);
      await next.focus();
      await p.keyboard.press("Enter");
      assert.equal(await select.inputValue(),"9");
      assert.match(await f.getByRole("status").innerText(),/1758Z/);
    }
    await press(next);
  }
  assert.equal(arts.size,10);
  assert.equal(await select.inputValue(),"0");
  assert.equal(await f.locator(".right").count(),0);
  await select.selectOption("4");
  assert.equal(await f.locator("table").count(),0);
});
