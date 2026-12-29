// Optional practice test. The mix and question wording are Squawk School’s.
// Format reference: FAA Airman Knowledge Testing Matrix, PAR.
import { SKILLS } from "../../data/skills.js?v=0df2eb1fd4";
import { h, esc, shuffle } from "../core/util.js?v=0df2eb1fd4";
import { navigate } from "../core/route.js?v=0df2eb1fd4";
import { canAsk } from "../core/srs.js?v=0df2eb1fd4";
import { QUESTIONS, LESSONS, secKey } from "../../data/index.js?v=0df2eb1fd4";
import { ACS_AREAS } from "../../data/acs.js?v=0df2eb1fd4";
import { TP } from "../../data/acspages.js?v=0df2eb1fd4";
import { reachedSet, isReached } from "../core/progress.js?v=0df2eb1fd4";
import { pagesOf } from "../core/flow.js?v=0df2eb1fd4";
import { session } from "./quiz.js?v=0df2eb1fd4";
import { ktHistory, recordAttempt, ktDay, PAR_TITLE } from "../core/kthist.js?v=0df2eb1fd4";
import { autoTerms } from "../core/rich.js?v=0df2eb1fd4";
export const KT = { n: 60, minutes: 120, pass: 0.7, title: PAR_TITLE };
// Our target number per area for a complete 60-question session.
const W = { I: 27, II: 4, III: 4, IV: 3, V: 1, VI: 8, VII: 3, VIII: 3, IX: 4, XI: 2, XII: 1 };
const PA = {}; for (const [t, pgs] of Object.entries(TP)) for (const pg of pgs) (PA[pg] ||= new Set()).add(t.split(".")[1]);
export function areasOf(q) { return [...(PA[secKey(q)] || [])]; }
// Pool per area: multiple-choice questions only (the FAA test has no ordering items). all=true uses the whole bank.
export function pools(all = false) { const R = reachedSet(), P = {};
  for (const q of Object.values(QUESTIONS)) { if (q.type || !Array.isArray(q.c) || (!all && !isReached(q.id, R))) continue; for (const a of areasOf(q)) (P[a] ||= []).push(q.id); }
  return P; }
// Largest-remainder split of n over the areas that have questions, by the target weights; at least 1 each; capped at the pool size.
export function plan(P, n = KT.n) { const live = Object.keys(ACS_AREAS).filter((a) => (P[a] || []).length && W[a]);
  const cap = Object.fromEntries(live.map((a) => [a, P[a].length])), out = Object.fromEntries(live.map((a) => [a, 0]));
  const avail = Math.min(n, new Set(live.flatMap((a) => P[a])).size); let left = avail, open = live.filter((a) => out[a] < cap[a]);
  while (left > 0 && open.length) { const tw = open.reduce((s, a) => s + W[a], 0), share = open.map((a) => [a, (left * W[a]) / tw]);
    let given = 0; for (const [a, x] of share) { const k = Math.min(cap[a] - out[a], Math.floor(x)); out[a] += k; given += k; }
    if (!given) { share.sort((x, y) => (y[1] % 1) - (x[1] % 1)); for (const [a] of share) { if (given >= left) break; if (out[a] < cap[a]) { out[a]++; given++; } } }
    left -= given; open = open.filter((a) => out[a] < cap[a]); }
  for (const a of live) if (!out[a] && avail >= live.length) { const big = live.reduce((m, b) => (out[b] > out[m] ? b : m), live[0]); out[big]--; out[a]++; }
  return out; }
