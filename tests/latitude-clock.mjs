import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {utcReading} from "../js/viz/latlong.js";
const at=m=>new Date(Date.UTC(2024,0,5,0,m));
for(const [i,offset] of [300,360,420,480].entries())for(const daylight of [false,true]){
  for(let m=0;m<1440;m+=15) {
    const d=at(m+offset-(daylight?60:0)),v=utcReading(i,daylight,m);
    assert.equal(v.utc,d.toISOString().slice(11,16).replace(":","")+"Z");
    assert.equal(v.day,d.getUTCDay()===5?"Friday":"Saturday");
  }
}
await diagramTest(async({p,open,fit,press,width})=>{
  const a=await open("gl14/latlong",".earth-grid");
  for(const [lat,m,n] of [[60,18,"9.0"],[0,30,"30.0"],[75,30,"7.8"],[25,5,"4.5"]]){
    await a.locator("input").first().fill(String(lat));
    await a.locator("input").last().fill(String(m));
    assert((await a.locator(".caption").textContent()).includes(m+"′ east ≈ "+n+" NM"));
    await fit(a);
  }
  await press(p.locator(".switch-lesson-view button").last());
  const b=p.locator(".zulu-dial");
  await b.waitFor();
  assert((await b.locator(".caption").innerText()).includes("0130Z Saturday"));
  for(const [i,d,m,t] of [[0,"s",1140,"0000Z Saturday"],[1,"d",1125,"2345Z Friday"],[2,"s",0,"0700Z Friday"],[3,"d",1425,"0645Z Saturday"]]){
    await press(b.locator(".chips").first().locator("button").nth(i));
    await press(b.locator("[data-v='"+d+"']"));
    await b.locator("input").fill(String(m));
    assert((await b.locator(".caption").innerText()).includes(t));
    await fit(b);
  }
  await press(p.locator(".switch-lesson-view button").first());
  assert.equal(await a.locator("input").first().inputValue(),"25");
  assert.equal(await a.locator("input").last().inputValue(),"5");
});
