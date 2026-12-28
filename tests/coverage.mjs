// Compare the actual checklist with every lesson's Contents menu. Keep the
// exam and question text out of the browser until a student asks for a quiz.
import assert from "node:assert/strict";
import { LESSONS, ORDER, QUESTIONS, secKey } from "../data/catalog.js";
import PI from "../data/pageindex.js";
import { REVISIT } from "../data/path.js";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
import { historyFor } from "./study-fixture.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const href = id => "/lesson/" + id;
const progress = historyFor({lessons:ORDER, answers:1, miss:0});
const answer = Object.values(progress.items)[0];
// GL18 has 15 native questions and 14 shared questions. Answer only its
// native set. Give the other lessons mixed scores to catch swapped rows.
progress.items = {};
Object.values(QUESTIONS).forEach((q,i) => {
  if (q.lesson === "gl18" || (i % 3 === 0 && !REVISIT.gl18.includes(q.id))) progress.items[q.id] = answer;
});
progress.cov = {oldGoal:true, "gl1/c172":true};
const pages = ORDER.flatMap(id => PI.lessons[id].map(([key]) => href(id) + "/" + key));

await diagramTest(async ({p, press}) => {
  const requested = new Set();
  p.on("request", r => requested.add(new URL(r.url()).pathname));
  await p.addInitScript(state => {
    if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1", JSON.stringify(state));
  }, progress);
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1")));
  const total = p.locator("#skill-count");
  const first = p.locator(".covl").first();
  const tick = first.getByRole("checkbox").first();
  const rows = () => p.locator(".covl").evaluateAll(list => list.map(row => ({
    code:row.querySelector(".code").textContent,
    links:Array.from(row.querySelectorAll(":scope > p a"), a => a.getAttribute("href")),
    score:row.querySelector(":scope > p").textContent.match(/readiness \d+%/i)?.[0]
  })));
  await p.goto(base + "/coverage/");
  await total.waitFor();
  assert.equal(await total.textContent(), "1 of " + pages.length + " skills checked");
  const checklist = await rows();
  assert.equal(checklist.length, ORDER.length);
  for (const [i,id] of ORDER.entries()) {
    assert.equal(checklist[i].code, LESSONS[id].code);
    assert.deepEqual(checklist[i].links, [href(id), "/practice/" + id]);
  }
  assert.equal(checklist[ORDER.indexOf("gl18")].score, "readiness 52%");
  assert.deepEqual(await p.locator(".covi a").evaluateAll(links => links.map(a => a.getAttribute("href"))), pages);
  assert.equal(await p.locator('.covi [role="checkbox"]').count(), pages.length);

  await press(first.locator("summary"));
  await press(tick);
  assert.equal(await tick.getAttribute("aria-checked"), "true");
  assert.equal(await first.locator("summary .pct").textContent(), "2/" + PI.lessons.gl1.length);
  assert.equal(await total.textContent(), "2 of " + pages.length + " skills checked");
  await p.reload();
  await total.waitFor();
  assert.deepEqual((await saved()).cov, {...progress.cov, "gl1/parts":true});
  assert.deepEqual(await rows(), checklist);
  if (!await first.evaluate(el => el.open)) await press(first.locator("summary"));
  assert.equal(await tick.getAttribute("aria-checked"), "true");
  await press(tick);
  assert.equal(await tick.getAttribute("aria-checked"), "false");
  await p.waitForFunction(() => !JSON.parse(localStorage.getItem("ppg.v1")).cov["gl1/parts"]);
  const restored = await saved();
  assert.deepEqual(restored.cov, progress.cov);
  assert.deepEqual(restored.items, progress.items);
  assert.deepEqual(restored.lessons, progress.lessons);

  assert.ok(requested.has("/js/views/coverage.js") && requested.has("/data/coverage.json"));
  assert.deepEqual([...requested].filter(path =>
    /^\/data\/(?:index\.js$|(?:lessons|modules|questions|text|feedback|application)\/)/.test(path) ||
    /^\/js\/(?:views\/(?:checks|ktest|quiz|quiz-engine|practice|queues)|core\/check-draw)\.js$/.test(path)
  ), [], "Opening or using the checklist fetched exam or quiz content");

  for (const [i,id] of ORDER.entries()) {
    // A new document every ten lessons keeps WebKit within its history write
    // limit while testing both a direct lesson link and in-app navigation.
    const path = href(id) + "/wrap";
    if (i % 10 === 0) await p.goto(base + path + "/");
    else await navigateSchool(p, path);
    const metric = p.locator(`.reader[data-title$=" · ${LESSONS[id].code}"] #lready`);
    assert.equal(checklist[i].score, (await metric.textContent()).trim(), id);
  }

  // A near-perfect score should stay below 100% until every item is known.
  const allButOne = Object.values(QUESTIONS)
    .filter(q => q.lesson === "gl2" || secKey(q).startsWith("gl2/")).slice(1);
  await p.evaluate(({items, answer}) => {
    const state = JSON.parse(localStorage.getItem("ppg.v1"));
    state.items = Object.fromEntries(items.map(id => [id, answer]));
    localStorage.setItem("ppg.v1", JSON.stringify(state));
  }, {items:allButOne.map(q => q.id), answer});
  await p.goto(base + "/coverage/");
  await total.waitFor();
  assert.equal((await rows())[ORDER.indexOf("gl2")].score, "readiness 99%");
  for (const link of [first.getByRole("link", {name:"Open lesson"}), first.locator(".covi a").nth(1)]) {
    if (!await first.evaluate(el => el.open)) await press(first.locator("summary"));
    const dest = await link.getAttribute("href");
    await press(link);
    await p.locator(".reader .sec").waitFor();
    assert.ok(new URL(p.url()).pathname.startsWith(dest + "/"));
    await p.goBack();
    await total.waitFor();
  }
  if (!await first.evaluate(el => el.open)) await press(first.locator("summary"));
  await press(first.getByRole("link", {name:"Quiz", exact:true}));
  await p.locator(".qtext").waitFor();
  assert.equal(new URL(p.url()).pathname, "/practice/gl1/");
  assert.ok(requested.has("/js/views/quiz-engine.js"));
  assert.ok(!requested.has("/data/index.js"));
  console.log(ORDER.length, "lesson scores and quiz links,", pages.length, "reading links, checkmarks and route loading verified");
}, {widths:"320,1366"});
