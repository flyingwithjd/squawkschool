// Concept-level memory model. Each core concept (data/core.js) has one
// expanding review schedule shared by its sibling questions. State is
// replayed from the saved answer history, so earlier progress, imports and
// answers recorded by any quiz mode all count without a second ledger.
import { CORE } from "../../data/core.js?v=026efb1c50";
import { LESSONS, QUESTIONS, ORDER, secKey } from "../../data/catalog.js?v=026efb1c50";
import PI from "../../data/pageindex.js?v=026efb1c50";
import { S } from "./store.js?v=026efb1c50";
import { get, DAY, HOUR, MISS_DELAY, onReview, syncBlind } from "./srs.js?v=026efb1c50";

// Days until the next review at each rung of the ladder.
export const LADDER = [1, 2, 5, 12, 28, 60, 120, 180];
// Weighted spaced successes needed for each level.
export const MASTERED_AT = 3, RETAINED_AT = 2;
const WEIGHT = { sure: 1, none: 1, unsure: 0.75 };
const START = { sure: 2, none: 1.4, unsure: 1 };
const GROW = { sure: 1, none: 1, unsure: 0.7 };
// Reviews open a little early so a morning session catches yesterday evening's work.
const SLACK = 4 * HOUR;

export const AREAS = {
  I: "Preflight preparation", II: "Preflight procedures", III: "Airport operations",
  IV: "Takeoffs, landings and go-arounds", V: "Performance and ground reference maneuvers",
  VI: "Navigation", VII: "Slow flight and stalls", VIII: "Basic instrument maneuvers",
  IX: "Emergency operations", XI: "Night operations", XII: "Postflight procedures"
};
export const LEVEL_NAMES = { new: "Not started", weak: "Needs work", learning: "Learning", retained: "Retained", mastered: "Mastered", fading: "Fading" };

const pageAt = new Map();
ORDER.forEach((lid, u) => (PI.lessons[lid] || []).forEach(([sid], i) => pageAt.set(lid + "/" + sid, u * 1000 + i)));
const livePage = key => typeof key === "string" && pageAt.has(key) && Object.hasOwn(LESSONS, key.split("/")[0]);

function hash(text) {
  let x = 2166136261;
  for (let i = 0; i < text.length; i++) x = Math.imul(x ^ text.charCodeAt(i), 16777619);
  return ((x >>> 0) % 1000) / 1000;
}

// Resolve authored concepts against today's catalog. Unknown questions are
// dropped, and the first surviving question decides where a concept lives.
export function resolveConcepts(list = CORE) {
  const taken = new Set(), ids = new Set(), out = [];
  for (const row of Array.isArray(list) ? list : []) {
    if (!row || typeof row.id !== "string" || ids.has(row.id)) continue;
    const qs = [...new Set(Array.isArray(row.qs) ? row.qs : [])]
      .filter(q => typeof q === "string" && Object.hasOwn(QUESTIONS, q) && !taken.has(q) && livePage(secKey(QUESTIONS[q])));
    if (!qs.length) continue;
    qs.forEach(q => taken.add(q));
    ids.add(row.id);
    const page = secKey(QUESTIONS[qs[0]]);
    const unit = page.split("/")[0];
    out.push({ id: row.id, name: String(row.name || row.id), area: String(row.area || "I"), page, unit,
      stage: LESSONS[unit].stage || 1, qs, at: pageAt.get(page) });
  }
  return out.sort((a, b) => a.at - b.at);
}

export const CONCEPTS = resolveConcepts();
const byQuestion = new Map(), byId = new Map(), byUnit = new Map();
for (const c of CONCEPTS) {
  byId.set(c.id, c);
  for (const q of c.qs) byQuestion.set(q, c);
  if (!byUnit.has(c.unit)) byUnit.set(c.unit, []);
  byUnit.get(c.unit).push(c);
}
export const conceptOf = id => byQuestion.get(id) || null;
export const concept = id => byId.get(id) || null;
export const unitConcepts = lid => byUnit.get(lid) || [];

function grade(e) {
  if (!e.ok) return "miss";
  if (e.c === "sure" || e.c === "unsure" || e.c === "guess") return e.c;
  if (e.u) return "none";
  if (e.q === 5) return "sure";
  if (e.q === 3) return "guess";
  return "none";
}

