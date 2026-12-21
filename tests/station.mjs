import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  await open("gl7/press",".switch-lesson-view");
  await press(p.locator(".switch-lesson-view button").last());
  const f=p.locator("figure.station");
  const sky=f.locator("svg");
  const choose=v=>press(f.locator(`[data-v="${v}"]`));
  for (const [t,g,a,slp,ceiling] of [["15Z","105","105","1,010.5 mb","10,500 ft"],["18Z","081","18","1,008.1 mb","1,800 ft"]]){
    await choose(t);
    for (const chart of ["general","aviation"]){
      await choose(chart);
      const aviation=chart==="aviation";
      for (const mode of ["read","labels"]){
        await choose(mode);
        await fit(f);
        const tx=await sky.textContent(), alt=await sky.getAttribute("aria-label");
        assert.ok(alt.includes("Upper right "+(aviation?a:g)+"."),alt);
        assert.ok(alt.includes("two dots") === (t==="18Z"));
        assert.equal(tx.includes(slp),mode==="labels"&&!aviation);
        assert.equal(tx.includes(ceiling),mode==="labels"&&aviation);
        assert.equal(tx.includes(" SM"),mode==="labels"&&aviation);
        assert.equal(tx.includes("Dew point"),mode==="labels"&&!aviation);
      }
    }
  }
  await press(p.locator(".switch-lesson-view button").first());
  await press(p.locator(".switch-lesson-view button").last());
  assert.ok((await sky.textContent()).includes("1,800 ft"));
});
