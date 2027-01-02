// Simulate students moving through the guided path with the real scheduler.
// node tests/review-simulation.mjs [--report]
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
globalThis.window = { addEventListener() {} };
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const v = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/name="build" content="([^"]+)"/)[1];
const load = p => import("../" + p + ".js?v=" + v);
const { S, reset } = await load("js/core/store");
const realNow = Date.now;
const { review, DAY } = await load("js/core/srs");
const { dueIds, reviewSet, REVIEW_MAX } = await load("js/core/progress");
const { CONCEPTS, conceptOf, summarize } = await load("js/core/mastery");
const { plan, pagesOf, guidedSet, wrapPool, pageIds, cpMark, finish } = await load("js/core/flow");
const { buildSession } = await load("js/core/study-session");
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

// An independent model of a learner. Each concept has a stability (days until
// recall falls to 90%) and a ceiling on how reliably the learner applies it.
function learner(profile, rand) {
  const mem = new Map();
  const recall = (m, now) => m.cap * Math.pow(0.9, (now - m.t) / DAY / m.s);
  return {
    recall(c, now) { const m = mem.get(c); return m ? recall(m, now) : 0; },
    answer(id, now) {
      if (profile.perfect) return { ok: true, conf: "sure" };
      const c = conceptOf(id)?.id || id;
      let m = mem.get(c);
      const sameDay = m && now - m.t < DAY / 2;
      const p = !m ? profile.first : sameDay ? Math.min(0.97, profile.first + 0.05) : recall(m, now);
      const knows = rand() < p;
      const ok = knows || rand() < 0.25;
      let conf;
      if (knows) conf = rand() < profile.sure ? "sure" : "unsure";
      else conf = rand() < 0.15 ? "sure" : rand() < 0.4 ? "unsure" : "guess";
      if (!m) mem.set(c, { s: profile.stability * (0.6 + 0.8 * rand()) * (knows ? 1 : 0.6), cap: profile.skill, t: now });
      else if (!sameDay) {
        if (knows) { m.s *= 1 + profile.gain * Math.min(1, (1 - p / m.cap) * 4 + 0.4); m.cap += (1 - m.cap) * profile.learn; }
        else { m.s = Math.max(2, m.s * 0.6); m.cap += (1 - m.cap) * profile.learn * 0.5; }
        m.t = now;
      }
      return { ok, conf };
    }
  };
}

function simulate({ perDay = 10, every = [1], after = 30, cap = REVIEW_MAX, seed = Number(process.env.SEED) || 7, attend = 1, session = false, ...profile }) {
  reset();
  const rand = rng(seed), who = learner(profile, rand);
  const t0 = Date.UTC(2027, 0, 4, 17);
  let i = 0, day = 0, end = null, reviews = 0, sessions = 0, peak = 0, backlogEnd = 0, worst = 0, atEnd = null, repeats = 0, asked = 0, hits = 0, tries = 0, forward = 0, during = 0, most = 0;
  const perConcept = new Map();
  const lastQ = new Map();
  const ask = (id, now) => {
    const c = conceptOf(id);
    const a = who.answer(id, now);
    if (c) {
      const prev = lastQ.get(c.id);
      if (prev?.ok && now - prev.t > DAY / 2) { asked++; if (prev.id === id) repeats++; }
      lastQ.set(c.id, { id, ok: a.ok, t: now });
    }
    review(id, { ...a, now });
    return a.ok;
  };
  const doReviews = (set, now) => {
    const cs = set.map(conceptOf).filter(Boolean);
    assert.equal(new Set(cs).size, cs.length, "one question per concept");
    for (const id of set) {
      tries++; if (ask(id, now)) hits++;
      const c = conceptOf(id);
      if (c) { const k = (perConcept.get(c) || 0) + 1; perConcept.set(c, k); most = Math.max(most, k); }
    }
    reviews += set.length; sessions++; peak = Math.max(peak, set.length);
  };
  for (; end == null || day <= end + after; day++) {
    if (day > 400) break;
    if (!every[day % every.length]) continue;
    const now = t0 + day * DAY;
    if (session) {
      Date.now = () => now;
      const route = buildSession(now);
      if (end == null) { during++; if (route.stops.length) forward++; }
      doReviews(route.review.map(r => r[0]), now);
      for (const stop of route.stops) {
        const pages = pagesOf(stop.lid);
        const step = plan(stop.lid, pages, !!LESSONS[stop.lid].prep).find(x => x.key === stop.key);
        const ls = (S().lessons[stop.lid] ||= { read: [] });
        for (const sid of step.pages) if (!ls.read.includes(sid)) ls.read.push(sid);
        const pool = step.kind === "cp" ? step.pages.flatMap(x => pageIds(stop.lid, x)) : wrapPool(stop.lid, pages, !LESSONS[stop.lid].includes);
        for (const id of guidedSet(stop.lid, step, pool, now)) ask(id, now);
        if (step.kind === "cp") cpMark(stop.lid, step.key, { done: 1, n: 1, ok: 1 }); else finish(stop.lid);
        if (stop.lid === ORDER.at(-1) && end == null) { end = day; backlogEnd = dueIds(now).length; atEnd = summarize(CONCEPTS, now); }
      }
      Date.now = realNow;
    } else {
      let set = reviewSet({ now, max: cap });
      if (attend < 1) set = set.slice(0, Math.round(set.length * attend));
      assert.ok(set.length <= cap);
      doReviews(set, now);
      let n = 0;
      while (i < STOPS.length && n < perDay) {
        const stop = STOPS[i++];
        (S().lessons[stop.lid] ||= { read: [] }).read.push(...stop.pages);
        for (const id of stop.ids) { ask(id, now + 6e5); n++; }
      }
      if (i === STOPS.length && end == null) { end = day; backlogEnd = dueIds(now + 12e5).length; atEnd = summarize(CONCEPTS, now + 12e5); }
    }
    worst = Math.max(worst, dueIds(now + 12e5).length);
  }
  const now = t0 + day * DAY;
  const fin = summarize(CONCEPTS, now);
  const truth = profile.perfect ? 1 : CONCEPTS.reduce((s, c) => s + who.recall(c.id, now), 0) / CONCEPTS.length;
  return { days: end + 1, avg: reviews / sessions, peak, backlogEnd, worst, backlog: dueIds(now).length,
    endReady: atEnd.readiness, ready: fin.readiness, mastered: fin.mastered, acc: tries ? hits / tries : 0,
    repeats: asked ? repeats / asked : 0, truth, most, forward: during ? forward / during : 1 };
}

