import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,press,fit})=>{
  for(const [part,sel,steps] of [
    ["gl17/stress",".wx-view.attention",[["cruise","Level","right"],["busy","9° R","bank"],["reset","Level","deferred"]]],
    ["gl17/stress/view/2",".sleep-log",[["long","Heavy eyelids","five hours"],["short","Repeating","in pieces"],["tired","Exhausted","medical"]]]
  ]){
    const d=await open(part,sel);
    const scenes=new Set();
    for(const [key,cue,term] of steps){
      await press(d.locator('[data-v="'+key+'"]'));
      await fit(d,44);
      assert.ok((await d.locator('svg.full').textContent()).includes(cue));
      assert.ok((await d.locator('.explain').textContent()).includes(term));
      scenes.add(await d.locator('svg.full').innerHTML());
    }
    assert.equal(scenes.size,steps.length);
  }
});
