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
  let outage=true;
  const cutConnection=r=>outage?r.abort():r.continue();
  await p.route("**/viz/plane3d.js*", cutConnection);
  await p.route("**/viz/ramp.js*", cutConnection);
  await p.goto(base + "/lesson/gl1/0?outage=1");
  const retry=p.locator(".ramp-host [data-viz=plane3d]").getByRole("button",{name:"Retry diagram"});
  await retry.waitFor();
  const reading=await p.locator(".study-reading").elementHandle();
  assert.ok(await reading.isVisible());
  // A second failure must leave another retry and the original reading intact.
  await retry.click();
  await retry.waitFor();
  assert.ok(await reading.isVisible());
  outage=false;
  await retry.click();
  await p.locator(".ramp-figure .ramp-answers").waitFor();
  assert.equal(await retry.count(),0);
  assert.ok(await reading.isVisible(),"Restore the drawing without reloading the lesson.");
  await p.locator(".secnav .pg.next").click();
  await p.waitForURL("**/lesson/gl1/1/");
});
