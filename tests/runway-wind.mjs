// Both halves of the takeoff/landing lesson share one local wind setting.
// The drawing must never offer a touchdown outside the exercise brief.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p,press,open,fit,width})=>{
  const wind=await open("fl8/xwind",".wind-lab");
  const panel=p.locator(".slip-scene");
  const pick=i=>press(p.locator(".switch-lesson-view button").nth(i));
  const set=(f,name,v)=>f.locator("input[aria-label='"+name+"']").evaluate((el,n)=>{
    el.value=n; el.dispatchEvent(new Event("input",{bubbles:true}));
  },v);
  const value=(f,name)=>f.locator("input[aria-label='"+name+"']").inputValue();
  const metrics=()=>panel.locator(".axes-strip b").allTextContents();
  // The transition starts in a crab. Test the resulting wing-low attitude
  // at a fixed instant even on a device with autoplay enabled.
  const wingLow=()=>set(panel,"Animation progress",750);
  await pick(1);await panel.waitFor();
  await wingLow();
  assert.deepEqual(await metrics(),["Right low","Left","Aligned"]);
  await set(panel,"Wind from",230);
  assert.deepEqual(await metrics(),["Left low","Right","Aligned"]);
  await press(panel.locator("[data-v=crab]"));
  assert.deepEqual(await metrics(),["Level","Coordinated","Left 9°"]);
  await pick(0);
  assert.equal(await value(wind,"Wind from"),"230");
  await press(wind.locator(".wind-flip"));
  await pick(1);
  assert.deepEqual(await metrics(),["9.6 kt","11.5 kt","Replan"]);
  assert.match(await panel.innerText(),/Tailwind on this end/);
  await fit(panel);
  await set(panel,"Wind speed",0);
  await press(panel.locator("[data-v=side]"));
  await wingLow();
  assert.deepEqual(await metrics(),["Level","Coordinated","Aligned"]);
  await set(panel,"Wind from",180);
  await set(panel,"Wind speed",10);
  assert.deepEqual(await metrics(),["Right low","Left","Aligned"]);
  await fit(panel);
  const before=await panel.locator("input").first().boundingBox();
  await set(panel,"Wind speed",11);
  const after=await panel.locator("input").first().boundingBox();
  assert.ok(Math.abs(before.y-after.y)<1,"inputs stay put on a decision change");
  assert.match(await panel.innerText(),/Crosswind above limit/);
  assert.equal(await panel.locator("button:disabled").count(),2);
  await set(panel,"Wind speed",30);
  await fit(panel);
  await pick(0);
  assert.equal(await value(wind,"Wind speed"),"30");
  assert.equal(await value(wind,"Wind from"),"180");
  assert.equal(await value(wind,"Runway"),"90");
  await set(wind,"Wind speed",5);
  await pick(1);
  await wingLow();
  assert.deepEqual(await metrics(),["Right low","Left","Aligned"]);
  // A separate teaching session can also open at the second tab.
  await p.goto(base+"/teach/fl8/xwind/2");
  await p.locator(".teach-links").waitFor();
  await panel.waitFor();
  await wingLow();
  assert.deepEqual(await metrics(),["Right low","Left","Aligned"]);
  await set(panel,"Wind from",230);
  await pick(0);await wind.waitFor();
  assert.equal(await value(wind,"Wind from"),"230");
  assert.equal(await value(wind,"Runway"),"270");
  await pick(1);
  await wingLow();
  assert.deepEqual(await metrics(),["Left low","Right","Aligned"]);
});
