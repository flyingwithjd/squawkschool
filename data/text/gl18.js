// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl14/calc","Recheck fuel","Time a leg between two checkpoints. Recalculate groundspeed, arrival and fuel remaining. Name the first point where I’d divert."],
    ["gl15/apt","Check the lights","Find lighting and activation details for two airports. Decide what I’d do if the lights at my first choice were unavailable."],
    ["gl14/lost","Plan a diversion","Pick a reachable alternate. Explain how I’d turn toward it safely and estimate the new time and fuel before refining the plan."],
  ],
  sections: [
    { id: "what", label: "Stage 3 review · PHAK 16 · 14 CFR 91.151", title: "You’re running late",
      body: `<p>You’re flying from A to B. Two checkpoints show that the groundspeed in your plan was optimistic. Do the calculation before deciding whether you can afford to continue.</p>
<p>Now consider the knock-on effect. If the delay puts you close to darkness, what else changes? <a href="#/lesson/gl15/apt">Review airport lighting →</a></p>`,
      viz: { type: "worked", opts: { example: "gl18/what" } },
      kdr: {"k": "Your observed speed changes both time and fuel.", "d": "Update the leg from observed progress.", "r": "A late arrival can change your daylight and fuel margins at once.", "codes": ["PA.I.D.K3", "PA.I.D.R6"]} },
    { id: "how", label: "One change · AFH 11 · 14 CFR 91.151", title: "Which airport still works?",
      body: `<p>The later arrival now falls after dark. You’re considering a nearby airport with a longer runway. Start with its directory entry, then check the notice.</p>`,
      viz: { type: "worked", opts: { example: "gl18/how" } },
      body2: `<p>Before you commit, check qualifications, fuel, obstacles and the route to a backup. Update anyone expecting you. <a href="#/lesson/gl15/apt">Review airport lights →</a></p>`,
      kdr: {"k": "Runway length alone cannot establish a suitable night alternate.", "d": "Check the lighting, notices, route, fuel and your qualifications.", "r": "A long dark runway can be difficult to find.", "codes": ["PA.VI.C.K1", "PA.XI.A.K2"]} },
  ],
};