// Use a range of page keys within each area. Allocate one slot per knowledge
// route before filling the remaining seats. All forms are our practice mix.
const SKILL_KEYS = [
  ...SKILLS.map(s => s.steps.map(([key]) => key)),
  ["gl10/wx","gl10/classes","gl10/chart","gl10/eg"],
  ["gl7/cloud","gl7/front","gl7/ts","gl7/fog","gl7/stab"],
  ["gl17/sd","gl17/hyp","gl17/opt","gl17/dcs","gl17/alc"],
  ["gl8/metar","gl8/taf","gl8/fb","gl8/pirep"],
].map(keys => new Set(keys));
const FIG_SHARE = 0.22;
export function draw(P, out) {
  const byArea = {}, pages = new Set(), stems = new Set(), figs = new Set();
  const slots = {...out};
  const areas = Object.keys(out).sort((a,b)=>P[a].length-P[b].length);
  const bank = areas.flatMap(a => shuffle(P[a]).map(id => {
    const q = QUESTIONS[id];
    return {id, a, key:secKey(q), stem:q.q.toLowerCase().trim(), fig:q.fig && String(q.fig), ready:canAsk(id)};
  }));
  const quota = Object.fromEntries(areas.map(a=>[a, Math.round(out[a] * FIG_SHARE)]));
  // Preserve normal review spacing whenever the available pool permits it.
  // Prefer a different concept and a different figure on the next question.
  function take(candidates) {
    let pick, high = -Infinity;
    for (const c of candidates) {
      if (!slots[c.a] || byArea[c.id]) continue;
      const rank = (c.ready ? 64 : 0) + (stems.has(c.stem) ? 0 : 32)
        + (!!c.fig === (quota[c.a] > 0) ? 16 : 0)
        + (pages.has(c.key) ? 0 : 8) + (c.fig && figs.has(c.fig) ? 0 : 4)
        + slots[c.a] / (out[c.a] + 1);
      if (rank > high) { high=rank; pick=c; }
    }
    if (!pick) return false;
    const {id,a,key,stem,fig} = pick;
    byArea[id] = a;
    slots[a]--;
    pages.add(key);
    stems.add(stem);
    if (fig) { figs.add(fig); quota[a]--; }
    return true;
  }
  if (Object.values(out).reduce((sum,n)=>sum+n,0) === KT.n) {
    const routes = SKILL_KEYS.map(keys=>bank.filter(c=>keys.has(c.key)));
    routes.sort((a,b)=>a.length-b.length).forEach(take);
  }
  for (const a of areas) {
    const candidates = bank.filter(c=>c.a===a);
    while (slots[a] && take(candidates)) {}
  }
  return { queue:shuffle(Object.keys(byArea)), byArea };
}

const page = (host) => { const p = h("div", { class: "page" }); host.append(p); window.scrollTo(0, 0); return p; };
// Your last test and the few before it, at the top of the start screen: date, score and pass or not yet
const histCard = (hist) => { const L = hist[0], pass = L.score >= KT.pass;
  return `<section class="card kt-last" id="kt-last"><span class="label">Your last test</span><div class="kt-last-row"><b class="kt-big">${Math.round(L.score * 100)}%</b><div><div class="t">${pass ? "Passing" : "Not yet passing"} · ${L.ok} of ${L.n}${L.answered < L.n ? ` · ${L.n - L.answered} unanswered` : ""}</div><div class="dim">${ktDay(L.t)}${hist.length > 1 ? ` · ${hist.length - 1} earlier` : ""}</div></div></div>
  ${hist.length > 1 ? `<div class="kt-hist" aria-label="Earlier tests">${hist.slice(1).map((x) => `<span><b>${Math.round(x.score * 100)}%</b>${ktDay(x.t)}</span>`).join("")}</div>` : ""}</section>`; };

// Lessons to restudy after a test, most missed first. Links go to the page that produced the most misses in that lesson.
export function studyRecs(queue, got) {
  const R = reachedSet();
  const missed = queue.filter((id) => got[id] === false), known = queue.filter((id) => got[id] && QUESTIONS[id] && !isReached(id, R));
  const by = {};
  for (const id of missed) {
    const q = QUESTIONS[id]; if (!q || !q.lesson) continue;
    const [lid, sid] = (secKey(q) || q.lesson).split("/");
    const row = (by[lid] ||= { lid, n: 0, secs: {} }); row.n++;
    if (sid) row.secs[sid] = (row.secs[sid] || 0) + 1;
  }
  const recs = Object.values(by).sort((a, b) => b.n - a.n).slice(0, 5).map((r) => {
    const L = LESSONS[r.lid] || {}, pages = pagesOf(r.lid);
    const sid = Object.entries(r.secs).sort((a, b) => b[1] - a[1])[0]?.[0];
    const pg = sid && pages.find((x) => x.id === sid);
    return { lid: r.lid, n: r.n, href: sid ? `/lesson/${r.lid}/${sid}` : `/lesson/${r.lid}`, title: `${L.code || r.lid} · ${L.title || ""}`.replace(/ · $/, ""), page: pg ? (pg.title || pg.label) : "" };
  });
  return { recs, known: known.length, miss: missed.length, unread:missed.some(id => QUESTIONS[id] && !isReached(id,R)) };
}
export function recsHtml(s) {
  const known = s.known ? `<p class="dim" style="font-size:16px">You correctly answered ${s.known} question${s.known === 1 ? "" : "s"} from pages you haven’t finished yet.</p>` : "";
  // Even a single correct guess can be the only answer submitted.
  if (!s.recs.length) return known;
  const first = s.recs[0];
  return `<section class="mt2 kt-recs" id="kt-recs"><span class="label">Recommended study</span>
  <p>${s.unread ? 'Some misses come from pages you haven’t finished. Choose <strong>Finish page</strong> after reading to bring those questions into review. <a href="/blindspots">See all missed pages →</a>' : "Start with the lesson where you missed the most."}</p>${known}
  <div class="btns mt"><a class="btn pri arrow" id="kt-start" href="${first.href}">Start with this</a></div>
  <div class="kt-rec-list mt">${s.recs.map((r, i) => `<a class="kt-rec" href="${esc(r.href)}"><span class="n">${i + 1}</span><span><div class="t">${esc(r.title)}</div><div class="s">${r.n} missed${r.page ? ` · ${esc(r.page)}` : ""}</div></span></a>`).join("")}</div></section>`;
}

