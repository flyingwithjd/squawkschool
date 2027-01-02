// Validate in source order so shuffling, edits or stale drafts can't attach
// a plausible explanation to the wrong answer. Run with node.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { QUESTIONS } from "../data/index.js";
import { FIRST_LOOK } from "../data/path.js";
import { prepareExplanation, explanationFor, matchesMistake } from "../js/core/choice-explanation.js";

const root = new URL("../data/feedback/", import.meta.url);
const guided = new Set(Object.values(FIRST_LOOK).flatMap(unit => Object.values(unit).flat()));
const seen = new Set(), written = new Set();
let notes = 0;
const sample = QUESTIONS["gl1-16"];
assert.equal(explanationFor(sample, 1), sample.why, "Cold lookup must keep the original feedback");
assert.equal(prepareExplanation({ lesson: "../outside" }), undefined);
const groups = [];
for (const file of readdirSync(root).filter(f => f.endsWith(".js"))) groups.push([file, (await import(new URL(file, root))).default]);
for (const [lesson, group] of Object.entries((await import("../data/figure-practice.js")).notes)) groups.push([lesson+".js", group]);
for (const [file, group] of groups) {
  for (const [id, rows] of Object.entries(group)) {
    const it = QUESTIONS[id];
    assert.ok(it, "Stale item "+id);
    assert.equal(file, it.lesson+".js", "Incorrect lesson file for "+id);
    assert.ok(!seen.has(id), "Duplicate coaching "+id);
    seen.add(id);
    await prepareExplanation(it);
    const ordered = it.type === "order";
    const correct = ordered ? it.items.map((_, i) => i) : it.a;
    const keys = ordered ? it.items.slice(0,-1) : it.c.filter((_,i) => i !== it.a);
    assert.deepEqual(Object.keys(rows).sort(), keys.sort(), "Check option text for "+id);
    assert.equal(new Set(Object.values(rows)).size, keys.length, "Repeated feedback "+id);
    for (const pick of [correct, undefined, null, {}, -1, "1", 1.1, 999, [], [0,0], [1,null]]) {
      assert.equal(explanationFor(it,pick), it.why, "Missing fallback "+id);
      assert.equal(matchesMistake(it,pick,undefined),false);
    }
    for (const [choice, text] of Object.entries(rows)) {
      assert.equal(typeof text,"string");
      assert.ok(!written.has(text), "Reused feedback for "+id);
      written.add(text);
      assert.ok(text.length>25 && text.trim()===text && text!==it.why, id);
      assert.doesNotMatch(text, /[<>]|\[\[|\n/,id);
      if (ordered) {
        const first = it.items.indexOf(choice);
        for (let j=first+1; j<it.items.length; j++) {
          const pick = correct.slice();
          [pick[first],pick[j]] = [pick[j],pick[first]];
          assert.equal(explanationFor(it,pick), text, id+" step "+first);
          assert.ok(matchesMistake(it,pick,{step:first,choice:it.items[j]}));
          assert.ok(!matchesMistake(it,pick,{step:first,choice:"old wording"}));
          for (const bad of [undefined, j, -1, it.items.length]) {
            const broken=pick.slice();
            broken[j]=bad;
            assert.equal(explanationFor(it,broken), it.why);
          }
        }
      } else {
        const pick=it.c.indexOf(choice);
        assert.equal(explanationFor(it,pick),text,id+" option "+pick);
        assert.ok(matchesMistake(it,pick,choice));
        const changed={...it,c:it.c.with(pick,"Changed answer")};
        assert.equal(explanationFor(changed,pick),it.why);
        assert.ok(!matchesMistake(changed,pick,choice));
      }
      notes++;
    }
  }
}
const missing=[...guided].filter(id=>!seen.has(id));
console.log(seen.size,"items,", notes,"individual explanations,",guided.size-missing.length,"guided");
assert.deepEqual(missing, [], "Missing guided coverage");
assert.deepEqual(Object.keys(QUESTIONS).filter(id=>!seen.has(id)), [], "Every question needs feedback for each mistake");