function history(c) {
  const events = [];
  for (const id of c.qs) {
    const it = get(id);
    if (!it?.n) continue;
    const h = Array.isArray(it.h) ? it.h : [];
    const fallback = Number(it.last) || Number(it.due) || 0;
    if (!h.length) {
      const ok = it.ok > 0 && (it.reps > 0 || it.rw === 1 || !it.lapses);
      events.push({ id, t: fallback, ok, c: ok ? (it.rw === 1 || it.reps > 0 ? "sure" : "unsure") : null });
      continue;
    }
    h.forEach((e, i) => {
      if (!e) return;
      const t = Number.isFinite(e.t) && e.t > 0 ? e.t : fallback - (h.length - 1 - i) * DAY;
      events.push({ id, t, ok: !!e.ok, c: e.c, q: e.q, u: e.u, legacy: !e.v && !e.early });
    });
  }
  return events.sort((a, b) => a.t - b.t);
}

function interval(rung) {
  const r = Math.max(0, Math.min(LADDER.length - 1, rung));
  const i = Math.floor(r), f = r - i;
  return f ? LADDER[i] * Math.pow(LADDER[i + 1] / LADDER[i], f) : LADDER[i];
}

// Spread concepts that were learned together across nearby days.
function spreadDays(c, days, n) {
  if (days < 4) return days;
  const j = hash(c.id + ":" + n);
  if (days === 5) return 4 + Math.floor(j * 4); // 4–7 days
  return Math.round(days * (0.9 + 0.2 * j));
}

const dueAfter = (t, days) => days < 1 ? t + days * DAY : t + days * DAY - SLACK;

export function replay(c, events) {
  const s = { n: 0, rung: 0, streak: 0, ivl: 0, due: 0, anchor: 0, last: 0, lastId: null, lastGrade: null,
    lapses: 0, confident: false, recover: 0, fixed: 0, seen: {}, right: new Set(), reps: 0 };
  for (const e of events) {
    const g = grade(e);
    const first = !s.n;
    s.n++; s.last = e.t; s.lastId = e.id; s.seen[e.id] = e.t;
    if (g === "miss") {
      // Keep a little of a well-learned concept so one slip isn't a full restart.
      s.rung = first ? 0 : Math.max(0, Math.min(2, s.rung - 2));
      s.streak = 0; s.lapses++; s.confident = e.c === "sure";
      s.recover = s.confident ? 3 : 2; s.fixed = 0;
      s.ivl = 0.5; s.anchor = e.t; s.due = e.t + MISS_DELAY; s.lastGrade = g;
      continue;
    }
    const gap = e.t - s.anchor;
    // Reviews taken on the earlier, shorter schedule still count.
    const spaced = first || e.t >= s.due || gap >= (e.legacy ? MISS_DELAY : Math.max(MISS_DELAY, s.ivl * 0.5 * DAY));
    if (g === "guess") {
      if (!spaced) continue;
      s.rung = Math.max(0, s.rung - 1);
      s.streak = Math.max(0, Math.min(s.streak, 1) - 0.5);
      s.ivl = 1; s.anchor = e.t; s.due = dueAfter(e.t, 1); s.lastGrade = g;
      continue;
    }
    s.right.add(e.id);
    if (!spaced) {
      // A solid answer soon after a guess in the same sitting earns a start.
      if (s.lastGrade === "guess" && !s.recover && s.streak < 0.5) { s.streak = 0.5; s.lastGrade = g; }
      continue;
    }
    if (first || (!s.reps && !s.lapses)) s.rung = START[g];
    else if (s.lastGrade === "miss") s.rung = Math.max(1, s.rung * 0.75) + (g === "unsure" ? 0 : 0.3);
    else {
      // Recalling well after the due date is stronger evidence.
      const late = s.ivl >= 2 && gap > s.ivl * 1.5 * DAY && g === "sure" ? 0.3 : 0;
      s.rung = Math.min(LADDER.length - 1, s.rung + GROW[g] + late);
    }
    s.reps++;
    s.streak = Math.min(MASTERED_AT + 1, s.streak + WEIGHT[g]);
    if (s.recover) { s.recover--; s.fixed++; }
    let days = interval(s.rung);
    if (s.recover) days = Math.min(days, s.fixed < 2 ? 3 : 7);
    s.ivl = spreadDays(c, days < 4 ? Math.round(days * 2) / 2 : days, s.reps);
    s.anchor = e.t; s.due = dueAfter(e.t, s.ivl); s.lastGrade = g;
  }
  return s;
}

const cache = new Map();
function memory(c) {
  const items = S().items, hit = cache.get(c.id);
  if (hit && c.qs.every((q, i) => hit.refs[i] === items[q] && hit.ns[i] === items[q]?.n)) return hit.m;
  const m = replay(c, history(c));
  cache.set(c.id, { refs: c.qs.map(q => items[q]), ns: c.qs.map(q => items[q]?.n), m });
  return m;
}

