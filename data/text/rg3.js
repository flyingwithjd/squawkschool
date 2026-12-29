export default {
  sections: [
    { id: "eq", label: "Equipment · 14 CFR 91.205", title: "Which VFR equipment is required by day and at night?",
      body: `<p>A landing light fails during preflight. It’s still daylight, but you expect to land after dark. Does it matter whether the flight is for hire?</p>
<p>For day VFR in a trainer with a standard airworthiness certificate, start with §91.205(b). A fixed-gear Cessna 172S needs a magnetic direction indicator. It doesn’t need the gear position indicator required in a retractable. A manifold pressure gauge is required for each [[altitude engine]].</p>
<p>Break [[ATOMATOFLAMES]] into three parts to review the day list. Check which items apply to your airplane.</p>
<ul><li><strong>A</strong> is the airspeed indicator.</li>
<li><strong>[[TOMATO|ATOMATOFLAMES]].</strong> Check the tachometer for each engine, oil pressure for pressure systems, manifold pressure for altitude engines, altimeter, temperature for liquid-cooled engines and oil temperature for air-cooled engines.</li>
<li><strong>[[FLAMES|ATOMATOFLAMES]].</strong> Check fuel quantity for each tank, landing gear position for retractable gear, anticollision lights when required, magnetic direction, the emergency locator transmitter when required, and safety belts and required restraints.</li></ul>
<p>Add [[FLAPS for night|Night VFR equipment]]. Check spare fuses if used, a landing light for hire, anticollision lights, position lights and an adequate electrical power source. Use §91.205 for the exact requirements and exceptions.</p>
<p>Outside Alaska, turn on position lights from sunset to sunrise. The night equipment period runs from the end of evening civil twilight to the start of morning civil twilight. In Alaska check the separate position light rule in §91.209(a). <span class="src">14 CFR 1.1, 91.205, 91.209</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["atomato", "flaps"] } },
      body2: `<p><strong>What can the letters miss?</strong> A Part 91 flight for hire over water beyond power-off gliding distance from shore needs approved flotation gear readily available to each occupant and at least one pyrotechnic signaling device. <span class="src">14 CFR 91.205(b)(12)</span></p>
<details class="worked"><summary>What if a light fails in flight? How many spare fuses do you need?</summary>
<p><strong>Day VFR.</strong> An anticollision light required by §91.205(b)(11) fails en route. If it’s safe to continue, that provision allows you to fly to a location where the light can be repaired or replaced. A failure found before takeoff calls for a separate airworthiness decision.</p>
<p><strong>Night VFR.</strong> If your airplane uses fuses, carry a spare set or three of every required kind. Can you reach them in flight? A full set in a bag you can’t reach won’t help. <span class="src">14 CFR 91.205(b)(11), (c)(6)</span></p></details>
<p><strong>A failed landing light at preflight.</strong> If your only landing light fails during preflight, night VFR for hire is out until it’s fixed. Section 91.205(c)(4) requires an electric landing light for that operation. Even on a personal trip, check the aircraft’s certification requirements, equipment lists, operating limitations, other rules and airworthiness directives. If the light is required, resolve the problem before departure.</p>
<p>If the airplane has an authorized [[MEL]], follow it. Otherwise, work with your instructor and maintenance team to check whether §91.213(d) permits deferral.</p>
<p>Under that provision, an eligible item must be removed and its cockpit control placarded, or deactivated and marked “Inoperative.” Any maintenance must be recorded. An appropriately certificated and rated pilot or mechanic must also determine that the failure poses no hazard. <span class="src">14 CFR 91.213 · ACS PA.I.B.K3a</span></p>`,
      kdr: { k: "Night VFR adds equipment to the day list. Check each requirement against the airplane and the planned operation.", d: "For a personal night flight, name two sources beyond §91.205 that could require a working landing light.", r: "Outside Alaska, use position lights from sunset to sunrise when operating the airplane. Waiting until twilight ends is too late.", codes: ["PA.I.B.K3", "PA.I.B.K3a", "PA.II.B.R2"] } },
    { id: "pre", label: "Preflight action · 14 CFR 91.103", title: "Preflight action (91.103)",
      body: `<p>Before every flight, review all available information concerning it. Even in the pattern, check usable runway lengths and takeoff and landing distances for today’s airplane and conditions. Use the approved flight manual data when required. A partial closure can change the answer overnight.</p>
<p>For IFR or a flight outside the vicinity of an airport, §91.103(a) also specifically calls for weather reports and forecasts, fuel requirements, alternatives and known traffic delays ATC has advised you of. Local pilots still need relevant weather and fuel information. <span class="src">14 CFR 91.103</span></p>`,
      viz: { type: "mnemo", opts: { set: "nwkraft" } },
      body2: `<p>Use [[NWKRAFT]] to remember [[NOTAMs|NOTAM]], weather, known ATC delays, runway lengths, alternatives, fuel requirements, and takeoff and landing distances.</p>
<p>Suppose the Chart Supplement lists 3,000 ft but a notice closes the last 750 ft. With 2,250 ft usable, would you still take off? Compare takeoff and landing distances separately, allow for today’s wind and surface, and decide how much extra runway you want. <span class="src">14 CFR 91.103 · AIM 5-1-3</span></p>`,
      kdr: { k: "Even for pattern work, compare usable runway with today’s takeoff and landing distances separately.", d: "A notice closes the last 750 ft of a 3,000 ft runway. Sketch what’s left and name three conditions that could reduce your margin further.", r: "A closure that takes effect after departure could still shorten the runway for your return.", codes: ["PA.I.C.K1", "PA.II.A.K4", "PA.II.A.R3"] } },
    { id: "fuel", label: "Fuel · 14 CFR 91.151", title: "Fuel requirements and reserves",
      body: `<p><strong>How much usable fuel do you need to start the flight?</strong> For day VFR in an airplane, allow for wind and forecast weather. You must have enough to reach your first intended landing point and then fly at least 30 minutes more at normal cruising speed. At night that [[VFR fuel reserve]] rises to 45 minutes. <span class="src">14 CFR 91.151</span></p>
<p><strong>Count in 15-minute blocks.</strong> Divide the hourly cruise burn by four. At 8 gallons per hour, that’s 2 gallons per block. Two blocks give you the 4-gallon day reserve. Three give you the 6-gallon night reserve.</p>
<p>Suppose the trip from takeoff to your first intended landing needs 16 gallons. Normal cruise burns 8 gallons per hour. The night VFR reserve is ¾ hour × 8 = 6 gallons, so at takeoff the airplane needs at least 16 + 6 = 22 usable gallons. Budget for start and taxi separately. Use the expected burn for each phase and leave extra fuel for changes in wind, delays or a diversion.</p>`,
      viz: { type: "worked", opts: { example: "rg3/fuel" } },
      kdr: { k: "For VFR in an airplane, plan fuel to your first intended landing plus at least 30 minutes at normal cruise by day, 45 at night.", d: "At 8 gallons per hour in cruise, how much fuel would an extra 15 minutes into a headwind use?", r: "Planning right down to the legal minimum leaves no cushion for delays. Budget for start and taxi separately.", codes: ["PA.I.F.K2a", "PA.II.A.R2"] } },
    { id: "alc", label: "Alcohol · 14 CFR 91.17", title: "Is eight hours enough?",
      body: `<p>Your last drink was ten hours ago. You still have a headache and keep losing your place in the briefing. Stay on the ground.</p>
<p>Section 91.17 prohibits acting or attempting to act as a crewmember within 8 hours of drinking alcohol, while under the influence, with a blood or breath alcohol concentration of 0.04 or higher, or while using a drug that impairs safe performance. Any one of those conditions rules out the flight. <span class="src">14 CFR 91.17(a)</span></p>
<p>[[IMSAFE]] reminds you to check illness, medication, stress, alcohol, fatigue and emotion. For alcohol, consider both the 8-hour minimum and what you drank in the past 24 hours. Even one drink can impair flying skills. A hangover, fatigue or an illness can still affect judgment after the legal time has passed. Stay on the ground if there’s doubt. Check both the illness and any medicine with an [[AME]] before flying. <span class="src">PHAK 2 · AIM 8-1-1 · 14 CFR 61.53</span></p>`,
      viz: {type:"worked",opts:{example:"rg3/alc"}},
      body2: `<p><b>Passengers have a separate rule.</b> Except in an emergency, decline to carry someone who appears intoxicated or shows signs of being under the influence of drugs. The drug provision includes an exception for a medical patient under proper care. <span class="src">14 CFR 91.17(b)</span></p>`,
      kdr: { k: "Even after the eight-hour wait, alcohol or a hangover can still impair your judgment.", d: "A cold medicine makes you drowsy. Which two risks would you discuss with an aviation medical examiner before flying?", r: "A blood alcohol concentration below 0.04 doesn’t rule out impairment. If in doubt, stay on the ground.", codes: ["PA.I.H.K2", "PA.I.H.K3", "PA.I.H.S2"] } },
    { id: "alt", label: "Minimum altitudes · 14 CFR 91.119", title: "Minimum safe altitudes",
      body: `<p>Anywhere you fly an airplane, unless a lower altitude is necessary for takeoff or landing, stay high enough to make an emergency landing after an engine failure without undue hazard to people or property on the surface. Then check the area below. <span class="src">14 CFR 91.119</span></p>
<ul><li><strong>Congested area or open-air assembly of people.</strong> Stay at least 1,000 ft above the highest obstacle within 2,000 ft horizontally.</li>
<li><strong>Elsewhere.</strong> Normally stay at least 500 ft above the surface.</li>
<li><strong>Open water or sparsely populated areas.</strong> Stay at least 500 ft from any person, vessel, vehicle or structure in any direction.</li></ul>`,
      viz: {type:"safe-altitude"},
      body2: `<p><strong>How do you measure distance from a boat over open water?</strong> Picture a right triangle. Square the horizontal and vertical distances, add them, then take the square root. At 300 ft to the side and 400 ft above the nearest point on a boat, the straight-line distance is √(300² + 400²) = 500 ft. Directly overhead those same 400 ft leave you 100 ft short. This example shows how to measure separation. Plan well clear of the minimum and keep a safe landing option.</p>
<p>On the chart, look for what might be <em>beside</em> your track. A tall tower offset from the course can set the [[minimum safe altitude]]. Plan extra room for errors, changing terrain and a safe way out. <span class="src">14 CFR 91.13, 91.119</span></p>`,
      kdr: { k: "In cruise over a congested area, stay at least 1,000 ft above the highest obstacle within 2,000 ft horizontally.", d: "Over open water, you’re 400 ft above a boat’s nearest point. Compare your separation 300 ft to one side with passing directly overhead.", r: "Clearing the obstacles can still leave too little height for an emergency landing without endangering people or property below.", codes: ["PA.IX.B.R1", "PA.IX.B.R5"] } },
    { id: "scn", label: "Flight decisions", title: "Check the clock and the records",
      body: `<p>A night VFR leg in an airplane takes 90 minutes. At normal cruise, you have 120 minutes of usable fuel. Is that enough? In a separate case, the required emergency locator transmitter passed inspection two months ago, but its battery replacement date was last month. Which record would keep you on the ground?</p>`,
      viz: { type: "scenario", opts: { set: "rg3" } },
      kdr: { k: "At night, the minimum VFR fuel reserve for an airplane increases by 15 minutes at normal cruise.", d: "At a steady cruise burn, how many minutes of fuel cover a 90-minute leg and leave an hour at landing?", r: "A current ELT inspection can hide an overdue battery. Check the replacement or recharge date separately.", codes: ["PA.I.D.R6", "PA.VI.A.R3", "PA.II.B.R2", "PA.II.A.R2"] } },
  ],
};

export const reasoning = {
  "eq": {
    question: "One trainer’s wheels stay down all the time. In the other, the pilot can retract them after takeoff. Which one needs an indicator to tell the pilot the position of the landing gear?",
    why: "There is no position change for the pilot to confirm on fixed gear. On a retractable, a lever position alone cannot show that the gear reached the commanded position. Read the actual conditions in the day VFR rule.",
    change: "The landing light has failed before a personal night trip. Does the phrase “for hire” settle the decision?",
    answer: "It answers one part of §91.205. Check every other applicable requirement and the inoperative-equipment process, then decide whether you can use the runway safely. Waiting for repair may be the right choice.",
    find: "ATOMATOFLAMES FLAPS, day and night equipment, landing light for hire, gear indicator, broken instrument",
    source: "14 CFR 91.205, 91.213",
  },
  "pre": {
    question: "You know the home runway by heart. Why check its length again before pattern work?",
    why: "In this example, the last 750 ft are closed. That leaves 2,250 ft of the original 3,000 ft. Check today’s notice and compare the distances available with what you need for the weight, weather and surface.",
    change: "A notice closes the first 750 ft of a 3,000 ft runway. Can you still use 3,000 ft for the takeoff and landing calculations?",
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
    question: "The rule mentions eight hours after drinking. Why does the pilot’s personal fitness checklist, IMSAFE, ask you to think about the past 24 hours?",
    why: "Elapsed time can rule a flight out. It can’t prove that alcohol concentration, impairment, sleep or fitness are acceptable. Judgment and coordination may still be affected.",
    change: "A pilot has had no alcohol but feels drowsy after taking cold medicine. Is it safe or legal to serve as a crewmember?",
    answer: "Stay on the ground. The same rule covers drugs that impair safe performance. The illness itself can also affect fitness. Consult an aviation medical examiner before flying.",
    find: "alcohol eight hours, 24 hours IMSAFE, hangover, medication over the counter, bottle to throttle",
    source: "14 CFR 91.17 · AIM 8-1-1 · PHAK 2",
  },
  "alt": {
    question: "Your course goes over a town. A tall radio tower is off to one side. How could its height still determine the lowest altitude you may fly here?",
    why: "The congested-area rule looks for the highest obstacle within a horizontal radius of 2,000 ft. Add at least 1,000 ft to its top elevation, keeping both figures on the same altitude reference.",
    change: "You’re over open water. From a boat’s nearest point you are 300 feet up and 300 feet to the side. Is that far enough?",
    answer: "No. The straight-line distance is √(300² + 300²), about 424 ft. You need at least 500 feet from the vessel. Also leave a safe emergency landing option and plan generous margin.",
    find: "minimum safe altitude, how low can I fly, above houses, over a neighborhood, over a city, congested area, sparsely populated, 500 feet from a boat, 1000 feet above, open air assembly",
    source: "14 CFR 91.119",
  },
};
