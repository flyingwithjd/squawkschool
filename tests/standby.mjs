import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,press,fit})=>{
  await p.goto((process.env.BASE||"http://127.0.0.1:8765/")+"#/lesson/gl2/gyro");
  const selector=p.locator(".switch-lesson-view button");
  await press(selector.nth(1));
  const panel=p.locator("figure.standby");
  for(const mode of ["normal","screen","static","vac","adc"]){
    await press(panel.locator('[data-v="'+mode+'"]'));
    assert.deepEqual(await panel.locator(".ps-gauge strong").allTextContents(),[
      mode==="static"?"78 kt":"100 kt",mode==="vac"?"Check flag":"4° up",mode==="static"?"4,500 ft":"4,700 ft"
    ]);
    assert.equal(await panel.locator(".ps-error").count(),mode==="static"?2:mode==="vac"?1:0);
    assert.equal(await panel.locator(".stage > svg").getByText(/^4[57]00$/).count(),["screen","adc"].includes(mode)?0:1);
    await fit(panel);
  }
  await press(selector.first());
  await press(selector.nth(1));
  assert.equal(await panel.locator('[data-v="adc"]').getAttribute("aria-pressed"),"true");
});
