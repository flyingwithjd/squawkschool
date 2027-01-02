// Run with node tests/review-timing.mjs. No server or real clock waits.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const tag = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/name="build" content="([^"]+)"/)[1];
const load = path => import("../" + path + ".js?v=" + tag);
let saved;
const events = {};
globalThis.localStorage = {getItem: () => saved, setItem: (_, v) => { saved = v; }};
globalThis.window = {addEventListener: (name, fn) => { events[name] = fn; }};
const store = await load("js/core/store");
const {review, get, canAsk, HOUR, DAY, isBlind, nextReviewAt} = await load("js/core/srs");
const {buildQueue, nextChunk, dueIds, blindList, isKnown, stats, stageProgress} = await load("js/core/progress");
const {pageIds, pick, pickDrill, plan, pagesOf} = await load("js/core/flow");
const {fmtDue, pct} = await load("js/core/util");
const {QUESTIONS, LESSONS} = await load("data/index");
const start = new Date(2026, 0, 12, 1, 0).getTime();
// Per-question timing applies to extra practice outside the core concepts.
const {conceptOf} = await load("js/core/mastery");
const {byPage} = await load("js/core/flow");
const [pageKey, ids] = Object.entries(byPage()).map(([k, v]) => [k, v.filter(id => !conceptOf(id))]).find(([, v]) => v.length >= 6);
const [unit, sid] = pageKey.split("/");
store.lessonState(unit).read.push(sid);
const [miss, guess, unsure, sure] = ids;
const grade = (id, ok, conf, now = start, source = "learn") => review(id, {ok, conf, now, source});
const first = grade(miss, false, "sure").due;
grade(guess, true, "guess");
grade(unsure, true, "unsure");
grade(sure, true, "sure");
const set = ids.slice(0, 4);
assert.equal(first, start + 12 * HOUR);
assert.equal(nextReviewAt(set), first);
assert.equal(stats(set).seen, 4);
assert.equal(stats(set).readiness, 1/4);
assert.equal(stageProgress().known, 1);
assert.equal(pct(0), "0%");
assert.equal(stageProgress().readiness, 0, "extra practice alone earns no readiness");
assert.equal(pct(0.00499), "<1%");
assert.equal(pct(0.005), "1%");
assert.equal(pct(0.9999), "99%");
assert.equal(pct(1), "100%");
assert.deepEqual(blindList(), [miss]);
assert.equal(fmtDue(first, start), "in 12 hours");
assert.equal(fmtDue(start + DAY, start), "in 24 hours");
assert.equal(fmtDue(start + DAY, start + 1200), "in 24 hours");
assert.equal(fmtDue(first, first - 1), "in 1 minute");
assert.equal(fmtDue(first, first), "due now");
assert.equal(fmtDue(start + 3 * DAY, start), "in 3 days");
function check(now, expected) {
  const { queue, extra } = buildQueue(set, {max: 1, now, blindMax: 3});
  for (const result of [pick(set, 10, {now}), pickDrill(set, 10, null, now),
    [...queue,...extra], nextChunk(set, new Set(), 10, now)]) {
    assert.deepEqual(result.sort(), [...expected].sort());
  }
  // Only open blind spots from extra practice join scheduled review.
  assert.deepEqual(dueIds(now), expected.filter(isBlind));
  assert.deepEqual(blindList({ready:true, now}), expected.filter(isBlind));
}
check(start + 4 * 60000, []);
grade(miss, true, "sure", start + 6 * 60000, "exam");
assert.equal(store.S().blind[miss].k, 0);
assert.equal(get(miss).due, first);
assert.equal(get(miss).last, start);
assert.equal(isKnown(miss), false);
store.importJSON(store.exportJSON());
check(first - 1, []);
check(first, [miss, guess]);
assert.deepEqual(nextChunk(set, new Set([miss]), 10, first), [guess]);
grade(miss, true, "sure", first);
assert.equal(store.S().blind[miss].k, 1);
assert.equal(isKnown(miss), false);
check(start + DAY, [guess, unsure, sure]);
grade(miss, true, "sure", get(miss).due);
assert.equal(store.S().blind[miss].k, 2);
assert.equal(isKnown(miss), false);
const last = get(miss).due;
assert.equal(canAsk(miss, last - 1), false);
grade(miss, true, "sure", last);
assert.equal(isBlind(miss), false);
assert.equal(isKnown(miss), true);
grade(miss, false, "unsure", get(miss).due);
assert.equal(isKnown(miss), false);
assert.equal(store.S().blind[miss].k, 0);
for (const conf of ["sure", "unsure", "sure"]) grade(miss, true, conf, get(miss).due);
assert.equal(isKnown(miss), false);
grade(miss, true, "sure", get(miss).due);
assert.equal(isKnown(miss), true);
// Older exports infer readiness from the last answer. An early exam
// success changes accuracy, but cannot earn credit or delay the review.
for (const [id,conf,credit] of [[ids[4],"unsure",0],[ids[5],"sure",1]]) {
  const due = grade(id, true, conf).due;
  delete store.S().items[id].rw;
  store.importJSON(store.exportJSON());
  assert.equal(stats([id]).known, credit);
  const early = grade(id, true, "sure", start + HOUR, "exam");
  assert.equal(early.n, 2);
  assert.equal(early.ok, 2);
  assert.equal(early.due, due);
  assert.equal(stats([id]).known, credit);
  store.importJSON(store.exportJSON());
  assert.equal(stats([id]).known, credit);
  grade(id, true, "sure", due);
  assert.equal(stats([id]).known, 1);
}
for (const id of Object.keys(LESSONS)) {
  const steps = plan(id, pagesOf(id), !!LESSONS[id].prep);
  assert.ok(steps.reduce((n, x) => n + (x.size || 0), 0) <= 25, id);
}
// Catch identical stems assigned different IDs (which would bypass an ID-based wait).
const stems = new Map();
for (const q of Object.values(QUESTIONS)) {
  const key = q.q.toLowerCase().replace(/[^a-z0-9]/g, "");
  assert.ok(!stems.has(key), q.id + " repeats " + stems.get(key));
  stems.set(key, q.id);
}
console.log("PASS timing, queue boundaries, readiness, blind spots, lesson budgets and", stems.size, "distinct prompts");
