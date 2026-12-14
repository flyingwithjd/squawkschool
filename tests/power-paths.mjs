import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const h=await open("gl2/other",".sec .hydraulics");
  const button=(name)=>h.getByRole("button",{name,exact:true});
  const both=button("Both brakes"),release=button("Release");
  const left=button("Left toe brake"),right=button("Right toe brake");
  const state=async(expected)=>{
    const value=await h.locator("[data-side]").evaluateAll(groups=>groups.map(g=>{
      const pressed=g.querySelector("[data-pedal]").getAttribute("aria-pressed")==="true";
      return pressed===g.classList.contains("pressing")?Number(pressed):9;
    }));
    assert.deepEqual(value,expected);
    assert.equal(await release.isEnabled(),expected.some(Boolean));
    await fit(h);
  };
  await state([0,0]);
  await press(left);
  await state([1,0]);
  await press(right);
  await state([1,1]);
  await left.focus();
  await p.keyboard.press("Enter");
  await state([0,1]);
  await p.keyboard.press("Space");
  await state([1,1]);
  await press(release);
  await state([0,0]);
  await press(both);
  await state([1,1]);
  await press(button("Gear demo"));
  const position=async()=>h.locator(".gear-rod").evaluate(g=>g.getBoundingClientRect().x);
  const stowed=await position();
  for(const [name,side] of [["Extend","left"],["Retract","right"]]){
    await press(button(name));
    await p.waitForFunction(text=>document.querySelector(".hydraulics [role=status]").innerText.includes(text),side+" side");
    if(process.env.MOTION)await p.waitForTimeout(775);
    assert.equal((await position())-stowed>25,name==="Extend");
    await fit(h);
  }
  await press(button("Toe brakes"));
  await state([1,1]);
  const views=p.locator(".sec .switch-lesson-view button");
  await press(views.nth(1));
  const t=p.locator(".sec .turbines");
  await t.waitFor();
  for(const [id,label] of Object.entries({jet:"EXHAUST JET",prop:"PROPELLER",shaft:"SHAFT POWER",fan:"BYPASS AIR"})){
    const b=t.locator('[data-engine="'+id+'"]');
    await press(b);
    assert.equal(await b.getAttribute("aria-pressed"),"true");
    assert.equal(await t.locator(".output-label").textContent(),label);
    await fit(t);
    if(process.env.SHOTS)await t.screenshot({path:process.env.SHOTS+"/"+id+p.viewportSize().width+".png"});
  }
  await press(views.first());
  await state([1,1]);
},{widths:"320,360,390,485,645,744,768,820,1024,1366"});
