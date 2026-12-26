// Answer through the UI, check that progress survives reload, then seed shots.mjs.
import assert from "node:assert/strict";
import { createRequire } from "module"; const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await b.newContext({ viewport: { width: 1366, height: 1024 } }); const pg = await ctx.newPage(); await pg.addInitScript(() => { try { localStorage.setItem("sqs.access", "1"); } catch (e) {} }); /* entry gate */ 
const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
// Finish pages instead of merely visiting them. Visiting grants no credit.
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await pg.goto(base + "/lesson/gl3/0");
for (let i=0; i<3; i++) await pg.locator(".secnav .pg.next").click();
await pg.locator(".cp-btns .btn.pri").click();
await pg.locator(".qtext").waitFor();
let answered = 0;
for (let i = 0; i < 8; i++) {
  const ch = pg.locator(".choice:not([disabled])"); if (!(await ch.count())) break;
  await ch.nth(i % 2 ? 0 : (await ch.count()) - 1).click();
  const conf = pg.locator(".conf .chip"); if (await conf.count()) await conf.nth(i % 3).click(); else await pg.locator("button", { hasText: "Check" }).click();
  answered++; await pg.waitForTimeout(250);
  const nx = pg.locator("button", { hasText: /^(Next|Finish)$/ }); if (await nx.count()) await nx.first().click(); await pg.waitForTimeout(250);
}
await pg.waitForTimeout(500);
const before = await pg.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1") || "{}"));
await pg.reload(); await pg.waitForTimeout(1200);
const after = await pg.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1") || "{}"));
const items = (s) => Object.keys(s.items || s.cards || s.srs || {}).length;
await pg.goto(base + "/"); await pg.locator("#next-go").waitFor();
await ctx.storageState({ path: "/tmp/seeded-state.json" });
await b.close();
assert.ok(answered > 0 && items(before) > 0, "Expected saved answers before reload");
assert.deepEqual(after.items, before.items);
assert.deepEqual(after.blind, before.blind);
assert.deepEqual(errs, []);
console.log(answered, "answers and blind spots preserved after reload");
