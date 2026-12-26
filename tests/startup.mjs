// Failure injection across the public entry points and lazy routes.
import assert from "node:assert/strict";
import {diagramTest, navigateSchool} from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p, press}) => {
  // A stalled menu must not hold the HTML parser above <main>.
  for (const [path,selector] of [["/", "#begin"], ["/radio/", "#rd-aircraft"], ["/landing/", ".course-card"]]) {
    let allowMenu;
    const menu = new Promise(resolve => allowMenu=resolve);
    await p.route("**/js/activities.js*", async r => { await menu; await r.continue(); }, {times:1});
    await p.goto(base+path, {waitUntil:"commit"});
    try {
      await p.locator(selector).first().waitFor();
      assert.ok(await p.locator("#startup").isHidden());
    } finally { allowMenu(); }
    await p.locator("#activities").waitFor();
  }

  // Count each attempt once, including hosts that redirect to a directory.
  const docs = [], bank = [];
  p.on("request", request => {
    if (request.isNavigationRequest() && !request.redirectedFrom()) docs.push(new URL(request.url()).pathname);
    if (request.url().includes("/data/lessons/")) bank.push(request.url());
  });
  const dependency = "**/js/app.js*";
  // Interrupt the first document, including browsers that retry preloads.
  const interrupt = route => docs.length === 1 ? route.abort() : route.continue();
  await p.route(dependency, interrupt);
  await press(p.locator('[data-nav="course"]'));
  await p.locator("#cq").waitFor();
  assert.equal(p.url(), base+"/course/");
  assert.equal(docs.length, 2, "one interrupted page and one retry");
  assert.ok(await p.locator("#startup").isHidden());
  assert.equal(bank.length,0,"Course must not download the practice bank");
  await p.unroute(dependency, interrupt);

  // A persistent outage needs an explicit retry, never a reload loop.
  await p.route(dependency, route => route.abort());
  const retry = p.waitForRequest(r => r.isNavigationRequest() && !r.redirectedFrom() && docs.length===4);
  await p.reload({waitUntil:"commit"});
  await retry;
  const reload = p.locator("#startup button");
  await reload.waitFor();
  assert.ok(await p.locator(".startup-error").isVisible());
  assert.equal(docs.length, 4);
  await p.unroute(dependency);
  await press(reload);
  await p.locator("#cq").waitFor();
  assert.equal(docs.length, 5);
  assert.equal(p.url(), base+"/course/");

  // The outgoing page stays usable during a slow navigation. A late or
  // failed response must never replace the more recent page.
  let release;
  const waiting = new Promise(resolve => release=resolve);
  const pending = p.waitForRequest("**/data/scenarios.js*");
  await p.route("**/data/scenarios.js*", async r => {await waiting; await r.abort()}, {times:1});
  await navigateSchool(p, "/scenario");
  await pending;
  assert.ok(await p.locator("#cq").isVisible());
  await press(p.locator('[data-nav="tools"]'));
  await p.locator(".tools-hero").waitFor();
  release();
  await p.waitForTimeout(800);
  assert.ok(await p.locator(".tools-hero").isVisible());
  assert.equal(docs.length,5);

  // Failures discovered after the entry modules are ready need recovery too.
  for(const [path,resource,selector] of [
    ["/scenario","**/data/scenarios.js*",".sod-viz"],
    ["/lesson/gl1/0","**/data/text/gl1.js*",".study-reading"],
    ["/flight","**/js/core/lab-ground.js*","#main[data-page=flight] > *"],
    ["/course","**/css/ground.css*","#cq"]
  ]){
    const before=docs.length;
    const outage = r => docs.length === before+1 ? r.abort() : r.continue();
    await p.route(resource, outage);
    await p.goto(base+path+"?test="+before,{waitUntil:"commit"});
    await p.locator(selector).first().waitFor();
    assert.equal(docs.length,before+2,path+" should retry once");
    await p.unroute(resource, outage);
    assert.ok(await p.locator("#startup").isHidden());
  }

  // Links must work even if the entry script fails.
  await p.route("**/js/app.js*",r=>r.abort(),{times:1});
  await p.goto(base+"/?entry=1",{waitUntil:"domcontentloaded"});
  await press(p.locator('[data-nav="course"]'));
  await p.locator("#cq").waitFor();
  assert.ok(await p.locator("#startup").isHidden());

  await p.evaluate(()=>localStorage.setItem("ppg.v1", JSON.stringify({
    v:1, items:null, lessons:{gl1:{read:4}}, notes:{kept:"yes"}, blindInit:1, blind:{old:null}, sims:[null]
  })));
  await p.goto(base);
  await p.locator("#begin").waitFor();
  const saved = await p.evaluate(async()=>{
    const {S}=await import("/js/core/store.js?v="+document.querySelector('meta[name=build]').content);
    return [S().notes.kept, S().lessons.gl1.read, S().items, S().blind, S().sims];
  });
  assert.deepEqual(saved,["yes",[],{},{},[]]);
}, {widths:"390,1366"});
