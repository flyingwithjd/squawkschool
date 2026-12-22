// Separate from the test bank, reading progress and the standard SRS.
// A correct first attempt opens a delayed check with a different case.
// Looking around, replaying, or practicing early earns no delayed credit.
import { investigations, lookup } from "../../data/investigations.js?v=d1044e3f4b";
import { S, save } from "./store.js?v=d1044e3f4b";

const day = 86400000;
const count = n => Number.isSafeInteger(n) && n > 0 && n < 1e7 ? n : 0;
const map = x => x && typeof x === "object" && !Array.isArray(x);
export function history(id, state=S()) {
  if (!lookup(id) || !map(state.skillChecks)) return null;
  const v = state.skillChecks[id];
  if (!map(v) || !Number.isSafeInteger(v.due) || v.due <= 0 || v.due > 8640000000000000 ||
      !count(v.attempts) || !Number.isSafeInteger(v.variant) || v.variant < 0 || v.variant >= 1e7) return null;
  return {due:v.due, variant:v.variant, attempts:v.attempts, correct:v.correct === true,
    stage:Math.min(3,count(v.stage)), delayed:count(v.delayed), misses:count(v.misses),
    reason:["help","miss"].includes(v.reason)?v.reason:(!v.correct?"miss":"")};
}
export function ready(now=Date.now(), state=S()) {
  const entries=Object.keys(investigations).map(id=>({id,h:history(id,state)}));
  // Revisit the skills that still need an independent answer first.
  return entries.filter(row=>row.h?.due<=now)
    .sort((a,b)=>Number(!b.h.stage)-Number(!a.h.stage)||a.h.due-b.h.due)
    .map(row=>row.id);
}
export function nextCase(id) {
  const prior = history(id);
  return prior ? (prior.variant+1) % 1e7 : Math.floor(Math.random()*120);
}
export function assess(prior, variant, correct, now, guided=false) {
  const onTime = !!prior && prior.due <= now && variant !== prior.variant && !guided;
  const repeated = !!prior && !onTime;
  // A same-day correction does not erase a miss. Nor does an optional
  // early practice postpone a previously scheduled check on success.
  const stage = !correct || guided ? 0 : !prior ? 1 : repeated ? prior.stage : Math.min(3,prior.stage+1);
  // Missing an early practice might bring the next check closer. Leave a
  // shorter remaining wait alone. Replaying the same example gives no credit.
  const interval = now + [1,7,21,60][stage]*day;
  const due = repeated && correct && !guided ? prior.due :
    prior?.due > now ? Math.min(prior.due, interval) : interval;
  const confirmed = !!(correct && onTime && prior.stage >= 1);
  const reason=stage?"":!correct?"miss":guided?"help":(prior?.reason||"");
  return {variant, correct, stage, due, reason, attempts:count(prior?.attempts)+1,
    misses:count(prior?.misses)+Number(!correct), delayed:count(prior?.delayed)+Number(confirmed)};
}
export function recordCheck(id, variant, correct, now=Date.now(), guided=false) {
  if (!lookup(id) || !Number.isSafeInteger(variant) || variant < 0 || variant >= 1e7) return;
  const state = S();
  if (!map(state.skillChecks)) state.skillChecks = {};
  const result = assess(history(id),variant,!!correct,now,guided);
  state.skillChecks[id] = result;
  save(true);
  return result;
}
