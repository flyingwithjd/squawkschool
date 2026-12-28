// A delayed or interrupted quiz must leave the reading and skip controls usable.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p, press}) => {
  const group = "**/data/questions/gl3.js*";
  const engine = "**/js/views/quiz-engine.js*";
  const requests = [];
  p.on("request", r => {
    const url = new URL(r.url());
    if (/^\/data\/(?:index\.js$|(?:lessons|modules)\/|questions\/(?!index\.js$))/.test(url.pathname) ||
        /^\/js\/views\/quiz(?:-engine)?\.js$/.test(url.pathname)) requests.push(url);
  });
  const attempts = path => requests.filter(url => url.pathname === path).map(url => url.searchParams.get("retry"));
  await p.goto(base + "/lesson/gl3/0");
  for (let i = 0; i < 3; i++) await press(p.locator(".secnav .pg.next"));
  const start = p.locator(".cp-btns .btn.pri");
  const skip = p.locator(".skip-now");
  await start.waitFor();
  assert.deepEqual(requests, [], "Reading loaded the question bank or quiz engine");
  const check = new URL(p.url());
  check.search = "?retry=1";

  // Release the question file only after the student has moved on.
  await p.route(group, async r => {
    try { await p.locator(".study-reading").waitFor(); }
    finally { await r.continue(); }
  }, {times:1});
  await Promise.all([p.waitForRequest(group), press(start)]);
  assert.ok(await start.isDisabled());
  const [late] = await Promise.all([p.waitForResponse(group), press(skip)]);
  assert.ok(late.ok());
  await p.waitForFunction(async url => !!(await import(url)).default, late.url());
  assert.equal(await p.locator(".qtext").count(), 0, "A skipped check reopened");
  assert.ok(await p.locator(".study-reading").isVisible());

  // Stay offline for both the initial request and the automatic retry.
  await p.route(group, r => r.abort("internetdisconnected"), {times:2});
  await p.goto(check.href);
  requests.length = 0;
  await press(start);
  await start.filter({hasText:"Reload to try again"}).waitFor({timeout:10000});
  assert.deepEqual(attempts("/data/questions/gl3.js"), [null, "1"]);
  assert.ok(await skip.isVisible());
  assert.equal(await p.locator(".quiz").count(), 0);

  // A transient failure of either file should recover without another reload.
  await Promise.all([p.waitForEvent("domcontentloaded"), press(start)]);
  await start.filter({hasText:"Start"}).waitFor();
  requests.length = 0;
  for (const path of [group, engine]) await p.route(path, r => r.abort(), {times:1});
  await press(start);
  await p.locator(".qtext").waitFor();
  const build = await p.locator("meta[name=build]").getAttribute("content");
  assert.deepEqual(attempts("/data/questions/gl3.js"), [null, "1"]);
  assert.deepEqual(attempts("/js/views/quiz-engine.js"), [null, "1"]);
  assert.equal(requests.length, 4, "A short check loaded unrelated question data");
  assert.ok(requests.every(url => url.searchParams.get("v") === build));
}, {widths:"390,1366"});
