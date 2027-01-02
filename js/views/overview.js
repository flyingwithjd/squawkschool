import { readingBookmark } from "../core/navigation.js?v=026efb1c50";
import { upcoming, entryTarget } from "../core/study.js?v=026efb1c50";
import { icon } from "./study-tools.js?v=026efb1c50";
import { PATH } from "../../data/path.js?v=026efb1c50";
import { studyInfo } from "./studyhelp.js?v=026efb1c50";
import { h, esc, pct, reviewTime, loadPart } from "../core/util.js?v=026efb1c50";
import { S } from "../core/store.js?v=026efb1c50";
import { STAGES, MODULES, SUBJECTS, MISSIONS } from "../../data/course.js?v=026efb1c50";
import { LESSONS, ORDER } from "../../data/catalog.js?v=026efb1c50";
import { readingProgress, stageProgress, dueIds, nextDue, lessonDone, blindList, blindSummary } from "../core/progress.js?v=026efb1c50";
import { nextStep, readingLink, pagesOf } from "../core/flow.js?v=026efb1c50";
import { ktHistory, ktDay } from "../core/kthist.js?v=026efb1c50";
import { reviewSize, reviewAt, unitChecked, unitMastery, uncheckedConcepts } from "../core/progress.js?v=026efb1c50";
import { summarize } from "../core/mastery.js?v=026efb1c50";
import { lessonTag, lessonNumber } from "../core/names.js?v=026efb1c50";
import { keepStorageQuietly } from "../core/backup.js?v=026efb1c50";
import { levelBar, levelLegend, stageLines, backupReminder } from "./mastery-view.js?v=026efb1c50";
import { onboarding } from "./onboarding.js?v=026efb1c50";
import { SKILLS } from "../../data/skills.js?v=026efb1c50";
import { page, meter, foot } from "./layout.js?v=026efb1c50";
import { startHero, finishHome } from "./welcome.js?v=026efb1c50";

