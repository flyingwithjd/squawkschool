import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p, press}) => {
  const bank = "**/data/lessons/gl15.js*";
  const requests = [];
  p.on("request", r => { if (r.url().includes("/data/lessons/")) requests.push(r.url()); });
  await p.goto(base + "/lesson/gl3/0");
  for (let i = 0; i < 3; i++) await press(p.locator(".secnav .pg.next"));
  const start = p.locator(".cp-btns .btn.pri");
  await start.waitFor();
  assert.equal(requests.length, 0, "Reading loaded the question bank");
  const check = new URL(p.url());
  check.search = "?retry=1";
  let hold;
  const request = new Promise(resolve => hold = resolve);
  await p.route(bank, r => hold(r), {times:1});
  await press(start);
  const pending = await request;
  await press(p.locator(".skip-now"));
  await pending.continue();
  await p.locator(".study-reading").waitFor();
  await p.evaluate(async url => { await import(url); }, pending.request().url());
  assert.equal(await p.locator(".qtext").count(), 0, "A skipped check reopened");

  // A failed check keeps the lesson navigable and can be retried.
  await p.route(bank, r => r.abort(), {times:1});
  await p.goto(check.href);
  await press(start);
  await start.filter({hasText:"Reload"}).waitFor();
  assert.ok(await p.locator(".skip-now").isVisible());
  await press(start);
  await start.filter({hasText:"Start"}).waitFor();
  await press(start);
  await p.locator(".qtext").waitFor();
}, {widths:"390,1366"});
