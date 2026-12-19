// Keep timed practice in the same progress export as lessons and notes.
import { S, save } from "./store.js?v=c7741bf882";
export const PAR_TITLE = "FAA-style knowledge test";
export const SOLO_TITLE = "Pre-solo written";
export const ktDay = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
export const ktHistory = () => (S().sims || []).filter(x => x?.title === PAR_TITLE).sort((a,b) => a.t - b.t);

// Older clients also wrote the same score, often a millisecond later,
// under a separate key. Import genuinely missing runs just once.
function recoverTests() {
  const s = S();
  if (s.testsMerged) return;
  let runs;
  try { runs = JSON.parse(localStorage.getItem("sqs.ktest"))?.runs; } catch {}
  if (!Array.isArray(runs) || !runs.length) return;
  const earlier = ktHistory();
  for (const r of runs) {
    if (!r?.t || !Number.isFinite(r.score) || !(r.n > 0)) continue;
    if (earlier.some(x => x.n === r.n && x.ok === r.ok && Math.abs(x.t - r.t) < 1000)) continue;
    const attempt = { t: r.t, n: r.n, ok: r.ok, score: r.score, title: PAR_TITLE };
    s.sims.push(attempt);
    earlier.push(attempt);
  }
  s.sims.sort((a,b) => a.t - b.t);
  s.testsMerged = true;
  save(true);
}
recoverTests();

export function recordAttempt(result, title, stage) {
  const {total:n, correct:ok, answered, score, missed} = result;
  if (!answered) return;
  S().sims.push({ t: Date.now(), n, ok, answered, score, title, stage, missed });
  save(true);
}
