import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import index from "../data/pageindex.js";
import {
  circuitStops, decisionCount, flightModes, flightVariants, heading, newLabFlight, resumeCircuit,
  situations, validCircuit
} from "../js/core/circuit.js";
import {planFlight} from "../js/core/flight-plan.js";
import {situations as calls} from "../radio/data/situations.js";

const save = state => JSON.parse(JSON.stringify(state));
const modes = situations.map(([mode]) => mode);
const lessons = new Set(Object.entries(index.lessons).flatMap(([unit, items]) =>
  items.map(([slug]) => unit+"/"+slug)));
const radios = new Set(calls.filter(c => c.airportId === "KSQF").map(c => c.id));
const visualizations = new Set();
const trafficPositions = new Set(["base","final","short","runway","exit","opposite","hold"]);
const outcomes = new Set();
const winds = new Set();

assert.equal(modes.length, 7);
assert.equal(decisionCount, 12);
assert.deepEqual(flightModes.map(([id]) => id), ["shuffle", ...modes, "classic"]);
const fresh = newLabFlight();
assert.equal(fresh.v, 3);
assert.equal(fresh.mode, "shuffle");
assert(validCircuit(fresh));
for (const invalid of [{mode:"classic"}, {mode:"unknown"}, {deck:null}, {deck:2**32},
    {round:-1}, {round:7}, {round:1.5}, {phase:decisionCount}, {answers:[]}]) {
  assert(!validCircuit({...fresh, ...invalid}), JSON.stringify(invalid));
}
const classic = newLabFlight(fresh, "classic", 36);
assert.equal(classic.v, 2);
assert.deepEqual(resumeCircuit(save(classic)), classic);

function check(lab) {
  assert(validCircuit(lab));
  const plan = planFlight(lab);
  assert.equal(plan.runway, lab.runway);
  assert.equal((plan.wind-plan.angle+360)%360, lab.runway*10%360);
  winds.add(plan.angle);
  assert.equal(plan.steps.length, decisionCount);
  circuitStops.forEach((slot, stop) => assert.equal(plan.steps[slot].stop, stop));
  assert.equal(plan.steps[9].conflict, plan.conflict);
  assert.equal(plan.steps[10].context.includes("going around"),plan.conflict!=="clear");
  const answer = i=>plan.steps[i].options[plan.steps[i].correct];
  if (lab.mode==="traffic") {
    const [near,far] = plan.steps[8].traffic;
    assert.notEqual(near.label,far.label);
    assert.equal(plan.steps[9].traffic[0].label,far.label);
    assert(answer(8).includes(far.label));
    assert.equal(answer(10).startsWith("Report clear"),plan.clear);
  }
  if (lab.mode==="performance") {
    const landing = plan.lengthFt-plan.displacedFt;
    assert(plan.displacedFt>0);
    assert(answer(2).endsWith(landing.toLocaleString("en-US")+" ft landing"));
  }
  if (lab.mode==="weather") {
    const side = plan.angle > 0 ? "right" : "left";
    assert.equal(answer(5),"Forward and "+side);
    assert(answer(7).startsWith("Full "+side));
    assert.equal(answer(8).startsWith("Tailwind"),plan.angle>0);
    const exit = plan.steps[10];
    assert(exit.question.includes(heading(plan.wind)), "Missing exit wind direction for seed "+lab.seed);
    assert(exit.question.includes(" "+plan.kt+" kt"), "Missing exit wind speed for seed "+lab.seed);
    assert(exit.question.includes(heading(plan.runway*10+180)), "Missing taxi heading for seed "+lab.seed);
    assert.equal(answer(10),plan.angle>0 ? "Left rear" : "Right rear");
  }
  outcomes.add(plan.conflict);
  for (const step of plan.steps) {
    const label = lab.mode+" / "+step.title+" / seed "+lab.seed;
    for (const text of [step.title, step.question, step.explanation, step.practice, step.lesson, ...step.options]) {
      assert(typeof text === "string" && text.trim(), label);
      assert.doesNotMatch(text, /\b(undefined|NaN|Infinity)\b/, label);
    }
    assert.equal(step.options.length, 3, label);
    assert.equal(new Set(step.options.map(s => s.trim().toLowerCase())).size, 3, label);
    assert(Number.isInteger(step.correct) && step.options[step.correct], label);
    assert(lessons.has(step.lessonId), label+" / "+step.lessonId);
    assert(step.source?.[0] && new URL(step.source[1]).protocol === "https:", label);
    if (step.radio) assert(radios.has("radio-"+step.radio), label+" / "+step.radio);
    for (const t of step.traffic || []) assert(t.label && trafficPositions.has(t.at), label);
    visualizations.add(step.viz.type);
  }
  return plan;
}

