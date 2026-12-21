// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl8/taf","Change the return time","Move my arrival across a TAF change group. Mark which conditions might apply at each time and explain when I’d change plans."],
    ["gl10/wx","Check cloud clearance","Take the same weather into a different airspace class. Look up the visibility and cloud clearance I need and compare them with my own limits."],
    ["gl12/how","Keep a way out","Sketch the valley and a lowering cloud base with my instructor. Mark my last comfortable turn-around point and a safer alternative."],
  ],
  sections: [
    { id: "what", label: "Stage 2 review · AWH 24, 27 · 14 CFR 91.155", title: "Will the weather hold?",
      body: `<p>It’s 2200Z on the 12th. The Class D tower will be open throughout your flight. Your return is planned for 0100Z on the 13th. Read this TAF excerpt and decide when you’d change plans. The forecast is valid through 1200Z on the 13th.</p>`,
      viz: { type: "worked", opts: { example: "gl12/what" } },
      body2: `<p>For this basic VFR arrival below the clouds, check each limit separately. You need at least 3 SM flight visibility and, when reported, at least 3 SM ground visibility for landing. Any ceiling must be at least 1,000 ft. You still need the required distances from clouds. <a href="#/lesson/gl10/wx">Check VFR weather minimums →</a></p>`,
      kdr: {"k": "An observation describes a specific time and place.", "d": "Mark the period containing the return time.", "r": "The outbound sky can hide a problem on the way back.", "codes": ["PA.I.C.K2", "PA.I.C.R1"]} },
    { id: "how", label: "One change · PHAK 2, 12", title: "Could you take a lower route?",
      body: `<p>Your destination is out. A friend suggests a shortcut to another airport through a valley. Hold a pencil at the route altitude on the sketch. Trace it from low ground to the ridge before deciding whether to enter. All elevations use mean sea level.</p>`,
      viz: { type: "worked", opts: { example: "gl12/how" } },
      body2: `<p>An airport reports ceiling height <strong>above that airport</strong>. Add its elevation to put that height on an MSL scale. For example, a ceiling 1,500 ft above a field at 3,000 ft MSL puts the base there at 4,500 ft MSL. Conditions over hills can differ sharply. Where could you turn around while you still have room? <a href="#/lesson/rg3/alt">Review minimum safe altitudes →</a></p>`,
      kdr: {"k": "Terrain and airspace can close off an escape route.", "d": "Trace the limits along the valley before turning into it.", "r": "Lowering your altitude to remain clear of cloud can remove your exit.", "codes": ["PA.I.D.K2", "PA.I.D.R3"]} },
  ],
};

export const reasoning = {
  "what": {
    question: "Does a three-hour TEMPO group mean three hours of bad weather?",
    why: "It describes fluctuations expected to last less than an hour each and less than half the period in total. It does not tell you which minutes will be affected. If the change would close off the arrival, plan for it before leaving.",
    change: "The destination still looks clear at 2250Z. Your arrival is 2340Z on the 12th. Has the risk passed?",
    answer: "No. The observation precedes the forecast window. An arrival at 2340Z falls inside it. Check the latest observations and forecast, and leave enough time and fuel to use another airport or stay put.",
    find: "taf date change,tempo duration,midnight zulu,vfr arrival,temporary visibility,forecast versus observation",
    source: "AIM 7-1 · AWH 27 · 14 CFR 91.155",
  },
  "how": {
    question: "Why can a perfectly level flight path run out of room under a level cloud base?",
    why: "The altimeter and cloud base can stay constant while the ground rises. The space between ground and cloud has to accommodate obstacles, required clearances and room to maneuver. A turn needs space across the valley as well.",
    change: "A second ridge is at 4,100 ft MSL. With the same 4,500 ft base, could a climb clear it while keeping the required 500 ft below cloud?",
    answer: "No. In this Class E example the highest altitude that preserves that gap is 4,000 ft MSL. That is already below the ridge, even before allowing any terrain clearance. Choose a different route before entering.",
    find: "cloud clearance over a ridge,ceiling agl to msl,terrain clearance,valley escape route,turnaround point",
    source: "14 CFR 91.155 · 14 CFR 91.119 · PHAK 2",
  },
};
