// How the privileges on one medical certificate step down over time (14 CFR 61.23(d)).
import { ink, dim, muted, fine, gold, blue, green, red, bg, many, line, box, dot, label, choice, range, trial } from "./plot.js?v=026efb1c50";
import { steel, edge, shadow } from "./drafting.js?v=026efb1c50";

const CLASS = ["First", "Second", "Third"];
const ROWS = [
  { name: "Airline captain", c: gold },
  { name: "Commercial", c: blue },
  { name: "Private", c: green },
];
// Months after the exam month for each privilege level. 0 = never covered.
const spans = (cls, older) => [cls === 0 ? (older ? 6 : 12) : 0, cls < 2 ? 12 : 0, older ? 24 : 60];

const X0 = 22, X1 = 338, x = m => X0 + (X1 - X0) * m / 66;

function timeline(cls, older, m) {
  const sp = spans(cls, older);
  let art = label(12, 20, `${CLASS[cls]} class · ${older ? "40 or older" : "under 40"}`, ink, "start", 14);
  ROWS.forEach((row, i) => {
    const y = 52 + i * 52, n = sp[i], live = n && m <= n;
    const status = !n ? "Not covered" : live ? `${n} mo · valid` : `${n} mo · ended`;
    art += `<g paint-order="stroke" stroke="${bg}" stroke-width="5" stroke-linejoin="round">` +
      label(X0, y, row.name, n ? row.c : dim, "start", 14) + label(X1, y, status, !n ? dim : live ? ink : red, "end", 13) + `</g>`;
    art += box(X0, y + 9, X1 - X0, 16, "#111c2b", fine, 3) + many(5, k => line(x(k * 12 + 12), y + 9, x(k * 12 + 12), y + 25, edge, 1));
    if (n) art += box(X0, y + 9, x(n) - X0, 16, row.c + (live ? "d0" : "40"), row.c, 3);
  });
  art += ROWS.map((_, i) => line(x(m), 57 + i * 52, x(m), 81 + i * 52, bg, 6) + line(x(m), 57 + i * 52, x(m), 81 + i * 52, ink, 3)).join("");
  art += line(X0, 196, X1, 196, steel, 1) + line(x(m), 184, x(m), 196, ink, 3) + dot(x(m), 196, 5, ink);
  art += many(6, i => label(x(i * 12), 216, i * 12, dim, "middle", 13));
  art += label(180, 236, "Months after the exam month", dim, "middle", 13);
  return art;
}

