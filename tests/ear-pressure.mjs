import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,press,fit})=>{
  for(const [route,type,states] of [
    ["gl17/ears",".wx-view.ear",[["climb","Venting","drops"],["desc","Tube closed","pinch"],["clear","Air enters","throat"]]],
    ["gl17/ears/view/2",".wx-view.sinus",[["open","Air enters","opening"],["brow","Frontal sinus","brow"],["cheek","Maxillary sinus","upper teeth"]]]
  ]){
    const diagram=await open(route,type);
    const art=diagram.locator("svg.full");
    const images=new Set();
    for(const [key,text,term] of states){
      await press(diagram.locator('[data-v="'+key+'"]'));
      await fit(diagram,44);
      assert.ok((await art.getAttribute("aria-label")).includes(term));
      assert.ok((await art.textContent()).includes(text));
      assert.equal(await art.locator("[data-at]").count()>0,["climb","clear","open"].includes(key));
      images.add(await art.innerHTML());
    }
    assert.equal(images.size,3);
  }
});
