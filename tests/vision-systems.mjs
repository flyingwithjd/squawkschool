import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const fig=await open("gl15/equip/view/2",".vision-systems");
  const slider=fig.locator("input[type=range]");
  const display=fig.locator(".vision-display");
  const model=await display.innerHTML();
  for(const view of ["model","sensor","view"]){
    await press(fig.locator('[data-v="'+view+'"]'));
    let last=0;
    for(const x of [-85,-65,-60,0,60,65,85]){
      await slider.fill(String(x));
      await fit(fig,44);
      const alt=await fig.locator("svg.full").getAttribute("aria-label");
      assert.ok(alt.includes(Math.abs(x)<=60?"On the runway":"Beside the runway"));
      const vehicle=display.locator(".vision-truck");
      if(view==="model"){
        assert.equal(await vehicle.count(),0);
        assert.equal(await display.innerHTML(),model,"terrain must not know where the vehicle is");
      }else{
        const {x:left,width}=await vehicle.boundingBox();
        const frame=await display.boundingBox();
        assert.ok(left>last&&left>=frame.x&&left+width<=frame.x+frame.width);
        last=left;
      }
    }
  }
});
