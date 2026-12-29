import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const r=await open("gl15/vision",".retina");
  await p.evaluate(()=>document.fonts.ready);
  for(const [mode,caption] of [["sun","Photopic"],["dusk","Mesopic"],["dark","Scotopic"]]){
    await press(r.locator("[data-v="+mode+"]"));
    for(const [view,result] of [["at","Light can vanish"],["off","Light returns"],["hold","Light fades again"]]){
      await press(r.locator("[data-v="+view+"]"));
      const summary=await r.locator(".caption").textContent();
      assert(summary.includes(caption));
      if(mode==="dark")assert(summary.includes(result));
      const svg=r.locator("svg");
      assert.match(await svg.getAttribute("aria-label"),view==="at"?/at the fovea/:/left of the fovea/);
      assert.equal(await svg.locator("circle[stroke-dasharray]").getAttribute("cx"),view==="at"?"219":"143");
      assert.equal(await svg.locator(".gaze-time").count(),Number(view==="hold"));
      if(mode==="dark"){
        const light=svg.locator("circle[cx='219'][cy='73'][r='2.1']");
        assert.equal(await light.count(),Number(view!=="at"));
        if(view==="hold"){
          const opacity=await svg.locator(".gaze-fade").evaluate(el=>{
            const anim=el.getAnimations()[0];
            if(!anim)return [getComputedStyle(el).opacity];
            anim.pause();
            return [1600,3000].map(t=>{
              anim.currentTime=t;
              return getComputedStyle(el).opacity;
            });
          });
          assert.deepEqual(opacity,process.env.MOTION?["1","0"]:["0"]);
        }
      }
      await fit(r,44);
    }
  }
});
