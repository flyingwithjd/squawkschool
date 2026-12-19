import { visitState, goBack, readingBookmark } from "../core/navigation.js?v=e1feb68ba6";
import { upcoming, entryTarget } from "../core/study.js?v=e1feb68ba6";
import { icon } from "./study-tools.js?v=e1feb68ba6";
import { SKILLS, APPLICATIONS } from "../../data/skills.js?v=e1feb68ba6";
import { PATH } from "../../data/path.js?v=e1feb68ba6";
import { studyInfo, readinessRule, blindRule, openStudyDialog } from "./studyhelp.js?v=e1feb68ba6";
import { validCircuit, decisionCount } from "../core/circuit.js?v=e1feb68ba6";
import { drawing, horizon, rose } from "./illustrations.js?v=e1feb68ba6";
import { h, esc, pct, reviewTime, toast, download, shuffle } from "../core/util.js?v=e1feb68ba6";
import { S, save, exportJSON, importJSON, reset, saveFailed } from "../core/store.js?v=e1feb68ba6";
import { get, nextReviewAt, blindIds } from "../core/srs.js?v=e1feb68ba6";
import { STAGES, MODULES, SUBJECTS, MISSIONS } from "../../data/course.js?v=e1feb68ba6";
import { LESSONS, QUESTIONS, TOPICS, ORDER, lessonItems, secKey } from "../../data/index.js?v=e1feb68ba6";
import { allIds as allCourseIds, readingProgress, stageProgress, stats, classify, topicList, dueIds, nextDue, nextChunk, lessonDone, blindList, onlyReached } from "../core/progress.js?v=e1feb68ba6";
import { session, practiceSet } from "./quiz.js?v=e1feb68ba6";
import { nextStep, readingLink, pagesOf, pageIndex, pageIds, wrapPool } from "../core/flow.js?v=e1feb68ba6";
import { blindLesson } from "./blindlesson.js?v=e1feb68ba6";
import { G, term } from "../core/rich.js?v=e1feb68ba6";
import { T5 } from "../core/today.js?v=e1feb68ba6";
import { ktHistory, ktDay } from "../core/kthist.js?v=e1feb68ba6";
import { reachedSet, reviewSet, REVIEW_SIZE } from "../core/progress.js?v=e1feb68ba6";
import { recommendedReading, stageReading, BOOKS } from "../core/reading.js?v=e1feb68ba6";
import { mountViz } from "../viz/index.js?v=e1feb68ba6";
const page = (host) => { const p = h("div", { class: "page" }); host.append(p); return p; };
const meter = (x, big) => `<div class="meter${big ? " big" : ""}"><i style="width:${x * 100}%"></i></div>`;
const curStage = (lesson = nextStep().lid) => STAGES.find(s => s.n === (LESSONS[lesson]?.stage || 4)) || STAGES[0];
const foot = () => `<div class="footer">Squawk School is a study aid for ground training. It does not replace instruction from an authorized instructor, the FAA handbooks, the regulations, or your aircraft's Pilot's Operating Handbook. Figures for the Cessna 172S are stated from the manufacturer's published limitations for study; always use the POH for the airplane you fly. <a href="#/about">Sources and licenses</a></div>`;

// Both entry points describe the same next step. Looking up a reference
// in another mission does not make it the new suggested course.
function nextReading(ns) {
  if (!ns.lid) return {};
  if (ns.step) return {detail:ns.step.label + " · " + ns.left + (ns.left === 1 ? " question" : " questions") +
    (ns.kind === "resume" ? " left" : ""), started:true};
  const {gap, pages} = readingProgress(ns.lid);
  const {title,id} = pagesOf(ns.lid)[gap] || {};
  const resume = readingBookmark(ns.lid + "/" + gap,id);
  const ls = S().lessons[ns.lid];
  const started = !!(ns.nRead || resume || ls?.views || (id && ls?.page === id));
  return {resume, started, detail:started && title ? `Page ${gap+1} of ${pages} · ${title}` : LESSONS[ns.lid].short};
}

// A reference lookup and the suggested course sequence are different jobs.
// Keep both available without letting a detour replace the primary action.
function lastOpened(after, ns) {
  const lessons = S().lessons;
  const id = ORDER.filter(k => lessons[k]?.visited).sort((a,b) => lessons[b].visited - lessons[a].visited)[0];
  if (!id) return;
  const ls = lessons[id], lesson = LESSONS[id];
  const pages = pagesOf(id);
  const i = ls.page ? pages.findIndex(p=>p.id===ls.page) : -1;
  const page = pages[i];
  const briefing = ls.at === "brief" && lesson.prep;
  if (!page && !briefing) return;
  if (page && id === ns.lid && !ns.step && i === readingProgress(id).gap) return;
  const key = briefing ? "brief" : page.id;
  const label = briefing ? "Briefing card" : page.title || page.label;
  const link = h("a",{class:"last-opened",href:"#/lesson/"+id+"/"+key});
  link.innerHTML = icon("history") + `<span>Last opened</span><b>${esc(lesson.code)} · ${esc(label)}</b>` + icon("next");
  after.after(link);
  if (page) readingBookmark(id+"/"+i, page.id)?.(link);
}

