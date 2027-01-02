// Lesson progress header (thin bar + "12 / 28 | page title" + a list of every page): replaces the old dash/dot strip and the
// "Pages and readiness" row. Usage: node tests/lesson-progress.mjs   (BASE=http://127.0.0.1:8765; phone, iPad, desktop)
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const BASE = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const D = await import("../data/index.js"); const PI = (await import("../data/pageindex.js")).default;
const gl2 = PI.lessons.gl2.map((x) => x[0]); const N = gl2.length;
const { PATH } = await import("../data/path.js"); const ends = PATH.gl2.blocks.slice(0, -1).map((x) => x[0]);
const bq = Object.values(D.QUESTIONS).find((q) => D.secKey(q) === `gl2/${gl2[0]}`);
const seed = { v: 1, created: Date.now(), notes: {}, sims: [], settings: { newPerSession: 12 }, items: { [bq.id]: { n: 1, h: [{ t: Date.now() - 1e8, ok: false, c: "sure" }], due: Date.now() - 1 } }, blind: { [bq.id]: { t: Date.now() - 1e8, last: Date.now() - 1e8, conf: "sure", n: 1, k: 0, kd: 0, done: null } },
  lessons: { gl2: { visited: Date.now(), at: "11", read: gl2.slice(0, 11), cp: { check1: { end: ends[0], done: 1, ok: 3, n: 3, t: 1 }, check2: { end: ends[1], done: 1, ok: 2, n: 4, t: 1 }, check3: { end: ends[2], skip: 1, t: 1 } } } } };
