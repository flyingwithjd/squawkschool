import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async ({open,press,fit})=>{
  const el=await open("ad1/pave",".viz.flight-ready");
  const changes=["rest","fuel","weather","ride"];
  let last=0;
  const pictures=new Set();
  for (let i=0;i<=16;i++) {
    const n=i===16?0:i^(i>>1);
    if(i) {
      const key=changes[Math.log2(n^last)];
      const button=el.locator("[data-v="+key+"]");
      await press(button);
      assert.equal(await button.getAttribute("aria-pressed"),String(Boolean(n&(n^last))));
    }
    const states=[n&1?"Rested":"Tired",n&2?"Fueled":"Low fuel",n&4?"Clear":"Fog",n&8?"Has ride":"Waiting"];
    const title=n===15?"Assess the new flight":"Wait on the ground";
    const svg=el.locator(".stage svg");
    assert.equal(await svg.getAttribute("aria-label"),states.join(", ")+". "+title+".");
    assert.deepEqual(await svg.locator("text").allTextContents(),[n&4?"Clear skies":"Morning fog",...states.slice(0,1),"E","F",...states.slice(1)]);
    assert.ok((await el.innerText()).includes(title));
    pictures.add(await svg.innerHTML());
    await fit(el);
    last=n;
  }
  assert.equal(pictures.size,16);
});