export function home(host) {
  const p = page(host);
  p.classList.add("home-page");
  // Keep the first lesson one click away even before the first scored check.
  const answered = Object.values(S().items).some((it) => it && it.n > 0);
  if (!answered) {
    const ns0 = nextStep(), next = nextReading(ns0);
    const started = (next.started || ORDER.some(id=>S().lessons[id]?.read?.length)) && ns0.lid;
    const SL = started && LESSONS[ns0.lid];
    const go = !ns0.lid ? "#/notebook" : started ? ns0.href : `#/lesson/${ORDER.find((id) => LESSONS[id])}/0`;
    p.innerHTML = `<section class="home-flight"><div class="hero hero-start">
      <span class="label">Private pilot ground school</span><h1>Learn it. <span>Squawk it.</span></h1>
      <p>${!ns0.lid ? "You’ve visited all the lessons. Revisit a decision or pick a topic to practice." : started ? `<strong>${esc(SL.title)}</strong> · ${esc(next.detail || "")}` : "Start beside a Cessna 172S. Find what moves, spot a problem on the walkaround and decide whether to fly."}</p>
      ${started || !ns0.lid ? "" : '<p class="start-preview">Lesson 1 · First check in 10 min</p>'}
      <div class="btns start-btns"><a class="btn pri arrow" id="begin" href="${go}">${started ? (ns0.kind === "cp" ? `Quick Check · ${esc(SL.code)}` : `Continue ${esc(SL.code)}`) : ns0.lid ? "Begin" : "My study notes"}</a><a class="btn" href="#/course">View course</a></div>
    </div></section>`;
    next.resume?.(p.querySelector("#begin"));
    lastOpened(p.querySelector(".home-flight"), ns0);
    finishHome(p);
    return;
  }
  // With progress, three things and nothing else: where to continue, how ready you are, and what to revisit.
  const ns = nextStep();
  const reading = nextReading(ns);
  const CS = curStage(ns.lid), recap = CS.n === 4;
  const sp = stageProgress(recap ? undefined : CS.n);
  p.innerHTML = `<section class="hero now-hero"><span class="label">${esc(CS.title)}</span><h1>Welcome back</h1></section>`;
  // 1. One clear next step: the quick check you reached, the lesson you are in, or the next lesson.
  const NL = ns.lid && LESSONS[ns.lid];
  const nx = h("section", { class: "nextstep", id: "next-step" });
  if (!NL) nx.innerHTML = `<span class="label">All lessons visited</span><h2>Choose what to revisit</h2><p>Look back at your decisions or try a short set of questions.</p><div class="btns mt"><a class="btn pri arrow" href="#/notebook">My study notes</a><a class="btn" href="#/today">Quick practice</a></div>`;
  else { const lab = ns.kind === "resume" ? `${ns.step.label} · ${NL.code}` : ns.kind === "cp" ? `Quick Check · ${NL.code}` : ns.kind === "continue" ? `Continue · ${NL.code}` : `Up next · ${NL.code}`;
    const sub = ns.kind === "resume" ? `${ns.left} question${ns.left === 1 ? "" : "s"} left. Your earlier answers are saved.` : ns.kind === "cp" ? `${ns.left} question${ns.left === 1 ? "" : "s"} on the pages you just read.` : reading.detail || "";
    const btn = ns.kind === "resume" ? "Resume check" : ns.kind === "cp" ? "Start the Quick Check" : reading.started ? "Continue" : "Begin";
    nx.innerHTML = `<span class="label">${esc(lab)}</span><h2>${esc(NL.title)}</h2><p>${esc(sub)}</p>${ns.nPages && ns.nRead ? `<div class="ns-prog"><span class="label">${ns.nRead} of ${ns.nPages} pages</span>${meter(ns.nRead / ns.nPages)}</div>` : ""}<div class="btns mt"><a class="btn pri arrow" id="next-go" href="${ns.href}">${btn}</a>${ns.kind === "cp" ? `<a class="btn ghost" href="#/lesson/${NL.id}/${ns.step.to + 1}">Keep reading</a>` : ""}</div>`; }
  p.append(nx);
  reading.resume?.(nx.querySelector("#next-go"));
  lastOpened(nx, ns);
  const due = dueIds(), next = nextDue();
  if (Number.isFinite(next)) {
    const status = h("div", { class: "review-status" });
    if (due.length) {
      status.append(h("span", {}, `${due.length} question${due.length === 1 ? "" : "s"} due for review`),
        h("a", { class: "btn arrow", href: "#/review" }, due.length > REVIEW_SIZE ? `Review ${REVIEW_SIZE} now` : "Start review"));
    } else status.append(h("span", {}, `Next review ${reviewTime(next)}`));
    p.append(status);
  }
  // 2. Readiness (the current stage) and 3. blind spots: the questions you missed, nothing about what you have not studied yet.
  const open = blindList(); const kt = ktHistory(), last = kt[kt.length - 1];
  const g = h("div", { class: "grid g2 now-cards" });
  const studied = { known: sp.mastered, total: sp.total };
  const blindLabel = `<span class="label">Blind spots${studyInfo("blind")}</span>`;
  g.innerHTML = `<div class="cell" id="ready-card"><span class="label">${recap ? "Full course" : esc(CS.title)} · Known for sure${studyInfo(recap ? "course" : "stage", studied)}</span><div class="num">${sp.mastered}</div>
    <p>${sp.answered ? `From ${sp.answered} question${sp.answered === 1 ? "" : "s"} you’ve tried ${recap ? "across the course" : "in this stage"}.` : "Your first practice answer here starts this count."}${last ? ` Last practice test · ${Math.round(last.score * 100)}% on ${ktDay(last.t)}.` : ""}</p>
    <div class="stage-prog"><span class="label">Lessons</span><p><b>${sp.lessonsDone} / ${sp.lessonsTotal}</b> read</p><details class="stage-bank"><summary>Full practice bank · readiness</summary><p><b>${pct(sp.readiness)}</b> · ${sp.mastered} of ${sp.total} known for sure. ${sp.answered} tried. You can continue at any time.</p>${meter(sp.readiness)}<a class="btn ghost arrow" href="#/map" style="padding:0">Readiness by topic</a></details></div></div>`
    + (open.length ? `<div class="cell" id="blind-card">${blindLabel}<div class="num">${open.length}<small>${open.length === 1 ? "question" : "questions"}</small></div><p>${blindList({ready: true}).length ? "Reread the pages and practice the questions that are due." : `Reread the pages now. Your next retry is ${reviewTime(nextReviewAt(open))}.`}</p><a class="go btn arrow" href="#/blindspots">Review blind spots</a><a class="btn ghost arrow go-sg" href="#/guide" style="padding:0">Study guide</a></div>`
      : `<div class="cell" id="blind-none">${blindLabel}<div class="num">0</div><p>Nothing to revisit. A question you miss will show up here.</p></div>`);
  p.append(g);
  nx.classList.add("home-flight","return-flight");
  const brief = h("div",{class:"home-next"});
  brief.append(...nx.childNodes); nx.append(brief);
  finishHome(p);
}
function finishHome(p){
  const display=p.querySelector(".home-flight");
  display.insertAdjacentHTML("beforeend",`<div class="hero172-slot">${horizon()}${rose()}
    <div class="hero172-opening"><img src="assets/skyhawk-home.webp" alt="" fetchpriority="high"></div>
  </div>`);
  const slot=display.querySelector(".hero172-opening");
  import("./hero172.js?v=e1feb68ba6").then(m=>{if(slot.isConnected)return m.mountHero172(slot)})
    .catch(error=>console.warn("Using the opening Skyhawk image",error));
  const pending = upcoming();
  if (pending.length) {
    const item = pending[0], target = entryTarget(item.key);
    const plan = h("section",{class:"home-plan"},
      h("div",{},h("span",{class:"label"},"My plan · " + pending.length + " to practice"),
        h("a",{href:target?.href || "#/notebook"},item.next + (target ? " →" : ""))),
      h("a",{class:"btn",href:"#/notebook"},"View plan"));
    (p.querySelector(".last-opened") || display).after(plan);
  }
  const lab=S().lab;
  const count=validCircuit(lab) ? lab.answers.filter(Number.isInteger).length : 0;
  const card=(href,key,title,copy)=>`<a href="${href}" class="home-card">${drawing(key)}<div><h3>${title}</h3><p>${copy}</p></div><span aria-hidden="true">↗</span></a>`;
  p.insertAdjacentHTML("beforeend",`<section class="home-practice"><div class="list-head"><h2>Practice</h2><a href="#/tools">All tools →</a></div>
    <div class="home-options">
      ${card("#/flight","route","Flight Lab",count ? `${count} of ${decisionCount} decisions · ${count===decisionCount?"Review your flight":"Pick up where you left off"}`:"Fly a busy pattern, handle a surprise or shuffle the challenges.")}
      ${card("./radio/","tower","Radio Trainer","Talk to Ground, Tower or local traffic.")}
      ${card("#/ktest","test","Practice test","60 FAA-style questions in two hours.")}
    </div></section>${foot()}`);
}
// ---- Today's 5 and the scenario of the day (reachable from Tools) ----
// Up to 5 questions for today: blind spots that are ready, then due reviews, then new questions from pages you've read.
function todayQueue() { const ready = blindList({ ready: true }), due = dueIds(), pool = onlyReached(allCourseIds());
  const fresh = pool.filter((id) => !get(id) || !get(id).n);
  return [...new Set([...ready, ...due, ...shuffle(fresh)])].slice(0, T5.GOAL); }
