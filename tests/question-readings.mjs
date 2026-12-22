// A student can paste a question from a check, recall activity or a
// diagram's follow-up to return to the relevant lesson. Test the actual
// destination, independently of the number of glossary definitions listed.
import assert from "node:assert/strict";
import { PROMPTS } from "../data/lesson-prompts.js";
import { loadSearchText, searchCourse } from "../js/core/course-search.js";
globalThis.window ||= { addEventListener() {} };
globalThis.localStorage ||= { getItem(){return null}, setItem(){} };
const { ORDER, QUESTIONS, secKey } = await import("../data/index.js");

assert.ok(await loadSearchText());
const totals = {};
const missing = [];
function check(group, page, question) {
  const hits = searchCourse(question, ORDER).filter(row=>row.href)
    .map(row=>row.href.split("/").slice(2,4).join("/"));
  const position = hits.indexOf(page);
  const counts = totals[group] ||= {first:0, firstThree:0, count:0};
  counts.count++;
  if (position===0) counts.first++;
  if (position>=0 && position<3) counts.firstThree++;
  if (position<0 || position>=3) missing.push({page, question, hits:hits.slice(0,5)});
}
for (const item of Object.values(QUESTIONS)) check("practice",secKey(item),item.q);
for (const [page,[question]] of Object.entries(PROMPTS)) check("recall",page,question);
for (const id of ORDER) {
  const { reasoning } = await import(`../data/text/${id}.js`);
  for (const [key,example] of Object.entries(reasoning||{})) {
    const page = id+"/"+key.split("/")[0];
    for (const row of [example,...Object.values(example.topics||{})])
      check("followup",page,row.change);
  }
}
console.table(totals);
assert.deepEqual(missing,[], "Expected the question's lesson in the first three links");
