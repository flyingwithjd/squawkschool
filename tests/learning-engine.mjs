// Browser walk through onboarding, a guided check, optional confidence,
// the review hub, settings and the course finale. SHOTS=dir saves screenshots.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;

await diagramTest(async ({ p, press, width }) => {
  const shot = async name => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${name}-${width}.png`, fullPage: true }); };
  const fits = async () => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "overflow at " + p.url());
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1") || "{}"));
  const text = () => p.locator("main").innerText();

  // Onboarding.
  await p.goto(base + "/");
  await p.locator(".eng-onboard").waitFor();
  assert.equal(await p.locator(".eng-facts li").count(), 3);
  await press(p.locator(".eng-where summary"));
  await fits(); await shot("onboarding");
  await press(p.locator('.eng-start[data-start="gl7"]'));
  await p.waitForURL("**/lesson/gl7/**");
  assert.equal((await state()).settings.startAt, "gl7");
  await navigateSchool(p, "/");
  await p.locator("#begin").waitFor();
  assert.match(await p.locator("#begin").getAttribute("href"), /gl7/);
  await navigateSchool(p, "/settings");
  await press(p.getByRole("button", { name: "Just starting" }));
  assert.equal((await state()).settings.startAt, undefined);

  // Guided check keeps the required rating.
  await p.goto(base + "/lesson/gl1/0");
  await press(p.locator(".secnav .pg.next"));
  await p.waitForURL("**/gl1/1/**");
  await press(p.locator(".secnav .pg.next"));
  await p.waitForURL("**/gl1/check1/**");
  await press(p.locator(".cp-btns .btn.pri"));
  await p.locator(".qtext").waitFor();
  assert.equal(await p.locator(".eng-skip").count(), 0);
  await press(p.locator(".choice", { hasText: "Empennage" }).first());
  await press(p.locator(".conf .chip", { hasText: "Certain" }));
  assert.match(await p.locator(".review-note").innerText(), /Learning/);
  await press(p.locator(".verdict [data-primary]"));
  for (let i = 0; i < 2; i++) {
    await press(p.locator(".choice").first());
    await press(p.locator(".conf .chip").first());
    await press(p.locator(".verdict [data-primary]"));
  }
  await p.locator(".quiz-results").waitFor();

  // Extra practice: confidence is optional.
  await p.goto(base + "/practice/gl1");
  await p.locator(".qtext").waitFor();
  assert.doesNotMatch(await text(), /\bGL1\b/);
  await press(p.locator(".choice").first());
  await fits(); await shot("optional-confidence");
  await press(p.locator(".eng-skip"));
  await p.locator(".verdict").waitFor();

  // Seed a few weeks of study.
  await p.evaluate(async () => {
    const load = k => import("/js/core/" + k + ".js?v=" + document.querySelector("meta[name=build]").content);
    const { S, save } = await load("store"), { review, DAY } = await load("srs"), { CONCEPTS } = await load("mastery"), { pagesOf } = await load("flow");
    const now = Date.now();
    CONCEPTS.slice(0, 60).forEach((c, i) => {
      S().lessons[c.unit] = { read: pagesOf(c.unit).map(x => x.id), visited: now - DAY };
      for (const q of c.qs) delete S().items[q];
      if (i >= 50) return;
      const rounds = 1 + (i % 3);
      for (let r = 0; r < rounds; r++) review(c.qs[r], { ok: !(i % 9 === 0 && r === rounds - 1), conf: "sure", now: now - (36 - r * 14 - (i % 5)) * DAY });
    });
    S().sims.push({ t: now - DAY, n: 60, ok: 49, answered: 60, score: 49 / 60, title: "Mixed course review", stage: "s4", missed: [] });
    save(true);
  });

  await p.goto(base + "/");
  await p.locator("#ready-card").waitFor();
  assert.match(await p.locator("#ready-card").innerText(), /topics mastered/);
  await p.locator(".eng-backup").waitFor();
  await fits(); await shot("home");
  const [file] = await Promise.all([p.waitForEvent("download"), press(p.locator(".eng-backup .btn").first())]);
  assert.match(file.suggestedFilename(), /progress/);
  assert.ok((await state()).backup.at);

  // Review hub and a review.
  await press(p.locator('[data-nav="review"]'));
  await p.locator("#review-progress").waitFor();
  await p.locator("#review-misses").waitFor();
  await press(p.locator(".eng-area summary").first());
  await fits(); await shot("review");
  await press(p.locator(".recall-lead .btn.pri"));
  await p.locator(".qtext").waitFor();
  assert.equal(await p.locator(".eng-skip").count(), 0);
  await press(p.locator(".choice").first());
  await press(p.locator(".conf .chip", { hasText: "Certain" }));
  await p.locator(".review-note").waitFor();
  await shot("review-answer");

  await p.goto(base + "/practice/core-gaps");
  await p.locator(".qtext").waitFor();
  assert.equal(await p.locator(".eng-skip").count(), 0);
  await p.goto(base + "/blindspots");
  await p.locator("#bl-read").waitFor();
  assert.equal(await p.locator('#nav [data-nav="map"]').count(), 0);
  await p.goto(base + "/session");
  await p.locator(".session-hero .btn").waitFor();
  assert.match(await text(), /leaves time for new lessons/);
  await fits(); await shot("session");
  // Skip ahead to a new lesson, then finish the rest behind the scenes.
  await press(p.locator("#session-skip"));
  await p.waitForURL("**/lesson/**");
  assert.equal((await state()).studySession.review.length, 0);
  const finishStops = () => p.evaluate(async () => {
    const load = k => import("/js/core/" + k + ".js?v=" + document.querySelector("meta[name=build]").content);
    const { S, save } = await load("store"), { plan, pagesOf, cpMark, finish } = await load("flow");
    for (const { lid, key } of S().studySession.stops) {
      const ls = (S().lessons[lid] ||= { visited: 0, read: [] });
      for (const id of plan(lid, pagesOf(lid)).find(s => s.key === key).pages) if (!ls.read.includes(id)) ls.read.push(id);
      if (key === "wrap") finish(lid); else cpMark(lid, key, { skip: 1 });
    }
    save(true);
  });
  await finishStops();
  await navigateSchool(p, "/session");
  await p.locator("#session-next").waitFor();
  await fits(); await shot("session-done");
  await press(p.locator("#session-more"));
  await p.locator(".qtext").waitFor();
  await p.evaluate(async () => {
    const load = k => import("/js/core/" + k + ".js?v=" + document.querySelector("meta[name=build]").content);
    const { S } = await load("store"), { review } = await load("srs");
    for (const [id, n] of S().studySession.review) if ((S().items[id]?.n || 0) === n) review(id, { ok: true, conf: "sure" });
  });
  await navigateSchool(p, "/session");
  await press(p.locator("#session-next"));
  await p.waitForURL("**/lesson/**");
  await navigateSchool(p, "/session");
  assert.match(await p.locator(".session-hero .btn").getAttribute("href"), /^\/lesson\//);
  await p.goto(base + "/review");
  await press(p.locator("#review-all"));
  await p.locator('main[data-page="map"] .eng-areas').waitFor();
  assert.equal(await p.locator("#nav a.on").getAttribute("data-nav"), "review");
  await fits();

  // A concept missed twice sends the student back to the lesson.
  const kept = await state();
  const wrong = await p.evaluate(async () => {
    const load = k => import("/" + k + ".js?v=" + document.querySelector("meta[name=build]").content);
    const { S, save } = await load("js/core/store"), { review, DAY } = await load("js/core/srs"), { concept } = await load("js/core/mastery");
    const { QUESTIONS, secKey } = await load("data/index"), { reviewSet } = await load("js/core/progress");
    S().items = {}; S().blind = {};
    const c = concept("carb-ice");
    for (const q of c.qs) { const [u, s] = secKey(QUESTIONS[q]).split("/"); const ls = (S().lessons[u] ||= { visited: 0, read: [] }); if (!ls.read.includes(s)) ls.read.push(s); }
    review(c.qs[0], { ok: false, conf: "unsure", now: Date.now() - 9 * DAY });
    review(c.qs[0], { ok: false, conf: "unsure", now: Date.now() - 6 * DAY });
    save(true);
    const q = QUESTIONS[reviewSet()[0]];
    return q.c.find((_, i) => i !== q.a);
  });
  await p.goto(base + "/review/questions");
  await press(p.locator(".choice", { hasText: wrong }).first());
  await press(p.locator(".conf .chip").last());
  assert.match(await p.locator(".review-note").innerText(), /more than once/);
  await press(p.getByRole("button", { name: "Reread the lesson" }));
  await p.locator(".compare-reading[open] .prose p").first().waitFor();
  await p.keyboard.press("Escape");
  await p.locator(".verdict [data-primary]").waitFor();
  await p.evaluate(async s => (await import("/js/core/store.js?v=" + document.querySelector("meta[name=build]").content)).importJSON(JSON.stringify(s)), kept);

  // Course page.
  await p.goto(base + "/course");
  await p.locator(".eng-guide").waitFor();
  assert.doesNotMatch(await text(), /\b(GL|FW|FL)\d\b/);
  assert.match(await text(), /Checked/);
  await fits(); await shot("course");
  await press(p.locator(".eng-skills a").first());
  await p.locator("#skill-steps h3").waitFor();

  // Lesson extras and wrap-up.
  await p.goto(base + "/lesson/gl5/calc");
  await p.locator(".eng-extra").waitFor();
  await fits();
  await p.goto(base + "/lesson/gl6/wrap");
  await p.locator('.eng-extra[href="/check/s1/written"]').waitFor();

  // Settings toggle.
  await p.goto(base + "/settings");
  await press(p.getByRole("button", { name: "Always ask" }));
  await fits(); await shot("settings");
  await navigateSchool(p, "/practice/gl3");
  await p.locator(".qtext").waitFor();
  assert.equal(await p.locator(".eng-skip").count(), 0);

  // Finale.
  await p.goto(base + "/lesson/gl19/wrap");
  await p.locator(".eng-finale").waitFor();
  assert.match(await p.locator(".eng-results").innerText(), /82%/);
  await fits(); await shot("finale");
  await press(p.locator("#final-exam"));
  await p.locator("#begin-set").waitFor();
  console.log(width, "learning engine walkthrough passed");
}, { widths: "390,1366" });
