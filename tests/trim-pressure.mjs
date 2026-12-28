import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { trimFeel } from "../js/viz/trim-pressure.js";

// A pilot holding the picture does the balance of the work. Ease the
// pressure and look for the *initial* pitch tendency, including overtrim.
for(const start of ["pull","push"]){
  const sign=start==="pull"?1:-1;
  for(let trim=-4;trim<=4;trim++){
    const hold=trimFeel(start,trim,false),ease=trimFeel(start,trim,true);
    assert.equal(hold.hand,3*sign-trim);
    assert.equal(Math.abs(hold.horizon),0);
    assert.equal(ease.hand,0);
    assert.equal(Math.sign(ease.horizon)||0,Math.sign(trim-3*sign));
    assert.equal(hold.yoke,trimFeel(start,0,false).yoke);
    assert.equal(Math.sign(ease.yoke-hold.yoke),Math.sign(trim-3*sign));
    assert.ok(Math.abs(ease.yoke)<1);
  }
}
await diagramTest(async({open,fit,press})=>{
  const host=await open("fl2/att",".page-visual");
  const tab=name=>press(host.locator(".switch-lesson-view").getByRole("button",{name}));
  await tab("Trim");
  const panel=host.locator(".trim-pressure");
  const read=()=>panel.evaluate(el=>({
    caption:el.querySelector(".caption").innerText,
    result:el.querySelector(".caption").dataset.result,
    hand:el.querySelector("svg.full").getAttribute("aria-label"),
    position:el.querySelector(".pf-wheel").getAttribute("transform"),
    view:el.querySelector(".sight-land").style.transform
  }));
  const btn=name=>panel.getByRole("button",{name,exact:true});
  const pick=name=>press(btn(name));
  await panel.waitFor();
  assert.equal(await panel.locator('.pf-wheel use[href="#squawk"]').count(),1);
  for(const pull of [true,false]){
    const desired=pull?"Nose up":"Nose down",opposite=pull?"Nose down":"Nose up";
    await pick(pull?"Pulling":"Pushing");
    const initial=await read();
    assert.match(initial.hand,/3 marks/);
    await pick("Ease grip");
    const miss=await read();
    assert.notEqual(miss.position,initial.position);
    assert.notEqual(miss.view,initial.view);
    assert.match(miss.caption,pull?/drops/:/rises/);
    assert.equal(await btn(desired).isDisabled(),true);
    await pick("Hold");
    assert.deepEqual(await read(),initial);
    await pick(opposite);
    assert.match((await read()).hand,/4 marks/);
    for(let n=3;n>=0;n--){
      await pick(desired);
      const next=await read();
      assert.equal(next.position,initial.position);
      assert.equal(next.view,initial.view);
      assert.match(next.hand,n?new RegExp(n+" mark"):/No hand pressure/);
    }
    await pick("Ease grip");
    const neutral=await read();
    assert.equal(neutral.position,initial.position);
    assert.equal(neutral.view,initial.view);
    assert.equal(neutral.result,"balanced");
    await fit(panel);
    await tab("Sight picture");
    await tab("Trim");
    await panel.waitFor();
    assert.deepEqual(await read(),neutral,"Remember the experiment across tabs.");
    await pick("Hold");
    await pick(desired);
    assert.equal(await btn(desired).isDisabled(),true);
    await pick("Ease grip");
    assert.match((await read()).caption,pull?/rises/:/drops/);
  }
});
