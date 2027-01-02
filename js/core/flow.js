// The unit plan is shared by Now, Contents, lessons and lesson review.
// Keys of teaching pages stay numeric so saved links survive a new route.
import { PATH, FIRST_LOOK, REVISIT, PRIOR_BLOCKS, PREVIOUS_PAGES } from "../../data/path.js?v=026efb1c50";
import { get, canAsk, isBlind } from "./srs.js?v=026efb1c50";
import { LESSONS, QUESTIONS, ORDER, secKey, lessonItems } from "../../data/catalog.js?v=026efb1c50";
import { practiceHome, reachedSet, isReached, stats, onlyReached, nextChunk } from "./progress.js?v=026efb1c50";
import { S, save } from "./store.js?v=026efb1c50";
import { conceptOf, unitConcepts, standing, nextQuestion, interleave } from "./mastery.js?v=026efb1c50";
import { dueIds } from "./progress.js?v=026efb1c50";
// Question ids by page key "lesson/sec", in bank order.
let BY = null; export function byPage() { if (BY) return BY; BY = {}; for (const q of Object.values(QUESTIONS)) { const k = secKey(q); if (k) (BY[k] ||= []).push(q.id); } return BY; }
export const pageIds = (lid, sid) => byPage()[lid + "/" + sid] || [];
// Optional three-question sessions respect the same page and review gates
// as the lesson itself. Manual route entry gets exactly the same filter.
export function skillPractice(skill) {
  const pool = onlyReached(skill.steps.flatMap(([key]) => pageIds(...key.split("/"))));
  return { pool, queue: nextChunk(pool, new Set(), 3) };
}
export const pageStats = (lid, sid) => stats(pageIds(lid, sid));
export const pageBlind = (lid, sid) => pageIds(lid, sid).filter((id) => isBlind(id)).length;
export const KC_SET = 15;
// Reuse the original pacing only for a student who already started a
// changed checkpoint. No rewriting answers, old links, or local progress.
function blocksFor(lid) {
  const prior = PRIOR_BLOCKS[lid], current = PATH[lid]?.blocks;
  if (!prior || !current) return current;
  const state = S().lessons[lid];
  const legacy = prior.some(([end,n],i) => {
    const key = end === "*" ? "wrap" : "check"+(i+1);
    const draft = state?.checksInProgress?.[key];
    const changed = end !== current[i]?.[0] || n !== current[i]?.[1];
    return changed && ((state?.cp?.[key]?.end === end) ||
      (draft?.size === n && (end === "*" || draft?.end === end)));
  });
  return legacy ? prior : current;
}
// Reserve roughly one minute per guided question and share the rest of
// the lesson estimate across the reading. This is only for planning.
export function studyMinutes(lid, count, total, questions) {
  const path = PATH[lid];
  const reading = Math.max(total, (path?.minutes || 15) - (path?.count || 0));
  return Math.max(1, Math.round(reading * count / total) + (questions || 0));
}
// Review units, which teach no new concept, get a short mixed set.
const RECAP = 5, CARRY = 10, STOP_MAX = 12, STOP_MIN = 2, PAGE_MIN = 3, SECOND = 0.2;
const pageOf = id => secKey(QUESTIONS[id]);
const preferred = new Set(Object.values(FIRST_LOOK || {}).flatMap(o => Object.values(o || {}).flat()));
const authoredFirst = ids => [...ids.filter(id => preferred.has(id)), ...ids.filter(id => !preferred.has(id))];

