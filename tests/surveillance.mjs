import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const fig=await open("gl4/radar","figure.surveillance");
  for(const [source,expected] of Object.entries({echo:"Range & bearing",mode:"4621  ·  3,500 ft",selective:"Aircraft A replied",ads:"Position & ID"})){
    await press(fig.locator(`[data-v="${source}"]`));
    for(const path of ["low","peak"]){
      await press(fig.locator(`[data-v="${path}"]`));
      await fit(fig);
      const name=await fig.locator("svg").getAttribute("aria-label");
      assert.ok(name.includes(path==="peak"?"No aircraft signal":expected));
      const pair=source==="selective";
      assert.equal(await fig.locator("svg image").count(),pair?2:1);
      assert.equal(await fig.locator('[data-v="B"]').isVisible(),pair);
      if(pair){
        await press(fig.locator('[data-v="B"]'));
        await fit(fig);
        const next=await fig.locator("svg").getAttribute("aria-label");
        assert.match(next,/Request to aircraft B/);
        assert.ok(next.includes(path==="peak"?"No aircraft signal":"Aircraft B replied"));
        assert.ok(!next.includes("Aircraft A replied"));
        await press(fig.locator('[data-v="A"]'));
      }
    }
  }
});
