// Keep timed practice in the same progress export as lessons and notes.
import { S, save } from "./store.js?v=026efb1c50";
export const PAR_TITLE = "FAA-style knowledge test";
export const SOLO_TITLE = "Pre-solo written";
export const ktDay = t => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
export const ktHistory = () => (S().sims || []).filter(x => x?.title === PAR_TITLE).sort((a,b) => a.t - b.t);

export function recordAttempt(result, title, stage) {
  const {total:n, correct:ok, answered, score, missed} = result;
  if (!answered) return;
  S().sims.push({ t: Date.now(), n, ok, answered, score, title, stage, missed });
  save(true);
}
