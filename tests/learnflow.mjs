// Follow a new learner through one multi-stop lesson, a partial summary,
// a due review, search and a short lesson. Run with a local server on :8765.
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const BASE = new URL(process.env.BASE || "http://127.0.0.1:8765").origin; const SHOTS = process.env.SHOTS || "";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"), args: ["--disable-gpu", "--renderer-process-limit=1"] });
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); else console.log("  ok", m); };
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const pg = await ctx.newPage();
await pg.addInitScript(() => { try { localStorage.setItem("sqs.access", "1"); } catch (e) {} }); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
const shot = async (n) => { if (!SHOTS) return; await pg.waitForTimeout(900); await pg.screenshot({ path: `${SHOTS}/${n}.png` }); };
const V = async () => pg.evaluate(() => document.querySelector('meta[name="build"]').content);
const D = async (fn, arg) => pg.evaluate(async ([v, src, arg]) => { const d = await import(`/data/index.js?v=${v}`); const pi = (await import(`/data/pageindex.js?v=${v}`)).default; return new Function("d", "pi", "arg", src)(d, pi, arg); }, [await V(), fn, arg]);
const P = async (lid) => pg.evaluate(async ([v, lid]) => { const F = await import(`/js/core/flow.js?v=${v}`); const st = F.plan(lid, F.pagesOf(lid), false); return { checks: st.filter((s) => s.kind === "cp").map((s) => s.size), wrap: st.find((s) => s.kind === "wrap").size }; }, [await V(), lid]);
const st = async () => (await pg.waitForTimeout(300), pg.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1") || "{}")));
const cur = async () => pg.evaluate(async (v) => { const d = await import(`/data/index.js?v=${v}`); const el = document.querySelector(".qtext"); if (!el) return null; const txt = el.innerText.trim();
  const strip = (s) => { const e = document.createElement("div"); e.innerHTML = String(s).replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1"); return e.innerText.trim(); };
  const q = Object.values(d.QUESTIONS).find((x) => strip(x.q) === txt); return q ? { id: q.id, page: d.secKey(q), type: q.type || "mc", right: q.c ? strip(q.c[q.a]) : null } : { id: "?" + txt.slice(0, 40) }; }, await V());
// answer what is on screen; wrong = pick a wrong choice; conf 0 guess, 1 fairly sure, 2 certain
async function answer({ wrong = false, conf = 2 } = {}) { const c = await cur();
  if (c.type !== "order") { const ch = pg.locator(".choice:not([disabled])"); const n = await ch.count(); let k = 0; for (let i = 0; i < n; i++) { const t = (await ch.nth(i).locator("span").last().innerText()).trim(); if ((t === c.right) !== wrong) { k = i; break; } } await ch.nth(k).click(); }
  else await pg.locator(".order-pick").evaluateAll(buttons=>buttons.slice(0,-1).forEach(b=>b.click()));
  const chips = pg.locator(".conf .chip"); c.conf = await chips.count(); await chips.nth(conf).click(); await pg.waitForTimeout(80); return c; }
async function runSession(o = {}) { const asked = []; for (let i = 0; i < 30 && (await pg.locator(".qtext").count()); i++) { asked.push(await answer(typeof o === "function" ? o(i) : o));
  const nx = pg.locator(".verdict button", { hasText: /^(Next|Finish)$/ }); if (await nx.count()) { await nx.first().click(); await pg.waitForTimeout(100); } else break; } return asked; }
const next = async () => { await pg.locator(".secnav .pg.next").click(); await pg.waitForTimeout(250); };
const L = "gl3"; const pages = await (async () => { await pg.goto(BASE + "/"); await pg.waitForTimeout(800); return D("return pi.lessons[arg].map(x => x[0])", L); })();
pg.setDefaultTimeout(8000);
// ---------- new user: one clear Begin ----------
ok(await pg.locator("#begin").count() === 1 && (await pg.locator("#begin").innerText()).trim() === "Begin", "a brand-new user sees one Begin button");
await shot("learnB-now-new");
// ---------- quick check 1 sits after page 3 and asks only pages 1-3 ----------
await pg.goto(BASE + `/lesson/${L}/0`); await pg.locator(".prog-row").first().waitFor({state:"attached"}); await pg.waitForTimeout(500);
const dashes = await pg.evaluate(() => [...document.querySelectorAll(".prog-row")].map((b) => (b.classList.contains("chk") ? "C" : "p")).join(""));
ok(/^p{3}Cp{4}Cp{3}Cp{3}C$/.test(dashes), `stops at each concept boundary with wrap-up last (${dashes})`);
for (let i = 0; i < 3; i++) await next();
ok(/\/lesson\/gl3\/check1\/$/.test(pg.url()), "after page 3 comes Quick check 1: " + pg.url());
ok(await pg.locator(".skip-now", { hasText: "Keep reading" }).count() === 1, "the quick check offers Keep reading");
await pg.locator(".cp-btns .btn.pri").click(); await pg.waitForSelector(".qtext");
let asked = await runSession((i) => ({ wrong: i === 0, conf: 2 }));
const want = new Set(pages.slice(0, 3).map((s) => `${L}/${s}`));
const P3 = await P(L); ok(asked.length === P3.checks[0] && asked.length >= 3 && asked.length <= 6, `quick check asks its share of the pass (${asked.length} of plan ${P3.checks.join("+")}|${P3.wrap})`); ok(asked.every((c) => want.has(c.page)), `all from pages 1-3: ${[...new Set(asked.map((c) => c.page))]}`);
ok(asked.every((c) => c.conf === 3), "every answer had the confidence step");
let s = await st(); const miss = asked[0].id;
ok(s.blind && s.blind[miss] && !s.blind[miss].done && s.blind[miss].conf === "sure", "a wrong answer marked Certain is a blind spot at once, mid-lesson");
ok(s.lessons[L].cp && s.lessons[L].cp.check1 && s.lessons[L].cp.check1.done, "quick check 1 recorded as done");
const cont = pg.locator(".next-btns button", { hasText: /^Continue · / }); ok(await cont.count() === 1, "quick check ends with one Continue button");
await cont.click(); await pg.waitForTimeout(400); ok(/\/lesson\/gl3\/3\/$/.test(pg.url()), "Continue opens page 4: " + pg.url());
// ---------- skip ----------
for (let i = 0; i < 4; i++) await next(); ok(/check2\/$/.test(pg.url()), "after page 7 comes Quick Check 2"); await shot("learnB-checkpoint");
await pg.locator(".cp-btns .btn.pri").click(); await pg.waitForSelector(".qtext"); await answer({ conf: 1 }); await shot("learnB-checkpoint-q"); await pg.goto(BASE + `/lesson/${L}/check2`); await pg.reload(); await pg.waitForTimeout(900);
await pg.locator(".skip-now").click(); await pg.waitForTimeout(400); s = await st();
ok(/\/lesson\/gl3\/7\/$/.test(pg.url()) && s.lessons[L].cp.check2.skip, "Keep reading moves on to page 8 and remembers the skip");
// ---------- per-page readiness ----------
await pg.locator(".prog-trig").click(); await pg.waitForTimeout(200);
const rows = await pg.evaluate(() => [...document.querySelectorAll(".prog-row:not(.chk)")].map((r) => r.querySelector(".st").textContent.trim()));
ok(rows.length === pages.length && rows[0].endsWith("Read") && rows.some((r) => r === ""), `page list separates read and unread pages (${rows.length} rows: ${JSON.stringify(rows)})`);
ok(await pg.locator(".prog-row").first().locator(".prog-tag", { hasText: /^Blind spot$/ }).count() === 1, "page 1 carries a plain Blind spot badge"); await pg.keyboard.press("Escape");
// ---------- wrap-up ----------
// let the Certain miss's 12 hours pass; the wrap-up still collects unchecked core topics
// (the edit is written after the app's own save, and further writes from this page are blocked so the reload keeps it)
const patch = async (fn, arg) => { await pg.waitForTimeout(300); await pg.evaluate(([src, arg]) => { const s = JSON.parse(localStorage.getItem("ppg.v1")); new Function("s", "arg", src)(s, arg); localStorage.setItem("ppg.v1", JSON.stringify(s)); Storage.prototype.setItem = function () {}; }, [fn, arg]); };
const age = "for (const it of Object.values(s.items)) { it.due -= arg; it.last -= arg; for (const e of it.h || []) e.t -= arg; } for (const b of Object.values(s.blind)) { b.t -= arg; b.last -= arg; }";
await patch(age, 13 * 36e5);
await pg.goto(BASE + `/lesson/${L}/wrap`); await pg.reload(); await pg.locator(".cp-btns").waitFor(); await pg.waitForTimeout(500);
ok(await pg.locator("h2", { hasText: "Knowledge Check" }).count() === 1, "the last step is the Wrap-up");
await pg.locator(".cp-btns button").filter({hasText:/^(Practice|Review) /}).click();
await pg.waitForSelector(".qtext");
const first = await cur(); ok(first.id !== miss && !s.items[first.id], `the wrap-up starts with an unchecked topic (${first.id})`);
const reached = new Set((await st()).lessons[L].read.map((x) => `${L}/${x}`));
asked = await runSession({ conf: 1 }); ok(asked.length >= P3.wrap && asked.length <= 12, `wrap-up asks skipped and remaining topics (${asked.length} of ${P3.wrap})`); ok(asked.every((c) => reached.has(c.page)), "wrap-up asks only pages opened");
await shot("learnB-wrapup"); s = await st();
ok(!s.lessons[L].fin && /Readiness · \d+% · \d+ of \d+ core topics checked/.test(await pg.locator(".kc-end").textContent()), "partial wrap-up shows knowledge and leaves the lesson in progress");
await pg.getByRole("button", { name: "Continue reading" }).click();
await pg.waitForURL("**/lesson/gl3/7/"); ok(/gl3\/7\/$/.test(pg.url()), "partial wrap-up resumes at the first unread page");
for (let i = 7; i < pages.length; i++) {
  await pg.goto(BASE + "/lesson/" + L + "/" + i); await next();
}
await pg.goto(BASE + "/lesson/" + L + "/wrap");
await pg.locator(".kc-detail summary").click();
ok(/readiness/i.test(await pg.locator(".kc-detail").innerText()), "optional full practice details show readiness");
await shot("learnB-finished");
await pg.locator(".cp-btns a").click();
await pg.waitForTimeout(500);
ok(!!(await st()).lessons[L].fin, "moving on after reading all pages records completion without forcing practice");
// ---------- Review blind spots lesson ----------
await pg.goto(BASE + "/"); await pg.waitForTimeout(900);
const order = await pg.evaluate(() => [...document.querySelectorAll("#next-step, #blind-card, #due-card")].map((e) => e.id).join(","));
ok(/^next-step,blind-card/.test(order), "Now: next step first, then Review blind spots (" + order + ")"); await shot("learnB-now-progress");
await pg.locator("#blind-card").click(); await pg.waitForTimeout(700); ok(/\/blindspots\/$/.test(pg.url()), "blind spot card opens the lesson");
const bl = await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("ppg.v1")); return Object.keys(s.blind).filter((k) => !s.blind[k].done); });
const blPages = await D("return arg.map(id => d.secKey(d.QUESTIONS[id]))", bl);
const listed = await pg.locator(".blind-lesson .prow").count(); ok(listed === new Set(blPages).size, `overview lists the ${listed} page(s) behind ${bl.length} blind spot(s)`);
await shot("learnB-blindlesson");
await pg.locator("#bl-read").click(); await pg.waitForTimeout(900);
const t1 = await D("const [l,s]=arg.split('/'); return pi.lessons[l].find(x=>x[0]===s)[2]", [...new Set(blPages)].sort()[0]);
ok(await pg.locator(".blind-lesson .sec h2").count() === 1, "the first blind-spot page is shown in full (" + (await pg.locator(".blind-lesson .sec h2").innerText()) + ")");
await shot("learnB-blindlesson-page");
await pg.goto(BASE + "/blindspots/quiz"); await pg.waitForTimeout(700);
// make every blind spot ready, then the quiz asks one question per missed concept
await patch(age, 13 * 36e5);
await pg.reload(); await pg.waitForTimeout(900);
const concept = async (ids) => pg.evaluate(async ([v, ids]) => { const m = await import(`/js/core/mastery.js?v=${v}`); return ids.map((id) => m.conceptOf(id)?.id || id); }, [await V(), ids]);
const missed = new Set(await concept(bl)); await pg.locator("#bl-start").click(); await pg.waitForSelector(".qtext");
asked = await runSession({ conf: 2 }); const reviewed = await concept(asked.map((c) => c.id)); ok(asked.length && reviewed.every((c) => missed.has(c)) && asked.length === missed.size, `blind spot quiz asks only the ${bl.length} blind spot(s) (${asked.length})`);
// ---------- Course search and filters ----------
await pg.goto(BASE + "/course"); await pg.waitForTimeout(800);
const target = await D("return pi.lessons.gl3[6]"); await pg.fill("#cq", target[2]); await pg.waitForTimeout(300);
const hit = pg.locator("#clist a.row", { hasText: target[2] }).first(); ok(await hit.count() === 1 && (await hit.getAttribute("href")) === `/lesson/gl3/${target[0]}`, `search finds the page "${target[2]}"`);
await shot("learnB-course-search");
await hit.click(); await pg.waitForTimeout(900); ok((await pg.locator(".sec h2").first().innerText()).trim() === target[2], "the search hit opens that page");
await pg.goto(BASE + "/course"); await pg.waitForTimeout(600); await pg.fill("#cq", "wind shear"); await pg.waitForTimeout(300);
ok(await pg.locator("#clist button[data-term]", { hasText: "Wind shear" }).count() >= 1, "search finds a glossary term");
await pg.fill("#cq", ""); await pg.waitForTimeout(200);
const listIds = async () => pg.evaluate(() => [...document.querySelectorAll("#clist a.row")].map((a) => a.getAttribute("href").split("/")[2]));
const tabs = pg.locator(".course-jump button");
ok(await tabs.count() === 4 && await pg.locator("#clist .course-stage").count() === 1, "browse one of four stages at a time");
await tabs.nth(1).click();
ok(await pg.locator("#stage-2").isVisible() && await tabs.nth(1).getAttribute("aria-pressed") === "true", "switching stage shows its missions");
const expected = await D("return d.ORDER.filter(k => d.LESSONS[k].stage === 2)");
ok(JSON.stringify((await listIds()).sort()) === JSON.stringify(expected.sort()), "the stage includes exactly its lessons");
const weather = await pg.locator("#cf-subj option", {hasText:/Weather/}).first().getAttribute("value");
await pg.selectOption("#cf-subj",weather);
ok(!(await tabs.first().isVisible()) && (await listIds()).length > 0 && await pg.locator("#clist .list-head").count() >= 1, "subject search covers the course and groups results by stage");
await pg.locator("#clear-filter").click();
ok(await pg.locator("#stage-2").isVisible() && await pg.locator("#cf-subj").inputValue() === "", "clearing returns to the chosen stage");

