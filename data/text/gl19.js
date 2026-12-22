// Original practice decisions. No test score is required to continue.
export default {
  sections: [
    { id: "what", label: "Course review · PHAK 2, 16 · 14 CFR 91.151", title: "The destination just closed",
      body: `<p>Halfway through a daytime flight, the destination’s only runway closes. Your passenger looks at the clock. “I’ve got a meeting. Can’t we just land at the closest airport?”</p>
<p>Fly the airplane first. You’ve confirmed your position where the road crosses the river. Compare the routes from there. What would you need to know before turning?</p>`,
      viz: { type: "worked", opts: { example: "gl19/what" } },
      body2: `<p>How would you explain the change to your passenger? Separate what you know from what you still need to check, including remaining fuel. <a href="#/lesson/gl16/pave">Identify external pressures →</a></p>`,
      kdr: {"k": "A nearby airport is useful only if the route and landing work.", "d": "Find the first missing fact that could change your choice.", "r": "A passenger’s deadline can push a pilot past a better option.", "codes": ["PA.VI.C.K1", "PA.VI.C.R3", "PA.I.D.R4"]} },
    { id: "how", label: "Course review · PHAK 11, 16", title: "Which runway still works?",
      body: `<p>You set A aside because you can’t verify ridge clearance. You’ve checked the routes, weather and runway conditions at B and home. Both work if the wind and fuel meet your personal limits.</p>
<p>Pick the quicker suitable airport. Your limit is <strong>12 kt of crosswind including gusts</strong>. You have <strong>76 minutes</strong> of usable fuel at the assumed burn and want <strong>45 left</strong> on landing. Times include the arrival. All directions here are magnetic.</p>`,
      viz: { type: "runway-choice" },
      body2: `<p>Try all three reports at B. Tell your passenger what changed, what stayed the same and how much time you’d have in the tanks. Treat these as separate versions of the same decision.</p>
<details class="worked"><summary>How do I check the wind?</summary><p>Use a [[crosswind component|Crosswind]] chart or multiply the peak wind speed by the sine of the angle between the runway heading and the wind source. A wind 30° off the nose puts half its speed across the runway. At 60° it’s nearly 87%.</p><a href="#/lesson/wx1/comp">Revisit wind components →</a></details>
<p>Could you spot what would change your choice on a different flight? Mark a page to revisit or save a question for your instructor. The practice test in Tools is a rehearsal. A score can’t authorize a flight or replace your instructor’s review.</p>`,
      kdr: {"k": "A new condition can make the old decision inappropriate.", "d": "Change one input and explain the choice again.", "r": "Recognizing the answer from memory can hide a gap in reasoning.", "codes": ["PA.I.H.K4", "PA.I.H.R4"]} },
  ],
};

export const reasoning = {
  "what": {
    question: "Why start with the river crossing instead of the nearest airport?",
    why: "Knowing where you are gives you a reliable starting point for a heading, time and fuel estimate. The shortest leg might still put terrain between you and a usable runway.",
    change: "Your engine is losing power. Do you wait until you can plot a precise heading?",
    answer: "Keep flying, follow the airplane’s emergency procedure and act promptly toward a reachable landing area. Precision plotting can wait. A slowly developing diversion and an immediate emergency leave different amounts of time.",
    find: "diversion,alternate airport,route blocked,destination closed,passenger pressure,checkpoint,terrain",
    source: "PHAK 2, 16",
  },
  "how": {
    question: "Why does the same 16 kt gust rule B out in one report and leave B available in another?",
    why: "The angle changes. At 60° off Runway 18 the gust puts about 13.9 kt across it. At 30° the sideways component falls to 8 kt. The exercise limit is 12 kt.",
    change: "Now suppose you have only 66 minutes of fuel at the same burn. Can you still plan on getting home with 45 minutes left?",
    answer: "Home takes 24 minutes, leaving 42. B takes 16, leaving 50. If B’s crosswind also exceeds your limit, look for another suitable option and seek help early. A fuel target never makes an unsafe landing safe.",
    find: "crosswind component,gusts,wind angle,personal minimums,runway choice,diversion,recalculate fuel",
    source: "PHAK 11, 16",
  },
};
