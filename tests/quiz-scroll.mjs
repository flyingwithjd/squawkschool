// Answer taps and confidence ratings keep the page still. A learner can scroll to the controls,
// read the explanation and choose Next to bring the new question into view.
// Checks wrap-up, quick check, practice,
// review, blind spots and an ordering question, at iPhone 390x844, iPad 744x1133 and desktop 1440x900.
// Usage: node tests/quiz-scroll.mjs [SHOTDIR]     (BASE=https://squawkschool.com/ for the live site)
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const BASE = new URL(process.env.BASE || "http://127.0.0.1:8765").origin; const shot = process.argv[2];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"), args: ["--disable-gpu", "--renderer-process-limit=1"] });
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); else console.log("  ok", m); };
const MARGIN = 12;   // required clear space between the button and the bottom nav
const VPS = [[390, 844], [744, 1133], [1440, 900]];
const geo = (pg) => pg.evaluate(() => { const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
  const nav = document.querySelector(".nav"), hd = document.querySelector("header.top");
  const navFixed = nav && getComputedStyle(nav).position === "fixed";
  const nb = [...document.querySelectorAll(".verdict button")].find((x) => /^(Next|Finish)$/.test(x.textContent.trim()));
  return { sy: Math.round(scrollY), vh: innerHeight, navTop: navFixed ? Math.round(nav.getBoundingClientRect().top) : innerHeight, headBottom: hd ? Math.round(hd.getBoundingClientRect().bottom) : 0,
    conf: R(document.querySelector(".conf:not([hidden])")), nb: R(nb), nbText: nb ? nb.textContent.trim() : null, verdict: R(document.querySelector(".verdict")),
    qhead: R(document.querySelector(".quiz .qhead")), qtext: R(document.querySelector(".qtext")), maxSy: Math.round(document.documentElement.scrollHeight - innerHeight) }; });
const settle = pg => pg.waitForTimeout(150);
const reach = el => el.evaluate(node => node.scrollIntoView({block:"center", behavior:"instant"}));
async function selectChoice(pg, label) {
  const choice = pg.locator(".choice:not([disabled])").first();
  await reach(choice);
  const before = await geo(pg);
  await choice.click(); await settle(pg);
  const after = await geo(pg);
  ok(before.sy === after.sy && before.qtext.top === after.qtext.top && before.conf.top === after.conf.top,
    label + ": picking an answer keeps the stem and rating row still");
  ok(await pg.locator(".conf .chip:enabled").count() === 3, label + ": all ratings available after a choice");
}
async function rate(pg, label) {
  await reach(pg.locator(".conf"));
  const before = await geo(pg);
  ok(before.conf.bottom <= before.navTop - MARGIN && before.conf.top >= before.headBottom, label + ": ratings clear the header and nav");
  await pg.locator(".conf .chip").last().click(); await settle(pg);
  const after = await geo(pg);
  ok(after.sy === before.sy && Math.abs(after.verdict.top - before.conf.top) <= 5,
    label + ": rating stays put and reveals the start of the feedback");
  await reach(pg.locator(".verdict [data-primary]"));
  return geo(pg);
}
// Layout while a session runs inside a lesson: no repeated "Knowledge Check"/"Quick Check" heading or eyebrow, the session bar
// shows "Answered x / N" on the left and "End session" on the right, and the topic eyebrow has no trailing "· GL2".
const layout = (pg) => pg.evaluate(() => { const sec = document.querySelector("section.sec") || document.querySelector("main");
  const vis = (e) => e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== "none";
  const stepHeads = [...sec.querySelectorAll("h2, span.label")].filter((e) => !e.closest(".quiz") && vis(e)).map((e) => e.innerText.trim());
  const qh = document.querySelector(".quiz .qhead"); const kids = qh ? [...qh.children].map((e) => ({ cls: e.className, t: e.innerText.replace(/\s+/g, " ").trim(), x: Math.round(e.getBoundingClientRect().left) })) : [];
  const qlab = document.querySelector(".qlab");
  const prog = document.querySelector(".prog"); return { stepHeads, kids, qlab: qlab ? qlab.innerText.replace(/\s+/g, " ").trim() : null, prog: prog ? prog.innerText.replace(/\s+/g, " ").trim() : null }; });
