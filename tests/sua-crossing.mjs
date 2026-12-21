import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,press,p,fit})=>{
  const chart=await open("gl10/sua/view/1",".sua-chart");
  const mark=async(k,re)=>{
    await press(chart.locator('[data-v="'+k+'"]'));
    assert.match(await chart.locator("svg.full").getAttribute("aria-label"),re);
    await fit(chart);
  };
  await mark("P",/Blue hatching, labeled P-/);
  await mark("R",/Blue hatching, labeled R-/);
  await mark("W",/Blue hatching, labeled W-/);
  await mark("MOA",/Magenta hatching, labeled CYPRESS MOA/);
  await mark("NSA",/Broken magenta/);
  await mark("CFA",/No chart symbol/);
  await mark("A",/Magenta hatching, labeled A-/);
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.nth(1));
  const profile=p.locator(".sua-crossing");
  await profile.waitFor();
  const b=profile.locator(".sua-check");
  const set=k=>press(profile.locator('[data-v="'+k+'"]'));
  const title=()=>profile.locator("h3").innerText();
  for(const time of ["1330","1630","1930"]){
    await set(time);
    assert.equal(await b.getAttribute("aria-expanded"),"false");
    assert.equal(await title(),"Inside the altitude band");
    await press(b);
    assert.equal(await title(),time==="1930"?"Available for this crossing":"Stay clear");
    if(time==="1630")assert.match(await profile.locator(".explain").innerText(),/by NOTAM/);
    await fit(profile);
    await set(9500);
    assert.equal(await title(),"Above R-9901");
    await fit(profile);
    await set(5500);
  }
  await press(tabs.first());
  await chart.locator(".chip.on[data-v=A]").waitFor();
  await press(tabs.nth(1));
  assert.equal(await title(),"Available for this crossing");
  await press(b);
  assert.equal(await title(),"Inside the altitude band");
});
