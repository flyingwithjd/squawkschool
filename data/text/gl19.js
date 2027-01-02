// Original practice decisions. No test score is required to continue.
export default {
  sections: [
    { id: "what",
      label: "Course review · PHAK 2, 16 · 14 CFR 91.151",
      title: "Course review: choosing a diversion",
      body: `<p>Halfway through a daytime flight, the destination’s only runway closes. Your passenger looks at the clock. “I’ve got a meeting. Can’t we just land at the closest airport?”</p>
<p>Keep flying a safe path. The road crosses the river just below you, giving you a fix. Note the time and usable fuel. Airport A is closest, northwest across a ridge. Airport B lies northeast by a lake on your side of the ridge. You could also follow the road west toward home. Before turning, you need terrain and obstacle heights, cloud bases, runway status and the fuel each option takes. This is the <a href="/lesson/gl14/lost">diversion procedure</a> applied under pressure.</p>`,
      viz: {type: "worked", opts: {example: "gl19/what"}},
      body2: `<p><strong>Give your passenger a short update.</strong> “Our runway is closed. I need to check whether we can clear that ridge and still stay out of the clouds. I’m also checking the airport by the lake and our route home. I’ll give you a time once we have a safe plan.” <a href="/lesson/gl16/pave">Review external pressure →</a></p>`,
      kdr: {k: "A checkpoint directly below gives you a fix for estimating diversion heading, time and fuel.", d: "A ridge blocks your shortest diversion. Another route leads to a lakeside airport on your side of the ridge. What two things could rule it out?", r: "A passenger’s deadline can make the closest airport tempting even when you can’t verify ridge clearance.", codes: ["PA.VI.C.K1", "PA.VI.C.R3", "PA.I.D.R4"]} },
    { id: "how",
      label: "Course review · PHAK 11, 16",
      title: "Course review: wind and fuel limits",
      body: `<p>Your destination closes as you cross the river. You can’t verify clearance over the ridge to Airport A. You’ve checked the routes, weather and runway conditions at Airport B and home. Both work if the wind and fuel meet your personal limits.</p>
<p>Pick the quicker suitable airport. Your limit is <strong>12 kt of crosswind including gusts</strong>. You have <strong>76 minutes</strong> of usable fuel at the assumed burn and want <strong>45 left</strong> on landing. Use a constant fuel burn and magnetic directions. Both times include landing.</p>
<ul><li><strong>Airport B, 16 minutes.</strong> Runway 18 points 180°. Compare a steady wind from 240° at 10 kt with the same wind gusting to 16 kt. Then shift the wind to 210°, still 10 kt gusting to 16.</li>
<li><strong>Home, 24 minutes.</strong> Runway 27 points 270°. Wind stays at 270° at 8 kt.</li></ul>
`,
      viz: {type: "runway-choice"},
      body2: `<p>Treat each report at B as a fresh decision from the river crossing. Leaving now, you’d land with 60 minutes of fuel at B or 52 at home.</p>
<details class="worked"><summary>How do I check the wind?</summary><p>Use a [[crosswind component|Crosswind]] chart or multiply the peak wind speed by the sine of the angle between the runway heading and the wind source. A wind 30° off the nose puts half its speed across the runway. At 60° it’s nearly 87%. A report of 10 kt gusting to 16 means the peak is 16 kt. Use that value to check your limit.</p><a href="/lesson/wx1/comp">Revisit wind components →</a></details>
<p><strong>Add a ten-minute delay</strong> to both trips and work out which still leaves 45 minutes.</p>
<details class="worked"><summary>Check the extra ten minutes</summary><p>Airport B would take 26 minutes, leaving 50. Home would take 34, leaving 42. If the wind also rules out B, look for another suitable option and ask for help early.</p></details>
<h3>Test yourself across the course</h3>
<p>Take the <a href="/check/s4/written">mixed course review</a>, 60 questions drawn from all three stages, or the <a href="/ktest">FAA-style practice test</a>. Revisit the pages behind anything you miss. Your instructor decides when you’re ready for the knowledge test.</p>`,
      kdr: {k: "With a gust 30° off the runway heading, half its speed blows across the runway.", d: "Home is 24 minutes away. With 76 minutes of fuel, how much delay would still leave 45 minutes at landing?", r: "Using the steady wind alone can hide a gust that puts the crosswind above your personal limit.", codes: ["PA.I.H.K4", "PA.I.H.R4"]} },
  ],
};

export const reasoning = {
  "what": {
    "question": "Your destination has closed. A road crosses the river directly below you. How can that checkpoint help you compare diversion airports?",
    "why": "It gives you a known starting point for measuring the heading, distance, time and fuel to each airport. Distance alone doesn’t settle the choice, because the shortest leg crosses a ridge.",
    "change": "Your engine is losing power. Do you wait until you can plot a precise heading?",
    "answer": "Keep flying, follow the airplane’s emergency procedure and act promptly toward a reachable landing area. Precision plotting can wait. A slowly developing diversion and an immediate emergency leave different amounts of time.",
    "find": "diversion,alternate airport,route blocked,destination closed,passenger pressure,checkpoint,terrain",
    "source": "PHAK 2, 16",
  },
  "how": {
    "question": "Your limit is 12 kt across Runway 18, heading 180°. Gusts peak at 16 kt. How does the crosswind change as the wind shifts from 240° to 210°? Use magnetic directions.",
    "why": "It drops from about 13.9 kt to 8 kt. At 60° off the runway, about 87% of the 16 kt gust blows across. At 30°, only half does. Airport B goes from over your limit to inside it.",
    "change": "You have 66 minutes of fuel at a steady burn. Airport B takes 16 minutes and home takes 24, including landing. Which would leave at least 45 minutes of fuel?",
    "answer": "Home takes 24 minutes, leaving 42. B takes 16, leaving 50. If B’s crosswind also exceeds your limit, look for another suitable option and seek help early. A fuel target never makes an unsafe landing safe.",
    "find": "divert into the wind or longer runway,crosswind component,gusts,wind angle,personal minimums,runway choice,diversion,recalculate fuel",
    "source": "PHAK 11, 16",
  },
};
