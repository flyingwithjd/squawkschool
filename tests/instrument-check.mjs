import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const root=await open("gl13/oat",".check-panel");
  const correct=[{pitot:false,static:false,oat:true},{asi:true,alt:false,hdg:true},
    {turn:true,bank:false,right:false},{early:true,late:false}];
  const choose=v=>press(root.locator('[data-v="'+v+'"]'));
  const title=()=>root.locator(".explain h3").innerText();
  for(const [i,phase] of correct.entries()){
    await choose(i);
    for(const [key,value] of Object.entries(phase)){
      await choose(key);
      assert.match(await title(),/Does this look right/);
      const svg=root.locator("svg.full");
      assert.ok((await svg.getAttribute("aria-label")).length>55);
      assert.doesNotMatch(await svg.innerHTML(),/undefined|NaN|Infinity/);
      assert.equal(await svg.locator("svg").count(),i===0?0:key==="hdg"||key==="alt"||key==="right"?1:2);
      await choose(value?"no":"yes");
      assert.match(await title(),/another look/);
      await choose(value?"yes":"no");
      assert.match(await title(),/checks out|Good catch/);
      await fit(root);
    }
  }
});
