import assert from "node:assert/strict";
import { balance, rectangle, venturi } from "../js/viz/flightprinciples.js";
import { diagramTest } from "./viz-driver.mjs";

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
for(let angle=-6;angle<=10;angle++){
  const {angle:r,weight,drag,thrust,lift}=balance(angle);
  // No acceleration along either Earth axis in any of the steady cases.
  close((thrust-drag)*Math.cos(r)-lift*Math.sin(r),0);
  close((thrust-drag)*Math.sin(r)+lift*Math.cos(r),weight);
  assert.ok(thrust>0);
}
close(balance(0).thrust,250);
close(Math.round(balance(10).thrust),597);
for(let span=24;span<=54;span++){
  const {chord,ratio}=rectangle(span);
  close(span*chord,162);
  close(ratio,span/chord);
}
for(let pct=50;pct<=100;pct+=5){
  const {inlet,speed,drop}=venturi(pct);
  close(speed*pct,inlet*100);
  close(.5*1.225*speed**2,drop+.5*1.225*inlet**2);
}
close(venturi(50).drop,735);

await diagramTest(async({open,press,fit})=>{
  for(const [id,label,cases,step] of [
    ["climb","Flight path angle",[[10,"597 lb"],[-6,"41 lb"],[0,"250 lb"]],"1°"],
    ["plan","Wingspan",[[54,"3 ft"],[27,"6 ft"],[36,"4.5 ft"]],"37 ft"],
    ["newton","Throat area",[[100,"Same as inlet"],[50,"735 Pa lower"],[75,"191 Pa lower"]],"80%"]
  ]){
    const root=await open("gl3/"+id,".viz.principle");
    const img=root.getByRole("img"), range=root.getByRole("slider",{name:label});
    const pressed=root.locator('.chip[aria-pressed="true"]');
    assert.equal(await pressed.count(),1);
    for(const [n,value] of cases){
      const before=await img.getAttribute("aria-label");
      await press(root.locator(`[data-v="${n}"]`));
      assert.equal(await pressed.count(),1);
      assert.equal(await pressed.getAttribute("data-v"),String(n));
      assert.equal(await range.inputValue(),String(n));
      assert.ok((await img.textContent()).includes(value),value);
      assert.ok(before && before!==await img.getAttribute("aria-label"));
      await fit(root,44);
    }
    await range.press("ArrowRight");
    assert.equal(await range.getAttribute("aria-valuetext"),step);
    assert.equal(await root.locator("output").innerText(),step);
    assert.equal(await pressed.count(),0);
    await fit(root,44);
  }
});
