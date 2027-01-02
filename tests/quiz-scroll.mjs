// Answer taps stay put. Next reveals the next prompt, and Finish opens the report.
// Usage: node tests/quiz-scroll.mjs [SHOTDIR]   Optional BASE, WEBKIT, CHROME_PATH.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { QUESTIONS } from "../data/index.js";
import { historyFor } from "./study-fixture.mjs";

const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const shot = process.argv[2];
const margin = 12;
const viewports = [[390, 844], [744, 1133], [1440, 900]];
const order = QUESTIONS["fl1-16"];

// Start each real route independently. Guessing shuffled choices on another
// page cannot guarantee that a blind spot exists, or that it is due today.
function histories() {
  const lesson = historyFor({lessons:["gl2"], answers:0, miss:0});
  lesson.settings.newPerSession = 2;
  const reviews = historyFor({lessons:["gl2"], answers:2, miss:2});
  const drill = historyFor({lessons:["fl1"], answers:1, miss:1});
  drill.lessons.fl1.read = [order.sec];
  drill.items = {[order.id]:Object.values(drill.items)[0]};
  drill.blind = {[order.id]:Object.values(drill.blind)[0]};
  return {lesson, reviews, drill};
}

async function prepare(pg) {
  pg.setDefaultTimeout(10000);
  await pg.addInitScript(({lesson, reviews, drill}) => {
    const path = location.pathname.replace(/\/$/, "");
    const state = path === "/drill/fl1.run" ? drill :
      path === "/review/questions" || path === "/blindspots/quiz" ? reviews : lesson;
    localStorage.setItem("sqs.access", "1");
    localStorage.setItem("ppg.v1", JSON.stringify(state));
    // Use reproducible answer positions and stage-check draws.
    let seed = 71;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  }, histories());
}

async function open(pg, path, start) {
  await pg.goto(base + path + "/", {waitUntil:"domcontentloaded"});
  if (start) await start();
  await pg.locator(".quiz .qtext").waitFor();
  await pg.waitForFunction(() => document.fonts.status === "loaded");
}
const wrap = pg => open(pg, "/lesson/gl2/wrap", () =>
  pg.locator(".cp-btns button", {hasText:/^(Practice|Review) /}).click());
const screenshot = (pg, name) => shot && name ? pg.screenshot({path:shot + "/" + name}) : null;
const reach = el => el.evaluate(node => node.scrollIntoView({block:"center", behavior:"instant"}));
const settle = pg => pg.waitForTimeout(150);

function geometry(pg) {
  return pg.evaluate(() => {
    const rect = selector => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const {top, bottom} = el.getBoundingClientRect();
      return {top:Math.round(top), bottom:Math.round(bottom)};
    };
    const nav = document.querySelector(".nav");
    return {
      scroll:Math.round(scrollY),
      nav:nav && getComputedStyle(nav).position === "fixed" ? rect(".nav").top : innerHeight,
      header:rect("header.top")?.bottom || 0,
      bar:rect(".quiz .qhead"), stem:rect(".quiz .qtext"),
      rating:rect(".conf:not([hidden]), .exam-nav"), feedback:rect(".quiz .verdict"),
      action:rect(".quiz .verdict button[data-primary]")
    };
  });
}

async function lessonLayout(pg, step) {
  const layout = await pg.locator(".quiz").evaluate(quiz => {
    const section = quiz.closest("section.sec");
    const headings = [...section.querySelectorAll("h2, span.label")]
      .filter(el => !quiz.contains(el) && el.getBoundingClientRect().height > 0);
    const bar = [...quiz.querySelector(".qhead").children].map(el => ({
      text:el.innerText.trim(), left:el.getBoundingClientRect().left
    }));
    return {headings:headings.map(el => el.innerText), bar,
      topic:quiz.querySelector(".qlab").innerText.trim(),
      progress:document.querySelector(".prog").innerText};
  });
  assert.deepEqual(layout.headings, [], step + " should not repeat its heading");
  const left = layout.bar[0], right = layout.bar.at(-1);
  assert.match(left.text, /^Answered \d+ \/ \d+$/i);
  assert.match(right.text, /End session/i);
  assert.ok(left.left < right.left, step + " session bar");
  assert.doesNotMatch(layout.topic, /·\s*[A-Z]{1,3}\d+\s*$/);
  assert.match(layout.progress, new RegExp(step, "i"));
}

