// Original practice decisions. No test score is required to continue.
export default {
  sections: [
    { id: "what", label: "Course review · PHAK 2, 16 · 14 CFR 91.151", title: "The destination just closed",
      body: `<p>Halfway through a daytime flight, the destination’s only runway closes. Your passenger looks at the clock. “I’ve got a meeting. Can’t we just land at the closest airport?”</p>
<p>Keep flying a safe path. The road crosses the river just below you, giving you a fix. Note the time and usable fuel. Airport A is closest, but a ridge lies between you and the field. What would you need to know before turning?</p>`,
      viz: { type: "worked", opts: { example: "gl19/what" } },
      body2: `<p><strong>Give your passenger a short update.</strong> “Our runway is closed. I need to check whether we can clear that ridge and still stay out of the clouds. I’m also checking the airport by the lake and our route home. I’ll give you a time once we have a safe plan.” <a href="/lesson/gl16/pave">Identify external pressures →</a></p>`,
      kdr: {"k": "A checkpoint directly below gives you a fix for estimating diversion heading, time and fuel.", "d": "Name two things that could rule out Airport B even though the route avoids the ridge.", "r": "A passenger’s deadline can make the closest airport tempting even when you can’t verify ridge clearance.", "codes": ["PA.VI.C.K1", "PA.VI.C.R3", "PA.I.D.R4"]} },
    { id: "how", label: "Course review · PHAK 11, 16", title: "Which runway still works?",
      body: `<p>You set A aside because you can’t verify ridge clearance. You’ve checked the routes, weather and runway conditions at B and home. Both work if the wind and fuel meet your personal limits.</p>
<p>Pick the quicker suitable airport. Your limit is <strong>12 kt of crosswind including gusts</strong>. You have <strong>76 minutes</strong> of usable fuel at the assumed burn and want <strong>45 left</strong> on landing. The times include the arrival. All directions here are magnetic. For this exercise use 180° for Runway 18 and 270° for Runway 27.</p>`,
      viz: { type: "runway-choice" },
      body2: `<p>Try all three reports at B. Treat each as a fresh decision from the river crossing. Explain your choice to your passenger. How many minutes of fuel would you expect to have at touchdown?</p>
<details class="worked"><summary>How do I check the wind?</summary><p>Use a [[crosswind component|Crosswind]] chart or multiply the peak wind speed by the sine of the angle between the runway heading and the wind source. A wind 30° off the nose puts half its speed across the runway. At 60° it’s nearly 87%. A report of 10 kt gusting to 16 means the peak is 16 kt. Use that value to check your limit.</p><a href="/lesson/wx1/comp">Revisit wind components →</a></details>
<p><strong>Try a ten-minute delay.</strong> Recheck both fuel estimates. Would you still have 45 minutes left at touchdown?</p>
<details class="worked"><summary>Check the extra ten minutes</summary><p>Airport B would take 26 minutes, leaving 50. Home would take 34, leaving 42. If the wind also rules out B, look for another suitable option and ask for help early.</p></details>
<p>Mark a page to revisit or save a question for your instructor. The practice test in Tools is a rehearsal. A score can’t authorize a flight or replace your instructor’s review.</p>`,
      kdr: {"k": "With a gust 30° off the runway heading, half its speed blows across the runway.", "d": "Home is 24 minutes away. With 76 minutes of fuel, how much delay would still leave 45 minutes at landing?", "r": "Using the steady wind alone can hide a gust that puts the crosswind above your personal limit.", "codes": ["PA.I.H.K4", "PA.I.H.R4"]} },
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
    question: "How could the same 16 kt gust change your choice of airport?",
    why: "The angle changes. At 60° off Runway 18 the gust puts about 13.9 kt across it. At 30° the sideways component falls to 8 kt. The exercise limit is 12 kt.",
    change: "Now suppose you have only 66 minutes of fuel at the same burn. Can you still plan on getting home with 45 minutes left?",
    answer: "Home takes 24 minutes, leaving 42. B takes 16, leaving 50. If B’s crosswind also exceeds your limit, look for another suitable option and seek help early. A fuel target never makes an unsafe landing safe.",
    find: "crosswind component,gusts,wind angle,personal minimums,runway choice,diversion,recalculate fuel",
    source: "PHAK 11, 16",
  },
};
