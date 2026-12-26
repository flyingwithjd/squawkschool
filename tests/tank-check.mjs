// One continuous walk, including returning to the cockpit with an
// unresolved indication after a student jumped straight to the wing.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {illustration} from "../js/viz/checklist-art.js";

for(const panel of ["g","r"]){
  for(const id of ["rlevel","llevel"]){
    const draw=(sampled,fault)=>illustration({part:"tank",id},{sampled,fault,panel});
    assert.equal(draw(false,true),draw(false,false));
    assert.doesNotMatch(draw(false,false),/17\.5 gal|>12<|>18</);
    assert.match(draw(true,true),/>12</);
    assert.match(draw(true,false),/>18</);
  }
  const compare=(sampled,fault)=>illustration({part:"gauges",id:"review"},{sampled,panel,fault});
  assert.notEqual(compare(true,true),compare(true,false));
  // Revealing an indication should not change where the needle points.
  const arc=svg=>svg.match(/<(?:g|path) [^>]+>/g);
  for(const bad of [true,false])assert.deepEqual(arc(compare(false,bad)),arc(compare(true,bad)));
}

const base=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,width,fit})=>{
  await p.goto(base+"/teach/gl1/walk");
  const root=p.locator(".cl-book");
  const el=sel=>root.locator(sel);
  const act=(name,extra="")=>press(el('[data-act="'+name+'"]'+extra));
  const line=id=>el('[data-line="'+id+'"]');
  const go=id=>line(id).evaluate(b=>b.click());
  const click=i=>act("answer",'[data-answer="'+i+'"]');
  const text=()=>el(".cl-part").textContent();
  const fitArt=()=>fit(el(".cl-art"));
  for(const panel of ["r","g"]){
    const select=el(".cl-panel");
    if(await select.inputValue()!==panel)await select.selectOption(panel);
    assert.equal(await el(".cl-line[aria-current]").getAttribute("data-line"),"rlevel");
    assert.match(await text(),/Gauge~18Plan16Tank—/);
    await fitArt();
    await act("do");
    assert.match(await text(),/Tab · 17.5 gal.*Gauge~18Plan16Tank12/);
    await fitArt();
    await click(0);
    assert.match(await el(".cl-warning").innerText(),/short/);
    await click(1);
    await act("fresh");
    assert.match(await text(),/Tank—/);
    await act("do");
    assert.match(await text(),/Gauge~18Plan16Tank18/);
    await click(0);
    await go("llevel");
    await act("do");
    await click(0);
    assert.ok(await line("llevel").evaluate(b=>b.classList.contains("is-done")));
    await go("gauges");
    await act("do");
    await fitArt();
    assert.doesNotMatch(await text(),/LOW/);
    await click(0);
    await act("fault");
    assert.match(await text(),panel==="g"?/LOW FUEL L/:/L LOW FUEL/);
    await act("do");
    await fitArt();
    await click(1);
    assert.ok(!(await line("llevel").evaluate(b=>b.classList.contains("is-done"))));
    await go("llevel");
    await act("do");
    assert.match(await text(),/GaugeLOWPlan16Tank18/);
    await click(0);
    assert.match(await el(".cl-warning").innerText(),/nearly empty/);
    await click(1);
    assert.equal(await el(".cl-line[aria-current]").getAttribute("data-line"),"gauges");
    await act("fresh");
    await act("do");
    await click(0);
    await go("llevel");
    await act("do");
    assert.match(await text(),/Gauge~18Plan16Tank18/);
    await click(0);
    await act("fault");
    await act("do");
    assert.match(await text(),/Gauge~18Plan16Tank12/);
  }
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")||"{}").checklists?.phases);
  assert.ok(!saved||!Object.keys(saved).length);
  console.log(width,"verified both wings and panel types, gauge comparison, low warning and isolated teaching");
});