const curStage = (lesson = nextStep().lid) => STAGES.find(s => s.n === (LESSONS[lesson]?.stage || 4)) || STAGES[0];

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
  const link = h("a",{class:"last-opened",href:"/lesson/"+id+"/"+key});
  link.innerHTML = icon("history") + `<span>Last opened</span><b>${esc(lesson.title)} · ${esc(label)}</b>` + icon("next");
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
    const chosen = ORDER.includes(S().settings.startAt) && ns0.lid;
    const go = !ns0.lid ? "/notebook" : started || chosen ? ns0.href : `/lesson/${ORDER.find((id) => LESSONS[id])}/0`;
    startHero(p, ns0, next, SL, go);
    if (chosen && !started) p.querySelector(".start-preview").textContent = `${lessonTag(ns0.lid)} · ${LESSONS[ns0.lid].title}`;
    next.resume?.(p.querySelector("#begin"));
    lastOpened(p.querySelector(".home-flight"), ns0);
    completeHome(p);
    return;
  }
  // With progress, three things and nothing else: where to continue, how ready you are, and what to revisit.
  const ns = nextStep();
  const reading = nextReading(ns);
  const CS = curStage(ns.lid);
  const sp = stageProgress(), core = summarize();
  keepStorageQuietly();
  p.innerHTML = `<section class="hero now-hero"><span class="label">${esc(CS.title)}</span><h1>Welcome back</h1></section>`;
  // 1. One clear next step: the quick check you reached, the lesson you are in, or the next lesson.
  const NL = ns.lid && LESSONS[ns.lid];
  const nx = h("section", { class: "nextstep", id: "next-step" });
  if (!NL) nx.innerHTML = `<span class="label">All lessons read</span><h2>Finish with the final exam</h2><p>See your results across the course and take a full-length mixed exam.</p><div class="btns mt"><a class="btn pri arrow" href="/lesson/gl19/wrap">See results and final exam</a><a class="btn" href="/today">Quick practice</a></div>`;
  else { const lab = ns.kind === "resume" ? `${ns.step.label} · ${lessonTag(NL.id)}` : ns.kind === "cp" ? `Quick Check · ${lessonTag(NL.id)}` : ns.kind === "continue" ? `Continue · ${lessonTag(NL.id)}` : `Up next · ${lessonTag(NL.id)}`;
    const sub = ns.kind === "resume" ? `${ns.left} question${ns.left === 1 ? "" : "s"} left. Your earlier answers are saved.` : ns.kind === "cp" ? `${ns.left} question${ns.left === 1 ? "" : "s"} on the pages you just read.` : reading.detail || "";
    const btn = ns.kind === "resume" ? "Resume check" : ns.kind === "cp" ? "Start the Quick Check" : reading.started ? "Continue" : "Begin";
    nx.innerHTML = `<span class="label">${esc(lab)}</span><h2>${esc(NL.title)}</h2><p>${esc(sub)}</p>${ns.nPages && ns.nRead ? `<div class="ns-prog"><span class="label">${ns.nRead} of ${ns.nPages} pages</span>${meter(ns.nRead / ns.nPages)}</div>` : ""}<div class="btns mt"><a class="btn pri arrow" id="next-go" href="${ns.href}">${btn}</a>${ns.kind === "cp" ? `<a class="btn ghost" href="/lesson/${NL.id}/${ns.step.to + 1}">Keep reading</a>` : ""}</div>`; }
  p.append(nx);
  reading.resume?.(nx.querySelector("#next-go"));
  lastOpened(nx, ns);
  const due = dueIds(), next = nextDue();
  if (Number.isFinite(next)) {
    const status = h("div", { class: "review-status" });
    if (due.length) {
      status.append(h("span", {}, `${due.length} question${due.length === 1 ? "" : "s"} due for review`),
        h("a", { class: "btn arrow", href: "/review/questions" }, due.length > reviewSize(due.length) ? `Review ${reviewSize(due.length)} now` : "Start review"));
    } else status.append(h("span", {}, `Next lesson review ${reviewTime(next)}`));
    p.append(status);
  }
  // 2. Readiness (the current stage) and 3. blind spots: the questions you missed, nothing about what you have not studied yet.
  const {review:open, unread, total:missed} = blindSummary();
  const pendingReading = unread.length
    ? `Finish the linked reading to review ${unread.length === 1 ? "one missed question" : unread.length + " missed questions"}.` : "";
  const note = blindList({ready:true}).length
    ? "Try the due questions from memory first. " + (pendingReading || "Reread if you need help.")
    : pendingReading || (open.length ? `Reread anytime. Your next retry is ${reviewTime(Math.min(...open.map(id => reviewAt(id))))}.` : "");
  const kt = ktHistory(), last = kt[kt.length - 1];
  const g = h("div", { class: "grid g2 now-cards" });
  const blindLabel = `<span class="label">Blind spots${studyInfo("blind")}</span>`;
  // Offer the check for a lesson just finished, unless it predates this tracking.
  const owed = uncheckedConcepts().filter(c => lessonDone(c.unit) && !S().priorRead?.[c.unit] && !S().lessons[c.unit]?.fin);
  const owedUnit = owed.at(-1)?.unit;
  g.innerHTML = `<div class="cell" id="ready-card"><span class="label">Course readiness${studyInfo("course")}</span><div class="num">${core.mastered || core.seen}<small>of ${core.total} topics ${core.mastered || !core.seen ? "mastered" : "checked"}</small></div>
    ${levelBar(core)}${levelLegend(core)}
    <p>${core.seen ? `${pct(core.readiness)} ready across the course. Topics count fully after you recall them on later days.` : "Answer the questions in a lesson check to start building readiness."}${last ? ` Last practice test · ${Math.round(last.score * 100)}% on ${ktDay(last.t)}.` : ""}</p>
    ${owedUnit ? `<p class="eng-owed"><a href="/lesson/${owedUnit}/wrap">Check what you learned in ${esc(LESSONS[owedUnit].title)} →</a></p>` : ""}
    <div class="stage-prog"><span class="label">Lessons</span><p><b>${sp.lessonsDone} / ${sp.lessonsTotal}</b> read · <b>${sp.lessonsChecked}</b> checked</p><details class="stage-bank"><summary>Readiness by stage</summary><ul class="eng-stages">${stageLines()}</ul><a class="btn ghost arrow" href="/map" style="padding:0">Readiness by topic</a></details></div></div>`
    + (missed ? `<div class="cell" id="blind-card">${blindLabel}<div class="num">${missed}<small>${missed === 1 ? "question" : "questions"}</small></div><p>${note}</p><a class="go btn arrow" href="/blindspots">Review blind spots</a><a class="btn ghost arrow go-sg" href="/guide" style="padding:0">Study guide</a></div>`
      : `<div class="cell" id="blind-none">${blindLabel}<div class="num">0</div><p>Questions you miss in lessons or tests will appear here.</p></div>`);
  p.append(g);
  const backup = backupReminder();
  if (backup) p.append(backup);
  nx.classList.add("home-flight","return-flight");
  const brief = h("div",{class:"home-next"});
  brief.append(...nx.childNodes); nx.append(brief);
  completeHome(p);
}

