// The practice test behaves like the real one: back, skip, flag, change an
// answer, survive a reload, and grade only on submit.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
import { QUESTIONS } from "../data/index.js";
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const shots = process.env.SHOTS;

await diagramTest(async ({ p, press, fit, width }) => {
  const el = s => p.locator(s);
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1") || "{}"));
  const draft = async (key = "ktest") => (await state()).exams?.[key];
  const shot = async name => { if (shots) await p.screenshot({ path: `${shots}/${name}-${width}.png`, fullPage: true }); };
  const count = async n => el(".q-count").filter({ hasText: new RegExp(`^${n} / 60$`) }).waitFor();
  const pick = async (id, right) => {
    const { order } = (await draft()).items[id];
    await press(el(".choice").nth(order.findIndex(k => (k === QUESTIONS[id].a) === right)));
  };

  await p.goto(base + "/ktest/");
  await press(el(".kt-sum + .btns button"));
  await count(1);
  const { queue, meta } = await draft();
  assert.equal(queue.length, 60);
  assert.equal(await el(".conf").count(), 0);
  assert.ok(await el(".exam-back").isDisabled());
  assert.equal(await el(".exam-next").innerText(), "Skip");

  // Skip, answer, flag, go back and change an answer.
  await press(el(".exam-next")); await count(2);
  await pick(queue[1], false);
  assert.equal(await el(".exam-next").innerText(), "Next");
  await press(el(".exam-flag"));
  await fit(el(".exam-nav"));
  await shot("question");
  const order = await el(".choice").allInnerTexts();
  await press(el(".exam-next")); await count(3);
  await pick(queue[2], false);
  await press(el(".exam-back")); await count(2);
  assert.deepEqual(await el(".choice").allInnerTexts(), order);
  assert.equal(await el(".exam-flag").getAttribute("aria-pressed"), "true");
  await pick(queue[1], true);
  assert.equal(await el(".choice.sel").count(), 1);
  assert.deepEqual((await state()).items, {}, "nothing is graded before submit");

  // Reload and navigation keep the attempt.
  await p.reload();
  await el(".exam-resume").waitFor();
  assert.match(await el(".exam-resume").innerText(), /2 of 60 answered · 1 flagged · 120 min left/);
  await shot("resume");
  await press(p.getByRole("button", { name: "Resume test" }));
  await count(2);
  assert.deepEqual(await el(".choice").allInnerTexts(), order);
  await navigateSchool(p, "/tools");
  await el("#ktest-tile").waitFor();
  await navigateSchool(p, "/ktest");
  await press(p.getByRole("button", { name: "Resume test" }));
  await count(2);

  // Answer sheet.
  await press(el(".qend"));
  await el(".exam-review").waitFor();
  assert.equal(await el(".exam-cell").count(), 60);
  assert.equal(await el(".exam-cell.is-done").count(), 2);
  assert.equal(await el(".exam-cell.is-flag").count(), 1);
  await fit(el(".exam-review"));
  await shot("sheet");
  await press(p.getByRole("button", { name: "Go to first unanswered" })); await count(1);
  await pick(queue[0], true);
  await press(el(".exam-clear"));
  assert.equal(await el(".choice.sel").count(), 0);
  await press(el(".qend"));
  await press(el(".exam-cell").nth(59)); await count(60);
  assert.equal(await el(".exam-next").innerText(), "Review");
  await press(el(".exam-next"));
  await press(el(".exam-submit"));
  await el(".quiz-results h2").waitFor();
  assert.match(await el(".quiz-results h2").innerText(), /1 of 60 correct/);

  const s = await state();
  assert.equal(s.exams.ktest, undefined);
  assert.deepEqual(Object.keys(s.items).sort(), [queue[1], queue[2]].sort());
  assert.equal(s.items[queue[1]].h[0].c ?? null, null, "a flag is only a bookmark");
  const run = s.sims.at(-1);
  assert.deepEqual(run.missed, [queue[2]]);
  assert.equal(Object.values(run.areas).reduce((n, [, t]) => n + t, 0), 60);
  assert.equal(run.areas[meta[queue[1]]][0], 1);
  assert.match(await el(".quiz-unsure > summary").innerText(), /Correct but flagged/);

  // Breakdown opens on the area with the miss and links to study.
  const first = el(".acs-score").first();
  assert.equal(await first.locator(".code").innerText(), meta[queue[2]]);
  assert.ok(await first.evaluate(d => d.open));
  await fit(el(".acs-scores"));
  await shot("results");
  const task = first.locator('a[href^="/acs/PA."]').first();
  const href = await task.getAttribute("href");
  await press(task);
  await el(".acs-lookup").waitFor();
  assert.ok(p.url().includes(href));

  // Discarding returns to a fresh start.
  await p.goto(base + "/ktest/");
  await press(p.getByRole("button", { name: "Begin the test" }));
  await count(1);
  await p.reload();
  await press(el(".exam-drop")); await press(el(".exam-drop"));
  await p.getByRole("button", { name: "Begin the test" }).waitFor();
  assert.equal(await draft(), undefined);

  // A damaged or outdated draft never blocks the page.
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("ppg.v1")); s.exams = { ktest: { queue: ["gone-1"], items: {} }, s1: 7 }; localStorage.setItem("ppg.v1", JSON.stringify(s)); });
  await p.reload();
  await p.getByRole("button", { name: "Begin the test" }).waitFor();

  // Stage checks and the pre-solo test resume too.
  for (const [url, start, key] of [["/check/s1/written/", "#begin-set", "s1"], ["/presolo/", ".solo-test button", "presolo"]]) {
    await p.goto(base + url);
    await press(el(start));
    await el(".exam-nav").waitFor();
    await press(el(".exam-flag"));
    await p.reload();
    await el(".exam-resume").waitFor();
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    await shot("resume-" + key);
    await press(p.getByRole("button", { name: "Resume test" }));
    await el('.exam-flag[aria-pressed="true"]').waitFor();
    assert.ok(await draft(key));
  }

  // Ordered questions keep a finished sequence.
  const seq = Object.values(QUESTIONS).find(q => q.type === "order");
  await p.evaluate(async id => {
    const { session } = await import("/js/views/quiz.js");
    const host = document.createElement("div"); host.className = "page";
    document.querySelector("main").replaceChildren(host);
    session(host, { queue: [id, "gl1-01"], mode: "exam" });
  }, seq.id);
  for (const step of seq.items.slice(0, -1)) await press(el(".order-pick").filter({ hasText: step }).first());
  await press(el(".exam-next")); await press(el(".exam-back"));
  assert.deepEqual(await el(".order-item > span:nth-child(2)").allTextContents(), seq.items);
  await press(el(".qend")); await press(el(".exam-submit"));
  assert.match(await el(".quiz-results h2").innerText(), /1 of 2 correct/);
  console.log(width, "exam flow passed");
}, { widths: "320,390,1366" });
