// End to end with a fresh, active, and returning student. Set SHOTS to keep the screenshots.
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const BASE = new URL(process.env.BASE || "http://127.0.0.1:8765").origin; const OUT = (process.env.SHOTS || mkdtempSync(join(tmpdir(), "sqs-loop-"))) + "/"; mkdirSync(OUT,{recursive:true});
const D = await import("../data/index.js"); const PI = (await import("../data/pageindex.js")).default;
const now = Date.now(); const ans = (t) => ({ ef: 2.5, reps: 1, ivl: 1, due: now + 864e5, lapses: 0, n: 1, ok: 1, last: now - 72e5, h: [{ t: now - 72e5, ok: true, c: "sure", s: "learn", q: 5 }], rw: 1 });
const items = {}; D.lessonItems("gl1", { deep: false }).slice(0, 20).forEach((id) => (items[id] = ans())); D.lessonItems("gl2", { deep: false }).slice(0, 31).forEach((id) => (items[id] = ans()));
const pages = (l) => PI.lessons[l].map((x) => x[0]);
const active = { v: 1, created: now, notes: {}, sims: [], settings: { newPerSession: 12 }, blindInit: 1, reachInit: 1, items, blind: {},
  lessons: { gl1: { visited: now - 9e6, sec: 0, read: pages("gl1"), total: pages("gl1").length, fin: now - 9e6 }, gl2: { visited: now - 1e6, sec: 27, read: pages("gl2"), total: pages("gl2").length } } };
const fails = []; const ok = (c, m) => { if (!c) { fails.push(m); console.log("  FAIL", m); } else console.log("  ok", m); };
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"), args: ["--disable-gpu", "--renderer-process-limit=1"] });
const layout = (pg, tag) => pg.evaluate(() => { const small = new Set(); for (const el of document.querySelectorAll("main *")) { const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
  if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const cs = getComputedStyle(el); if (cs.visibility === "hidden" || el.closest("svg, canvas, [aria-hidden=true]")) continue;
  if (parseFloat(cs.fontSize) < 11) small.add(`${el.className || el.tagName}:${cs.fontSize}`); }
  return { over: document.documentElement.scrollWidth - innerWidth, small: [...small].slice(0, 6) }; }).then((r) => { ok(r.over <= 1, `${tag}: no horizontal overflow (${r.over})`); ok(!r.small.length, `${tag}: text >= 11px ${r.small.join(" ")}`); });
