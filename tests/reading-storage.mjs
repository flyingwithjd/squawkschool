// Save a backup even if a private browser or a full origin rejects writes.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async ({p,press,fit})=>{
  await p.addInitScript(()=>{
    const set = Storage.prototype.setItem;
    window.denyProgress = true;
    Storage.prototype.setItem=function(k,v) {
      if (k==="ppg.v1" && window.denyProgress) throw new DOMException("full","QuotaExceededError");
      return set.call(this,k,v);
    };
  });
  await p.goto(new URL(process.env.BASE || "http://127.0.0.1:8765").origin+"/lesson/gl1/0");
  const warning=p.locator(".save-warning");
  await warning.waitFor();
  await fit(warning);
  const [file]=await Promise.all([p.waitForEvent("download"),press(warning.locator("button").first())]);
  assert.equal(JSON.parse(await readFile(await file.path(),"utf8")).state.lessons.gl1.page,"parts");
  await p.evaluate(()=>window.denyProgress=false);
  await press(p.locator(".pg.next"));
  await warning.waitFor({state:"detached"});
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem("ppg.v1"))?.lessons.gl1?.read?.includes("parts"));
}, {widths:"320,390,820,1366"});
