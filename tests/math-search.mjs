import assert from "node:assert/strict";
import { mathIndex, mathMatches } from "../data/math-index.js";
import { ORDER } from "../data/catalog.js";
import { loadSearchText, searchCourse } from "../js/core/course-search.js";

const queries=new Map([
  ["+2/-2","runway"],["+2 / −2","runway"],["runway math","runway"],["practice runway numbers","runway"],
  ["practice reciprocal runway","runway"],["practice runway ends","runway"],["practice reciprocal runway ends","runway"],
  ["shortcut for crosswind","cross"],["1 in 60 shortcut","track"],["pilot math",""],["mental arithmetic",""]
]);
for (const topic of mathIndex) {
  queries.set("Practice "+topic.title,topic.id);
  assert.deepEqual(mathMatches(topic.title.toUpperCase()),[topic],topic.title);
}
for(const [query,id] of queries){
  const href="/mental-math"+(id?"?topic="+id:"");
  assert.equal(searchCourse(query,ORDER)[0]?.href,href,query);
  assert.ok(!searchCourse(query,["gl1"]).some(r=>r.href?.startsWith("/mental-math")),query);
}
assert.equal(mathMatches("+2 / −2")[0].id,"runway");
assert.equal(mathMatches(" 1-in-60 ")[0].id,"track");
assert.ok(await loadSearchText());
for(const [query,id] of queries){
  assert.equal(searchCourse(query,ORDER)[0]?.href,"/mental-math"+(id?"?topic="+id:""),query);
}
for(const query of ["crosswind","runway numbers","airspace","2 2","practice landing","practice checklists","radio trainer","math class tomorrow"]){
  assert.ok(!searchCourse(query,ORDER).some(r=>r.href?.startsWith("/mental-math")),query);
}
console.log(queries.size,"specific practice queries found with and without the full lesson index");
