// Progress, eligibility and review queues.
import { get, isBlind, nextReviewAt, isDue, blindIds, DAY } from "./srs.js?v=026efb1c50";
import { LESSONS, QUESTIONS, TOPICS, ORDER, item, secKey } from "../../data/catalog.js?v=026efb1c50";
import PI from "../../data/pageindex.js?v=026efb1c50";
import { S } from "./store.js?v=026efb1c50";
import { CONCEPTS, conceptOf, unitConcepts, standing, summarize, nextQuestion, interleave } from "./mastery.js?v=026efb1c50";
export const allIds = () => Object.keys(QUESTIONS);
// Lesson practice waits for Finish page. Practice tests may sample ahead.
export function reachedSet() { const out = new Set();
  for (const [lid, ls] of Object.entries(S().lessons)) for (const sec of ls.read || []) out.add(lid + "/" + sec);
  return out; }
export function isReached(id, R = reachedSet()) {
  const k = secKey(QUESTIONS[id]);
  return !!k && R.has(k);
}
export function onlyReached(ids, R = reachedSet()) { return ids.filter((id) => isReached(id, R)); }
// Count only pages that are in the lesson today.
export function readingProgress(id, state = S()) {
  const pages = PI.lessons[id] || [];
  const saved = state.lessons[id]?.read;
  const read = new Set(Array.isArray(saved) ? saved : []);
  const gap = pages.findIndex(([key]) => !read.has(key));
  return {
    pages: pages.length,
    read: pages.filter(([key]) => read.has(key)).length,
    gap,
    done: pages.length > 0 && gap < 0
  };
}
// The latest answer was right, without guessing, and no blind spot is open.
export const isKnown = (id) => { const e = get(id)?.h?.at(-1); return !!e?.ok && e.c !== "guess" && !isBlind(id); };
export function stats(ids) {
  let seen = 0, known = 0, over = 0, blind = 0; const B = S().blind;
  for (const id of ids) {
    const b = B[id]; if (b && !b.done) { blind++; if (b.conf === "sure") over++; }
    if (get(id)?.n) seen++;
    if (isKnown(id)) known++;
  }
  return { total: ids.length, known, seen, over, blind };
}
export function topicIds(tid) { return Object.values(QUESTIONS).filter((q) => q.t === tid).map((q) => q.id); }
export function topicList() {
  // Both the topic list and each practice queue use catalog order.
  // Group once per visit instead of scanning every question for every row.
  const groups = new Map();
  for (const {id, t} of Object.values(QUESTIONS)) {
    if (!groups.has(t)) groups.set(t, []);
    groups.get(t).push(id);
  }
  return Object.values(TOPICS).filter(t => groups.has(t.id)).map(t => ({...t, ids:groups.get(t.id)}));
}
// Standing of a bank topic: from its core concepts when it has any,
// otherwise from the questions tried.
export function topicStanding(t, now = Date.now()) {
  const st = stats(t.ids);
  if (!st.seen) return { st, c: "unseen" };
  const seen = [...new Set(t.ids.map(conceptOf).filter(Boolean))].filter(k => standing(k, now).n);
  const sum = seen.length ? summarize(seen, now) : null;
  st.readiness = sum ? sum.readiness : st.known / st.seen;
  const c = st.over ? "over" : st.blind || sum?.weak ? "weak" : sum?.fading ? "fading" : sum && sum.mastered === sum.total ? "strong" : "building";
  return { st, c };
}