const pct = x => Math.round(x * 100) + "%";
const diligent = { first: 0.88, sure: 0.85, stability: 8, gain: 1.8, skill: 0.95, learn: 0.3 };
const typical = { first: 0.75, sure: 0.7, stability: 5, gain: 1.4, skill: 0.85, learn: 0.15 };
const weak = { first: 0.55, sure: 0.6, stability: 3.5, gain: 1.1, skill: 0.68, learn: 0.04 };
const cases = [
  ["Flawless, 10 new/day", { perfect: true }],
  ["Diligent, 10 new/day", diligent],
  ["Diligent, 3 days/week, 12 new", { ...diligent, perDay: 12, every: [1, 0, 1, 0, 0, 1, 0] }],
  ["Typical, 10 new/day", typical],
  ["Weaker, 10 new/day", weak],
  ["Diligent, skips half of reviews", { ...diligent, attend: 0.5 }],
  ["Diligent, 30-minute sessions only", { ...diligent, session: true }],
  ["Typical, 30-minute sessions only", { ...typical, session: true }],
  ["Weaker, 30-minute sessions only", { ...weak, session: true }],
  ["Crammer, 50 new/day", { ...diligent, perDay: 50, after: 0 }],
  ["No reviews", { ...diligent, cap: 0 }],
];
const only = process.argv.find(a => a.startsWith("--only="))?.slice(7);
const results = {};
console.log("| Student | Days to finish | Avg reviews/session | Peak | Backlog at finish | Worst backlog | Readiness at finish | Readiness 30 days later | Mastered | Review accuracy | Modeled recall |");
console.log("|---|---|---|---|---|---|---|---|---|---|---|");
for (const [name, o] of cases) {
  if (only && !name.includes(only)) continue;
  const r = results[name] = simulate(o);
  console.log(`| ${name} | ${r.days} | ${r.avg.toFixed(1)} | ${r.peak} | ${r.backlogEnd} | ${r.worst} | ${pct(r.endReady)} | ${o.after === 0 ? "n/a" : pct(r.ready)} | ${r.mastered}/${CONCEPTS.length} | ${pct(r.acc)} | ${pct(r.truth)} |`);
}
if (!only && !process.argv.includes("--report")) {
  const R = k => results[k];
  const f = R("Flawless, 10 new/day"), d = R("Diligent, 10 new/day"), t = R("Typical, 10 new/day"), w = R("Weaker, 10 new/day");
  const skip = R("Diligent, skips half of reviews");
  assert.ok(f.backlogEnd <= 10 && f.ready > 0.97, "flawless student keeps up and finishes");
  assert.ok(d.backlogEnd <= 20 && d.avg <= 15, "diligent workload is sustainable");
  assert.ok(d.ready >= 0.88, "diligent student reaches high readiness");
  assert.ok(w.acc > 0.6 && w.acc < 0.78, "weaker student is realistic: " + w.acc);
  assert.ok(d.endReady - t.endReady > 0.04 && t.endReady - w.endReady > 0.08, "readiness separates students at finish");
  assert.ok(d.ready - w.ready > 0.15, "readiness separates students later");
  assert.ok(d.endReady > skip.endReady && skip.worst > d.worst + 20, "skipped reviews show");
  for (const k of ["Diligent, 30-minute sessions only", "Typical, 30-minute sessions only", "Weaker, 30-minute sessions only"])
    assert.ok(R(k).forward === 1 && R(k).worst <= (k.startsWith("Weaker") ? 80 : 50), k + " keeps moving and keeps up");
  const ws = R("Weaker, 30-minute sessions only");
  assert.ok(ws.days <= R("Diligent, 30-minute sessions only").days * 1.25, "a weaker student still progresses");
  assert.ok(w.most <= 16 && ws.most <= 30, "repeated misses are limited: " + w.most + " " + ws.most);
  assert.ok(R("Crammer, 50 new/day").endReady < 0.65, "cramming can't fake mastery");
  assert.ok(R("No reviews").ready < 0.4, "skipping review shows");
  assert.ok(d.repeats < 0.15, "reviews vary the question");
  console.log("PASS review simulation");
}
