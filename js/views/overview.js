import { readingBookmark } from "../core/navigation.js?v=c7741bf882";
import { upcoming, entryTarget } from "../core/study.js?v=c7741bf882";
import { icon } from "./study-tools.js?v=c7741bf882";
import { PATH } from "../../data/path.js?v=c7741bf882";
import { studyInfo, openStudyDialog } from "./studyhelp.js?v=c7741bf882";
import { h, esc, pct, reviewTime } from "../core/util.js?v=c7741bf882";
import { S } from "../core/store.js?v=c7741bf882";
import { nextReviewAt } from "../core/srs.js?v=c7741bf882";
import { STAGES, MODULES, SUBJECTS, MISSIONS } from "../../data/course.js?v=c7741bf882";
import { LESSONS, ORDER } from "../../data/catalog.js?v=c7741bf882";
import { readingProgress, stageProgress, dueIds, nextDue, lessonDone, blindList } from "../core/progress.js?v=c7741bf882";
import { nextStep, readingLink, pagesOf } from "../core/flow.js?v=c7741bf882";
import { searchCourse, loadSearchText, handbookPage } from "../core/course-search.js?v=c7741bf882";
import { dictionary } from "../core/dictionary.js?v=c7741bf882";
import { ktHistory, ktDay } from "../core/kthist.js?v=c7741bf882";
import { REVIEW_SIZE } from "../core/progress.js?v=c7741bf882";
import { page, meter, foot } from "./layout.js?v=c7741bf882";
import { startHero, finishHome } from "./welcome.js?v=c7741bf882";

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
    startHero(p, ns0, next, SL, go);
    next.resume?.(p.querySelector("#begin"));
    lastOpened(p.querySelector(".home-flight"), ns0);
    completeHome(p);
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
        h("a", { class: "btn arrow", href: "#/review/questions" }, due.length > REVIEW_SIZE ? `Review ${REVIEW_SIZE} now` : "Start review"));
    } else status.append(h("span", {}, `Next lesson review ${reviewTime(next)}`));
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
      : `<div class="cell" id="blind-none">${blindLabel}<div class="num">0</div><p>Missed lesson questions will show up here.</p></div>`);
  p.append(g);
  nx.classList.add("home-flight","return-flight");
  const brief = h("div",{class:"home-next"});
  brief.append(...nx.childNodes); nx.append(brief);
  completeHome(p);
}

