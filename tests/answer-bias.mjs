// Answer-length bias: the correct choice must not be a giveaway by being the longest one.
// Fails if the correct answer is strictly longer than every distractor in more than 40% of multiple-choice questions
// (chance for 4 choices is 25%). Also prints the length-rank spread so the trend stays visible.
const { QUESTIONS } = await import("../data/index.js");
const LIMIT = 0.40;
// Editorial prompts, not automatic failures. An accurate technical name
// can be long, and a regulation may need a qualifier.
const toRead = [], absolute = /\b(?:only|always|never|regardless|every|nothing|automatically|alone)\b/i;
let n = 0, longest = 0; const rank = [0, 0, 0, 0]; const worst = [];
for (const q of Object.values(QUESTIONS)) {
  if (!Array.isArray(q.c) || q.a == null) continue; n++;
  const L = q.c.map((s) => s.length), c = L[q.a], others = L.filter((_, i) => i !== q.a);
  const wrong = q.c.filter((s, i) => i !== q.a);
  if (c >= 30 && c > 2 * Math.max(...others)) toRead.push([q.id, "answer more than twice as long"]);
  if (wrong.length > 1 && !absolute.test(q.c[q.a]) && wrong.every(s => absolute.test(s)))
    toRead.push([q.id, "qualifier in each distractor"]);
  if (c > Math.max(...others)) { longest++; worst.push([c / Math.max(...others), q.id]); }
  rank[Math.min(3, others.filter((x) => x > c).length)]++;
}
const rate = longest / n;
console.log(`MC questions ${n}; correct strictly longest ${longest} (${(100 * rate).toFixed(1)}%), limit ${100 * LIMIT}%`);
console.log(`length rank of correct (1 = longest): ${rank.map((x, i) => `${i + 1}: ${(100 * x / n).toFixed(1)}%`).join("  ")}`);
worst.sort((a, b) => b[0] - a[0]);
console.log("largest length ratios:", worst.slice(0, 8).map(([r, id]) => `${id} ×${r.toFixed(1)}`).join(", "));
console.log("Flagged for wording review:", toRead.length, toRead.slice(0, 20));
if (rate > LIMIT) { console.log("FAIL answer-length bias"); process.exit(1); }
console.log("PASS answer-length bias");

// A learner must not be able to pick the only repeated number in a list
// ("11C, 10C, 10L") and guess the rest. Count signed values, preserve
// leading zeroes only for display and ignore unit and suffix differences.
// This check looks at choices as written, independent of their shuffle.
function firstValue(text) {
  const match = text.match(/(?:^|[^\p{L}\d])([+−-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)/u);
  return match && Number(match[1].replaceAll(",","").replace("−","-"));
}
function givesAwayNumber(choices, answer) {
  const values = choices.map(firstValue);
  if (values.includes(null)) return false;
  const count = new Map();
  for (const value of values) count.set(value, (count.get(value) || 0) + 1);
  return count.size > 1 && count.get(values[answer]) > 1 &&
    [...count.values()].filter(c => c > 1).length === 1;
}
const cues = [];
for (const {id, c, a} of Object.values(QUESTIONS)) {
  if (!Array.isArray(c) || a == null || c.length < 3) continue;
  if (givesAwayNumber(c, a)) cues.push([id, "only repeated leading value"]);
  // Guard against the opposite trick as well. A recurring situation
  // where only distractors share a number teaches students to avoid it.
  const values = c.map(firstValue);
  if (!values.includes(null) && new Set(values).size < values.length &&
      values.filter(v => v === values[a]).length === 1)
    cues.push([id, "repeated leading value only among distractors"]);
  const lead = c.map(choice => choice.match(/^(yes|no)\b/i)?.[1]?.toLowerCase());
  if (lead.every(Boolean) && lead.filter(word => word === lead[a]).length === 1)
    cues.push([id, "lone yes or no"]);
}
if (!givesAwayNumber(["11C","10C","10L"], 1) ||
    givesAwayNumber(["10L","11L","10C","11C"], 2) ||
    givesAwayNumber(["−2 °C","+2 °C","5 °C"], 1))
  throw new Error("Unexpected result detecting answer cues");
if (cues.length) throw new Error("Review these answer cues " + JSON.stringify(cues));
console.log("PASS numeric and yes/no answer cues");
