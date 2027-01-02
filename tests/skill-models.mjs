// Every hands-on skill diagram draws at each control setting and offers sound practice cases.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { LESSONS, QUESTIONS, secKey } from "../data/index.js";

const files = readdirSync(new URL("../js/viz/", import.meta.url)).filter(f => /^skill-.+\.js$/.test(f)).map(f => f.slice(6, -3));
const used = new Set();
for (const id of Object.keys(LESSONS)) {
  for (const s of (await import(`../data/text/${id}.js`)).default.sections)
    for (const v of [].concat(s.viz || [])) if (v.type === "skill") {
      used.add(v.opts.id);
      assert.ok(Object.values(QUESTIONS).filter(q => secKey(q) === id + "/" + s.id).length >= 4, id + "/" + s.id + " needs four questions");
    }
}
assert.deepEqual([...used].sort(), files.sort(), "each skill model has a page");
const clean = (t, where) => { assert.ok(typeof t === "string" && t.trim(), where + " empty"); assert.doesNotMatch(t, /undefined|NaN|\[object|Infinity/, where + ": " + t); };
const plain = (t, where) => { clean(t, where); assert.doesNotMatch(t, /<\/?[a-z]/i, where + " has markup"); };
for (const id of files) {
  const m = (await import(`../js/viz/skill-${id}.js`)).default;
  plain(m.name, id); plain(m.source, id);
  const start = Object.fromEntries(m.controls.map(c => [c.key, c.start]));
  const settings = c => c.values ? c.values.map((_, i) => i) : [c.min, c.start, c.max, c.min + c.step * Math.round((c.max - c.min) / c.step / 3)];
  const states = [start];
  for (const c of m.controls) for (const v of settings(c)) {
    states.push({ ...start, [c.key]: v });
    for (const d of m.controls) if (d !== c) for (const w of settings(d)) states.push({ ...start, [c.key]: v, [d.key]: w });
  }
  const seen = new Set();
  for (const s of states) {
    const r = m.scene(s), where = id + " " + JSON.stringify(s);
    clean(r.art, where); for (const k of ["desc", "title", "why"]) plain(r[k], where + " " + k);
    seen.add(r.art + r.title);
  }
  assert.ok(seen.size > 1, id + " never changes");
  const asks = new Set();
  for (let n = 0; n < 12; n++) {
    const t = m.check(n), where = id + " case " + n;
    clean(t.art, where); for (const k of ["desc", "ask", "answer", "why"]) plain(t[k], where + " " + k);
    assert.equal(t.wrong.length, 2, where);
    for (const [a, b] of t.wrong) { plain(a, where); plain(b, where); }
    assert.equal(new Set([t.answer, ...t.wrong.map(w => w[0])]).size, 3, where + " repeats a choice");
    asks.add(t.ask + t.desc);
  }
  assert.ok(asks.size >= 3, id + " needs at least three practice cases");
}
console.log(files.length, "skill diagrams checked");
