// Exercise all responses, including correcting the answer and revisiting a pair.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({p,open,press,fit})=>{
  const art=await open("gl1/certs/view/2",".pilot-ratings");
  const svg=art.locator(".stage svg"),prompt=art.locator(".pair-prompt");
  const response=id=>art.locator('[data-v="'+id+'"]');
  const next=art.locator(".next-pair");
  const keys=["same","class","class","class","category","category","category"];
  const images=new Set();
  const title=p.locator(".switch-lesson-view button[aria-pressed=true]");
  assert.equal(await title.innerText(),"Aircraft ratings");
  for(const [index,correct] of keys.entries()){
    const alt=await svg.getAttribute("aria-label");
    assert.ok(alt&&alt.length>70);
    images.add(alt);
    assert.equal(await art.locator(".pair-count").innerText(),(index+1)+" of 7");
    assert.equal(await art.locator(".chips .on").count(),0);
    await fit(art);
    for(const id of ["category","same","class"]){
      await press(response(id));
      assert.equal((await prompt.innerText()).startsWith("Correct"),correct===id);
      assert.equal(await svg.getAttribute("aria-label"),alt);
      assert.equal(await art.locator(".chips .on").count(),1);
      await fit(art);
    }
    await press(next);
  }
  assert.equal(images.size,7);
  assert.match(await svg.getAttribute("aria-label"),/Tailwheel/);
  await press(art.locator(".prev-pair"));
  assert.match(await svg.getAttribute("aria-label"),/parachute/);
});
