export default {
  sections: [
    { id: "elig", label: "Eligibility · 14 CFR 61.83, 61.23", title: "Student pilot eligibility",
      body: `<p>For airplanes, you must be at least 16 and able to read, speak, write and understand English. <span class="src">14 CFR 61.83</span> To act as pilot in command, you need at least a third-class medical certificate, unless you fly under the BasicMed conditions of 61.113(i). Under 40, a third class lasts 60 calendar months; at 40 or older, 24. <span class="src">14 CFR 61.23</span></p>
<p>Your student pilot certificate, your medical certificate and a government-issued photo ID (a driver's license, passport or similar) must be on you or readily accessible in the aircraft. <span class="src">14 CFR 61.3(a), (c)</span></p>`,
      viz: { type: "mnemo", opts: { set: "pilotdocs" } },
      body2: `<p>These are the pilot's papers. The airplane's papers are [[ARROW]]. A student pilot on a solo cross-country also carries the logbook with the instructor's endorsements. <span class="src">14 CFR 61.3, 61.51(i)</span></p>`,
      kdr: { k: "Certification requirements and medical certificates.", d: "Present your certificate and medical.", r: "Flying without valid documents.", codes: ["PA.I.A.K1", "PA.I.A.K3", "PA.I.A.K4"] } },
    { id: "solo", label: "Solo · 14 CFR 61.87", title: "Requirements before solo",
      body: `<p><b>Knowledge.</b> Your instructor gives a test on Parts 61 and 91, the solo airport's airspace and procedures, and your airplane's flight characteristics and limits. Your instructor then reviews every wrong answer with you. <span class="src">61.87(b)</span></p>
<p><b>Training.</b> You receive and log the 15 pre-solo items in 61.87(d): from flight preparation and runups through stalls, emergencies, slips and go-arounds. <span class="src">61.87(c), (d)</span></p>
<p><b>Endorsement.</b> Check the exact make and model, dates and restrictions in your logbook. The required instructor training and endorsement must cover the preceding 90-day period. Before another period of solo flight, your instructor must determine that you remain proficient and update the endorsement. Night solo needs additional training and endorsement. Cross-country solo has separate requirements under §61.93. <span class="src">61.87(n), (o), (p)</span></p>`,
      viz: { type: "worked", opts: { example: "rg1/solo" } },
      kdr: { k: "Solo requirements and endorsements.", d: "Check that your endorsements are current.", r: "Proficiency versus currency.", codes: ["PA.I.A.K1", "PA.I.A.K2", "PA.I.A.R1"] } },
    { id: "lim", label: "Limits · 14 CFR 61.89", title: "Student pilot limitations",
      body: `<p>Could a friend ride along for free? What if the crosswind is higher than your instructor allows? Open a restriction, then use Practice to spot it in a proposed flight. <span class="src">14 CFR 61.89(a)</span></p>`,
      viz: { type: "mnemo", opts: { set: "limits" } },
      body2: `<p>On a solo cross-country, carry your logbook and your student pilot certificate. The FAA, the NTSB and law enforcement may ask to see them. <span class="src">14 CFR 61.51(i)</span></p>`,
      kdr: { k: "Student privileges and limitations.", d: "Plan flights that stay within your limits.", r: "Flying outside your endorsed limits.", codes: ["PA.I.A.K2", "PA.I.A.K4", "PA.I.A.R1"] } },
    { id: "scn", label: "Flight decisions", title: "Before the next solo",
      body: `<p>Check who can come along and what your instructor has authorized.</p>`,
      viz: { type: "scenario", opts: { set: "rg1" } },
      kdr: { k: "Student pilot rule decisions.", d: "Apply 61.87 and 61.89 to your next solo.", r: "Solo outside your limits.", codes: ["PA.II.A.R4", "PA.I.D.R1", "PA.I.D.R3", "PA.I.C.R1"] } },
  ],
};
