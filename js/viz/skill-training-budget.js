// Flight training budget. Rates are round example numbers the student adjusts.
// 40 h minimum and 10 h solo: 14 CFR 61.109(a). 60–75 h typical: PHAK 1.
import { dim, ink, gold, green, blue, num, many, line, path, box, label, range, trial } from "./plot.js?v=c2f8d58401";
import { edge, shadow } from "./drafting.js?v=c2f8d58401";

const MIN = 40, SOLO = 10;
const $ = v => "$" + num(Math.round(v));
const cost = (h, plane, cfi, solo = SOLO) => ({ air: h * plane, teach: (h - solo) * cfi, total: h * plane + (h - solo) * cfi });

function chart(h, plane, cfi) {
  const c = cost(h, plane, cfi), base = cost(MIN, plane, cfi);
  const scale = 320 / cost(100, plane, cfi).total;
  const bar = (y, name, k) => label(20, y, name, dim, "start", 14) + label(340, y, $(k.total), ink, "end", 15) +
    box(20, y + 8, 320, 20, shadow, edge, 3) + box(20, y + 8, k.air * scale, 20, blue, "none", 3) + box(20 + k.air * scale, y + 8, k.teach * scale, 20, gold, "none", 2);
  const x = v => 20 + (v - 40) * 320 / 60;
  return label(180, 20, "EXAMPLE RATES ONLY", gold, "middle", 14) +
    bar(46, "40 h minimum", base) + bar(96, `Your plan: ${h} h`, c) +
    box(20, 138, 12, 12, blue, "none", 2) + label(38, 149, "Plane " + $(c.air), ink, "start", 14) +
    box(190, 138, 12, 12, gold, "none", 2) + label(208, 149, "CFI " + $(c.teach), ink, "start", 14) +
    label(x(67.5), 180, "Most pilots: 60–75 h", green, "middle", 14) +
    box(x(60), 188, x(75) - x(60), 22, "#2c6b55", green, 2) +
    line(20, 210, 340, 210, dim, 1.5) +
    many(7, i => line(x(40 + i * 10), 210, x(40 + i * 10), 216, dim, 1.5) + (i % 2 ? "" : label(x(40 + i * 10), 233, 40 + i * 10, dim, i === 0 ? "start" : i === 6 ? "end" : "middle", 14))) +
    path(`M${x(h) - 7} 190h14l-7 14z`, ink, 1.5, ink);
}

function sheet(head, rows, tag = "EXAMPLE RATES ONLY") {
  return label(180, 22, tag, gold, "middle", 14) +
    box(14, 36, 332, 196, shadow, edge, 8) + label(30, 66, head, ink, "start", 16) + line(30, 78, 330, 78, edge) +
    rows.map(([k, v], i) => label(30, 108 + i * 32, k, dim, "start", 15) + label(330, 108 + i * 32, v, ink, "end", 16)).join("");
}

