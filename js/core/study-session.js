// Build a route through the existing course, never a second progress ledger.
// Store stable references only after Start. Completion comes from real work.
import { S } from "./store.js?v=026efb1c50";
import { today } from "./util.js?v=026efb1c50";
import { LESSONS, ORDER, QUESTIONS } from "../../data/catalog.js?v=026efb1c50";
import { reviewSet, dueIds, onlyReached, readingProgress, courseOrder } from "./progress.js?v=026efb1c50";
import { get, canAsk } from "./srs.js?v=026efb1c50";
import { lessonTag } from "./names.js?v=026efb1c50";
// Reviews come out of the same 30 minutes as new reading. They get up to
// half the session, most at-risk first, and every session keeps at least one
// new lesson stop. Only a finished course fills the session with reviews.
export const SESSION_REVIEW = 15, SESSION_HEAVY = 20, SESSION_REVIEW_ONLY = 25;
const reviewMinutes = n => Math.ceil(n * 0.75);
import { studyMinutes, nextStep, pagesOf, plan, cpState, guidedSet, pendingCheck, pageIds, wrapPool } from "./flow.js?v=026efb1c50";

function stopsFor(lid) {
  const pages = pagesOf(lid);
  return plan(lid, pages, !!LESSONS[lid].prep).filter(s=>s.kind==="cp" || s.kind==="wrap");
}
function questionPool(lid,step) {
  return step.kind === "cp" ? step.pages.flatMap(s=>pageIds(lid,s))
    : wrapPool(lid,pagesOf(lid),!LESSONS[lid].includes);
}
function questions(lid,step) {
  return guidedSet(lid,step,questionPool(lid,step));
}

export function buildSession(now = Date.now(), { reviews = true } = {}) {
  const next = nextStep();
  const busy = new Set(next.step ? questions(next.lid,next.step) : []);
  const backlog = reviews ? dueIds(now, busy.size ? busy : null).length : 0;
  const max = !next.lid ? SESSION_REVIEW_ONLY : backlog > 2 * SESSION_REVIEW ? SESSION_HEAVY : SESSION_REVIEW;
  const review = backlog ? reviewSet({seen:busy, now, all:true, max}).map(id=>[id,get(id)?.n || 0]) : [];
  const stops = [];
  let minutes = reviewMinutes(review.length) + 3; // Leave room to explain one idea at the end.
  const order = courseOrder(), start = order.indexOf(next.lid);
  if(start >= 0) outer: for(const lid of order.slice(start)) {
    const {gap, pages} = readingProgress(lid);
    const focus = lid === next.lid && next.step;
    if (gap < 0 && !focus) continue;
    const steps = stopsFor(lid);
    for(const step of steps) {
      const current = focus && focus.key === step.key;
      if(!current && (gap < 0 || step.to < gap)) continue;
      const unread = step.pages.filter(k=>!S().lessons[lid]?.read.includes(k));
      if (!unread.length && !current) continue;
      const check = current ? next.left : step.size || 0;
      const cost = step.minutes && step.pages.length ? Math.max(1, Math.round((step.minutes - step.size) * unread.length / step.pages.length)) + check : studyMinutes(lid,unread.length,pages,check);
      // Prefer the closest whole topic. Mid-check is never a stopping point.
      if(stops.length && minutes >= 18 && Math.abs(30-minutes) <= Math.abs(30-minutes-cost)) break outer;
      stops.push({lid,key:step.key,end:step.pages.at(-1),minutes:cost});
      minutes+=cost;
      if (minutes >= 30 || lid==="gl19" || (current && next.kind==="resume" && gap>=0 && step.from>gap)) break outer;
    }
  }
  return {day:today(),review,stops,resume:next.kind==="resume",...(next.lid && backlog > max ? {later:backlog - max} : {})};
}

// Reviews still due once a session's own set is done.
export function moreReviews(saved, now = Date.now()) {
  if (!saved || reviewLeft(saved).length) return [];
  return reviewSet({seen:new Set(saved.review.map(r=>r[0])), now, all:true, max:SESSION_REVIEW});
}
export function extendSession(saved, now = Date.now()) {
  const more = moreReviews(saved, now);
  return {...saved, review:[...saved.review, ...more.map(id=>[id,get(id)?.n || 0])].slice(-200)};
}
// Leave unanswered reviews for another time and go on with the lessons.
export function skipReviews(saved) {
  const left = new Set(reviewLeft(saved));
  return {...saved, review:saved.review.filter(([id])=>!left.has(id))};
}
// Another round of new lessons after a finished session.
export function nextLessons(saved, now = Date.now()) {
  const { stops } = buildSession(now, {reviews:false});
  return stops.length ? {...saved, stops, resume:false} : null;
}

export function currentSession() {
  const saved = S().studySession;
  if (saved?.day!==today() || !Array.isArray(saved.review) || !Array.isArray(saved.stops) ||
      saved.review.length>200 || saved.stops.length>30) return null;
  if(!saved.review.every(r=>Array.isArray(r) && typeof r[0]==="string" && Object.hasOwn(QUESTIONS,r[0]) && Number.isSafeInteger(r[1]))) return null;
  if(!saved.stops.every(s=>s && ORDER.includes(s.lid) && Number.isInteger(s.minutes) && s.minutes>0 &&
    stopsFor(s.lid).some(t=>t.key===s.key && t.pages.at(-1)===s.end))) return null;
  return saved;
}

export function reviewLeft(saved) {
  if(!saved) return [];
  return onlyReached(saved.review.filter(([id,n])=>(get(id)?.n || 0) === n && canAsk(id)).map(([id])=>id));
}

export function sessionRows(saved) {
  const rows = [];
  if(saved.review.length) {
    const left = reviewLeft(saved).length;
    rows.push({label:"Recall",title:"Revisit due questions",minutes:reviewMinutes(saved.review.length),
      detail:left ? left + (left===1?" question":" questions")+" left · " + (saved.later ? "Most needed first, " + saved.later + " more for later" : "Missed topics first") : "Review set complete",
      href:"/session/review",done:!left});
  }
  for(const {lid,key,minutes} of saved.stops) {
    const step = stopsFor(lid).find(s=>s.key===key);
    const ls = S().lessons[lid];
    const unread = step.pages.filter(k=>!ls?.read.includes(k));
    // A second visit may have a live draft alongside a prior skip or score.
    // Validate it with the same page and timing rules as the lesson.
    const draft = ls?.checksInProgress?.[key] ? pendingCheck(lid,step,questionPool(lid,step)) : null;
    const page = !draft && pagesOf(lid).find(p=>p.id===unread[0]);
    const checked = step.kind === "cp" ? cpState(lid,key) : ls?.fin;
    const pending = draft?.left.length || (!page && !checked && step.size && questions(lid,step).length);
    const done = !page && !pending;
    const status = checked?.skip ? "Check skipped" : checked ? "Finished" : "Reading complete";
    const detail = page ? (page.title || page.label) : pending ? step.label+" · "+pending+(pending===1?" question":" questions")+(draft?" left":"") : status;
    rows.push({label:lessonTag(lid), title:step.title || LESSONS[lid].title, detail, minutes,
      lid,key,done,href:"/lesson/"+lid+"/"+(page?.id || key)});
  }
  // Return to an interrupted quiz before starting a fresh review set.
  if (saved.resume && saved.review.length && saved.stops.length) rows.splice(1,0,rows.shift());
  return rows;
}
