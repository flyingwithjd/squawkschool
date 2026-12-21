import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  for(const [topic,states] of [
    ["mot",[["turns","motion","signals"],["cruise","co","urgent medical"],["ramp","flush","Section 4"]]],
    ["dehyd",[["ramp","now","shade"],["hot","help","Call 911"],["cold","wet","hypothermia"]]]
  ]){
    const d=await open("gl17/"+topic,".crew-choice");
    for(const [key,correct,why] of states){
      await press(d.locator('[data-v="'+key+'"]'));
      await fit(d,44);
      const response=d.locator(".explain");
      assert.equal(await response.isVisible(),false);
      assert.ok((await d.locator("svg").getAttribute("aria-label")).length>40);
      for(const button of await d.locator(".case-actions button").all()){
        await press(button);
        await fit(d,44);
        assert.ok(await response.isVisible());
        const result=await response.textContent();
        assert.ok(result.includes(why),result);
        assert.equal(result.startsWith("Yes."),await button.getAttribute("data-v")===correct);
      }
    }
  }
  const heater=await open("gl17/mot/view/2",".cabinheat");
  await fit(heater,40);
});
