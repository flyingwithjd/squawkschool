// Finishing a page unlocks its questions. Opening a lesson or a reference
// leaves it unread. Explicit full exams can draw from the entire syllabus.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { QUESTIONS, secKey } from "../data/index.js";
import PI from "../data/pageindex.js";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const lesson = process.env.LESSON || "gl3";
const [[first], [second]] = PI.lessons[lesson];
const page1 = lesson + "/" + first, page2 = lesson + "/" + second;
const bank = Object.values(QUESTIONS);
const fromFirst = bank.filter(q => secKey(q) === page1);
const topics = new Set(fromFirst.map(q => q.t));
const unread = bank.find(q => q.lesson === lesson && !topics.has(q.t)) || bank.find(q => !topics.has(q.t));
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args: ["--disable-gpu", "--renderer-process-limit=1"]
});
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(), errors = [];
  pg.on("pageerror", e => errors.push(e.message));
  pg.setDefaultTimeout(10000);
  await pg.addInitScript(() => localStorage.setItem("sqs.access", "1"));
  const one = selector => pg.locator(selector);
  const saved = () => pg.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1")));
  const read = async () => (await saved()).lessons[lesson].read;
  const go = async (path, selector) => {
    await pg.goto(base + path);
    await one(selector).first().waitFor();
  };
  const finish = one(".secnav .pg.next");
  await go("/lesson/" + lesson + "/0", ".secnav .pg.next");
  assert.deepEqual(await read(), []);
  await go("/practice/" + lesson, ".quiz h3");
  assert.match(await one(".quiz").innerText(), /Finish page/);
  assert.equal(await one(".qtext").count(), 0);

  // Match the visible stem to its source independently of the saved grade.
  const stems = new Map(await pg.evaluate(rows => {
    const el = document.createElement("div");
    return rows.map(([id, text]) => {
      el.innerHTML = text.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1");
      return [el.textContent.trim(), id];
    });
  }, bank.map(q => [q.id, q.q])));
  async function answerSet({ exam = false } = {}) {
    const asked = [];
    const before = (await saved()).items;
    await one(".qtext").waitFor();
    while (await one(".qtext").count()) {
      const stem = (await one(".qtext").textContent()).trim();
      const id = stems.get(stem);
      assert.ok(id && !asked.includes(id), "Unknown or repeated prompt: " + stem);
      asked.push(id);
      assert.ok(asked.length <= 40);
      if (QUESTIONS[id].type === "order") {
        const steps = one(".order-pick");
        const count = await steps.count();
        for (let i = 0; i < count - 1; i++) await steps.nth(i).tap();
      } else await one(".choice .k").first().tap();
      if (exam) { await one(".exam-next").tap(); continue; }
      const chips = one(".conf .chip");
      assert.deepEqual(await chips.allTextContents(), ["Guessed", "Fairly sure", "Certain"]);
      await chips.last().tap();
      if (!exam) await one(".verdict [data-primary]").tap();
    }
    if (exam) await one(".exam-submit").tap();
    await one(".quiz-results").waitFor();
    const after = (await saved()).items;
    for (const id of asked) assert.equal(after[id]?.n, (before[id]?.n || 0) + 1, id);
    return asked;
  }

  await go("/lesson/" + lesson + "/0", ".secnav .pg.next");
  assert.match(await finish.innerText(), /Finish page/i);
  await finish.tap();
  assert.deepEqual(await read(), [first]);
  await one(".prog-trig").tap();
  await one(".prog-row").last().tap();
  const practice = one(".cp-btns button").filter({hasText:/^Practice/});
  const n = Number((await practice.innerText()).match(/\d+/)[0]);
  assert.ok(n > 0 && n <= fromFirst.length);
  await practice.tap();
  const wrap = await answerSet();
  assert.equal(wrap.length, n);
  assert.ok(wrap.every(id => secKey(QUESTIONS[id]) === page1));

  // The wrap-up can exhaust a small page. In that case require the specific
  // waiting state. Otherwise the remaining material must actually be asked.
  const more = fromFirst.length > wrap.length;
  await go("/practice/" + lesson, more ? ".qtext" : ".quiz h3");
  const practiceIds = more ? await answerSet() : [];
  if (!more) assert.match(await one(".quiz").innerText(), /Next review/);
  const asked = [...wrap, ...practiceIds];
  assert.equal(new Set(asked).size, asked.length);
  assert.ok(asked.every(id => secKey(QUESTIONS[id]) === page1));
  console.log(page1, wrap.length, "wrap-up and", practiceIds.length, "practice answers");

  // A miss leads with an offer to revisit it and lists the next review below.
  const {items: graded} = await saved();
  const missed = asked.some(id => graded[id].h?.at(-1)?.ok === false);
  await go("/review", missed ? '.recall-lead[data-kind="revisit"]' : '.recall-lead[data-kind="later"]');
  assert.equal(await one(".qtext").count(), 0);
  assert.match(await one(missed ? ".recall-later" : ".recall-lead").innerText(), /Lesson questions/);
  await go("/drill/" + unread.t, "main a.btn.pri");
  assert.equal(await one(".qtext").count(), 0);
  assert.match(await one("main").innerText(), /Finish page/);
  const target = "/lesson/" + secKey(unread);
  assert.equal(await one("main a.btn.pri").getAttribute("href"), target);
  await one("main a.btn.pri").tap();
  await finish.waitFor();
  assert.equal(new URL(pg.url()).pathname, target + "/");
  assert.deepEqual(await read(), [first]);

  // Bring every submitted answer due in this browser only.
  const {items} = await saved();
  const due = Math.max(...asked.map(id => items[id].due));
  await pg.addInitScript(time => { Date.now = () => time; }, due + 1);
  // Review opens from the hub and asks one question per due topic.
  await go("/review", '.recall-lead[data-kind="lesson"] .btn.pri');
  const start = one(".recall-lead .btn.pri");
  const dueCount = Number((await start.innerText()).match(/\d+/)[0]);
  await start.tap();
  const reviewed = await answerSet();
  assert.ok(dueCount > 0 && dueCount <= asked.length);
  assert.equal(reviewed.length, dueCount);
  assert.ok(reviewed.every(id => secKey(QUESTIONS[id]) === page1));
  console.log("Waiting and due reviews passed for", reviewed.length, "questions. Unread drill linked to", target);

  // Finish page two before the random exam can put its questions on a timer.
  await go("/lesson/" + lesson + "/1", ".secnav .pg.next");
  assert.match(await finish.innerText(), /Finish page/i);
  await finish.tap();
  assert.deepEqual(await read(), [first, second]);
  await go("/practice/" + lesson, ".qtext");
  const unlocked = (await answerSet()).map(id => secKey(QUESTIONS[id]));
  assert.ok(unlocked.includes(page2) && unlocked.every(page => page === page1 || page === page2));
  console.log("Second page opened practice on", page2);

  await go("/check/s1/written", "#begin-set");
  assert.match(await one("main").innerText(), /Timed sets can include unread pages and questions scheduled for later/);
  await one("#begin-set").tap();
  const exam = await answerSet({exam:true});
  assert.equal(exam.length, 40);
  assert.ok(exam.some(id => ![page1, page2].includes(secKey(QUESTIONS[id]))));
  assert.deepEqual(await read(), [first, second]);
  await go("/presolo", ".solo-test button");
  assert.match(await one(".solo-test").innerText(), /unread material/);
  assert.match(await one(".solo-test button").innerText(), /Start the practice test/);
  assert.deepEqual(errors, []);
  console.log("PASS 40 distinct stage questions, confidence choices, saved attempts and pre-solo disclosure");
} finally { await browser.close(); }
