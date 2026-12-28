// BASE=http://... WIDTHS=320,390,768,1366 WEBKIT=1 node tests/experiments.mjs
import { diagramTest } from "./viz-driver.mjs";
import { investigations } from "../data/investigations.js";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const output=process.env.SHOTS;
if(output)mkdirSync(output,{recursive:true});
await diagramTest(async ({p,width,open,press,fit})=>{
  for (const {id,group,page,lesson} of Object.values(investigations)) {
    if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(group+" "+id))continue;
    const root = p.locator('[data-subject="'+id+'"]');
    console.log(width,id);
    // Navigation can leave the outgoing page visible during import.
    await open(lesson,`.page-visual[data-lesson-page="${page}"]`);
    await root.waitFor();
    await root.evaluate(e=>e.scrollIntoView({block:"center"}));
    await p.evaluate(()=>document.fonts.ready);
    await fit(root);
    if(output)await root.screenshot({path:output+"/"+id+"-"+width+".png"});
    // A chart may crop its artwork with nested SVG viewports.
    const svg = root.locator(".expt-chart > svg[role=img]");
    const initial=await svg.innerHTML();
    let changed=false;
    for(const chooser of await root.locator(".expt-choices").all()) {
      for(const b of await chooser.locator("button").all()){
        await press(b);
        if(id==="available"){
          const offset={"Full":0,"B +900":900,"C +1,500":1500}[(await b.textContent()).trim()];
          const position=await svg.locator(".map-plane").evaluate(node=>node.parentNode.transform.baseVal.getItem(0).matrix.e);
          assert.ok(Math.abs(position-(offset?16+offset/5000*328:30))<.01,"Align with the selected taxiway or the threshold.");
        }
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
