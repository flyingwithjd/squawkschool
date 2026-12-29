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