// The fixed guided questions for one stop: each core concept's primary
// question, one for every other substantive page, and a second question on
// some concepts while the stop has room.
const stopPlans = new Map();
function stopPlan(lid, pages) {
  const key = lid + ":" + pages.join(",");
  if (stopPlans.has(key)) return stopPlans.get(key);
  const here = new Set(pages.map(sid => lid + "/" + sid));
  const core = unitConcepts(lid).filter(c => here.has(c.page));
  const first = core.map(c => c.qs[0]);
  const covered = new Set(core.map(c => c.page)), doubled = new Set(), extra = [];
  const count = () => first.length + extra.length;
  const order = ORDER.indexOf(lid);
  // A sibling may reinforce a concept taught here or in an earlier lesson.
  const taught = c => c && !doubled.has(c) && (here.has(c.page) || ORDER.indexOf(c.unit) < order ||
    (c.unit === lid && pagesOf(lid).findIndex(p => lid + "/" + p.id === c.page) < pagesOf(lid).findIndex(p => p.id === pages[0])));
  for (const page of here) {
    if (covered.has(page) || count() >= STOP_MAX) continue;
    const ids = (byPage()[page] || []).filter(id => QUESTIONS[id].lesson === lid);
    if (ids.length < PAGE_MIN) continue;
    const sib = authoredFirst(ids.filter(id => taught(conceptOf(id))))[0];
    const id = sib || authoredFirst(ids.filter(id => !conceptOf(id)))[0];
    if (!id) continue;
    if (sib) doubled.add(conceptOf(sib));
    extra.push(id);
  }
  const target = Math.min(STOP_MAX, Math.max(STOP_MIN, first.length + Math.ceil(first.length * SECOND - 0.25)));
  for (const c of core) {
    if (count() >= target) break;
    if (doubled.has(c) || c.qs.length < 4) continue;
    const id = authoredFirst(c.qs.slice(1).filter(q => here.has(pageOf(q))))[0];
    if (id) { doubled.add(c); extra.push(id); }
  }
  const out = { core, first, extra };
  stopPlans.set(key, out);
  return out;
}
function stopSize(lid, pages, authored, last, hasCore) {
  if (hasCore) { const p = stopPlan(lid, pages); return p.first.length + p.extra.length; }
  if (lid === "gl19" || !authored) return 0;
  return Math.min(last ? RECAP : 3, authored);
}
export function plan(lid, sections, hasPrep) {
  const path = PATH[lid] || { count: KC_SET };
  // Skip a boundary whose page has moved or gone; keep its number so later keys hold.
  const blocks = blocksFor(lid) || [["*", path.count, ""]];
  const hasCore = unitConcepts(lid).length > 0;
  const steps = [];
  let from = 0;
  blocks.forEach(([end, authored, title], block) => {
    const last = block === blocks.length - 1;
    const to = last ? sections.length - 1 : sections.findIndex(s => s.id === end);
    if (!last && to < from) return;
    const pages = sections.slice(from, to + 1).map(s => s.id);
    const size = stopSize(lid, pages, authored, last, hasCore);
    const minutes = studyMinutes(lid, pages.length, sections.length, size);
    const common = { from, to, block, title, pages, minutes, questions:size };
    for (let si = from; si <= to; si++) {
      steps.push({ ...common, kind: "sec", si, key: String(si), label: sections[si].label });
    }
    if (last) {
      if (hasPrep) steps.push({ kind: "prep", key: "brief", label: "Briefing card" });
      steps.push({ ...common, kind: "wrap", key: "wrap", size, label: lid === "gl19" ? "Course debrief" : "Knowledge Check" });
    } else {
      const n = block + 1;
      const pool = pages.flatMap(sid => pageIds(lid, sid)).length;
      steps.push({ ...common, kind: "cp", key: "check" + n, n, pool, size, label: `Quick Check ${n}` });
    }
    from = to + 1;
  });
  return steps;
}
// All linked questions remain available on demand. Later applications
// return to their source pages for rereading and still need those pages open.
export function wrapPool(lid, sections, deep = false) {
  return [...new Set([...sections.flatMap(s => pageIds(lid, s.id)), ...lessonItems(lid, { deep }), ...(REVISIT[lid] || [])])];
}
// Save only the guided check in progress, separately from mastery. Returning
// to a half-finished check must not fill its answered slots with new questions.
// Revalidate the page, size and remaining IDs after curriculum or schedule changes.
export function pendingCheck(lid, step, pool, now = Date.now()) {
  const draft = S().lessons[lid]?.checksInProgress?.[step.key];
  // A draft keeps its own length, so checks begun under an earlier plan resume.
  if (!draft || draft.end !== step.pages.at(-1) || !Number.isInteger(draft.size) || draft.size > 60 ||
    !Array.isArray(draft.previous) || !Array.isArray(draft.left) ||
    !draft.previous.length || draft.previous.length + draft.left.length > Math.max(draft.size, step.size)) return null;
  const reached = reachedSet();
  // An answer the student already gave belongs to the original check,
  // even if we moved its question. Only ask new questions from today's pool.
  const valid = (id, answered=false) => QUESTIONS[id] && isReached(id, reached) &&
    (pool.includes(id) || (answered && step.pages.some(sid => PREVIOUS_PAGES[id] === lid + "/" + sid)));
  if (!draft.previous.every(r => valid(r?.id, true) && get(r.id)?.n && typeof r.ok === "boolean")) return null;
  const done = new Set(draft.previous.map(r => r.id));
  if (done.size !== draft.previous.length) return null;
  const left = [...new Set(draft.left)].filter(id => valid(id) && !done.has(id) && canAsk(id, now));
  return left.length ? { previous:draft.previous, left } : null;
}

