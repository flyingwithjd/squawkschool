import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { comparison } from "../js/viz/runup-limits.js";

const records=[[1640,1680,40],[1660,1730,70],[1650,1700,50]];
for(const [i,[right,left,spread]] of records.entries()){
  for(const limit of [150,175]){
    const {r,l,diff,over,gap}=comparison(i,limit);
    assert.deepEqual([r,l,diff],[1800-right,1800-left,spread]);
    assert.equal(diff,Math.abs(right-left));
    assert.equal(over,i===0&&limit===150?10:0);
    assert.equal(gap,i===1?20:0);
  }
}
await diagramTest(async({open,press,fit})=>{
  const root=await open("fl1/run",".page-visual");
  const tabs=root.locator(".switch-lesson-view");
  const tab=name=>press(tabs.getByRole("button",{name}));
  await tab("Magneto drops");
  const panel=root.locator(".runup-limits");
  await panel.waitFor();
  const tap=name=>press(panel.getByRole("button",{name,exact:true}));
  const hint=()=>panel.locator("svg.full").getAttribute("aria-label");
  const result=()=>panel.locator(".caption").innerText();
  const readings=async()=> (await hint()).split("The drops")[0];
  assert.match(await result(),/R exceeds the limit by 10 RPM/);
  for(const [i,[right,left,diff]] of records.entries()){
    await tap("Run "+"ABC"[i]);
    assert.match(await hint(),new RegExp("On R, "+right.toLocaleString("en-US")+", .*On L, "+left.toLocaleString("en-US")+", .*by "+diff+" RPM"));
    const saved=await readings();
    for(const limit of [175,150]){
      await tap(limit+" RPM limit");
      assert.equal(await readings(),saved);
      assert.ok((await hint()).includes("allows "+limit+" per side"));
      assert.match(await result(),i===1?/exceeds 50 RPM/:i===0&&limit===150?/exceeds the limit by 10 RPM/:/Both checks meet/);
      await fit(panel,42);
    }
  }
  await tap("175 RPM limit");
  await tab("Departure briefing");
  await tab("Magneto drops");
  assert.match(await result(),/RUN C.*172SPHBUS-04/i);
});
