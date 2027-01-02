import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {SIGNS} from "../js/viz/signs.js";
import {plates} from "../js/viz/sign-view.js";
const ids=SIGNS.map(s=>s.id);
assert.deepEqual(ids.slice().sort(),Object.keys(plates).sort());
// AIM 2-3-9 and AC 150/5340-18H Fig 1-11. Solids above dashed rows.
assert.match(plates.rbound.art,/M-78 -11L78 -11.*M-78 -4L78 -4.*M-69 3L-48 3/);
await diagramTest(async({open,p,press,fit})=>{
  const fig=await open("ap4/drill","figure.signs");
  const seen=new Set();
  const scene=fig.locator(".sg-scene");
  const before=await scene.getAttribute("aria-label");
  for(let n=0;n<ids.length;n++){
    const choices=fig.locator(".sg-choices button");
    assert.equal(await choices.count(),0);
    await press(fig.getByRole("button",{name:"Show choices"}));
    assert.equal(new Set(await choices.allTextContents()).size,4);
    await press(choices.first());
    const win=await fig.locator(".sg-choices button.correct").getAttribute("data-sign");
    if(!n)assert.equal(win,"dir","the opening question is about the next taxiway turn");
    assert(!seen.has(win),"duplicate "+win);
    seen.add(win);
    const missed=await choices.first().getAttribute("data-sign")!==win;
    assert.equal(await fig.locator(".sg-compare svg").count(),missed?2:0);
    const count=await fig.locator(".sg-details .label").first().innerText();
    assert.ok(await choices.last().isDisabled());
    await choices.last().evaluate(el=>el.click());
    assert.equal(await fig.locator(".sg-details .label").first().innerText(),count);
    await fit(fig);
    await press(fig.locator(".sg-feedback button"));
  }
  assert.equal(seen.size,ids.length);
  assert.ok(before);
  await press(fig.locator("[data-v=learn]"));
  for(const k of ids){
    const btn=fig.locator('[data-sign="'+k+'"]');
    await press(btn);
    const alt=await scene.getAttribute("aria-label");
    assert.equal(alt,await btn.getAttribute("aria-label"));
    const ladder=["ils","ibound","apch"].includes(k);
    const lines=["hold","toff","rbound"].includes(k);
    assert.equal(await scene.locator(".sg-ladder path").count(),ladder?10:0,k+" Pattern B");
    assert.equal(await scene.locator(".sg-limit path").count(),lines?15:0,k+" Pattern A");
    if(k==="apch"){
      await press(fig.locator("[data-v=lines]"));
      assert.equal(await scene.locator(".sg-limit path").count(),15,"older approach hold");
      await press(fig.locator("[data-v=ladder]"));
      assert.equal(await scene.locator(".sg-ladder path").count(),10);
    }
    if(k==="rbound")assert.match(alt,/solid black lines above two dashed/);
    if(["rloc","dist","noent"].includes(k)){
      const paint=await scene.locator(".sg-dashes path").evaluateAll(nodes=>nodes.map(n=>{
        const {x,y,width,height}=n.getBBox();
        return {x,y,width,height};
      }));
      assert.ok(paint.length>=5);
      for(const [i,dash] of paint.entries()){
        assert.ok(dash.height>0&&dash.y>50&&dash.y+dash.height<144);
        if(!i)continue;
        const next=paint[i-1];
        assert.ok(dash.height<next.height&&dash.width<next.width);
        assert.ok(dash.y+dash.height<next.y);
        assert.ok(dash.x<next.x);
      }
    }
    await fit(fig);
  }
  assert.equal(await p.locator(".sg-wall .sg-btn").count(),ids.length);
});
