// Simulate students moving through the guided path with the real scheduler.
// node tests/review-simulation.mjs [--report]
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
globalThis.window = { addEventListener() {} };
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const v = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/name="build" content="([^"]+)"/)[1];
const load = p => import("../" + p + ".js?v=" + v);
const { S, reset } = await load("js/core/store");
const { review, DAY } = await load("js/core/srs");
const { dueIds, reviewSet, REVIEW_MAX } = await load("js/core/progress");
const { CONCEPTS, conceptOf, summarize } = await load("js/core/mastery");
const { plan, pagesOf, guidedSet, wrapPool, pageIds } = await load("js/core/flow");
const { ORDER, LESSONS } = await load("data/catalog");

// The guided sequence a fresh student meets, with the pages read before each stop.
function guidedStops() {
  reset();
  const stops = [];
  for (const lid of ORDER) {
    const pages = pagesOf(lid), read = [];
    S().lessons[lid] = { read };
    let fresh = [];
    for (const step of plan(lid, pages, !!LESSONS[lid].prep)) {
      if (step.kind === "sec") { read.push(pages[step.si].id); fresh.push(pages[step.si].id); continue; }
      if (step.kind === "prep") continue;
      const pool = step.kind === "cp" ? step.pages.flatMap(x => pageIds(lid, x)) : wrapPool(lid, pages, !LESSONS[lid].includes);
      const ids = guidedSet(lid, step, pool);
      for (const id of ids) review(id, { ok: true, conf: "sure" });
      stops.push({ lid, pages: fresh, ids });
      fresh = [];
    }
  }
  reset();
  return stops;
}
const STOPS = guidedStops();
const rng = seed => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

// An independent forgetting model for the simulated learner. Stability is the
// number of days until recall falls to 90%.
function learner(profile, rand) {
  const mem = new Map();
  const recall = (m, now) => Math.pow(0.9, (now - m.t) / DAY / m.s);
  return {
    recall(c, now) { const m = mem.get(c); return m ? recall(m, now) : 0; },
    answer(id, now) {
      if (profile.perfect) return { ok: true, conf: "sure" };
      const c = conceptOf(id)?.id || id;
      let m = mem.get(c);
      const p = m ? recall(m, now) : profile.first;
      const knows = rand() < p;
      const ok = knows || rand() < 0.25;
      let conf;
      if (knows) conf = rand() < profile.sure ? "sure" : "unsure";
      else conf = rand() < 0.15 ? "sure" : rand() < 0.4 ? "unsure" : "guess";
      if (!m) m = { s: profile.stability * (0.6 + 0.8 * rand()) * (knows ? 1 : 0.4), t: now };
      else if (knows) { m.s *= 1 + (profile.gain || 1.5) * Math.min(1, (1 - p) * 4 + 0.3); m.t = now; }
      else { m.s = Math.max(1.5, m.s * 0.5); m.t = now; }
      mem.set(c, m);
      return { ok, conf };
    }
  };
}