// Offer situations tied to a specific page the student has actually seen.
// Before the first relevant page, they can preview a GL1 case with a reading link.
async function scenOfDay() {
  const { SCEN } = await import("../../data/scenarios.js?v=e1feb68ba6");
  const reached = reachedSet();
  const all = Object.entries(SCEN).flatMap(([l, cases]) => cases.map(s => ({ l, s, key: l + "/" + s.id })));
  const keys = all.filter(({s}) => reached.has(s.reading)).map(d => d.key);
  const key = T5.scenario(keys);
  return key ? all.find(d => d.key === key) : { ...all.find(d => d.l === "gl1"), preview: true };
}
export async function scenario(host) {
  const p = page(host), d = await scenOfDay();
  if (!d || !p.isConnected) return;
  const [lid, sec] = d.s.reading.split("/");
  const title = pagesOf(lid).find(a => a.id === sec)?.title || LESSONS[lid].title;
  p.innerHTML = `<section class="hero"><span class="label">Scenario of the day</span><h1>${esc(d.s.t)}</h1>
    <p>${d.preview ? "Try a first example or start with" : "From your reading in"} <a href="#/lesson/${d.s.reading}">${esc(title)}</a>. Two decisions, no score.</p></section>`;
  const vh = h("div", { class: "sod-viz" }); p.append(vh);
  mountViz(vh, { type: "scenario", opts: { set: d.l, only: d.s.id, onDone: () => T5.sodMark() } });
  const b = h("div", { class: "btns mt" }); b.innerHTML = `<a class="btn ghost arrow" href="#/">Back to home</a> <a class="btn ghost arrow" href="#/lesson/${d.l}/scn">More flight decisions</a>`; p.append(b); }
export function today(host) { const q = todayQueue();
  if (!q.length) { const p = page(host), due = nextDue();
    p.innerHTML = `<section class="hero"><span class="label">Today's 5</span><h1>${Number.isFinite(due) ? "You’re caught up" : "Nothing to ask yet"}</h1><p>${Number.isFinite(due) ? `Next review ${reviewTime(due)}. Open another lesson page to unlock new questions.` : "Read a lesson page first. Today’s 5 only asks about pages you’ve opened."}</p><div class="btns mt"><a class="btn pri arrow" href="#/">Back to home</a></div></section>`; return; }
  return runSession(host, { queue: q, mode: "learn", title: "Today's 5", label: "Today's 5", onAnswer: () => T5.answered(), onExit: () => (location.hash = "#/") }); }
