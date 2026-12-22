import assert from "node:assert/strict";
import {reportFor} from "../js/viz/near-pass.js";
import {diagramTest} from "./viz-driver.mjs";

assert.match(reportFor(false,"faa")[2],/I wish to report a near midair collision/);
assert.match(reportFor(false,"nasa")[2],/leaves the FAA/);
assert.match(reportFor(false,"ntsb")[1],/alone doesn’t trigger/);
for(const channel of ["ntsb","nasa","faa"]){
  const text=reportFor(true,channel).join(" ");
  assert.match(text,/immediate|immediately/);
  assert.match(text,/operator/i);
  assert.match(text,/NTSB/);
}
if(process.env.BROWSER)await diagramTest(async({open,fit,press})=>{
  const f=await open("gl11/asrs/view/2",".viz.near-pass");
  for(const contact of [false,true]){
    await press(f.locator('[data-v="'+(contact?"touch":"miss")+'"]'));
    for(const code of ["nasa","faa","ntsb"]){
      await press(f.locator('[data-v="'+code+'"]'));
      const [summary,title,detail]=reportFor(contact,code);
      const scene=f.locator(".stage svg.full");
      assert.equal(await f.locator("h3").textContent(),title);
      assert.ok((await f.locator(".explain").textContent()).includes(detail));
      assert.ok((await scene.getAttribute("aria-label")).includes(code.toUpperCase()+". "+summary));
      assert.ok((await scene.textContent()).includes(contact?"Wingtips touched":"No contact"));
      // Measure the two actual wing edges in the 240 × 168 plan asset.
      const spans=await scene.evaluate(svg=>[...svg.querySelectorAll("image")].map(img=>{
        const m=img.getCTM(),p=x=>new DOMPoint(x,0).matrixTransform(m).x;
        return [Math.min(p(-40),p(40)),Math.max(p(-40),p(40))];
      }));
      const gap=spans.at(-1)[0]-spans[0][1];
      assert.ok(contact?Math.abs(gap)<2:gap>16,gap+"px between the tips");
      await fit(f,44);
    }
  }
});
