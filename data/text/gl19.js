// Original practice decisions. No test score is required to continue.
export default {
  sections: [
    { id: "what", label: "Course review · PHAK 2, 16 · 14 CFR 91.151", title: "The destination just closed",
      body: `<p>Halfway through a daylight trip, you learn the destination runway has closed. The closest airport lies across a ridge, and your passenger has a meeting. Keep flying, locate yourself and compare two ways out.</p>`,
      viz: { type: "worked", opts: { example: "gl19/what" } },
      body2: `<p>How would you explain the change to your passenger? Include the options, remaining fuel and the first risk you want to avoid. <a href="#/lesson/gl16/pave">Identify external pressures →</a></p>`,
      kdr: {"k": "A nearby airport is useful only if the route and landing work.", "d": "Find the first missing fact that could change your choice.", "r": "A passenger’s deadline can push a pilot past a better option.", "codes": ["PA.VI.C.K1", "PA.VI.C.R3", "PA.I.D.R4"]} },
    { id: "how", label: "One change · PHAK 2", title: "How would you know you’re ready?",
      body: `<p>Try the same decision with a different wind, one less hour of daylight or a change in the aircraft’s load. Can you find the right source, do the calculation and notice when your original answer stops working?</p>
<details class="worked"><summary>Compare your reasoning</summary><p>Open your notes for a page to revisit or a question to ask your instructor. If you want a timed rehearsal, the practice test is in Tools. A practice score doesn’t authorize a flight or replace instructor review.</p><a href="#/lesson/gl14/lost">Review alternatives →</a></details>`,
      kdr: {"k": "A new condition can make the old decision inappropriate.", "d": "Change one input and explain the choice again.", "r": "Recognizing the answer from memory can hide a gap in reasoning.", "codes": ["PA.I.H.K4", "PA.I.H.R4"]} },
  ],
};