// Keep each lesson a single target. Extra practice lives at the end
// of an open lesson and stays one tap away for returning students.
function row(L) {
  const g = readingProgress(L.id), path = PATH[L.id];
  const state = g.done ? "Read" : g.read ? `${g.read} of ${g.pages} pages` : "";
  const review = g.read && (path.count || L.id === "gl19")
    ? `<a class="unit-practice" href="#/lesson/${L.id}/wrap" aria-label="${esc(L.title)} · ${L.id === "gl19" ? "Notes" : "Practice"}">${L.id === "gl19" ? "Notes" : "Practice"} →</a>` : "";
  return `<div class="lrow course-unit"><a class="row" href="${readingLink(L.id, g)}"><span class="code">${esc(L.code)}</span><span><span class="t">${esc(L.title)}</span><span class="s">${esc(L.short || "")}</span>
      <span class="lp">About ${path.minutes} min${state ? ` · <span class="fin">${state}</span>` : ""}</span></span><span aria-hidden="true" class="chev">→</span></a>${review}</div>`;
}
// Search across the course, or browse one stage at a time.
const stageNames = ["Foundations", "Pre-solo", "Cross-country", "Final review"];
const CF_KEY = "sqs.cf"; const cfLoad = () => { try { return JSON.parse(sessionStorage.getItem(CF_KEY)) || {}; } catch (e) { return {}; } };
export function course(host) {
  const p = page(host);
  p.classList.add("course-page");
  const saved = history.state?.courseFilter;
  // Only Back/Forward or a reload should restore an active search.
  const f = { ...cfLoad(), q:"", subj:"", ...saved };
  if (!SUBJECTS.some(s => s.id === f.subj)) f.subj = "";
  // Keep the selected tab while browsing. Follow progress when the next
  // suggested lesson moves into a different stage.
  const suggested = curStage().n;
  if ((!saved && f.suggested !== suggested) || !STAGES.some(s => s.n === f.stage)) f.stage = suggested;
  f.suggested = suggested;
  const keep = () => {
    // Back and Forward can revisit different searches in the same tab.
    try { history.replaceState({ ...history.state, courseFilter: f }, ""); } catch (e) {}
    try { sessionStorage.setItem(CF_KEY, JSON.stringify({stage:f.stage, suggested})); } catch (e) {}
  };
  const missions = n => MISSIONS.filter(m => m.stage === n);
  const stageLessons = n => missions(n).flatMap(m => m.units);
  const stageBlock = s => {
    const stages = missions(s.n);
    const group = stageNames[s.n-1];
    return `<section class="course-stage" id="stage-${s.n}" aria-label="${esc(s.title)}">
      <div class="stage-intro"><h2>${group}</h2><select class="course-skip" aria-label="Jump to a group of lessons">
        <option value="">Topics</option><option value="search">Search and stages</option>
        ${stages.map((m,i) => `<option value="${i}">${s.n}.${i+1} · ${esc(m.title)}</option>`).join("")}
      </select></div><p class="stage-summary">${esc(s.sub)}</p>
      ${stages.map((m,i) => {
        const done = m.units.filter(lessonDone).length;
        return `<details class="course-mission" open>
          <summary><span class="code">${s.n}.${i+1}</span><span>${esc(m.title)}</span>
          <span class="pct" aria-label="${done} of ${m.units.length} lessons read">${done} / ${m.units.length}<span class="mission-unit"> read</span></span></summary>
          ${m.units.map(id => row(LESSONS[id])).join("")}</details>`;
      }).join("")}</section>`;
  };
  const full = () => stageBlock(STAGES.find(s => s.n === f.stage));
  const ns = nextStep();
  const focus = LESSONS[ns.lid];
  const next = nextReading(ns);
  const count = ORDER.filter(lessonDone).length;
  const action = ns.kind === "resume" ? "Resume check" : ns.kind === "cp" ? "Start quick check" : next.started ? "Continue lesson" : count ? "Start lesson" : "Begin lesson 1";
  p.innerHTML = `<section class="hero course-hero"><div><span class="label">Private pilot · ${count} / ${ORDER.length} lessons read</span><h1>Your course</h1></div>
    <a class="notebook-link" href="#/notebook">${icon("bookmark")}My study notes</a></section>
    ${focus ? `<section class="study-next"><div><span class="label">${next.started ? "Pick up here" : count ? "Up next" : "Start here"} · ${esc(focus.code)}</span>
    <h2>${esc(focus.title)}</h2><p>${esc(next.detail || "")}</p>
    <a class="btn pri arrow" href="${ns.href}">${action}</a></div><img class="next-plane" src="assets/skyhawk-home.webp" alt=""></section>` : ""}
    <div class="finder study-find"><div class="field search">${icon("search")}<input type="search" id="cq" placeholder="Lessons, pages and terms" aria-label="Search the course" autocomplete="off" enterkeyhint="go"></div>
    <label class="subject-filter" title="Filter by subject"><svg class="study-icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M3 12h18M3 18h18"/><g fill="var(--surface)"><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></g></svg><select id="cf-subj" aria-label="Filter by subject"><option value="">All subjects</option>${SUBJECTS.map(s => `<option value="${esc(s.id)}">${esc(s.title)}</option>`).join("")}</select>
    </label><button class="btn ghost" id="clear-filter" type="button" hidden>Clear</button></div>
    <div class="syllabus"><aside class="course-index">
    <nav class="course-jump" aria-label="Choose a stage">${STAGES.map(s=>{
      const ids = stageLessons(s.n);
      const st = s.n === 4 ? "Review" : "Stage " + s.n;
      return `<button type="button" data-stage="${s.n}" aria-controls="clist"><span>${st}</span><strong>${stageNames[s.n-1]}</strong><small>${ids.filter(lessonDone).length} / ${ids.length} read</small></button>`;
    }).join("")}</nav>
    <button class="course-top" type="button">${icon("up")}Back to search</button></aside>
    <div id="clist"></div></div>
    <details class="study-options check-pages"><summary>More ways to study</summary><a href="#/today">Quick practice</a><a href="#/map">Readiness by topic</a><a href="#/coverage">Skills checklist</a><a href="#/guide">Study guide</a><a href="#/sim">Optional timed practice</a><a href="#/presolo">Pre-solo review</a></details>${foot()}`;
  next.resume?.(p.querySelector(".study-next a"));
  lastOpened(p.querySelector(".study-find"),ns);
  const inp = p.querySelector("#cq"), sub = p.querySelector("#cf-subj"), list = p.querySelector("#clist");
  const reset = p.querySelector("#clear-filter"), tabs = p.querySelector(".course-jump");
  const index = p.querySelector(".course-index");
  const scrollTo = target => {
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"start",behavior:"instant"});
  };
  index.querySelector(".course-top").onclick = () => scrollTo(inp);
  list.onchange = e => {
    const skip = e.target;
    if (!skip.matches(".course-skip")) return;
    const target = skip.value;
    skip.selectedIndex = 0;
    if (target === "search") return scrollTo(inp);
    if (!target) return;
    const mission = list.querySelectorAll(".course-mission")[Number(target)];
    if (mission) {
      mission.open = true;
      scrollTo(mission.querySelector("summary"));
    }
  };
  inp.value = f.q;
  sub.value = f.subj;
  keep();
  tabs.querySelectorAll("button").forEach(b => b.onclick = () => {
    f.stage = +b.dataset.stage;
    keep();
    draw();
    // On large screens the stage controls remain available deep into a
    // long list. A stage switch should always reveal its first group.
    const syllabus = tabs.closest(".syllabus");
    if (syllabus.getBoundingClientRect().top < 70) syllabus.scrollIntoView({block:"start",behavior:"instant"});
  });
  sub.onchange = () => { f.subj = sub.value; keep(); draw(); };
  reset.onclick = () => { f.q = inp.value = f.subj = sub.value = ""; keep(); draw(); inp.focus(); };
  const allLessons = () => ORDER;
  function filtered() { const sub = f.subj && SUBJECTS.find((s) => s.id === f.subj); return [...new Set(allLessons())].filter((id) => !sub || sub.lessons.includes(id)); }
  function search(q) {
    const query = q.toLowerCase().replace(/’/g, "'").replace(/\s+/g, " ");
    const toks = query.split(" ");
    const has = s => {
      const text = s.toLowerCase().replace(/’/g, "'");
      return toks.every(t => text.includes(t));
    };
    const PI = pageIndex(), out = [];
    const ok = new Set(filtered());
    for (const id of allLessons()) { const L = LESSONS[id]; if (ok.has(id) && has(`${L.code} ${L.title} ${L.short || ""}`)) out.push({ k: "Lesson", href: `#/lesson/${id}`, t: L.title, s: `${L.code} · Stage ${L.stage || 1}${L.short ? " · " + L.short : ""}`, w: has(L.title) ? 0 : 1 }); }
    for (const id of allLessons()) { if (!ok.has(id)) continue; const L = LESSONS[id]; (PI.lessons[id] || []).forEach(([sid, label, title], i) => { if (has(`${title} ${label}`)) out.push({ k: "Page", href: `#/lesson/${id}/${sid}`, t: title || label, s: `${L.code} ${L.title} · page ${i + 1}`, w: has(title) ? 2 : 3 }); }); }
    // Prefer the named entry even if the glossary also has a synonym.
    const exact = G[query] || term(query);
    for (const k of Object.keys(G)) {
      const g = G[k];
      if (g !== exact && !has(g.term)) continue;
      const def = g.def.replace(/<[^>]+>/g, "");
      out.push({ k: "Term", term: k, t: g.term, s: def.length > 90 ? def.slice(0, 88) + "…" : def, w: g === exact ? -1 : k.startsWith(query) ? 1 : 4 });
    }
    return out.sort((a, b) => a.w - b.w).slice(0, 30); }
  function resultRow(x) {
    const contents = `<span class="code">${x.k}</span><span><span class="t">${esc(x.t)}</span><span class="s">${esc(x.s)}</span></span>`;
    return x.term
      ? `<button class="row srow" type="button" data-term="${esc(x.term)}" aria-haspopup="dialog">${contents}<span class="term-icon" aria-hidden="true">i</span></button>`
      : `<a class="row srow" href="${esc(x.href)}">${contents}<span class="chev" aria-hidden="true">→</span></a>`;
  }
  function definition(button, trigger) {
    const entry = G[button.dataset.term];
    const src = entry.src ? `<p class="src">${esc(entry.src)}</p>` : "";
    openStudyDialog(host, trigger, entry.term, `<p>${entry.def}</p>${src}`);
  }
  list.onclick = e => {
    const button = e.target.closest("button[data-term]");
    if (button) definition(button, button);
  };
  // Lessons for a subject, grouped under Stage 1 to 4 headers (stage order is the course order)
  const byStage = (ids) => STAGES.map((S0) => { const L = ids.filter((id) => (LESSONS[id].stage || 1) === S0.n); return L.length ? `<div class="list-head section-gap"><span class="label">${esc(S0.title)}</span></div>${L.map((id) => row(LESSONS[id])).join("")}` : ""; }).join("");
  function draw() { const q = f.q.trim();
    tabs.hidden = index.hidden = !!(q || f.subj);
    sub.parentElement.classList.toggle("selected",tabs.hidden);
    const recent = p.querySelector(".last-opened");
    if (recent) recent.hidden = tabs.hidden;
    reset.hidden = !tabs.hidden;
    for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-pressed", String(f.stage === +b.dataset.stage));
    if (q) {
      const r = search(q);
      list.innerHTML = `<div class="list-head section-gap"><span class="label">Results for “${esc(q)}”</span><span class="pct">${r.length}</span></div>` +
        (r.length ? r.map(resultRow).join("") : `<p class="dim mt">No match. Try a shorter word, or clear the subject.</p>`);
      return;
    }
    if (f.subj) { const ids = filtered(); list.innerHTML = ids.length ? byStage(ids) : `<p class="dim mt">Nothing matches.</p>`; return; }
    list.innerHTML = full();
  }
  inp.oninput = () => { f.q = inp.value; keep(); draw(); };
  inp.onkeydown = e => {
    if (e.key !== "Enter" || e.isComposing) return;
    const first = list.querySelector(".srow");
    if (!first) return;
    e.preventDefault();
    if (first.dataset.term) definition(first, inp);
    else first.click();
  };
  draw();
}
export function moduleView(host, id) { const m = MODULES.find((x) => x.id === id); const p = page(host); if (!m) { p.innerHTML = "<h2>Module not found.</h2>"; return; }
  p.innerHTML = `<section class="hero"><span class="label">Module${m.partOf ? " · part of " + LESSONS[m.partOf].code : ""}</span><h1>${esc(m.title)}</h1><p>${esc(m.sub)}. Each unit stands alone and has its own questions that come back for review.</p><div class="btns mt"><a class="btn pri arrow" href="#/practice/mod-${m.id}">Practice this module</a></div></section>
  <div class="list-head"><span class="label">Units</span><span class="label info-label">Readiness${studyInfo()}</span></div>${m.units.map((u) => row(LESSONS[u])).join("")}${foot()}`; }
