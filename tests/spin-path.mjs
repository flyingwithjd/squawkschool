import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  for(const unit of ["fl3","fl10"]){
    const plot=await open(unit+"/spin","figure.spin-path");
    for(const [phase,trend] of Object.entries({entry:"Slowing",inc:"Often falling",dev:"Low, steady",rec:"Increasing",dive:"Rising fast"})){
      await press(plot.locator(`[data-v="${phase}"]`));
      await fit(plot);
      assert.equal(await plot.locator("[aria-pressed=true]").count(),1);
      const desc=await plot.locator("svg").getAttribute("aria-label");
      assert.ok(desc.includes(trend),desc);
      const text=await plot.innerText();
      assert.ok(text.includes(trend)&&text.includes("Act at the first sign"));
      if(phase==="dive")assert.ok(desc.includes("Unstalled"));
    }
  }
});
