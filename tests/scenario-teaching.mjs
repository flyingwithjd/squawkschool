// Companion to decision-practice.mjs. Check the numbers a learner reads
// against the picture, the calculation and the graded choice.
import assert from "node:assert/strict";
import { SCEN } from "../data/scenarios.js";
import { sketch } from "../js/viz/case-art.js";

const item = key => {
  const [unit, id] = key.split("/");
  return SCEN[unit].find(s => s.id === id);
};
const best = (key, step = 0) => item(key).steps[step].o.find(o => o[1] === "best")[0];
const numbers = s => (s.replace(/(\d),(?=\d{3}\b)/g, "$1").match(/\b\d+(?:\.\d+)?\b/g) || []).map(Number);
const picture = (key, step = 0) => sketch(...key.split("/"), step).replace(/<[^>]+>/g, " ");

// The Nav III short-field chart and clean climb table refer to different
// configurations. Don't let an older set of speeds survive in the sketch.
const takeoff = item("fl8/short");
const kias = text => [...text.matchAll(/(\d+)\s*KIAS/g)].map(m => Number(m[1]));
assert.deepEqual(kias(takeoff.set), [56, 74]);
assert.deepEqual(kias(picture("fl8/short")), kias(takeoff.set));
assert.deepEqual(kias(takeoff.steps[0].o[0][2]), [56, 60, 74]);
assert.deepEqual(numbers(best("fl8/short", 1)), [10]);

// The dry-grass adjustment is based on the ground roll, even for total distance.
const grass = item("gl5/grass");
for (const text of [grass.set, picture("gl5/grass")])
  for (const ft of [2200, 1195, 2035]) assert.ok(numbers(text).includes(ft), text);
assert.deepEqual(numbers(best("gl5/grass")), [Math.ceil(2035 + 0.15 * 1195)]);

const [miles, , minutes] = numbers(item("gl14/fuel").set);
assert.deepEqual(numbers(best("gl14/fuel")), [60 * miles / minutes]);
const tablet = picture("gl14/gps");
const speed = Number(tablet.match(/(\d+) kt/)[1]);
const elapsed = Number(tablet.match(/(\d+) min/)[1]);
assert.deepEqual(numbers(best("gl14/gps")), [speed * elapsed / 60]);

const [rent, fee] = numbers(item("gl11/share").set);
assert.deepEqual(numbers(best("gl11/share")), [(rent + fee) / 2]);
const [terrain] = numbers(item("fl3/wingdrop").steps[1].q);
assert.deepEqual(numbers(best("fl3/wingdrop", 1)), [terrain + 1500]);
const [wind, gust, angle] = numbers(item("fl8/xw").set);
assert.deepEqual(numbers(best("fl8/xw")), [wind, gust].map(v => Math.round(v * Math.sin(angle * Math.PI / 180))));
const [bank] = numbers(item("fl10/accel").steps[1].q);
const load = 1 / Math.cos(bank * Math.PI / 180);
assert.deepEqual(numbers(best("fl10/accel", 1)), [Math.round(100 * (Math.sqrt(load) - 1))]);

console.log("Scenario figures and arithmetic agree with the graded choices.");
