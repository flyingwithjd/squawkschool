import { studyInfo, readinessRule, blindRule } from "./studyhelp.js?v=491e7fe5cf";
import { validCircuit, phases } from "../core/circuit.js?v=491e7fe5cf";
import { drawing, horizon, rose } from "./illustrations.js?v=491e7fe5cf";
import { h, esc, pct, reviewTime, toast, download, shuffle } from "../core/util.js?v=491e7fe5cf";
import { S, save, exportJSON, importJSON, reset } from "../core/store.js?v=491e7fe5cf";
import { get, nextReviewAt, blindIds } from "../core/srs.js?v=491e7fe5cf";
import { STAGES, MODULES, STAGE_CHECK, SUBJECTS } from "../../data/course.js?v=491e7fe5cf";
import { LESSONS, QUESTIONS, TOPICS, ORDER, lessonItems, secKey } from "../../data/index.js?v=491e7fe5cf";
import { stageProgress, stats, classify, topicList, dueIds, nextDue, nextLesson, weakest, nextChunk, buildQueue, lessonDone, blindList, onlyReached } from "../core/progress.js?v=491e7fe5cf";
import { session, practiceSet } from "./quiz.js?v=491e7fe5cf";
import { nextStep, pagesOf, pageIndex, pageIds, pageStats, wrapPool } from "../core/flow.js?v=491e7fe5cf";
import { blindPages, blindLesson } from "./blindlesson.js?v=491e7fe5cf";
import { G, rich } from "../core/rich.js?v=491e7fe5cf";
import { T5, dayKey } from "../core/today.js?v=491e7fe5cf";
import { ktHistory, ktDay } from "../core/kthist.js?v=491e7fe5cf";
import { reachedSet } from "../core/progress.js?v=491e7fe5cf";
import { recommendedReading, stageReading, BOOKS } from "../core/reading.js?v=491e7fe5cf";
import { mountViz } from "../viz/index.js?v=491e7fe5cf";
const page = (host) => { const p = h("div", { class: "page" }); host.append(p); return p; };
const meter = (x, big) => `<div class="meter${big ? " big" : ""}"><i style="width:${x * 100}%"></i></div>`;
const stageLessons = (s) => [...s.ground, ...s.flight].flatMap((id) => [id, ...((LESSONS[id] && LESSONS[id].includes) || [])]);
const stageIds = (s) => stageLessons(s).flatMap((id) => lessonItems(id, { deep: false }));
const allCourseIds = () => [...new Set([...STAGES.flatMap(stageIds), ...MODULES.flatMap((m) => m.units).flatMap((id) => lessonItems(id, { deep: false }))])];
const curStage = () => { const nl = nextLesson(); const L = nl && LESSONS[nl]; return STAGES.find((s) => s.n === ((L && L.stage) || 1)) || STAGES[0]; };
const foot = () => `<div class="footer">Squawk School is a study aid for ground training. It does not replace instruction from an authorized instructor, the FAA handbooks, the regulations, or your aircraft's Pilot's Operating Handbook. Figures for the Cessna 172S are stated from the manufacturer's published limitations for study; always use the POH for the airplane you fly. <a href="#/about">Sources and licenses</a></div>`;

