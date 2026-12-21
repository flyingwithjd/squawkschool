import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const root=await open("gl2/fuellim",".viz.fuel-tab");
  const fig=root.locator(".stage svg");
  const level=root.locator("input[type=range]");
  const read=()=>fig.getAttribute("aria-label");
  const preset=(el,v)=>press(el.locator('[data-v="'+v+'"]'));
  await p.evaluate(()=>document.fonts.ready);
  await fit(root);
  assert.match(await read(),/19 gallons.*17.5 usable.*17.5 gallons.*filler tab/);
  for(const [key,expected] of [["limit",/25.5 gallons.*24 usable.*24 gallons.*stop/],["full",/28 gallons.*26.5 usable.*24 gallons.*stop/],["zero",/1.5 gallons.*0 usable.*0 gallons/]]){
    await preset(root,key);
    assert.match(await read(),expected);
    await fit(root);
  }
  await level.fill("11");
  assert.match(await read(),/11 gallons.*9.5 usable.*9.5 gallons/);
  assert.equal(await root.locator('.chips [aria-pressed=true]').count(),0);
  await press(p.locator(".switch-lesson-view button").nth(1));
  const plan=p.locator(".viz.fuellim");
  await plan.waitFor();
  await fit(plan);
  assert.deepEqual(await plan.locator(".ft-sum strong").allTextContents(),["38.0","3.0","35.0"]);
  await preset(plan,"LEFT");
  const set=(name,value)=>plan.getByRole("slider",{name}).fill(value);
  await set("Left tank","1.5");
  const status=()=>plan.locator(".ft-status strong").innerText();
  assert.equal(await status(),"Fuel starvation");
  await preset(plan,"BOTH");
  assert.equal(await status(),"Right tank feeding");
  await set("Right tank","0");
  assert.equal(await status(),"Fuel exhaustion");
  await preset(plan,"on");
  assert.equal(await status(),"Fuel exhaustion");
  await press(p.locator(".switch-lesson-view button").first());
  assert.equal(await level.inputValue(),"11");
  const flow=await open("gl2/fuel",".viz.fuel3d");
  const next=flow.locator(".fu-next");
  for(let i=0;i<10;i++){
    await press(next);
    assert.equal(await flow.locator(".fu-step").innerText(),(i+1)+" / 10");
    if(i===4)await preset(flow,"closed");
    if(i>4)assert.match(await flow.innerText(),/no flow past the valve/i);
    await fit(flow);
  }
  await press(next);
  await preset(flow,"LEFT");
  assert.match(await flow.innerText(),/flow stops at the shutoff/i);
  await preset(flow,"open");
  assert.match(await flow.innerText(),/Left tank feeding/i);
  await fit(flow);
});
