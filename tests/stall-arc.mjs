// 172SIM Rev. 5 pp. 2-5 and 5-12. Measure the displayed angles on the
// common gauge independently of the teaching marker's implementation.
import assert from "node:assert/strict";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";

const rows=[
  [0, "1.00",48,53,20],
  [30,"1.15",52,57,16],
  [45,"1.41",57,63,11],
  [60,"2.00",68,75,0]
];

await diagramTest(async({p,open,press,fit})=>{
  const visual=await open("vs1/marked",".page-visual");
  const tab=name=>press(visual.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  const fig=visual.locator(".stall-arc");
  const dial=fig.getByRole("img");
  const button=bank=>fig.getByRole("button",{name:bank+"°",exact:true});
  const caption=()=>fig.locator(".caption").innerText();
  const select=async bank=>press(button(bank));
  const active=async bank=>{
    assert.equal(await button(bank).getAttribute("aria-pressed"),"true");
    assert.equal(await fig.locator(".chips [aria-pressed=true]").count(),1);
  };

  await visual.locator(".vspd").waitFor();
  await tab("Stall margin");
  await dial.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await active(0);
  const smallest=await dial.locator("text").evaluateAll(labels=>Math.min(...labels.map(t=>{
    const m=t.getScreenCTM();
    return parseFloat(getComputedStyle(t).fontSize)*Math.hypot(m.a,m.b);
  })));
  assert.ok(smallest>=11,"Smallest dial label is "+smallest+" px");
  const setup=await fig.innerText();
  assert.match(setup,/2,550 lb/i);
  assert.match(setup,/Flaps up · Power off/i);
  assert.match(setup,/coordinated · holding altitude/i);
  assert.match(setup,/forward CG limit/i);
  assert.match(setup,/gold triangle is a study aid/i);
  const gauge=()=>dial.locator(".dial-arcs").innerHTML();
  const original=await gauge();
  for(const [bank,load,kias,kcas,gap] of rows){
    await select(bank);
    await active(bank);
    assert.equal(await gauge(),original,"A bank change moved the needle or the painted arcs");
    const angles=await dial.evaluate(svg=>{
      const angle=el=>Array.from(el.transform.baseVal).find(t=>t.type===SVGTransform.SVG_TRANSFORM_ROTATE).angle;
      const marker=svg.querySelector(".stall-marker > g:last-child");
      const pointer=svg.querySelector("[data-pointer=speed]");
      return [angle(marker),angle(pointer)];
    });
    // Gauge runs from 30 kt at −150° to 180 kt at +150°.
    assert.ok(Math.abs((angles[0]+150)/2+30-kias)<.01);
    assert.ok(Math.abs((angles[1]-angles[0])/2-gap)<.01);
    const labels=await dial.locator(".stall-readout text").allTextContents();
    for(const entry of [bank+"° bank",load+" G","68 KIAS","≈"+kias+" KIAS",kcas+" KCAS"]){
      assert.ok(labels.includes(entry),entry);
    }
    const words=await fig.getByRole("status").textContent();
    assert.ok((await dial.getAttribute("aria-label")).includes(words));
    for(const text of [load+" G",kias+" knots indicated",kcas+" knots calibrated","68 KIAS"]){
      assert.ok(words.includes(text),text);
    }
    assert.ok((await caption()).includes(gap?gap+" kt above":"At the charted stall speed"));
    await fit(fig,44);
  }
  assert.match(await fig.locator(".explain").innerText(),/twice.*weight.*critical angle of attack.*inside the green arc/);
  await tab("Flap limits");
  await visual.locator(".vspd").waitFor();
  await tab("Stall margin");
  await active(60);
  await button(45).press("Space");
  await active(45);
  await navigateSchool(p,"/lesson/vs1/dial");
  await p.locator('[data-reading-page="vs1/dial"]').waitFor();
  await p.goBack();
  await dial.waitFor();
  await active(45);
  await press(p.locator(".study-nav [aria-label='Check yourself']"));
  const ask=p.locator(".study-ask");
  assert.match(await ask.innerText(),/green arc/);
  await press(ask.locator(".answer-toggle"));
  assert.match(await ask.locator(".why-change").innerText(),/same bank/);
  await press(ask.getByRole("button",{name:"Find in text"}));
  assert.match(await p.locator(".study-focus").innerText(),/coordinated level turn/);

  // The teaching view should offer the readings without prematurely
  // announcing the answer through the caption or status region.
  await navigateSchool(p,"/teach/vs1/marked/2");
  await p.locator(".teaching .stall-arc").waitFor();
  for(const bank of [0,60]){
    await select(bank);
    assert.doesNotMatch(await fig.innerText(),/kt above|at the charted stall speed/i);
    assert.doesNotMatch(await dial.getAttribute("aria-label"),/kt above|at the charted stall speed/i);
    assert.ok(await fig.locator(".explain").isHidden());
    await fit(fig,44);
  }
  await press(p.getByText("Show reasoning",{exact:true}));
  await fig.locator(".explain").waitFor();
  await fit(fig,44);
});
