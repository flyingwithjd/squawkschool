// Every generated group must mirror the final merged question records. A
// changed choice, rationale or figure would otherwise depend on the route.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { LESSONS, QUESTIONS, RETIRED, lessonItems, secKey } from "../data/index.js";
import { QUESTIONS as catalog } from "../data/catalog.js";
import { loadQuestions } from "../data/questions/index.js";
import { exclude, figures, duplicates } from "../data/test-index.js";
import { buildQuestionSets, buildTestIndex } from "../tools/build-catalog.mjs";

assert.equal(readFileSync(new URL("../data/test-index.js", import.meta.url),"utf8"), buildTestIndex());
const stems = new Map();
for (const q of Object.values(QUESTIONS)) {
  const eligible = !q.type && Array.isArray(q.c);
  assert.equal(exclude.has(q.id), !eligible, q.id);
  if (!eligible) continue;
  const stem = q.q.trim().toLowerCase();
  if (!stems.has(stem)) stems.set(stem, q.id);
  assert.equal(duplicates[q.id] || q.id, stems.get(stem), q.id);
  assert.equal(figures[q.id], q.fig ? String(q.fig) : undefined, q.id);
}

const dir = new URL("../data/questions/", import.meta.url);
const owners = Object.keys(LESSONS);
const generated = new Map(buildQuestionSets());
const files = readdirSync(dir).filter(name => name.endsWith(".js")).sort();
assert.deepEqual(files, [...owners, "index"].map(id => id + ".js").sort());
assert.equal(generated.size, owners.length);

const seen = new Set();
for (const owner of owners) {
  const file = new URL(owner + ".js", dir);
  assert.equal(readFileSync(file, "utf8"), generated.get("questions/" + owner),
    "Rebuild " + owner + " with node tools/build-catalog.mjs");
  const { default: group } = await import(file);
  assert.deepEqual(Object.keys(group), lessonItems(owner, {deep:false}), owner);
  for (const [id, q] of Object.entries(group)) {
    assert.ok(!seen.has(id), "Repeated question " + id);
    seen.add(id);
    assert.equal(q.lesson, owner, id);
    assert.equal(catalog[id].lesson, owner, id);
    assert.ok(!RETIRED.has(id), id);
    assert.deepEqual(q, QUESTIONS[id], id);
  }
}
assert.deepEqual([...seen], Object.keys(QUESTIONS));
assert.deepEqual({...await loadQuestions(seen)}, QUESTIONS);

// The source unit, the teaching page, and an ID's prefix can differ. Mix
// a supplement, a stage-check callback and an ordered question in one load.
assert.equal(secKey(QUESTIONS["gl6-05"]), "gl3/load");
const mixed = ["gl3x-05", "gl6-05", "em1-14", "gl3-04", "gl6-05"];
const bank = await loadQuestions(mixed);
assert.deepEqual(new Set(Object.values(bank).map(q => q.lesson)), new Set(["gl3","gl6","em1"]));
for (const id of mixed) assert.deepEqual(bank[id], QUESTIONS[id], id);
assert.deepEqual(Object.keys(await loadQuestions([])), []);
for (const id of [...RETIRED, "constructor", "toString", "__proto__", "missing", null, 1]) {
  await assert.rejects(loadQuestions(["gl3-04", id]), /Unknown question/);
}
console.log(owners.length, "question groups match all", seen.size, "active questions.");