function runSession(host, opts) { const p = page(host); const s = session(p, { ...opts, onExit: opts.onExit || goBack }); return s; }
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
export function map(host) {
  const p = page(host); const tl = topicList().filter((t) => LESSONS[t.lesson]); const rows = tl.map((t) => { const st = stats(t.ids); return { t, st, c: classify(t, st) }; }).filter((r) => r.st.seen);
  const by = (...cs) => rows.filter((r) => cs.includes(r.c));
  const tag = { over: "sure, but wrong", weak: "needs a look", fading: "refresh", strong: "strong", building: "building" };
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
    // A topic can still be weak after a blind spot clears, or be overdue
    // without a miss. Pick a studied page that explains the flag.
    if (!ids) {
      const seen = t.ids.filter(id => get(id)?.n);
      if (category === "fading") {
        ids = seen.filter(id => get(id).reps >= 2).sort((a,b) => get(a).due - get(b).due).slice(0,1);
      } else {
        ids = seen.filter(id => get(id).lapses).sort((a,b) => get(b).lapses - get(a).lapses);
      }
      if (!ids.length) ids = seen.slice(0,1);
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
      <span class="f"><span class="pct">${pct(st.readiness)}</span><span class="tag ${c === "over" ? "acc" : ""}">${tag[c]}</span></span>${meter(st.readiness)}`;
    if (!more.length) return `<a class="${cls}" href="${esc(href)}">${content}</a>`;
    return `<div class="${cls} tile-pages"><a class="tile-main" href="${esc(href)}">${content}</a>
      ${more.map(p => `<a class="tile-more" href="#/lesson/${esc(p.key)}">${esc(p.code)} · ${esc(p.title)} →</a>`).join("")}</div>`;
  }
  const need = by("over", "weak", "fading").sort((a, b) => ["over", "weak", "fading"].indexOf(a.c) - ["over", "weak", "fading"].indexOf(b.c)), good = by("building", "strong");
  const open = blindList(); const ns = nextStep(); const NL = ns.lid && LESSONS[ns.lid];
  const up = NL ? `<section class="card up-next" id="up-next"><span class="label">Up next</span><h3>${esc(NL.code)} · ${esc(NL.title)}</h3><div class="btns mt"><a class="btn ${rows.length ? "" : "pri "}arrow" href="${ns.href}">${ns.nRead ? "Continue" : "Begin"}</a></div></section>` : "";
  p.innerHTML = `<section class="hero review-new">${drawing("radar")}<span class="label">Blind spots${studyInfo("blind")}</span><h1>${need.length || open.length ? "A few things to revisit" : "How it's going"}</h1><p>${rows.length ? "This page shows the topics you've studied. Anything you missed shows up here, so you can go back to it before it fades." : "As you answer questions, this page shows what's solid and what's worth another look."}</p></section>
  ${open.length ? `<div class="card" id="blind-open"><div class="list-head" style="margin:0"><span class="label">Missed questions</span><span class="pct">${open.length}</span></div><p class="dim mt" style="font-size:16px">Reread the page anytime. The first retry opens 12 hours after a miss.</p><div class="btns mt"><a class="btn pri arrow" href="#/blindspots">Review blind spots</a><a class="btn ghost arrow" id="bs-guide" href="#/guide">Study guide</a></div></div>` : ""}
  ${need.length ? `<section class="section-gap"><div class="list-head"><span class="label">Worth another look</span><span class="pct">${need.length}</span></div><div class="heat mt">${need.slice(0, 6).map(tile).join("")}</div>${need.length > 6 ? `<details class="more mt"><summary>${need.length - 6} more</summary><div class="heat mt">${need.slice(6).map(tile).join("")}</div></details>` : ""}</section>` : (rows.length ? `<div class="card"><h3>Nothing needs a second look.</h3><p class="dim mt">Everything you've studied is holding up. Keep going.</p></div>` : "")}
  ${good.length ? `<section class="section-gap"><details class="more"><summary>Going well · ${good.length} topic${good.length === 1 ? "" : "s"}</summary><div class="heat mt">${good.map(tile).join("")}</div></details></section>` : ""}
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

export function tools(host) {
  const p = page(host); const sims = (S().sims || []).filter(s => /^s[1-4]$/.test(s.stage)); const kt = ktHistory(), last = kt[kt.length - 1];
  const lastKt = last ? `Last: ${Math.round(last.score * 100)}% on ${ktDay(last.t)}.` : "Practice with figures and review your answers afterward.";
  const lastSim = sims.length ? ` Last score ${Math.round(sims[sims.length - 1].score * 100)}%.` : "";
  const row = (href, title, sub) => `<a class="tool-row" href="${href}"><span><div class="t">${title}</div><div class="s">${sub}</div></span><span class="chev" aria-hidden="true">→</span></a>`;
  p.innerHTML = `<section class="hero tools-hero"><div><span class="label">Tools</span><h1>Practice &amp; reference</h1></div><a class="tools-set" href="#/settings">Settings</a></section>
  <a class="tool-feat lab-feature" href="#/flight">${drawing("route")}<span class="label">Flight Lab</span><h3>Fly a practice circuit</h3><p>Choose a situation or shuffle weather, traffic and equipment problems into 12 decisions from briefing to shutdown.</p><span class="go btn arrow">Open Flight Lab</span></a>
  <div class="tools-group" id="tools-practice">
    <span class="label tools-head">Optional practice</span>
    <a class="tool-feat" id="ktest-tile" href="#/ktest">${drawing("test")}<span class="label">FAA-style knowledge test</span><h3>60 questions, 2 hours</h3><p>${lastKt}</p><span class="go btn pri arrow">Start</span></a>
    <div class="tool-list">
      ${row("#/sim", "Stage practice", `Optional mixed sets with a timer.${lastSim}`)}
      ${row("#/today", "Quick practice", "Up to five new or due questions")}
      ${row("#/scenario", "Scenario of the day", "Two decisions from your reading")}
      ${row("#/presolo", "Pre-solo review", "Prepare for your instructor’s local test")}
      ${row("#/figures", "Figure practice", "Read FAA figures step by step")}
    </div>
  </div>
  <div class="tools-group" id="tools-radio">
    <span class="label tools-head">Radio</span>
    <a class="tool-feat" id="radio-tile" href="./radio/">${drawing("tower")}<span class="label">3D Radio Trainer</span><h3>Radio practice</h3><p>Practice one call, try a listening drill or fly from a non-towered field into Class C.</p><span class="go btn pri arrow">Open Radio</span></a>
  </div>
  <div class="tools-group" id="tools-proc">
    <span class="label tools-head">Procedures</span>
    <a class="tool-feat" id="proc-tile" href="#/procedures">${drawing("radar")}<span class="label">Checklists</span><h3>From walk-around to shutdown</h3><p>Work through a 172S checklist, inspect the airplane and flag anything that needs another look.</p><span class="go btn pri arrow">Open</span></a>
    <div class="tool-list">
      ${row("#/procedures/walk", "Preflight walk-around", "Inspect the airplane at eight stations")}
      ${row("#/procedures/start", "Engine start", "Try a cold or warm start")}
      ${row("#/procedures/preland", "Before landing", "GUMPS and the written checklist")}
      ${row("#/procedures/landing", "Normal landing", "Final, touchdown and rollout")}
    </div>
  </div>
  <div class="tools-group" id="tools-lookup">
    <span class="label tools-head">Reference</span>
    <div class="tool-list">
      ${row("#/guide", "Study guide", "Find a skill, try a few questions or open an FAA chapter")}
      ${row("#/glossary", "Glossary", `${Object.keys(G).length} terms`)}
      ${row("#/lesson/vs1", "V-speeds", "What V<sub>FE</sub>, V<sub>NO</sub> and V<sub>Y</sub> mean")}
      ${row("#/accidents", "Accidents", "How good flights go wrong")}
      ${row("#/notebook", "My study notes", "Saved decisions and questions for your instructor")}
      ${row("#/acs", "ACS lookup", "Find a lesson by topic or test report code")}
      ${row("#/coverage", "Skills checklist", "Track the tasks you can explain and demonstrate")}
    </div>
  </div>${foot()}`;
}
export { sim, check } from "./checks.js?v=e1feb68ba6";
export function glossary(host, focus) { const p = page(host); const keys = Object.keys(G).sort(); const slug = (k) => k.replace(/\s+/g, "-");
  p.innerHTML = `<section class="hero"><span class="label">Glossary</span><h1>Terms, plainly</h1><p>Every underlined term in a lesson opens its definition. Airspeed symbols like V<sub>FE</sub> are explained with the dial in <a href="#/lesson/vs1">V-speeds</a>.</p></section>`;
  const inp = h("input", { type: "search", placeholder: "Search terms and definitions", "aria-label": "Search terms and definitions" }); p.append(h("div", { class: "field", style: "max-width:28rem" }, inp)); const list = h("div", { class: "mt" }); p.append(list);
  const draw = () => { const q = inp.value.trim().toLowerCase(); list.innerHTML = keys.filter((k) => !q || k.includes(q) || G[k].def.toLowerCase().includes(q)).map((k) => `<div class="row grow" id="g-${esc(slug(k))}" style="grid-template-columns:1fr;gap:6px"><div class="t">${esc(G[k].term)}</div><div class="s" style="font-size:16px">${G[k].def}${G[k].src ? ` <span class="src">${esc(G[k].src)}</span>` : ""}${G[k].more ? ` <a class="src" href="${esc(G[k].more[0])}">${esc(G[k].more[1])}</a>` : ""}</div></div>`).join("") || `<p class="dim">No match.</p>`; };
  const visit = visitState();
  inp.value = visit.filter || "";
  inp.oninput = () => { visit.filter = inp.value; draw(); };
  draw();
  if (focus && !visit.filter) { const row = list.querySelector(`#g-${CSS.escape(slug(focus.toLowerCase()))}`); if (row) { row.classList.add("hit"); setTimeout(() => row.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 60); } } }
export function settings(host) { const p = page(host); const st = S();
  p.innerHTML = `<section class="hero"><span class="label">Progress and settings</span><h1>Your study progress</h1><p>Course and Flight Lab progress save in this browser. Export a backup before clearing site data or changing devices. Radio keeps a separate history.</p></section>`;
  const c2 = h("div", { class: "card" }); c2.innerHTML = `<span class="label">New questions per session</span><p class="dim mt" style="font-size:16px">How many new questions each practice session adds, after the ones that are ready to review.</p>`;
  const ch2 = h("div", { class: "chips mt" }); [6, 12, 20].forEach((n) => { const b = h("button", { class: "chip" + (st.settings.newPerSession === n ? " on" : ""), type: "button" }, String(n)); b.onclick = () => { st.settings.newPerSession = n; save(); ch2.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b)); }; ch2.append(b); }); c2.append(ch2);
  const c3 = h("div", { class: "card" }); c3.innerHTML = `<span class="label">Backup</span><p class="dim mt" style="font-size:16px">${Object.keys(st.items).length} items with history. Started ${new Date(st.created).toLocaleDateString()}.</p>`;
  const ex = h("button", { class: "btn", type: "button" }, "Export progress"); ex.onclick = () => download(`squawk-school-progress-${new Date().toISOString().slice(0, 10)}.json`, exportJSON());
  const file = h("input", { type: "file", accept: "application/json,.json", hidden: true }); const im = h("button", { class: "btn", type: "button" }, "Import progress"); im.onclick = () => file.click();
  file.onchange = async () => { const f = file.files[0]; if (!f) return; try { const t = await f.text(); if (!confirm("Replace course and Flight Lab progress with the saved backup?")) return; importJSON(t); location.hash = "#/"; if (!saveFailed()) setTimeout(()=>toast("Progress imported."),100); } catch (e) { toast(e.message || "Import failed."); } };
  const rs = h("button", { class: "btn ghost", type: "button" }, "Reset course and Flight Lab"); rs.onclick = () => { if (confirm("Clear course and Flight Lab progress in this browser? Export first to keep a backup.")) { reset(); location.hash = "#/"; if (!saveFailed()) setTimeout(()=>toast("Progress erased."),100); } };
  c3.append(h("div", { class: "btns mt" }, ex, im, rs, file));
  p.append(c2, c3); p.insertAdjacentHTML("beforeend", `<div class="card"><span class="label">How reviews work</span><div class="prose mt" style="font-size:16px"><p>${readinessRule}</p>
    <p>If you got it right, <b>Guessed</b> schedules a review in 12 hours and <b>Fairly sure</b> in 24 hours. With <b>Certain</b>, reviews start at 24 hours, then 3 days, then longer as you keep getting it right.</p>
    <p>${blindRule} Timed exams can include waiting questions. An early correct answer can’t earn readiness or clear a blind spot.</p><p>Inside a lesson, a short Quick Check follows every few pages, and a Knowledge Check ends it. They only ask about pages you've opened, and you can skip any of them. A lesson counts as finished once you've been through it, whatever your score.</p></div></div>`);
  p.insertAdjacentHTML("beforeend", foot()); }
