import { studyRecs, recsHtml } from "./ktest.js?v=e1feb68ba6";
import { recordAttempt, SOLO_TITLE } from "../core/kthist.js?v=e1feb68ba6";
// Stage checks (timed written), the pre-solo written practice exam, and the syllabus coverage checklist.
import { h, esc, shuffle, goHash } from "../core/util.js?v=e1feb68ba6";
import { examOrder } from "../core/srs.js?v=e1feb68ba6";
import { S, save } from "../core/store.js?v=e1feb68ba6";
import { STAGES, STAGE_CHECK, MISSIONS } from "../../data/course.js?v=e1feb68ba6";
import { LESSONS, QUESTIONS, lessonItems } from "../../data/index.js?v=e1feb68ba6";
import { drawCheck } from "../core/check-draw.js?v=e1feb68ba6";
import { stats, reachedSet, isReached, buildQueue, REVIEW_SIZE } from "../core/progress.js?v=e1feb68ba6";
import { session } from "./quiz.js?v=e1feb68ba6";
const page = (host) => { const p = h("div", { class: "page" }); host.append(p); return p; };
const foot = `<div class="footer">These sets are for self-study. Your instructor sets the requirements for any formal check.</div>`;

export function sim(host) {
  const p = page(host);
  const history = (S().sims || []).filter(a => Object.hasOwn(STAGE_CHECK, a.stage)).slice().reverse();
  const cards = Object.entries(STAGE_CHECK).map(([id, c]) => {
    const last = history.find(a => a.stage === id);
    return `<a class="timed-card" href="#/check/${id}/written">
      <h2>${esc(c.title)}</h2><span aria-hidden="true">→</span>
      <p>${esc(c.covers)}</p>
      <div>${c.n} questions · ${c.minutes} min${last ? `<b>Last ${Math.round(last.score*100)}%</b>` : ""}</div>
    </a>`;
  });
  p.innerHTML = `<section class="hero"><span class="label">Optional practice</span><h1>Stage practice</h1>
    <p>Choose a set to see what’s covered. The timer starts when you press Begin.</p></section>
    <div class="timed-sets">${cards.join("")}</div>
    <a class="timed-link" href="#/ktest">Try the full FAA-style knowledge test →</a>
    ${history.length ? `<details class="check-pages"><summary>Recent scores</summary>
      ${history.slice(0,6).map(a => `<a class="timed-history" href="#/check/${a.stage}/written"><span>${STAGE_CHECK[a.stage].title}
       <small>${esc(new Date(a.t).toLocaleDateString())} · ${a.ok} of ${a.n} correct${a.answered < a.n ? ` · ${a.n - a.answered} unanswered` : ""}</small></span>
       <b>${Math.round(a.score * 100)}%</b></a>`).join("")}</details>` : ""}${foot}`;
}

// Recommend the actual source page. A skipped item is not a blind spot.
function savePractice(result, title, id) {
  recordAttempt(result, title, id);
  if (!result.missed.length) return;
  const got = Object.fromEntries(result.missed.map(q => [q, false]));
  const plan = studyRecs(result.missed, got);
  return el => el.insertAdjacentHTML("beforeend", recsHtml(plan));
}