// ---------- Scheduled review ----------
// One question per due core concept, plus open blind spots from extra practice.
// A concept is reviewable once any of its pages has been read.
function conceptEntry(c, R, now, exclude) {
  const s = standing(c, now);
  if (!s.n) return null;
  const open = c.qs.filter(q => isReached(q, R));
  if (!open.length) return null;
  if (exclude && c.qs.some(q => exclude.has(q))) return null;
  const id = nextQuestion(c, q => open.includes(q), now), at = s.due;
  return { id, c, s, at, weak: s.recover > 0 || s.level === "weak" };
}
function schedule(now, exclude) {
  const R = reachedSet(), out = [];
  for (const c of CONCEPTS) { const e = conceptEntry(c, R, now, exclude); if (e) out.push(e); }
  for (const id of blindIds()) {
    if (conceptOf(id) || !Object.hasOwn(QUESTIONS, id) || !isReached(id, R) || exclude?.has(id)) continue;
    const it = get(id);
    if (it?.n) out.push({ id, at: it.due, weak: true, missed: !it.h?.at(-1)?.ok, confident: S().blind[id]?.conf === "sure", ivl: 0.5 });
  }
  return out;
}
// Most at risk first: a fresh miss, then fragile concepts, then whichever
// review is latest relative to its own interval. Concepts missed again and
// again rank lower so they can't crowd out everything else.
const urgency = (e, now) => {
  const late = (now - e.at) / DAY, s = e.s;
  const missed = s ? s.lastGrade === "miss" : e.missed;
  const confident = e.confident || (s?.confident && s.recover);
  const risk = missed ? 30 - 6 * Math.max(0, (s?.slips || 1) - 1) : e.weak ? 12 : s && s.streak < 2 ? 8 : 0;
  return risk + (confident ? 8 : 0) + (e.c ? 10 : 0) + Math.min(30, late / Math.max(2, s?.ivl || e.ivl || 1) * 12);
};
export function dueIds(now = Date.now(), exclude = null) {
  return schedule(now, exclude).filter(e => e.at <= now).sort((a, b) => urgency(b, now) - urgency(a, now) || a.at - b.at).map(e => e.id);
}
export const nextDue = (now = Date.now()) => Math.min(Infinity, ...schedule(now).map(e => e.at));
// When the concept behind a question (or the question itself) returns.
export function reviewAt(id, now = Date.now()) {
  const c = conceptOf(id);
  if (c) return conceptEntry(c, reachedSet(), now)?.at ?? standing(c, now).due;
  return isBlind(id) ? nextReviewAt([id]) : Infinity;
}
// Every question a review sitting could draw, for preloading.
export function reviewPool(now = Date.now()) {
  const R = reachedSet(), soon = now + DAY;
  const ids = new Set(blindList({ now }));
  for (const c of CONCEPTS) {
    const s = standing(c, now);
    if (s.n && s.due <= soon) for (const q of c.qs) if (isReached(q, R)) ids.add(q);
  }
  return [...ids];
}
// Core concepts on pages already read that haven't been checked yet.
export function uncheckedConcepts(list = CONCEPTS) {
  const R = reachedSet();
  return list.filter(c => R.has(c.page) && !standing(c).n);
}
export const lessonDone = id => readingProgress(id).done;
// The home page recommends the first unread unit. Inside a lesson, a
// student following a later stage can keep going in sequence.
export function followingLesson(id) {
  const i = ORDER.indexOf(id);
  return i < 0 ? null : ORDER[i + 1] || null;
}
// A student who chose a later starting point continues from there and is
// offered the skipped lessons afterward.
export function courseOrder() {
  const i = ORDER.indexOf(S().settings?.startAt);
  return i > 0 ? [...ORDER.slice(i), ...ORDER.slice(0, i)] : ORDER;
}
export function nextLesson() { for (const id of courseOrder()) { if (LESSONS[id] && !lessonDone(id)) return id; } return null; }
// A practice test can surface an unfinished topic. Show those misses in
// the overview, separately from the IDs eligible for scheduled practice.
export function blindSummary() {
  const reached = reachedSet(), review = [], unread = [];
  for (const id of blindIds()) {
    if (!Object.hasOwn(QUESTIONS,id)) continue;
    (isReached(id,reached) ? review : unread).push(id);
  }
  return {review, unread, total:review.length + unread.length};
}

// Open blind spots that exist in the question bank, Certain misses first. `ready` = only those whose 12-hour wait is over.
export function blindList({ ready = false, now = Date.now() } = {}) { const R = reachedSet();
  const open = blindIds().filter((id) => Object.hasOwn(QUESTIONS,id) && isReached(id, R));
  if (!ready) return open;
  const used = new Set(), out = [];
  for (const id of open) {
    const c = conceptOf(id);
    if (!c) { if (isDue(get(id), now)) out.push(id); continue; }
    if (used.has(c)) continue;
    used.add(c);
    const e = conceptEntry(c, R, now);
    if (e && e.at <= now) out.push(e.id);
  }
  return out; }