const fails = []; const ok = (c, m) => { if (!c) { fails.push(m); console.log("  FAIL", m); } else console.log("  ok", m); };
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"), args: ["--disable-gpu", "--renderer-process-limit=1"] });
const sizes = [[390, 844, true], [744, 1133, true], [1440, 900, false]];
for (const [w, h, touch] of sizes) {
  console.log(`# ${w}x${h}`);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch && w < 600 }); const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  await pg.addInitScript((s) => { try { localStorage.setItem("sqs.access", "1"); if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1", JSON.stringify(s)); } catch (e) {} }, seed);
  const go = async (r) => { await pg.goto(BASE + r); await pg.waitForTimeout(1100); await pg.locator(".prog-lab").first().waitFor({ state: "attached", timeout: 8000 }).catch(() => {}); };
  const info = () => pg.evaluate(() => { const q = (s) => document.querySelector(s); const r = (e) => { const x = e.getBoundingClientRect(); return { x: Math.round(x.x * 10) / 10, y: Math.round(x.y * 10) / 10, w: Math.round(x.width * 10) / 10, h: Math.round(x.height * 10) / 10, r: x.right }; };
    const t = q(".prog-trig"); return { lab: q(".prog-lab").textContent, ttl: q(".prog-ttl").textContent, exp: t.getAttribute("aria-expanded"), menuHidden: q(".prog-menu").hidden, trig: r(t), labR: r(q(".prog-lab")), chev: r(q(".prog-chev")), prog: r(q(".prog")), h2y: q(".sec h2") ? r(q(".sec h2")).y : 0, bar: q(".prog-bar > i").style.width, url: location.pathname.replace(/\/$/, "") }; });
  // ---- GL2 page 12, closed
  await go("/lesson/gl2/11"); let c = await info();
  ok(!(await pg.locator(".steps, details.pagelist").count()), "the old dash strip and the Pages and readiness row are gone");
  ok(await pg.locator(".prog").count() === 1 && await pg.locator(".prog-trig").count() === 1, "exactly one progress header, one menu button");
  ok(c.lab === "12 / 28" && /\S/.test(c.ttl), `row reads "${c.lab} | ${c.ttl}"`);
  ok(c.exp === "false" && c.menuHidden, "menu starts closed (aria-expanded=false)");
  ok(Math.abs(parseFloat(c.bar) - (11 / 28) * 100) < 0.2, `bar is ${c.bar} (11 of 28 finished)`);
  ok(await pg.locator(".prog-bar[role=progressbar][aria-valuenow='39']").count() === 1, "bar exposes progressbar semantics");
  // ---- open
  await pg.locator(".prog-trig").click(); await pg.waitForTimeout(600); const o = await info();
  ok(o.exp === "true" && !o.menuHidden, "button opens the menu (aria-expanded=true)");
  const inl = await pg.evaluate(() => { const m = document.querySelector(".prog-menu"), cs = getComputedStyle(m); const body = m.closest(".prog").nextElementSibling; return { pos: cs.position, mh: m.getBoundingClientRect().height, vh: innerHeight, mTop: m.getBoundingClientRect().top, trigB: document.querySelector(".prog-trig").getBoundingClientRect().bottom, bodyTop: body.getBoundingClientRect().top, mBot: m.getBoundingClientRect().bottom }; });
  ok(o.h2y === c.h2y && o.prog.h === c.prog.h, "opening Contents leaves the lesson and trigger in place");
  ok(inl.pos === "absolute" && inl.mTop >= inl.trigB && inl.mTop <= inl.trigB + 10, "panel floats directly below the progress control");
  ok(inl.mh <= inl.vh * 0.6 + 1, "panel fits the viewport");
  const visible = await pg.evaluate(() => {
    const row = document.querySelector(".prog-row[aria-current]");
    const r = row.getBoundingClientRect(), list = row.closest("ul").getBoundingClientRect();
    return r.top >= list.top && r.bottom <= list.bottom && row.contains(document.elementFromPoint(r.left + 10, r.top + 8));
  });
  ok(visible, "current page is visible and clickable above the lesson");
  // chevron: a drawn SVG, clearly sized, in a 32-36px circle, flips 180deg when open
  const cv = async () => pg.evaluate(() => { const c = document.querySelector(".prog-chev"), sv = c.querySelector("svg"); const R = c.getBoundingClientRect(), S = sv ? sv.getBoundingClientRect() : null; const m = sv && getComputedStyle(sv).transform; return { w: R.width, h: R.height, svg: !!sv, sw: S ? S.width : 0, path: sv ? sv.querySelectorAll("path").length : 0, glyph: [...c.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()), m }; });
  const cvO = await cv(); await pg.keyboard.press("Escape"); await pg.waitForTimeout(500); const cvC = await cv();
  ok(cvC.svg && !cvC.glyph && cvC.path >= 1, "chevron is a drawn SVG stroke, not a text glyph");
  ok(cvC.w >= 32 && cvC.w <= 36 && Math.abs(cvC.w - cvC.h) < 1 && cvC.sw >= 14 && cvC.sw <= 18, `chevron circle ${Math.round(cvC.w)}px, SVG ${Math.round(cvC.sw)}px`);
  ok((cvC.m === "none" || cvC.m === "matrix(1, 0, 0, 1, 0, 0)") && /matrix\(-1, 0(\.\d+)?, -?0(\.\d+)?, -1/.test(cvO.m), `chevron points down when closed and rotates 180deg (up) when open`);
  await pg.locator(".prog-trig").click(); await pg.waitForTimeout(300);
  ok(JSON.stringify(o.trig) === JSON.stringify(c.trig) && JSON.stringify(o.chev) === JSON.stringify(c.chev) && JSON.stringify(o.labR) === JSON.stringify(c.labR), "controls do not jump when the menu opens");
  const rows = await pg.evaluate(() => [...document.querySelectorAll(".prog-list > li > .prog-row")].map((r) => ({ cls: r.className, ic: r.querySelector(".ic").textContent, t: r.querySelector(".t").textContent, st: r.querySelector(".st").textContent.trim(), cur: r.getAttribute("aria-current") })));
  const nChecks = ends.length;   // the last group ends at the wrap-up
  ok(rows.length === N + nChecks + 1, `lists ${N} pages + ${nChecks} quick checks + wrap-up (${rows.length})`);
  ok(await pg.locator("ul.prog-list").count() === 1 && await pg.locator("ul.prog-list > li").count() === rows.length, "list semantics: ul > li > button");
  ok(rows.filter((r) => r.cur === "step").length === 1 && rows.find((r) => r.cur === "step").t === PI.lessons.gl2[11][2] && /\bon\b/.test(rows.find((r) => r.cur).cls), "current page is highlighted and aria-current");
  ok(rows.filter((r) => !/chk/.test(r.cls) && r.ic === "✓").length === 11, "the 11 pages read before this one carry a check; the current page is highlighted instead");
  const chk = rows.filter((r) => /chk/.test(r.cls)); ok(chk[0].st === "3 of 3 right" && chk[1].st === "2 of 4 right" && chk[2].st === "Skipped", `quick checks show score/status: ${chk.slice(0, 4).map((r) => r.st).join(" | ")}`);
  ok(/Knowledge Check/.test(chk[chk.length - 1].t) && /^\d+ to check$/.test(chk[chk.length - 1].st), "wrap-up row present with its status");
  ok(rows[0].st.endsWith("Read") && rows[0].st.includes("BLIND SPOT") === false && await pg.locator(".prog-row .prog-tag", { hasText: /Blind spot/i }).count() === 1, "the read status and the Blind spot tag appear together");
  const foot = await pg.locator(".prog-foot").innerText();
  ok(/readiness \d+%/i.test(foot) && await pg.locator("#lready").count() === 1, "readiness stays in the footer");
  const choose = async key => pg.locator(`.prog-head [data-view="${key}"]`).click();
  const visibleRows = () => pg.locator(".prog-row:visible").allTextContents();
  await choose("unread");
  ok((await visibleRows()).length === N - 11 && !(await pg.locator(".prog-row.chk:visible,.prog-row.done:visible").count()), "Unread includes the current page until the learner finishes it");
  await choose("checks");
  ok((await visibleRows()).length === nChecks + 1 && !(await pg.locator(".prog-row:not(.chk):visible").count()), "Checks lists quick checks and the Knowledge Check");
  await choose("reading");
  ok(!(await visibleRows()).length && /PHAK/.test(await pg.locator(".prog-reading").innerText()), "Reading replaces the list with FAA references");
  await choose("all");
  ok((await visibleRows()).length === rows.length && !(await pg.locator(".prog-reading").isVisible()), "All restores the outline");
  const geo = await pg.evaluate(() => { const m = document.querySelector(".prog-menu").getBoundingClientRect(), p = document.querySelector(".prog").getBoundingClientRect(); const nav = document.getElementById("nav").getBoundingClientRect();
    return { l: m.left, r: m.right, b: m.bottom, pr: p.right, pl: p.left, w: m.width, navTop: innerWidth <= 760 ? nav.top : 1e9, vw: innerWidth, sw: document.documentElement.scrollWidth }; });
  ok(geo.l >= 0 && geo.r <= geo.vw && geo.sw <= geo.vw, "menu inside the window, no horizontal overflow");
  ok(geo.b <= geo.navTop + 1, `menu stays above the phone tab bar (${Math.round(geo.b)} <= ${Math.round(geo.navTop)})`);
  if (w >= 601) ok(Math.abs(geo.l - geo.pl) < 1 && geo.w <= 520.5, `menu is aligned to its left-hand button and ${Math.round(geo.w)}px wide`); else ok(Math.abs(geo.w - (geo.pr - geo.pl)) < 1, "on a phone the menu spans the content width");
  const small = await pg.evaluate(() => { let min = 99, t = ""; document.querySelectorAll(".prog *").forEach((e) => { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; const r = e.getBoundingClientRect(); if (!r.width) return; const f = parseFloat(getComputedStyle(e).fontSize); if (f < min) { min = f; t = e.textContent.trim().slice(0, 20); } }); return { min, t }; });
  ok(small.min >= 11, `smallest text in the header and menu is ${small.min}px ("${small.t}")`);
  // overlap: no row's title runs into its status
  const over = await pg.evaluate(() => [...document.querySelectorAll(".prog-row")].filter((r) => { const t = r.querySelector(".t").getBoundingClientRect(), s = r.querySelector(".st").getBoundingClientRect(); return t.right > s.left + 0.5 && t.width && s.width; }).length); ok(over === 0, "no row title overlaps its status");
  // ---- keyboard
  await pg.locator(".prog-trig").focus(); await pg.keyboard.press("ArrowDown"); ok(await pg.evaluate(() => !!document.activeElement.closest(".prog-row") && !document.querySelector(".prog-menu").hidden), "ArrowDown on the button (list already open) moves focus into the list");
  await pg.evaluate(() => document.querySelector(".prog-row[aria-current]").focus({ preventScroll: true }));
  await pg.keyboard.press("ArrowDown"); const f1 = await pg.evaluate(() => document.activeElement.closest(".prog-row") && document.activeElement.dataset.i); const curI = await pg.evaluate(() => +document.querySelector(".prog-row[aria-current]").dataset.i); ok(+f1 === curI + 1, "ArrowDown moves focus to the next row (" + f1 + " after " + curI + ")");
  await pg.keyboard.press("Escape"); await pg.waitForTimeout(150); let k = await info(); ok(k.menuHidden && k.exp === "false" && await pg.evaluate(() => document.activeElement.classList.contains("prog-trig")), "Escape closes and returns focus to the button");
  await pg.keyboard.press("Enter"); await pg.waitForTimeout(150); ok((await info()).exp === "true", "Enter on the button opens it"); await pg.keyboard.press("Escape");
  // A pointer event on the trigger itself must never close and reopen the list.
  await pg.locator(".prog-trig").click(); await pg.waitForTimeout(200);
  await pg.mouse.click(8, Math.round(h * 0.75)); await pg.waitForTimeout(200);
  let t1 = await info(); ok(t1.menuHidden && t1.exp === "false", "clicking outside closes the list");
  await pg.locator(".prog-trig").click(); await pg.waitForTimeout(200); ok(!(await info()).menuHidden, "pressing it again reopens the list");
  if (touch) { await pg.locator(".prog-trig").tap(); await pg.waitForTimeout(300); t1 = await info(); ok(t1.menuHidden && t1.exp === "false", "a touch tap on the same button closes the list");
    await pg.locator(".prog-trig").tap(); await pg.waitForTimeout(300); ok(!(await info()).menuHidden, "a touch tap reopens it"); }
  await pg.locator(".prog-trig").focus(); await pg.keyboard.press("Enter"); await pg.waitForTimeout(200); t1 = await info(); ok(t1.menuHidden && t1.exp === "false", "Enter on the focused button closes the list");
  await pg.keyboard.press("Space"); await pg.waitForTimeout(200); ok(!(await info()).menuHidden, "Space reopens it");
  await pg.keyboard.press("Enter"); await pg.waitForTimeout(200); ok((await info()).menuHidden, "Enter closes it again");
  // ---- selection navigates with the existing route and closes
  const fuelTitle=PI.lessons.gl2.find(([key])=>key==="fuellim")[2];
  await pg.locator(".prog-trig").click(); await pg.waitForTimeout(150); await pg.locator(".prog-row", { hasText: fuelTitle }).click(); await pg.waitForTimeout(700); k = await info();
  ok(k.url === "/lesson/gl2/12" && k.menuHidden && k.lab === "13 / 28" && k.ttl === fuelTitle && await pg.locator(".prog-row.on .t").textContent() === fuelTitle, `picking a page opens ${k.url}, closes the menu, row reads ${k.lab} | ${k.ttl}`);
  ok(await pg.evaluate(() => scrollY) === 0, "a new page opens at the top");
  await pg.locator(".prog-trig").click(); await pg.locator(".prog-row", { hasText: /Quick Check 2/ }).click(); await pg.waitForTimeout(700); k = await info(); ok(/check2$/.test(k.url) && k.ttl === "Quick Check 2", `picking a quick check opens ${k.url} (${k.lab} | ${k.ttl})`);
  // The button can expand to cover the check title. Keep its leading
  // controls aligned, including the count under the small READ caption.
  const steps = [];
  for (const step of ["0", "11", "27", "check1", "wrap"]) {
    await go("/lesson/gl2/" + step);
    steps.push(await info());
  }
  function placement({prog, trig, labR, chev}) {
    return [trig, labR, chev].map(rect =>
      [rect.x, Math.round((rect.y - prog.y) * 10), rect.h, rect === trig ? null : rect.w]);
  }
  ok(new Set(steps.map(step => JSON.stringify(placement(step)))).size === 1,
    "button, label and chevron keep the same size and place on a page, a quick check and the wrap-up");
  const wrap = steps.at(-1);
  const read = await pg.locator(".prog-sum").textContent();
  ok(wrap.lab === read.replace(/ of /, " / ").replace(/ read$/, "") && wrap.ttl === "Knowledge Check", "knowledge check shows actual page coverage");
  // ---- one other lesson (more pages, a briefing-card lesson) and the route stays the same
  for (const r of ["/lesson/gl3/4", "/lesson/fl1/0", "/lesson/gl11/priv"]) { await go(r); const i = await info(); ok(/^\d+ \/ \d+$/.test(i.lab) && i.ttl.length > 2 && await pg.locator(".prog").count() === 1, `${r}: ${i.lab} | ${i.ttl}`); }
  await go("/lesson/fl1/brief"); { const i = await info(); ok(i.ttl === "Briefing card", `flight lesson briefing step reads "${i.lab} | ${i.ttl}"`); }
  // ---- touch / page scroll still works with the menu closed and open
  await go("/lesson/gl2/11"); await pg.evaluate(() => scrollBy(0, 300)); await pg.waitForTimeout(150); ok(await pg.evaluate(() => scrollY) > 200, "page scrolls");
  await pg.evaluate(() => scrollTo(0, 0)); await pg.locator(".prog-trig").click(); await pg.waitForTimeout(150); await pg.evaluate(() => scrollBy(0, 200)); await pg.waitForTimeout(150); ok(await pg.evaluate(() => scrollY) > 100, "page still scrolls with the menu open"); await pg.keyboard.press("Escape");
  // The overview already lists all topics. The shared header appears on a reread.
  await go("/blindspots");
  ok(await pg.locator(".prog-trig").isHidden() && await pg.locator(".prow").count() === 1,
    "overview provides a single list of pages to revisit");
  await pg.locator(".prow").click();
  await pg.locator(".bl-where").waitFor();
  const revisit = await info();
  ok(revisit.lab === "1 / 1" && revisit.ttl === "Pages to revisit" && revisit.url === "/blindspots/gl2/"+gl2[0],
    "reread shows the progress header and links to the original page");
  await pg.locator(".prog-trig").click();
  await pg.locator(".prog-row").first().click();
  await pg.locator("#bl-read").waitFor();
  ok(await pg.evaluate(() => location.pathname) === "/blindspots/", "progress menu returns to the overview");
  // ---- progress state semantics unchanged
  const st = await pg.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1"))); ok(st.v === 1 && Array.isArray(st.lessons.gl2.read) && st.lessons.gl2.read.length >= 11 && st.lessons.gl2.cp.check1.ok === 3, "ppg.v1 untouched: pages read and quick-check results intact");
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : "")); await ctx.close();
}
await b.close(); console.log(fails.length ? `\n${fails.length} FAILED` : "\nall passed"); process.exit(fails.length ? 1 : 0);