async function checkLessonLayout(pg, label, step) {
  const L = await layout(pg);
  ok(L.stepHeads.length === 0, `${label}: no repeated step eyebrow/heading above the session (${JSON.stringify(L.stepHeads)})`);
  const left = L.kids[0], right = L.kids[L.kids.length - 1];
  ok(L.kids.length >= 2 && /^Answered \d+ \/ \d+$/i.test(left.t) && /End session/i.test(right.t) && left.x < right.x, `${label}: session bar is "Answered x / N" on the left, "End session" on the right (${L.kids.map((k) => k.t).join(" | ")})`);
  ok(L.qlab != null && !/·\s*[A-Z]{1,3}\d+\s*$/.test(L.qlab), `${label}: topic eyebrow has no trailing lesson code ("${L.qlab}")`);
  ok(L.prog && new RegExp(step, "i").test(L.prog), `${label}: the top lesson progress header still names the step ("${L.prog}")`);
}
async function openPage(w, h, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1000, isMobile: w < 1000, deviceScaleFactor: 1, ...opts });
  const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.setItem("sqs.access", "1"); } catch (e) {} });
  return { ctx, pg, errs };
}
// Mark every lesson page read (only opened pages are asked), as if the lesson had been read through.
async function readLesson(pg, lesson = "gl2") { await pg.goto(BASE + "/lesson/" + lesson + "/0"); await pg.waitForTimeout(900);
  for (let i=0; i<60 && !pg.url().endsWith("/wrap/"); i++) {
    const step = pg.locator(".secnav .pg.next, .cp-btns .skip-now");
    await step.first().click();
    await pg.waitForTimeout(150);
  }
  if (!pg.url().endsWith("/wrap/")) throw new Error("Lesson did not reach its wrap up");
}
const clickText = (pg, sel, re) => pg.evaluate(([sel, src]) => { const re = new RegExp(src); const x = [...document.querySelectorAll(sel)].find((e) => re.test(e.textContent.trim())); if (x) x.click(); return !!x; }, [sel, re.source]);
async function startWrap(pg) { await pg.goto(BASE + "/lesson/gl2/wrap"); await pg.waitForTimeout(900);
  if (!(await clickText(pg, ".cp-btns button", /^All /))) await clickText(pg, ".cp-btns button", /^(Practice|Review) /); await pg.waitForSelector(".qtext", { timeout: 8000 }); await pg.waitForTimeout(500); }