const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// Last day of the nth month after the exam month.
function last(mo, yr, n) {
  const d = new Date(Date.UTC(yr, mo + n + 1, 0));
  return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
function card(cls, age, exam, rows) {
  let art = box(20, 22, 320, 196, shadow, edge, 10) + box(20, 22, 320, 34, "#16283c", edge, 10) +
    label(180, 45, `${cls}-class medical`, gold, "middle", 15) +
    label(36, 86, "Exam", dim, "start", 14) + label(324, 86, exam, ink, "end", 14) +
    label(36, 112, "Age at exam", dim, "start", 14) + label(324, 112, age, ink, "end", 14) +
    line(36, 130, 324, 130, edge, 1);
  rows.forEach(([k, v], i) => { art += label(36, 160 + i * 30, k, dim, "start", 14) + label(324, 160 + i * 30, v, blue, "end", 14); });
  return art;
}
function dateCase(cls, age, day, mo, yr, use, n, wrong, why) {
  const exam = `${MON[mo]} ${day}, ${yr}`;
  return trial(card(cls, age, exam, [["Planned use", use], ["Last valid day", "?"]]),
    `${cls}-class medical. Exam ${exam} at age ${age}. Planned use: ${use}.`,
    `A pilot passed a ${cls.toLowerCase()}-class exam on ${exam} at age ${age}. What is the last day it covers ${use.toLowerCase()} privileges?`,
    last(mo, yr, n), why, ...wrong.map(([k, w]) => [last(mo, yr, k), w]));
}
function useCase(cls, age, exam, when, ask, ans, why, w1, w2) {
  return trial(card(cls, age, exam, [["Date of flight", when], ["Highest use", "?"]]),
    `${cls}-class medical. Exam ${exam} at age ${age}. Date of flight ${when}.`, ask, ans, why, w1, w2);
}

const CASES = [
  () => dateCase("Second", 28, 14, 4, 2026, "Commercial", 12,
    [[60, "60 months is how long it covers private privileges."], [24, "24 months is the private period for pilots 40 or older."]],
    "Commercial privileges last through the end of the 12th month after the exam month at any age."),
  () => dateCase("First", 52, 9, 9, 2026, "Airline captain", 6,
    [[12, "12 months applies to captains under 40 at the exam, and to commercial privileges."], [24, "24 months is the private period at this age."]],
    "At 40 or older, airline captain privileges end with the 6th month after the exam month. Count November as month one."),
  () => useCase("First", 34, "June 3, 2025", "December 10, 2027",
    "An airline pilot passed a first-class exam in June 2025 at age 34 and hasn’t renewed. What is the most that certificate covers in December 2027?",
    "Private privileges",
    "December 2027 is the 30th month. Captain and commercial privileges ended after June 2026. Private privileges run 60 months, through June 2030.",
    ["Commercial privileges", "Commercial privileges ended 12 months after the exam month."],
    ["Nothing. It has expired", "Only the higher privileges have ended. The same certificate still covers private flying."]),
  () => dateCase("First", 44, 22, 0, 2026, "Commercial", 12,
    [[6, "Six months limits airline captain privileges at this age. Commercial privileges get 12."], [24, "24 months is the private period at this age."]],
    "On a first-class certificate, commercial privileges last 12 months at any age, even after captain privileges end at 6."),
  () => useCase("Second", 47, "August 18, 2024", "October 2, 2026",
    "A charter pilot passed a second-class exam in August 2024 at age 47. What does that certificate cover for a flight in October 2026?",
    "No privileges. It has expired",
    "At 40 or older, private privileges end with the 24th month, August 2026. October 2026 is too late.",
    ["Private privileges", "That would be true under 40. At 47 the private period ended on August 31, 2026."],
    ["Commercial privileges", "Commercial privileges ended back on August 31, 2025."]),
  () => dateCase("Second", 39, 30, 10, 2026, "Private", 60,
    [[12, "12 months is the limit for commercial privileges on this certificate."], [24, "The pilot was under 40 on exam day, so the longer period applies."]],
    "A second-class certificate covers private flying on the third-class schedule: 60 months when under 40 at the exam."),
];

export default {
  name: "Medical privileges over time",
  source: "14 CFR 61.23(d) · “Airline captain” means pilot-in-command privileges of an airline transport pilot. Ordinary periods; a printed limit can be shorter.",
  height: 246,
  controls: [
    choice("cls", "Certificate class", CLASS),
    choice("older", "Age on exam day", ["Under 40", "40 or older"], 1),
    range("m", "Months after exam month", 0, 66, 3, 9, v => v ? `Month ${v}` : "Exam month"),
  ],
  scene({ cls, older, m }) {
    const sp = spans(cls, older), top = sp.findIndex(n => n && m <= n);
    const desc = `${CLASS[cls]}-class medical, ${older ? "age 40 or older" : "under 40"} at the exam. ` +
      ROWS.map((r, i) => `${r.name}: ${sp[i] ? sp[i] + " months" : "not covered"}.`).join(" ") + ` Now at month ${m}.`;
    const left = n => n === m ? "This is the last month." : `${n - m} months remain.`;
    let title, why;
    if (top === 0) {
      title = "All three levels are covered";
      why = `Captain privileges last ${sp[0]} months because the pilot was ${older ? "40 or older" : "under 40"} at the exam. ${left(sp[0])} Commercial and private privileges are included.`;
    } else if (top === 1) {
      title = "Commercial and private privileges";
      why = (cls === 0 ? "Captain privileges ended after month 6, but commercial privileges continue through month 12. " : "A second-class certificate never covers acting as an airline captain. ") +
        `Commercial use lasts 12 months at any age. ${left(12)}`;
    } else if (top === 2) {
      title = cls === 2 ? "Private privileges" : "Stepped down to private privileges";
      why = (cls === 2 ? "A third-class certificate covers private, recreational and student flying. " : "The higher privileges have ended. The same certificate still covers private flying, with no new exam. ") +
        `It runs through month ${sp[2]}. ${left(sp[2])}`;
    } else {
      title = "Expired for every purpose";
      why = `The last privileges ended with month ${sp[2]}. The pilot needs a new exam, or must qualify for an alternative such as BasicMed.`;
    }
    return { art: timeline(cls, older, m), desc, title, why };
  },
  check: n => CASES[n % CASES.length](),
};
