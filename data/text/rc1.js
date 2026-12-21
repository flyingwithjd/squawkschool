export default {
  sections: [
    { id: "tech", label: "Technique · AIM 4-2-2, 4-2-3", title: "Radio technique: listen, think, then talk",
      body: `<p>Listen before you transmit, and know what you'll say before you key the mic. A call has four parts, in order: who you're calling, who you are, where you are, what you want. <span class="src">AIM 4-2-2, 4-2-3</span></p>
<p>Brevity matters, but clarity comes first. If you don't understand an instruction, ask for it again. Saying "unable" is always an option.</p>`,
      viz: { type: "worked", opts: { example: "rc1/tech" } },
      body2: `<p><strong>Try a handoff.</strong> Keep flying and listen for the next facility and frequency. Read back the frequency, set and verify it, switch the active radio and check in. If a number is unclear, ask the current controller to “say again” before switching. If contact fails, recheck your selection and return to the last frequency for help. <span class="src">AIM 4-2-3</span></p>
<p><strong>Use the full call sign with each new controller.</strong> For a U.S. civil airplane, say the type or manufacturer followed by the registration without the N. Use a shortened form only after that controller does, and stay with the full version if call signs sound alike. <span class="src">AIM 4-2-4</span></p>
<p><strong>Which agency?</strong> In the United States the Federal Communications Commission regulates radio licensing and spectrum use. Check its current station and operator licensing requirements before international radio operations. Use the AIM and applicable local procedures for how to make a call. <span class="src">AIM 4-2 · PHAK 14</span></p>`,
      kdr: { k: "Radio procedures and phraseology.", d: "Transmit using standard phraseology.", r: "Unclear or non-standard calls.", codes: ["PA.III.A.K2", "PA.III.A.S2", "PA.III.A.R4", "PA.VIII.F.K1"] } },
    { id: "phon", label: "Phonetics · AIM 4-2-7", title: "Phonetic alphabet",
      body: `<p>Letters use the ICAO phonetic alphabet. Some numbers have special pronunciations, like TREE, FIFE and NIN-er. Type a call sign and say it aloud. Compare the full spelling with the version that uses the aircraft model. Use the tiles to practice each sound. <span class="src">AIM 4-2-7</span></p>`,
      viz: { type: "radio", opts: { mode: "phon" } },
      body2: `<p>Altitudes are given in thousands and hundreds: "four thousand five hundred." Frequencies are given digit by digit, with "point": "one two two point eight." ATC headings and tower wind directions normally use three digits and magnetic north. Use 24-hour UTC for time unless you identify a different time zone. <span class="src">AIM 4-2-8 to 4-2-12</span></p>`,
      kdr: { k: "Phonetic alphabet and number procedures.", d: "Say call signs, altitudes and frequencies correctly.", r: "Misunderstood numbers.", codes: ["PA.III.A.K2", "PA.III.A.S2", "PA.III.A.R1"] } },
    { id: "call", label: "CTAF calls · AIM 4-1-9", title: "Build the call, leg by leg",
      body: `<p>At a nontowered airport, self-announce on the [[CTAF]]: about 10 miles out, entering downwind, on base, on final, and when clear of the runway. Start and end with the airport name, and say the runway number. <span class="src">AIM 4-1-9</span></p>
<p>Choose a position at the fictional Squawk Field. Hide the words and try your call aloud. Then compare it with the example.</p>`,
      viz: { type: "radio", opts: { mode: "call" } },
      kdr: { k: "Self-announce procedures.", d: "Make the right call on each leg.", r: "Missed position reports.", codes: ["PA.III.A.K1", "PA.III.A.S1", "PA.III.A.S2"] } },
    { id: "lost", label: "Lost comm · AIM 4-2-13", title: "Lost communications",
      body: `<p>You’re planning a VFR arrival at a Class D airport. Your second call gets no reply. Keep flying and stay clear of the airspace while you check the frequency, volume, squelch, audio panel, headset connections and alternate radio. Follow the aircraft checklist. <span class="src">AIM 4-2-13</span></p>
<p>If two-way communications have failed, squawk 7600. For an in-flight VFR radio failure, understand the traffic flow and watch for light signals. You need basic VFR weather or better, visual contact with the tower and a clearance to land. If those conditions cannot be met, stay clear and choose another safe plan. <span class="src">14 CFR 91.129(d)(2) · AIM 4-2-13, 6-4</span></p>`,
      viz: { type: "lightgun", opts: { where: "air" } },
      body2: `<p><strong>Which side failed?</strong> If only the receiver failed, keep transmitting position and intentions. If only the transmitter failed, monitor the frequency for instructions. Compare the same light on the ground and in flight before answering. <span class="src">AIM 4-2-13 · 14 CFR 91.125</span></p>`,
      kdr: { k: "Lost communication procedures and light signals.", d: "Respond to light signals.", r: "Loss of communication near an airport.", codes: ["PA.III.A.K5", "PA.III.A.K3", "PA.III.A.K6"] } },
    { id: "scn", label: "Flight decisions", title: "When the radio lets you down",
      body: `<p>Work through a lost transmission or a failed radio. Consider what the other person knows.</p>`,
      viz: { type: "scenario", opts: { set: "rc1" } },
      kdr: { k: "Radio decisions: lost communications and unclear instructions.", d: "Squawk 7600, read light signals, and never guess.", r: "Miscommunication.", codes: ["PA.III.A.R1", "PA.III.A.R2", "PA.III.A.R4"] } },
  ],
};
