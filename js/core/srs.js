// Per-question review records. Core concepts share one schedule across their
// questions (mastery.js); this per-question schedule paces extra practice.
import { item, setItem, S, migrate } from "./store.js?v=026efb1c50";
export const DAY = 864e5, MIN = 6e4, HOUR = 36e5;
export const CONF = { guess: { q: 3, label: "Guessed" }, unsure: { q: 4, label: "Fairly sure" }, sure: { q: 5, label: "Certain" } };
// Readiness credit for a question, from its latest graded answer. A miss is always 0. Tune here only.
export const READY_W = { guess: 0, unsure: 0, sure: 1 };
// A missed (or guessed-right) question returns after this delay: long enough to be out of short-term memory.
export const MISS_DELAY = 12 * HOUR;
// A blind spot clears after this many consecutive Certain successes at scheduled reviews; more if the miss was Certain.
export const BLIND_CLEAR = { sure: 3, other: 2 };
export const LEVELS = ["New", "Learning", "Reviewing", "Strong", "Mastered"];
const fresh = () => ({ ef: 2.5, reps: 0, ivl: 0, due: 0, lapses: 0, n: 0, ok: 0, last: 0, h: [] });
export function get(id) { return item(id) || null; }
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
const listeners = [];
export const onReview = fn => { listeners.push(fn); };
export function review(id, { ok, conf = null, q = null, now = Date.now(), source = "quiz", mistake }) {
  const previous = get(id);
  const it = { ...fresh(), ...previous };
  const early = it.n > 0 && it.due > now;
  // An answer given without a confidence rating (optional in extra practice)
  // advances the schedule like a confident one.
  const unrated = q == null && !conf;
  if (q == null) q = ok ? (conf ? CONF[conf].q : 5) : (conf === "sure" ? 0 : 1);
  const e = { t: now, ok: !!ok, c: conf, s: source, q, early, v: 2 };
  if (unrated) e.u = 1;
  it.n++; if (ok) it.ok++;
  it.h = [...it.h, e].slice(-12);
  // A separate exam or stale tab can overlap a waiting question. Log the score,
  // but never promote it or postpone an existing review on an early success.
  if (early && ok && q >= 5) {
    // Older imports infer credit from history. Read it before this exam's
    // answer becomes their last entry, including when history is truncated.
    it.rw = readyW(previous);
    setItem(id, it);
    for (const fn of listeners) fn(id, e);
    return it;
  }

  blindUpdate(id, e, mistake);
  it.rw = ok && !isBlind(id) ? READY_W[conf ?? (q === 5 ? "sure" : "unsure")] : 0;
  it.ef = Math.max(1.3, it.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  if (!ok || q <= 3) {
    it.reps = 0; it.ivl = 0;
    if (!ok) it.lapses++;
    it.due = early && ok ? Math.min(it.due, now + MISS_DELAY) : now + MISS_DELAY;
  } else if (q === 4) {
    // Fairly sure needs another look even if this was previously a long interval.
    it.reps = 0; it.ivl = 1; it.due = early ? Math.min(it.due, now + DAY) : now + DAY;
  } else {
    it.reps++;
    const ivl = it.reps === 1 ? 1 : it.reps === 2 ? 3 : Math.round(it.ivl * it.ef);
    it.ivl = Math.min(ivl, 365); it.due = now + it.ivl * DAY;
  }
  it.last = now; setItem(id, it);
  for (const fn of listeners) fn(id, e);
  return it;
}
// Saved partial credit and unconfirmed answers never count as known.
export function readyW(it) {
  if (!it?.n) return 0;
  if (typeof it.rw === "number") return Number(it.rw === 1);
  const e = it.h?.[it.h.length - 1];
  return e?.ok && (e.c === "sure" || (!e.c && e.q === 5)) ? 1 : 0;
}
// Strong and Mastered need a Certain, correct latest answer; otherwise an item tops out at Reviewing.
export function level(it) { if (!it || !it.n) return 0; if (it.reps === 0) return 1; if (it.ivl < 7 || readyW(it) < 1) return 2; if (it.ivl < 21) return 3; return 4; }
// Estimated recall now: 90% at one interval after the last review (forgetting curve), floor for unseen = 0. Used to order practice.
export function recall(it, now = Date.now()) {
  if (!it || !it.n) return 0;
  if (it.reps === 0) return 0.25;
  const el = Math.max(0, (now - it.last) / DAY); return Math.pow(0.9, el / Math.max(it.ivl, 0.5));
}
export const isDue = (it, now = Date.now()) => it && it.n > 0 && it.due <= now;
export function recentAcc(it) { if (!it?.h?.length) return null; const h = it.h.slice(-6); return h.filter((x) => x.ok).length / h.length; }
export const allItems = () => S().items;

// ---------- Blind spots ----------
// Count spaced retrievals, independent of midnight, time zones and DST.
export const blindTarget = (b) => b.conf === "sure" ? BLIND_CLEAR.sure : BLIND_CLEAR.other;
function applyBlind(B, id, e) {
  let b = B[id];
  if (b === true) b = B[id] = {t:e.t, n:1, k:0, conf:null};
  if (!e.ok) {
    b = B[id] = b && !b.done ? b : { t: e.t, n: 0, conf: null };
    b.last = e.t; b.counted = null; b.n++; b.k = 0; b.done = null;
    if (e.c === "sure") b.conf = "sure";
    return;
  }
  if (!b || b.done) return;
  if ((e.c ?? (e.q === 5 ? "sure" : null)) !== "sure") { b.k = 0; return; }
  // Old histories predate the early flag. At least the original delay must have passed.
  if (e.early || e.s === "ahead" || e.t < (b.counted ?? b.last) + (b.k ? DAY : MISS_DELAY)) return;
  b.counted = e.t;
  if (++b.k >= blindTarget(b)) b.done = e.t;
}
// Core concepts clear their questions' blind spots together (mastery.js).
export function syncBlind(id, { k, clear, t }) {
  const b = S().blind?.[id];
  if (!b || b === true || b.done) return;
  if (clear) { b.k = blindTarget(b); b.done = t; delete b.mistake; const it = get(id); if (it) it.rw = 1; }
  else b.k = Math.min(blindTarget(b) - 1, Math.max(0, k));
}
function blindUpdate(id, e, mistake) {
  const s = S();
  s.blind ||= {};
  applyBlind(s.blind, id, e);
  // Keep only the latest missed selection while the blind spot is open.
  // Existing histories can still be reviewed without a recorded selection.
  const b = s.blind[id];
  if (!b) return;
  if (!e.ok && mistake) b.mistake = mistake;
  else if (!e.ok || b.done) delete b.mistake;
}
// Rebuild blind spots from answer history (old saves). Pure: reads items, returns a new map; never touches items.
export function blindFromHistory(items) { const B = {};
  for (const [id, it] of Object.entries(items || {})) for (const e of (it && it.h) || []) applyBlind(B, id, e);
  return B; }
export const isBlind = (id) => { const b = (S().blind || {})[id]; return !!(b && !b.done); };
// Open blind-spot ids; Certain misses first, then the oldest.
export function blindIds() { const B = S().blind || {};
  return Object.keys(B).filter((id) => !B[id].done).sort((a, b) => (B[a].conf === "sure" ? 0 : 1) - (B[b].conf === "sure" ? 0 : 1) || B[a].t - B[b].t); }
// In-place, backward-compatible migration inside ppg.v1 (runs once per save, and again after importing an older export):
// older saves have no blind-spot list, so it is rebuilt from each item's answer history. Item state and ids are never changed.
migrate((s) => { if (s.blindInit) return; s.blind = blindFromHistory(s.items); s.blindInit = 1; });
