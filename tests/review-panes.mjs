// A recap opens the current teaching page. Match the optional illustration
// to Work it out without replacing that reading with a borrowed diagram.
import assert from "node:assert/strict";
import { buildReviewPanes } from "../tools/build-pageindex.mjs";
import { coursePaths } from "../tools/course-paths.mjs";
import { ORDER, QUESTIONS, secKey } from "../data/catalog.js";
import { CASES } from "../data/worked.js";
import links from "../data/review-panes.js";
import { loadLesson, loadPractice } from "../js/views/lesson-content.js";

assert.deepEqual(links, await buildReviewPanes(), "Rebuild with node tools/build-pageindex.mjs");
const paths = await coursePaths(), pages = new Map(), diagrams = new Map();
for (const unit of ORDER) {
  const { sections } = await loadLesson(unit);
  for (const section of sections) pages.set(unit + "/" + section.id, [].concat(section.viz || []));
  for (const row of (await loadPractice(unit)).diagrams) {
    for (const id of row[3]) {
      assert.equal(QUESTIONS[id]?.lesson, unit, id);
      assert.ok(!diagrams.has(id), id + " has multiple review illustrations");
      diagrams.set(id, row);
    }
  }
}

const href = id => "/lesson/" + secKey(QUESTIONS[id]) + (links[id] || "");
for (const id of Object.keys(links)) assert.ok(QUESTIONS[id], id);
for (const item of Object.values(QUESTIONS)) {
  const { id } = item, page = secKey(item), row = diagrams.get(id);
  assert.ok(paths.has(href(id)), id + " missing route " + href(id));
  if (!row || row[0] !== page) {
    assert.ok(!Object.hasOwn(links, id), id + " must keep its own reading");
    continue;
  }
  const [, type, , , opts = {}] = row, specs = pages.get(page);
  const pane = specs.findIndex(spec => spec.type === type) + 1;
  assert.ok(pane, id + " missing illustration " + type);
  if (type === "worked") {
    const preview = { ...specs[pane - 1].opts, ...opts };
    assert.equal(preview.example, page, id);
    const start = preview.initial ?? 0;
    assert.ok(CASES[page].states[start], id);
    assert.equal(links[id], "/example/" + (start + 1), id);
    continue;
  }
  const view = "/view/" + pane;
  const available = path => paths.has("/lesson/" + page + path);
  const focus = view + "/" + opts.focus;
  if (opts.focus && opts.letter && available(focus + "-" + opts.letter)) {
    assert.equal(links[id], focus + "-" + opts.letter, id);
  } else if (opts.focus && available(focus)) {
    assert.equal(links[id], focus, id);
  } else {
    assert.equal(links[id], specs.length > 1 ? view : undefined, id);
  }
}

// Exercise moves, mixed owners, remembered tabs, numbered cases and lists.
for (const [id, expected] of Object.entries({
  "gl18-04": "gl14/wind/view/2",
  "rc1-09": "rc1/tech/view/2",
  "gl2x-14": "gl2/heat/view/2",
  "gl2x-15": "gl2/heat/view/1",
  "gl19-13": "gl14/gps/view/3",
  "gl10c-10": "gl10/other/view/4",
  "gl7c-12": "gl7/cloud/view/3",
  "gl7t-06": "gl7/cloud/example/3",
  "gl14-38": "gl14/lost/example/1",
  "gl14c-22": "gl14/lost/example/2",
  "mn1-12": "mn1/reg/view/1/atomato-o",
  "mn1-24": "mn1/reg/view/1/pilotdocs",
  "gl1x-67": "gl1/runup/view/2",
  "gl6-05": "gl3/load",
  "ap2-01": "ap2/types",
  "fw1-12": "fl4/exec"
})) assert.equal(href(id), "/lesson/" + expected, id);
console.log(Object.keys(links).length, "targeted reviews checked across", Object.keys(QUESTIONS).length, "questions.");
