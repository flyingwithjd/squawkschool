// Returning from another tab should do a small, bounded release check.
// A bad response, storage failure or stale document must never reload in a loop.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { diagramTest } from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const current = readFileSync(new URL("../build.txt",import.meta.url),"utf8").trim();
const changed = current === "0123456789" ? "9876543210" : "0123456789";
assert.match(current,/^[a-f0-9]{10}$/);
assert.ok(readFileSync(new URL("../index.html",import.meta.url),"utf8").includes('name="build" content="'+current+'"'));

await diagramTest(async ({p})=>{
  const docs = [];
  let count=0, marker="offline";
  p.on("request", r=>{ if (r.isNavigationRequest()) docs.push(new URL(r.url())); });
  await p.route("**/build.txt?*", r=>{
    count++;
    return marker==="offline" ? r.abort() : r.fulfill({body:marker+"\n",contentType:"text/plain"});
  });
  const resume = () => p.evaluate(()=>{
    for(let i=0;i<5;i++) document.dispatchEvent(new Event("visibilitychange"));
  });
  const check = async () => {
    const result = p.waitForResponse("**/build.txt?*");
    await resume();
    await (await result).finished();
    await p.waitForTimeout(100);
  };
  await p.goto(base+"/course/?keep=1");
  await p.locator("#cq").waitFor();
  const interrupted = p.waitForEvent("requestfailed", r=>r.url().includes("/build.txt?"));
  await resume();
  await interrupted;
  assert.equal(count,1);
  marker="<html>not a build</html>";
  await check();
  marker=current;
  await check();
  await resume();
  await p.waitForTimeout(200);
  assert.equal(count,3);
  assert.equal(docs.length,1);
  marker=changed;
  await p.reload();
  await p.locator("#cq").waitFor();
  const reload=p.waitForEvent("framenavigated",frame=>frame.url().includes("b="+changed));
  await resume();
  await reload;
  await p.locator("#cq").waitFor();
  const url=new URL(p.url());
  assert.equal(url.pathname,"/course/");
  assert.equal(url.search,"?keep=1");
  await check();
  assert.equal(docs.length,3);
  assert.equal(count,5);
}, {widths:"390"});

// Simulate a cached HTML shell after a deployment. Its gate tag uses the
// previous version, while the new app imports the current gate. Both must
// share startup even if the release marker takes longer than the retry.
await diagramTest(async ({p})=>{
  const url = base+"/lesson/gl3/load/?keep=1";
  const html = readFileSync(new URL("../lesson/gl3/load/index.html",import.meta.url),"utf8")
    .replaceAll(current,changed);
  const docs = [];
  p.on("request", r=>{ if (r.isNavigationRequest()) docs.push(r.url()); });
  await p.route(url,r=>r.fulfill({contentType:"text/html",body:html}),{times:1});
  let release;
  const marker = new Promise(resolve => { release=resolve; });
  await p.route("**/build.txt?*",async r=>{
    await marker;
    await r.fulfill({body:current+"\n",contentType:"text/plain"});
  });
  const check = p.waitForRequest("**/build.txt?*");
  const drawing = p.locator("[data-viz=loadfactor] > *").first();
  try {
    await p.goto(url);
    await drawing.waitFor();
    await check;
    await p.waitForTimeout(850);
    assert.deepEqual(docs,[url],"An orphaned gate must not retry a successful lesson");
    assert.ok(await p.locator("#startup").isHidden());
  } finally {
    release();
  }
  await p.waitForFunction(build=>document.querySelector('meta[name="build"]')?.content===build,current);
  await drawing.waitFor();
  assert.deepEqual(docs,[url,url+"&b="+current]);
  assert.equal(p.url(),url);
}, {widths:"390"});
