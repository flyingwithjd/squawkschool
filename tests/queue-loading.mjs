// Keep the study summaries light, and check the actual question on every queue.
import assert from "node:assert/strict";
import { LESSONS, QUESTIONS, TOPICS, secKey } from "../data/index.js";
import { SKILLS } from "../data/skills.js";
import { historyFor } from "./study-fixture.mjs";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
// Outside the core concepts, so no sibling on this page shares its due date.
const due = QUESTIONS["gl1-23"];
const skill = SKILLS.find(s => s.id === "systems");
const guide = "/guide/" + skill.id;
const practice = guide + "/practice";

// One eligible miss. Other questions on this page are still waiting, while
// two older answers are overdue on pages the learner hasn't read.
function progress() {
  const state = historyFor({answers:2, miss:1});
  const [miss, later] = Object.values(state.items);
  state.lessons.gl1.read = ["axes"];
  state.blind = {[due.id]:Object.values(state.blind)[0]};
  state.items = {[due.id]:miss};
  for (const q of Object.values(QUESTIONS)) {
    if (secKey(q) === "gl1/axes" && q.id !== due.id) state.items[q.id] = later;
  }
  for (const id of ["gl1-01", "gl3-04"]) { const t = miss.last - 10*864e5; state.items[id] = {...later, last:t, due:miss.due - 1000, h:[{...later.h[0], t}]}; }
  return state;
}

await diagramTest(async ({p, press}) => {
  await p.addInitScript(state => {
    if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1", JSON.stringify(state));
  }, progress());
  const requests = new Set();
  let documents = 0;
  p.on("request", r => {
    requests.add(new URL(r.url()).pathname);
    if (r.isNavigationRequest()) documents++;
  });
  const cold = async path => {
    requests.clear();
    await p.goto(base + path + "/");
  };
  const heavy = url => /^\/data\/(?:index\.js|(?:lessons|modules|questions|text|feedback|application)\/)/.test(url)
    || /^\/js\/views\/(?:queues|practice|quiz|quiz-engine|lesson|blindlesson)\.js$/.test(url);
  // The small loader may be present while reading. The engine and question
  // payloads are only needed once the student chooses to answer.
  const quizFiles = () => [...requests].filter(url =>
    /^\/data\/(?:index\.js$|(?:lessons|modules)\/|questions\/(?!index\.js$))/.test(url) ||
    /^\/js\/views\/quiz(?:-engine)?\.js$/.test(url)
  ).sort();
  const summary = async (path, selector) => {
    await cold(path);
    await p.locator(selector).first().waitFor();
    assert.deepEqual([...requests].filter(heavy), [], path + " fetched practice or lesson code");
  };
  const question = async (path, title) => {
    const quiz = p.locator('main[data-page="' + path.split("/")[1] + '"] .quiz');
    await quiz.locator(".choice").first().waitFor();
    assert.equal(new URL(p.url()).pathname, path + "/");
    assert.equal(await quiz.locator(".qhead > .label").textContent(), title, path);
    assert.equal(await quiz.locator(".qright .label").textContent(), "Answered 0 / 1", path);
    assert.equal(await quiz.locator(".qtext").textContent(), due.q, path);
    assert.ok(await quiz.locator(".blind-tag").isVisible(), path);
    assert.deepEqual(quizFiles(), ["/data/questions/gl1.js", "/js/views/quiz-engine.js"], path);
  };
  const click = selector => press(p.locator(selector));
  await summary("/map", '#blind-open a[href="/blindspots"]');
  await p.locator('.heat a[href="/lesson/gl1/axes"]').waitFor();
  await click('#blind-open a[href="/blindspots"]');
  for (const button of ["#bl-skip", "#bl-start"]) {
    if (button === "#bl-start") await cold("/blindspots/quiz");
    await p.locator(button).waitFor();
    assert.deepEqual(quizFiles(), [], "Blind spot preview fetched questions before Start");
    await click(button);
    await question("/blindspots/quiz", "Blind spots");
    assert.ok(!requests.has("/js/views/queues.js"));
  }

  await summary("/guide", '#sg-rec a[href="/lesson/gl1/axes"]');
  assert.equal(await p.locator("#study-skill").inputValue(), "");
  await summary("/session", '.session-hero a[href="/session/review"]');
  await click(".session-hero .btn");
  await question("/session/review", "Today’s review");
  await cold("/session/review");
  await question("/session/review", "Today’s review");

  // Review opens on its hub and loads questions only on request.
  await summary("/review", '.recall-lead[data-kind="lesson"]');
  await click(".recall-lead .btn.pri");
  await question("/review/questions", "Review");
  assert.ok(requests.has("/js/views/queues.js"));
  assert.ok(!requests.has("/js/views/blindlesson.js"));
  const warm = documents;
  for (const [path, title] of [
    ["/today", "Quick practice"],
    ["/review/questions", "Review"],
    ["/practice/gl1", LESSONS.gl1.title],
    ["/drill/gl1.axes", "Drill · " + TOPICS[due.t].title]
  ]) {
    await navigateSchool(p, path);
    await question(path, title);
  }
  await navigateSchool(p, "/drill/gl3.lift");
  await p.locator('main a[href="/lesson/gl3/lift"]').waitFor();
  assert.equal(await p.locator(".qtext").count(), 0);
  await navigateSchool(p, "/guide/navigation/practice");
  await p.locator('.quiz a[href="/guide/navigation"]').waitFor();
  assert.equal(await p.locator(".qtext").count(), 0);
  assert.equal(documents, warm);

  // A direct link and the button on a freshly loaded guide must agree.
  await cold(practice);
  await question(practice, skill.title);
  await summary(guide, '#skill-steps a[href="' + practice + '"]');
  assert.equal(await p.locator("#study-skill").inputValue(), skill.id);
  assert.equal(await p.locator("#skill-steps .btn").textContent(), "Try 1 question");
  const before = documents;
  await click("#skill-steps .btn");
  await question(practice, skill.title);
  await press(p.locator(".choice").filter({hasText:due.c[due.a]}));
  await click(".conf .chip:last-child");
  await click(".verdict [data-primary]");
  await click('.quiz-results a[href="' + guide + '"]');
  await p.locator("#skill-steps .dim").waitFor();
  assert.equal(await p.locator("#skill-steps .btn").count(), 0);
  assert.equal(documents, before);
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1")));
  assert.deepEqual(Object.keys(saved.items).filter(id => saved.items[id].n > 1), [due.id]);
  assert.equal(saved.items[due.id].ok, 1);
  assert.deepEqual(saved.lessons.gl1.read, ["axes"]);
  await summary("/review", '.recall-lead[data-kind="later"]');
  await navigateSchool(p, "/practice/mod-flows");
  await p.locator(".quiz h3").waitFor();
  assert.equal(await p.locator(".qtext").count(), 0);
}, {widths:"390,1366"});
