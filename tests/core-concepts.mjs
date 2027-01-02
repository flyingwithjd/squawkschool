// Core concepts, the guided path built from them, and migration of saved progress.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
globalThis.window = { addEventListener() {} };
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const v = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/name="build" content="([^"]+)"/)[1];
const load = p => import("../" + p + ".js?v=" + v);
const { CORE } = await load("data/core");
const { ACS_AREAS } = await load("data/acs");
const { QUESTIONS, secKey, ORDER } = await load("data/catalog");
const { PATH } = await load("data/path");
const { S, reset, importJSON, exportJSON } = await load("js/core/store");
const { review, DAY, HOUR, isBlind } = await load("js/core/srs");
const M = await load("js/core/mastery");
const P = await load("js/core/progress");
const F = await load("js/core/flow");

// Authored data.
assert.ok(CORE.length >= 200, "a broad core set");
const ids = new Set(), used = new Set();
for (const c of CORE) {
  assert.ok(/^[a-z0-9-]+$/.test(c.id) && !ids.has(c.id), "unique id " + c.id); ids.add(c.id);
  assert.ok(c.name && ACS_AREAS[c.area] && M.AREAS[c.area], c.id + " area");
  for (const q of c.qs) {
    assert.ok(QUESTIONS[q], `${c.id}: unknown question ${q}`);
    assert.ok(!used.has(q), `${q} is in two concepts`); used.add(q);
  }
  assert.ok(c.qs.length >= 3, c.id + " needs sibling questions");
  assert.equal(c.page, secKey(QUESTIONS[c.qs[0]]), c.id + " page");
}
for (const id of ["carb-ice", "low-oil-pressure", "minimum-altitudes", "speed-limits", "transponder-rules",
  "special-vfr", "elt", "lost-comms", "emergency-calls", "fuel-reserve", "cruising-altitudes", "short-field", "soft-field", "class-g-minimums", "surface-area-minimums", "icing", "frost"]) assert.ok(ids.has(id), id);

// The guided path covers every concept, even after checkpoints change.
let asked = [];
function walk() {
  reset();
  asked = [];
  const seen = new Set();
  for (const lid of ORDER) {
    const pages = F.pagesOf(lid), read = [];
    S().lessons[lid] = { read };
    for (const step of F.plan(lid, pages, false)) {
      if (step.kind === "sec") { read.push(pages[step.si].id); continue; }
      const pool = step.kind === "cp" ? step.pages.flatMap(x => F.pageIds(lid, x)) : F.wrapPool(lid, pages);
      for (const q of F.guidedSet(lid, step, pool)) { const c = M.conceptOf(q); if (c) seen.add(c.id); asked.push(q); review(q, { ok: true, conf: "sure" }); }
    }
  }
  return CORE.filter(c => !seen.has(c.id)).map(c => c.id);
}
assert.deepEqual(walk(), [], "every core concept is on the guided path");
assert.ok(asked.length >= 300 && asked.length <= 400, "guided volume " + asked.length);
const bank = Object.entries(F.byPage()).filter(([, v]) => v.length >= 4).map(([k]) => k);
const touched = new Set(asked.map(q => secKey(QUESTIONS[q])));
const skipped = bank.filter(k => !touched.has(k));
assert.ok(skipped.length <= bank.length * 0.05, "pages left unchecked: " + skipped.join(" "));
const saved = structuredClone(PATH);
for (const p of Object.values(PATH)) { delete p.blocks; p.count = 1; }
PATH.gl2.blocks = [["gone", 3, "Removed"], ["*", 3, "End"]];
assert.deepEqual(walk(), [], "coverage survives a changed path");
Object.assign(PATH, saved);

// Missing questions and pages are tolerated; location follows the questions.
const [a, b] = [CORE[0], CORE[10]];
const loose = M.resolveConcepts([null, { id: "x", qs: ["nope"] }, { id: "y", name: "Y", area: "I", page: "gone/page", qs: ["nope", b.qs[0], a.qs[0]] }]);
assert.equal(loose.length, 1);
assert.equal(loose[0].page, b.page);
assert.deepEqual(loose[0].qs, [b.qs[0], a.qs[0]]);