export function check(host, k, mode) {
  const c = STAGE_CHECK[k];
  if (!c) { page(host).textContent = "Practice set unavailable."; return; }
  if (!mode) {
    history.replaceState(history.state, "", "#/check/" + k + "/written");
    host.dataset.page = "check";
  }
  const p = page(host);
  const missions = MISSIONS.filter(m => m.units.some(id => c.pool.includes(id)));
  const pool = c.pool.flatMap(id => LESSONS[id].questions.map(q => q.id));
  const { queue:short } = buildQueue(shuffle(pool), { max:REVIEW_SIZE, newMax:REVIEW_SIZE });
  const what = k === "s4" ? "18 questions per stage and 6 mixed scenarios" : "6 or 7 questions from each of the six missions";
  p.innerHTML = `<section class="hero"><a class="label" href="#/sim">← Stage practice</a><h1>${esc(c.title)}</h1>
    <p>${c.n} questions in ${c.minutes} minutes. See explanations at the end. Aim for ${Math.round(c.pass*100)}%. You can keep learning at any score.</p></section>
    <p class="dim set-note">Timed sets can include unread pages and questions scheduled for later. Early correct answers don’t raise readiness.</p>
    <div class="btns mt2"><button class="btn pri arrow" type="button" id="begin-set">Begin</button>
      ${short.length ? `<button class="btn" type="button" id="short-set">Try ${short.length} untimed</button>` : ""}
    </div>
    ${short.length ? '<p class="dim set-note mt">Untimed practice uses only pages you’ve read and gives feedback after each question.</p>' : ""}
    <details class="check-pages set-topics"><summary>What’s covered</summary><p class="dim">${what}. Open a mission to review it first.</p>
      ${missions.map(m => `<a href="#/lesson/${m.units[0]}">${esc(m.title)} →</a>`).join("")}</details>`;
  const launch = opts => {
    p.replaceChildren();
    window.scrollTo({top:0, behavior:"instant"});
    session(p, opts);
  };
  p.querySelector("#begin-set").onclick = () => launch({
    queue:drawCheck(c), mode:"exam", title:c.title, label:c.title, minutes:c.minutes, passMark:c.pass,
    onExit:()=>goHash("#/sim"), onFinish:r=>savePractice(r,c.title,k)
  });
  const quick = p.querySelector("#short-set");
  if (quick) quick.onclick = () => launch({
    queue:short, mode:"learn", title:"Untimed practice", label:"Untimed practice",
    onExit:()=>goHash("#/sim")
  });
}
// ---------- Pre-solo written (14 CFR 61.87(b)) ----------
// The regulation: the test covers the applicable sections of Parts 61 and 91, the airspace rules and procedures for the airport
// where the solo flight will be performed, and the flight characteristics and operational limitations of the make and model.
// It is given and graded by the instructor, who reviews every incorrect answer with the student before solo (61.87(b)).
export const PRESOLO_TOPICS = ["rg1.elig", "rg1.solo", "rg1.lim", "rg1.docs", "rg2.pic", "rg2.docs", "rg2.insp", "rg3.eq", "rg3.pre", "rg3.fuel", "rg3.alc", "rg3.alt",
  "gl10.class", "gl10.eg", "gl10.wx", "gl4.legs", "gl4.entry", "gl4.dir", "gl4.tower", "gl4.row", "ap4.mand", "ap7.ctaf", "ap6.gun", "gl2.lim", "em1.speed", "em1.to", "gl11.pic", "gl11.maint", "gl11.ntsb"];
