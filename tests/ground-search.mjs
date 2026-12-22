// Check both metadata-only and full-text search. The browser test also
// simulates a failed download of the optional indexes.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { searchCourse, loadSearchText, handbookPage } from "../js/core/course-search.js";
import { ORDER, QUESTIONS, secKey } from "../data/catalog.js";
import index from "../data/pageindex.js";
import { buildIndex } from "../tools/build-pageindex.mjs";
import groups from "../data/phak-pages.js";
import pages from "../data/searchpages.js";

// A syntax error here prevents the course from opening on older iPads.
// Check both regex literals and patterns passed to the RegExp constructor.
for (const module of ["rich","course-search","dictionary"]) {
  const file = new URL(`../js/core/${module}.js`,import.meta.url);
  assert.doesNotMatch(readFileSync(file,"utf8"),/\(\?<[=!]/,module+" needs a lookbehind-free expression");
}

const expected = {};
await buildIndex(expected);
assert.deepEqual(pages, expected, "regenerate the lesson-text index");
const routes = ORDER.flatMap(id => index.lessons[id].map(([page]) => id+"/"+page));
assert.deepEqual(Object.keys(pages), routes);
for (const text of Object.values(pages)) assert.ok(text && !/<[a-z][^>]*>|\[\[/i.test(text));
const firstPage = (q, ids = ORDER) => searchCourse(q, ids).find(r => r.k === "Page")?.href;
for (const full of [false, true]) {
  if (full) assert.ok(await loadSearchText());
  for (const [page, queries] of [
    ["gl3/stab", ["keel effect", "Keel-effect", "what is the keel effect?", "lateral stability", "roll stability"]],
    ["gl5/terms", ["moment", "moments", "arm", "weight distribution", "weight distrubution", "C.G.", "W&B"]],
    ["gl5/calc", ["moment index", "total moment"]],
    ["gl8/metar", ["cloud cover", "sky coverage", "cloud ceiling", "oktas", "BKN"]],
    ["gl7/cloud", ["cloud families", "types of clouds"]],
    ["gl10/wx", ["cloud clearance"]],
    ["gl11/course", ["checkride", "DPE"]],
    ["gl16/auto", ["mode awareness"]]
  ]) for (const q of queries) assert.equal(firstPage(q), "#/lesson/"+page, q);
  for (const q of ["keel effect", "moment", "cloud cover"]) assert.equal(searchCourse(q, ORDER)[0].term, q);
  assert.equal(firstPage("cloud cover",["gl7"]), "#/lesson/gl7/cloud");
  assert.equal(firstPage("cloud cover",["gl5"]), undefined);
  assert.equal(firstPage("hangar door"), full ? "#/lesson/gl1/build" : undefined);
}
assert.equal(groups.length, 35);
for (const [i, group] of groups.entries()) {
  for (const key of group.split("|")) assert.equal(handbookPage(key), i + 1, key);
}
assert.equal(handbookPage("What is a moment?"), 20);
assert.equal(handbookPage("center of gravity (CG)"), 6);
assert.equal(handbookPage("not in the handbook"), undefined);
for (const [id, page] of [["gl3m-02","gl3/stab"], ["gl5m-01","gl5/terms"], ["gl8m-02","gl8/metar"]]) {
  assert.equal(secKey(QUESTIONS[id]), page);
}
for(const [query,page] of [
  ["how do I steer a 172S","gl1/c172"],
  ["the magnetic compass has a large bubble in the liquid","gl1/walk"],
  ["my starter has disengaged where does the alternator get power","gl1/parts"]
]){
  const hits=searchCourse(query,ORDER).filter(h=>h.href);
  const route="#/lesson/"+page;
  assert.ok(hits.slice(0,3).some(h=>h.href===route),query+" should find "+page);
  assert.ok(!searchCourse(query,["wx1"]).some(h=>h.href===route));
}
console.log("Ground-school search, generated reading text and practice links passed");
