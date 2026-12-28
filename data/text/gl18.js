// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl14/calc","Recheck fuel","Time a leg between two checkpoints. Recalculate groundspeed, arrival and fuel remaining. Name the first point where I’d divert."],
    ["gl15/apt","Check the lights","Find lighting and activation details for two airports. Decide what I’d do if the lights at my first choice were unavailable."],
    ["gl14/lost","Plan a diversion","Pick a reachable alternate. Explain how I’d turn toward it safely and estimate the new time and fuel before refining the plan."],
  ],
  sections: [
    { id: "what", label: "Stage 3 review · PHAK 16 · 14 CFR 91.151", title: "You’re running late",
      body: `<p>At checkpoint A, <strong>45 NM remain to Birch (B)</strong>. The last 15 NM took 12 minutes. That’s 15 ÷ 12 × 60 = <strong>75 kt over the ground</strong>, 15 kt slower than planned. The airplane may be holding its usual airspeed. A stronger headwind alone could account for the difference.</p>
<p><strong>Now consider the light.</strong> You cross A at 19:27 local. In this example in the contiguous U.S., sunset is 19:30 and evening [[civil twilight|Civil twilight]] ends at 20:00. Compare the two estimates from that same fix. Each assumes a steady groundspeed and a fuel flow of 9 gallons per hour over the rest of the leg.</p>
<ul><li><strong>Plan.</strong> At 90 kt, 45 NM takes 30 minutes and uses 4.5 gallons. You’d be over Birch at 19:57, with just three minutes of civil twilight left. You still need time for the pattern, landing and a possible go-around.</li>
<li><strong>Observed.</strong> At 75 kt, 45 ÷ 75 × 60 = 36 minutes. You’d reach Birch at 20:03 after using 5.4 gallons. The extra six minutes cost 0.9 gallon.</li></ul>
<p><strong>Would you still have your fuel margin?</strong> At 9 gallons per hour, 45 minutes of cruise fuel is 6.75 gallons. Add 5.4 for the leg and you’re already at 12.15 gallons before the arrival or any delays. Compare that with the usable fuel you have at A.</p>
<p>Position lights are required from sunset. Evening civil twilight ends at 20:00, when [[night|Night]] begins. The ordinary passenger-currency window starts later, at 20:30. Review <a href="/lesson/gl15/def">the three clocks</a> and any pilot or aircraft restrictions. For a night VFR airplane departure, §91.151 requires enough fuel to reach the first intended landing point and fly at least another 45 minutes at normal cruise, considering wind and forecast weather. In flight, reassess early while you still have choices. <span class="src">PHAK 16 · §§1.1, 61.57, 91.151, 91.209</span></p>`,
      viz: { type: "worked", opts: { example: "gl18/what" } },
      kdr: {"k": "At a steady fuel flow, lower groundspeed costs both time and fuel over the same distance.", "d": "At 75 kt groundspeed, how much of the 45 NM leg remains after 30 minutes?", "r": "An estimate to the airport can leave out the time you need for the pattern, landing and a possible go-around.", "codes": ["PA.I.D.K3", "PA.I.D.R6"]} },
    { id: "how", label: "One change · AFH 11 · 14 CFR 91.151", title: "Which airport still works?",
      body: `<p>Birch (B) has no runway lights. You need a lighted field and you’ve spotted <strong>Cedar</strong>, a different airport with 5,200 feet of runway. The [[Chart Supplement]] says what’s normally installed. The [[NOTAM]] tells you what has changed.</p>
<p><strong>Read the two together.</strong> The notice says <code>MIRL U/S</code>. The medium-intensity [[runway edge lights|Runway edge lights]] will be out of service when you arrive. [[Pilot-controlled lighting]] lets pilots operate a working system. It can’t restore failed lights. The blue lights mark taxiway edges. Following them down could put you on a taxiway.</p>`,
      viz: [{ type: "worked", opts: { example: "gl18/how" } }, { type: "diversion-budget" }],
      body2: `<p><strong>Before you commit</strong>, verify a different lighted airport, including a return if suitable. Every minute you keep flying away from home costs fuel on the way out and adds distance to the return. Check the route, terrain, obstacles, weather, fuel, qualifications and equipment. Confirm runway availability, hours, lighting frequency and procedure. Ask ATC or Flight Service for assistance early. If you activated a VFR flight plan, update Flight Service with the change and close the plan after landing. Let anyone meeting you know when workload permits. <span class="src">AIM 2-1, 5-1-3, 6-2-6 · AFH 11</span></p>
<p><a href="/lesson/gl15/apt">Practice identifying airport lights →</a></p>`,
      kdr: {"k": "The Chart Supplement lists installed lights. Current NOTAMs can flag outages for your arrival.", "d": "Compare turning back at A with waiting seven minutes. How much later would you land at home?", "r": "Blue lights mark taxiway edges. Following them to touchdown could put you on a taxiway.", "codes": ["PA.VI.C.K1", "PA.XI.A.K2"]} },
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
  "how/2": {
    question: "If you wait seven minutes to turn back, why might you land twelve minutes later?",
    why: "Those seven minutes take you farther from home. At 75 kt you add 8.75 NM to the return. Even with a tailwind bringing you home at 105 kt, covering those miles takes another five minutes.",
    change: "Your plan leaves one hour of fuel at landing, exactly your personal target. Now you expect seven minutes of extra traffic. What changes?",
    answer: "At the same fuel flow you would land with 53 minutes left. Turn back sooner or choose another suitable option while you still have room for a delay.",
    find: "time to turn back,fuel margin returning home,delayed diversion,return leg,lighted alternate",
    source: "PHAK 16 · AFH 11"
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
