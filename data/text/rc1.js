export default {
  sections: [
    { id: "tech", label: "Technique · AIM 4-2-2, 4-2-3", title: "Listen, plan and make the call",
      body: `<p><strong>Listen first.</strong> A pause between a clearance and its readback can sound like a gap. Let that exchange finish. Plan your call. Name the facility, give your full identification, include your position on the ground and make a short request. In the air include your position or altitude as appropriate. <span class="src">AIM 4-2-2, 4-2-3</span></p>
<p>Press, pause briefly, speak clearly and release. Include your callsign when acknowledging ATC. Use “say again” for words you missed. If you understand an instruction but can’t safely comply, say “unable” promptly, explain briefly and request an alternative. Resolve any uncertainty with ATC. Get an amended clearance if needed. In an emergency, keep the airplane safe and advise ATC as soon as possible. <span class="src">AIM 4-2 · 14 CFR 91.123</span></p>`,
      viz: [{ type: "worked", opts: { example: "rc1/tech" } }, {type:"handoff"}],
      body2: `<p><strong>Try a handoff.</strong> Keep flying and listen for the next facility and frequency. Acknowledge on the old frequency with your callsign. Reading back the frequency gives the controller a chance to correct a misheard digit. Set and verify standby. Swap promptly unless ATC gives a specific point, time or altitude. Check the active side, listen and check in. If a number is unclear, ask the current controller to “say again” before switching. If contact fails, recheck your selection and return to the last frequency for help. <span class="src">AIM 4-2-3</span></p>
<p><strong>Use your full call sign on first contact with each controller.</strong> For a U.S. civil airplane, say the type or manufacturer followed by the registration without the N. Use a shortened form only after that controller does, and stay with the full version if call signs sound alike. <span class="src">AIM 4-2-4</span></p>
<p><strong>Which agency?</strong> In the United States the Federal Communications Commission ([[FCC]]) regulates radio licensing and spectrum use. Check its current station and operator licensing requirements before international radio operations. Use the AIM and applicable local procedures for how to make a call. <span class="src">AIM 4-2 · PHAK 14</span></p>`,
      kdr: { k: "Radio procedures and phraseology.", d: "Transmit using standard phraseology.", r: "Unclear or non-standard calls.", codes: ["PA.III.A.K2", "PA.III.A.S2", "PA.III.A.R4", "PA.VIII.F.K1"] } },
    { id: "phon", label: "Phonetics · AIM 4-2-7", title: "Phonetic alphabet",
      body: `<p>Letters use the ICAO phonetic alphabet. Some numbers have special pronunciations, like TREE, FIFE and NIN-er. Type a call sign and say it aloud. Compare the full spelling with the version that uses the aircraft model. Use the tiles to practice each sound. <span class="src">AIM 4-2-7</span></p>`,
      viz: { type: "radio", opts: { mode: "phon" } },
      body2: `<p><strong>Listen for the unit.</strong> In U.S. calls below 18,000 feet MSL, say each digit in front of “thousand” and include the hundreds. Try 4,500, “four thousand five hundred.” Then try 11,500, “one one thousand five hundred.” Flight levels start with “flight level” and use separate digits.</p><p><strong>Frequencies.</strong> In FAA usage, 122.8 sounds like “one two two point eight.” The ICAO procedure uses “decimal.”</p><p><strong>Direction and time.</strong> Expect three digits for headings and tower winds. Assume magnetic unless you hear “true.” Use a 24-hour UTC clock unless another zone is named. Check the date, too. Your evening call may already be tomorrow in Zulu time. <span class="src">AIM 4-2-8 to 4-2-12</span></p>`,
      kdr: { k: "Phonetic alphabet and number procedures.", d: "Say call signs, altitudes and frequencies correctly.", r: "Misunderstood numbers.", codes: ["PA.III.A.K2", "PA.III.A.S2", "PA.III.A.R1"] } },
    { id: "call", label: "CTAF calls · AIM 4-1-9", title: "Build the call, leg by leg",
      body: `<p>Monitor the published [[CTAF]]. When self-announcing, give the airport name at both ends of the call. Include your aircraft identification, position and intentions. On arrival call about 10 miles out, entering downwind, on base, on final and clear of the runway. Name the runway you’re using. Leave room for others and keep watching outside. <span class="src">AIM 4-1-9</span></p>
<p>Choose a position at the fictional Squawk Field. Hide the words and try your call aloud. Then compare it with the example. Where would you look for the next arrival?</p><p><strong>Exit.</strong> Get the whole airplane past the runway holding position marking before you report clear. Add the taxiway if known. On departure, announce before taxi and again before taking the runway. <span class="src">AIM 2-3-5 · AIM 4-1-9</span></p>`,
      viz: { type: "radio", opts: { mode: "call" } },
      kdr: { k: "Self-announce procedures.", d: "Make the right call on each leg.", r: "Missed position reports.", codes: ["PA.III.A.K1", "PA.III.A.S1", "PA.III.A.S2"] } },
    { id: "lost", label: "Lost comm · AIM 4-2-13", title: "Lost communications",
      body: `<p>You’re planning a VFR arrival at a Class D airport. Your second call gets no reply. Keep flying and stay clear of the airspace while you check the frequency, volume, squelch, audio panel, headset connections and alternate radio. Follow the aircraft checklist. <span class="src">AIM 4-2-13</span></p>
<p>If two-way communications have failed, squawk 7600. For an in-flight VFR radio failure, understand the traffic flow and watch for light signals. You need basic VFR weather or better, visual contact with the tower and a clearance to land. If those conditions cannot be met, stay clear and choose another safe plan. <span class="src">14 CFR 91.129(d)(2) · AIM 4-2-13, 6-4</span></p>`,
      viz: { type: "lightgun", opts: { where: "air" } },
      body2: `<p><strong>Which side failed?</strong> If you can transmit but can’t hear, determine the flow from outside or above the Class D. Advise Tower of the failure, type, position, altitude and plan. Ask for light signals. If you can hear but can’t transmit, monitor Tower. Stay outside or above until you know the flow. Keep looking for signals.</p><p>When safe in flight, rock the wings by day to acknowledge. At night, blink landing or navigation lights. On the ground by day, move ailerons or rudder. <span class="src">AIM 4-2-13 · 14 CFR 91.125</span></p>`,
      kdr: { k: "Lost communication procedures and light signals.", d: "Respond to light signals.", r: "Loss of communication near an airport.", codes: ["PA.III.A.K5", "PA.III.A.K3", "PA.III.A.K6"] } },
    { id: "scn", label: "Flight decisions", title: "When the radio lets you down",
      body: `<p>Work through a lost transmission or a failed radio. Consider what the other person knows.</p>`,
      viz: { type: "scenario", opts: { set: "rc1" } },
      kdr: { k: "Radio decisions: lost communications and unclear instructions.", d: "Squawk 7600, read light signals, and never guess.", r: "Miscommunication.", codes: ["PA.III.A.R1", "PA.III.A.R2", "PA.III.A.R4"] } },
  ],
};

