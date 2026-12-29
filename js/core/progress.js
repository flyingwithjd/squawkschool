// Mastery, readiness and blind-spot analytics, all derived from per-item SRS state.
import { get, isBlind, nextReviewAt, level, isDue, readyW, blindIds, DAY } from "./srs.js?v=9f2f476199";
import { LESSONS, QUESTIONS, TOPICS, ORDER, item, lessonItems, secKey } from "../../data/catalog.js?v=9f2f476199";
import { REVISIT, PREVIOUS_PAGES } from "../../data/path.js?v=9f2f476199";
import PI from "../../data/pageindex.js?v=9f2f476199";
import { S, migrate } from "./store.js?v=9f2f476199";
export const allIds = () => Object.keys(QUESTIONS);
// Lesson practice waits for Finish page. Practice tests may sample ahead.
// A page is reached once the student finishes it in the lesson (lessons[id].read, kept since the first version) or, for progress saved
// before this rule existed, granted once by the migration below (S().reach["lesson/sec"] = time).
export function reachedSet() { const s = S(), out = new Set(Object.keys(s.reach || {}));
  for (const [lid, ls] of Object.entries(s.lessons || {})) for (const sec of (ls && ls.read) || []) out.add(lid + "/" + sec);
  return out; }
export function isReached(id, R = reachedSet()) {
  const k = secKey(QUESTIONS[id]);
  if (!k) return false;
  if (R.has(k)) return true;
  // Existing learners keep the exact review they scheduled. This never
  // marks its new teaching page read or exposes other questions on it.
  const old = PREVIOUS_PAGES[id];
  return !!old && R.has(old) && S().priorReviews?.[id] === old && !!get(id)?.n;
}
export function onlyReached(ids, R = reachedSet()) { return ids.filter((id) => isReached(id, R)); }
// A historical page count or a visit to a wrap-up cannot tell us which
// pages are still missing after a course revision or an import.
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
// Older progress: every page behind a question already answered, and every page of a lesson already finished, counts as reached.
migrate((s) => {
  if (s.reachInit) return;
  s.reach ||= {};
  const now = Date.now();
  const give = q => {
    const k = PREVIOUS_PAGES[q.id] || secKey(q);
    if (k && !s.reach[k]) s.reach[k] = now;
  };
  for (const [id, it] of Object.entries(s.items || {})) if (it && it.n && QUESTIONS[id]) give(QUESTIONS[id]);
  // Early exports used different page IDs. Preserve access to the questions
  // in those completed units, separately from which current pages need reading.
  for (const [lid, ls] of Object.entries(s.lessons || {})) {
    if (LESSONS[lid] && ls?.total && Array.isArray(ls.read) && new Set(ls.read).size >= ls.total) {
      for (const id of lessonItems(lid)) give(QUESTIONS[id]);
    }
  }
  s.reachInit = 1; });
// Readiness counts known items. Coverage counts every question attempted.
// `over` counts open blind spots that were missed while marked Certain.
export function stats(ids, now = Date.now()) {
  let seen = 0, R = 0, ok = 0, n = 0, due = 0, over = 0, lapses = 0, mastered = 0, blind = 0; const lv = [0, 0, 0, 0, 0]; const B = S().blind || {};
  for (const id of ids) { const it = get(id); const l = isBlind(id) ? 1 : level(it); lv[l]++; const b = B[id]; if (b && !b.done) { blind++; if (b.conf === "sure") over++; }
    if (it && it.n) { seen++; n += it.n; ok += it.ok; lapses += it.lapses; if (isDue(it, now)) due++; if (l === 4) mastered++; } if (isKnown(id)) R++; }
  const total = ids.length;
  return { total, known: R, seen, due, over, blind, lapses, mastered, levels: lv, readiness: total ? R / total : 0, coverage: total ? seen / total : 0, acc: n ? ok / n : null, attempts: n };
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
export const lessonStats = (id) => stats(lessonItems(id));
// Blind spots already require spaced successes to clear. Once cleared, historical
// misses are useful for the record but must not keep sending someone to reread.
export function classify(t, st = stats(t.ids)) {
  if (!st.seen) return "unseen";
  if (st.over) return "over";
  if (st.blind) return "weak";
  const fading = t.ids.some((id) => { const it = get(id); return it && it.reps >= 2 && Date.now() - it.due > 2 * DAY; });
  if (fading) return "fading";
  // A first Certain answer can earn readiness. A strong topic also needs recall
  // on a later review (reps excludes early successes).
  if (st.readiness >= 0.8 && st.coverage >= 0.9 &&
      t.ids.filter(id => get(id)?.reps >= 2 && isKnown(id)).length >= st.total * 0.8) return "strong";
  return "building";
}
export function dueIds(now = Date.now()) { const R = reachedSet(); return allIds().filter((id) => isDue(get(id), now) && isReached(id, R)).sort((a, b) => get(a).due - get(b).due); }
export const nextDue = () => nextReviewAt(onlyReached(allIds()));
export const lessonDone = id => readingProgress(id).done;
// The home page recommends the first unread unit. Inside a lesson, a
// student following a later stage can keep going in sequence.
export function followingLesson(id) {
  const i = ORDER.indexOf(id);
  return i < 0 ? null : ORDER[i + 1] || null;
}
export function nextLesson() { for (const id of ORDER) { if (LESSONS[id] && !lessonDone(id)) return id; } return null; }
export function weakest(k = 3) {
  return topicList().map((t) => { const st = stats(t.ids); return { t, st, c: classify(t, st) }; }).filter((x) => x.st.seen && ["weak", "over", "fading", "building"].includes(x.c))
    .sort((a, b) => score(a) - score(b)).slice(0, k);
  function score(x) { const pri = { over: -1, weak: 0, fading: 0.3, building: 0.6 }[x.c]; return pri + x.st.readiness * 0.4; }
}
// Preserve an existing review through a page move. A new exam response on
// its own must not unlock a page the student hasn't finished.
migrate(state => {
  if (state.priorReviews) return;
  const reached = reachedSet();
  state.priorReviews = Object.fromEntries(Object.entries(PREVIOUS_PAGES)
    .filter(([id, page]) => reached.has(page) && state.items[id]?.n));
});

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
  return blindIds().filter((id) => Object.hasOwn(QUESTIONS,id) && isReached(id, R) && (!ready || !get(id) || get(id).due <= now)); }
