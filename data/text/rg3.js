export default {
  sections: [
    { id: "ops", label: "Special operations · 14 CFR 91.303, 91.307, 91.111", title: "Aerobatics, parachutes and formation flight",
      body: `<p>Three rules limit flying that puts extra risk on people below, people aboard or another airplane nearby. The FAA can issue waivers for the aerobatics and formation rules. <span class="src">14 CFR 91.905</span></p>
<h3>Aerobatic flight</h3>
<p>Aerobatic flight is an intentional maneuver involving an abrupt change in attitude, an abnormal attitude or abnormal acceleration not needed for normal flight. It is prohibited:</p>
<ul><li>Over any congested area of a city, town or settlement, or over an open-air assembly of people.</li>
<li>Within the lateral boundaries of the surface area of Class B, C, D or E airspace designated for an airport.</li>
<li>Within 4 NM of the centerline of a Federal airway.</li>
<li>Below 1,500 ft above the surface.</li>
<li>When flight visibility is less than 3 statute miles.</li></ul>
<p>The airplane must also be approved for the maneuver. In the normal category the 172S is limited to non-aerobatic maneuvers. <span class="src">14 CFR 91.303 · C172S POH 2</span></p>
<h3>Parachutes</h3>
<p>If you carry anyone other than a crewmember, each occupant must wear an approved parachute before you intentionally exceed <strong>60° of bank</strong> or <strong>30° of pitch</strong> up or down. Exactly 60° or 30° is within the limit, which is why a 45° steep turn with a passenger needs no parachute.</p>
<p>The rule doesn’t apply when you fly alone, during flight tests for a certificate or rating, or to spins and other maneuvers required for any certificate or rating when a flight instructor gives the training. Because spins are required for the flight instructor certificate, your instructor may teach you spins without parachutes even though the private certificate doesn’t require them. <span class="src">14 CFR 91.307 · FAA Fitzpatrick interpretation, 2018</span></p>
<p>An emergency parachute carried aboard must have been packed by a certificated rigger within the preceding 180 days if it is made of synthetic materials, or 60 days if any part is natural fiber. <span class="src">14 CFR 91.307</span></p>
<h3>Flying near other aircraft</h3>
<ul><li>Never fly so close to another aircraft as to create a collision hazard.</li>
<li>Fly in formation only by arrangement with the pilot in command of each aircraft.</li>
<li>Never fly in formation while carrying passengers for hire. <span class="src">14 CFR 91.111</span></li></ul>
<p>Joining up on a friend by surprise breaks this rule even in good weather. Make the arrangement before joining up, and settle who leads and how you will separate.</p>
<h3>Avoiding the usual mistakes</h3>
<p>Pilots tend to check one limit and forget the others. Before an unusual maneuver, confirm the airplane is approved for it at today’s weight, pick a location clear of towns, surface areas and airways, set a floor that keeps the recovery above 1,500 ft, and decide whether parachutes are required. <span class="src">AFH 5 · 14 CFR 91.303, 91.307</span></p>`,
      viz: {"type":"skill","opts":{"id":"flight-limits"}},
      kdr: {"k":"Aerobatics need at least 1,500 ft AGL and 3 SM. Beyond 60° of bank or 30° of pitch with a passenger, everyone wears a parachute.","d":"List the places where aerobatic flight is prohibited.","r":"Formation requires prior arrangement with every pilot in command.","codes":["PA.I.A.K2","PA.V.A.R3","PA.VII.D.R5"]} },




    { id: "eq", label: "Required equipment · 14 CFR 91.205", title: "Required VFR equipment for day and night", 
      body: `<p>Section 91.205 lists the minimum equipment for a powered airplane with a standard airworthiness certificate. Several items apply only to certain airplanes. A fixed-gear Cessna 172S, for example, needs no gear position indicator, and its engine is not an [[altitude engine]], so it needs no manifold pressure gauge.</p>
<p>[[ATOMATOFLAMES]] covers the day VFR list.</p>
<ul><li><strong>A</strong> is the airspeed indicator.</li>
<li><strong>[[TOMATO|ATOMATOFLAMES]].</strong> Tachometer for each engine, oil pressure for pressure systems, manifold pressure for altitude engines, altimeter, temperature for liquid-cooled engines and oil temperature for air-cooled engines.</li>
<li><strong>[[FLAMES|ATOMATOFLAMES]].</strong> Fuel quantity for each tank, landing gear position for retractable gear, anticollision lights on small airplanes certificated after March 11, 1996, magnetic direction indicator, emergency locator transmitter when required, and safety belts for each occupant age 2 or older.</li></ul>
<p>Add [[FLAPS for night|Night VFR equipment]]: spare fuses, a landing light if operated for hire, anticollision lights, position lights and an adequate source of electrical power. Carry one spare set of fuses or three of each required kind, within the pilot’s reach in flight.</p>
<p>Outside Alaska, position lights must be on from sunset to sunrise. The night equipment list applies later, from the end of evening civil twilight to the start of morning civil twilight. <span class="src">14 CFR 1.1, 91.205, 91.209</span></p>`, 
      viz: {"type":"mnemo","opts":{"sets":["atomato","flaps"]}}, 
      body2: `<p><strong>Items the letters leave out.</strong> Small airplanes built after July 18, 1978 need shoulder harnesses at the front seats, and those built after December 12, 1986 need them at all seats. A flight for hire over water beyond power-off gliding distance from shore needs approved flotation gear for each occupant and at least one pyrotechnic signaling device. <span class="src">14 CFR 91.205(b)(12), (14)</span></p>
<p><strong>A failed landing light at preflight</strong> rules out night VFR for hire until it’s fixed. On a personal night flight §91.205 doesn’t require the light, but the airplane’s own equipment list or an airworthiness directive might. If a required anticollision light fails during a day flight and it’s safe to continue, you may fly on to a place where it can be repaired. <span class="src">14 CFR 91.205(b)(11), (c)(4)</span></p>
<p>A broken item that isn’t on this list may still be required by the airplane’s certification, its equipment list or a directive. Flying without it takes a formal deferral: the item is removed or deactivated and placarded, and a qualified pilot or mechanic determines it poses no hazard. <a href="/lesson/gl11/inop">Flying with inoperative equipment</a> walks through that process. <span class="src">14 CFR 91.213 · ACS PA.I.B.K3a</span></p>`, 
      kdr: {"k":"Night VFR adds equipment to the day list. Check each requirement against the airplane and the planned operation.","d":"For a personal night flight, name two sources beyond §91.205 that could require a working landing light.","r":"Outside Alaska, use position lights from sunset to sunrise when operating the airplane. Waiting until twilight ends is too late.","codes":["PA.I.B.K3","PA.I.B.K3a","PA.II.B.R2"]} },
    { id: "pre", label: "Preflight action · 14 CFR 91.103", title: "Required preflight action", 
      body: `<p>Before every flight, the pilot in command must become familiar with all available information concerning that flight. <span class="src">14 CFR 91.103</span></p>
<ul><li><strong>Every flight, even pattern work.</strong> Know the runway lengths at the airports you’ll use and the takeoff and landing distances for today’s conditions. Use the approved flight manual data when the airplane is required to have one.</li>
<li><strong>IFR flights and flights away from the vicinity of an airport.</strong> Add weather reports and forecasts, fuel requirements, alternatives if the flight can’t be completed, and known traffic delays ATC has told you about.</li></ul>`, 
      viz: {"type":"mnemo","opts":{"set":"nwkraft"}}, 
      body2: `<p>[[NWKRAFT]] collects these items: [[NOTAMs|NOTAM]], weather, known ATC delays, runway lengths, alternatives, fuel requirements, and takeoff and landing distances.</p>
<p>If a notice closes the last 750 ft of a 3,000 ft runway, plan with 2,250 ft. Compare both takeoff and landing distance with that length, using today’s weight, wind and surface, and add a margin. <span class="src">14 CFR 91.103 · AIM 5-1-3</span></p>`, 
      kdr: {"k":"Even for pattern work, compare usable runway with today’s takeoff and landing distances separately.","d":"A notice closes the last 750 ft of a 3,000 ft runway. Sketch what’s left and name three conditions that could reduce your margin further.","r":"A closure that takes effect after departure could still shorten the runway for your return.","codes":["PA.I.C.K1","PA.II.A.K4","PA.II.A.R3"]} },
    { id: "fuel", label: "Fuel · 14 CFR 91.151", title: "Fuel requirements and reserves", 
      body: `<p><strong>The minimum at takeoff.</strong> For day VFR in an airplane, considering wind and forecast weather, you must have enough fuel to reach your first intended landing point and then fly at least 30 minutes more at normal cruising speed. At night that [[VFR fuel reserve]] rises to 45 minutes. <span class="src">14 CFR 91.151</span></p>
<p><strong>Count in 15-minute blocks.</strong> Divide the hourly cruise burn by four. At 8 gallons per hour, that’s 2 gallons per block. Two blocks give you the 4-gallon day reserve. Three give you the 6-gallon night reserve.</p>
<p>Suppose the trip from takeoff to your first intended landing needs 16 gallons. Normal cruise burns 8 gallons per hour. The night VFR reserve is ¾ hour × 8 = 6 gallons, so at takeoff the airplane needs at least 16 + 6 = 22 usable gallons. Budget for start and taxi separately. Use the expected burn for each phase and leave extra fuel for changes in wind, delays or a diversion.</p>`, 
      viz: {"type":"worked","opts":{"example":"rg3/fuel"}}, 
      kdr: {"k":"For VFR in an airplane, plan fuel to your first intended landing plus at least 30 minutes at normal cruise by day, 45 at night.","d":"At 8 gallons per hour in cruise, how much fuel would an extra 15 minutes into a headwind use?","r":"Planning right down to the legal minimum leaves no cushion for delays. Budget for start and taxi separately.","codes":["PA.I.F.K2a","PA.II.A.R2"]} },
    { id: "alc", label: "Alcohol and drugs · 14 CFR 91.17", title: "Alcohol and drug rules", 
      body: `<p>Section 91.17 prohibits acting or attempting to act as a crewmember within 8 hours of drinking alcohol, while under the influence, with a blood or breath alcohol concentration of 0.04 or higher, or while using a drug that impairs safe performance. Any one of those conditions rules out the flight. <span class="src">14 CFR 91.17(a)</span></p>
<p>Eight hours is a floor. The body clears alcohol slowly, so the FAA suggests waiting at least 12 to 24 hours depending on how much you drank. The alcohol item in [[IMSAFE]] asks what you drank in the past 24 hours. A hangover, fatigue or illness can impair judgment after the legal time has passed, so stay on the ground if there’s doubt. Ask an aviation medical examiner ([[AME]]) about an illness or medicine before flying. <span class="src">PHAK 2 · AIM 8-1-1 · 14 CFR 61.53</span></p>`, 
      viz: {"type":"worked","opts":{"example":"rg3/alc"}}, 
      body2: `<p><b>Passengers have a separate rule.</b> Except in an emergency, decline to carry someone who appears intoxicated or shows signs of being under the influence of drugs. The drug provision includes an exception for a medical patient under proper care. <span class="src">14 CFR 91.17(b)</span></p>
<p><b>Report a driving offense within 60 days.</b> If you hold a pilot certificate and are convicted of driving under the influence of alcohol or drugs, or your driver’s license is suspended, revoked, canceled or denied for that reason, you must send the FAA a written report within 60 days. Failing to report is itself grounds for suspending or revoking your certificate. <span class="src">14 CFR 61.15(c), (e), (f)</span></p>`, 
      kdr: {"k":"Even after the eight-hour wait, alcohol or a hangover can still impair your judgment.","d":"A cold medicine makes you drowsy. Which two risks would you discuss with an aviation medical examiner before flying?","r":"A blood alcohol concentration below 0.04 doesn’t rule out impairment. If in doubt, stay on the ground.","codes":["PA.I.H.K2","PA.I.H.K3","PA.I.H.S2"]} },
    { id: "alt", label: "Minimum altitudes · 14 CFR 91.119", title: "Minimum safe altitudes", 
      body: `<p>Anywhere you fly an airplane, unless a lower altitude is necessary for takeoff or landing, stay high enough to make an emergency landing after an engine failure without undue hazard to people or property on the surface. The area below adds a minimum distance. <span class="src">14 CFR 91.119</span></p>
<ul><li><strong>Congested area or open-air assembly of people.</strong> Stay at least 1,000 ft above the highest obstacle within 2,000 ft horizontally.</li>
<li><strong>Elsewhere.</strong> Normally stay at least 500 ft above the surface.</li>
<li><strong>Open water or sparsely populated areas.</strong> Stay at least 500 ft from any person, vessel, vehicle or structure in any direction.</li></ul>`, 
      viz: {"type":"safe-altitude"}, 
      body2: `<p><strong>Measuring distance from a boat.</strong> Picture a right triangle. Square the horizontal and vertical distances, add them, then take the square root. At 300 ft to the side and 400 ft above the nearest point on a boat, the straight-line distance is √(300² + 400²) = 500 ft. Directly overhead those same 400 ft leave you 100 ft short.</p>
<p>On the chart, look for what might be <em>beside</em> your track. A tall tower offset from the course can set the [[minimum safe altitude]]. Add room for errors and changing terrain. <span class="src">14 CFR 91.13, 91.119</span></p>
<p>Over national parks, wildlife refuges and wilderness areas, pilots are requested to stay at least 2,000 ft above the surface. Higher up, the <a href="/lesson/gl10/rules">VFR cruising altitude rule</a> also applies. <span class="src">AIM 7-5-6</span></p>
<p>Stricter limits for unusual maneuvers are in <a href="/lesson/rg3/ops">aerobatics, parachutes and formation flight</a>.</p>`, 
      kdr: {"k":"In cruise over a congested area, stay at least 1,000 ft above the highest obstacle within 2,000 ft horizontally.","d":"Over open water, you’re 400 ft above a boat’s nearest point. Compare your separation 300 ft to one side with passing directly overhead.","r":"Clearing the obstacles can still leave too little height for an emergency landing without endangering people or property below.","codes":["PA.IX.B.R1","PA.IX.B.R5"]} },
    { id: "scn", label: "Flight decisions", title: "Fuel and inspection decisions", 
      body: `<p>Decide whether a night flight has enough fuel, then whether an overdue battery date and transponder test keep the airplane on the ground.</p>`, 
      viz: {"type":"scenario","opts":{"set":"rg3"}}, 
      kdr: {"k":"At night, the minimum VFR fuel reserve for an airplane increases by 15 minutes at normal cruise.","d":"At a steady cruise burn, how many minutes of fuel cover a 90-minute leg and leave an hour at landing?","r":"A current ELT inspection can hide an overdue battery. Check the replacement or recharge date separately.","codes":["PA.I.D.R6","PA.VI.A.R3","PA.II.B.R2","PA.II.A.R2"]} },
  ],
};

