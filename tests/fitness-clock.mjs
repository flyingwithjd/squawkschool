import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,press,fit})=>{
  const d=await open("gl17/alc",".wx-view.alc");
  for(const [k,word] of [["ill","Hangover"],["limit","0.04"],["check","Other checks"]]){
    await press(d.locator('[data-v="'+k+'"]'));
    for(const h of [0,7,8,12,24]){
      await d.locator('input').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event("input"));},h);
      await fit(d,44);
      const s=await d.locator('svg.full').textContent();
      assert.ok(s.includes(String((h+21)%24).padStart(2,"0")+":00"));
      assert.ok(s.includes(h<8?"Within 8":"minimum met"));
      assert.ok((await d.innerText()).toLowerCase().includes(word.toLowerCase()));
      const head=await d.locator('.explain h3').textContent();
      assert.equal(head,h<8?"Too soon for crew duties":k==="check"?"The clock answers one question":"Still grounded");
    }
  }
  const p=await open("gl17/alc/view/2",".med-otc");
  for(const [k,name,cue] of [["label","Unknown","Check first"],["first","Diphenhydramine","60 h"],["second","Chlorpheniramine","5 days"]]){
    await press(p.locator('[data-v="'+k+'"]'));
    await fit(p,44);
    const s=await p.locator("svg.full").textContent();
    assert.ok(s.includes(name)&&s.includes(cue)&&s.includes("30 h")&&s.includes("4–6 hours"));
  }
});
