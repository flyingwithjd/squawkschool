// End to end with a fresh, active, and returning student. Set SHOTS to keep the screenshots.
import { mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const BASE = new URL(process.env.BASE || "http://127.0.0.1:8765").origin; const OUT = (process.env.SHOTS || mkdtempSync(join(tmpdir(), "sqs-loop-"))) + "/"; mkdirSync(OUT,{recursive:true});
const D = await import("../data/index.js"); const PI = (await import("../data/pageindex.js")).default;
globalThis.window = { addEventListener() {} };
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const { CONCEPTS, unitConcepts } = await import("../js/core/mastery.js");
const { lessonTag } = await import("../js/core/names.js");
const now = Date.now(); const ans = (t) => ({ reps: 1, due: now + 864e5, n: 1, ok: 1, last: now - 72e5, h: [{ t: now - 72e5, ok: true, c: "sure", s: "learn" }] });
// One answered question per core topic, so readiness counts are predictable.
const cores = (l, n = Infinity) => unitConcepts(l).slice(0, n).map((c) => c.qs[0]);
const checked = (n) => `${n}of ${CONCEPTS.length} topics checked`;
const items = {}; const tried2 = cores("gl2", 5); [...cores("gl1"), ...tried2].forEach((id) => (items[id] = ans()));
const tried = Object.keys(items).length;
const pages = (l) => PI.lessons[l].map((x) => x[0]);
const active = { v: 1, created: now, notes: {}, sims: [], settings: { newPerSession: 12 }, items, blind: {},
  lessons: { gl1: { visited: now - 9e6, at: "0", read: pages("gl1"), total: pages("gl1").length, fin: now - 9e6 }, gl2: { visited: now - 1e6, at: "27", read: pages("gl2"), total: pages("gl2").length } } };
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
  // One checked core topic is a sliver of the course. Both labels must show it,
  // while the progress bar keeps the actual numeric fraction.
  const topic = unitConcepts("gl1")[0], first = topic.page.split("/")[1];
  await pg.evaluate(s => localStorage.setItem("ppg.v1", JSON.stringify(s)), {
    ...active, items: { [topic.qs[0]]: ans() }, lessons: { gl1: { visited: now, read: [first] } }
  });
  await pg.reload();
  const bank = pg.locator("#ready-card .stage-bank");
  await bank.locator("summary").click();
  const info = pg.locator("#ready-card .study-info");
  const stage = CONCEPTS.filter(c => c.stage === topic.stage).length;
  const width = await bank.locator(".eng-bar > i").evaluate(el => el.style.width);
  ok(await pg.locator("#ready-card .num").textContent() === checked(1), "first checked topic shows on the card");
  ok(/<1% ready/.test(await pg.locator("#ready-card").textContent()) && await bank.locator("li b").first().innerText() === "<1%", "first credit stays visible for the course and its stage");
  ok(width.endsWith("%") && Math.abs(parseFloat(width) - 100 / stage) < 0.006, "stage bar keeps its fractional width");
  await info.click();
  ok(/How readiness works/.test(await pg.locator("dialog.study-help").textContent()), "readiness help opens from the card");
  ok(!errs.length, "no new-user page errors " + errs.join(" | "));
  await ctx.close();
  // active user
  ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 600 }); pg = await ctx.newPage(); pg.on("pageerror", (e) => errs.push(e.message));
  await pg.addInitScript((s) => { localStorage.setItem("sqs.access", "1"); if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1", JSON.stringify(s)); }, active);
  const go = async (r) => { await pg.goto(BASE + r); await pg.waitForTimeout(1000); };
  await go("/"); const rc = await pg.locator("#ready-card").textContent();
  pg.setDefaultTimeout(8500);
  ok(/Course readiness/i.test(rc) && /\d+% ready across the course/.test(rc) && /\d+ \/ \d+\s*read/.test(rc), "Now: readiness and lessons read");
  ok(await pg.locator("#ready-card .num").textContent() === checked(tried), `${tried} core topics checked`);
  ok(!(await pg.locator("#ready-card .eng-stages").isVisible()), "per-stage numbers stay optional");
  await pg.locator(".stage-bank summary").click();
  ok(await pg.locator("#ready-card .eng-stages").isVisible() && await pg.locator('#ready-card a[href="/map"]').isVisible(), "readiness can be inspected");
  await pg.locator(".stage-bank summary").click();
  await layout(pg, "Now"); await pg.screenshot({ path: OUT + `now-${name}.png`, fullPage: true });
  await go("/course"); const r1 = pg.locator(".lrow", { has: pg.locator("a.row[href='/lesson/gl1']") });
  ok(/Checked/.test(await r1.textContent()) && !(await r1.textContent()).includes("answered"), "GL1 has a compact checked status");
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
  const size = Number((await sb.innerText()).match(/^Practice (\d+) questions?$/)?.[1]);
  ok(size > 0, `GL2 first pass ends with a check (${size} questions)`);
  await pg.locator(".kc-detail summary").click();
  ok(new RegExp(`${tried2.length} of \\d+ tried`).test(await pg.locator(".kc-detail").innerText()), "all prior attempts appear in progress");
  await pg.locator(".kc-detail summary").click();
  await layout(pg, "KC intro"); await pg.screenshot({ path: OUT + `kc-intro-${name}.png` });
  await sb.click(); await pg.waitForTimeout(700); ok((await pg.locator(".qhead").textContent()).includes(`Answered 0 / ${size}`), "Start launches the check");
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
  const it2 = {}; const take = (l, n) => cores(l, n).forEach((id) => (it2[id] = ans())); take("gl1", 17); take("gl2", 46); take("vs1", 12);
  const jd = { v: 1, created: now, notes: {}, sims: [], settings: { newPerSession: 12 }, items: it2, blind: {}, lessons: {
    gl1: { visited: now - 9e6, at: "0", read: pages("gl1"), total: pages("gl1").length, fin: now - 9e6 }, gl2: { visited: now - 8e6, at: "27", read: pages("gl2"), total: pages("gl2").length, fin: now - 8e6 },
    vs1: { visited: now - 5e6, at: "2", read: pages("vs1").slice(0, 3), total: pages("vs1").length },
    ap4: { visited: now - 2e6, at: "0", page: pages("ap4")[0], read: [], total: pages("ap4").length },
    ap5: { visited: now - 1e6, at: "0", page: pages("ap5")[0], read: [], total: pages("ap5").length } } };
  for (const [w, h, name] of [[744, 1133, "ipad"], [390, 844, "iphone"]]) { console.log(`# returning student ${w}x${h}`);
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 600 }); const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.addInitScript((s) => { localStorage.setItem("sqs.access", "1"); if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1", JSON.stringify(s)); }, jd);
    await pg.goto(BASE + "/"); await pg.waitForTimeout(1000);
    const cta = await pg.locator("#next-go").getAttribute("href"); const lab = await pg.locator("#next-step .label").first().textContent();
    const nextUp = D.ORDER.find(l => l !== "gl1" && l !== "gl2");
    ok(cta === "/lesson/" + nextUp && lab.endsWith(lessonTag(nextUp)), `Now follows curriculum order (${lab} -> ${cta})`);
    ok(await pg.locator(".last-opened").getAttribute("href") === "/lesson/ap5/" + pages("ap5")[0], "the unfinished AP5 page stays available under Last opened");
    const rc = await pg.locator("#ready-card").textContent();
    const answered = Object.keys(it2).length;
    ok(rc.includes(checked(answered)), "course total includes V-speeds but peeking at later pages contributes no answers");
    ok(!(await pg.locator("#next-step a[href*='/ap4'], #next-step a[href*='/ap5']").count()), "peeking does not displace the next lesson");
    await layout(pg, "Now (returning)"); await pg.screenshot({ path: OUT2 + `now-${name}.png`, fullPage: true });
    await pg.goto(BASE + "/course"); await pg.waitForTimeout(1000); const vr = pg.locator(".lrow", { has: pg.locator("a.row[href='/lesson/vs1/3']") });
    ok(await vr.count() === 1 && await vr.locator(".unit-practice").count() === 1, "V-speeds in Stage 1 with optional practice");
    for (const lid of ["gl1","gl2"]) ok(await pg.locator(`.unit-practice[href='/lesson/${lid}/wrap']`).count() === 1, "earlier units remain available");
    ok(!errs.length, "no page errors " + errs.join("|")); await ctx.close(); } }
await b.close(); console.log("study-loop: " + (fails.length ? "FAIL\n  " + fails.join("\n  ") : "ALL PASS")); process.exit(fails.length ? 1 : 0);
