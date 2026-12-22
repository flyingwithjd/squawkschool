export default {
  sections: [
    { id: "eq", label: "Equipment · 14 CFR 91.205", title: "Which VFR equipment is required by day and at night?",
      body: `<p>For day VFR in a standard-category trainer, start with §91.205(b). Check the conditions beside each item. A retractable needs a gear position indicator. The fixed-gear 172S doesn’t. The manifold pressure gauge requirement applies to an [[altitude engine]].</p>
<p>Start with [[ATOMATOFLAMES]] for day. Add [[FLAPS for night|Night VFR equipment]]. The position light operating rule can start at sunset, before the night equipment period. Check the special provision for Alaska. <span class="src">14 CFR 1.1, 91.205, 91.209</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["atomato", "flaps"] } },
      body2: `<p><strong>What can the letters miss?</strong> A Part 91 for-hire flight beyond power-off gliding distance from shore needs approved flotation gear readily available to each occupant and at least one pyrotechnic signaling device. <span class="src">14 CFR 91.205(b)(12)</span></p>
<p>For a failed item, check the applicable rules, the aircraft’s certification and equipment lists, operating limitations and airworthiness directives. Follow the authorized [[MEL]] or the applicable inoperative-equipment process with your instructor and maintenance team. <span class="src">14 CFR 91.213 · ACS PA.I.B.K3a</span></p>`,
      kdr: { k: "Equipment requirements for day and night VFR.", d: "Determine whether required equipment works.", r: "Inoperative equipment.", codes: ["PA.I.B.K3", "PA.I.B.K3a", "PA.II.B.R2"] } },
    { id: "pre", label: "Preflight action · 14 CFR 91.103", title: "Preflight action (91.103)",
      body: `<p>Before every flight, review all available information concerning it. Even in the pattern, check runway lengths and the takeoff and landing distances for the airplane and conditions. A partial closure can change the answer overnight.</p>
<p>For IFR or a flight outside the vicinity of an airport, §91.103(a) also specifically calls for weather reports and forecasts, fuel requirements, alternatives and known traffic delays ATC has advised you of. Local pilots still need relevant weather and fuel information. <span class="src">14 CFR 91.103</span></p>`,
      viz: { type: "mnemo", opts: { set: "nwkraft" } },
      body2: `<p>[[NWKRAFT]] adds [[NOTAMs|NOTAM]] to help you remember temporary changes. Take a real runway, check the current Chart Supplement and NOTAMs, then compare the usable length with your airplane’s performance today. Ask what a tailwind, uphill slope or wet surface would change. <span class="src">14 CFR 91.103 · AIM 5-1-3</span></p>`,
      kdr: { k: "Preflight action.", d: "Gather the information for the flight.", r: "Departing without key information.", codes: ["PA.I.C.K1", "PA.II.A.K4", "PA.II.A.R3"] } },
    { id: "fuel", label: "Fuel · 14 CFR 91.151", title: "Fuel requirements and reserves",
      body: `<p><strong>How much fuel should be left after landing?</strong> The rule sets a minimum for starting the flight. For day VFR in an airplane, you must have enough fuel to reach your first point of intended landing and fly at least 30 minutes more at normal cruising speed. At night that [[VFR fuel reserve]] rises to 45 minutes. Allow for wind and forecast weather. <span class="src">14 CFR 91.151</span></p>
<p>At 8 gallons per hour, 30 minutes is 4 gallons. For 45 minutes, multiply 8 by ¾ to get 6 gallons. Add the actual fuel for each phase, include ground use and choose extra margin for uncertainty.</p>`,
      viz: { type: "worked", opts: { example: "rg3/fuel" } },
      kdr: { k: "Fuel requirements.", d: "Plan fuel with reserves.", r: "Fuel exhaustion.", codes: ["PA.I.F.K2a", "PA.II.A.R2"] } },
    { id: "alc", label: "Alcohol · 14 CFR 91.17", title: "Is eight hours enough?",
      body: `<p>No acting as a crewmember within 8 hours of drinking alcohol, while under the influence, at an alcohol concentration of 0.04 or higher, or while using a drug that impairs safe performance. Each condition applies independently. <span class="src">14 CFR 91.17(a)</span></p>
<p>[[IMSAFE]] asks about both 8 and 24 hours. Even one drink can impair flying skills. A hangover, fatigue or an illness can still affect judgment after the legal time has passed. Stay on the ground if there’s doubt. Check both the illness and any medicine with an [[AME]] before flying. <span class="src">PHAK 2 · AIM 8-1-1 · 14 CFR 61.53</span></p>`,
      viz: {type:"worked",opts:{example:"rg3/alc"}},
      body2: `<p><b>Passengers have a separate rule.</b> Except in an emergency, decline to carry someone who appears intoxicated or shows signs of being under the influence of drugs. The drug provision includes an exception for a medical patient under proper care. <span class="src">14 CFR 91.17(b)</span></p>`,
      kdr: { k: "Alcohol and drug regulations.", d: "Assess your own fitness.", r: "Impairment.", codes: ["PA.I.H.K2", "PA.I.H.K3", "PA.I.H.S2"] } },
    { id: "alt", label: "Minimum altitudes · 14 CFR 91.119", title: "Minimum safe altitudes",
      body: `<p>Anywhere you fly an airplane, unless a lower altitude is necessary for takeoff or landing, stay high enough to make an emergency landing after an engine failure without undue hazard to people or property on the surface. Then check the area below. <span class="src">14 CFR 91.119</span></p>
<ul><li><strong>Congested area or open-air assembly of people.</strong> Stay at least 1,000 ft above the highest obstacle within 2,000 ft horizontally.</li>
<li><strong>Elsewhere.</strong> Normally stay at least 500 ft above the surface.</li>
<li><strong>Open water or sparsely populated areas.</strong> Stay at least 500 ft from any person, vessel, vehicle or structure in any direction.</li></ul>`,
      viz: {type:"safe-altitude"},
      body2: `<p><strong>Why does flying beside the boat change the answer?</strong> The distance from the boat is the long side of a right triangle. At 300 ft to the side and 400 ft above the nearest point, the straight line is 500 ft. Directly overhead those same 400 ft leave you 100 ft short. Meeting that one limit still leaves the engine-failure rule and other hazards to consider.</p>
<p>On the chart, look for what might be <em>beside</em> your track. A tall tower offset from the course can set the [[minimum safe altitude]]. Plan extra room for errors, changing terrain and a safe way out. <span class="src">14 CFR 91.13, 91.119</span></p>`,
      kdr: { k: "Minimum safe altitudes.", d: "Plan altitudes that leave a place to land.", r: "Low-altitude maneuvering.", codes: ["PA.IX.B.R1", "PA.IX.B.R5"] } },
    { id: "scn", label: "Flight decisions", title: "Check the clock and the records",
      body: `<p>Decide whether the fuel plan and maintenance records support the trip.</p>`,
      viz: { type: "scenario", opts: { set: "rg3" } },
      kdr: { k: "Equipment and fuel decisions.", d: "Apply 91.151, 91.207 and 91.413.", r: "Low fuel and overdue checks.", codes: ["PA.I.D.R6", "PA.VI.A.R3", "PA.II.B.R2", "PA.II.A.R2"] } },
  ],
};

export const reasoning = {
  "eq": {
    question: "Why can a fixed-gear 172S fly without a gear position indicator while a retractable needs one?",
    why: "There is no position change for the pilot to confirm on fixed gear. On a retractable, a lever position alone cannot show that the gear reached the commanded position. Read the actual conditions in the day VFR rule.",
    change: "The landing light has failed before a personal night trip. Does the phrase “for hire” settle the decision?",
    answer: "It answers one part of §91.205. Check every other applicable requirement and the inoperative-equipment process, then decide whether you can use the runway safely. Waiting for repair may be the right choice.",
    find: "ATOMATOFLAMES FLAPS, day and night equipment, landing light for hire, gear indicator, broken instrument",
    source: "14 CFR 91.205, 91.213",
  },
  "pre": {
    question: "You know the home runway by heart. Why check its length again before pattern work?",
    why: "In this example, the last 750 ft are closed. That leaves 2,250 ft of the original 3,000 ft. Check today’s notice and compare the distances available with what you need for the weight, weather and surface.",
    change: "Only the first part of the runway is closed. Does the old full length still work for your calculation?",
    answer: "Use the lengths available for the operation today. Read the notice, check takeoff and landing performance separately and confirm the plan leaves margin. If the situation is unclear, resolve it before flight.",
    find: "NWKRAFT, NOTAM closure, runway shortened, local flight planning, preflight action",
    source: "14 CFR 91.103 · AIM 5-1-3",
  },
  "fuel": {
    initial: 3,
    question: "Why can a headwind use up the margin while the engine burns exactly the same gallons per hour?",
    why: "The aircraft covers fewer miles over the ground each hour. More time at the same fuel flow uses more gallons before the first landing. Recheck reserve and alternatives as the trip unfolds.",
    change: "The wind adds 15 minutes at 8 gallons per hour. What happens to a two-gallon cushion above the legal minimum?",
    answer: "A quarter hour times 8 gallons per hour consumes 2 gallons. The entire cushion disappears. Replan for a larger margin before you launch.",
    find: "fuel reserve day night, VFR fuel requirements, groundspeed headwind, endurance, extra gallons, fuel left at landing, remaining fuel",
    source: "14 CFR 91.151 · PHAK 16",
  },
  "alc": {
    initial: 1,
    question: "Why does IMSAFE ask about the last 24 hours if the rule sets an eight-hour waiting period?",
    why: "Elapsed time can rule a flight out. It can’t prove that alcohol concentration, impairment, sleep or fitness are acceptable. Judgment and coordination may still be affected.",
    change: "The pilot has taken no alcohol but is drowsy from a cold medicine. What changes?",
    answer: "Stay on the ground. The same rule covers drugs that impair safe performance. The illness itself can also affect fitness. Consult an aviation medical examiner before flying.",
    find: "alcohol eight hours, 24 hours IMSAFE, hangover, medication over the counter, bottle to throttle",
    source: "14 CFR 91.17 · AIM 8-1-1 · PHAK 2",
  },
  "alt": {
    question: "Why can a tower well to one side of your course set the minimum altitude over a city?",
    why: "The congested-area rule looks for the highest obstacle within a horizontal radius of 2,000 ft. Add at least 1,000 ft to its top elevation, keeping both figures on the same altitude reference.",
    change: "You’re over open water. From a boat’s nearest point you are 300 feet up and 300 feet to the side. Is that far enough?",
    answer: "No. The straight-line distance is about 424 feet. You need at least 500 feet from the vessel. Also leave a safe emergency landing option and plan generous margin.",
    find: "minimum safe altitude, over city, sparsely populated, 500 feet horizontally, 1000 feet above, open air assembly, boat",
    source: "14 CFR 91.119",
  },
};
