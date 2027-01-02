import { studyRecs, recsHtml, areaScores, areaSummary, areasHtml } from "./test-results.js?v=026efb1c50";
import { recordAttempt, examDraft, offerResume } from "../core/kthist.js?v=026efb1c50";
// Timed stage checks and shared practice test results.
import { h, esc, shuffle } from "../core/util.js?v=026efb1c50";
import { navigate, replacePath } from "../core/route.js?v=026efb1c50";
import { S } from "../core/store.js?v=026efb1c50";
import { STAGE_CHECK, MISSIONS } from "../../data/course.js?v=026efb1c50";
import { LESSONS, QUESTIONS } from "../../data/catalog.js?v=026efb1c50";
import { drawCheck } from "../core/check-draw.js?v=026efb1c50";
import { buildQueue, REVIEW_SIZE } from "../core/progress.js?v=026efb1c50";
import { withExam, withQuestions } from "./practice.js?v=026efb1c50";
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
      <div>${c.n} questions · ${c.minutes} min${examDraft(id) ? "<b>In progress</b>" : last ? `<b>Last ${Math.round(last.score*100)}%</b>` : ""}</div>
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
  const rows = result.queue ? areaScores(result.queue, result.got) : [];
  recordAttempt(result, title, id, rows.length ? areaSummary(rows) : undefined);
  const got = Object.fromEntries(result.missed.map(q => [q, false]));
  const rec = result.missed.length ? recsHtml(studyRecs(result.missed, got)) : "";
  const areas = areasHtml(rows, { pass: STAGE_CHECK[id]?.pass || .8 });
  if (rec || areas) return el => el.insertAdjacentHTML("beforeend", rec + areas);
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
  let active;
  const launch = (session, opts) => {
    p.replaceChildren();
    window.scrollTo({top:0, behavior:"instant"});
    active = session(p, opts);
  };
  const begin = ({session, queue}) => launch(session, {
    queue, mode:"exam", draftKey:k, title:c.title, label:c.title, minutes:c.minutes, passMark:c.pass,
    onExit:()=>navigate("/sim"), onFinish:r=>savePractice(r,c.title,k)
  });
  const start = p.querySelector("#begin-set");
  start.onclick = withExam(() => ({queue:drawCheck(c)}), begin);
  offerResume(start, k, { withExam, minutes:c.minutes, begin, known:id=>Object.hasOwn(QUESTIONS,id) });
  const quick = p.querySelector("#short-set");
  if (quick) quick.onclick = withQuestions(short, ({session}) => launch(session, {
    queue:short, mode:"learn", title:"Untimed practice", label:"Untimed practice",
    onExit:()=>navigate("/sim")
  }));
  return () => active?.destroy();
}