for (const [w, h, name] of [[390, 844, "iphone"], [744, 1133, "ipad"]]) {
  console.log(`# ${w}x${h}`);
  // brand-new user
  let ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 600 }); let pg = await ctx.newPage();
  const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  await pg.addInitScript(() => localStorage.setItem("sqs.access", "1")); await pg.goto(BASE + "/"); await pg.locator("#begin").waitFor();
  ok(await pg.locator("#begin").count() === 1 && /Begin/.test(await pg.locator("#begin").textContent()), "new user: one Begin button");
  ok(!(await pg.locator("#ready-card, #blind-card, #blind-none").count()), "new user: no review cards");
  // One credit is below half a percent of Stage 1. Both labels must show it,
  // while the progress bar keeps the actual numeric fraction.
  const first = pages("gl1")[0];
  const question = Object.values(D.QUESTIONS).find(q => D.secKey(q) === "gl1/" + first);
  await pg.evaluate(s => localStorage.setItem("ppg.v1", JSON.stringify(s)), {
    ...active, items: { [question.id]: ans() }, lessons: { gl1: { visited: now, read: [first] } }
  });
  await pg.reload();
  const bank = pg.locator("#ready-card .stage-bank");
  await bank.locator("summary").click();
  const info = pg.locator("#ready-card .study-info");
  const total = Number(await info.getAttribute("data-total"));
  const width = await bank.locator(".meter > i").evaluate(el => el.style.width);
  ok(await bank.locator("p b").innerText() === "<1%", "first credit stays visible in the full bank");
  ok(width.endsWith("%") && Math.abs(parseFloat(width) - 100 / total) < 0.00001, "stage meter keeps its fractional width");
  await info.click();
  const score = await pg.locator("dialog.study-help .study-score").textContent();
  ok(score === `<1% Readiness credit · 1 of ${total}`, "readiness help matches the first credit");
  ok(!errs.length, "no new-user page errors " + errs.join(" | "));
  await ctx.close();
  // active user
  ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 600 }); pg = await ctx.newPage(); pg.on("pageerror", (e) => errs.push(e.message));
  await pg.addInitScript((s) => { localStorage.setItem("sqs.access", "1"); if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1", JSON.stringify(s)); }, active);
  const go = async (r) => { await pg.goto(BASE + r); await pg.waitForTimeout(1000); };
  await go("/"); const rc = await pg.locator("#ready-card").textContent();
  pg.setDefaultTimeout(8500);
  ok(/Readiness credit/i.test(rc) && /51 questions you’ve tried/.test(rc) && /\d+ \/ 28\s*read/.test(rc), "Now: known, attempted and lessons read");
  ok(await pg.locator("#ready-card .num").innerText() === "51", "51 certain correct answers");
  ok(!(await pg.locator("#ready-card .stage-bank p").isVisible()), "full-bank numbers stay optional");
  await pg.locator(".stage-bank summary").click();
  ok(await pg.locator("#ready-card .stage-bank p").isVisible() && rc.includes("51 of "), "readiness can be inspected");
  await pg.locator(".stage-bank summary").click();
  await layout(pg, "Now"); await pg.screenshot({ path: OUT + `now-${name}.png`, fullPage: true });
  await go("/course"); const r1 = pg.locator(".lrow", { has: pg.locator("a.row[href='/lesson/gl1']") });
  ok(/Read/.test(await r1.textContent()) && !(await r1.textContent()).includes("answered"), "GL1 has a compact read status");
  ok(await pg.locator(".unit-practice[href='/lesson/gl2/wrap']").count() === 1, "GL2 wrap-up available from its row");
  await pg.locator(".study-options summary").click();
  ok(await pg.locator(".study-options a[href='/sim']").isVisible(), "timed practice remains available by choice");
  await layout(pg, "Course"); await pg.screenshot({ path: OUT + `course-${name}.png`, clip: { x: 0, y: 0, width: w, height: Math.min(2400, await pg.evaluate(() => document.body.scrollHeight)) }, fullPage: true });
  const mission = pg.locator(".course-mission").first();
  if (!(await mission.evaluate(m=>m.open))) await mission.locator("summary").click();
  const linked = pg.locator(".unit-practice[href='/lesson/gl1/wrap']");
  const group = linked.locator("xpath=ancestor::details[1]");
  if (!await linked.isVisible()) await group.locator("summary").click();
  await linked.click();
  await pg.waitForURL(url => url.pathname === "/lesson/gl1/wrap/");
  await pg.locator(".cp-btns").waitFor();
  ok(await pg.locator(".cp-btns button", {hasText:/^(Practice|Review) /}).count() === 1, "GL1 opens the optional check");
  await go("/lesson/gl1");
  ok(await pg.locator(".prog").isVisible(), "reopening a finished unit works");
  await go("/lesson/gl2/27");
  ok(await pg.locator(".prog-row.chk").count() === 8, "GL2 offers seven short stops and one wrap-up");
  await go("/lesson/gl2/wrap");
  const sb = pg.locator(".cp-btns button.pri");
  ok(await sb.innerText() === "Practice 2 questions", "GL2 first pass ends with two questions");
  await pg.locator(".kc-detail summary").click();
  ok(/31 of \d+ tried/.test(await pg.locator(".kc-detail").innerText()), "all prior attempts appear in progress");
  await pg.locator(".kc-detail summary").click();
  await layout(pg, "KC intro"); await pg.screenshot({ path: OUT + `kc-intro-${name}.png` });
  await sb.click(); await pg.waitForTimeout(700); ok(/Answered 0 \/ 2/.test(await pg.locator(".qhead").textContent()), "Start launches 2 questions");
  await pg.locator(".choice:not([disabled])").first().click(); await pg.waitForTimeout(300); await pg.locator(".conf .chip").last().click(); await pg.waitForTimeout(400);
  await pg.locator(".qend").click(); await pg.locator(".qend").click(); await pg.waitForTimeout(900);
  const kg = pg.locator("#kc-more"); ok(await kg.count() === 1 && /Practice 15 more/.test(await kg.textContent()), "results offer extra practice · next 15");
  ok(await pg.locator(".kc-end a", { hasText: /^Next · / }).count() === 1, "results offer Next lesson");
  await layout(pg, "KC results"); if (name === "ipad") { await pg.evaluate(() => document.querySelector(".verdict").scrollIntoView()); await pg.waitForTimeout(400); await pg.screenshot({ path: OUT + "kc-results-ipad.png" }); }
  await kg.click(); await pg.waitForTimeout(700); ok(/Answered 0 \/ 15/.test(await pg.locator(".qhead").textContent()), "Extra practice starts the next 15");
  ok(!errs.length, "no page errors " + errs.join(" | ")); await ctx.close();
}

// ---- Returning learner: GL1 + GL2 read, V-Speeds answered, AP4 / AP5 only peeked at page 1 ----
{ const OUT2 = OUT + "return/"; (await import("fs")).mkdirSync(OUT2, { recursive: true });
  const it2 = {}; const take = (l, n) => D.lessonItems(l, { deep: false }).slice(0, n).forEach((id) => (it2[id] = ans())); take("gl1", 17); take("gl2", 46); take("vs1", 12);
  const jd = { v: 1, created: now, notes: {}, sims: [], settings: { newPerSession: 12 }, blindInit: 1, reachInit: 1, items: it2, blind: {}, lessons: {
    gl1: { visited: now - 9e6, sec: 0, read: pages("gl1"), total: pages("gl1").length, fin: now - 9e6 }, gl2: { visited: now - 8e6, sec: 27, read: pages("gl2"), total: pages("gl2").length, fin: now - 8e6 },
    vs1: { visited: now - 5e6, sec: 2, read: pages("vs1").slice(0, 3), total: pages("vs1").length },
    ap4: { visited: now - 2e6, sec: 0, page: pages("ap4")[0], read: [], total: pages("ap4").length },
    ap5: { visited: now - 1e6, sec: 0, page: pages("ap5")[0], read: [], total: pages("ap5").length } } };
  for (const [w, h, name] of [[744, 1133, "ipad"], [390, 844, "iphone"]]) { console.log(`# returning student ${w}x${h}`);
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 600 }); const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.addInitScript((s) => { localStorage.setItem("sqs.access", "1"); if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1", JSON.stringify(s)); }, jd);
    await pg.goto(BASE + "/"); await pg.waitForTimeout(1000);
    const cta = await pg.locator("#next-go").getAttribute("href"); const lab = await pg.locator("#next-step .label").first().textContent();
    ok(cta === "/lesson/fw1" && /FW1/.test(lab), `Now follows curriculum order (${lab} -> ${cta})`);
    ok(await pg.locator(".last-opened").getAttribute("href") === "/lesson/ap5/" + pages("ap5")[0], "the unfinished AP5 page stays available under Last opened");
    const rc = await pg.locator("#ready-card").textContent();
    const answered = Object.keys(it2).length;
    ok(rc.includes(`${answered} questions you’ve tried`), "stage total includes V-speeds but peeking at later pages contributes no answers");
    ok(!(await pg.locator("#next-step a[href*='/ap4'], #next-step a[href*='/ap5']").count()), "peeking does not displace the next lesson");
    await layout(pg, "Now (returning)"); await pg.screenshot({ path: OUT2 + `now-${name}.png`, fullPage: true });
    await pg.goto(BASE + "/course"); await pg.waitForTimeout(1000); const vr = pg.locator(".lrow", { has: pg.locator("a.row[href='/lesson/vs1/3']") });
    ok(await vr.count() === 1 && await vr.locator(".unit-practice").count() === 1, "V-speeds in Stage 1 with optional practice");
    for (const lid of ["gl1","gl2"]) ok(await pg.locator(`.unit-practice[href='/lesson/${lid}/wrap']`).count() === 1, "earlier units remain available");
    ok(!errs.length, "no page errors " + errs.join("|")); await ctx.close(); } }
await b.close(); console.log("study-loop: " + (fails.length ? "FAIL\n  " + fails.join("\n  ") : "ALL PASS")); process.exit(fails.length ? 1 : 0);
