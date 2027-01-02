// Keep timed practice in the same progress export as lessons and notes.
import { S, save } from "./store.js?v=026efb1c50";
import { h } from "./util.js?v=026efb1c50";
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

export function recordAttempt(result, title, stage, areas) {
  const {total:n, correct:ok, answered, score, missed} = result;
  if (!answered) return;
  S().sims.push({ t: Date.now(), n, ok, answered, score, title, stage, missed, ...(areas ? { areas } : {}) });
  save(true);
}

// An unfinished test lives beside the scores, so a reload or a stray tap
// keeps it and a progress reset clears it. Nothing is graded until submit.
const isRecord = v => !!v && typeof v === "object" && !Array.isArray(v);
export function examDraft(key) {
  const d = isRecord(S().exams) ? S().exams[key] : null;
  if (!isRecord(d) || !Array.isArray(d.queue) || !d.queue.length || !isRecord(d.items)) return null;
  return d;
}
export function saveDraft(key, draft) {
  if (!isRecord(S().exams)) S().exams = {};
  S().exams[key] = draft;
  save(true);
}
export function dropDraft(key) {
  if (!isRecord(S().exams) || !S().exams[key]) return;
  delete S().exams[key];
  save(true);
}
export function draftStatus(d, minutes = 0) {
  const rows = d.queue.map(id => d.items[id]).filter(isRecord);
  const done = rows.filter(r => r.done).length, flagged = rows.filter(r => r.flag).length;
  const left = Math.max(0, Math.ceil((minutes * 60000 - (+d.spent || 0)) / 60000));
  return [`${done} of ${d.queue.length} answered`, flagged && `${flagged} flagged`, minutes && `${left} min left`].filter(Boolean).join(" · ");
}

// While a draft exists, the start button resumes it and a second discards it.
export function offerResume(start, key, { withExam, minutes = 0, known, begin, loadExtras, noteIn }) {
  const draft = examDraft(key);
  const queue = draft ? [...new Set(draft.queue.filter(id => typeof id === "string" && known(id)))] : [];
  if (!queue.length) return false;
  const label = start.textContent, fresh = start.onclick;
  const note = h("p", { class: "exam-resume", role: "status" }, h("b", {}, "Test in progress"),
    h("span", {}, draftStatus({ ...draft, queue }, minutes) + (minutes ? ". The clock is paused." : ".")));
  const drop = h("button", { class: "btn ghost exam-drop", type: "button" }, "Discard");
  start.textContent = "Resume test";
  start.onclick = withExam(() => ({ queue, byArea: isRecord(draft.meta) ? draft.meta : {} }), begin, loadExtras);
  drop.onclick = () => {
    if (!drop.dataset.sure) { drop.dataset.sure = "1"; drop.textContent = "Tap again to discard"; return; }
    dropDraft(key);
    note.remove(); drop.remove();
    start.textContent = label; start.onclick = fresh;
    start.focus();
  };
  if (noteIn) noteIn.append(note); else start.parentElement.before(note);
  start.after(drop);
  return true;
}
