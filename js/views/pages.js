import { currentSession, reviewLeft } from "../core/study-session.js?v=1b8537ec57";
import { labReviews } from "../core/lab-reviews.js?v=1b8537ec57";
import { goBack } from "../core/navigation.js?v=1b8537ec57";
import { SKILLS, APPLICATIONS } from "../../data/skills.js?v=1b8537ec57";
import { studyInfo } from "./studyhelp.js?v=1b8537ec57";
import { drawing } from "./illustrations.js?v=1b8537ec57";
import { h, esc, pct, reviewTime, shuffle } from "../core/util.js?v=1b8537ec57";
import { get, nextReviewAt, blindIds } from "../core/srs.js?v=1b8537ec57";
import { STAGES, MODULES } from "../../data/course.js?v=1b8537ec57";
import { LESSONS, QUESTIONS, TOPICS, lessonItems, secKey } from "../../data/index.js?v=1b8537ec57";
import { allIds as allCourseIds, stats, classify, topicList, dueIds, nextDue, nextChunk, blindList, onlyReached } from "../core/progress.js?v=1b8537ec57";
import { session, practiceSet } from "./quiz.js?v=1b8537ec57";
import { nextStep, pagesOf, pageIds, wrapPool } from "../core/flow.js?v=1b8537ec57";
import { blindLesson } from "./blindlesson.js?v=1b8537ec57";
import { T5 } from "../core/today.js?v=1b8537ec57";
import { reachedSet, reviewSet } from "../core/progress.js?v=1b8537ec57";
import { recommendedReading, stageReading, BOOKS } from "../core/reading.js?v=1b8537ec57";
import { mountViz } from "../viz/index.js?v=1b8537ec57";
import { page, meter, foot } from "./layout.js?v=1b8537ec57";

// ---- Today's 5 and the scenario of the day (reachable from Tools) ----
// Up to 5 questions for today: blind spots that are ready, then due reviews, then new questions from pages you've read.
function todayQueue() { const ready = blindList({ ready: true }), due = dueIds(), pool = onlyReached(allCourseIds());
  const fresh = pool.filter((id) => !get(id) || !get(id).n);
  return [...new Set([...ready, ...due, ...shuffle(fresh)])].slice(0, T5.GOAL); }
export function today(host) { const q = todayQueue();
  if (!q.length) { const p = page(host), due = nextDue();
    p.innerHTML = `<section class="hero"><span class="label">Today's 5</span><h1>${Number.isFinite(due) ? "You’re caught up" : "Nothing to ask yet"}</h1><p>${Number.isFinite(due) ? `Next review ${reviewTime(due)}. Open another lesson page to unlock new questions.` : "Read a lesson page first. Today’s 5 only asks about pages you’ve opened."}</p><div class="btns mt"><a class="btn pri arrow" href="#/">Back to home</a></div></section>`; return; }
  return runSession(host, { queue: q, mode: "learn", title: "Today's 5", label: "Today's 5", onAnswer: () => T5.answered(), onExit: () => (location.hash = "#/") }); }
function runSession(host, opts) { const p = page(host); const s = session(p, { ...opts, onExit: opts.onExit || goBack }); return s; }
export function sessionReview(host) {
  const queue = reviewLeft(currentSession());
  const onExit = () => { location.hash = "#/session"; };
  if (!queue.length) { onExit(); return; }
  return runSession(host, { queue, mode:"review", title:"Today’s review", onExit });
}
export function review(host) { const due = dueIds(); const pool = onlyReached(allCourseIds());
  const seen = pool.filter((id) => get(id) && get(id).n).sort((a, b) => (get(a).ivl - get(b).ivl));
  if(!seen.length && !due.length){
    const p=page(host);
    p.innerHTML=`<section class="hero review-new">${drawing("radar")}<span class="label">Review${studyInfo()}</span><h1>Build your review list</h1><p>Answer a few questions in a lesson. They’ll return here for practice as your recall fades.</p>
      <div class="btns mt"><a class="btn pri arrow" href="${nextStep().href || "#/course"}">Go to your lesson</a><a class="btn" href="#/flight">Try Flight Lab</a></div></section>`;
    return;
  }
  return runSession(host, { queue: reviewSet(), more: seen => reviewSet({ seen }),
    mode: "review", title: "Review",
    intro: due.length ? "" : `Next review ${reviewTime(nextDue())}. You can keep studying new material in the meantime.`,
    onExit: () => (location.hash = "#/") }); }
