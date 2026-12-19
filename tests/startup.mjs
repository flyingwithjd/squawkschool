// A single failed dependency used to strand a working header above an empty page.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const base = process.env.BASE || "http://127.0.0.1:8765/";
await diagramTest(async ({p, press}) => {
  await p.goto(base+"landing/");
  await p.locator(".course-card").first().waitFor();
  const docs = [];
  p.on("request", request => {
    if (request.isNavigationRequest()) docs.push(new URL(request.url()).pathname);
  });
  const lesson = "**/data/lessons/gl15.js*";
  await p.route(lesson, route => route.abort(), {times:1});
  await press(p.locator('[data-nav="course"]'));
  await p.locator("#cq").waitFor();
  assert.equal(p.url(), base+"#/course");
  assert.equal(docs.length, 2, "one interrupted page and one retry");
  assert.ok(await p.locator("#startup").isHidden());

  // A persistent outage needs an explicit retry, never a reload loop.
  await p.route(lesson, route => route.abort());
  const retry = p.waitForRequest(r => r.isNavigationRequest() && docs.length===4);
  await p.reload({waitUntil:"commit"});
  await retry;
  const reload = p.locator("#startup button");
  await reload.waitFor();
  assert.ok(await p.locator(".startup-error").isVisible());
  assert.equal(docs.length, 4);
  await p.unroute(lesson);
  await press(reload);
  await p.locator("#cq").waitFor();
  assert.equal(docs.length, 5);
  assert.equal(p.url(), base+"#/course");
}, {widths:"390,1366"});
