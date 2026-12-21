// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl8/taf","Change the return time","Move my arrival across a TAF change group. Mark which conditions might apply at each time and explain when I’d change plans."],
    ["gl10/wx","Check cloud clearance","Take the same weather into a different airspace class. Look up the visibility and cloud clearance I need and compare them with my own limits."],
    ["gl12/how","Keep a way out","Sketch the valley and a lowering cloud base with my instructor. Mark my last comfortable turn-around point and a safer alternative."],
  ],
  sections: [
    { id: "what", label: "Stage 2 review · AWH 24, 27 · 14 CFR 91.155", title: "Will the weather hold?",
      body: `<p>It’s 2200Z on the 12th. Conditions at the Class D airport look good now. Your return is planned for 0100Z on the 13th. Read this excerpt from a TAF valid through 1200Z on the 13th.</p>`,
      viz: { type: "worked", opts: { example: "gl12/what" } },
      body2: `<p>For a basic VFR arrival here, check at least 3 statute miles visibility, a ceiling of at least 1,000 ft if there is a ceiling, and the applicable distances from clouds. <a href="#/lesson/gl10/wx">Check VFR weather minimums →</a></p>`,
      kdr: {"k": "An observation describes a specific time and place.", "d": "Mark the period containing the return time.", "r": "The outbound sky can hide a problem on the way back.", "codes": ["PA.I.C.K2", "PA.I.C.R1"]} },
    { id: "how", label: "One change · PHAK 2, 12", title: "Could you take a lower route?",
      body: `<p>A friend suggests dropping into a valley below the clouds. Compare the same route altitude at two points. All heights on this sketch use mean sea level.</p>`,
      viz: { type: "worked", opts: { example: "gl12/how" } },
      body2: `<p>An airport reports ceiling height <strong>above that airport</strong>. Add its elevation to put that height on an MSL scale. Conditions over hills can differ sharply. <a href="#/lesson/rg3/alt">Review minimum safe altitudes →</a></p>`,
      kdr: {"k": "Terrain and airspace can close off an escape route.", "d": "Trace the limits along the valley before turning into it.", "r": "Lowering your altitude to remain clear of cloud can remove your exit.", "codes": ["PA.I.D.K2", "PA.I.D.R3"]} },
  ],
};