// Every open blind spot whose 12-hour wait is over, Certain misses first.
// The Review blind spots lesson: reread the pages behind your blind spots, then answer only those (js/views/blindlesson.js).
export function blindspots(host, at) { return blindLesson(host, at); }
export function practice(host, id) {
  let ids, title;
  if (id.startsWith("mod-")) { const m = MODULES.find((x) => "mod-" + x.id === id); if (!m) return; ids = m.units.flatMap((u) => lessonItems(u)); title = m.title; }
  else { const L = LESSONS[id]; if (!L) return; ids = wrapPool(id, pagesOf(id), !L.includes); title = `${L.code} · ${L.title}`; }
  const p = page(host); return practiceSet(p, { ids, key: id, title, label: title, onExit: () => (location.hash = id.startsWith("mod-") ? "#/module/" + id.slice(4) : "#/lesson/" + id) }); }
export function drill(host, tid) { const t = TOPICS[tid]; const ids = onlyReached(topicList().find((x) => x.id === tid)?.ids || []);
  if (!ids.length) { const p = page(host); p.innerHTML = `<section class="hero"><span class="label">Drill</span><h1>${esc(t ? t.title : "Drill")}</h1><p>Open this topic's pages in ${esc(t && LESSONS[t.lesson] ? LESSONS[t.lesson].code : "its lesson")} first. Only pages you have read are asked.</p><div class="btns mt"><a class="btn pri arrow" href="#/lesson/${t ? t.lesson : ""}">Open the lesson</a></div></section>`; return; }
  const queue = nextChunk(ids, new Set(), 15);
  return runSession(host, { queue, more: (ex) => nextChunk(ids, ex), mode: "learn",
    title: t ? t.title : "Drill", label: `Drill · ${t ? t.title : ""}`,
    intro: queue.length ? "" : `Next review for this topic ${reviewTime(nextReviewAt(ids))}.`,
    onExit: () => (location.hash = "#/map") }); }