export const AIRPORT_Q = [
  ["Airport name and identifier", "Chart Supplement"], ["Field elevation, and traffic pattern altitude (MSL)", "Chart Supplement; AC 90-66C"],
  ["Runways: numbers, length and width; which ones use right traffic", "Chart Supplement; sectional"], ["Airspace class over the airport, its floor and ceiling, and when it changes (part-time towers)", "Sectional; Chart Supplement"],
  ["Tower hours, tower and ground frequencies, or the CTAF if non-towered", "Chart Supplement"], ["ATIS / AWOS / ASOS frequency or phone number", "Chart Supplement"],
  ["What you must do before entering the airspace (two-way radio? clearance?) and how you'll leave it", "14 CFR 91.126–91.131"], ["Hot spots and the runway crossings on your taxi route", "Airport diagram; Chart Supplement"],
  ["Noise abatement procedures and local practice areas", "Chart Supplement; your school"], ["Nearby airspace you could blunder into: Class B/C shelves, restricted areas, TFRs", "Sectional; NOTAMs"],
  ["Lost-communication plan for this airport (light gun signals if towered)", "AIM 4-2-13, 4-3-13"], ["Your solo limitations as endorsed: wind, visibility, ceiling, runways", "Your instructor's endorsement (61.87(n))"],
];
export function presolo(host) { const p = page(host); const st = S(); st.presolo ||= { airport: "", ans: {} };
  const R = reachedSet(); const all = Object.values(QUESTIONS).filter((q) => PRESOLO_TOPICS.includes(q.t)).map((q) => q.id);
  const reached = all.filter((id) => isReached(id, R)); const pool = reached.length >= 30 ? reached : all;
  p.innerHTML = `<section class="hero"><span class="label">Pre-solo written · 14 CFR 61.87(b)</span><h1>Before your first solo</h1><p>Before you solo, your instructor must give you a knowledge test on the applicable parts of 14 CFR 61 and 91, the airspace rules and procedures at the airport where you will solo, and the flight characteristics and operational limitations of your airplane. Your instructor grades it and reviews every incorrect answer with you. This is practice for it. <span class="src">14 CFR 61.87(b)</span></p></section>`;
  const c1 = h("div", { class: "card" }); c1.innerHTML = `<span class="label">Your solo airport</span><p class="dim mt" style="font-size:16px">Type the airport where you will solo. It's saved only in this browser and fills in the worksheet below. The practice test stays generic, because only your instructor and the current Chart Supplement can answer the local questions.</p>`;
  const inp = h("input", { type: "text", value: st.presolo.airport, placeholder: "e.g. airport name or identifier", "aria-label": "Solo airport", maxlength: 60 }); c1.append(h("div", { class: "field mt", style: "max-width:28rem" }, inp)); p.append(c1);
  const c2 = h("div", { class: "card mt" }); p.append(c2);
  const drawWS = () => { const ap = st.presolo.airport.trim() || "your airport"; c2.innerHTML = `<span class="label">Local worksheet · ${esc(ap)}</span><p class="dim mt" style="font-size:16px">Answer each from current sources, then go over it with your instructor. Answers are saved here.</p>`;
    AIRPORT_Q.forEach(([q, src], i) => { const ta = h("textarea", { "aria-label": q, rows: 2, placeholder: "Your answer" }); ta.value = st.presolo.ans[i] || ""; ta.oninput = () => { st.presolo.ans[i] = ta.value; save(); };
      const wrap = h("div", { class: "mt" }); wrap.innerHTML = `<p style="margin:0 0 6px;font-weight:600">${i + 1}. ${esc(q.replace(/your airport/g, ap))}</p><p class="src" style="margin:0 0 8px">${esc(src)}</p>`; wrap.append(ta); c2.append(wrap); }); };
  inp.oninput = () => { st.presolo.airport = inp.value; save(); clearTimeout(inp._t); inp._t = setTimeout(drawWS, 400); }; drawWS();
  const c3 = h("div", { class: "card mt" }); c3.innerHTML = `<span class="label">Practice test · ${Math.min(30, pool.length)} questions</span><p class="dim mt" style="font-size:16px">Drawn from ${pool.length} questions on student pilot rules, airworthiness and equipment, airspace and weather minimums, pattern and airport procedures, and the 172S's limitations. No timer. This full practice test can include unread material and scheduled questions. Early correct answers don’t increase readiness.</p>`;
  const b = h("button", { class: "btn pri arrow", type: "button" }, "Start the practice test"); if (pool.length) c3.append(h("div", { class: "btns mt" }, b)); p.append(c3);
  b.onclick = () => { p.innerHTML = ""; session(p, { queue: examOrder(shuffle(pool)).slice(0, 30), mode: "exam", passMark: 0.8, title: "Pre-solo written (practice)", label: "Pre-solo written · practice", onExit: () => goHash("#/presolo"), onFinish: r => savePractice(r, SOLO_TITLE, "presolo") }); };
  p.insertAdjacentHTML("beforeend", foot); }
