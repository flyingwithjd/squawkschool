import assert from "node:assert/strict";
import {reportCase} from "../js/viz/emergency-report.js";
import {diagramTest} from "./viz-driver.mjs";

for(const pr of [true,false]){
  for(const req of [true,false]){
    const {title,detail,source}=reportCase(pr,req);
    assert.equal(/^48 hours/.test(title),pr&&req);
    assert.equal(/^No automatic/.test(title),!req);
    assert.equal(source.includes("91.123(d)"),pr);
    assert.equal(source.includes("91.3(b)"),!pr);
    if(req)assert.match(detail,pr?/manager/:/FAA/);
  }
}
if(process.env.BROWSER)await diagramTest(async({open,fit,press})=>{
  const host=await open("gl11/pic/view/2",".pic-report");
  const choice=(n,key)=>host.locator(".chips").nth(n).locator('[data-v="'+key+'"]');
  for(const pr of [1,0])for(const req of [0,1]){
    await press(choice(0,pr));
    await press(choice(1,req));
    await fit(host);
    assert.equal(await host.locator("h3").innerText(),reportCase(pr,req).title);
    assert.match(await host.locator(".assumptions").innerText(),/as soon as possible/);
  }
});
