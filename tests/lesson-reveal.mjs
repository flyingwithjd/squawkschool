// The lesson page asks first and keeps the explanation hidden until requested.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const box=await open("gl3/drag",".why-reading");
  const toggle=box.locator(".why-toggle"), text=box.locator(":scope > p");
  assert.ok(await text.isHidden());
  assert.equal(await toggle.getAttribute("aria-expanded"),"false");
  await fit(box);
  await press(toggle);
  assert.ok(await text.isVisible());
  assert.ok(await box.locator(".teach-link").isVisible());
  await fit(box);
  // Another view brings its own question, so its answer starts hidden again.
  await press(p.locator(".switch-lesson-view button").nth(1));
  await text.waitFor({state:"hidden"});
  assert.deepEqual(await p.locator(".kdr .label").allTextContents(),["Remember","Watch for"]);
  await press(p.locator(".answer-toggle"));
  assert.ok(await p.locator(".study-answer").isVisible());
  await press(p.locator(".secnav .next"));
  await p.waitForFunction(()=>document.querySelector(".sec")?.dataset.readingPage==="gl3/climb");
  assert.ok(await text.isHidden());
},{widths:"390,1366"});