export function home(host) {
  const p = page(host);
  p.classList.add("home-page");
  // No progress = no question answered yet. Until then the page is just a clear way in: Begin, and the airplane.
  const answered = Object.values(S().items).some((it) => it && it.n > 0);
  if (!answered) {
    const ns0 = nextStep(); const started = Object.values(S().lessons).some((x) => x && (x.read || []).length) && ns0.lid; const SL = started && LESSONS[ns0.lid];
    const go = started ? ns0.href : `#/lesson/${ORDER.find((id) => LESSONS[id])}/0`;
    p.innerHTML = `<section class="home-flight"><div class="hero hero-start">
      <span class="label">Private pilot ground school</span><h1>Learn it. <span>Squawk it.</span></h1>
      <p>Get to know the Cessna 172S, practice radio calls and test your decisions from preflight to landing.</p>
      <div class="btns start-btns"><a class="btn pri arrow" id="begin" href="${go}">${started ? (ns0.kind === "cp" ? `Quick Check · ${esc(SL.code)}` : `Continue ${esc(SL.code)}`) : "Begin"}</a><a class="btn" href="#/course">Browse the course</a></div>
    </div></section>`;
    finishHome(p);
    return;
  }
  // With progress, three things and nothing else: where to continue, how ready you are, and what to revisit.
  const CS = curStage(); const sp = stageProgress(CS.n);
  p.innerHTML = `<section class="hero now-hero"><span class="label">${esc(CS.title)}</span><h1>Welcome back</h1></section>`;
  // 1. One clear next step: the quick check you reached, the lesson you are in, or the next lesson.
  const ns = nextStep(); const NL = ns.lid && LESSONS[ns.lid];
  const nx = h("section", { class: "nextstep", id: "next-step" });
  if (ns.kind === "exam") nx.innerHTML = `<span class="label">Next</span><h2>End-of-course exam</h2><p>Every lesson is finished. Take the timed, mixed written exam.</p><div class="btns mt"><a class="btn pri arrow" href="#/check/s4">Start the exam</a></div>`;
  else { const lab = ns.kind === "cp" ? `Quick Check · ${NL.code}` : ns.kind === "continue" ? `Continue · ${NL.code}` : `Up next · ${NL.code}`;
    const sub = ns.kind === "cp" ? `${ns.left} question${ns.left === 1 ? "" : "s"} on the pages you just read.` : NL.short || "";
    const btn = ns.kind === "cp" ? "Start the Quick Check" : ns.kind === "continue" ? "Continue" : ns.nRead ? "Continue" : "Begin";
    nx.innerHTML = `<span class="label">${esc(lab)}</span><h2>${esc(NL.title)}</h2><p>${esc(sub)}</p>${ns.nPages && ns.nRead ? `<div class="ns-prog"><span class="label">${ns.nRead} of ${ns.nPages} pages</span>${meter(ns.nRead / ns.nPages)}</div>` : ""}<div class="btns mt"><a class="btn pri arrow" id="next-go" href="${ns.href}">${btn}</a>${ns.kind === "cp" ? `<a class="btn ghost" href="#/lesson/${NL.id}">Keep reading</a>` : ""}</div>`; }
  // Lessons whose pages are read but whose questions are mostly unanswered: a compact list (curriculum order, up to 4).
  const kcs = ORDER.filter((lid) => LESSONS[lid] && (S().lessons || {})[lid]).map((lid) => ({ lid, g: lprog(lid) })).filter((x) => x.g.pages && x.g.read >= x.g.pages && x.g.q && x.g.ans / x.g.q < 0.8);
  if (kcs.length) nx.insertAdjacentHTML("beforeend", `<div class="ns-kcs" id="ns-kcs"><span class="label">Finish the questions</span>${kcs.slice(0, 4).map((x) => `<a class="ns-kc" href="#/lesson/${x.lid}/wrap"><span>${esc(LESSONS[x.lid].code)} Knowledge Check</span><span class="ns-kc-n">${x.g.ans} / ${x.g.q} answered →</span></a>`).join("")}${kcs.length > 4 ? `<a class="ns-more" href="#/course">More in Course →</a>` : ""}</div>`);
  p.append(nx);
  const due = dueIds(), next = nextDue();
  if (Number.isFinite(next)) {
    const status = h("div", { class: "review-status" });
    if (due.length) {
      status.append(h("span", {}, `${due.length} question${due.length === 1 ? "" : "s"} due for review`),
        h("a", { class: "btn arrow", href: "#/review" }, "Start review"));
    } else status.append(h("span", {}, `Next review ${reviewTime(next)}`));
    p.append(status);
  }
  // 2. Readiness (the current stage) and 3. blind spots: the questions you missed, nothing about what you have not studied yet.
  const open = blindList(); const kt = ktHistory(), last = kt[kt.length - 1];
  const g = h("div", { class: "grid g2 now-cards" });
  const sr = sp.studiedReadiness;
  const studied = { known: sp.studiedKnown, total: sp.studiedTotal };
  const blindLabel = `<span class="label">Blind spots${studyInfo("blind")}</span>`;
  g.innerHTML = `<div class="cell" id="ready-card"><span class="label">${esc(CS.title)} · studied readiness${studyInfo("studied", studied)}</span><div class="num">${sr == null ? "–" : pct(sr)}</div>${meter(sr || 0, true)}
    <p>${studied.total ? `${studied.known} of ${studied.total} questions known for sure in the units you’ve practiced.` : "Answer a question to start tracking this stage."}${last ? ` Your practice test score was ${Math.round(last.score * 100)}% on ${ktDay(last.t)}.` : ""}</p>
    <div class="stage-prog"><span class="label">${esc(CS.title)} progress</span><p><b>${sp.lessonsDone} / ${sp.lessonsTotal}</b> units finished · <b>${sp.mastered} / ${sp.total}</b> known for sure</p>${meter(sp.readiness)}</div><a class="go btn ghost arrow" href="#/map" style="padding:0">By topic</a></div>`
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
  display.insertAdjacentHTML("beforeend",`<div class="hero172-slot">${horizon()}${rose()}</div>`);
  const slot=display.querySelector(".hero172-slot");
  import("./hero172.js?v=491e7fe5cf").then(m=>{if(slot.isConnected)m.mountHero172(slot)});
  const lab=S().lab;
  const count=validCircuit(lab) ? lab.answers.filter(Number.isInteger).length : 0;
  const card=(href,key,title,copy)=>`<a href="${href}" class="home-card">${drawing(key)}<div><h3>${title}</h3><p>${copy}</p></div><span aria-hidden="true">↗</span></a>`;
  p.insertAdjacentHTML("beforeend",`<section class="home-practice"><div class="list-head"><h2>Practice</h2><a href="#/tools">All tools →</a></div>
    <div class="home-options">
      ${card("#/flight","route","Flight Lab",count ? `${count} of ${phases.length} decisions · ${count===phases.length?"Review your flight":"Pick up where you left off"}`:"Work through six decisions on one circuit.")}
      ${card("./radio/","tower","Radio trainer","Talk to Ground, Tower or local traffic.")}
      ${card("#/ktest","test","Practice test","60 FAA-style questions in two hours.")}
    </div></section>${foot()}`);
}
// ---- Today's 5 and the scenario of the day (reachable from Tools) ----
// Up to 5 questions for today: blind spots that are ready, then due reviews, then new questions from pages you've read.
function todayQueue() { const ready = blindList({ ready: true }), due = dueIds(), pool = onlyReached(allCourseIds());
  const fresh = pool.filter((id) => !get(id) || !get(id).n);
  return [...new Set([...ready, ...due, ...shuffle(fresh)])].slice(0, T5.GOAL); }