export function ktest(host) { const p = page(host); const P = pools(true), out = plan(P), n = Object.values(out).reduce((s, k) => s + k, 0), full = P;
  const minutes = KT.minutes, hist = ktHistory().slice(-5).reverse();
  p.innerHTML = `<section class="hero"><span class="label">FAA-style knowledge test · Private Pilot Airplane</span><h1>60 questions, 2 hours</h1><p>Work through a mixed set with three choices per question. At the end you’ll get a score and lesson links for what you missed.</p><p>This optional test can include new topics and scheduled reviews. Early correct answers won’t increase readiness.</p></section>
  ${hist.length ? histCard(hist) : ""}
  <div class="kt-sum"><div><span class="label">Questions</span><b>${n}</b><small>drawn fresh each attempt</small></div><div><span class="label">Time</span><b>${minutes} min</b><small>same as the FAA test</small></div><div><span class="label">To pass</span><b>70%</b><small>${Math.ceil(KT.n * KT.pass)} of ${KT.n} correct</small></div></div>
  <details class="check-pages mt2"><summary>What’s on this practice test?</summary><p class="dim">This is our practice mix. It covers the 13 private pilot knowledge areas, with extra emphasis on preflight decisions and navigation. Some questions use FAA figures.</p>
  <div class="kt-areas">${Object.keys(ACS_AREAS).filter((a) => W[a] && (full[a] || []).length).map((a) => `<div class="kt-row"><span class="code">${esc(a)}</span><span class="kt-name">${esc(ACS_AREAS[a])}</span><span class="kt-share" aria-hidden="true"><i style="width:${(out[a] || 0)*100/Math.max(...Object.values(out))}%"></i></span><b>${out[a] || 0}</b></div>`).join("")}</div></details>`;
  const b = h("button", { class: "btn pri arrow", type: "button" }, "Begin the test"); p.querySelector(".kt-sum").after(h("div", { class: "btns mt" }, b, h("a", { class: "btn ghost", href: "/sim" }, "Stage Checks")));
  p.insertAdjacentHTML("beforeend", `<p class="src mt2" style="white-space:normal">Practice questions by Squawk School · FAA-S-ACS-6C · FAA-CT-8080-2H · <a href="https://www.faa.gov/training_testing/testing/acs/acs_knowledge_test_table.pdf" target="_blank" rel="noopener">FAA test format ↗</a></p>`);
  autoTerms(p);
  b.onclick = () => { const { queue, byArea } = draw(P, out), got = {}; p.innerHTML = ""; window.scrollTo(0, 0);
    session(p, { queue, mode: "exam", choiceLimit:3, title: KT.title, label: `${KT.title} · ${queue.length} questions`, minutes, passMark: KT.pass, onExit: () => navigate("/ktest"),
      onAnswer: (id, ok) => { got[id] = !!ok; },
      onFinish: (r) => { const prev = ktHistory().slice(-1)[0]; recordAttempt(r, KT.title);
        const rows = Object.keys(ACS_AREAS).map((a) => { const ids = queue.filter((id) => byArea[id] === a); if (!ids.length) return ""; const ok = ids.filter((id) => got[id]).length;
          return `<div class="kt-row${ok < ids.length ? " miss" : ""}"><span class="code">${esc(a)}</span><span class="kt-name">${esc(ACS_AREAS[a])}</span><b>${ok}/${ids.length}</b></div>`; }).join("");
        const rec = r.answered ? recsHtml(studyRecs(queue, got)) : "";
        const c = h("details", { class: "check-pages kt-result" }); c.innerHTML = `<summary>Score by ACS area</summary>${prev ? `<p class="dim" style="font-size:16px;margin:0 0 14px">Last time: ${Math.round(prev.score * 100)}% on ${ktDay(prev.t)}. This time: ${Math.round(r.score * 100)}%.</p>` : ""}<p class="dim">Scores follow our practice mix. Unanswered questions count toward your total.</p><div class="kt-areas">${rows}</div>`;
        return el => {
          el.insertAdjacentHTML("beforeend",rec);
          el.append(c);
          autoTerms(el);
        }; } }); };
}
