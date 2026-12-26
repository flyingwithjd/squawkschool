// Run against a plain HTTP server in the stamped release, as well as preview.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {coursePaths} from "../tools/course-paths.mjs";

const origin = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const paths = await coursePaths();
await diagramTest(async ({p,press}) => {
  const bad = [];
  p.on("response", res => {
    if (res.url().startsWith(origin+"/") && res.status() >= 400) bad.push(res.url());
  });
  const assertPage = async (path, selector) => {
    await p.locator(selector).first().waitFor();
    assert.equal(p.url(), origin + path);
    assert.equal(await p.locator('a[href^="#/"]').count(), 0);
    const links = await p.locator("a[href]").evaluateAll(links => links
      .filter(a => a.origin === location.origin && !a.hash && !a.download)
      .map(a => a.pathname.replace(/\/$/,"") || "/"));
    for (const link of links) {
      if (!/^\/(?:landing|radio|assets)(?:\/|$)/.test(link)) assert.ok(paths.has(link), "Missing entry for "+link);
    }
  };

  await p.goto(origin+"/");
  await assertPage("/", "#begin");
  await p.evaluate(() => window.sameDocument = true);
  await press(p.locator('#nav [data-nav="course"]'));
  await assertPage("/course/", "#cq");
  await p.fill("#cq", "Introduction to the airplane");
  await press(p.locator('a.srow[href="/lesson/gl1"]'));
  await assertPage("/lesson/gl1/", ".ramp-figure");
  await p.goBack();
  await assertPage("/course/", "#cq");
  await p.goForward();
  await assertPage("/lesson/gl1/", ".ramp-figure");
  assert.equal(await p.evaluate(() => window.sameDocument), true);

  // A reload must keep the visit as well as the lesson itself.
  const id = await p.evaluate(() => history.state.sqsNav.id);
  const response = await p.reload();
  assert.equal(response.status(), 200);
  assert.equal(response.request().redirectedFrom(), null);
  await assertPage("/lesson/gl1/", ".ramp-figure");
  assert.equal(await p.evaluate(() => history.state.sqsNav.id), id);
  await press(p.locator("#page-back"));
  await assertPage("/course/", "#cq");
  assert.equal(await p.inputValue("#cq"), "Introduction to the airplane");

  for (const [path,selector] of [
    ["/lesson/gl3/load/", ".study-activity"],
    ["/teach/gl1/subs/1/wheel/", ".teach-links"],
    ["/procedures/walk/", ".cl-walk"],
    ["/flight/cockpit/", ".ck-head"],
    ["/glossary/?term=hot-spot", ".glossary-entries .hit"],
    ["/acs/PA.IV.B.K3/", ".acs-more"],
    ["/tools/", ".tools-hero"]
  ]) {
    await p.goto(origin+path.replace(/\/(?=\?|$)/, ""));
    await assertPage(path, selector);
  }
  assert.deepEqual(bad, []);
},{widths:"390,1366"});