// Scenario of the day: one scenario card per day, picked from lessons you've opened (any lesson if none yet). Same pick all day.
async function scenOfDay() { const { SCEN } = await import("../../data/scenarios.js?v=491e7fe5cf");
  const R = reachedSet(), seen = new Set([...R].map((k) => k.split("/")[0]));
  let pool = Object.entries(SCEN).filter(([l]) => seen.has(l)); if (!pool.length) pool = Object.entries(SCEN);
  const all = pool.flatMap(([l, a]) => a.map((s) => ({ l, s }))); if (!all.length) return null;
  let x = 0; for (const ch of dayKey()) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  const d = all[x % all.length]; return { ...d, lt: (LESSONS[d.l] && LESSONS[d.l].title) || d.l }; }
export async function scenario(host) { const p = page(host); const d = await scenOfDay(); if (!d || !p.isConnected) return;
  p.innerHTML = `<section class="hero"><span class="label">Scenario of the day</span><h1>${esc(d.s.t)}</h1><p>From <a href="#/lesson/${d.l}/scn">${esc(d.lt)}</a>. A new one each day, from lessons you've opened.</p></section>`;
  const vh = h("div", { class: "sod-viz" }); p.append(vh);
  mountViz(vh, { type: "scenario", opts: { set: d.l, only: d.s.id, onDone: () => T5.sodMark() } });
  const b = h("div", { class: "btns mt" }); b.innerHTML = `<a class="btn ghost arrow" href="#/">Back to Now</a> <a class="btn ghost arrow" href="#/lesson/${d.l}/scn">More scenarios from this lesson</a>`; p.append(b); }
export function today(host) { const q = todayQueue();
  if (!q.length) { const p = page(host), due = nextDue();
    p.innerHTML = `<section class="hero"><span class="label">Today's 5</span><h1>${Number.isFinite(due) ? "You’re caught up" : "Nothing to ask yet"}</h1><p>${Number.isFinite(due) ? `Next review ${reviewTime(due)}. Open another lesson page to unlock new questions.` : "Read a lesson page first. Today’s 5 only asks about pages you’ve opened."}</p><div class="btns mt"><a class="btn pri arrow" href="#/">Back to Now</a></div></section>`; return; }
  return runSession(host, { queue: q, mode: "learn", title: "Today's 5", label: "Today's 5", onAnswer: () => T5.answered(), onExit: () => (location.hash = "#/") }); }
const lessonStarted = (id) => ((S().lessons[id] || {}).read || []).length > 0;
// Pages read and questions answered for a lesson (the Knowledge Check pool), shared by Course and Now.
function lprog(id) { const L = LESSONS[id]; const pg = pagesOf(id); const rd = new Set(((S().lessons[id] || {}).read) || []); const pool = wrapPool(id, pg, !L.includes);
  const st = stats(pool);
  return { pages: pg.length, read: pg.filter((x) => rd.has(x.id)).length, q: pool.length, ans: st.seen, stats: st }; }
const SC_OF = Object.fromEntries(Object.entries(STAGE_CHECK).map(([k, c]) => [c.id, k]));
function row(L) { const done = lessonDone(L.id); const started = lessonStarted(L.id); const g = lprog(L.id); const st = g.stats; const sc = SC_OF[L.id];
  const line = `${g.read} / ${g.pages} pages${g.q ? ` · ${g.ans} / ${g.q} answered` : ""}`;
  const pills = (g.q ? `<a class="kc-pill" href="#/lesson/${L.id}/wrap">Knowledge Check</a>` : "") + (sc ? `<a class="kc-pill sc" href="#/check/${sc}/written">${sc === "s4" ? "Final exam" : "Timed written"}</a>` : "");
  return `<div class="lrow${sc ? " stagecheck" : ""}"><a class="row" href="#/lesson/${L.id}"><span class="code">${esc(L.code)}</span><span><div class="t">${esc(L.title)}${L.kind === "module" ? ' <span class="tag">Unit</span>' : ""}${sc ? ' <span class="tag acc">Stage Check</span>' : ""}</div><div class="s">${esc(L.short || "")}${done ? ' · <span class="fin">Finished</span>' : ""}</div><div class="lp">${line}</div></span><span class="rd"><div class="meter"><i style="width:${st.readiness * 100}%"></i></div><span class="pr">${started || st.seen ? pct(st.readiness) : "–"}</span></span></a>${pills ? `<div class="lpills">${pills}</div>` : ""}</div>`; }