// A draft is written only after a real response, never by previewing a check.
// Mark the last answer immediately, even if the tab closes before Finish.
export function trackCheck(lid, step, ids, draft = null) {
  const lesson = S().lessons[lid];
  const previous = draft?.previous || [];
  const left = new Set(ids);
  return {
    previous,
    onRecord(results) {
      left.delete(results.at(-1).id);
      if (left.size) {
        const partial = lesson.checksInProgress ||= {};
        partial[step.key] = { end:step.pages.at(-1), size:Math.max(step.size, previous.length + ids.length),
          previous:results.slice(), left:[...left], time:Date.now() };
      } else if (step.kind === "cp") {
        cpMark(lid, step.key, {done:1, n:results.length, ok:results.filter(r=>r.ok).length});
      } else {
        if (lesson.checksInProgress) delete lesson.checksInProgress[step.key];
        lesson.checked ||= Date.now();
        if (readingProgress(lid).done) finish(lid);
      }
      save(true);
    }
  };
}

// Core concepts this stop still owes the student. The wrap-up also collects
// concepts skipped at earlier stops in the same lesson.
export function owedConcepts(lid, step, now = Date.now()) {
  const R = reachedSet();
  const here = new Set(step.pages.map(sid => lid + "/" + sid));
  const owed = unitConcepts(lid).filter(c => R.has(c.page) && !standing(c, now).n);
  if (step.kind !== "wrap") return owed.filter(c => here.has(c.page));
  const own = owed.filter(c => here.has(c.page));
  return [...own, ...owed.filter(c => !here.has(c.page))].slice(0, Math.max(own.length, CARRY));
}

