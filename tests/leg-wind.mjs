// Cross-check the teaching model against the along-track and lateral
// velocity components, then read what the student actually sees.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {leg} from "../js/viz/leg-wind.js";

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+" vs "+b);
const rad=Math.PI/180;
for(const c of [0,90])for(const from of [0,90,180,270]){
  const {heading,gs,minutes,fuel}=leg(c,from);
  near(110*Math.sin(heading*rad)-20*Math.sin(from*rad),gs*Math.sin(c*rad));
  near(110*Math.cos(heading*rad)-20*Math.cos(from*rad),gs*Math.cos(c*rad));
  near(gs*minutes/60,30);
  near(minutes*8.5/60,fuel);
}
await diagramTest(async({p,open,press,fit})=>{
  const root=await open("gl14/plan",".page-visual");
  await press(root.locator(".switch-lesson-view button").filter({hasText:"After the turn"}));
  const chart=root.locator(".leg-wind");
  await chart.waitFor();
  const tap=async text=>press(chart.getByRole("button",{name:text,exact:true}));
  const result=()=>chart.locator(".explain").innerText();
  const hint=()=>chart.locator("svg.full").getAttribute("aria-label");
  assert.match(await hint(),/north at 20 knots.*90 knots.*20\.0 minutes.*2\.83 gallons.*north at heading 360°/);
  await tap("Turn east");
  assert.match(await hint(),/east at heading 080°, 108 knots.*16\.6 minutes.*2\.36 gallons/);
  assert.match(await result(),/headwind becomes a crosswind.+080° true/);
  for(const [wind,hdg,effect] of [["E","090","headwind"],["S","100","crosswind"],["W","090","tailwind"],["N","080","crosswind"]]){
    await tap(wind);
    assert.match(await hint(),new RegExp("east at heading "+hdg+"°"));
    assert.ok((await result()).includes("becomes a "+effect));
    assert.equal((await result()).includes("straight along"),effect!=="crosswind");
    await fit(chart);
  }
  await tap("Keep north");
  assert.match(await result(),/same estimate/);
  await fit(chart);
  await press(p.locator(".study-nav [aria-label='Check yourself']"));
  assert.match(await p.locator(".study-ask").innerText(),/north wind/);
});
