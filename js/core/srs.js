// Answer records for each question. Core concepts derive one shared schedule
// from these records (mastery.js). Other questions get a simple per-question
// wait that paces extra practice and brings misses back.
import { item, setItem, S, save } from "./store.js?v=026efb1c50";
export const DAY = 864e5, MIN = 6e4, HOUR = 36e5;
export const CONF = { guess: { label: "Guessed" }, unsure: { label: "Fairly sure" }, sure: { label: "Certain" } };
// A missed (or guessed-right) question returns after this delay: long enough to be out of short-term memory.
export const MISS_DELAY = 12 * HOUR;
// A blind spot clears after this many consecutive successes at scheduled reviews; more if the miss was Certain.
export const BLIND_CLEAR = { sure: 3, other: 2 };
const STEPS = [1, 3, 8, 20, 50, 120];
const fresh = () => ({ reps: 0, due: 0, n: 0, ok: 0, last: 0, h: [] });
export function get(id) { return item(id) || null; }
export const isDue = (it, now = Date.now()) => !!it && it.n > 0 && it.due <= now;
// Shared eligibility for every study queue, including continuations and new sessions.
export const canAsk = (id, now = Date.now()) => {
  const it = get(id);
  return !it?.n || isDue(it, now);
};
// Full-length exams may need waiting questions to fill their required mix.
// Prefer new or due items within each exam category, keeping its shuffle.
export function examOrder(ids, now = Date.now()) {
  const available = [], waiting = [];
  for (const id of ids) (canAsk(id, now) ? available : waiting).push(id);
  return [...available, ...waiting];
}
export function nextReviewAt(ids) {
  let next = Infinity;
  for (const id of ids) { const it = get(id); if (it?.n && it.due < next) next = it.due; }
  return next;
}

// mastery.js takes over scheduling and blind spots for core questions.
let coreHandler = null;
export const handleCore = fn => { coreHandler = fn; };

// `conf` may be null when the student wasn't asked or skipped the rating.
export function review(id, { ok, conf = null, now = Date.now(), source = "quiz", mistake }) {
  const it = { ...fresh(), ...get(id) };
  const early = it.n > 0 && it.due > now;
  const e = { t: now, ok: !!ok, c: conf, s: source };
  if (early) e.early = true;
  it.n++; if (ok) it.ok++;
  it.h = [...it.h, e].slice(-20);
  const B = S().blind;
  if (!ok) {
    const b = B[id] && !B[id].done ? B[id] : (B[id] = { t: now, n: 0, conf: null });
    Object.assign(b, { last: now, n: b.n + 1, k: 0, done: null });
    if (conf === "sure") b.conf = "sure";
    if (mistake) b.mistake = mistake; else delete b.mistake;
  }
  const core = coreHandler?.(id, it, e);
  if (core) {
    it.due = core.due; it.last = now;
    setItem(id, it);
    return it;
  }
  // An exam or stale tab can overlap a waiting question. Log the score,
  // but never promote it or postpone an existing review on an early success.
  if (early && ok) { setItem(id, it); return it; }
  const b = B[id] && !B[id].done ? B[id] : null;
  if (!ok || conf === "guess") {
    // Repeated misses wait longer between retries.
    const misses = b && !ok ? b.n : 1;
    it.reps = 0; it.due = now + (misses > 1 ? [2, 4, 7][Math.min(misses, 4) - 2] * DAY : MISS_DELAY);
    if (b && ok) b.k = 0;
  } else {
    it.due = now + (conf === "unsure" ? 1 : STEPS[Math.min(it.reps, STEPS.length - 1)]) * DAY;
    if (conf !== "unsure") it.reps++;
    if (b && ++b.k >= blindTarget(b)) closeBlind(b, now);
  }
  it.last = now; setItem(id, it); return it;
}

// ---------- Blind spots ----------
export const blindTarget = (b) => b.conf === "sure" ? BLIND_CLEAR.sure : BLIND_CLEAR.other;
function closeBlind(b, t) { b.done = t; delete b.mistake; }
// Core concepts clear their questions' blind spots together.
export function syncBlind(id, { k, clear, t }) {
  const b = S().blind[id];
  if (!b || b.done) return;
  if (clear) { b.k = blindTarget(b); closeBlind(b, t); }
  else b.k = Math.min(blindTarget(b) - 1, Math.max(0, k));
}
export function setDue(id, due) { const it = get(id); if (it && it.due !== due) { it.due = due; save(); } }
export const isBlind = (id) => { const b = S().blind[id]; return !!(b && !b.done); };
// Open blind-spot ids; Certain misses first, then the oldest.
export function blindIds() { const B = S().blind;
  return Object.keys(B).filter((id) => !B[id].done).sort((a, b) => (B[a].conf === "sure" ? 0 : 1) - (B[b].conf === "sure" ? 0 : 1) || B[a].t - B[b].t); }