// The guided path checks every core concept taught since the last stop and
// most other pages. Earlier stops never draw later pages.
export function guidedSet(lid, step, pool, now = Date.now()) {
  const draft = pendingCheck(lid, step, pool, now);
  if (draft) return draft.left;
  const wrap = step.kind === "wrap";
  const R = reachedSet(), inPool = new Set(pool);
  const usable = id => inPool.has(id) && isReached(id, R) && canAsk(id, now);
  const mine = unitConcepts(lid);
  if (mine.length) {
    const { core: own, extra } = stopPlan(lid, step.pages);
    const owed = owedConcepts(lid, step, now);
    const core = owed.map(c => nextQuestion(c, usable, now)).filter(Boolean);
    // Follow-up questions belong to the first visit to this stop.
    const fresh = own.length ? owed.some(c => own.includes(c)) : !extra.some(id => get(id)?.n);
    const more = fresh ? extra.filter(id => usable(id) && !get(id)?.n && !core.includes(id)) : [];
    if (core.length || more.length) return [...core, ...more.slice(0, Math.max(0, Math.max(STOP_MAX, core.length) - core.length))];
    // Returning to a finished stop: only concepts that are due come back.
    return own.filter(c => standing(c, now).isDue).map(c => nextQuestion(c, usable, now)).filter(Boolean);
  }
  if (!step.size) return [];
  const here = new Set(step.pages.map(sid => lid + "/" + sid));

  const candidates = pick(pool, pool.length, { wrap, now });
  const allowed = new Set(candidates);
  // A review unit revisits concepts already met and mixes in due ones.
  const free = id => { const c = conceptOf(id); return !c || standing(c, now).n > 0; };
  const focus = (FIRST_LOOK[lid]?.[step.key] || []).filter(id => allowed.has(id) && !get(id)?.n && free(id));
  const local = candidates.filter(id => free(id) && (practiceHome(id) === lid || QUESTIONS[id].lesson === lid));
  const current = local.filter(id => here.has(secKey(QUESTIONS[id])));
  const due = wrap ? dueIds(now).filter(id => inPool.has(id) && conceptOf(id)).slice(0, Math.ceil(step.size / 2)) : [];
  const authored = local.filter(id => QUESTIONS[id].lesson === lid && !get(id)?.n);
  return interleave([...new Set([...due, ...focus, ...authored, ...current, ...local])].slice(0, step.size));
}
const last = (id) => { const it = get(id); const h = it && it.h; return h && h.length ? h[h.length - 1] : null; };
// Rank: quick checks prefer never-seen, then missed, then low confidence; the wrap-up prefers missed, then low confidence, then
// never-seen. Within a rank the pages take turns, so a check covers each page it draws from.
function score(id, wrap) { const it = get(id); if (!it || !it.n) return wrap ? 3 : 0; if (isBlind(id)) return wrap ? 0 : 1; const e = last(id); if (e && !e.ok) return wrap ? 0 : 1; const c = e && e.c; return c === "guess" ? (wrap ? 1 : 2) : c === "sure" ? 4 : wrap ? 2 : 3; }
// Use the same review gate and page rotation for lesson drills as for checks.
export function pickDrill(pool, n, exclude = null, now = Date.now()) {
  const ranked = pick(exclude ? pool.filter((id) => !exclude.has(id)) : pool, pool.length, { wrap: true, now });
  // Lead with unchecked and due concepts, one question each.
  const lead = [], used = new Set();
  for (const id of ranked) {
    const c = conceptOf(id);
    if (!c || used.has(c)) continue;
    const s = standing(c, now);
    if (!s.n || s.isDue) { used.add(c); lead.push(id); }
  }
  const rest = ranked.filter(id => !lead.includes(id));
  const recent = id => { const c = conceptOf(id); return c && now - (standing(c, now).last || 0) < 432e5; };
  return [...lead, ...rest.filter(id => !recent(id)), ...rest.filter(recent)].slice(0, n);
}
export function pick(pool, n, { wrap = false, now = Date.now() } = {}) {
  const R = reachedSet(); const ids = [...new Set(pool)].filter((id) => QUESTIONS[id] && isReached(id, R));
  const per = {}; ids.forEach((id) => (per[secKey(QUESTIONS[id])] ||= []).push(id)); const pos = {}; const order = Object.keys(per);
  for (const k of order) per[k].map((id, b) => [id, score(id, wrap), b]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).forEach(([id], p) => (pos[id] = p));
  const rank = (id) => [score(id, wrap), pos[id], order.indexOf(secKey(QUESTIONS[id]))];
  const sorted = ids.slice().sort((a, b) => { const A = rank(a), B = rank(b); return A[0] - B[0] || A[1] - B[1] || A[2] - B[2]; });
  return sorted.filter((id) => canAsk(id, now)).slice(0, n); }
