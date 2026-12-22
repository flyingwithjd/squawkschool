import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const f=await open("gl11/pic","figure.pic-condition");
  const svg=f.locator("svg.full");
  const pick=id=>press(f.locator('[data-v="'+id+'"]'));
  const read=async()=>{
    const data=await svg.evaluate(el=>{
      const near=el.querySelector(".near-elevator path");
      const pin=el.querySelector(".elevator-input>circle");
      const pts=near.getAttribute("d").match(/-?\d+(?:\.\d+)?/g).map(Number);
      for(const n of el.querySelectorAll("text")){
        const b=n.getBBox();
        if(b.x<0||b.y<0||b.x+b.width>360||b.y+b.height>252)throw Error(n.textContent);
      }
      return {hinge:pts.slice(0,4),trailing:pts[5],pin:pin.cy.baseVal.value};
    });
    assert.equal(data.hinge.length,4);
    return data;
  };
  const check=async(stuck,late)=>{
    assert.match(await svg.getAttribute("aria-label"),stuck?/Stops early/:/Elevator up/);
    assert.equal(await f.locator(".ad-record").textContent(),late?"AD overdue":"AD current");
    assert.match(await f.locator("h3").textContent(),stuck?late?/Two reasons/:/fresh problem/:late?/records/:/Keep checking/);
    await fit(f,44);
  };
  await check(true,false);
  const stuck=await read();
  await pick("late");
  await check(true,true);
  assert.deepEqual(await read(),stuck);
  await pick("free");
  await check(false,true);
  await p.waitForFunction(()=>document.querySelector(".pic-condition .elevator-input>circle")?.cy.baseVal.value===78);
  const free=await read();
  assert.deepEqual(free.hinge,stuck.hinge,"the hingeline must stay fixed");
  assert.ok(free.trailing<stuck.trailing-8,"pulling back raises the trailing edge");
  assert.ok(free.pin>stuck.pin+15);
  await pick("current");
  await check(false,false);
  assert.deepEqual(await read(),free);
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.getByText("After an emergency"));
  await p.locator(".pic-report").waitFor();
  await press(tabs.getByText("Before flight"));
  await f.waitFor();
  await check(false,false);
  await pick("stuck");
  await press(tabs.getByText("After an emergency"));
  await p.locator(".pic-report").waitFor();
});