const cases = [
  () => {
    const c = cost(65, 160, 60);
    return trial(sheet("Training estimate", [["Airplane", "$160/h"], ["Instructor", "$60/h"], ["Total hours", "65"], ["Solo hours", "10"]]),
      "Example estimate: airplane $160 an hour, instructor $60 an hour, 65 hours total including 10 solo.",
      "Using these example rates, what do the airplane and in-flight instruction cost for 65 hours, 10 of them solo?", $(c.total),
      `Airplane: 65 × $160 = ${$(c.air)}. Instructor: 55 × $60 = ${$(c.teach)}. Together, ${$(c.total)}.`,
      [$(cost(65, 160, 60, 0).total), "That pays the instructor for the solo hours too."],
      [$(cost(55, 160, 60, 0).total), "That leaves out the airplane rental for the 10 solo hours."]);
  },
  () => trial(sheet("Two plans", [["Airplane", "$180/h"], ["Instructor", "$70/h"], ["First plan", "40 h"], ["New plan", "70 h"]]),
    "Example rates: airplane $180 and instructor $70 an hour. Plan grows from 40 to 70 hours.",
    "You budgeted for 40 hours and now expect 70, all of the extra time with an instructor. At these example rates, how much more do you need?", "$7,500",
    "Each extra dual hour costs $180 + $70 = $250. Thirty of them cost $7,500.",
    ["$5,400", "That counts only the airplane. The instructor is aboard for those hours too."],
    ["$17,500", "That’s the cost of all 70 hours at the dual rate. The question asks only for the extra."]),
  () => trial(sheet("School quote", [["Quoted hours", "40"], ["Quoted rate", "$240/h"], ["Quoted total", "$9,600"]]),
    "Example quote for 40 hours at $240 an hour, $9,600 total.",
    "A school quotes its price for exactly 40 hours. What is the best way to use that quote?", "Recompute it for 60–75 hours",
    "Forty hours is the legal minimum. The FAA handbook says most pilots need 60 to 75 hours, so plan around that range.",
    ["Treat it as the full price", "A quote at the minimum leaves out the hours most students go on to need."],
    ["Switch to any school quoting 35", "The lower Part 141 minimum rarely changes how long a private student actually takes."]),
  () => trial(sheet("Comparing schools", [["School A rate", "$200/h"], ["School A plan", "75 h"], ["School B rate", "$220/h"], ["School B plan", "60 h"]]),
    "Example comparison: School A $200 an hour for 75 hours, School B $220 an hour for 60 hours.",
    "If these example estimates hold, which plan costs less overall?", "School B, by $1,800",
    "A: 75 × $200 = $15,000. B: 60 × $220 = $13,200. The hours you fly can outweigh the hourly rate.",
    ["School A, by $1,800", "A has the lower rate, but 15 more hours make it cost more."],
    ["They cost the same", "Multiply each rate by its hours: $15,000 against $13,200."]),
  () => trial(sheet("Midway check", [["Flown so far", "35 h"], ["Expected total", "65 h"], ["Dual rate", "$230/h"]]),
    "Example: 35 hours flown, 65 expected, $230 per dual hour.",
    "Your solo time is done and every remaining hour will be with an instructor. At this example rate, what is left to pay?", "$6,900",
    "65 − 35 = 30 hours, and 30 × $230 = $6,900. Updating the estimate along the way keeps a shortfall from stopping your training.",
    ["$1,150", "That stops at the 40-hour minimum, which you’ve nearly reached."],
    ["$8,050", "That’s the value of the 35 hours already flown."]),
  () => trial(sheet("Pace", [["Hours planned", "72"], ["Hours per week", "3"]], "EXAMPLE PLAN"),
    "Example plan: 72 hours at 3 hours a week.",
    "With no cancellations, how many weeks does this plan take?", "24 weeks",
    "72 ÷ 3 = 24 weeks. Weather and maintenance will cancel some lessons, so leave slack in the calendar.",
    ["18 weeks", "That would take 4 hours a week."],
    ["36 weeks", "That would be 2 hours a week."]),
];

export default {
  name: "Training budget",
  source: "PHAK 1 · 14 CFR 61.109 · Example rates only. Assumes 10 solo hours and leaves out ground instruction, exams and gear.",
  height: 244,
  controls: [
    range("h", "Total flight hours", 40, 100, 5, 40, v => v + " h"),
    range("plane", "Example airplane rate", 100, 300, 10, 180, v => $(v) + "/h"),
    range("cfi", "Example instructor rate", 40, 120, 5, 70, v => $(v) + "/h"),
  ],
  scene({ h, plane, cfi }) {
    const c = cost(h, plane, cfi), extra = c.total - cost(MIN, plane, cfi).total;
    const each = `Each dual hour costs ${$(plane + cfi)}.`;
    return {
      art: chart(h, plane, cfi),
      desc: `Example budget for ${h} hours: airplane ${$(c.air)}, instructor ${$(c.teach)}, total ${$(c.total)}.`,
      title: `${$(c.total)} for ${h} hours`,
      why: h === MIN ? `This is the legal minimum. ${each} Most pilots need 60 to 75 hours, which would cost ${$(cost(60, plane, cfi).total)} to ${$(cost(75, plane, cfi).total)} here.`
        : `${$(extra)} more than the 40-hour minimum. ${each} ${h < 60 ? "That’s still below the 60 to 75 hours most pilots need." : h <= 75 ? "This is inside the range most pilots need." : "That leaves a cushion above the typical range."}`,
    };
  },
  check: n => cases[n % cases.length](),
};