function completeHome(p) {
  finishHome(p);
  const display=p.querySelector(".home-flight");
  const pending = upcoming();
  if (pending.length) {
    const item = pending[0], target = entryTarget(item.key);
    const plan = h("section",{class:"home-plan"},
      h("div",{},h("span",{class:"label"},"My plan · " + pending.length + " to practice"),
        h("a",{href:target?.href || "#/notebook"},item.next + (target ? " →" : ""))),
      h("a",{class:"btn",href:"#/notebook"},"View plan"));
    (p.querySelector(".last-opened") || display).after(plan);
  }
}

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
  // Keep the picker independent of the optional lesson text. If a request
  // fails, title and term results still work and the next search can retry.
  let text, loading, examples;
  function expandSearch() {
    if (text || loading) return;
    loading = Promise.all([loadSearchText(),import("./examples.js?v=c7741bf882").catch(()=>null)]).then(([data,library]) => {
      examples = library;
      loading = null;
      text = data;
      if (f.q.trim() && list.isConnected && !list.contains(document.activeElement)) draw();
    });
  }
  inp.onfocus = expandSearch;
  function resultRow(x) {
    const contents = `<span class="code">${x.k}</span><span><span class="t">${esc(x.t)}</span><span class="s">${esc(x.s)}</span></span>`;
    return x.term
      ? `<button class="row srow" type="button" data-term="${esc(x.term)}" aria-haspopup="dialog">${contents}<span class="term-icon" aria-hidden="true">i</span></button>`
      : `<a class="row srow" href="${esc(x.href)}">${contents}<span class="chev" aria-hidden="true">→</span></a>`;
  }
  function definition(button, trigger) {
    const entry = dictionary.get(button.dataset.term);
    const src = entry.src ? `<p class="src">${esc(entry.src)}</p>` : "";
    const match=examples?.illustration(entry.term,filtered());
    const dialog=openStudyDialog(host, trigger, entry.term, `<p>${entry.def}</p>${src}${match?examples.exampleButton(match):""}`);
    if(match)dialog.querySelector(".concept-show").onclick=()=>examples.showExample(host,trigger,match,dialog);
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
    const nextCard=p.querySelector(".study-next");
    if(nextCard)nextCard.hidden=tabs.hidden;
    const recent = p.querySelector(".last-opened");
    if (recent) recent.hidden = tabs.hidden;
    reset.hidden = !tabs.hidden;
    for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-pressed", String(f.stage === +b.dataset.stage));
    if (q) {
      const allowed=filtered();
      const r = searchCourse(q, allowed, text);
      const example=examples?.illustration(q,allowed);
      if (text === undefined) expandSearch();
      const ref = handbookPage(q);
      const source = ref ? `<a class="row srow" href="https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf#page=${ref}" target="_blank" rel="noopener noreferrer"><span class="code">FAA</span><span><span class="t">Pilot’s Handbook glossary</span><span class="s">Page G-${ref} · PDF · Opens in a new tab</span></span><span class="chev" aria-hidden="true">↗</span></a>` : "";
      const spelling = text && !r.length && !source && !example && !f.subj && examples?.spellingButton(inp);
      const empty = loading ? "Searching lesson text…" : !text ? "Lesson text is unavailable. Search a title or term, or try again when connected."
        : f.subj ? "No match in this subject. Clear the filter to search the full course."
        : "No match. Try fewer words or a different spelling.";
      list.innerHTML = `<div class="list-head section-gap"><span class="label">Results for “${esc(q)}”</span><span class="pct">${r.length + Number(!!ref) + Number(!!example)}</span></div>` +
        (r.length || source ? r.map(resultRow).join("") + source : example||spelling?"":`<p class="dim mt">${empty}</p>`);
      if(spelling) list.append(spelling);
      if(example){
        const first=list.querySelector(".srow");
        const start=first?.dataset.term&&r[0]?.w===-1?first:list.querySelector(".list-head");
        start.insertAdjacentHTML("afterend",examples.exampleButton(example));
        const show=list.querySelector(".concept-show");
        show.onclick=()=>examples.showExample(host,show,example);
      }
      return;
    }
    if (f.subj) { const ids = filtered(); list.innerHTML = ids.length ? byStage(ids) : `<p class="dim mt">Nothing matches.</p>`; return; }
    list.innerHTML = full();
  }
  inp.oninput = () => { f.q = inp.value; if (f.q.trim()) expandSearch(); keep(); draw(); };
  inp.onkeydown = e => {
    if (e.key !== "Enter" || e.isComposing) return;
    const openFirst = () => {
      const first = list.querySelector(".srow:not([target])");
      if (first?.dataset.term) definition(first, inp);
      else if (first) first.click();
      else if (list.querySelector(".concept-show")) list.querySelector(".concept-show").click();
      else list.querySelector(".search-spelling,a[target]")?.focus();
    };
    e.preventDefault();
    if (!loading || list.querySelector(".srow:not([target])")) return openFirst();
    const requested = inp.value;
    loading.then(() => {
      if (inp.value === requested && inp === document.activeElement) openFirst();
    });
  };
  draw();
}
export function moduleView(host, id) { const m = MODULES.find((x) => x.id === id); const p = page(host); if (!m) { p.innerHTML = "<h2>Module not found.</h2>"; return; }
  p.innerHTML = `<section class="hero"><span class="label">Module${m.partOf ? " · part of " + LESSONS[m.partOf].code : ""}</span><h1>${esc(m.title)}</h1><p>${esc(m.sub)}. Each unit stands alone and has its own questions that come back for review.</p><div class="btns mt"><a class="btn pri arrow" href="#/practice/mod-${m.id}">Practice this module</a></div></section>
  <div class="list-head"><span class="label">Units</span><span class="label info-label">Readiness${studyInfo()}</span></div>${m.units.map((u) => row(LESSONS[u])).join("")}${foot()}`; }
