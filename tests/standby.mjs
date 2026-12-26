import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,press,fit})=>{
  await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/lesson/gl2/gyro");
  const selector=p.locator(".switch-lesson-view button");
  await press(selector.nth(1));
  const panel=p.locator("figure.standby");
  const firstLook=async()=>{
    await panel.locator('[data-v="case"][aria-pressed="true"]').waitFor();
    const drawing=panel.locator(".stage > svg");
    assert.ok((await drawing.textContent()).includes("4,700 ft"));
    assert.equal(await drawing.getByText(/^4500$/).count(),1);
    assert.deepEqual(await panel.locator(".ps-gauge strong").allTextContents(),["78 kt","4° up","4,500 ft"]);
    assert.equal(await panel.locator(".ps-error").count(),0);
    assert.doesNotMatch(await panel.locator(".stage").textContent(),/trapped|blocked/i);
    await fit(panel);
  };
  await firstLook();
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
  await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/teach/gl2/gyro/2");
  await firstLook();
  await press(selector.first());
  const power=p.locator(".ippow");
  await power.locator('[aria-label="Failure"] [data-v="vac"][aria-pressed="true"]').waitFor();
  const dial=k=>power.locator('.ip-cell[data-v="'+k+'"]');
  const reading=k=>dial(k).getAttribute("aria-label");
  assert.match(await reading("ai"),/wings level/);
  assert.match(await reading("tc"),/3.0 degrees per second right/);
  assert.match(await reading("hi"),/105 degrees/);
  assert.equal(await power.locator(".ip-flag:visible").count(),0);
  await press(p.locator(".teach-prompts summary").first());
  await power.locator(".ip-flag:visible").first().waitFor();
  assert.equal(await power.locator(".ip-flag:visible").count(),2);
  for(const cell of await power.locator(".ip-cell.dead").all()){
    const face=await cell.locator("svg").boundingBox();
    assert.ok((await cell.locator(".ip-flag").boundingBox()).y>=face.y+face.height);
  }
  await press(power.locator('[aria-label="Failure"] [data-v="none"]'));
  assert.match(await reading("ai"),/16 degrees right/);
  assert.match(await reading("tc"),/3.0 degrees per second right/);
  assert.match(await reading("hi"),/120 degrees/);
  await press(power.locator('[aria-label="Failure"] [data-v="elec"]'));
  assert.match(await reading("tc"),/no turn/);
  assert.match(await reading("ai"),/16 degrees right/);
});