function completeHome(p) {
  finishHome(p);
  if (p.querySelector(".start-preview")) p.querySelector(".session-link").after(onboarding());
  const display=p.querySelector(".home-flight");
  const pending = upcoming();
  if (pending.length) {
    const item = pending[0], target = entryTarget(item.key);
    const plan = h("section",{class:"home-plan"},
      h("div",{},h("span",{class:"label"},"My plan · " + pending.length + " to practice"),
        h("a",{href:target?.href || "/notebook"},item.next + (target ? " →" : ""))),
      h("a",{class:"btn",href:"/notebook"},"View plan"));
    (p.querySelector(".last-opened") || display).after(plan);
  }
}

// Keep each lesson a single target. Extra practice lives at the end
// of an open lesson and stays one tap away for returning students.
function row(L) {
  const g = readingProgress(L.id), path = PATH[L.id];
  const m = unitMastery(L.id), checked = g.done && unitChecked(L.id);
  const state = checked ? "Checked" : g.done ? "Read" : g.read ? `${g.read} of ${g.pages} pages` : "";
  const topics = m.total && m.seen ? ` · ${m.seen} of ${m.total} topics checked` : "";
  const act = L.id === "gl19" ? "Results" : g.done && m.seen < m.total ? "Check" : "Practice";
  const review = g.read && (path?.count || m.total || L.id === "gl19")
    ? `<a class="unit-practice" href="/lesson/${L.id}/wrap" aria-label="${esc(L.title)} · ${act}">${act} →</a>` : "";
  return `<div class="lrow course-unit"><a class="row" href="${readingLink(L.id, g)}"><span class="code" aria-label="${lessonTag(L.id)}">${lessonNumber(L.id)}</span><span><span class="t">${esc(L.title)}</span><span class="s">${esc(L.short || "")}</span>
      <span class="lp">About ${path?.minutes || 15} min${state ? ` · <span class="fin${checked ? " eng-checked" : ""}">${state}</span>` : ""}${topics}</span></span><span aria-hidden="true" class="chev">→</span></a>${review}</div>`;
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
  const action = ns.kind === "resume" ? "Resume check" : ns.kind === "cp" ? "Start quick check" : next.started ? "Continue lesson" : count || ns.lid !== ORDER[0] ? "Start lesson" : "Begin lesson 1";
  p.innerHTML = `<section class="hero course-hero"><div><span class="label">Private pilot · ${count} / ${ORDER.length} lessons read</span><h1>Your course</h1></div>
    <a class="notebook-link" href="/notebook">${icon("bookmark")}My study notes</a></section>
    ${focus ? `<section class="study-next"><div><span class="label">${next.started ? "Pick up here" : count ? "Up next" : "Start here"} · ${lessonTag(focus.id)}</span>
    <h2>${esc(focus.title)}</h2><p>${esc(next.detail || "")}</p>
    <a class="btn pri arrow" href="${ns.href}">${action}</a></div><img class="next-plane" src="/assets/skyhawk-home.webp" alt=""></section>` : ""}
    <div class="finder study-find"><div class="field search">${icon("search")}<input type="search" id="cq" placeholder="Lessons, terms, diagrams" aria-label="Search the course" autocomplete="off" enterkeyhint="go"></div>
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
    <section class="eng-guide" aria-labelledby="eng-guide-title"><div class="list-head"><h2 id="eng-guide-title">Study by skill</h2><a href="/guide">Full study guide →</a></div>
    <div class="eng-skills">${SKILLS.map(s => `<a href="/guide/${esc(s.id)}">${esc(s.title)}</a>`).join("")}</div></section>
    <details class="study-options check-pages"><summary>More ways to study</summary><a href="/session">Plan a study session</a><a href="/flight/trips/capstone">Course flight · One flight, start to finish</a><a href="/today">Quick practice</a><a href="/map">Readiness by topic</a><a href="/coverage">Skills checklist</a><a href="/sim">Optional timed practice</a><a href="/presolo">Pre-solo review</a></details>${foot()}`;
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
  // Home and Course share this module. Keep the search engine and its
  // term index out of the initial reading path until someone looks up a word.
  let results, preparing;
  const prepareSearch = () => {
    if (!preparing) preparing = loadPart(import.meta.url,"./lookup.js").then(({bindLookup}) => {
      if (!inp.isConnected) return;
      results = bindLookup(host, inp, list, {allowed:filtered, refresh:draw});
      if (inp === document.activeElement) inp.onfocus();
      if (f.q.trim()) draw();
    }).catch(() => {
      preparing = null;
      if (!inp.isConnected || !f.q.trim()) return;
      list.innerHTML = '<div class="lookup-partial"><span role="status">Search couldn’t load. Clear the search to browse lessons.</span><button class="btn search-retry" type="button">Retry search</button></div>';
      list.querySelector(".search-retry").onclick = () => { inp.focus({preventScroll:true}); draw(); };
    });
    return preparing;
  };
  inp.onfocus = prepareSearch;
  inp.onkeydown = e => {
    if (e.key !== "Enter" || e.isComposing || !inp.value.trim()) return;
    e.preventDefault();
    const query = inp.value;
    prepareSearch().then(() => {
      if (results && inp.value === query && inp === document.activeElement) inp.onkeydown(e);
    });
  };
  // Lessons for a subject, grouped under Stage 1 to 4 headers (stage order is the course order)
  const byStage = (ids) => STAGES.map((S0) => { const L = ids.filter((id) => (LESSONS[id].stage || 1) === S0.n); return L.length ? `<div class="list-head section-gap"><span class="label">${esc(S0.title)}</span></div>${L.map((id) => row(LESSONS[id])).join("")}` : ""; }).join("");
  function draw() { const q = f.q.trim();
    tabs.hidden = index.hidden = !!(q || f.subj);
    sub.parentElement.classList.toggle("selected",tabs.hidden);
    const nextCard=p.querySelector(".study-next");
    if(nextCard)nextCard.hidden=tabs.hidden;
    const recent = p.querySelector(".last-opened");
    if (recent) recent.hidden = tabs.hidden;
    reset.hidden = !tabs.hidden;
    for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-pressed", String(f.stage === +b.dataset.stage));
    if (q) {
      if (results) return results(q, !!f.subj);
      list.innerHTML = '<p class="dim mt">Searching…</p>';
      prepareSearch();
      return;
    }
    if (f.subj) { const ids = filtered(); list.innerHTML = ids.length ? byStage(ids) : `<p class="dim mt">Nothing matches.</p>`; return; }
    list.innerHTML = full();
  }
  inp.oninput = () => { f.q = inp.value; keep(); draw(); };
  draw();
}
export function moduleView(host, id) { const m = MODULES.find((x) => x.id === id); const p = page(host); if (!m) { p.innerHTML = "<h2>Module not found.</h2>"; return; }
  p.innerHTML = `<section class="hero"><span class="label">Module${m.partOf ? " · part of " + esc(LESSONS[m.partOf].title) : ""}</span><h1>${esc(m.title)}</h1><p>${esc(m.sub)}. Each unit stands alone and has its own questions that come back for review.</p><div class="btns mt"><a class="btn pri arrow" href="/practice/mod-${m.id}">Practice this module</a></div></section>
  <div class="list-head"><span class="label">Units</span></div>${m.units.map((u) => row(LESSONS[u])).join("")}${foot()}`; }