function baseCredit(streak) {
  if (streak <= 0) return 0;
  if (streak <= 1) return 0.5 * streak;
  if (streak <= 2) return 0.5 + 0.3 * (streak - 1);
  return Math.min(1, 0.8 + 0.2 * (streak - 2));
}

const EMPTY = Object.freeze({ n: 0, level: "new", credit: 0, due: Infinity, ivl: 0, streak: 0, lapses: 0, seen: {}, right: new Set() });

// Current standing of one concept, including fade when a review is long overdue.
export function standing(c, now = Date.now()) {
  if (typeof c === "string") c = concept(c);
  if (!c) return EMPTY;
  const m = memory(c);
  if (!m.n) return EMPTY;
  let credit = baseCredit(m.streak);
  if (m.recover) credit = Math.min(credit, 0.6);
  const overdue = (now - m.due) / DAY;
  const grace = Math.max(3, m.ivl * 0.5);
  let fade = 0;
  if (overdue > grace && credit > 0) {
    fade = Math.min(0.4, 0.4 * (overdue - grace) / Math.max(7, m.ivl * 2));
    credit *= 1 - fade;
  }
  let level = m.streak < 0.5 || (m.recover && m.streak < 1) ? "weak" : m.streak >= MASTERED_AT - 1e-9 ? "mastered" : m.streak >= RETAINED_AT - 1e-9 ? "retained" : "learning";
  const was = level;
  if (fade > 0.05 && (level === "retained" || level === "mastered")) level = "fading";
  return { ...m, level, was, credit, isDue: m.due <= now };
}

export function summarize(list = CONCEPTS, now = Date.now()) {
  const out = { total: list.length, seen: 0, weak: 0, learning: 0, retained: 0, mastered: 0, fading: 0, due: 0, readiness: 0 };
  let sum = 0;
  for (const c of list) {
    const s = standing(c, now);
    if (!s.n) continue;
    out.seen++; out[s.level]++; sum += s.credit;
    if (s.isDue) out.due++;
  }
  out.readiness = list.length ? sum / list.length : 0;
  return out;
}

export function byArea(now = Date.now()) {
  const groups = new Map();
  for (const c of CONCEPTS) {
    if (!groups.has(c.area)) groups.set(c.area, []);
    groups.get(c.area).push(c);
  }
  const keys = [...Object.keys(AREAS).filter(k => groups.has(k)), ...[...groups.keys()].filter(k => !AREAS[k])];
  return keys.map(area => ({ area, name: AREAS[area] || "Area " + area, concepts: groups.get(area), ...summarize(groups.get(area), now) }));
}

// Choose the next question for a concept. The first retry after a miss
// returns to the missed question. Otherwise an unseen sibling comes first,
// then the one answered longest ago.
export function nextQuestion(c, allowed = () => true, now = Date.now()) {
  const m = standing(c, now);
  const open = c.qs.filter(allowed);
  if (!open.length) return null;
  if (!m.n) return open[0];
  if (m.lastGrade === "miss" && open.includes(m.lastId)) return m.lastId;
  const rank = q => (q === m.lastId ? Infinity : m.seen[q] || 0);
  return open.slice().sort((a, b) => rank(a) - rank(b) || c.qs.indexOf(a) - c.qs.indexOf(b))[0];
}

// Reorder so neighbours come from different lessons and subject areas.
export function interleave(ids) {
  const left = ids.slice(), out = [];
  const unit = id => secKey(QUESTIONS[id])?.split("/")[0] || QUESTIONS[id]?.lesson;
  const area = id => conceptOf(id)?.area;
  while (left.length) {
    const prev = out.at(-1);
    let i = prev == null ? 0 : left.findIndex(id => unit(id) !== unit(prev) && (!area(id) || area(id) !== area(prev)));
    if (i < 0) i = left.findIndex(id => unit(id) !== unit(prev));
    out.push(left.splice(Math.max(0, i), 1)[0]);
  }
  return out;
}

// Blind spots on a concept's questions follow the concept, so a success on
// any sibling counts toward clearing them.
onReview((id, e) => {
  const c = conceptOf(id);
  if (!c) return;
  const m = memory(c);
  const clear = !m.recover;
  for (const q of c.qs) {
    const b = S().blind?.[q];
    if (b && !b.done) syncBlind(q, { k: m.fixed, clear, t: e.t });
  }
});
export function reconcileBlind() {
  for (const c of CONCEPTS) {
    if (!c.qs.some(q => S().blind?.[q] && !S().blind[q].done)) continue;
    const m = memory(c);
    if (m.n) for (const q of c.qs) syncBlind(q, { k: m.fixed, clear: !m.recover, t: m.last || Date.now() });
  }
}
