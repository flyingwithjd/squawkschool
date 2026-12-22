// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl14/calc","Recheck fuel","Time a leg between two checkpoints. Recalculate groundspeed, arrival and fuel remaining. Name the first point where I’d divert."],
    ["gl15/apt","Check the lights","Find lighting and activation details for two airports. Decide what I’d do if the lights at my first choice were unavailable."],
    ["gl14/lost","Plan a diversion","Pick a reachable alternate. Explain how I’d turn toward it safely and estimate the new time and fuel before refining the plan."],
  ],
  sections: [
    { id: "what", label: "Stage 3 review · PHAK 16 · 14 CFR 91.151", title: "You’re running late",
      body: `<p>At checkpoint A, <strong>45 NM remain to Birch (B)</strong>. You’ve timed the last 15 NM at 12 minutes. That’s 15 ÷ 12 × 60 = <strong>75 kt over the ground</strong>. The airplane may be holding its usual airspeed. A stronger headwind alone could account for the difference.</p>
<p><strong>Now consider the light.</strong> You cross A at 19:27 local. In this example in the contiguous U.S., sunset is 19:30 and evening [[civil twilight|Civil twilight]] ends at 20:00. Plan and Observed are two predictions from that same fix, assuming steady speed and fuel flow through the leg.</p>
<ul><li><strong>Plan.</strong> At 90 kt, 45 NM takes 30 minutes and uses 4.5 gallons. You’d reach Birch at 19:57. Even that leaves only three minutes to twilight’s end, before allowing for the pattern or a go-around.</li>
<li><strong>Observed.</strong> At 75 kt, 45 ÷ 75 × 60 = 36 minutes. At 9 gallons per hour that takes 5.4 gallons. You’d reach Birch at 20:03. In a VFR airplane, 45 minutes at that cruise rate is another 6.75 gallons. Check actual usable fuel and account for the arrival and contingencies separately.</li></ul>
<p>Position lights are required from sunset. Evening civil twilight ends at 20:00, when [[night|Night]] begins. The ordinary passenger-currency window starts later, at 20:30. Review <a href="#/lesson/gl15/def">the three clocks</a> and any pilot or aircraft restrictions. Fuel requirements for beginning a flight are a planning floor. Make the diversion decision while you still have choices. <span class="src">PHAK 16 · §§1.1, 61.57, 91.151, 91.209</span></p>`,
      viz: { type: "worked", opts: { example: "gl18/what" } },
      kdr: {"k": "Your observed speed changes both time and fuel.", "d": "Update the leg from observed progress.", "r": "A late arrival can change your daylight and fuel margins at once.", "codes": ["PA.I.D.K3", "PA.I.D.R6"]} },
    { id: "how", label: "One change · AFH 11 · 14 CFR 91.151", title: "Which airport still works?",
      body: `<p>Birch (B) has no runway lights. You need a lighted field and you’ve spotted <strong>Cedar</strong>, a different airport with 5,200 feet of runway. The [[Chart Supplement]] says what’s normally installed. The [[NOTAM]] tells you what has changed.</p>
<p><strong>Read the two together.</strong> The usual medium-intensity [[runway edge lights|Runway edge lights]] are out of service for your arrival. [[Pilot-controlled lighting]] lets pilots operate a working system. It can’t restore failed lights. The blue taxiway lights in the picture do nothing to mark a safe landing surface.</p>`,
      viz: { type: "worked", opts: { example: "gl18/how" } },
      body2: `<p><strong>Before you commit</strong>, verify a different lighted airport, including a return if suitable. Check the route, terrain, obstacles, weather, fuel, qualifications and equipment. Confirm runway availability, hours, lighting frequency and procedure. Ask ATC or Flight Service for assistance early. Update anyone expecting you when workload permits. <span class="src">AIM 2-1 · AIM 5-1-3 · AFH 11</span></p>
<p><a href="#/lesson/gl15/apt">Practice identifying airport lights →</a></p>`,
      kdr: {"k": "Runway length alone cannot establish a suitable night alternate.", "d": "Check the lighting, notices, route, fuel and your qualifications.", "r": "A long dark runway can be difficult to find.", "codes": ["PA.VI.C.K1", "PA.XI.A.K2"]} },
  ],
};

export const reasoning = {
  "what": {
    question: "Can you arrive later and use more fuel even if the engine is burning exactly what you planned per hour?",
    why: "Yes. A headwind can cut your groundspeed without changing fuel flow. Reaching the same place takes more minutes. Each extra minute at 9 gallons per hour uses another 0.15 gallon.",
    change: "You’re 30 NM away and the groundspeed drops from 90 to 60 kt. At the same 9 gallons per hour, what does the delay cost?",
    answer: "Time increases from 20 to 30 minutes. The extra ten minutes use 1.5 gallons. Recheck usable fuel, the landing margin and the time of darkness while you have choices.",
    find: "late arrival, fuel burn, groundspeed, headwind, twilight, arrival delay, ETA",
    source: "PHAK 16 · §91.151",
  },
  "how": {
    initial: 1,
    question: "Why could the airport with the longer runway be the worse choice after dark?",
    why: "You need to identify and use the landing surface. An outage can remove the visual cues you counted on, and the lighted taxiway may be easier to see than the runway.",
    change: "Another pilot says the lights worked yesterday. An active notice lists them out during your arrival. Which changes your plan?",
    answer: "Use the current notice. Check for updates from an appropriate source and verify another suitable lighted field. An earlier observation doesn’t establish present availability.",
    find: "MIRL U/S,pilot controlled lighting,airport lighting outage,taxiway edge,runway edge lights,Chart Supplement,runway lights out,runway lighting outage,runway lights inoperative",
    source: "AIM 2-1 · AIM 5-1-3",
  },
};
