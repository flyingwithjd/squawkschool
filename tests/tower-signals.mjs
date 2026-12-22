import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const actions={
  sg:[/cleared for takeoff/i,/cleared to land/i],
  fg:[/cleared to taxi/i,/return for landing/i],
  sr:[/^stop$/i,/give way.*circling/i],
  fr:[/taxi clear/i,/unsafe.*do not land/i],
  fw:[/starting point/i,/no airborne meaning/i],
  rg:[/extreme caution/i,/extreme caution/i]
};
await diagramTest(async({p,open,press,fit})=>{
  const f=await open("ap6/gun","figure.light-gun");
  const pick=key=>press(f.locator(`[data-v="${key}"]`));
  const seen=new Set();
  const panel=f.locator("svg[data-signal]");
  const get=()=>panel.evaluate(el=>[el.dataset.location,el.dataset.signal]);
  for(const position of ["air","ground"]){
    await pick(position);
    for(const [code,pair] of Object.entries(actions)){
      await pick(code);
      assert.deepEqual(await get(),[position,code]);
      assert.match(await f.locator(".caption .big").textContent(),pair[Number(position==="air")]);
      const ground=position==="ground", pavement=panel.locator(".gun-surface");
      assert.equal(await pavement.getAttribute("data-surface"),!ground||code==="fr"?"runway":code==="sg"?"hold":"taxiway");
      const gear=await panel.evaluate(svg=>{
        const plane=svg.querySelector(".gun-aircraft").transform.baseVal.consolidate().matrix;
        const tire=[455,227].map(x=>new DOMPoint((630-x)*172/1260,190*172/1260).matrixTransform(plane));
        const shadows=[...svg.querySelectorAll(".gun-surface ellipse")].map(e=>e.parentNode.transform.baseVal.consolidate().matrix);
        return tire.map(({x,y},i)=>shadows[i]?Math.hypot(shadows[i].e-x,shadows[i].f-y):null);
      });
      assert.ok(gear.every(delta=>ground?delta!==null&&delta<.01:delta===null));
      const hint=await f.locator(".explain").textContent();
      if(position==="ground")assert.match(hint,/ailerons or rudder/);
      if(position==="air"){
        assert.doesNotMatch(hint,/ailerons/);
        if(code!=="fw")assert.match(hint,/rock the wings/);
      }
      const blocks=await f.locator(".gun-samples i").evaluateAll(list=>list.map(n=>getComputedStyle(n).backgroundColor));
      assert.equal(new Set(blocks).size,code.startsWith("s")?1:2);
      if(code.startsWith("f"))assert.match(blocks[1],/, 0\)$/);
      assert.equal(await panel.locator(".gun-primary").evaluate(n=>getComputedStyle(n).animationName==="none"),!process.env.MOTION||code.startsWith("s"));
      await fit(f,44);
    }
  }
  await press(f.locator(".gun-test"));
  for(let i=0;i<12;i++){
    const [where,key]=await get(),item=where+key;
    assert.ok(!seen.has(item));
    seen.add(item);
    const choices=f.locator(".gun-choices button");
    assert.equal(await choices.count(),3);
    assert.equal(await f.locator(".gun-result").textContent(),"");
    assert.equal(await f.locator(".explain").textContent(),"");
    const correct=choices.filter({hasText:actions[key][Number(where==="air")]});
    assert.equal(await correct.count(),1);
    if(i%2)await press(correct);
    else await press(f.locator(`.gun-choices [data-key]:not([data-key="${key}"])`).first());
    assert.match(await f.locator(".gun-result").textContent(),i%2?/Correct/:/Check again/);
    assert.equal(await f.locator(".gun-choices .right").getAttribute("data-key"),key);
    await fit(f,44);
    await press(f.locator(".gun-next"));
  }
  assert.deepEqual(await get(),["ground","rg"]);
  assert.equal(await f.locator(".gun-options").isVisible(),true);
  assert.ok(!await p.locator(".gun-choices").isVisible());
});
