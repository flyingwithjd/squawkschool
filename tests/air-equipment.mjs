import assert from "node:assert/strict";
import {equipmentCase} from "../js/viz/equipment.js";
import {diagramTest} from "./viz-driver.mjs";

const cases = {
  B: [["E",true], ["B",true], ["E",false]],
  C: [["G",false], ["C",true], ["E",true]],
  E: [["E",true], ["E",false], ["E",false]]
};

for(const [key,rows] of Object.entries(cases)){
  for(const [i,expected] of rows.entries()){
    const {where,required}=equipmentCase(key,i);
    assert.deepEqual([where,required],expected,key+" "+i);
  }
}
if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const view=await open("gl10/rules/view/2",".equip-view");
  for(const [key,rows] of Object.entries(cases)){
    await press(view.locator('[data-v="'+key+'"]'));
    for(const [i,[,required]] of rows.entries()){
      await press(view.locator('[data-v="'+i+'"]'));
      assert.equal(await view.locator("h3").innerText(),required?
        "Transponder and ADS-B Out required":"Neither required here");
      assert.match(await view.innerText(),new RegExp(equipmentCase(key,i).reason.slice(0,10)));
      await fit(view);
    }
  }
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.first());
  await press(tabs.nth(1));
  await view.locator("[data-v=E].on").waitFor();
  await view.locator('[data-v="2"].on').waitFor();
});
