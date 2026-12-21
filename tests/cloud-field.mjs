import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {throughFog} from "../js/viz/fog-sight.js";
for(const [angle,d] of [[90,80],[15,309],[3,1529]])assert.equal(throughFog(angle),d);
import {cover} from "../js/viz/models-weather.js";
for(let n=0;n<120;n++){
  const sample=cover.check(n);
  const match=sample.art.match(/(FEW|SCT|BKN)(\d{3}) OVC(\d{3})/);
  assert.ok(match);
  const [,group,lo,hi]=match;
  assert.equal(+hi%5,0,"500 ft increments above 5,000 through 10,000 ft");
  const field=parseInt(sample.desc.split(" ft MSL")[0].replace(/\D/g,""),10);
  assert.equal(sample.answer,(field+100*(group==="BKN"?+lo:+hi)).toLocaleString("en-US")+" ft MSL");
}
await diagramTest(async({p,open,press,fit})=>{
  const first=await open("gl7/cloud",".worked-example");
  const tab=i=>press(p.locator(".switch-lesson-view button").nth(i));
  for(const [i,key] of ["SCT018","BKN018","VV003"].entries()){
    await press(first.locator(".worked-choice button").nth(i));
    assert.ok((await first.locator(".worked-art").textContent()).includes(key));
    await fit(first);
  }
  await tab(1);
  const view=p.locator("figure.cloud-field");
  for (const k of ["fair","tcu","stratus","cast","acsl","ci"]){
    await press(view.locator("[data-v="+k+"]"));
    await fit(view);
    const image=view.locator("svg");
    assert.ok((await image.getAttribute("aria-label")).includes(await view.locator("h3").innerText()));
    const b=await image.locator("rect").last().evaluate(el=>[el.x.baseVal.value,el.width.baseVal.value]);
    assert.ok(b[0]>0&&b[0]+b[1]<360,k+" label clipped");
  }
  await tab(2);
  await p.locator(".expt[data-subject=cover]").waitFor();
  await tab(1);
  assert.equal(await view.locator("button[aria-pressed=true]").innerText(),"Wisps");
  await open("gl7/fog","figure.fogt");
  await tab(1);
  const fog=p.locator("figure.fog-sight");
  for(const [a,d] of [[90,"80"],[15,"309"],[3,"1,529"]]){
    await press(fog.locator(`[data-v="${a}"]`));
    await fit(fog);
    assert.ok((await fog.locator("svg").textContent()).includes(d+" ft"));
    const bounds=await fog.locator("image").evaluate(el=>{
      const b=el.getBoundingClientRect(), s=el.ownerSVGElement.getBoundingClientRect();
      return b.left>=s.left-1&&b.right<=s.right+1;
    });
    assert.ok(bounds,"airplane clipped in "+a+" degree view");
  }
  await open("gl7/precip",".worked-example");
  await tab(1);
  await p.locator(".expt[data-subject=freezing]").waitFor();
});