// Schedule and mastery for one concept.
const readAll = () => { for (const lid of ORDER) S().lessons[lid] = { read: F.pagesOf(lid).map(p => p.id) }; };
reset(); readAll();
const c = M.concept("carb-ice");
let now = Date.UTC(2027, 0, 4, 17);
review(c.qs[0], { ok: true, conf: "sure", now });
let s = M.standing(c, now);
assert.equal(s.level, "learning");
assert.ok(s.ivl >= 4 && s.ivl <= 7);
review(c.qs[1], { ok: true, conf: "sure", now: now + HOUR });
assert.equal(M.standing(c, now).level, "learning", "same-day practice can't promote");
s = M.standing(c, now);
assert.deepEqual(P.dueIds(now + DAY), []);
now = s.due;
let [next] = P.reviewSet({ now });
assert.ok(c.qs.includes(next) && next !== c.qs[1], "a sibling on review");
review(next, { ok: true, conf: "sure", now });
s = M.standing(c, now);
assert.equal(s.level, "retained");
assert.ok(s.ivl > 8);
now = s.due;
[next] = P.reviewSet({ now });
review(next, { ok: true, conf: "sure", now });
s = M.standing(c, now);
assert.equal(s.level, "mastered");
assert.equal(s.credit, 1);
assert.equal(M.standing(c, s.due + 60 * DAY).level, "fading");

// A miss opens a blind spot that siblings can clear.
now = s.due;
review(next, { ok: false, conf: "unsure", now });
assert.equal(M.standing(c, now).level, "weak");
assert.equal(M.standing(c, now).due, now + 12 * HOUR);
for (let i = 0; i < 2; i++) {
  now = P.nextDue(now);
  const [q] = P.reviewSet({ blindOnly: true, now });
  assert.ok(i ? q && q !== next : q === next);
  review(q, { ok: true, conf: "sure", now });
}
assert.equal(isBlind(next), false);

// A history of misses leaves a mark even after recovery.
const d = M.concept("fuel-reserve");
let at = now - 30 * DAY;
review(d.qs[0], { ok: false, conf: "sure", now: at });
for (let i = 0; i < 2; i++) { at = M.standing(d, at).due; review(d.qs[i + 1], { ok: true, conf: "sure", now: at }); }
assert.ok(M.standing(d, at).debt > 0 && M.standing(d, at).credit < 0.75);

// Review sets scale and interleave.
assert.equal(P.reviewSize(3), 3);
assert.ok(P.reviewSize(45) > 20 && P.reviewSize(500) === P.REVIEW_MAX);
const mixed = M.interleave(M.CONCEPTS.slice(0, 40).map(k => k.qs[0]));
assert.ok(mixed.slice(1, 10).every((q, i) => M.conceptOf(q).unit !== M.conceptOf(mixed[i]).unit));

// Checked is separate from read; skipped checks carry into the wrap-up.
reset(); readAll();
assert.ok(P.lessonDone("gl2") && !P.unitChecked("gl2"));
const pages = F.pagesOf("gl2"), wrap = F.plan("gl2", pages, false).at(-1);
assert.ok(F.guidedSet("gl2", wrap, F.wrapPool("gl2", pages)).length > 0);
for (const k of M.unitConcepts("gl2")) review(k.qs[0], { ok: true, conf: "sure" });
assert.ok(P.unitChecked("gl2"));

// A later starting point.
reset();
S().settings.startAt = "gl7";
assert.equal(P.nextLesson(), "gl7");

// Migration: an older save keeps its records and gains concept standing.
const t = Date.now() - 20 * DAY, q0 = c.qs[2], other = M.concept("speed-limits").qs[0];
const old = { v: 1, created: t, blindInit: 1, reachInit: 1, notes: { gl1: "note" }, sims: [], settings: { newPerSession: 6 },
  lessons: { gl1: { read: F.pagesOf("gl1").map(p => p.id) } },
  items: {
    [q0]: { ef: 2.6, reps: 3, ivl: 8, due: t + 12 * DAY, lapses: 0, n: 3, ok: 3, last: t + 4 * DAY, rw: 1,
      h: [0, 1, 4].map(d => ({ t: t + d * DAY, ok: true, c: "sure", s: "learn", q: 5 })) },
    [other]: { ef: 2.3, reps: 0, ivl: 0, due: t + 12 * HOUR, lapses: 1, n: 1, ok: 0, last: t, rw: 0, h: [{ t, ok: false, c: "sure", s: "learn", q: 0 }] },
    "retired-id": { n: 1, ok: 1, h: [] }
  },
  blind: { [other]: { t, last: t, n: 1, k: 0, conf: "sure" } } };
importJSON(JSON.stringify(old));
assert.deepEqual(S().items, old.items);
assert.equal(S().notes.gl1, "note");
assert.equal(S().engineV, 2);
assert.ok(S().priorRead.gl1);
assert.equal(M.standing(c).was, "mastered");
assert.equal(M.standing("speed-limits").level, "weak");
assert.ok(isBlind(other));
const once = exportJSON();
importJSON(once);
assert.deepEqual(JSON.parse(exportJSON()).state, JSON.parse(once).state);
console.log(`PASS ${CORE.length} core concepts, ${used.size} questions, guided coverage, scheduling and migration`);