// Small reviews work the same way on the dashboard and on the missed
// lessons page. Recheck eligibility on every continuation (including when
// another tab has just submitted an answer). Never pad with a new item.
// The daily set grows with the backlog, up to a ceiling that fits one sitting.
export const REVIEW_SIZE = 5, REVIEW_MAX = 30;
export function reviewSize(backlog) {
  if (backlog <= 20) return backlog;
  return Math.min(REVIEW_MAX, Math.max(20, Math.ceil(backlog * 0.6)));
}
export function reviewSet({blindOnly=false, seen=new Set(), now=Date.now(), max=REVIEW_MAX, all=false} = {}) {
  const blocked = new Set([...seen].map(conceptOf).filter(Boolean));
  const ids = blindOnly ? blindList({ready:true, now}).filter(id => !seen.has(id) && !blocked.has(conceptOf(id)))
    : dueIds(now, seen.size ? seen : null);
  return interleave(ids.slice(0, all ? max : Math.min(max, reviewSize(ids.length))));
}
// Build a study queue: due first (most overdue), then a few new ones, with up to `blindMax` ready blind spots from
// anywhere in the course spread through it. Nothing in `exclude` (already answered this sitting) is ever repeated, and
// nothing from a page the learner hasn't reached is ever asked.
export function buildQueue(pool, { max = 20, newMax = S().settings.newPerSession, blindMax = 0, exclude = null, now = Date.now() } = {}) {
  const skip = (id) => exclude && exclude.has(id); const R = reachedSet();
  pool = pool.filter((id) => item(id) && isReached(id, R) && !skip(id));
  const due = pool.filter((id) => isDue(get(id), now)).sort((a, b) => get(a).due - get(b).due);
  const fresh = pool.filter((id) => !get(id) || !get(id).n);
  let q = due.slice(0, max);
  if (q.length < max) q = q.concat(fresh.slice(0, Math.min(newMax, max - q.length)));
  const inQ = new Set(q); const bl = blindMax ? blindList({ ready: true, now }).filter((id) => !inQ.has(id) && !skip(id)).slice(0, blindMax) : [];
  const queue = spread(q, bl);
  const selected = new Set(queue);
  return { queue, extra: [...due, ...fresh].filter((id) => !selected.has(id)), dueCount: due.length, newCount: fresh.length, blindCount: bl.length };
}
// Insert `b` evenly through `q` (first one after the second question), so blind spots never bunch at the start.
export function spread(q, b) { if (!b.length) return q; const out = q.slice(); const step = Math.max(2, Math.floor((q.length + b.length) / (b.length + 1)));
  b.forEach((id, k) => out.splice(Math.min(out.length, (k + 1) * step), 0, id)); return out; }
// Continuing a session never fills an empty set with questions still waiting.
export function nextChunk(pool, exclude, n = 10, now = Date.now()) {
  return buildQueue(pool, { max: n, newMax: n, exclude, now }).queue;
}
// ---------- Stage progress ----------
export const stageConcepts = n => n == null ? CONCEPTS : CONCEPTS.filter(c => c.stage === n);
export const unitMastery = (id, now) => summarize(unitConcepts(id), now);
// "checked" is separate from "read": every core concept in the unit has been tried.
export function unitChecked(id) {
  const list = unitConcepts(id);
  if (list.length) return list.every(c => standing(c).n > 0);
  const ls = S().lessons[id];
  return !!ls?.checked || Object.values(ls?.cp || {}).some(c => c?.done);
}
export function stageProgress(n) {
  const units = n == null ? ORDER : ORDER.filter(id => (LESSONS[id]?.stage || 1) === n);
  const done = units.filter(lessonDone);
  return { lessonsDone: done.length, lessonsChecked: done.filter(unitChecked).length, lessonsTotal: units.length };
}