async function select(pg, label) {
  const exam = await pg.locator(".quiz .exam-nav").count() > 0;
  const ratings = pg.locator(exam ? ".quiz .exam-nav" : ".quiz .conf");
  const picks = pg.locator(".quiz .order-pick");
  if (await picks.count()) {
    if (!exam) assert.ok(await ratings.isHidden(), label + " should wait for a complete sequence");
    // The last step is filled automatically. Exercise the adjustment controls, too.
    await picks.evaluateAll(rows => rows.slice(0, -1).forEach(row => row.click()));
    await pg.locator(".order-item .mv button:enabled").first().click();
  } else {
    const choice = pg.locator(".quiz .choice:enabled").first();
    await reach(choice);
    const before = await geometry(pg);
    await choice.click();
    await settle(pg);
    const after = await geometry(pg);
    assert.equal(after.scroll, before.scroll, label + " answer moved the page");
    assert.equal(after.stem.top, before.stem.top, label + " answer moved the question");
    assert.equal(after.rating.top, before.rating.top, label + " answer moved the ratings");
  }
  await ratings.waitFor();
  if (!exam) assert.equal(await ratings.locator(".chip:enabled").count(), 3, label);
  await reach(ratings);
  const before = await geometry(pg);
  assert.ok(before.rating.top >= before.header && before.rating.bottom <= before.nav - margin,
    label + " ratings must clear the header and navigation " + JSON.stringify(before));
  await ratings.locator(exam ? ".exam-next" : ".chip").last().click();
  await settle(pg);
  return before;
}

async function nextVisible(pg, label, previous) {
  const g = await geometry(pg);
  assert.ok(g.bar && g.stem && Math.min(g.bar.top, g.stem.top) >= g.header && g.stem.bottom <= g.nav,
    label + " next question is obscured " + JSON.stringify(g));
  assert.notEqual(await pg.locator(".quiz .qtext").textContent(), previous, label + " repeated a question");
}

async function feedback(pg, label, before, action) {
  const after = await geometry(pg);
  assert.equal(after.scroll, before.scroll, label + " rating moved the page");
  assert.ok(Math.abs(after.feedback.top - before.rating.top) <= 5,
    label + " feedback moved away from the rating row " + JSON.stringify({before, after}));
  const button = pg.locator(".quiz .verdict button[data-primary]");
  assert.equal(await button.textContent(), action, label);
  await reach(button);
  const g = await geometry(pg);
  assert.ok(g.action.top >= g.header && g.action.bottom <= g.nav - margin,
    label + " " + action + " is obscured " + JSON.stringify(g));
  // One lost pixel used to split the word Next across lines.
  const lines = await button.evaluate(btn => {
    const text = document.createRange();
    text.selectNodeContents(btn);
    const width = btn.style.width;
    btn.style.width = (btn.offsetWidth - 1) + "px";
    const count = text.getClientRects().length;
    btn.style.width = width;
    return count;
  });
  assert.equal(lines, 1, label + " " + action + " wrapped");
  return button;
}

