// BASE=http://... WIDTHS=320,390,768,1366 WEBKIT=1 node tests/experiments.mjs
import { diagramTest } from "./viz-driver.mjs";
import { investigations } from "../data/investigations.js";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const output=process.env.SHOTS;
if(output)mkdirSync(output,{recursive:true});
await diagramTest(async ({p,width,open,press,fit})=>{
  for (const {id,group,page} of Object.values(investigations)) {
    if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(group+" "+id))continue;
    const root = p.locator('[data-subject="'+id+'"]');
    console.log(width,id);
    // Hash navigation can leave the outgoing page visible during import.
    const figure=await open(page,`.page-visual[data-lesson-page="${page}"]`);
    const tab=figure.locator(".switch-lesson-view button").last();
    if(await tab.count())await press(tab);
    await root.waitFor();
    await root.evaluate(e=>e.scrollIntoView({block:"center"}));
    await p.evaluate(()=>document.fonts.ready);
    await fit(root);
    if(output)await root.screenshot({path:output+"/"+id+"-"+width+".png"});
    const svg = root.locator("svg");
    const initial=await svg.innerHTML();
    let changed=false;
    for(const chooser of await root.locator(".expt-choices").all()) {
      for(const b of await chooser.locator("button").all()){
        await press(b);
        if (initial!==await svg.innerHTML()) changed=true;
        await fit(root);
      }
    }
    for(const range of await root.locator("input").all()){
      for(const v of ["max","min"]){
        await range.evaluate((e,key)=>{e.value=e[key];e.dispatchEvent(new Event("input"));},v);
        if (initial!==await svg.innerHTML()) changed=true;
        await fit(root);
      }
    }
    assert.ok(changed,id+" is static");
    await press(root.locator(".expt-toggle"));
    const opt=root.locator(".expt-answers button");
    assert.equal(await opt.count(),3);
    await fit(root);
    const prompt=await root.locator(".expt-question").innerText()+await svg.innerHTML();
    await press(opt.nth(1));
    await fit(root);
    assert.equal(await root.locator(".right").count(),1);
    assert.deepEqual(await p.evaluate(key=>JSON.parse(localStorage.getItem("ppg.v1")).skillChecks[key]?.attempts,id),1);
    if(output)await root.screenshot({path:output+"/"+id+"-test-"+width+".png"});
    await press(root.locator(".expt-next"));
    assert.ok(await root.locator(".expt-question").innerText()+await svg.innerHTML()!==prompt,id+" needs a new exercise");
    await fit(root);
    await press(root.locator(".expt-toggle"));
    await fit(root);
  }
});
