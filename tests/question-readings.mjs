// A student can paste a question from a check, recall activity or a
// diagram's follow-up to return to the relevant lesson. Test the actual
// destination, independently of the number of glossary definitions listed.
import assert from "node:assert/strict";
import { PROMPTS } from "../data/lesson-prompts.js";
import { loadSearchText, searchCourse } from "../js/core/course-search.js";
globalThis.window ||= { addEventListener() {} };
globalThis.localStorage ||= { getItem(){return null}, setItem(){} };
const { ORDER, QUESTIONS, secKey } = await import("../data/index.js");

const {parseSrc}=await import("../js/core/reading.js");
const sections=source=>parseSrc(source).filter(r=>r.book==="AIM").map(r=>r.id);
assert.deepEqual(sections("AIM 2-3-5, 4-3-21"),["aim2-3","aim4-3"]);
assert.deepEqual(sections("AIM 4-2-3, 5-3-1, 6-4 · AC 90-66C"),["aim4-2","aim5-3","aim6-4"]);
assert.deepEqual(sections("AIM 4-3-2, 4-3-3 · AC 00-6B · AFH 8-3"),["aim4-3"]);
assert.deepEqual(sections("AIM Appendix 4 · PHAK 8"),["aim-app4"]);
assert.match(parseSrc("AIM App. 4")[0].url,/atpubs\/aim_html\/appendix_4\.html$/);
for(const source of ["AIM 2-1-5","AIM Ch 5","AIM 7-7-3"])assert.match(parseSrc(source)[0].url,/publications\/atpubs\/aim_html\//);
assert.match(parseSrc("FAA Guide for Aviation Medical Examiners · Do Not Issue")[0].url,/DNI_DNF_tables\.pdf#page=2$/);
assert.match(parseSrc("FAA AME Guide")[0].url,/OTCMedicationsforPilots\.pdf#page=3$/);
assert.match(parseSrc("FAA Charting Notice EVCG 15-02")[0].url,/ChartingNotice_EVCG_15-02\.pdf$/);
const rules=source=>parseSrc(source).filter(r=>r.book==="CFR").map(r=>r.id);
assert.deepEqual(rules("14 CFR 91.213(d)(3), (4), 91.405(c)"),["cfr91.213","cfr91.405"]);
assert.deepEqual(rules("14 CFR §91.205(b)(9) and (c) · PHAK 8"),["cfr91.205"]);
assert.deepEqual(rules("14 CFR §§91.155(e), 91.157 · 49 CFR 830.5"),["cfr91.155","cfr91.157","cfr49-830.5"]);
assert.deepEqual(rules("14 CFR 91.3(b)–(c), 91.123(c)–(d) · AIM 4-4-10"),["cfr91.3","cfr91.123"]);
assert.deepEqual(rules("14 CFR §91.3(b) through (c), §91.123(c)-(d), 49 CFR 830.5"),["cfr91.3","cfr91.123","cfr49-830.5"]);
const handbook = source=>parseSrc(source).find(r=>r.book==="POH")?.secs;
assert.deepEqual(handbook("172SPHBUS-04 p. 4-21, Fig 2-2"),[2,4]);
assert.deepEqual(handbook("172SIM pp. 4-20, 5-13 · PHAK 11 · Fig 8-3"),[4,5]);
assert.deepEqual(handbook("C172S POH · p. 4-5 · Garmin G1000 p. 6-19"),[4]);
assert.equal(handbook("Garmin G1000 p. 6-19"),undefined);
assert.deepEqual(handbook("172SIMAUS-03 §4, Fig 5-5"),[4,5]);
assert.deepEqual(handbook("172SPHAUS-04 · Fig 5-3"),[5]);
const weather=source=>parseSrc(source).filter(x=>x.book==="AWH").map(x=>x.id);
assert.deepEqual(weather("AWH 10.3.1, 25"),["awh10","awh25"]);
assert.deepEqual(weather("AWH 15.2.8, 24.6 · PHAK Ch 13"),["awh15","awh24"]);
assert.deepEqual(weather("AWH 15.2.5, 22.8.1, App A"),["awh15","awh22","awha"]);
assert.deepEqual(weather("AWH 24.6, 24.7"),["awh24"]);
const appendices=source=>parseSrc(source).filter(x=>x.id==="awha"||x.id.startsWith("phak-app")).map(x=>x.book);
for(const source of ["AWH App A","AWH 22, 24, App A","AWH 16, Appendix A · PHAK 12","PHAK 12 · AWH 12, 16, App A"])
  assert.deepEqual(appendices(source),["AWH"]);
assert.deepEqual(appendices("PHAK Ch 11 · Appendix A"),["PHAK"]);
assert.deepEqual(appendices("AWH 22 · PHAK 14, App C"),["PHAK"]);
assert.deepEqual(appendices("AWH 22 · PHAK 14 · 14 CFR Part 43, Appendix A"),[]);
assert.ok(await loadSearchText());
const totals = {};
const missing = [];
function check(group, page, question) {
  const hits = searchCourse(question, ORDER).filter(row=>row.href)
    .map(row=>row.href.split("/").slice(2,4).join("/"));
  const position = hits.indexOf(page);
  const counts = totals[group] ||= {first:0, count:0};
  counts.count++;
  if (position===0) counts.first++;
  else missing.push({page, question, hits:hits.slice(0,5)});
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
assert.deepEqual(missing,[], "Expected the question's lesson as the first link");
