// Failure injection across the public entry points and lazy routes.
import assert from "node:assert/strict";
import {diagramTest, navigateSchool} from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p, press}) => {
  // A stalled menu must not hold the HTML parser above <main>.
  for (const [path,selector] of [["/", "#begin"], ["/radio/classic.html", "#audio-open"], ["/landing/", ".course-card"]]) {
    const ready = p.locator(selector).first();
    await p.route("**/js/activities.js*", async r => {
      try { await ready.waitFor(); }
      finally { await r.continue(); }
    }, {times:1});
    await p.goto(base+path, {waitUntil:"commit"});
    await ready.waitFor();
    assert.ok(await p.locator("#startup").isHidden());
    await p.locator("#activities").waitFor();
  }

  // Count each attempt once, including hosts that redirect to a directory.
  const docs = [], bank = [];
  p.on("request", request => {
    const {pathname} = new URL(request.url());
    if (request.isNavigationRequest() && !request.redirectedFrom()) docs.push(pathname);
    if (/^\/data\/(?:index\.js$|(?:lessons|modules|questions)\/)/.test(pathname) ||
        /^\/js\/views\/(?:practice|quiz|quiz-engine|queues)\.js$/.test(pathname)) bank.push(pathname);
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
  assert.deepEqual(bank, [], "Course must not download the practice bank or quiz code");
  await p.unroute(dependency, interrupt);

  // A persistent outage needs an explicit retry, never a reload loop.
  await p.route(dependency, route => route.abort());
  await Promise.all([
    p.waitForRequest(r => r.isNavigationRequest() && !r.redirectedFrom() && docs.length===4),
    p.reload({waitUntil:"commit"})
  ]);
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
  const scenarios = "**/data/scenarios.js*";
  await p.route(scenarios, async r => {
    try { await p.locator(".tools-hero").waitFor(); }
    finally { await r.abort(); }
  }, {times:1});
  await Promise.all([p.waitForRequest(scenarios), navigateSchool(p, "/scenario")]);
  assert.ok(await p.locator("#cq").isVisible());
  await Promise.all([
    p.waitForEvent("requestfailed", r => new URL(r.url()).pathname === "/data/scenarios.js"),
    press(p.locator('[data-nav="tools"]'))
  ]);
  await p.waitForTimeout(800);
  assert.ok(await p.locator(".tools-hero").isVisible());
  assert.equal(docs.length,5);

  // Failures discovered after the entry modules are ready need recovery too.
  // The drill has one reached page. Its owner file stays offline for both
  // module attempts in the first document, then works after one page retry.
  await p.evaluate(() => localStorage.setItem("ppg.v1", JSON.stringify({
    v:1, lessons:{gl1:{read:["axes"]}}, items:{}
  })));
  for(const [path,resource,selector] of [
    ["/drill/gl1.axes","**/data/questions/gl1.js*",".quiz .qtext"],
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
