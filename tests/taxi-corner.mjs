import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {taxiInputs} from "../js/viz/taxi-corner.js";

// Nosewheel airplane, FAA-H-8083-3C Fig. 2-15. Table order is wind from
// NW, NE, SE, SW. Quartering from behind reverses the aileron selection.
const samples=[
  [0,"NW","left","left","neutral"],[0,"NE","right","right","neutral"],
  [0,"SE","right","left","forward"],[0,"SW","left","right","forward"],
  [90,"NW","left","right","forward"],[90,"NE","left","left","neutral"],
  [90,"SE","right","right","neutral"],[90,"SW","right","left","forward"]
];
for(const [h,w,side,turn,pitch] of samples){
  assert.deepEqual(taxiInputs(h,w),{side,tail:pitch==="forward",turn,pitch});
}
await diagramTest(async({open,press,fit})=>{
  const host=await open("fl1/taxi",".page-visual");
  const tab=name=>press(host.locator(".switch-lesson-view").getByRole("button",{name}));
  await tab("Wind in a turn");
  const panel=host.locator(".taxi-corner");
  const pick=v=>press(panel.locator('[data-v="'+v+'"]'));
  const status=panel.locator(".caption");
  const result=()=>status.getAttribute("data-result");
  const yoke=()=>panel.locator(".pf-wheel").getAttribute("transform");
  await status.waitFor();
  assert.equal(await result(),"");
  assert.equal(await panel.locator('.pf-wheel use[href="#squawk"]').count(),1);
  const neutral=await yoke();
  await pick("left");
  assert.notEqual(await yoke(),neutral);
  assert.equal(await result(),"");
  await pick("neutral");
  const first=await yoke();
  assert.equal(await result(),"match");
  await pick(90);
  assert.equal(await result(),"change");
  assert.equal(await yoke(),first);
  assert.match(await status.innerText(),/left rear/i);
  await pick("forward");
  assert.notEqual(await yoke(),first);
  assert.match(await status.innerText(),/ailerons/i);
  await pick("right");
  assert.equal(await result(),"match");
  const second=await yoke();
  await tab("Hold short");
  await tab("Wind in a turn");
  await status.waitFor();
  assert.equal(await result(),"match");
  assert.equal(await yoke(),second);
  for (const [h,w,side,t,p] of samples){
    await pick(h);await pick(w);
    await pick(t);await pick(p);
    assert.equal(await result(),"match");
    assert.ok((await status.innerText()).toLowerCase().includes(side));
    await fit(panel,42);
    await pick(p==="forward"?"neutral":"forward");
    assert.equal(await result(),"change");
    assert.match(await status.innerText(),/elevator/i);
    await pick(t==="left"?"right":"left");
    assert.match(await status.innerText(),/both/i);
  }
});
