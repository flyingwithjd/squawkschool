// U.S. AIM 4-2-9. Also used by the stand-alone microphone comparison.
// This module formats a suggestion. It never edits the transcript or scores a call.
const digits = "zero one two three four five six seven eight niner".split(" ");
const teens = "ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const tens = "twenty thirty forty fifty sixty".split(" ");
const spell = n => [...String(n)].map(d => digits[d]).join(" ");

export function altitudeWords(feet) {
  const n = Number(feet);
  if (!n) return "zero";
  if (n >= 18000 && n % 100 === 0) return "flight level " + spell(n / 100);
  const words = [];
  if (n >= 1000) words.push(spell(Math.floor(n / 1000)), "thousand");
  if (n % 1000 >= 100) words.push(digits[Math.floor(n / 100) % 10], "hundred");
  if (n % 100 === 50) words.push("fifty");
  return words.join(" ");
}

const ones = digits.slice(1).concat("nine").join("|");
const group = new RegExp(
  "\\b(" + teens.join("|") + "|(?:" + tens.join("|") + ")(?: (?:" + ones + "))?) thousands?\\b" +
  "(?: (?:and )?(" + ones + ") hundred\\b)?"
);
const unit = word => word === "nine" ? 9 : digits.indexOf(word);
const numberWord = new RegExp("\\b(?:" + [...digits, ...teens, ...tens, "nine", "hundred", "thousand", "\\d+"].join("|") + ")$");

// In a lesson, verifiedFeet is the independently parsed report. In free speech,
// require an explicit thousand group and skip ambiguous or incomplete readings.
export function altitudeCoach(text, verifiedFeet) {
  const call = String(text || "").toLowerCase().replace(/[,!?;.-]/g, " ").trim().replace(/\s+/g, " ");
  const match = call.match(group);
  if (!match) return null;
  if (/\b(?:negative|unable|not|never|cannot|can['’]?t|can t|no)\b/.test(call)) return null;
  if (verifiedFeet == null && /\b(?:correction|squawking|squawk|altimeter|frequency|heading|runway|flight level)\b/.test(call)) return null;
  const before = call.slice(0, match.index).trim();
  const after = call.slice(match.index + match[0].length).trim();
  if (numberWord.test(before) || /\b(?:thousands?|hundred|point|decimal|miles?|degrees|knots|pounds)\b/.test(after)) return null;
  // Never describe a partial altitude, even when a later word looks like an ID.
  if (numberWord.test(after.split(/\b(?:feet|ft)\b/)[0].trim()) && /\b(?:feet|ft)\b/.test(after)) return null;
  if (verifiedFeet == null && (/\bthousands?\b/.test(before) || numberWord.test(after))) return null;
  const [base, extra] = match[1].split(" ");
  const thousands = teens.includes(base) ? teens.indexOf(base) + 10
    : (tens.indexOf(base) + 2) * 10 + (extra ? unit(extra) : 0);
  const feet = thousands * 1000 + (match[2] ? unit(match[2]) * 100 : 0);
  if (verifiedFeet != null && verifiedFeet !== feet) return null;
  const label = feet >= 18000 ? "FL " + feet / 100 : feet.toLocaleString("en-US") + " ft";
  return "For " + label + ", say “" + altitudeWords(feet) + "” (AIM 4-2-9).";
}
