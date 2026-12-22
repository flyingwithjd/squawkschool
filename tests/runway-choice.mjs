import {diagramTest} from "./viz-driver.mjs";
import assert from "node:assert/strict";
import {approachPaint} from "../js/viz/approach-paint.js";

for(const end of [9,18,27,36]){
  const other=end>18?end-18:end+18;
  const {numbers}=approachPaint(100,4800,end);
  const opposite=approachPaint(100,4800,other).numbers;
  const first=shapes=>shapes.filter(r=>r[0][0][1]<500);
  const far=shapes=>shapes.filter(r=>r[0][0][1]>4300);
  assert.equal(first(numbers).length,String(end).length);
  assert.deepEqual(far(opposite),first(numbers).map(r=>r.map(q=>q.map(([x,z])=>[-x,4800-z]))));
}

await diagramTest(async({open,press,fit})=>{
  const el=await open("gl19/how",".viz.runway-choice");
  const svg=el.locator(".stage svg");
  const click=k=>press(el.locator("[data-v="+k+"]"));
  for(const [k,across] of [["steady","8.7"],["gusts","13.9"],["shift","8.0"]]){
    await click(k);
    const before=await svg.getAttribute("aria-label");
    assert.ok(before.includes("16 min away")&&before.includes("24 min away"),before);
    assert.ok(!before.includes("kt across"));
    assert.equal(await svg.getByText("12 kt",{exact:true}).count(),0);
    assert.equal(await el.locator(".chip.on").count(),1);
    await fit(el);
    for(const choice of ["lake","home"]){
      await click(choice);
      const alt=await svg.getAttribute("aria-label");
      assert.ok(alt.includes(across+" kt across, 60 min left"),alt);
      assert.ok(alt.includes("0.0 kt across, 52 min left"),alt);
      const mark=svg.getByText("12 kt",{exact:true});
      assert.equal(await mark.count(),1);
      const end=await mark.evaluate(el=>{
        const tick=el.parentNode, component=tick.previousElementSibling;
        return component.getPointAtLength(0).x-tick.transform.baseVal.getItem(0).matrix.e;
      });
      assert.equal(end>0,k==="gusts","The horizontal component crosses the 12 kt tick only with the gust 60° off");
      const title=await el.locator(".explain h3").textContent();
      assert.match(title,k==="gusts"?(choice==="home"?/keeps/:/exceeds/):(choice==="lake"?/saves/:/later/));
      await fit(el);
    }
  }
  await click("home");
  assert.equal(await el.locator(".chip.on").count(),1);
});
