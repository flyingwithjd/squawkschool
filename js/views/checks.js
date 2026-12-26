import { studyRecs, recsHtml } from "./ktest.js?v=0307e35d86";
import { recordAttempt } from "../core/kthist.js?v=0307e35d86";
// Stage checks (timed written), the pre-solo written practice exam, and the syllabus coverage checklist.
import { h, esc, shuffle } from "../core/util.js?v=0307e35d86";
import { navigate, replacePath } from "../core/route.js?v=0307e35d86";
import { S, save } from "../core/store.js?v=0307e35d86";
import { STAGES, STAGE_CHECK, MISSIONS } from "../../data/course.js?v=0307e35d86";
import { LESSONS, lessonItems } from "../../data/index.js?v=0307e35d86";
import { drawCheck } from "../core/check-draw.js?v=0307e35d86";
import { stats, buildQueue, REVIEW_SIZE } from "../core/progress.js?v=0307e35d86";
import { session } from "./quiz.js?v=0307e35d86";
const page = (host) => { const p = h("div", { class: "page" }); host.append(p); return p; };
const foot = `<div class="footer">These sets are for self-study. Your instructor sets the requirements for any formal check.</div>`;

export function sim(host) {
  const p = page(host);
  const history = (S().sims || []).filter(a => Object.hasOwn(STAGE_CHECK, a.stage)).slice().reverse();
  const cards = Object.entries(STAGE_CHECK).map(([id, c]) => {
    const last = history.find(a => a.stage === id);
    return `<a class="timed-card" href="/check/${id}/written">
      <h2>${esc(c.title)}</h2><span aria-hidden="true">→</span>
      <p>${esc(c.covers)}</p>
      <div>${c.n} questions · ${c.minutes} min${last ? `<b>Last ${Math.round(last.score*100)}%</b>` : ""}</div>
    </a>`;
  });
  p.innerHTML = `<section class="hero"><span class="label">Optional practice</span><h1>Stage practice</h1>
    <p>Choose a set to see what’s covered. The timer starts when you press Begin.</p></section>
    <div class="timed-sets">${cards.join("")}</div>
    <a class="timed-link" href="/ktest">Try the full FAA-style knowledge test →</a>
    ${history.length ? `<details class="check-pages"><summary>Recent scores</summary>
      ${history.slice(0,6).map(a => `<a class="timed-history" href="/check/${a.stage}/written"><span>${STAGE_CHECK[a.stage].title}
       <small>${esc(new Date(a.t).toLocaleDateString())} · ${a.ok} of ${a.n} correct${a.answered < a.n ? ` · ${a.n - a.answered} unanswered` : ""}</small></span>
       <b>${Math.round(a.score * 100)}%</b></a>`).join("")}</details>` : ""}${foot}`;
}

// Recommend the actual source page. A skipped item is not a blind spot.
export function savePractice(result, title, id) {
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
    replacePath("/check/" + k + "/written");
    host.dataset.page = "check";
  }
  const p = page(host);
  const missions = MISSIONS.filter(m => m.units.some(id => c.pool.includes(id)));
  const pool = c.pool.flatMap(id => LESSONS[id].questions.map(q => q.id));
  const { queue:short } = buildQueue(shuffle(pool), { max:REVIEW_SIZE, newMax:REVIEW_SIZE });
  const what = k === "s4" ? "18 questions per stage and 6 mixed scenarios" : "6 or 7 questions from each of the six missions";
  p.innerHTML = `<section class="hero"><a class="label" href="/sim">← Stage practice</a><h1>${esc(c.title)}</h1>
    <p>${c.n} questions in ${c.minutes} minutes. See explanations at the end. Aim for ${Math.round(c.pass*100)}%. You can keep learning at any score.</p></section>
    <p class="dim set-note">Timed sets can include unread pages and questions scheduled for later. Early correct answers don’t raise readiness.</p>
    <div class="btns mt2"><button class="btn pri arrow" type="button" id="begin-set">Begin</button>
      ${short.length ? `<button class="btn" type="button" id="short-set">Try ${short.length} untimed</button>` : ""}
    </div>
    ${short.length ? '<p class="dim set-note mt">Untimed practice uses only pages you’ve read and gives feedback after each question.</p>' : ""}
    <details class="check-pages set-topics"><summary>What’s covered</summary><p class="dim">${what}. Open a mission to review it first.</p>
      ${missions.map(m => `<a href="/lesson/${m.units[0]}">${esc(m.title)} →</a>`).join("")}</details>`;
  const launch = opts => {
    p.replaceChildren();
    window.scrollTo({top:0, behavior:"instant"});
    session(p, opts);
  };
  p.querySelector("#begin-set").onclick = () => launch({
    queue:drawCheck(c), mode:"exam", title:c.title, label:c.title, minutes:c.minutes, passMark:c.pass,
    onExit:()=>navigate("/sim"), onFinish:r=>savePractice(r,c.title,k)
  });
  const quick = p.querySelector("#short-set");
  if (quick) quick.onclick = () => launch({
    queue:short, mode:"learn", title:"Untimed practice", label:"Untimed practice",
    onExit:()=>navigate("/sim")
  });
}
// ---------- Syllabus coverage checklist ----------
let COV = null;
export async function prepareCoverage() {
  if (!COV) {
    const response = await fetch("/data/coverage.json", {cache:"no-cache"});
    if (!response.ok) throw new Error("Checklist unavailable");
    COV = await response.json();
  }
  return host => {
    const cv = COV, p = page(host);
    const st = S(); st.cov ||= {};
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
          <p class="dim" style="font-size:15px;margin:8px 0 4px">${L ? `<a href="/lesson/${l.lesson}">Open lesson</a> · <a href="/practice/${l.lesson}">Quiz</a> · readiness ${Math.round(st2.readiness * 100)}%` : ""}</p>`;
        const ul = h("ul", { class: "covlist" });
        l.items.forEach((it) => { const li = h("li", { class: "covi" + (st.cov[it.key] ? " on" : "") }); const cb = h("button", { type: "button", class: "tick", role: "checkbox", "aria-checked": st.cov[it.key] ? "true" : "false", "aria-label": "Tick " + it.item });
          cb.onclick = () => { st.cov[it.key] = !st.cov[it.key]; if (!st.cov[it.key]) delete st.cov[it.key]; save(); li.classList.toggle("on", !!st.cov[it.key]); cb.setAttribute("aria-checked", st.cov[it.key] ? "true" : "false"); p.querySelector("#skill-count").textContent = `${all.filter(i => st.cov[i.key]).length} of ${all.length} skills checked`; d.querySelector("summary .pct").textContent = `${l.items.filter((x) => st.cov[x.key]).length}/${l.items.length}`; };
          const links = (it.where || []).map((w) => `<a href="/lesson/${w.lesson}/${w.sec}">${esc(w.label)}</a>`).join(" · ");
          const body = h("div"); body.innerHTML = `<div class="ci">${esc(it.item)}</div><div class="cw">${links}${it.nq ? ` <span class="pct">${it.nq} q</span>` : ""}${it.viz && it.viz.length ? ` <span class="pct">· visual</span>` : ""}${it.note ? `<div class="dim" style="font-size:14px">${esc(it.note)}</div>` : ""}</div>`;
          li.append(cb, body); ul.append(li); });
        d.append(ul); box.append(d); } }
  };
}