export const reasoning = {
  "ops": {
  "question": "A pilot wants to practice aerobatics at 2,500 ft over open country. What would change if the same spot were inside a Class D surface area?",
  "why": "Aerobatics would be prohibited. Section 91.303 bans them anywhere within the lateral boundaries of a Class B, C, D or E surface area, at any altitude.",
  "change": "You and a friend each fly an airplane to the same breakfast stop and agree on the ground to fly home in formation. Is that allowed?",
  "answer": "Yes, if neither carries passengers for hire. Formation flight is legal when the pilots in command arrange it beforehand.",
  "find": "aerobatic flight, aerobatics 1500 feet, parachute required 60 degrees, 30 degrees pitch, formation flight, 91.303, 91.307, 91.111",
  "source": "14 CFR 91.303, 91.307, 91.111"
},




  "eq": {
    question: "One trainer’s wheels stay down all the time. In the other, the pilot can retract them after takeoff. Which one needs an indicator to tell the pilot the position of the landing gear?",
    why: "The retractable. Its pilot needs confirmation that the gear actually reached the commanded position, which the lever alone can’t show. Fixed gear never changes position, so the day VFR rule doesn’t require an indicator.",
    change: "The landing light has failed before a personal night trip. Does the phrase “for hire” settle the decision?",
    answer: "No. It settles only the §91.205 question. The airplane’s equipment list or an airworthiness directive may still require the light, and you still have to judge whether landing without it is safe.",
    find: "ATOMATOFLAMES FLAPS, day and night equipment, landing light for hire, gear indicator, broken instrument",
    source: "14 CFR 91.205, 91.213",
  },
  "pre": {
    question: "You know the home runway by heart. Why check its length again before pattern work?",
    why: "Because the usable length can change overnight, and the rule requires current runway and performance data for every flight. Here a notice closes the last 750 ft of a 3,000 ft runway, leaving 2,250 ft.",
    change: "A notice closes the first 750 ft of a 3,000 ft runway. Can you still use 3,000 ft for the takeoff and landing calculations?",
    answer: "No. Use the length available today for each operation, and compare takeoff and landing performance with it separately.",
    find: "NWKRAFT, NOTAM closure, runway shortened, local flight planning, preflight action",
    source: "14 CFR 91.103 · AIM 5-1-3",
  },
  "fuel": {
    initial: 3,
    question: "A headwind stretches your 30-minute trip to 40 minutes while the engine burns the same gallons per hour. Why does that eat into your fuel reserve?",
    why: "Because you spend more time in the air. A headwind lowers groundspeed, and extra minutes at the same fuel flow burn extra gallons. Here the 10 added minutes turn a 7-minute margin into a 3-minute shortfall.",
    change: "The wind adds 15 minutes at 8 gallons per hour. What happens to a two-gallon cushion above the legal minimum?",
    answer: "A quarter hour times 8 gallons per hour consumes 2 gallons. The entire cushion disappears. Replan for a larger margin before you launch.",
    find: "fuel reserve day night, VFR fuel requirements, groundspeed headwind, endurance, extra gallons, fuel left at landing, remaining fuel",
    source: "14 CFR 91.151 · PHAK 16",
    lessonStart: true,
  },
  "alc": {
    initial: 1,
    question: "Ten hours after drinking, a pilot has a headache and trouble concentrating. Why isn’t passing the eight-hour mark enough?",
    why: "Because eight hours is only one of the tests. Alcohol leaves the body slowly and a hangover still slows judgment and coordination, so a pilot can be impaired long after the minimum wait. The FAA suggests 12 to 24 hours.",
    change: "A pilot has had no alcohol but feels drowsy after taking cold medicine. Is it safe or legal to serve as a crewmember?",
    answer: "No. The same rule bars crewmembers from using any drug that impairs safe performance, and the illness itself can affect fitness. Ask an aviation medical examiner before flying.",
    find: "alcohol eight hours, 24 hours IMSAFE, hangover, medication over the counter, bottle to throttle, DUI 60 day report",
    source: "14 CFR 91.17 · AIM 8-1-1 · PHAK 2",
    lessonStart: true,
  },
  "alt": {
    question: "Your course goes over a town. A tall radio tower is off to one side. How could its height still determine the lowest altitude you may fly here?",
    why: "If the tower is within 2,000 ft horizontally, you must stay at least 1,000 ft above its top. Over a congested area the highest obstacle inside that radius sets your floor, even when it isn’t directly below you.",
    change: "You’re over open water. From a boat’s nearest point you are 300 feet up and 300 feet to the side. Is that far enough?",
    answer: "No. The straight-line distance is √(300² + 300²), about 424 ft, and you need at least 500 ft from the vessel.",
    find: "minimum safe altitude, how low can I fly, above houses, over a neighborhood, over a city, congested area, sparsely populated, 500 feet from a boat, 1000 feet above, open air assembly",
    source: "14 CFR 91.119",
  },
};
