// A student can keep taking pre-solo notes while the test is pending.
// Losing a quiz file must not take away the worksheet or an unrelated page.
import assert from "node:assert/strict";
import {diagramTest, navigateSchool} from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press})=>{
  const start=p.locator(".solo-test button"), notes=p.locator("#solo-0");
  const results="**/js/views/checks.js*", bank="**/data/index.js*";
  let release;
  const pending=new Promise(resolve=>{release=resolve;});
  await p.route(results, async r=>{await pending;await r.continue();});
  await p.goto(base+"/presolo");
  await start.waitFor();
  await p.getByLabel("Solo airport",{exact:true}).fill("KTEST");
  await notes.evaluate(el=>{el.closest("details").open=true;});
  const request=p.waitForRequest(results);
  try {
    await press(start);
    await request;
    assert.ok(await start.isDisabled());
    await notes.fill("Review with instructor");
    assert.equal(await p.locator(".quiz").count(),0);
    await navigateSchool(p, "/course");
    await p.locator("#cq").waitFor();
    const response=p.waitForResponse(results);
    release();
    await (await response).finished();
    // Wait for evaluation, so a late handler would already have run.
    await p.evaluate(async()=>{
      const version=document.querySelector("meta[name=build]").content;
      await import("/js/views/checks.js?v="+version);
    });
    assert.ok(await p.locator("#cq").isVisible());
    assert.equal(await p.locator(".quiz").count(),0);
  } finally {
    release();
    await p.unroute(results);
  }
  await p.route(bank,r=>r.abort());
  await p.goto(base+"/presolo?missing=quiz");
  await start.waitFor();
  assert.equal(await notes.inputValue(),"Review with instructor");
  await press(start);
  await p.getByRole("button",{name:"Reload to try again"}).waitFor();
  await notes.evaluate(el=>{el.closest("details").open=true;});
  await notes.fill("Still editable");
  await p.unroute(bank);
  await Promise.all([p.waitForEvent("domcontentloaded"),press(start)]);
  await start.waitFor();
  assert.equal(await notes.inputValue(),"Still editable");
  await press(start);
  await p.locator(".q-count").waitFor();
  assert.equal(await p.locator(".q-count").innerText(),"1 / 30");
},{widths:"320,1366"});
