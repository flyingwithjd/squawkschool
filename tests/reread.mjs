import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
try {
  const p=await b.newPage({viewport:{width:390,height:844}});
  await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/course");
  const due=await p.evaluate(async()=>{
    const tag=document.querySelector('meta[name=build]').content;
    const {review}=await import("/js/core/srs.js?v="+tag);
    const {save}=await import("/js/core/store.js?v="+tag);
    for(const id of ["gl1x-20","gl1x-24","gl1x-29","gl6-01"]) review(id,{ok:false,conf:"sure"});
    const miss=review("gl1x-01",{ok:false,conf:"sure"});
    save(true);
    await import("/js/core/route.js").then(({navigate})=>navigate("/map"));
    return miss.due;
  });
  const tiles=p.locator(".section-gap").filter({hasText:"Worth another look"});
  await tiles.waitFor({timeout:6000});
  const links=await tiles.locator("a").evaluateAll(els=>els.map(e=>e.pathname));
  assert.deepEqual(links.sort(),["/lesson/gl1/papers","/lesson/gl1/runup","/lesson/gl1/wind","/lesson/vs1/va"]);
  await tiles.getByText("Certification and airworthiness").click();
  await p.waitForSelector(".prose");
  assert.ok(p.url().endsWith("/lesson/gl1/papers/"));
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).items["gl1x-01"].due),due);
  console.log("Reread opens the missed page, deduplicates sections, follows cross-lesson links and preserves the retry timer");
} finally {await b.close()}
