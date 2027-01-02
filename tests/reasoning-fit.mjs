// A "Yes" or "No" reply must follow a question that can take one, and a
// lesson start state must have something to start from.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { ORDER } from "../data/index.js";
import { coursePaths } from "../tools/course-paths.mjs";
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
const paths = await coursePaths(), dir = new URL("../data/text/", import.meta.url);
for (const file of readdirSync(dir, { recursive: true }).filter(f => f.endsWith(".js")))
  for (const [, link] of readFileSync(new URL(file, dir), "utf8").matchAll(/href="(\/[^"#?]*)/g))
    if (!paths.has(link.replace(/(.)\/$/, "$1")) && !/^\/(radio|landing)/.test(link)) bad.push(`${file}: broken link ${link}`);
assert.deepEqual(bad, []);
console.log("Reasoning replies fit their questions.");