const tot = p => p.checks.reduce((a, b) => a + b, 0) + p.wrap;
const P2 = await P("gl2"); ok([P3, P2].every((p) => [...p.checks, p.wrap].every((n) => n > 0 && n <= 12)), "larger units use short guided stops");
for (const u of ["ap1", "ap4", "wx1", "mn1"]) {
  const pu = await P(u);
  ok(tot(pu) > 0 && tot(pu) <= 10 && pu.checks.every(n => n <= 5), `${u} fits a short lesson`);
}
const PA = await P("ap1");
await pg.goto(BASE + "/lesson/ap1/0"); await pg.waitForTimeout(800);
for (let i=0;i<3;i++) await next();
ok(/ap1\/wrap\/$/.test(pg.url()) && !PA.checks.length, "three short pages lead straight to one check");
await pg.locator(".cp-btns button").filter({hasText:/^(Practice|Review) /}).click();
await pg.waitForSelector(".qtext"); const askedW = await runSession({ conf: 2 });
const reachedA = new Set((await st()).lessons.ap1.read.map(x => `ap1/${x}`));
ok(askedW.length === PA.wrap && askedW.every(c => reachedA.has(c.page)), "AP1's single question is from an opened page");
// ---------- direct page links ----------
await pg.goto(BASE + "/lesson/gl3/3"); await pg.waitForTimeout(900); ok(/gl3\/3\/$/.test(pg.url()) && (await pg.locator(".sec .label").first().innerText()).length > 0 && !(await pg.locator(".cp-intro").count()), "/lesson/gl3/3 opens page 4");
await pg.goto(BASE + `/lesson/gl3/${pages.length}`); await pg.locator(".cp-btns").waitFor(); ok(await pg.locator("h2", { hasText: /Knowledge Check|What stuck with you/ }).count() === 1, "old Check yourself link (one past the pages) opens the wrap-up");
await pg.goto(BASE + "/lesson/gl3/lift"); await pg.waitForTimeout(900); ok(/gl3\/2\/$/.test(pg.url()) || (await pg.locator(".prog-row.on").count()) === 1, "a page-id link still opens its page");
ok(!errs.length, "no page errors " + errs.join(" | "));
await b.close();
if (fails.length) { console.log("FAIL\n  " + fails.join("\n  ")); process.exit(1); } console.log("learnflow: all good");