export function about(host) {
  const p = page(host);
  p.classList.add("references");
  const FAA = "https://www.faa.gov/";
  const books = FAA+"regulations_policies/handbooks_manuals/aviation/";
  const test = FAA+"training_testing/testing/";
  const faaFiles = FAA+"sites/faa.gov/files/";
  const eCFR = "https://www.ecfr.gov/current/title-";
  p.innerHTML = `<section class="hero"><span class="label">About Squawk School</span>
    <h1>Sources and licenses</h1>
    <p>Use the short references in each lesson to check the original material. The study guide matches the pages you’re working on to the right chapters.</p>
    <div class="btns mt"><a href="#/guide" class="btn pri">Study guide →</a><a href="#/acs" class="btn">Look up an ACS code</a></div></section>`;
  function sources(heading,list) {
    const group = h("section", {class:"reference-group"}, h("h2",{},heading));
    for (const [label,title,url] of list) {
      group.append(h("a",{href:url, target:"_blank", rel:"noopener"},
        h("span",{class:"reference-id"},label),
        h("span",{},title),h("span",{"aria-hidden":"true"},"↗")));
    }
    p.append(group);
  }
  sources("Flying and weather",[
    ["PHAK","Pilot’s Handbook of Aeronautical Knowledge",books+"phak"],
    ["AFH","Airplane Flying Handbook",books+"airplane_handbook"],
    ["AWH","Aviation Weather Handbook",FAA+"regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28b-aviation-weather-handbook"],
    ["RMH","Risk Management Handbook",FAA+"regulationspolicies/handbooksmanuals/risk-management-handbook-faa-h-8083-2a"],
    ["IFH","Instrument Flying Handbook (PDF)",faaFiles+"regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf"],
    ["AIM","Aeronautical Information Manual",FAA+"air_traffic/publications/atpubs/aim_html/"],
    ["Charts","Aeronautical Chart Users’ Guide",FAA+"air_traffic/flight_info/aeronav/Digital_Products/aero_guide/"],
    ["Weather","Aviation Weather Center product guide","https://aviationweather.gov/help/data/"]
  ]);
  sources("Private pilot study",[
    ["ACS","Airman Certification Standards for Private Pilot Airplane (PDF)",test+"acs/private_airplane_acs_6.pdf"],
    ["Figures","FAA testing supplement for private pilots (PDF)",faaFiles+"training_testing/testing/supplements/sport_rec_private_akts.pdf"],
    ["Test format","FAA knowledge testing matrix (PDF)",test+"acs/acs_knowledge_test_table.pdf"],
    ["C172S","Skyhawk specifications from Textron Aviation","https://cessna.txtav.com/en/piston/cessna-skyhawk"]
  ]);
  sources("Rules and guidance",[
    ["14 CFR 61","Pilot certificates and qualifications",eCFR+"14/part-61"],
    ["14 CFR 91","Operating and flight rules",eCFR+"14/part-91"],
    ["49 CFR 830","Accident and incident reporting",eCFR+"49/part-830"],
    ["AC","FAA advisory circulars by number and subject",FAA+"regulations_policies/advisory_circulars"]
  ]);
  p.insertAdjacentHTML("beforeend", `<div class="prose">
    <h2>Using this course</h2>
    <p>Squawk School is an independent study aid. Practice questions are for learning. They don’t predict a test score or confer training credit or endorsements. The FAA testing figures are historical examples. Use current publications for flight.</p>
    <p>POH means Pilot’s Operating Handbook. Use the approved manual, supplements and checklist for the specific airplane you fly. Confirm procedures and decisions with your instructor.</p>
    <p>Squawk School has no affiliation with the FAA or Textron Aviation. Cessna and Skyhawk are trademarks of their owner.</p></div>`);
  sources("Credits and license notices",[
    ["3D graphics","three.js · MIT","./LICENSES/three.js-LICENSE.txt"],
    ["Inter","SIL Open Font License","./LICENSES/Inter-OFL.txt"],
    ["IBM Plex Mono","SIL Open Font License","./LICENSES/IBMPlexMono-OFL.txt"],
    ["Radio","Speech recognition model and data","./radio/asr/p1/credits.txt"],
    ["Radio","CMU Pronouncing Dictionary","./LICENSES/CMUdict.txt"],
    ["ONNX Runtime","MIT","./radio/asr/p1/ort-license.txt"],
    ["ONNX Runtime","Third-party notices","./radio/asr/p1/ThirdPartyNotices.txt"],
    ["GSAP","Bundled library notice","./LICENSES/GSAP-NOTICE.txt"]
  ]);
}
export { coverage, presolo } from "./checks.js?v=e1feb68ba6";