// Follow the rendered count. Even a one-question check must reach the report.
// Longer ordered practice and timed checks only need a sample of transitions.
async function exercise(pg, label, {limit = Infinity, exam = false, image} = {}) {
  // In a timed check, the adjacent clock can start with another digit.
  const header = await pg.locator(exam ? ".quiz .q-count" : ".quiz .qhead").textContent();
  const match = header.match(exam ? /^1 \/ (\d+)$/ : /Answered 0 \/ (\d+)/i);
  assert.ok(match && Number(match[1]) > 0, label + " missing question count " + header);
  const total = Number(match[1]);
  for (let n = 1; n <= Math.min(total, limit); n++) {
    const name = label + " Q" + n;
    const previous = await pg.locator(".quiz .qtext").textContent();
    const before = await select(pg, name);
    if (!exam) {
      const button = await feedback(pg, name, before, n === total ? "Finish" : "Next");
      if (n === 1) await screenshot(pg, image);
      await button.click();
      await settle(pg);
    }
    if (n === total) {
      await pg.locator(".quiz-results h2").first().waitFor();
      assert.equal(await pg.locator(".quiz .qtext").count(), 0, name + " did not finish");
    } else {
      assert.equal(await pg.locator(".quiz .verdict").count(), 0, name + " retained feedback");
      await nextVisible(pg, name, previous);
    }
  }
  console.log(label, Math.min(total, limit), "of", total, "checked");
}

async function run(pg, width, height) {
  const size = width + "x" + height;
  await wrap(pg);
  await lessonLayout(pg, "Knowledge Check");
  if (width < 1000) await screenshot(pg, "after-wrap-session-" + size + ".png");
  await exercise(pg, size + " wrap-up", {image:"after-wrap-answered-" + size + ".png"});

  await open(pg, "/lesson/gl2/check2", () => pg.locator(".cp-btns button", {hasText:/^Start/}).click());
  await lessonLayout(pg, "Quick Check");
  await exercise(pg, size + " quick check", {image:"after-quickcheck-answered-" + size + ".png"});

  await open(pg, "/practice/gl2");
  await pg.locator(".quiz .choice").first().waitFor();
  await exercise(pg, size + " multiple-choice practice");

  await open(pg, "/review/questions");
  assert.equal(await pg.locator(".qhead > .label").textContent(), "Review");
  await exercise(pg, size + " review");

  await open(pg, "/blindspots/quiz", () => pg.locator("#bl-start").click());
  assert.ok(await pg.locator(".blind-tag").isVisible(), "Missing due blind spot");
  await exercise(pg, size + " blind spots");

  await open(pg, "/drill/fl1.run");
  assert.equal(await pg.locator(".qtext").textContent(), order.q);
  assert.ok(await pg.locator(".order-list").isVisible(), "Missing run-up ordering question");
  await exercise(pg, size + " ordering", {limit:1, image:"after-ordering-answered-" + size + ".png"});

  await open(pg, "/check/s1/written", () => pg.locator("#begin-set").click());
  await exercise(pg, size + " stage check", {limit:2, exam:true});

  // The long bank lives in a separate disclosure. Sample three transitions
  // here even when the guided wrap-up only offers one or two questions.
  await open(pg, "/lesson/gl2/wrap", async () => {
    await pg.locator(".kc-detail summary").click();
    await pg.locator(".kc-detail button", {hasText:/^All \d+ in order/}).click();
  });
  await lessonLayout(pg, "Knowledge Check");
  await exercise(pg, size + " all in order", {limit:3});
  if (width === 390) {
    await pg.emulateMedia({reducedMotion:"reduce"});
    await wrap(pg);
    await exercise(pg, size + " reduced motion");
  }
}

const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform === "darwin" ?
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--disable-gpu", "--renderer-process-limit=1"]
});
try {
  for (const [width, height] of viewports) {
    const pg = await browser.newPage({viewport:{width, height}, hasTouch:width < 1000, isMobile:width < 1000});
    const errors = [];
    pg.on("pageerror", error => errors.push(error.message));
    await prepare(pg);
    await run(pg, width, height);
    assert.deepEqual(errors, [], width + " page errors");
    await pg.close();
  }
} finally {
  await browser.close();
}
console.log("ALL OK");
