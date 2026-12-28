import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {windAxes} from "../js/viz/wind-axis.js";
const rad=Math.PI/180;
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8, x+" vs "+y);

for(const i of [0,1,2]){
  const {strip,nose,speed}=windAxes(i);
  const sign=i===1?-1:1;
  near(strip.cross,sign*speed/2);
  near(strip.head,Math.sqrt(3)*speed/2);
  near(strip.cross,65*Math.sin(strip.heading*rad));
  near(nose.head**2+nose.cross**2,speed**2);
  assert.ok(Math.abs(nose.cross)<Math.abs(strip.cross));
}
await diagramTest(async({open,press,fit})=>{
  const page=await open("gl5/runway",".page-visual");
  const tab=name=>press(page.locator(".switch-lesson-view").getByRole("button",{name}));
  await tab("Wind angle");
  const panel=page.locator(".wind-axis");
  await panel.waitFor();
  const tap=name=>press(panel.getByRole("button",{name,exact:true}));
  const labels=()=>panel.locator("svg text").allTextContents();
  for(const [wind,h,across,along,angle,wrong,side] of [
    ["15 kt R","006.6°","7.5","13","23.4°","6","right"],
    ["15 kt L","353.4°","7.5","13","23.4°","6","left"],
    ["26 kt R","011.5°","13","22.5","18.5°","8.2","right"]
  ]){
    await tap(wind);
    await tap("From runway");
    const shown=await labels();
    assert.ok(shown.includes("30°")&&shown.includes(h)&&shown.includes(along+" kt")&&shown.includes(across+" kt "+side));
    const pose=await panel.locator("svg image").evaluate(el=>el.parentElement.getAttribute("transform"));
    await fit(panel,42);
    await tap("From nose");
    const other=await labels();
    assert.ok(other.includes(angle)&&other.includes(h)&&other.includes(wrong+" kt "+side));
    assert.equal(await panel.locator("svg image").evaluate(el=>el.parentElement.getAttribute("transform")),pose);
    assert.ok((await panel.locator(".caption").textContent()).includes(across+" kt across the runway from the "+side));
    await fit(panel,42);
  }
  await tab("Landing distance");
  await tab("Wind angle");
  assert.ok((await labels()).includes("18.5°"));
});