// The exit panel has no wind readout. These same-runway starts need opposite answers.
const turnoffs = [0,1000].map(seed => check({...newLabFlight(null,"weather",9),seed}).steps[10]);
assert.notEqual(turnoffs[0].options[turnoffs[0].correct],turnoffs[1].options[turnoffs[1].correct]);
assert.notEqual(turnoffs[0].question,turnoffs[1].question);

function roundTrip(lab) {
  const plan = planFlight(lab);
  const partial = {...lab, phase:8, answers:plan.steps.map((s,i) => i<8 ? (s.correct+i)%3 : null)};
  const complete = {...lab, phase:decisionCount, answers:plan.steps.map(s => s.correct)};
  for (const saved of [partial, complete]) {
    const restored = resumeCircuit(save(saved));
    assert(validCircuit(restored));
    assert.deepEqual(restored, saved);
    assert.deepEqual(planFlight(restored), plan);
  }
}

// Keep the actual titles per slot so a broken mapping can't pass just by
// returning the intended variant IDs while repeating the same questions.
const titles = modes.map((mode, i) => {
  const lab = {...newLabFlight(null, mode, 1), seed:i, deck:i};
  roundTrip(lab);
  const variant = flightVariants(lab);
  return check(lab).steps.map((s,slot) => {
    assert.equal(variant(slot), i);
    return s.title;
  });
});
assert.equal(new Set(titles.flat()).size, 84, "Every assigned situation needs a distinct title");

for (let runway=1; runway<=36; runway++) {
  for (let sample=0; sample<8; sample++) {
    const seed = Math.imul(runway*8 + sample, 0x9e3779b9) >>> 0;
    for (const [i,mode] of modes.entries()) {
      const lab = {...newLabFlight(null,mode,runway), seed, deck:seed};
      assert.deepEqual(check(lab).steps.map(s => s.title), titles[i]);
    }
  }
  let lab = {...newLabFlight(null,"shuffle",runway), deck:Math.imul(runway,0x85ebca6b)>>>0};
  const deck = lab.deck;
  const seen = Array.from({length:decisionCount}, () => new Set());
  for (let round=0; round<modes.length; round++) {
    assert.equal(lab.round, round);
    assert.equal(lab.deck, deck);
    lab.seed = (deck+round) >>> 0;
    const variant = flightVariants(lab);
    const plan = check(lab);
    const themes = new Set();
    plan.steps.forEach((s,slot) => {
      const i = variant(slot);
      assert.equal(s.title, titles[i][slot]);
      themes.add(i);
      seen[slot].add(i);
    });
    assert.equal(themes.size, modes.length);
    if (runway === 1) roundTrip(lab);
    lab = newLabFlight(resumeCircuit(save(lab)), "shuffle", runway);
  }
  seen.forEach((set,slot) => assert.equal(set.size, modes.length, "Slot "+slot));
  assert.equal(lab.round, 0);
}
assert.deepEqual(outcomes, new Set(["clear","occupied","unstable"]));
assert.deepEqual(winds, new Set([-60,-40,-30,-20,20,30,40,60]));
for (const type of visualizations) {
  assert(existsSync(new URL("../js/viz/"+type+".js", import.meta.url)), "Missing practice module "+type);
}
console.log("84 Flight Lab situations, seven-flight shuffle, saved answers and practice links across 36 runway directions");