async function answerOne(pg, label, { shotName } = {}) {
  await selectChoice(pg, label);
  const g = await rate(pg, label);
  ok(g.nb && g.nb.bottom <= g.navTop - MARGIN && g.nb.top >= g.headBottom, `${label}: "${g.nbText}" fully visible above the bottom nav after answering (button ${g.nb && g.nb.top}-${g.nb && g.nb.bottom}, nav top ${g.navTop}, scrollY ${g.sy})`);
  // A fractional loss of width used to split "Next" between the x and t.
  const oneLine = await pg.locator(".verdict button[data-primary]").evaluate(btn => {
    const text = document.createRange();
    text.selectNodeContents(btn);
    const width = btn.style.width;
    btn.style.width = (btn.offsetWidth - 1) + "px";
    const lines = text.getClientRects().length;
    btn.style.width = width;
    return lines === 1;
  });
  ok(oneLine, `${label}: "${g.nbText}" stays on one line with a pixel less space`);
  if (shotName && shot) await pg.screenshot({ path: `${shot}/${shotName}` });
  return g;
}
async function tapNext(pg, label) {
  await pg.evaluate(() => { const x = [...document.querySelectorAll(".verdict button")].find((e) => /^(Next|Finish)$/.test(e.textContent.trim())); x.click(); }); await settle(pg);
  const g = await geo(pg);
  const topEl = g.qhead && g.qtext ? Math.min(g.qhead.top, g.qtext.top) : (g.qtext || g.qhead || {}).top;
  if (!g.qtext) { console.log(`  (${label}: that was Finish, the session summary is shown instead of a next question)`); return g; }
  ok(topEl != null && topEl >= g.headBottom && g.qtext.bottom <= g.navTop, `${label}: next question's top is in view after Next (qhead top ${g.qhead && g.qhead.top}, stem ${g.qtext && g.qtext.top}-${g.qtext && g.qtext.bottom}, top bar bottom ${g.headBottom}, nav top ${g.navTop})`);
  return g;
}
for (const [w, h] of VPS) {
  const tag = `${w}x${h}`; console.log(`\n== ${tag}`);
  const { ctx, pg, errs } = await openPage(w, h);
  await readLesson(pg);
  // wrap-up (All questions path), 3 questions in a row
  await startWrap(pg);
  await checkLessonLayout(pg, `${tag} wrap-up`, "Knowledge Check");
  if (shot && w < 1000) await pg.screenshot({ path: `${shot}/after-wrap-session-${tag}.png` });
  for (let k = 0; k < 3; k++) { await answerOne(pg, `${tag} wrap-up Q${k + 1}`, { shotName: k === 0 ? `after-wrap-answered-${tag}.png` : null }); await tapNext(pg, `${tag} wrap-up Q${k + 1}`); }
  // quick check
  await pg.goto(BASE + "/lesson/gl2/check2"); await pg.waitForTimeout(900);
  const started = await clickText(pg, ".cp-btns button", /^Start/); await pg.waitForTimeout(600);
  if (started && (await pg.locator(".qtext").count())) { await checkLessonLayout(pg, `${tag} quick check`, "Quick Check"); for (let k = 0; k < 2; k++) { await answerOne(pg, `${tag} quick check Q${k + 1}`, { shotName: k === 0 ? `after-quickcheck-answered-${tag}.png` : null }); if (await pg.locator(".verdict").count()) await tapNext(pg, `${tag} quick check Q${k + 1}`); } }
  else ok(false, "Quick Check 2 did not start");
  // practice and review
  for (const [name, route] of [["practice", "/practice/gl2"], ["review", "/review"]]) {
    if (name === "review") { await pg.goto(BASE + "/robots.txt"); await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("ppg.v1")); for (const id in s.items) s.items[id].due = Date.now() - 1000; localStorage.setItem("ppg.v1", JSON.stringify(s)); }); }
    await pg.goto(BASE + route); await pg.waitForTimeout(900);
    if (!(await pg.locator(".qtext").count())) await clickText(pg, "main button", /^(Start|Practice|Review)/);
    await pg.waitForTimeout(500);
    if (await pg.locator(".choice").count()) { await answerOne(pg, `${tag} ${name}`); if (await pg.locator(".verdict").count()) await tapNext(pg, `${tag} ${name}`); } else console.log(`  (${name}: no question shown)`);
  }
  ok(errs.length === 0, `${tag}: no page errors ${errs.join(" | ")}`);
  await ctx.close();
}
// blind spots quiz
for (const [w, h] of [[390, 844], [744, 1133]]) {
  const tag = `${w}x${h}`; const { ctx, pg } = await openPage(w, h);
  await readLesson(pg); await startWrap(pg);
  for (let k = 0; k < 2; k++) { await pg.locator(".choice:not([disabled])").first().click(); await pg.waitForTimeout(300); await pg.locator(".conf .chip").last().click(); await pg.waitForTimeout(300); await pg.evaluate(() => { const x = [...document.querySelectorAll(".verdict button")].find((e) => /^(Next|Finish)$/.test(e.textContent.trim())); x && x.click(); }); await pg.waitForTimeout(300); }
  await pg.goto(BASE + "/robots.txt"); await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("ppg.v1")); for (const id in s.items) s.items[id].due = Date.now() - 1000; localStorage.setItem("ppg.v1", JSON.stringify(s)); });
  await pg.goto(BASE + "/blindspots/quiz"); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { const s = document.querySelector("#bl-skip"); if (s) s.click(); }); await pg.waitForTimeout(600);
  await pg.evaluate(() => { const s = document.querySelector("#bl-start"); if (s) s.click(); }); await pg.waitForTimeout(800);
  if (await pg.locator(".choice").count()) { await answerOne(pg, `${tag} blind spots`); if (await pg.locator(".verdict").count()) await tapNext(pg, `${tag} blind spots`); } else console.log(`  (${tag} blind spots: no question shown)`);
  await ctx.close();
}
// exam mode (stage check written): no feedback, the confidence tap moves straight on to the next question
for (const [w, h] of [[390, 844], [744, 1133]]) {
  const tag = `${w}x${h} stage check`; const { ctx, pg } = await openPage(w, h);
  await pg.goto(BASE + "/check/s1/written"); await pg.waitForTimeout(1200);
  await clickText(pg, "main button", /^Begin/); await pg.waitForSelector(".qtext", { timeout: 8000 }); await pg.waitForTimeout(500);
  for (let k = 0; k < 2; k++) {
    // A sequence needs a full answer before the confidence choices appear.
    if (await pg.locator(".order-list").count()) {
      await pg.locator(".order-pick").evaluateAll(buttons=>buttons.slice(0,-1).forEach(b=>b.click()));
      await pg.locator(".order-item .mv button").nth(1).click();
      await pg.locator(".conf").evaluate(el => el.scrollIntoView({ block: "center" }));
    } else {
      await selectChoice(pg, tag);
    }
    await reach(pg.locator(".conf"));
    await settle(pg);
    let g = await geo(pg);
    ok(g.conf && g.conf.bottom <= g.navTop - MARGIN && g.conf.top >= g.headBottom, `${tag} Q${k + 1}: "How sure are you?" chips fully visible above the bottom nav (chips ${g.conf && g.conf.top}-${g.conf && g.conf.bottom}, nav top ${g.navTop})`);
    const before = await pg.locator(".qtext").innerText();
    await pg.locator(".conf .chip").last().click(); await settle(pg);
    g = await geo(pg); const after = await pg.locator(".qtext").innerText().catch(() => "");
    ok(after !== before && g.qhead && g.qhead.top >= g.headBottom && g.qtext && g.qtext.bottom <= g.navTop, `${tag} Q${k + 1}: moved to the next question with its top in view (qhead top ${g.qhead && g.qhead.top}, stem bottom ${g.qtext && g.qtext.bottom})`);
  }
  await ctx.close();
}
// ordering question (FL1 runup order): the confidence chips appear after the sequence; after answering, Next must be visible
for (const [w, h] of [[390, 844], [744, 1133]]) {
  const tag = `${w}x${h} ordering`; const { ctx, pg } = await openPage(w, h);
  await readLesson(pg, "fl1");
  await pg.goto(BASE + "/drill/fl1.run"); await pg.waitForTimeout(1200);   // the runup topic holds the ordering question fl1-16
  let found = false;
  for (let k = 0; k < 40; k++) {
    if (await pg.locator(".order-list").count()) { found = true; break; }
    if (!(await pg.locator(".choice:not([disabled])").count())) break;
    await pg.locator(".choice:not([disabled])").first().click(); await pg.waitForTimeout(250);
    await pg.locator(".conf .chip").last().click(); await pg.waitForTimeout(250);
    const moved = await pg.evaluate(() => { const x = [...document.querySelectorAll(".verdict button")].find((e) => /^(Next|Finish)$/.test(e.textContent.trim())); if (x && x.textContent.trim() === "Next") { x.click(); return true; } return false; });
    await pg.waitForTimeout(400); if (!moved) break;
  }
  if (!found) { console.log(`  (${tag}: no ordering question reached)`); await ctx.close(); continue; }
  await pg.locator(".order-pick").evaluateAll(buttons=>buttons.slice(0,-1).forEach(b=>b.click()));
  const g = await rate(pg, tag);
  ok(g.nb && g.nb.bottom <= g.navTop - MARGIN && g.nb.top >= g.headBottom, `${tag}: "${g.nbText}" fully visible above the bottom nav after answering (button ${g.nb && g.nb.top}-${g.nb && g.nb.bottom}, nav top ${g.navTop})`);
  if (shot) await pg.screenshot({ path: `${shot}/after-ordering-answered-${w}x${h}.png` });
  await ctx.close();
}
// reduced motion: instant scroll, same result
for (const [w, h] of [[390, 844]]) {
  const tag = `${w}x${h} reduced-motion`; const { ctx, pg } = await openPage(w, h, { reducedMotion: "reduce" });
  await readLesson(pg); await startWrap(pg); await answerOne(pg, tag); await tapNext(pg, tag);
  await ctx.close();
}
await b.close();
console.log(fails.length ? `\nFAIL (${fails.length}):\n- ` + fails.join("\n- ") : "\nALL OK");
process.exit(fails.length ? 1 : 0);