// Course: search (lessons, pages, glossary terms; a hit opens the page itself) and filter chips (stage, subject, weak or
// not started). With nothing typed or picked it is the full course in stage order.
const CF_KEY = "sqs.cf"; const cfLoad = () => { try { return JSON.parse(sessionStorage.getItem(CF_KEY)) || {}; } catch (e) { return {}; } };
export function course(host) {
  const p = page(host); const f = { q: "", subj: "", ...cfLoad() }; delete f.stage; delete f.status; const keep = () => { try { sessionStorage.setItem(CF_KEY, JSON.stringify(f)); } catch (e) {} };
  // Units taught inside a lesson: its own includes, plus module units (V-Speeds, Wind, Radio, Flows...) whose parent it is.
  const inc = (L) => [...(L.includes || []), ...MODULES.filter((m) => m.partOf === L.id).flatMap((m) => m.units)].map((u) => LESSONS[u]).filter(Boolean);
  const loose = (S0) => MODULES.filter((m) => !m.partOf).flatMap((m) => m.units).map((u) => LESSONS[u]).filter((L) => L && (L.stage || 1) === S0.n);
  const stageBlock = (S0) => `<section class="section-gap course-stage" id="stage-${S0.n}"><div class="list-head"><span class="label">${esc(S0.title)} · ground</span><span class="label info-label">Readiness${studyInfo()}</span></div>
    <p class="dim" style="font-size:15.5px;margin:10px 6px 6px">${esc(S0.sub)}</p>
    ${S0.ground.map((id) => { const L = LESSONS[id]; const kids = inc(L); return row(L) + (kids.length ? `<div class="subrows">${kids.map((U) => row(U)).join("")}</div>` : ""); }).join("")}
    ${loose(S0).map((U) => row(U)).join("")}
    ${S0.flight.length ? `<div class="list-head section-gap"><span class="label">${esc(S0.title)} · flight lesson briefings</span><span class="label info-label">Readiness${studyInfo()}</span></div>${S0.flight.map((id) => row(LESSONS[id])).join("")}` : ""}</section>`;
  const full = () => `<nav class="course-jump" aria-label="Jump to stage">${STAGES.map(s=>`<button type="button" data-stage="${s.n}"><span>Stage ${s.n}</span><small>${stageProgress(s.n).lessonsDone} / ${stageProgress(s.n).lessonsTotal} ${stageProgress(s.n).lessonsTotal===1?"unit":"units"}</small></button>`).join("")}</nav>${STAGES.map(stageBlock).join("")}
  <div class="list-head section-gap"><span class="label">Modules · the same units grouped by subject</span><span class="label info-label">Readiness${studyInfo()}</span></div>
  ${MODULES.map((m) => { const st = stats(m.units.flatMap((u) => lessonItems(u))); return `<a class="row" href="#/module/${m.id}"><span class="code">${esc(m.id.toUpperCase().slice(0, 6))}</span><span><div class="t">${esc(m.title)}</div><div class="s">${esc(m.sub)}</div></span><span class="rd"><div class="meter"><i style="width:${st.readiness * 100}%"></i></div><span class="pr">${st.seen ? pct(st.readiness) : "–"}</span></span></a>`; }).join("")}`;
  p.innerHTML = `<section class="hero course-hero"><span class="label">Course</span><h1>Find a lesson</h1><p>Search by topic or jump to a stage. Each bar shows the share of questions you know for sure.</p></section>
  <div class="finder"><div class="field search"><input type="search" id="cq" placeholder="Search lessons, pages and terms" aria-label="Search lessons, pages and terms" autocomplete="off" enterkeyhint="go"></div>
  <div class="chips frow" id="cf-subj" role="group" aria-label="Subject"></div></div>
  <div id="clist"></div>
  <div class="btns mt2"><a class="btn arrow" href="#/coverage">Syllabus checklist</a><a class="btn arrow" href="#/presolo">Pre-solo written</a></div>${foot()}`;
  const inp = p.querySelector("#cq"); inp.value = f.q; const list = p.querySelector("#clist");
  const chip = (txt, on, fn, extra = "") => { const b = h("button", { class: "chip" + (on ? " on" : "") + extra, type: "button", "aria-pressed": on ? "true" : "false" }, txt); b.onclick = fn; return b; };
  function chipsDraw() { const b = p.querySelector("#cf-subj"); b.innerHTML = "";
    SUBJECTS.forEach((s) => b.append(chip(s.title, f.subj === s.id, () => { f.subj = f.subj === s.id ? "" : s.id; upd(); }))); }
  const allLessons = () => [...ORDER.filter((id) => LESSONS[id]).flatMap((id) => [id, ...((LESSONS[id].includes) || [])]), ...Object.keys(LESSONS).filter((id) => !ORDER.includes(id) && !Object.values(LESSONS).some((L) => (L.includes || []).includes(id)))];
  function filtered() { const sub = f.subj && SUBJECTS.find((s) => s.id === f.subj); return [...new Set(allLessons())].filter((id) => !sub || sub.lessons.includes(id)); }
  function search(q) { const toks = q.toLowerCase().split(/\s+/).filter(Boolean); const has = (s) => { s = s.toLowerCase(); return toks.every((t) => s.includes(t)); }; const PI = pageIndex(); const out = [];
    const ok = new Set(filtered());
    for (const id of allLessons()) { const L = LESSONS[id]; if (ok.has(id) && has(`${L.code} ${L.title} ${L.short || ""}`)) out.push({ k: "Lesson", href: `#/lesson/${id}`, t: L.title, s: `${L.code} · Stage ${L.stage || 1}${L.short ? " · " + L.short : ""}`, w: has(L.title) ? 0 : 1 }); }
    for (const id of allLessons()) { if (!ok.has(id)) continue; const L = LESSONS[id]; (PI.lessons[id] || []).forEach(([sid, label, title], i) => { if (has(`${title} ${label}`)) out.push({ k: "Page", href: `#/lesson/${id}/${sid}`, t: title || label, s: `${L.code} ${L.title} · page ${i + 1}`, w: has(title) ? 2 : 3 }); }); }
    for (const k of Object.keys(G)) { const g = G[k]; if (!has(g.term || k)) continue; const at = PI.terms[Object.keys(PI.terms).find((x) => x.toLowerCase() === k)] || null; const [lid, sid] = at ? at.split("/") : [];
      const pg = lid && (PI.lessons[lid] || []).find((x) => x[0] === sid); const def = String(g.def || "").replace(/<[^>]+>/g, "");
      out.push({ k: "Term", href: pg ? `#/lesson/${lid}/${sid}` : `#/glossary/${encodeURIComponent(k)}`, t: g.term || k, s: `${def.length > 90 ? def.slice(0, 88) + "…" : def}${pg ? ` · ${LESSONS[lid].code} ${pg[2] || pg[1]}` : ""}`, w: (g.term || k).toLowerCase() === q.toLowerCase() ? -1 : 4 }); }
    return out.sort((a, b) => a.w - b.w).slice(0, 30); }
  // Lessons for a subject, grouped under Stage 1 to 4 headers (stage order is the course order)
  const byStage = (ids) => STAGES.map((S0) => { const L = ids.filter((id) => (LESSONS[id].stage || 1) === S0.n); return L.length ? `<div class="list-head section-gap"><span class="label">${esc(S0.title)}</span></div>${L.map((id) => row(LESSONS[id])).join("")}` : ""; }).join("");
  function draw() { const q = f.q.trim();
    if (q) { const r = search(q); list.innerHTML = `<div class="list-head section-gap"><span class="label">Results for “${esc(q)}”</span><span class="pct">${r.length}</span></div>` + (r.length ? r.map((x) => `<a class="row srow" href="${x.href}"><span class="code">${x.k}</span><span><div class="t">${esc(x.t)}</div><div class="s">${esc(x.s)}</div></span></a>`).join("") : `<p class="dim mt">No match. Try a shorter word, or clear the subject.</p>`); return; }
    if (f.subj) { const ids = filtered(); list.innerHTML = ids.length ? byStage(ids) : `<p class="dim mt">Nothing matches.</p>`; return; }
    list.innerHTML = full();
    for(const b of list.querySelectorAll("[data-stage]")) b.onclick=()=>{
      const block=p.querySelector("#stage-"+b.dataset.stage);
      block.tabIndex=-1;
      block.focus({preventScroll:true});
      block.scrollIntoView({block:"start"});
    };
  }
  function upd() { keep(); chipsDraw(); draw(); }
  inp.oninput = () => { f.q = inp.value; keep(); draw(); };
  inp.onkeydown = (e) => { if (e.key === "Enter") { const a = list.querySelector("a.row"); if (a) { e.preventDefault(); location.hash = a.getAttribute("href"); } } };
  chipsDraw(); draw();
}
export function moduleView(host, id) { const m = MODULES.find((x) => x.id === id); const p = page(host); if (!m) { p.innerHTML = "<h2>Module not found.</h2>"; return; }
  const ids = m.units.flatMap((u) => lessonItems(u));
  p.innerHTML = `<section class="hero"><span class="label">Module${m.partOf ? " · part of " + LESSONS[m.partOf].code : ""}</span><h1>${esc(m.title)}</h1><p>${esc(m.sub)}. Each unit stands alone and has its own questions that come back for review.</p><div class="btns mt"><a class="btn pri arrow" href="#/practice/mod-${m.id}">Practice this module</a></div></section>
  <div class="list-head"><span class="label">Units</span><span class="label info-label">Readiness${studyInfo()}</span></div>${m.units.map((u) => row(LESSONS[u])).join("")}${foot()}`; }
