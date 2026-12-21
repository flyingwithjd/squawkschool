import assert from "node:assert/strict";
import {authority} from "../js/viz/maintenance.js";
import {applies} from "../js/viz/ad-parts.js";
import {directive,logbook} from "../js/viz/models-ops.js";
import {diagramTest} from "./viz-driver.mjs";

for(const student of [true,false])for(const job of [0,1,2]){
  const r=authority(job,student);
  assert.equal(r.allowed,job<2);
  assert.equal(r.approve,!student&&job<2);
  assert.ok(r.next.length>50);
}
for(let n=0;n<1000;n++)for(const model of ["FM-4A","FM-4B"]){
  assert.equal(applies(model,n)[0]==="This unit is covered",model==="FM-4A"&&n>=541&&n<=600);
}
for(let t=.5;t<=5;t+=.5){
  const result=directive.scene({duration:t});
  assert.match(result.title,t<2.5?/left/:t===2.5?/Exactly/:/exceed/);
}
for(let i=0;i<36;i++){
  const r=logbook.check(i);
  assert.match(r.desc, [/SIGNATURE blank/,/DATE blank/,/CERTIFICATE blank/][i%3]);
}

if(process.env.BROWSER)await diagramTest(async({open,fit,press})=>{
  const check=(root,n,k)=>press(root.locator(".chips").nth(n).locator('[data-v="'+k+'"]'));
  const host=await open("gl11/maint/view/2",".mx-pilot");
  for(const i of [0,1,2]){
    await check(host,0,i);
    for(const j of [1,0]){
      await check(host,1,j);
      const values=await host.locator("svg text").allTextContents();
      assert.equal(values[2],i===2?"No":"Yes");
      assert.equal(values[4],i===2||j?"No":"Yes");
      await fit(host);
    }
  }
  const part=await open("gl11/ad/view/2",".ad-part");
  for(const k of ["FM-4A","FM-4B"]){
    await check(part,0,k);
    for(const i of [540,541,600,601]){
      await check(part,1,i);
      assert.equal(await part.locator("h3").innerText(),applies(k,i)[0]);
      await fit(part);
    }
  }
});
