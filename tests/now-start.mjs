// Now page first visit: with no answers, one clear Begin above the fold (not under the bottom nav) and no empty progress cards.
// After one answered question, the progress layout (next lesson, readiness; due / blind spots / weakest only when non-empty) shows.
// Usage: node tests/now-start.mjs [SHOTDIR]   (sizes 1440x900, 1024x768, 820x1180, 390x844)
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const BASE = new URL(process.env.BASE || "http://127.0.0.1:8765").origin; const shotDir = process.argv[2];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const sizes = [[1440, 900], [1024, 768], [820, 1180], [390, 844]];
const mk = async (W, H) => { const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1100, isMobile: W < 500 }); const pg = await ctx.newPage();
  await pg.addInitScript(() => { try { localStorage.setItem("sqs.access", "1"); } catch (e) {} }); const errs = []; pg.on("pageerror", (e) => errs.push(e.message)); return { ctx, pg, errs }; };
const cards = (pg) => pg.evaluate(() => [...document.querySelectorAll("main .label")].map((e) => e.textContent.trim()).filter((t) => /Due for review|Due reviews|Weakest area|Next lesson|Continue lesson|Next checkpoint|Up next|Quick check|Continue ·|readiness|Correct and certain/i.test(t)));
for (const [W, H] of sizes) {
  const { ctx, pg, errs } = await mk(W, H); await pg.goto(BASE + "/"); await pg.waitForSelector("#begin"); await pg.waitForTimeout(900);
  const r = await pg.evaluate(() => { const b = document.getElementById("begin").getBoundingClientRect(); const n = document.getElementById("nav"); const nr = n ? n.getBoundingClientRect() : null;
    const bottomNav = nr && nr.top > innerHeight / 2 ? nr.top : innerHeight; return { top: b.top, bottom: b.bottom, h: b.height, limit: bottomNav, href: document.getElementById("begin").getAttribute("href"), txt: document.getElementById("begin").textContent.trim(), sy: scrollY, h1: document.querySelector("main h1").textContent.trim() }; });
  ok(r.sy === 0 && r.top > 0 && r.bottom <= r.limit - 8, `${W}x${H}: Begin not above the fold (bottom ${Math.round(r.bottom)} vs ${Math.round(r.limit)})`);
  ok(r.h >= 44, `${W}x${H}: Begin too small`); ok(r.txt === "Begin", `${W}x${H}: button text "${r.txt}"`); ok(r.href === "/lesson/gl1/0", `${W}x${H}: Begin goes to ${r.href}`);
  ok(r.h1 === "Learn it. Squawk it.", `${W}x${H}: headline "${r.h1}"`);
  ok(await pg.locator(".start-preview").textContent() === "Lesson 1 · Quick Check after 2 pages", "Name the Quick Check separately from the page's unscored practice");
  const c = await cards(pg); ok(!c.length, `${W}x${H}: progress cards shown on first visit: ${c.join(", ")}`);
  if (shotDir && (W === 1440 || W === 390)) await pg.screenshot({ path: `${shotDir}/now_fresh_${W}x${H}.png` });
  if (W === 1440) {
    await pg.click("#begin"); await pg.waitForTimeout(800); ok(/\/lesson\/gl1\/0\/$/.test(pg.url()), "Begin did not open GL1 section 0: " + pg.url());
    // answer one question, then the progress layout comes back
    // The opening page includes a sequence item. Use a known multiple-choice
    // check in the first stop to exercise this interaction deterministically.
    await pg.locator(".secnav .pg.next").click();
    await pg.waitForURL("**/gl1/1/");
    await pg.locator(".secnav .pg.next").click();
    await pg.waitForURL("**/gl1/check1/");
    await pg.locator(".cp-btns .btn.pri").click();
    // Deliberately miss gl1-02, regardless of the order of its choices.
    await pg.locator(".choice", {hasText:"Fuselage"}).click();
    await pg.locator(".conf .chip").first().click();
    await pg.waitForTimeout(500); await pg.goto(BASE + "/"); await pg.reload(); await pg.waitForTimeout(1200);
    ok(await pg.evaluate(() => Object.values(JSON.parse(localStorage.getItem("ppg.v1")).items).some((i) => i.n > 0)), "answer not stored");
    const c2 = await cards(pg); ok(c2.some((t) => /Next lesson|Continue lesson|Next checkpoint|Up next|Quick Check|Continue ·/.test(t)) && c2.some((t) => /readiness|Correct and certain/i.test(t)), "progress cards missing after an answer: " + c2.join(", "));
    // empty cards stay hidden: right after one answer nothing is due yet, so there is no Due for review card
    ok(!c2.some((t) => /Due for review|Due reviews/.test(t)), "empty Due for review card shown: " + c2.join(", "));
    ok(!(await pg.locator("#begin").count()), "first-visit hero still shown after an answer");
    ok(/next retry/.test(await pg.locator("#blind-card p").textContent()), "Show the wait before a retry");
    if (shotDir) await pg.screenshot({ path: `${shotDir}/now_progress_${W}x${H}.png` });
    const due = await pg.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1")).items["gl1-02"].due);
    await pg.addInitScript(now => { Date.now = () => now; }, due + 1);
    await pg.reload();
    ok(/from memory first/.test(await pg.locator("#blind-card p").textContent()), "Match the advice on Review blind spots when a question is due");
  }
  ok(!errs.length, `${W}x${H}: page errors ${errs.join(" | ")}`); await ctx.close();
}
console.log("now-start: " + (fails.length ? "FAIL\n  " + fails.join("\n  ") : "ALL PASS")); await b.close(); process.exit(fails.length ? 1 : 0);
