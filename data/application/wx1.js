import rev from "../lessons/rev/wx1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fg36-1": ["The wind angle off the nose decreases from 40° to 30° while wind speed stays at 20 kt. Estimate the new headwind and crosswind to the nearest knot.","17 kt headwind and 10 kt crosswind",null,"At 30° the crosswind is half the wind speed. That gives you 10 kt across the runway and about 17 kt along it. Read down for crosswind and across for headwind.","PHAK 11 · FAA-CT-8080-2H Fig 36"],
  "wx1-06": ["Your personal crosswind limit is 8 kt and your solo endorsement sets a 6 kt maximum. A steady wind of 14 kt is 30° off the runway. Which limits would you meet?","Your personal limit alone","Both the personal and solo limits","Half of 14 kt gives 7 kt across the runway. That’s within your 8 kt personal limit and over the written 6 kt maximum. Choose a different runway or wait.","14 CFR 61.89(a)(8) · PHAK 11"],
  "wx1-09": ["The 172S short-field takeoff chart gives 1,600 ft to clear 50 ft in calm air. Add 10% for each 2 kt of tailwind up to 10 kt. What’s the total for 4 kt of tailwind, before a safety margin?","1,920 ft",null,"Each 2 kt adds 160 ft. At 4 kt add 320 to 1,600 for 1,920 ft. Use the tailwind note for this chart and check all other limits and conditions.","172SPHBUS-04 Fig 5-5"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "fg36-1": [{"label":"Headwind (kt)","value":17},{"label":"Crosswind (kt)","value":10}],
  "wx1-09": [{"label":"Distance (ft)","value":1920}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "wx1-04": ["Tower reports wind 180° at 12 kt. For a runway bearing 270° magnetic, what wind components belong in the takeoff plan?","All 12 kt come from the left. The 90° angle leaves zero wind along the runway, so use the full crosswind and take no headwind credit.","AIM 4-3-6 · PHAK 11"],
  "wx1-06": ["Your personal crosswind limit is 12 kt including gusts. What’s your plan with 9 kt gusting to 14 straight across the runway?","Look for a better runway, wait or divert. All 14 kt of the gust blow across the runway, exceeding your limit by 2 kt. A higher demonstrated value wouldn’t change that."],
  "wx1-07": ["A school caps crosswinds at 10 kt for a 172S that demonstrated 15 kt. What does each number tell a renter?","The school sets a 10 kt restriction. A test pilot demonstrated adequate control in a 15 kt crosswind during certification. The 172S handbook treats that result as a reference.","172SPHAUS-04 pp. 1-11, 4-5"],
  "wx1-08": ["Yesterday you handled 11 kt of crosswind with your instructor. Can you depart solo in a 9 kt crosswind with a 7 kt cap in your endorsement?","Wait or find a runway within the restriction. Yesterday’s dual flight didn’t change the written limit. A student flying solo must honor the instructor’s logbook restrictions."],
  "wx1-11": ["Suppose liftoff requires 55 kt true airspeed. If a steady 9 kt headwind dies before departure, what changes about liftoff groundspeed and runway needed?","Liftoff groundspeed rises from 46 to 55 kt in calm air. The headwind supplied part of the airflow, so the airplane now needs a longer roll to reach the same airspeed."],
  "wx1-12": ["A coded U.S. METAR shows 10012KT and tower reports wind 090° at 12 kt. With 10° east variation, how much of a shift do those directions show?","They agree. The coded wind is from 100° true. Subtract 10° east variation to get 090° magnetic, the reference the tower uses."],
  "wx1-16": ["A 172S GFC 700 study card lists 20 kt demonstrated for every landing. How should it distinguish 10° and full flaps in 172SPHBUS-04?","Keep 20 kt for landing with 10° of flaps and write 15 kt for full flaps. Figure 5-4 reports separate demonstrations for each configuration, a difference of 5 kt."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["wx1/comp","xwind","Wind 30° off Runway 14",["wx1-01"],{"draft":{"state":{"course":140,"from":170,"kt":24,"view":"vectors"}}}],
  ["wx1/comp","xwind","Wind 45° off Runway 18",["wx1-02"],{"draft":{"state":{"course":180,"from":225,"kt":14,"view":"vectors"}}}],
  ["wx1/comp","xwind","Wind 60° off Runway 9",["wx1-03"],{"draft":{"state":{"course":90,"from":150,"kt":12,"view":"vectors"}}}],
  ["wx1/comp","xwind","Runway 27 in a south wind",["wx1-04"],{"draft":{"state":{"course":270,"from":180,"kt":12,"view":"vectors"}}}],
  ["wx1/comp","xwind","Wind from 200° on Runway 36",["wx1-05"],{"rwy":360,"wind":200,"kt":10}],
  ["wx1/lim","xwind","Check the 14 kt gust",["wx1-06"],{"draft":{"state":{"course":180,"from":270,"kt":14}}}],
  ["gl5/perf","perf","Takeoff with a 9 kt headwind",["wx1-09"],{"initial":{"pa":1000,"t":0,"wind":9,"open":true}}],
  ["gl5/perf","perf","Takeoff with a 6 kt tailwind",["wx1-10"],{"initial":{"wind":-6,"open":true}}],
  ["wx1/perf","perf","Compare a 9 kt headwind with calm",["wx1-11"],{"initial":{"mode":"to","wind":9}}],
  ["wx1/comp","xwind","Wind on Runway 09",["wx1-14"],{"rwy":90,"initial":{"from":135,"kt":20}}],
  ["wx1/comp","wind-chart","Wind 60° off the nose",["wx1-15"],{"draft":{"windChart":{"a":60,"v":20,"step":"arc"}}}],
  ["gl5/perf","perf","Takeoff with a 10 kt tailwind",["wx1-18"],{"initial":{"wind":-10,"open":true}}],
  ["gl5/perf","perf","An 18 kt headwind component",["wx1-19"],{"initial":{"wind":18,"open":true}}],
  ["gl5/perf","perf","Headwind, calm air and tailwind",["wx1-20"],{"initial":{"runways":[{"rwy":3000,"wind":9},{"rwy":3000,"wind":0},{"rwy":3000,"wind":-4}],"open":true}}],
  ["wx1/comp","wind-chart","Read the chart",["fg36-1"]],
  ["wx1/comp","wind-chart","Wind 50° off the nose",["fg36-2"],{"draft":{"windChart":{"a":50,"v":18,"step":"arc"}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
