// Prepare the question sets before swapping the current view out.
import { studyInfo } from "./studyhelp.js?v=c2f8d58401";
import { drawing } from "./illustrations.js?v=c2f8d58401";
import { currentSession, reviewLeft } from "../core/study-session.js?v=c2f8d58401";
import { goBack } from "../core/navigation.js?v=c2f8d58401";
import { SKILLS } from "../../data/skills.js?v=c2f8d58401";
import { h, esc, reviewTime, shuffle } from "../core/util.js?v=c2f8d58401";
import { navigate } from "../core/route.js?v=c2f8d58401";
import { get, nextReviewAt } from "../core/srs.js?v=c2f8d58401";
import { MODULES } from "../../data/course.js?v=c2f8d58401";
import { QUESTIONS, LESSONS, TOPICS, lessonItems, secKey } from "../../data/catalog.js?v=c2f8d58401";
import { allIds as allCourseIds, blindSummary, buildQueue, topicIds, dueIds, nextDue, nextChunk, blindList, onlyReached, reviewSet } from "../core/progress.js?v=c2f8d58401";
import { reviewPool, uncheckedConcepts } from "../core/progress.js?v=c2f8d58401";
import { conceptOf, interleave } from "../core/mastery.js?v=c2f8d58401";
import { prepareQuiz } from "./practice.js?v=c2f8d58401";
import { nextStep, pagesOf, wrapPool, skillPractice } from "../core/flow.js?v=c2f8d58401";
import { T5 } from "../core/today.js?v=c2f8d58401";
import { page } from "./layout.js?v=c2f8d58401";

async function prepareSession(opts, pool = opts.queue) {
  const { session } = await prepareQuiz(pool);
  return host => session(page(host), { ...opts, onExit: opts.onExit || goBack });
}

// Up to 5 for today: ready blind spots, then due reviews, then new items from pages you've read.
export function prepareToday() {
  const due = dueIds();
  const gaps = uncheckedConcepts().map(c => c.qs[0]);
  const fresh = onlyReached(allCourseIds()).filter(id => !get(id)?.n && !conceptOf(id));
  const queue = interleave([...new Set([...due, ...gaps, ...shuffle(fresh)])].slice(0, T5.GOAL));
  if (!queue.length) return host => {
    const next = nextDue();
    const lesson = nextStep();
    page(host).innerHTML = `<section class="hero"><span class="label">Quick practice</span><h1>${Number.isFinite(next) ? "You’re caught up" : "Nothing to ask yet"}</h1><p>${Number.isFinite(next) ? `Next review ${reviewTime(next)}. Finish another reading for more practice.` : "Select <strong>Finish page</strong> at the end of a reading to unlock its questions."}</p><div class="btns mt"><a class="btn pri arrow" href="${lesson.href || "/course"}">${lesson.lid ? "Go to your lesson" : "View course"}</a></div></section>`;
  };
  return prepareSession({ queue, mode:"learn", title:"Quick practice", label:"Quick practice",
    onAnswer: () => T5.answered(), onExit: () => navigate("/") });
}

export function prepareSessionReview() {
  const queue = reviewLeft(currentSession());
  const onExit = () => navigate("/session");
  if (!queue.length) return () => { onExit(); };
  return prepareSession({ queue, mode:"review", title:"Today’s review", onExit });
}

export function prepareReviewQuestions() {
  const due = dueIds(), queue = reviewSet();
  const attempted = onlyReached(allCourseIds()).filter(id => get(id)?.n);
  if (!attempted.length && !queue.length) return host => {
    if (blindSummary().unread.length) {
      page(host).innerHTML = `<section class="hero review-new"><span class="label">Review${studyInfo()}</span><h1>Read before review</h1><p>Finish the pages behind the questions you missed.</p><div class="btns mt"><a class="btn pri arrow" href="/blindspots">See the readings</a></div></section>`;
      return;
    }
    page(host).innerHTML = `<section class="hero review-new">${drawing("radar")}<span class="label">Review${studyInfo()}</span><h1>Build your review list</h1><p>Answer a few questions in a lesson. They’ll return here for practice as your recall fades.</p>
      <div class="btns mt"><a class="btn pri arrow" href="${nextStep().href || "/course"}">Go to your lesson</a><a class="btn" href="/flight">Try Flight Lab</a></div></section>`;
  };
  // A waiting item can become due while the student works through this set.
  const pool = new Set([...reviewPool(), ...queue]);
  return prepareSession({ queue, more: seen => reviewSet({seen}).filter(id => pool.has(id)),
    mode:"review", title:"Review",
    intro: due.length ? "" : `Next review ${reviewTime(nextDue())}. You can keep studying new material in the meantime.`,
    onExit: () => navigate("/review") }, pool);
}

