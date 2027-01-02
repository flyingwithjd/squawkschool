// Revised and added questions keep the shape and sourcing of the rest of the bank.
import assert from "node:assert/strict";
import REV from "../data/lessons/rev/index.js";
import CUES from "../data/cues/index.js";
import { QUESTIONS, secKey } from "../data/index.js";
import { reviewSkill } from "../data/math-review.js";
globalThis.window ||= { addEventListener() {} };
globalThis.localStorage ||= { getItem(){return null}, setItem(){} };
const { parseSrc } = await import("../js/core/reading.js");
const known = new Set(["t","sec","q","a","x","why","src","sit","cmp"]);
const bad = [];
const need = (ok, msg) => { if (!ok) bad.push(msg); };
let n = 0;
for (const [unit, rev] of Object.entries(REV)) for (const [id, r] of Object.entries(rev)) {
  n++;
  const q = QUESTIONS[id];
  if (!q) { bad.push(id + " missing"); continue; }
  for (const k of Object.keys(r)) need(known.has(k), id + " unknown field " + k);
  need(q.lesson === unit && secKey(q), id + " owner/page");
  need(!q.fig && !q.type, id + " figure and ordering items are out of scope");
  need(q.c?.length >= 3 && q.c.length <= 4 && new Set(q.c).size === q.c.length && q.c.every(Boolean), id + " choices");
  need(q.why?.length >= 50, id + " why too short");
  for (const part of (q.src || "").split(" · ")) need(parseSrc(part).length, id + " unresolved source " + part);
  for (const t of [q.q, q.why, ...(q.c || [])]) need(!/[<>]|\[\[|\n/.test(t) && t === t.trim(), id + " markup in " + t);
  need(!(r.sit && reviewSkill(id)), id + " already has a math follow-up; drop sit");
  if (r.cmp) need(r.cmp.length >= 4 && r.cmp.slice(0, 4).every(Boolean), id + " cmp needs four strings");
}
for (const pages of Object.values(CUES)) for (const [p, c] of Object.entries(pages))
  for (const k of Object.keys(c)) need(["ask","at","tab","answer","tips","opener"].includes(k), p + " unknown cue " + k);
assert.deepEqual(bad, []);
console.log(n, "revised questions checked");
