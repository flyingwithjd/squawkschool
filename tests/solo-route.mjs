import assert from "node:assert/strict";
import {routes} from "../js/viz/solo-route.js";
import {diagramTest} from "./viz-driver.mjs";
import {SETS} from "../js/viz/mnemo.js";

assert.deepEqual(routes.map(r=>r[1]),[0,18,32,45]);
assert.match(routes[1][2],/another airport/);
assert.match(routes[1][3],/takeoff and landing practice/);
assert.match(routes[2][3],/even without another landing/);
assert.match(routes[3][3],/without a fresh endorsement/);
assert.match(SETS.pilotdocs.items[3][2],/solo cross-country/);
if(process.env.BROWSER)await diagramTest(async({p,open,fit,press})=>{
  const pane=await open("rg1/solo/view/2",".solo-route");
  for(const [i,r] of routes.entries()){
    await press(pane.locator(".chip").nth(i));
    await fit(pane);
    if(i===2){
      const distance=await pane.locator("path.stream").evaluate(el=>{
        const length=el.getTotalLength();
        return Math.max(...Array.from({length:401},(_,j)=>{
          const p=el.getPointAtLength(j*length/400);
          return Math.hypot(p.x-54,p.y-98)/5.1;
        }));
      });
      assert.ok(Math.abs(distance-32)<.01,"Turn should reach 32 NM, got "+distance);
    }
    assert.equal(await pane.locator("h3").textContent(),r[2]);
    assert.ok((await pane.locator("svg").first().getAttribute("aria-label")).includes(r[0]));
  }
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.first());
  await p.locator(".worked-art").waitFor();
  await press(tabs.nth(1));
  await pane.waitFor();
  assert.equal(await pane.locator("h3").innerText(),routes[3][2]);
  for(const [id,key] of [["elig","pilotdocs"],["lim","limits"]]){
    const view=await open("rg1/"+id,".mnemo");
    for(const [i] of SETS[key].items.entries()){
      const item=view.locator("details").nth(i);
      await press(item.locator("summary"));
      await item.locator(".mn-scene").waitFor();
      await fit(item.locator(".mn-scene"));
      await press(item.locator("summary"));
    }
    await press(view.getByRole("button",{name:"Try 3 situations"}));
    assert.equal(await view.locator(".mn-scene").count(),0);
    await press(view.locator(".mn-pick").first());
    await view.locator(".mn-feedback .mn-scene").waitFor();
  }
});
