// A "Yes" or "No" reply must follow a question that can take one, and a
// lesson start state must have something to start from.
import assert from "node:assert/strict";
import { ORDER } from "../data/index.js";
const open = /^(?:what|which|why|how|where|when|who|whose)\b/i;
const bad = [];
for (const unit of ORDER) {
  const { reasoning } = await import(`../data/text/${unit}.js`);
  for (const [key, r] of Object.entries(reasoning)) {
    if (r.lessonStart && r.initial === undefined) bad.push(`${unit}/${key}: lessonStart without initial`);
    for (const [q, a] of [[r.question, r.why], [r.change, r.answer]]) {
      if (!/^(?:Yes|No)[.,]/.test(a)) continue;
      const ask = q.split(/(?<=[.?!])\s+/).at(-1).replace(/^[^,]*,\s*/, "");
      if (open.test(ask)) bad.push(`${unit}/${key}: "${q}" answered "${a.slice(0, 40)}"`);
    }
  }
}
assert.deepEqual(bad, []);
console.log("Reasoning replies fit their questions.");
