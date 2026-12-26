import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {stationHpa} from "../js/viz/pressure-compare.js";

// ISA reference pressures at 0, 3,000 and 6,000 feet, within half a mb.
for (const [height,mb] of [[0,1013.25],[3000,908.1],[6000,812]])
  assert.ok(Math.abs(stationHpa(height)-mb)<.5);

await diagramTest(async({p,open,press,fit})=>{
  const f=await open("gl7/circ/view/2","figure.pressure-compare");
  const pick=key=>press(f.locator(`[data-v="${key}"]`));
  const reading=async()=>f.locator("svg.full").getAttribute("aria-label");
  const range=f.getByRole("slider");
  const set=async n=>{
    assert.equal(await range.count(),1);
    await range.fill(String(n));
    await fit(f,44);
    return reading();
  };
  assert.match(await reading(),/Station pressure.*4,500 ft MSL, 859.0 mb/);
  for(let h=1500;h<=6000;h+=500){
    const value=await set(h);
    assert.ok(value.endsWith(stationHpa(h).toFixed(1)+" mb."));
  }
  await pick("msl");
  for(const h of [6000,1500,3000]){
    const alt=await set(h);
    assert.equal(alt.match(/1013\.3 mb/g)?.length,2);
    assert.ok(alt.includes(h.toLocaleString("en-US")+" ft MSL"));
  }
  await pick("map");
  assert.match(await reading(),/West interval 40 NM. East interval 160 NM/);
  for(let d=40;d<=160;d+=10){
    const value=await set(d);
    assert.ok(value.includes(`West interval ${d} NM. East interval ${200-d} NM.`));
    assert.ok(value.endsWith(d===100?"Equal pressure gradients.":d<100?"to the west.":"to the east."));
  }
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.getByText("Wind flow"));
  await f.waitFor({state:"hidden"});
  await press(tabs.getByText("Pressure"));
  await f.waitFor();
  assert.equal(await range.inputValue(),"160");
  await pick("field");
  assert.equal(await range.inputValue(),"3000");
  await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/teach/gl7/circ/2");
  await p.locator(".teaching figure.pressure-compare").waitFor();
  assert.match(await reading(),/Station pressure.*4,500 ft MSL/);
});
