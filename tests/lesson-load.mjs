// Hold the 3D module until the page has painted. The reading should stay
// in place beside or below the reserved space, even on a cold first visit.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p}) => {
  let release;
  const loading = new Promise(resolve => { release = resolve; });
  await p.route("**/viz/plane3d.js*", async r => { await loading; await r.continue(); });
  const measure = () => p.evaluate(() => [".prog",".page-visual",".study-reading",".study-intro h2"].map(
    s => document.querySelector(s).getBoundingClientRect().top
  ));
  let before;
  try {
    await p.goto(base + "/lesson/gl1/0", { waitUntil:"domcontentloaded" });
    await p.locator(".ramp-host [data-viz=plane3d]:empty").waitFor();
    await p.evaluate(() => document.fonts.ready);
    before = await measure();
  } finally {
    release();
  }
  await p.locator(".ramp-figure .ramp-answers").waitFor();
  const after = await measure();
  assert.ok(Math.abs(after[0] - before[0]) < 2, "Lesson navigation moved");
  assert.ok(Math.abs(after[1] - before[1]) < 2, "Start of the ramp moved");
  assert.ok(Math.abs(after[2] - before[2]) < 48, "Reading jumped as the plane loaded");
  assert.ok(Math.abs(after[3] - before[3]) < 2, "Page title moved");

  // Neither a failed 3D view nor its offline fallback may block reading.
  await p.route("**/viz/plane3d.js*", r => r.abort());
  await p.route("**/viz/ramp.js*", r => r.abort());
  await p.goto(base + "/lesson/gl1/0?outage=1");
  await p.locator(".ramp-host [data-viz=plane3d] button").filter({hasText:"Reload page"}).waitFor();
  assert.ok(await p.locator(".study-reading").isVisible());
  await p.locator(".secnav .pg.next").click();
  await p.waitForURL("**/lesson/gl1/1/");
});
