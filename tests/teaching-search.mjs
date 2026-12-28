// Check each visual's own question, searchable language and stable pane link.
// This is intentionally separate from the 27 graded scenario pages.
import assert from "node:assert/strict";
import { buildIndex, buildCues } from "../tools/build-pageindex.mjs";
import { ORDER } from "../data/catalog.js";
import { loadSearchText, searchCourse } from "../js/core/course-search.js";
import prompts, { cues } from "../data/teaching-index.js";

const generated={},pages={};
await buildIndex(pages,generated);
assert.deepEqual(cues,await buildCues(pages),"regenerate the practice search terms");
for (const cue of Object.values(cues).flat()){
  const [size,terms]=cue.split("|");
  assert.ok(Number.isInteger(Number(size))&&Number(size)>0);
  assert.match(terms,/^[a-z0-9]+( [a-z0-9]+){1,3}$/);
  assert.equal(terms,terms.split(" ").sort().join(" "));
}
assert.deepEqual(prompts,generated,"run node tools/build-pageindex.mjs after editing a question");
const questions = new Set(), lessons = new Set();
const diagrams=(q,ids=ORDER)=>searchCourse(q,ids).filter(h=>h.k==="Diagram").map(h=>h.href);
assert.equal(diagrams("brake leak").length,0,"the extra index loads only with the readings");
assert.ok(await loadSearchText());
for(const [path,[question,aliases]] of Object.entries(prompts)){
  const [id,sid,pane,focus]=path.split("/");
  lessons.add(id);
  const base=(await import("../data/text/"+id+".js")).reasoning[sid+(+pane>1?"/"+pane:"")];
  const source=focus?base.topics[focus]:base;
  for (const key of ["question","why","change","answer","source","find"])
    assert.ok(source[key]?.trim(),path+" lacks "+key);
  for (const line of [source.question,source.change]) {
    assert.ok(!questions.has(line),path+" repeats a prompt");
    questions.add(line);
  }
  const href="/teach/"+path;
  assert.equal(diagrams(question)[0],href,question);
  assert.ok(aliases.split(",").some(q=>diagrams(q.trim()).includes(href)),path+" needs a specific search term");
  assert.ok(!diagrams(question,[]).length,"subject filter on "+path);
}
assert.deepEqual([...lessons].sort(),[...new Set(ORDER)].sort());
for(const [q,path] of [
  ["wing stringers","gl1/build/2"],["wing ribs","gl1/build/2"],["wing spars","gl1/build/2"],
  ["wing washout","gl3/plan/2"],["root stall","gl3/plan/2"],["aspect ratio","gl3/plan"],
  ["main wheel brake","gl1/subs/1/wheel"],["brake rotor","gl1/subs/1/wheel"],
  ["wet hose at the brake","fl1/pre"],["wrinkles and working rivets","gl1/build/3"],
  ["why are loose rivets a concern","gl1/build/3"],
  ["tire inspection","gl1/walk/2"],["brake leak","fl1/pre"],
  ["what if the pitot freezes","gl13/block/1/pitot"],["why does carb ice form in warm weather","gl2/induct"],
  ["where does lift come from","gl3/newton"],["can I refuse LAHSO","ap3/lahso"],
  ["runway 27 left opposite end","ap1/par"],["clicks for runway lights","ap5/bcn"],
  ["what if nobody answers on CTAF","ap7/ctaf"],["make a PIREP","gl8/pirep"],
  ["how long is a solo endorsement good for","rg1/solo"],["how long after drinking","gl17/alc"],
  ["IMSAFE checklist","ad1/fit"],["runway lights out","gl18/how"]
]){
  assert.ok(diagrams(q).includes("/teach/"+path),q+" → "+diagrams(q));
}
assert.ok(!searchCourse("ice",ORDER).some(x=>x.k==="Lesson"&&!/\bice\b/i.test(x.t)));
for(const [q,id] of [["how often do I need a flight review","gl11/current"],["solo endorsement duration","rg1/solo"],
  ["why are loose rivets a concern","gl1/build"],["brake leak","fl1/pre"]])
  assert.ok(searchCourse(q,ORDER).some(x=>x.href==="/lesson/"+id),q+" has a reading");
assert.ok(!diagrams("brake leak",["wx1"]).length);
assert.ok(!diagrams("why do these things happen").length);
console.log(questions.size/2,"question and follow-up pairs across",lessons.size,"lessons passed");
