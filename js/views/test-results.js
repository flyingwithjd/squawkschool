import { ACS_AREAS, ACS_TASKS } from "../../data/acs.js?v=026efb1c50";
import { TP } from "../../data/acspages.js?v=026efb1c50";
import { QUESTIONS, LESSONS, secKey } from "../../data/catalog.js?v=026efb1c50";
import { reachedSet, isReached } from "../core/progress.js?v=026efb1c50";
import { pagesOf } from "../core/flow.js?v=026efb1c50";
import { esc } from "../core/util.js?v=026efb1c50";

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

// Score by ACS area, weakest first. `byArea` is the area each question was
// drawn for. Without it, use the area that most of the page's tasks share.
let pageTasks;
function tasksFor(id) {
  if (!pageTasks) {
    pageTasks = new Map();
    for (const [task, pages] of Object.entries(TP)) if (ACS_TASKS[task])
      for (const pg of pages) (pageTasks.get(pg) || pageTasks.set(pg, []).get(pg)).push(task);
  }
  return pageTasks.get(secKey(QUESTIONS[id])) || [];
}
const areaOf = task => task.split(".")[1];
function mainArea(id) {
  const tally = {};
  for (const t of tasksFor(id)) tally[areaOf(t)] = (tally[areaOf(t)] || 0) + 1;
  return Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
}
export function areaScores(queue, got, byArea = {}) {
  const rows = new Map();
  for (const id of queue) {
    if (!QUESTIONS[id]) continue;
    const area = ACS_AREAS[byArea[id]] ? byArea[id] : mainArea(id);
    if (!area) continue;
    if (!rows.has(area)) rows.set(area, { area, name: ACS_AREAS[area], n: 0, ok: 0, missed: 0, open: 0, tasks: new Map(), pages: new Map() });
    const row = rows.get(area);
    row.n++;
    if (got[id]) { row.ok++; continue; }
    if (got[id] === false) row.missed++; else row.open++;
    // Answered misses outrank skipped questions when choosing what to study.
    const weight = got[id] === false ? 100 : 1, key = secKey(QUESTIONS[id]);
    const bump = (map, k) => map.set(k, (map.get(k) || 0) + weight);
    for (const t of tasksFor(id)) if (areaOf(t) === area) bump(row.tasks, t);
    if (key) bump(row.pages, key);
  }
  const top = (map, max, missed) => [...map].filter(([, w]) => !missed || w >= 100).sort((a, b) => b[1] - a[1]).slice(0, max)
    .map(([k, w]) => ({ k, missed: Math.floor(w / 100), open: missed ? 0 : w % 100 }));
  const order = Object.keys(ACS_AREAS);
  return [...rows.values()].map(r => ({ ...r, score: r.ok / r.n, tasks: top(r.tasks, 3, r.missed), pages: top(r.pages, 3, r.missed) }))
    .sort((a, b) => (b.missed > 0) - (a.missed > 0) || (a.missed && b.missed ? a.ok / (a.ok + a.missed) - b.ok / (b.ok + b.missed) || b.missed - a.missed : a.score - b.score) || order.indexOf(a.area) - order.indexOf(b.area));
}
// Compact form kept with the attempt: { I: [ok, n] }.
export const areaSummary = rows => Object.fromEntries(rows.map(r => [r.area, [r.ok, r.n]]));

function pageTitle(key) {
  const [lid, sid] = key.split("/");
  const pg = pagesOf(lid).find(x => x.id === sid);
  return pg?.title || pg?.label || LESSONS[lid]?.title || key;
}
const tallyText = ({ missed, open }) => [missed && `${missed} missed`, open && `${open} unanswered`].filter(Boolean).join(", ");

export function areasHtml(rows, { pass = 0.7, prev = null, note = "" } = {}) {
  if (!rows.length) return "";
  const weak = rows.filter(r => r.missed && r.ok / (r.ok + r.missed) < pass);
  const lead = weak.length ? `Start with ${weak.slice(0, 2).map(r => `<strong>${esc(r.name)}</strong>`).join(" and ")}.`
    : rows.some(r => r.missed) ? "Every area you answered is at or above the target. Open an area to see what you missed."
    : rows.some(r => r.open) ? "No misses among the questions you answered." : "Full marks in every area.";
  const list = rows.map((r, i) => {
    const before = Array.isArray(prev?.[r.area]) && prev[r.area][1] > 0 ? Math.round(100 * prev[r.area][0] / prev[r.area][1]) : null;
    const pct = Math.round(r.score * 100);
    const head = `<span class="code">${esc(r.area)}</span><span class="acs-score-name">${esc(r.name)}<small>${pct}%${r.open ? ` · ${r.open} unanswered` : ""}${before != null && Number.isFinite(before) ? ` · last time ${before}%` : ""}</small></span><b>${r.ok}/${r.n}</b><span class="acs-score-bar" aria-hidden="true"><i style="width:${pct}%"></i><u style="left:${Math.round(pass * 100)}%"></u></span>`;
    const cls = "acs-score" + (r.score < pass ? " low" : "");
    if (r.ok === r.n) return `<div class="${cls}"><div class="acs-score-head">${head}</div></div>`;
    const tasks = r.tasks.map(t => `<li><a href="/acs/${esc(t.k)}"><span>${esc(ACS_TASKS[t.k])}</span><small>${esc(t.k)} · ${tallyText(t)}</small></a></li>`).join("");
    const pages = r.pages.map(p => `<li><a href="/lesson/${esc(p.k)}"><span>${esc(pageTitle(p.k))}</span><small>${tallyText(p)}</small></a></li>`).join("");
    return `<details class="${cls}"${i === 0 && r.missed ? " open" : ""}><summary class="acs-score-head">${head}</summary><div class="acs-score-body">` +
      (pages ? `<span class="label">Lessons to review</span><ul>${pages}</ul>` : "") +
      (tasks ? `<span class="label">ACS tasks</span><ul>${tasks}</ul>` : "") + `</div></details>`;
  }).join("");
  return `<section class="mt2 kt-result acs-scores"><h3>Score by ACS area</h3>${note}<p class="dim">${lead} The mark on each bar is ${Math.round(pass * 100)}%.</p><div class="acs-score-list">${list}</div></section>`;
}