export function cpState(lid, key) {
  const result = S().lessons[lid]?.cp?.[key];
  return result?.end === blocksFor(lid)?.[Number(key.slice(5)) - 1]?.[0] ? result || null : null;
}
export function cpMark(lid, key, v) {
  const ls = (S().lessons[lid] ||= { visited: 0, sec: 0, read: [] });
  // A legacy draft can be the only record of its original boundary.
  const end = blocksFor(lid)?.[Number(key.slice(5)) - 1]?.[0];
  if (ls.checksInProgress) delete ls.checksInProgress[key];
  const cp = (ls.cp ||= {});
  if (cp[key] && !cp[key].end) (ls.priorChecks ||= {})[key] = cp[key];
  cp[key] = { ...v, end, t: Date.now() };
  save();
}
export function finish(lid) {
  const ls = (S().lessons[lid] ||= { visited: 0, sec: 0, read: [] });
  if (ls.checksInProgress) delete ls.checksInProgress.wrap;
  ls.fin ||= Date.now();
  save();
}
import PI from "../../data/pageindex.js?v=026efb1c50";
import { nextLesson, readingProgress } from "./progress.js?v=026efb1c50";
export const pagesOf = (lid) => (PI.lessons[lid] || []).map(([id, label, title]) => ({ id, label, title }));
export const pageIndex = () => PI;
// A direct link to a reference page or practice set need not be where the
// student stopped reading. Keep an in-sequence page, otherwise fill the gap.
export function readingLink(lid, progress = readingProgress(lid)) {
  const root = `/lesson/${lid}`;
  const ls = S().lessons[lid];
  if (!ls) return root;
  const at = ls.at ?? ls.sec;
  const page = /^\d+$/.test(String(at)) ? Number(at) : -1;
  if (progress.done) return page >= 0 && page < progress.pages ? root : root + "/0";
  if (page >= 0 && page === progress.gap) return root;
  return root + "/" + progress.gap;
}

// A one-page visit to a later mission leaves the suggested route alone.
export function nextStep() {
  // Reading the last page already counts toward pages read. A wrap-up the
  // student actually started can still be resumed from Now and Course.
  const recent = Object.entries(S().lessons).filter(([id, ls]) => LESSONS[id] && ls?.checksInProgress)
    .flatMap(([id,ls]) => Object.entries(ls.checksInProgress).map(([key, check]) => ({id,key,time:check?.time})))
    .sort((a,b)=>b.time-a.time)[0];
  if (recent && !Object.values(S().lessons).some(ls=>ls?.visited > recent.time && ls !== S().lessons[recent.id])) {
    const { id, key } = recent;
    const pages = pagesOf(id), L = LESSONS[id];
    const step = plan(id, pages, !!L.prep).find(s => s.key === key && (s.kind === "cp" || s.kind === "wrap"));
    if (step) {
      const pool = step.kind === "wrap" ? wrapPool(id,pages,!L.includes) : step.pages.flatMap(s => pageIds(id,s));
      const draft = pendingCheck(id,step,pool);
      if (draft) return { lid:id, nRead:readingProgress(id).read, nPages:pages.length, kind:"resume",
        href:`/lesson/${id}/${key}`, step, left:draft.left.length };
    }
  }
  const lid = nextLesson();
  if (!lid) return { kind: "complete", href: "/notebook" };
  const p = readingProgress(lid);
  const lesson = { lid, nRead: p.read, nPages: p.pages };
  if (p.read) {
    const steps = plan(lid, pagesOf(lid), !!LESSONS[lid].prep);
    const cp = steps.find(s => s.kind === "cp" && s.to + 1 === p.gap && !cpState(lid, s.key));
    if (cp) {
      const left = guidedSet(lid, cp, cp.pages.flatMap(id => pageIds(lid, id))).length;
      if (left) return { ...lesson, kind: "cp", href: `/lesson/${lid}/${cp.key}`, step: cp, left };
    }
  }
  return { ...lesson, kind: p.read ? "continue" : "begin", href: readingLink(lid, p) };
}
