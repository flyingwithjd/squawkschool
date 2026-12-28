// A restored WebGL context has an empty drawing buffer. Idle views must
// repaint the current pose without a tap, resize or change of visibility.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";

const base=process.env.BASE||"http://127.0.0.1:8765";
await diagramTest(async({p,press})=>{
  await p.emulateMedia({reducedMotion:"reduce"});
  await p.goto(new URL("/lesson/gl1/wind/",base).href);
  await press(p.locator(".tw button[data-v=tr]"));
  async function restore(selector){
    const canvas=p.locator(selector);
    await canvas.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    // Let the initial camera and control updates finish before losing GL.
    await p.waitForTimeout(1200);
    const before=await canvas.screenshot();
    const result=await canvas.evaluateHandle(el=>{
      const gl=el.getContext("webgl2");
      const ext=gl?.getExtension("WEBGL_lose_context");
      if(!ext)throw new Error("WebGL context loss simulation unavailable");
      const state={restored:false};
      // Request restoration only after the browser finishes dispatching loss.
      el.addEventListener("webglcontextlost",()=>setTimeout(()=>ext.restoreContext(),100),{once:true});
      el.addEventListener("webglcontextrestored",()=>{state.restored=true;},{once:true});
      ext.loseContext();
      return state;
    });
    await p.waitForFunction(state=>state.restored,result);
    await result.dispose();
    // Recompiling the shaders can take several frames on software GL.
    for(let attempt=0;attempt<6;attempt++){
      await p.waitForTimeout(200);
      if((await canvas.screenshot()).equals(before))return;
    }
    assert.fail(selector+" did not repaint its previous view");
  }
  await restore(".tw .stage canvas");
  // Both of these diagrams can use the same pooled drawing surface.
  await navigateSchool(p,"/lesson/gl1/build/view/2");
  await restore(".fus3d .stage canvas");
  await navigateSchool(p,"/flight/cockpit");
  await restore(".ck-view canvas");
},{widths:"390,1366"});
