// The same trim setting, with and without air over the tail, plus flap limits
// and fixed slots. Run with MOTION=1 to check actual stops and restarts.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const tf=await open("gl2/secondary","figure.tf");
  const pick=key=>press(tf.locator(`.chip[data-v="${key}"]:visible`));
  const phase=()=>tf.locator(".stage canvas").first().evaluate(c=>c._flowPhase);
  const chain=()=>tf.locator(".tf-chain").innerText();
  const flow=async on=>{
    if(!process.env.MOTION)return;
    const a=await phase();
    await p.waitForTimeout(510);
    assert.equal(a!==await phase(),on);
  };
  await pick("parked");await pick("-1");
  assert.match(await chain(),/Tab up.*Without airflow/);
  await flow(false);
  await fit(tf);
  await pick("air");
  assert.match(await chain(),/Tab up.*elevator down/);
  await flow(true);
  await pick("1");
  assert.match(await chain(),/Tab down.*elevator up/);
  await pick("parked");
  await pick("flaps");
  await pick("10");
  assert.match(await tf.innerText(),/110 KIAS/);
  await pick("30");
  assert.match(await tf.innerText(),/85 KIAS/);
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
