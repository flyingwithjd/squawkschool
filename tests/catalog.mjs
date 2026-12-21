// The small dashboard index must give the same progress, page and topic
// lookups as the complete question bank, including questions taught elsewhere.
import assert from "node:assert/strict";
import * as catalog from "../data/catalog.js";
import * as bank from "../data/index.js";
import {LESSON_INFO, SOURCES, FIGURE_ITEMS} from "../data/references.js";

assert.deepEqual(catalog.ORDER, bank.ORDER);
assert.deepEqual(catalog.TOPICS, bank.TOPICS);
assert.deepEqual(Object.keys(catalog.LESSONS), Object.keys(bank.LESSONS));
assert.deepEqual(Object.keys(catalog.QUESTIONS), Object.keys(bank.QUESTIONS));
for (const [id, lesson] of Object.entries(bank.LESSONS)) {
  const row = catalog.LESSONS[id];
  for (const key of ["id", "code", "stage", "title", "short", "includes", "topics"]) {
    assert.deepEqual(row[key], lesson[key], id + "." + key);
  }
  assert.equal(row.prep, !!lesson.prep);
  for (const key of ["kind","textx","intro","refs","module","parent"])
    assert.deepEqual(LESSON_INFO[id][key], lesson[key], id + "." + key);
  assert.deepEqual(catalog.lessonItems(id), bank.lessonItems(id));
  assert.deepEqual(catalog.lessonItems(id, {deep:false}), bank.lessonItems(id, {deep:false}));
}
const figures = {};
for (const {id, t, lesson, sec, src, fig} of Object.values(bank.QUESTIONS)) {
  assert.equal(SOURCES[id], src, id);
  for (const n of fig || []) (figures[n] ??= []).push(id);
  assert.deepEqual(catalog.item(id), {id, t, lesson, sec});
  assert.equal(catalog.secKey(catalog.item(id)), bank.secKey(bank.item(id)));
}
assert.deepEqual(FIGURE_ITEMS, figures);
// Quiz headings and Blind Spots use the topic. A correct reading link can
// still have an unrelated heading when a new section inherits an old tag.
for(const [lesson,sections] of Object.entries({
  gl2:["icing","press","oxygen","airframe","ap","koel","starting","mixture"],
  ap7:["twr"],gl17:["med"]
})){
  for(const section of sections){
    const rows=Object.values(catalog.QUESTIONS).filter(q=>q.lesson===lesson&&q.sec===section);
    assert.ok(rows.length);
    // The tower closing question asks how to find the designated CTAF.
    for(const q of rows)assert.equal(q.t,q.id==="ap7-20"?"ap7.ctaf":lesson+"."+section,q.id);
  }
}
console.log("Catalog matches the course and", Object.keys(bank.QUESTIONS).length, "questions.");
