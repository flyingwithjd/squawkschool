// Enlarge one dial in a single-row panel by touch, mouse and keyboard,
// on the lesson page and inside an embedded preview.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const focused=el=>el.evaluate(n=>n===document.activeElement);
  async function exercise(root){
    const stage=root.locator(".stage"),dials=root.locator(".ps-gauge"),view=root.locator(".dial-zoom");
    const back=root.locator(".zoom-back"),reading=root.locator(".dial-reading");
    await dials.first().waitFor();
    assert.equal(await view.isVisible(),false);
    const before=(await stage.boundingBox()).height;
    const small=(await dials.first().locator("svg").boundingBox()).width;
    for(let i=0;i<3;i++){
      await press(dials.nth(i));
      await back.waitFor();
      assert.equal(await reading.textContent(),await dials.nth(i).locator("strong").textContent());
      const m=await view.evaluate(el=>{
        const svg=el.querySelector("svg"),b=svg.getBoundingClientRect(),t=el.querySelector(".dial-text").getBoundingClientRect();
        const size=Math.min(b.width,b.height);
        const smallest=Math.min(...[...svg.querySelectorAll("text")].map(n=>parseFloat(n.getAttribute("font-size"))));
        return {size,px:smallest*size/200,clear:b.bottom<=t.top+1};
      });
      assert.ok(m.size>small*1.5&&m.clear,JSON.stringify(m));
      assert.ok(m.px>=10.85,"enlarged numerals "+m.px);
      assert.ok(Math.abs((await stage.boundingBox()).height-before)<2);
      await press(i%2?root.locator(".dial-face"):back);
      assert.equal(await view.isVisible(),false);
    }
    await dials.first().focus();
    await p.keyboard.press("Enter");
    assert.ok(await focused(back));
    await press(root.getByRole("button",{name:"Previous gauge"}));
    assert.equal(await reading.textContent(),await dials.last().locator("strong").textContent());
    await p.keyboard.press("Escape");
    assert.equal(await view.isVisible(),false);
    assert.ok(await focused(dials.last()));
  }
  const pitot=await open("gl2/pitot",".sec .pitot-lesson");
  await exercise(pitot);
  await press(pitot.locator(".ps-gauge").nth(1));
  await press(pitot.locator('[data-v="climb"]'));
  assert.equal(await pitot.locator(".dial-reading").textContent(),"4,700 ft","The enlarged dial follows the controls");
  await fit(pitot);
  await press(pitot.locator(".zoom-back"));

  await press(p.locator(".related-questions button").first());
  const dialog=p.locator("dialog.related-answer");
  await exercise(dialog.locator(".pitot-lesson"));
  assert.ok(await dialog.isVisible(),"Escape closes only the enlarged dial");
  await p.keyboard.press("Escape");
  await dialog.waitFor({state:"detached"});

  const standby=await open("gl2/gyro/view/2",".sec .standby");
  await exercise(standby);
  await press(standby.locator(".ps-gauge").nth(1));
  await press(standby.locator('[data-v="vac"]'));
  assert.match(await standby.locator(".dial-face").textContent(),/VAC/);
  await fit(standby);
},{widths:"320,390,1366"});
