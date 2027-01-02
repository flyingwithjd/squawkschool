// The same trim setting, with and without air over the tail, plus flap limits
// and fixed slots. Run with MOTION=1 to check actual stops and restarts.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const tf=await open("gl2/secondary","figure.tf");
  const pick=key=>press(tf.locator(`.chip[data-v="${key}"]:visible`));
  const phase=()=>tf.locator(".tf-section").evaluate(svg=>{const f=svg.querySelector(".tf-flow");return f?getComputedStyle(f).strokeDashoffset:null;});
  const chain=()=>tf.locator(".tf-chain").innerText();
  const flow=async on=>{
    if(!process.env.MOTION)return;
    await p.waitForTimeout(on?2600:0);
    const a=await phase();
    await p.waitForTimeout(510);
    assert.equal(a!==await phase(),on);
  };
  // The presets keep working even if a drag silently stops updating the tab.
  // Start with actual pointer input and verify the setting sticks after release.
  const wheel=tf.getByRole("slider",{name:"Trim wheel"});
  const trim=async()=>Number(await wheel.getAttribute("aria-valuenow"));
  const drag=async sign=>{
    await wheel.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    const {x,y,width,height}=await wheel.boundingBox();
    const cx=x+width/2,cy=y+height/2;
    const track=await wheel.locator("svg rect").first().boundingBox();
    await p.mouse.move(cx,cy);
    await p.mouse.down();
    await p.mouse.move(cx,cy+sign*track.height*.18,{steps:4});
    const setting=await trim();
    assert.ok(sign*setting>0,"Drag should move the trim wheel");
    await wheel.dispatchEvent("pointermove",{pointerId:99,clientX:cx,clientY:cy});
    assert.equal(await trim(),setting,"Unrelated contact changed the trim setting");
    await wheel.dispatchEvent("pointercancel",{pointerId:99});
    await p.mouse.move(cx,cy+sign*track.height*.43,{steps:3});
    await p.mouse.up();
    const released=await trim();
    assert.ok(sign*released>sign*setting,setting+" to "+released);
    await p.mouse.move(cx,cy);
    assert.equal(await trim(),released,"Trim should stay set");
  };
  await drag(1);
  assert.match(await chain(),/Tab down/);
  await wheel.press("Home");
  assert.equal(await trim(),0);
  await drag(-1);
  assert.match(await chain(),/Tab up/);
  await wheel.press("0");
  await pick("parked");await pick("-1");
  assert.match(await chain(),/Tab up.*Without airflow/);
  await flow(false);
  await fit(tf);
  await pick("air");
  const dir=name=>tf.locator(`[data-force=${name}]`).getAttribute("data-dir");
  assert.match(await chain(),/Tab up.*elevator down.*tail goes up.*nose goes down/);
  if(!process.env.MOTION)assert.deepEqual([await dir("tab"),await dir("tail")],["down","up"]);
  await flow(true);
  await pick("1");
  assert.match(await chain(),/Tab down.*elevator up.*tail goes down.*nose goes up/);
  if(!process.env.MOTION)assert.deepEqual([await dir("tab"),await dir("tail")],["up","down"]);
  await pick("parked");
  await pick("flaps");
  await pick("10");
  assert.match(await tf.innerText(),/110 KIAS/);
  await pick("30");
  assert.match(await tf.innerText(),/85 KIAS/);
  assert.equal(await dir("lift"),"up");
  await fit(tf);
  await flow(true);
  await pick("trim");
  assert.match(await chain(),/Tab down.*Without airflow/);
  await flow(false);
  await pick("air");
  await flow(true);
  const sec=await open("gl2/secctl","figure.sec3d");
  const out=sec.locator(".slider output");
  const deflection=sec.getByRole("slider",{name:"Deflection"});
  await deflection.fill("0");
  for(const [dev,cue] of [["plain","trailing edge"],["split","lower panel"],["slotted","through the gap"],["fowler","slide aft"]]){
    const choice=sec.locator('[data-v="'+dev+'"]');
    await press(choice);
    await sec.locator(".caption").getByText(new RegExp("zero deflection.*"+cue)).waitFor();
    assert.equal(await sec.locator(".corner.tr").innerText().then(t=>t.toLowerCase()),(await choice.textContent()).toLowerCase());
    assert.equal(await deflection.inputValue(),"0");
  }
  await deflection.fill("70");
  await sec.locator(".caption").getByText(/adds wing area/).waitFor();
  await fit(sec);
  await press(sec.locator('[data-v=slot]'));
  assert.equal(await out.nth(0).textContent(),"Fixed");
  await fit(sec);
  await press(sec.locator('.chips[aria-label=Tail] button').first());
  assert.equal(await out.nth(1).textContent(),"—");
  await press(sec.locator('[data-v=plain]'));
  assert.match(await out.nth(0).textContent(),/%$/);
  assert.match(await out.nth(1).textContent(),/°$/);
});