// Small reviews work the same way on the dashboard and on the missed
// lessons page. Recheck eligibility on every continuation (including when
// another tab has just submitted an answer). Never pad with a new item.
export const REVIEW_SIZE = 5;
export function reviewSet({blindOnly=false, seen=new Set(), now=Date.now()} = {}) {
  const priority = blindList({ready:true, now});
  const ids = blindOnly ? priority : [...new Set([...priority, ...dueIds(now)])];
  return ids.filter(id => !seen.has(id)).slice(0, REVIEW_SIZE);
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
export { item };
// ---------- Stage progress (Now and Course) ----------
// Every unit whose stage is n (module units take their parent's stage), so Stage 1 counts all 26 of its units.
export function stageUnits(n) { return Object.keys(LESSONS).filter((id) => (LESSONS[id].stage || 1) === n); }
// A question keeps its schedule when its primary practice home changes.
// Give later applications (e.g. gyro failures in the instrument mission)
// one primary practice home. Preserve the original home of an item already
// answered before this route was introduced, including imported saves.
const later = new Map(Object.entries(REVISIT).flatMap(([unit, ids]) => ids.map(id => [id, unit])));
migrate(s => {
  if (s.practiceKept) return;
  s.practiceKept = Object.fromEntries([...later.keys()].filter(id => s.items?.[id]?.n).map(id => [id, true]));
});
export function practiceHome(id) {
  return (!S().practiceKept?.[id] && later.get(id)) || QUESTIONS[id]?.lesson;
}
export function stageQIds(n) {
  const units = new Set(stageUnits(n));
  return allIds().filter(id => units.has(practiceHome(id)));
}
function startedL(id) {
  return lessonDone(id) || lessonItems(id, { deep: false }).some(q => get(q)?.n);
}
// Known = latest answer was correct and Certain (full readiness credit).
export const isKnown = (id) => !isBlind(id) && readyW(get(id)) === 1;
// A full-bank score counts each item once. An early voluntary attempt
// on a later application counts without unlocking the rest of that unit.
export function stageProgress(n) {
  // The final review recaps all stages, including the earlier missions.
  const units = n == null ? ORDER : stageUnits(n);
  const ids = n == null ? allIds() : stageQIds(n);
  const started = new Set(units.filter(startedL));
  const studied = ids.filter(id => started.has(practiceHome(id)) || get(id)?.n);
  let answered = 0, mastered = 0; for (const id of ids) { const it = get(id); if (it && it.n) answered++; if (isKnown(id)) mastered++; }
  const studiedStats = stats(studied);
  return { lessonsDone: units.filter((id) => lessonDone(id)).length, lessonsTotal: units.length, studiedReadiness: studied.length ? studiedStats.readiness : null, studiedTotal: studied.length, studiedKnown: studiedStats.known,
    answered, mastered, total: ids.length, readiness: stats(ids).readiness }; }
