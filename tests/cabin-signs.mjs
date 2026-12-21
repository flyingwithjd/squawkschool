import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,press,fit})=>{
  const diagram=await open("gl17/hv",".hvx");
  const art=diagram.locator("svg.full");
  const images=new Set();
  for(const [key,level,action] of [["calm","3,000","exhaust"],["high","13,000","beyond 30"],["oxy","15,500","mask fit"]]){
    await press(diagram.locator('[data-v="'+key+'"]'));
    await fit(diagram,44);
    assert.ok((await art.getAttribute("aria-label")).includes(level));
    assert.match(await art.textContent(),/Lightheaded.*Tingling/);
    assert.ok((await diagram.locator(".explain").textContent()).includes(action));
    images.add(await art.innerHTML());
  }
  assert.equal(images.size,3);
});