function runSession(host, opts) { const p = page(host); const s = session(p, { ...opts, onExit: opts.onExit || (() => history.length > 1 ? history.back() : (location.hash = "#/")) }); return s; }
export function review(host) { const due = dueIds(); const pool = onlyReached(allCourseIds());
  const seen = pool.filter((id) => get(id) && get(id).n).sort((a, b) => (get(a).ivl - get(b).ivl));
  if(!seen.length && !due.length){
    const p=page(host);
    p.innerHTML=`<section class="hero review-new">${drawing("radar")}<span class="label">Review${studyInfo()}</span><h1>Build your review list</h1><p>Answer a few questions in a lesson. They’ll return here for practice as your recall fades.</p>
      <div class="btns mt"><a class="btn pri arrow" href="${nextStep().href || "#/course"}">Go to your lesson</a><a class="btn" href="#/flight">Try Flight Lab</a></div></section>`;
    return;
  }
  const prioritized = () => [...new Set([...blindList({ ready: true }), ...dueIds()])];
  return runSession(host, { queue: prioritized().slice(0, 25), more: (ex) => prioritized().filter((id) => !ex.has(id)).slice(0, 10),
    mode: "review", title: "Review", label: due.length ? `Review · ${due.length} ready` : "Review",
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
export function guide(host) {
  const p = page(host); const rec = recommendedReading().slice(0, 8);
  const recRow = (r) => { const n = r.weakCount, lc = r.lessons.slice(0, 3); const l1 = lidOf(lc[0]);
    return `<li class="sg-row"><div class="sg-main"><span class="sg-ch">${esc(r.chapter)}</span><span class="sg-t">${esc(r.title)}</span><span class="sg-why">${n} question${n === 1 ? "" : "s"} to review${lc.length ? " · from " + lc.map(esc).join(", ") : ""}</span></div><div class="sg-act">${ext(r, "Read")}${l1 ? `<a class="sg-open" href="#/lesson/${l1}">Open ${esc(lc[0])}</a>` : ""}</div></li>`; };
  const listRow = (r) => `<li class="sg-row"><div class="sg-main"><span class="sg-ch">${esc(r.chapter)}</span><span class="sg-t">${esc(r.title)}</span><span class="sg-why">${r.lessons.slice(0, 6).map(esc).join(", ")}</span></div><div class="sg-act">${ext(r)}</div></li>`;
  p.innerHTML = `<section class="hero"><span class="label">Study guide</span><h1>What to read</h1><p>Every question here comes from an FAA source. These are the chapters behind what you've missed, then a reading list for each stage. Your airplane's POH comes from your flight school or the manufacturer.</p></section>
  <section class="section-gap" id="sg-rec"><div class="list-head"><span class="label">Recommended for you</span>${rec.length ? `<span class="pct">${rec.length}</span>` : ""}</div>
  ${rec.length ? `<ul class="sg-list mt">${rec.map(recRow).join("")}</ul><div class="btns mt"><a class="btn arrow" href="#/blindspots">Practice your blind spots</a></div>` : `<p class="dim mt" id="sg-none">No weak spots yet. Answer some questions and your personalized reading list will appear here.</p>`}</section>
  ${STAGES.map((s) => { const rs = stageReading(s); return rs.length ? `<section class="section-gap sg-stage" id="sg-${s.id}"><div class="list-head"><span class="label">${esc(s.title)} reading</span></div><p class="dim" style="font-size:16px;margin:6px 0 0">${esc(s.sub)}</p><ul class="sg-list mt">${rs.map(listRow).join("")}</ul></section>` : ""; }).join("")}
  <p class="dim mt" style="font-size:14px">Books: ${["PHAK", "AFH", "AWH", "AIM", "CFR"].map((b) => `<b>${b}</b> ${esc(BOOKS[b])}`).join(" · ")}. Links open the official FAA or eCFR page in a new tab.</p>${foot()}`;
}
export function tools(host) {
  const p = page(host); const sims = S().sims || []; const kt = ktHistory(), last = kt[kt.length - 1];
  const lastKt = last ? `Last: ${Math.round(last.score * 100)}% on ${ktDay(last.t)}.` : "No hints. FAA figures. 70% to pass.";
  const lastSim = sims.length ? ` Last score ${Math.round(sims[sims.length - 1].score * 100)}%.` : "";
  const row = (href, title, sub) => `<a class="tool-row" href="${href}"><span><div class="t">${title}</div><div class="s">${sub}</div></span><span class="chev" aria-hidden="true">→</span></a>`;
  p.innerHTML = `<section class="hero tools-hero"><div><span class="label">Tools</span><h1>Practice &amp; reference</h1></div><a class="tools-set" href="#/settings">Settings</a></section>
  <a class="tool-feat lab-feature" href="#/flight">${drawing("route")}<span class="label">Flight Lab</span><h3>Fly a practice circuit</h3><p>Make six decisions at Squawk Field and revisit the skills you missed.</p><span class="go btn arrow">Open Flight Lab</span></a>
  <div class="tools-group" id="tools-practice">
    <span class="label tools-head">Test yourself</span>
    <a class="tool-feat" id="ktest-tile" href="#/ktest">${drawing("test")}<span class="label">FAA-style knowledge test</span><h3>60 questions, 2 hours</h3><p>${lastKt}</p><span class="go btn pri arrow">Start</span></a>
    <div class="tool-list">
      ${row("#/sim", "Stage Checks", `Timed written, 80% to pass.${lastSim}`)}
      ${row("#/today", "Quick practice", "Up to five new or due questions")}
      ${row("#/scenario", "Scenario of the day", "Two decisions, a new one each day")}
      ${row("#/oral", "Checkride oral", "Practice the oral, task by task")}
      ${row("#/presolo", "Pre-solo written", "Before your first solo")}
      ${row("#/figures", "Figure practice", "The FAA's own test figures")}
    </div>
  </div>
  <div class="tools-group" id="tools-radio">
    <span class="label tools-head">Radio</span>
    <a class="tool-feat" id="radio-tile" href="./radio/">${drawing("tower")}<span class="label">3D Radio Trainer</span><h3>Radio practice</h3><p>Practice one call, try a listening drill or fly from a non-towered field into Class C.</p><span class="go btn pri arrow">Open Radio</span></a>
  </div>
  <div class="tools-group" id="tools-proc">
    <span class="label tools-head">Procedures</span>
    <a class="tool-feat" id="proc-tile" href="#/procedures">${drawing("radar")}<span class="label">Checklists</span><h3>From walk-around to shutdown</h3><p>Every normal-procedure flow, plus emergencies, in one place.</p><span class="go btn pri arrow">Open</span></a>
    <div class="tool-list">
      ${row("#/procedures/walk", "Preflight walk-around", "Eight stations, cabin to left wing")}
      ${row("#/procedures/start", "Engine start", "The start flow, from setup to after start")}
      ${row("#/procedures/landing", "Normal landing", "Speed, flaps, mains first, gentle nose")}
    </div>
  </div>
  <div class="tools-group" id="tools-lookup">
    <span class="label tools-head">Reference</span>
    <div class="tool-list">
      ${row("#/guide", "Study guide", "Which FAA chapters to read, for you and for each stage")}
      ${row("#/glossary", "Glossary", `${Object.keys(G).length} terms`)}
      ${row("#/lesson/vs1", "V-speeds", "What V<sub>FE</sub>, V<sub>NO</sub> and V<sub>Y</sub> mean")}
      ${row("#/accidents", "Accidents", "How good flights go wrong")}
      ${row("#/acs", "ACS map", "Where you stand, task by task")}
      ${row("#/coverage", "Syllabus checklist", "Every item, ticked off")}
    </div>
  </div>${foot()}`;
}
export { sim, check } from "./checks.js?v=491e7fe5cf";
export function glossary(host, focus) { const p = page(host); const keys = Object.keys(G).sort(); const slug = (k) => k.replace(/\s+/g, "-");
  p.innerHTML = `<section class="hero"><span class="label">Glossary</span><h1>Terms, plainly</h1><p>Every underlined term in a lesson opens its definition. Airspeed symbols like V<sub>FE</sub> are explained with the dial in <a href="#/lesson/vs1">V-speeds</a>.</p></section>`;
  const inp = h("input", { type: "search", placeholder: "Search terms and definitions", "aria-label": "Search terms and definitions" }); p.append(h("div", { class: "field", style: "max-width:28rem" }, inp)); const list = h("div", { class: "mt" }); p.append(list);
  const draw = () => { const q = inp.value.trim().toLowerCase(); list.innerHTML = keys.filter((k) => !q || k.includes(q) || G[k].def.toLowerCase().includes(q)).map((k) => `<div class="row grow" id="g-${esc(slug(k))}" style="grid-template-columns:1fr;gap:6px"><div class="t">${esc(G[k].term)}</div><div class="s" style="font-size:16px">${G[k].def}${G[k].src ? ` <span class="src">${esc(G[k].src)}</span>` : ""}${G[k].more ? ` <a class="src" href="${esc(G[k].more[0])}">${esc(G[k].more[1])}</a>` : ""}</div></div>`).join("") || `<p class="dim">No match.</p>`; };
  inp.oninput = draw; draw();
  if (focus) { const row = list.querySelector(`#g-${CSS.escape(slug(focus.toLowerCase()))}`); if (row) { row.classList.add("hit"); setTimeout(() => row.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 60); } } }
export function settings(host) { const p = page(host); const st = S();
  p.innerHTML = `<section class="hero"><span class="label">Progress and settings</span><h1>Your study progress</h1><p>Course and Flight Lab progress save in this browser. Export a backup before clearing site data or changing devices. Radio keeps a separate history.</p></section>`;
  const c2 = h("div", { class: "card" }); c2.innerHTML = `<span class="label">New questions per session</span><p class="dim mt" style="font-size:16px">How many new questions each practice session adds, after the ones that are ready to review.</p>`;
  const ch2 = h("div", { class: "chips mt" }); [6, 12, 20].forEach((n) => { const b = h("button", { class: "chip" + (st.settings.newPerSession === n ? " on" : ""), type: "button" }, String(n)); b.onclick = () => { st.settings.newPerSession = n; save(); ch2.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b)); }; ch2.append(b); }); c2.append(ch2);
  const c3 = h("div", { class: "card" }); c3.innerHTML = `<span class="label">Backup</span><p class="dim mt" style="font-size:16px">${Object.keys(st.items).length} items with history. Started ${new Date(st.created).toLocaleDateString()}.</p>`;
  const ex = h("button", { class: "btn", type: "button" }, "Export progress"); ex.onclick = () => download(`squawk-school-progress-${new Date().toISOString().slice(0, 10)}.json`, exportJSON());
  const file = h("input", { type: "file", accept: "application/json,.json", hidden: true }); const im = h("button", { class: "btn", type: "button" }, "Import progress"); im.onclick = () => file.click();
  file.onchange = async () => { const f = file.files[0]; if (!f) return; try { const t = await f.text(); if (!confirm("Replace course and Flight Lab progress with the saved backup?")) return; importJSON(t); toast("Progress imported."); location.hash = "#/"; } catch (e) { toast(e.message || "Import failed."); } };
  const rs = h("button", { class: "btn ghost", type: "button" }, "Reset course and Flight Lab"); rs.onclick = () => { if (confirm("Clear course and Flight Lab progress in this browser? Export first to keep a backup.")) { reset(); toast("Progress erased."); location.hash = "#/"; } };
  c3.append(h("div", { class: "btns mt" }, ex, im, rs, file));
  p.append(c2, c3); p.insertAdjacentHTML("beforeend", `<div class="card"><span class="label">How reviews work</span><div class="prose mt" style="font-size:16px"><p>${readinessRule}</p>
    <p>If you got it right, <b>Guessed</b> schedules a review in 12 hours and <b>Fairly sure</b> in 24 hours. With <b>Certain</b>, reviews start at 24 hours, then 3 days, then longer as you keep getting it right.</p>
    <p>${blindRule} Timed exams can include waiting questions. An early correct answer can’t earn readiness or clear a blind spot.</p><p>Inside a lesson, a short Quick Check follows every few pages, and a Knowledge Check ends it. They only ask about pages you've opened, and you can skip any of them. A lesson counts as finished once you've been through it, whatever your score.</p></div></div>`);
  p.insertAdjacentHTML("beforeend", foot()); }
export function about(host) { const p = page(host);
  p.innerHTML = `<section class="hero"><span class="label">About Squawk School</span><h1>Sources and licenses</h1><p>Squawk School combines ground lessons, cockpit exercises and radio practice. Use these references to check what you’ve learned.</p></section><div class="prose">
  <h4>Teaching sources</h4><ul><li>Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C (PHAK), with its MOSAIC addendum (October 20, 2025)</li><li>Airplane Flying Handbook, FAA-H-8083-3C (AFH)</li><li>Aviation Weather Handbook, FAA-H-8083-28B (AWH, April 2026)</li><li>Private Pilot for Airplane Category Airman Certification Standards, FAA-S-ACS-6C (ACS)</li><li>Aeronautical Information Manual (AIM), chapters 2, 4 and 7</li><li>14 CFR Parts 61 and 91, current text from the eCFR</li><li>AC 150/5340-1M Standards for Airport Markings; AC 150/5340-18H Standards for Airport Sign Systems; AC 90-66C Non-Towered Airport Flight Operations; AC 00-46F Aviation Safety Reporting Program</li><li>Cessna 172S limitations and performance figures as published by the manufacturer, stated as facts for study. No manufacturer text or figures are reproduced. Use the POH for your airplane.</li></ul>
  <p>Citations name the chapter, section or regulation. Procedures are marked to confirm with your instructor and your aircraft's POH, because flight schools and airplanes differ.</p>
  <h4>Software and fonts</h4><ul><li>three.js r181, MIT License</li><li>GSAP 3.14, GreenSock Standard "No Charge" License (vendored, not loaded in this build)</li><li>Inter and IBM Plex Mono, SIL Open Font License 1.1</li></ul><p>License texts are in the LICENSES folder.</p>
  <h4>Not affiliated</h4><p>Squawk School is an independent study aid. Not affiliated with or endorsed by the FAA or Textron Aviation. Cessna and Skyhawk are trademarks of their owner.</p></div>`; }
export { coverage, presolo } from "./checks.js?v=491e7fe5cf";