// Blind spots (#/map): only what you have studied. Topics you haven't started are never listed (a long list of "never seen"
// is stressful, not useful); instead one gentle "Up next" pointer. Topics that need another look come first, the rest is folded.
// Practical checks have their own evidence and clock. Keep them visible
// alongside weak lesson topics without adding them to the exam score.
function practicalReview(gaps){
  if(!gaps.length)return "";
  const row=r=>{
    const ready=r.due<=Date.now();
    const why=r.reason==="help"?"Used help":r.reason==="miss"?"Missed check":"Try again";
    return `<div>
      <div><span class="label">${why}</span><h3>${esc(r.name)}</h3>
      <a href="#/lesson/${r.page}">Review the lesson →</a></div>
      ${ready?`<a class="btn arrow" href="${r.href}">New example</a>`:
        `<span class="dim">Next check ${esc(reviewTime(r.due))}</span>`}
    </div>`;
  };
  return `<section class="recall-row practical-gaps">
    <div class="list-head"><h2>Flight Lab skills</h2><a href="#/flight/checks">All checks →</a></div>
    <p class="dim">Try these again on your own when they’re due. Your lesson scores stay separate.</p>
    ${gaps.slice(0,3).map(row).join("")}
    ${gaps.length>3?`<details><summary>${gaps.length-3} more</summary>
      <div class="recall-row">${gaps.slice(3).map(row).join("")}</div></details>`:""}
  </section>`;
}
export function map(host) {
  const {gaps}=labReviews();
  const p = page(host); const tl = topicList().filter((t) => LESSONS[t.lesson]); const rows = tl.map((t) => { const st = stats(t.ids); return { t, st, c: classify(t, st) }; }).filter((r) => r.st.seen);
  const by = (...cs) => rows.filter((r) => cs.includes(r.c));
  const tag = { over: "check first", weak: "revisit", fading: "refresh", strong: "strong", building: "building" };
  // A topic can span several pages, even in another lesson. Keep every
  // missed page reachable during the retry wait, with Certain misses first.
  const misses = new Map();
  for (const id of blindIds()) {
    const topic = QUESTIONS[id]?.t;
    if (!topic) continue;
    if (!misses.has(topic)) misses.set(topic, []);
    misses.get(topic).push(id);
  }
  function readings(t, category) {
    let ids = misses.get(t.id);
    // Overdue topics can need a refresher without having an open miss.
    if (!ids) {
      const seen = t.ids.filter(id => get(id)?.n);
      if (category === "fading") {
        ids = seen.filter(id => get(id).reps >= 2).sort((a,b) => get(a).due - get(b).due).slice(0,1);
      }
      if (!ids?.length) ids = seen.slice(0,1);
    }
    const pages = [];
    for (const key of new Set(ids.map(id => secKey(QUESTIONS[id])))) {
      if (!key) continue;
      const [lid, sid] = key.split("/");
      const page = pagesOf(lid).find(p => p.id === sid);
      if (page) pages.push({ key, code: LESSONS[lid].code, title: page.title || page.label });
    }
    return pages;
  }
  function tile({ t, c, st }) {
    const reread = c === "over" || c === "weak" || c === "fading";
    const [primary, ...more] = reread ? readings(t, c) : [];
    const href = reread ? "#/lesson/" + (primary?.key || t.lesson + "/0") : "#/drill/" + t.id;
    const code = esc(primary?.code || LESSONS[t.lesson].code);
    const cls = "tile " + (c === "weak" || c === "over" ? c : "");
    const content = `<span class="label">${code}${reread ? ' <span class="tile-read">Reread →</span>' : ""}</span>
      <span class="t">${esc(t.title)}</span>
      ${primary?.title && primary.title !== t.title ? `<span class="tile-section">${esc(primary.title)}</span>` : ""}
      ${st.over ? '<span class="tile-section">A miss you marked Certain.</span>' : ""}
      <span class="f"><span class="pct">${pct(st.readiness)}</span><span class="tag ${c === "over" ? "acc" : ""}">${tag[c]}</span></span>${meter(st.readiness)}`;
    if (!more.length) return `<a class="${cls}" href="${esc(href)}">${content}</a>`;
    return `<div class="${cls} tile-pages"><a class="tile-main" href="${esc(href)}">${content}</a>
      ${more.map(p => `<a class="tile-more" href="#/lesson/${esc(p.key)}">${esc(p.code)} · ${esc(p.title)} →</a>`).join("")}</div>`;
  }
  const need = by("over", "weak", "fading").sort((a, b) => ["over", "weak", "fading"].indexOf(a.c) - ["over", "weak", "fading"].indexOf(b.c)), good = by("building", "strong");
  const open = blindList(); const ns = nextStep(); const NL = ns.lid && LESSONS[ns.lid];
  const up = NL ? `<section class="card up-next" id="up-next"><span class="label">Up next</span><h3>${esc(NL.code)} · ${esc(NL.title)}</h3><div class="btns mt"><a class="btn ${rows.length ? "" : "pri "}arrow" href="${ns.href}">${ns.nRead ? "Continue" : "Begin"}</a></div></section>` : "";
  p.innerHTML = `<section class="hero review-new">${drawing("radar")}<span class="label">Blind spots${studyInfo("blind")}</span><h1>${need.length || open.length || gaps.length ? "A few things to revisit" : "How it's going"}</h1><p>${rows.length ? "This page shows the topics you've studied. Anything you missed shows up here, so you can go back to it before it fades." : gaps.length ? "Review the ideas behind these Flight Lab decisions before your next check." : "As you answer questions, this page shows what’s solid and what’s worth another look."}</p></section>
  ${open.length ? `<div class="card" id="blind-open"><div class="list-head" style="margin:0"><span class="label">Missed questions</span><span class="pct">${open.length}</span></div><p class="dim mt" style="font-size:16px">Reread the page anytime. The first retry opens 12 hours after a miss.</p><div class="btns mt"><a class="btn pri arrow" href="#/blindspots">Review blind spots</a><a class="btn ghost arrow" id="bs-guide" href="#/guide">Study guide</a></div></div>` : ""}
  ${practicalReview(gaps)}
  ${need.length ? `<section class="section-gap"><div class="list-head"><span class="label">Worth another look</span><span class="pct">${need.length}</span></div><div class="heat mt">${need.slice(0, 6).map(tile).join("")}</div>${need.length > 6 ? `<details class="more mt"><summary>${need.length - 6} more</summary><div class="heat mt">${need.slice(6).map(tile).join("")}</div></details>` : ""}</section>` : (rows.length && !gaps.length && !open.length ? `<div class="card"><h3>No open blind spots.</h3><p class="dim mt">Keep studying. Review will bring back questions as they come due.</p></div>` : "")}
  ${good.length ? `<section class="section-gap"><details class="more"><summary>Other topics studied · ${good.length} topic${good.length === 1 ? "" : "s"}</summary><div class="heat mt">${good.map(tile).join("")}</div></details></section>` : ""}
  ${up}${foot()}`;
}
// ---- Study guide (#/guide): what to read, from the FAA chapters behind the questions you missed, then a reading list for every stage ----
const lidOf = (code) => (Object.values(LESSONS).find((L) => L.code === code) || {}).id;
const ext = (r, txt) => (r.url ? `<a class="sg-open" href="${esc(r.url)}" target="_blank" rel="noopener">${txt || "Open"} ↗</a>` : "");
// Optional three-question sessions respect the same page and review gates
// as the lesson itself. Manual route entry gets exactly the same filter.
function skillPractice(skill) {
  const pool = onlyReached(skill.steps.flatMap(([key]) => pageIds(...key.split("/"))));
  return { pool, queue: nextChunk(pool, new Set(), 3) };
}
export function guide(host, key, practice) {
  const skill = SKILLS.find(s => s.id === key);
  if (skill && practice) {
    const {pool, queue} = skillPractice(skill);
    const intro = pool.length ? `Next review ${reviewTime(nextReviewAt(pool))}.` : "Read a page on this topic first.";
    return runSession(host, { queue, intro, title:skill.title, label:skill.title, mode:"learn",
      endButtons: () => h("div",{class:"btns mt"},h("a",{class:"btn pri arrow",href:"#/guide/"+skill.id},"Back to study guide")),
      onExit: () => { location.hash = "#/guide/" + skill.id; }
    });
  }
  const p = page(host);
  const rec = recommendedReading().slice(0, 8);
  const recRow = r => {
    const n = r.weakCount, lc = r.lessons.slice(0, 3);
    const [lid] = r.page?.split("/") || [];
    const l1 = lid || lidOf(lc[0]);
    return `<li class="sg-row"><div class="sg-main"><span class="sg-ch">${esc(r.chapter)}</span><span class="sg-t">${esc(r.title)}</span>
      <span class="sg-why">${n} question${n === 1 ? "" : "s"} to review${lc.length ? " · " + lc.map(esc).join(", ") : ""}</span></div>
      <div class="sg-act">${ext(r, "Read")}${l1 ? `<a class="sg-open" href="#/lesson/${esc(r.page || l1)}">Open ${esc(LESSONS[l1].code)}</a>` : ""}</div></li>`;
  };
  const listRow = r => `<li class="sg-row"><div class="sg-main"><span class="sg-ch">${esc(r.chapter)}</span><span class="sg-t">${esc(r.title)}</span><span class="sg-why">${r.lessons.slice(0, 6).map(esc).join(", ")}</span></div><div class="sg-act">${ext(r)}</div></li>`;
  p.innerHTML = `<section class="hero"><span class="label">Study guide</span><h1>What to study</h1>
    <p>Choose a skill for a short lesson path, or return to a page you found tricky. You can read at any time.</p></section>
    <section class="skill-find">
      <label for="study-skill" class="label">Find a skill</label>
      <select id="study-skill"><option value="">Choose a topic</option>${SKILLS.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join("")}</select>
      <div id="skill-steps" aria-live="polite"></div>
    </section>
    <section class="section-gap" id="sg-rec"><div class="list-head"><span class="label">Recommended for you</span></div>
    ${rec.length ? `<ul class="sg-list mt">${rec.map(recRow).join("")}</ul><div class="btns mt"><a class="btn arrow" href="#/blindspots">Review blind spots</a></div>` : `<p class="dim mt" id="sg-none">Chapters for missed or uncertain answers will appear here.</p>`}</section>
    <section class="section-gap"><div class="list-head"><span class="label">Reading by stage</span></div>
    ${STAGES.map(s => {
      const rs = stageReading(s);
      return rs.length ? `<details class="check-pages sg-stage" id="sg-${s.id}"><summary>${esc(s.title)}</summary><ul class="sg-list">${rs.map(listRow).join("")}</ul></details>` : "";
    }).join("")}
    <details class="check-pages sg-sources"><summary>About these references</summary>
      <p>The skills follow the knowledge areas in <a href="https://www.law.cornell.edu/cfr/text/14/61.105" target="_blank" rel="noopener">14 CFR 61.105 ↗</a>. Exercises are original study examples. For aircraft limits and procedures, use the approved handbook and supplements for the airplane you fly.</p>
      ${["PHAK","AFH","AWH","IFH","RMH","AIM","CFR"].map(b => `<p><b>${b}</b> ${esc(BOOKS[b])}</p>`).join("")}</details></section>${foot()}`;
  const select = p.querySelector("#study-skill");
  const target = p.querySelector("#skill-steps");
  function renderSteps(s) {
    if (!s) { target.replaceChildren(); return; }
    const {pool,queue} = skillPractice(s);
    const [activity, name] = APPLICATIONS[s.id];
    target.innerHTML = `<h3>${esc(s.task)}</h3>
      <ol>${s.steps.map(([link, label], i) => `<li><a href="#/lesson/${link}"><span>0${i+1}</span>${esc(label)}<span aria-hidden="true">→</span></a></li>`).join("")}</ol>
      <a class="skill-application" href="#/${activity}"><span>Try it</span> ${esc(name)} <span aria-hidden="true">→</span></a>
      ${queue.length ? `<a class="btn arrow" href="#/guide/${s.id}/practice">Try ${queue.length} question${queue.length === 1 ? "" : "s"}</a>` :
        `<p class="dim">${pool.length ? `Next review ${reviewTime(nextReviewAt(pool))}.` : "After you read a page, you can try a few questions here."}</p>`}`;
  }
  select.value = skill?.id || "";
  select.onchange = () => {
    const s = SKILLS.find(s => s.id === select.value);
    history.replaceState(history.state, "", "#/guide"+(s ? "/"+s.id : ""));
    renderSteps(s);
  };
  renderSteps(skill);
}
