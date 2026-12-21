import assert from "node:assert/strict";
import {decision} from "../js/viz/hangar-damage.js";
import {filing} from "../js/viz/asrsgate.js";
import {diagramTest} from "./viz-driver.mjs";

for(const structural of [false,true]) {
  for (const amount of [0,24999,25000,25001,30000]) {
    const {notify,report}=decision(structural,amount);
    assert.equal(notify,structural||amount>25000);
    assert.equal(report,structural?"Within 10 days":"On request");
  }
}
for(let type=0;type<4;type++){
  for(let day=0;day<=15;day++) {
    const result=filing(type,day);
    assert.equal(result.timely,day<11);
    assert.equal(result.eligible,type===0&&day<11);
    if(type===3)assert.match(result.detail,/notify the NTSB/);
    if(day>10)assert.match(result.detail,/misses/);
  }
}
if(process.env.BROWSER)await diagramTest(async({open,fit,press})=>{
  const set=(root,v)=>root.locator("input[type=range]").evaluate((e,x)=>{
    e.value=x;
    e.dispatchEvent(new Event("input",{bubbles:true}));
  },v);
  const h=await open("gl11/ntsb/view/2",".hangar-hit");
  for(const k of [0,1]){
    await press(h.locator(".chip").nth(k));
    for(const cost of [22000,25000,25500,28000]){
      await set(h,cost);
      const lab=await h.locator("svg text").allTextContents();
      const d=decision(!!k,cost);
      assert.equal(lab.at(-3),d.notify?"Yes":"No");
      assert.equal(lab.at(-1),d.report);
      await fit(h);
    }
  }
  const f=await open("gl11/asrs",".asrs-file");
  for(const event of [0,1,2,3]){
    await press(f.locator(".chip").nth(event));
    for(const day of [0,10,11,15]){
      await set(f,day);
      const result=filing(event,day);
      assert.equal(await f.locator("h3").innerText(),result.title);
      assert.ok((await f.textContent()).includes(result.detail));
      await fit(f);
    }
  }
});