function simulate({ perDay = 5, every = [1], after = 30, cap = REVIEW_MAX, seed = 7, attend = 1, ...profile }) {
  reset();
  const rand = rng(seed), who = learner(profile, rand);
  const t0 = Date.UTC(2027, 0, 4, 17);
  let i = 0, day = 0, end = null, reviews = 0, sessions = 0, peak = 0, backlogEnd = 0, atEnd = null, repeats = 0, asked = 0, hits = 0, tries = 0;
  const lastQ = new Map();
  const ask = (id, now) => {
    const c = conceptOf(id);
    if (c && lastQ.has(c.id)) { asked++; if (lastQ.get(c.id) === id) repeats++; }
    if (c) lastQ.set(c.id, id);
    const a = who.answer(id, now);
    review(id, { ...a, now });
    return a.ok;
  };
  for (; end == null || day <= end + after; day++) {
    if (day > 400) break;
    if (!every[day % every.length]) continue;
    const now = t0 + day * DAY;
    const set = attend < 1 && rand() > attend ? [] : reviewSet({ now, max: cap });
    assert.ok(set.length <= cap);
    const cs = set.map(conceptOf).filter(Boolean);
    assert.equal(new Set(cs).size, cs.length, "one question per concept");
    for (const id of set) { tries++; if (ask(id, now)) hits++; }
    reviews += set.length; sessions++; peak = Math.max(peak, set.length);
    let n = 0;
    while (i < STOPS.length && n < perDay) {
      const stop = STOPS[i++];
      (S().lessons[stop.lid] ||= { read: [] }).read.push(...stop.pages);
      for (const id of stop.ids) { ask(id, now + 6e5); n++; }
    }
    if (i === STOPS.length && end == null) {
      end = day; backlogEnd = dueIds(now + 12e5).length; atEnd = summarize(CONCEPTS, now + 12e5);
    }
  }
  const now = t0 + day * DAY;
  const fin = summarize(CONCEPTS, now);
  const truth = profile.perfect ? 1 : CONCEPTS.reduce((s, c) => s + who.recall(c.id, now), 0) / CONCEPTS.length;
  return { days: end + 1, avg: reviews / sessions, peak, backlogEnd, backlog: dueIds(now).length,
    endReady: atEnd.readiness, ready: fin.readiness, mastered: fin.mastered, acc: tries ? hits / tries : 1,
    repeats: asked ? repeats / asked : 0, truth };
}

const pct = x => Math.round(x * 100) + "%";
const diligent = { first: 0.85, sure: 0.8, stability: 6, gain: 1.6 };
const typical = { first: 0.65, sure: 0.6, stability: 3, gain: 1.1 };
const cases = [
  ["Flawless, 10 new/day", { perfect: true, perDay: 10 }],
  ["Flawless, 5 new/day", { perfect: true, perDay: 5 }],
  ["Diligent, 5 new/day", { ...diligent }],
  ["Diligent, 10 new/day", { ...diligent, perDay: 10 }],
  ["Diligent, 3 days/week, 8 new", { ...diligent, perDay: 8, every: [1, 0, 1, 0, 0, 1, 0] }],
  ["Typical, 5 new/day", { ...typical }],
  ["Typical, 10 new/day", { ...typical, perDay: 10 }],
  ["Struggling, 5 new/day", { first: 0.5, sure: 0.5, stability: 2, gain: 0.7 }],
  ["Diligent, skips half of reviews", { ...diligent, attend: 0.5 }],
  ["Crammer, 30 new/day", { ...diligent, perDay: 30, after: 0 }],
  ["No reviews, 5 new/day", { ...diligent, cap: 0 }],
];
const results = {};
console.log("| Student | Days to finish | Avg reviews/session | Peak | Backlog at finish | Readiness at finish | Readiness 30 days later | Mastered | Review accuracy | Modeled recall |");
console.log("|---|---|---|---|---|---|---|---|---|---|");
for (const [name, o] of cases) {
  const r = results[name] = simulate(o);
  console.log(`| ${name} | ${r.days} | ${r.avg.toFixed(1)} | ${r.peak} | ${r.backlogEnd} | ${pct(r.endReady)} | ${o.after === 0 ? "n/a" : pct(r.ready)} | ${r.mastered}/${CONCEPTS.length} | ${pct(r.acc)} | ${pct(r.truth)} |`);
}
if (!process.argv.includes("--report")) {
  const f = results["Flawless, 10 new/day"], d = results["Diligent, 5 new/day"], t = results["Typical, 5 new/day"];
  assert.ok(f.backlogEnd <= 10, "flawless student keeps up");
  assert.ok(f.ready > 0.97, "flawless student reaches full readiness");
  assert.ok(d.backlogEnd <= 20 && d.avg <= 15, "diligent workload is sustainable");
  assert.ok(d.ready >= 0.85, "diligent student reaches high readiness");
  assert.ok(t.ready >= 0.8, "typical student can get there");
  assert.ok(results["Struggling, 5 new/day"].ready < d.ready, "readiness separates students");
  assert.ok(results["Crammer, 30 new/day"].endReady < 0.65, "cramming can't fake mastery");
  assert.ok(results["No reviews, 5 new/day"].ready < 0.5, "skipping review shows");
  assert.ok(d.repeats < 0.15, "reviews vary the question");
  console.log("PASS review simulation");
}
