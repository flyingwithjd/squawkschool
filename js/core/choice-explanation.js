import { loadPart } from "./util.js?v=026efb1c50";
import { MISSIONS } from "../../data/course.js?v=026efb1c50";

// Fetch only the current lesson when practice begins. The regular rationale
// works offline and stays in place if a response arrives after grading.
const lessons = new Set(MISSIONS.flatMap(m => m.units));
const requests = new Map(), notes = new Map();
export function prepareExplanation(it) {
  const lesson = it?.lesson;
  if (!lessons.has(lesson)) return;
  // The expanded figure set keeps its coaching in one shared file.
  if (/^fx\d/.test(it.id || "")) {
    if (!requests.has("figures")) requests.set("figures", loadPart(import.meta.url,"../../data/figure-practice.js")
      .then(mod => { notes.set("figures", Object.assign({}, ...Object.values(mod.notes))); })
      .catch(() => { requests.delete("figures"); }));
    return requests.get("figures");
  }
  if (!requests.has(lesson)) {
    requests.set(lesson, loadPart(import.meta.url,`../../data/feedback/${lesson}.js`)
      .then(mod => { notes.set(lesson, mod.default); })
      .catch(() => { requests.delete(lesson); /* Keep the original explanation and allow a later retry. */ }));
  }
  return requests.get(lesson);
}

// pick is an index into the original choices, never the shuffled A/B/C
// position. Require the exact option to still be present in this edition.
function firstError(it, pick) {
  const n = it.items.length;
  if (!Array.isArray(pick) || pick.length !== n || new Set(pick).size !== n) return -1;
  for (const k of pick) if (!Number.isInteger(k) || k < 0 || k >= n) return -1;
  return pick.findIndex((k, i) => k !== i);
}

// A partial check can survive an edit. Confirm its saved answer text before
// attributing a choice to the student. Older records still keep their score.
export function matchesMistake(it, pick, mistake) {
  if (it.type === "order") {
    const step = firstError(it, pick);
    return step >= 0 && step === mistake?.step && it.items[pick[step]] === mistake.choice;
  }
  return Number.isInteger(pick) && pick !== it.a && pick >= 0 && pick < it.c.length &&
    it.c[pick] === mistake;
}

export function explanationFor(it, pick) {
  const fallback = it.why || "";
  const group = notes.get(/^fx\d/.test(it.id) ? "figures" : it.lesson);
  if (!group || !Object.hasOwn(group, it.id)) return fallback;
  let key;
  if (it.type === "order") {
    const first = firstError(it, pick);
    if (first === -1) return fallback;
    key = it.items[first];
  } else {
    if (!Number.isInteger(pick) || pick < 0 || pick >= it.c.length || pick === it.a) return fallback;
    key = it.c[pick];
  }
  const choices = group[it.id];
  return Object.hasOwn(choices, key) ? choices[key] : fallback;
}