// ---------- Syllabus coverage checklist ----------
let COV = null;
export function coverage(host) { const p = page(host); p.innerHTML = `<p class="dim">Loading the checklist…</p>`;
  (COV ? Promise.resolve(COV) : fetch("data/coverage.json", { cache: "no-cache" }).then((r) => r.json()).then((j) => (COV = j))).then((cv) => { if (!p.isConnected) return; const st = S(); st.cov ||= {};
    const all = cv.lessons.flatMap((l) => l.items); const done = all.filter((it) => st.cov[it.key]).length;
    const previous = Object.keys(st.cov).filter(key => st.cov[key] && !key.includes("/")).length;
    p.innerHTML = `<section class="hero"><span class="label">Skills checklist</span><h1>What can you do?</h1>
      <p>Open a unit and try each task without help. Use the page link to revisit the lesson. These checkmarks are your notes. Only graded answers affect readiness.</p>
      <p class="pct" id="skill-count" aria-live="polite">${done} of ${all.length} skills checked</p>
      ${previous ? '<p class="dim">Your earlier checklist has '+previous+' saved marks. These page goals start fresh. Your answers and review dates are unchanged.</p>' : ""}
      </section><div class="cov"></div>`;
    const box = p.querySelector(".cov");
    for (const S0 of STAGES) { const ls = cv.lessons.filter((l) => l.stage === S0.n); if (!ls.length) continue;
      box.insertAdjacentHTML("beforeend", `<h2 class="section-gap">${esc(S0.title)}</h2><p class="dim" style="font-size:15.5px">${esc(S0.sub)}</p>`);
      for (const l of ls) { const L = LESSONS[l.lesson]; const st2 = stats(lessonItems(l.lesson, {deep:false})); const n = l.items.filter((it) => st.cov[it.key]).length;
        const d = h("details", { class: "covl" }); d.innerHTML = `<summary><span class="code">${esc(l.code)}</span><span class="t">${esc(l.title)}</span><span class="pct">${n}/${l.items.length}</span></summary>
          <p class="dim" style="font-size:15px;margin:8px 0 4px">${L ? `<a href="#/lesson/${l.lesson}">Open lesson</a> · <a href="#/practice/${l.lesson}">Quiz</a> · readiness ${Math.round(st2.readiness * 100)}%` : ""}</p>`;
        const ul = h("ul", { class: "covlist" });
        l.items.forEach((it) => { const li = h("li", { class: "covi" + (st.cov[it.key] ? " on" : "") }); const cb = h("button", { type: "button", class: "tick", role: "checkbox", "aria-checked": st.cov[it.key] ? "true" : "false", "aria-label": "Tick " + it.item });
          cb.onclick = () => { st.cov[it.key] = !st.cov[it.key]; if (!st.cov[it.key]) delete st.cov[it.key]; save(); li.classList.toggle("on", !!st.cov[it.key]); cb.setAttribute("aria-checked", st.cov[it.key] ? "true" : "false"); p.querySelector("#skill-count").textContent = `${all.filter(i => st.cov[i.key]).length} of ${all.length} skills checked`; d.querySelector("summary .pct").textContent = `${l.items.filter((x) => st.cov[x.key]).length}/${l.items.length}`; };
          const links = (it.where || []).map((w) => `<a href="#/lesson/${w.lesson}/${w.sec}">${esc(w.label)}</a>`).join(" · ");
          const body = h("div"); body.innerHTML = `<div class="ci">${esc(it.item)}</div><div class="cw">${links}${it.nq ? ` <span class="pct">${it.nq} q</span>` : ""}${it.viz && it.viz.length ? ` <span class="pct">· visual</span>` : ""}${it.note ? `<div class="dim" style="font-size:14px">${esc(it.note)}</div>` : ""}</div>`;
          li.append(cb, body); ul.append(li); });
        d.append(ul); box.append(d); } } })
    .catch((e) => { p.innerHTML = `<h2>Could not load the checklist.</h2><p class="dim">${esc(e.message)}</p>`; }); }