// Core topics on pages already read that were never checked.
export function prepareCatchUp() {
  const next = (seen = new Set()) => interleave(uncheckedConcepts().map(c => c.qs[0]).filter(id => !seen.has(id)).slice(0, 10));
  const all = uncheckedConcepts().map(c => c.qs[0]);
  return prepareSession({ queue: next(), more: next, mode:"learn", optionalConfidence:false, title:"Check what you’ve read",
    intro: "You’ve checked every core topic on the pages you’ve read.", onExit: () => navigate("/review") }, all);
}

export async function preparePractice(id) {
  let pool, title;
  if (id === "core-gaps") return prepareCatchUp();
  if (id.startsWith("mod-")) {
    const module = MODULES.find(x => "mod-" + x.id === id);
    if (!module) return () => navigate("/course", {replace:true});
    pool = module.units.flatMap(u => lessonItems(u));
    title = module.title;
  } else {
    if (!Object.hasOwn(LESSONS,id)) return () => navigate("/course", {replace:true});
    const lesson = LESSONS[id];
    pool = wrapPool(id, pagesOf(id), !lesson.includes);
    title = lesson.title;
  }
  // Keep going uses the whole pool. The first queue can also pull in up to
  // three ready blind spots from other lessons. Build that queue only once.
  const ids = onlyReached([...new Set(pool)]);
  const { queue } = buildQueue(ids, {max:20, blindMax:3});
  const { practiceSet } = await prepareQuiz([...ids, ...queue]);
  return host => practiceSet(page(host), { ids, queue, key:id, title, label:title,
    onExit: () => navigate(id.startsWith("mod-") ? "/module/" + id.slice(4) : "/lesson/" + id) });
}

export function prepareDrill(tid) {
  const t = Object.hasOwn(TOPICS,tid) ? TOPICS[tid] : null;
  const topic = topicIds(tid), ids = onlyReached(topic);
  if (!ids.length) return host => {
    const first = blindSummary().unread.find(id=>topic.includes(id)) || topic[0];
    const key = first && secKey(QUESTIONS[first]);
    const lesson = key && LESSONS[key.split("/")[0]];
    page(host).innerHTML = `<section class="hero"><span class="label">Drill</span><h1>${esc(t ? t.title : "Drill")}</h1><p>${lesson ? `Choose <strong>Finish page</strong> after reading this topic in ${esc(lesson.title)}.` : "Choose a lesson to start practicing."}</p><div class="btns mt"><a class="btn pri arrow" href="${lesson ? "/lesson/" + key : "/course"}">${lesson ? "Open the lesson" : "View course"}</a></div></section>`;
  };
  const queue = nextChunk(ids, new Set(), 15);
  return prepareSession({ queue, more: ex => nextChunk(ids, ex), mode:"learn",
    title: t ? t.title : "Drill", label: `Drill · ${t ? t.title : ""}`,
    intro: queue.length ? "" : `Next review for this topic ${reviewTime(nextReviewAt(ids))}.`,
    onExit: () => navigate("/map") }, ids);
}

export function prepareSkillQuiz(key) {
  const skill = SKILLS.find(s => s.id === key);
  if (!skill) return () => navigate("/guide", {replace:true});
  const {pool, queue} = skillPractice(skill);
  const intro = pool.length ? `Next review ${reviewTime(nextReviewAt(pool))}.` : "Use Finish page at the end of a reading on this topic first.";
  return prepareSession({ queue, intro, title:skill.title, label:skill.title, mode:"learn",
    endButtons: () => h("div",{class:"btns mt"},h("a",{class:"btn pri arrow",href:"/guide/"+skill.id},"Back to study guide")),
    onExit: () => navigate("/guide/" + skill.id)
  });
}
