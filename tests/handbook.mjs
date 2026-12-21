// A lookup must work locally. The PDF link alone does not count.
import assert from "node:assert/strict";
import { dictionary, findDefinition, loadDictionary } from "../js/core/dictionary.js";
import { G } from "../js/core/rich.js";
import { loadSearchText, searchCourse } from "../js/core/course-search.js";
import { ORDER } from "../data/catalog.js";
import { entries, alternateNames } from "../data/handbook-terms.js";
import index from "../data/pageindex.js";
import topics from "../data/handbook-topics.js";
import labels from "../data/phak-pages.js";

assert.equal(dictionary.size, Object.keys(G).length, "defer reference articles on ordinary pages");
assert.ok(await loadDictionary());
assert.equal(dictionary.size, Object.keys(G).length + entries.length);
for (const names of alternateNames) assert.ok(dictionary.has(names.split("|")[0].toLowerCase()), names);
for (const entry of entries) {
  assert.ok(entry.def.length > 30 && entry.src && !/[<>]/.test(entry.def), entry.term);
  if (entry.page) {
    const [unit, id] = entry.page.split("/");
    assert.ok(index.lessons[unit]?.some(p => p[0] === id), entry.page);
  }
}
assert.ok(await loadSearchText());
for (const [page, names] of topics) {
  for (const q of names.split("|")) {
    assert.ok(searchCourse(q, ORDER).some(hit => hit.href === "#/lesson/" + page), q + " → " + page);
  }
}
const queries = new Set(labels.flatMap(s => s.split("|")).filter(Boolean));
for (const q of queries) {
  const term = findDefinition(q);
  assert.ok(dictionary.has(term), q);
  const first = searchCourse(q, ORDER)[0];
  assert.equal(first?.term, term, q);
}
for (const [q,expected] of [
  ["A.C.", "Alternating current"], ["AC","AC"], ["V MC","VMC (speed)"],
  ["Visual meteorological conditions (VMC)","VMC (weather)"], ["Glideslope (GS)", "Glideslope"], ["GS","GS"],
  ["International standard atmosphere (IAS)","ISA"], ["IAS","IAS"], ["Density altitude (DA)","Density altitude"],
  ["Decision altitude (DA)", "Decision altitude"], ["CG","CG"], ["center of gravity (CG)","Center of gravity"],
  ["AutoMatic dependent surveillance—broadcast (ADS–B)","ADS-B"], ["what is a phugoid?", "Phugoid"],
  ["weight distrubution","Weight distribution"], ["cloud cover","Cloud cover"]
]) assert.equal(searchCourse(q, ORDER)[0]?.t, expected, q);
for (const q of ["toString", "constructor", "__proto__", "<img src=x>"]) assert.equal(findDefinition(q), undefined);
console.log(queries.size, "handbook lookups, alternate spellings and calibration checks passed");