export const reasoning = {
  "tech": {
    question: "Why listen through the readback if you can already hear a quiet gap?",
    why: "The first pilot may need a moment to respond. If you transmit over the answer, you can hide a wrong runway number or a controller’s correction.",
    change: "You have a routine taxi request. A pilot reads back a different runway from the one Ground assigned. What should you leave room for?",
    answer: "Wait for Ground and the pilot to resolve the discrepancy. If you believe there is immediate danger, speak up with clear, specific information.",
    find: "blocked transmission, step on, stuck mic, frequency discipline, readback, hearback",
    source: "AIM 4-2-1, 4-2-2",
  },
  "tech/2": {
    question: "Why acknowledge a frequency change before swapping channels?",
    why: "Once you switch, the first controller can’t tell whether you heard the assignment. Reading the frequency back gives you both a chance to catch a transposed digit.",
    change: "ATC says to contact Departure passing 2,000 feet. You’re at 1,300 and have dialed the frequency. When do you swap?",
    answer: "Acknowledge now and verify standby. Keep the current channel active until you reach the stated altitude, then switch, listen and check in with Departure.",
    find: "handoff, active standby swap, frequency change, contact departure, COM 1",
    source: "AIM 4-2-3",
  },
  "phon": {
    question: "Why can the same digits sound different in a callsign and an altitude?",
    why: "Digits identify a particular airplane. In an altitude report the words “thousand” and “hundred” carry place value and help distinguish the altitude from a heading or code.",
    change: "You’re N4500 at 4,500 feet. Say the airplane and altitude, using Skyhawk.",
    answer: "“Skyhawk four five zero zero, four thousand five hundred.” One group identifies you. The other tells the controller how high you are.",
    find: "phonetics, ICAO alphabet, aircraft registration, digits, altitude, N-number, pronounce a callsign, say the tail number",
    source: "AIM 4-2-4, 4-2-7, 4-2-9",
  },
  "call": {
    question: "What can a pilot picture from “left downwind Two Seven, full stop”?",
    why: "The runway points west. In this left pattern you’re south of the runway flying east. After turning left to base, you’ll turn left again to final and plan to stay on the ground.",
    change: "You’re near the same point but now flying right downwind for 9. What changed?",
    answer: "You’re still south of the runway, now flying west. Right turns take you toward the other threshold. Report the new direction and runway so pilots look the right way.",
    find: "position report, downwind, runway number, CTAF radio calls, traffic pattern",
    source: "AIM 4-1-9 · AFH 8",
  },
  "lost": {
    question: "Why can the tower need a light signal even if you just made a perfectly clear transmission?",
    why: "If your receiver failed, Tower can hear you but you cannot hear its answer. Ask for light signals, report your intentions and keep visual contact.",
    change: "This time you can hear the tower but it can’t hear you. Is monitoring still useful?",
    answer: "Yes. Listen for landing and traffic information, determine the traffic flow and watch the tower for light signals. You still need a landing clearance.",
    find: "NORDO, lost radio, receiver failure, transmitter failure, light signals, radio silence",
    source: "AIM 4-2-13 · 14 CFR 91.129(d)",
  },
};
