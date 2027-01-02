// Count real requests in a fresh document. Two URLs for the same payload
// (for example, versioned and unversioned Three core) defeat the cache.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;

await diagramTest(async ({p})=>{
  const files=[];
  let uncached=false;
  p.on("response",r=>{
    if (r.request().isNavigationRequest()) uncached = /no-store/.test(r.headers()["cache-control"] || "");
  });
  p.on("request",r=>{
    const url=new URL(r.url());
    if (url.origin===base) files.push(url.pathname);
  });
  const count=path=>files.filter(file=>file===path).length;
  for (const [url,selector] of [
    ["/flight/cockpit/",'#main[data-page="flight"] > *'],
    ["/landing/",".course-card"],
    ["/course/","#cq"]
  ]) {
    files.length=0;
    await p.goto(base+url);
    await p.locator(selector).first().waitFor();
    await p.evaluate(()=>document.fonts.ready);
    // A no-store development host can force a fresh font request per
    // weight. A cacheable host should reuse the same response for all four.
    assert.ok(files.includes("/fonts/Inter-Latin.woff2"),url);
    if (!uncached) assert.equal(count("/fonts/Inter-Latin.woff2"),1,url);
    assert.deepEqual(files.filter(file=>/\/Inter-\d+\.woff2$/.test(file)),[],url);
    const vendor=files.filter(file=>file.startsWith("/vendor/three/"));
    if(url==="/flight/cockpit/"){
      assert.equal(count("/vendor/three/build/three.course.min.js"),1);
      assert.deepEqual(vendor,["/vendor/three/build/three.course.min.js"]);
      assert.equal(vendor.length,new Set(vendor).size);
    } else assert.deepEqual(vendor,[],url);
  }
  // Starting from Course, move to a lesson and a teaching view in place.
  await navigateSchool(p,"/lesson/gl3/load");
  await p.locator(".study-reading").first().waitFor();
  await p.locator("[data-viz=loadfactor] > *").first().waitFor();
  await navigateSchool(p,"/teach/gl3/load");
  await p.locator('#main[data-page="teach"] [data-viz=loadfactor] > *').first().waitFor();
  assert.equal(count("/data/text/gl3.js"),1);
  assert.equal(count("/data/guide/gl3.js"),1);
  assert.equal(count("/js/viz/loadfactor.js"),1);
  assert.deepEqual(files.filter(file=>/\/data\/(?:index\.js|questions\/(?!index\.js))/.test(file)),[]);
},{widths:"390,1366"});
