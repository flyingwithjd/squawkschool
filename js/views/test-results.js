import { QUESTIONS, LESSONS, secKey } from "../../data/catalog.js?v=f818a7bc6f";
import { reachedSet, isReached } from "../core/progress.js?v=f818a7bc6f";
import { pagesOf } from "../core/flow.js?v=f818a7bc6f";
import { esc } from "../core/util.js?v=f818a7bc6f";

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
