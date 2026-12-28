// Hold the first indexing task while a second lookup opens and types.
// No elapsed-time assertions or real downloads are needed.
import assert from "node:assert/strict";
import { ORDER } from "../data/catalog.js";
import { loadSearchText, searchComplete, searchCourse } from "../js/core/course-search.js";

const paused = Promise.withResolvers(), resume = Promise.withResolvers();
globalThis.window = {
  document: {},
  scheduler: {
    postTask(task) {
      paused.resolve();
      return resume.promise.then(task);
    }
  }
};
const matches = q => searchCourse(q, ORDER);
const topic = "Selecting a flight school";
const pages = () => matches(topic).filter(row => row.k === "Page");
const initial = pages();
const loading = loadSearchText();
assert.equal(loadSearchText(), loading);
const yielded = await Promise.race([paused.promise.then(() => true), loading.then(() => false)]);
assert.ok(yielded, "Indexing should yield in a browser");
assert.equal(loadSearchText(), loading);
assert.equal(searchComplete(), false);
assert.deepEqual(pages(), initial, "New topics wait for the matching lesson index");
assert.equal(matches("conventional landing gear")[0]?.term, "conventional landing gear");
assert.ok(!matches("keel effect").some(row => row.k === "Diagram"));

resume.resolve();
assert.ok(await loading);
assert.equal(searchComplete(), true);
assert.equal(loadSearchText(), loading);
assert.equal(pages()[0]?.href, "/lesson/gl11/course");
assert.ok(matches("keel effect").some(row => row.href === "/teach/gl3/stab/2"));
console.log("Overlapping course searches share one load and see complete rankings");
