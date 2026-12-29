export default {
  sections: [
    { id: "pic", label: "PIC · 14 CFR 91.3, 91.7", title: "Who decides if it’s safe to fly?",
      body: `<p>The annual inspection is signed. During preflight the yoke catches each time you turn it to the right. Would you accept the airplane?</p>
<p><strong>The owner or operator</strong> is primarily responsible for keeping the airplane [[airworthy]], including compliance with applicable [[airworthiness directives|AD]]. Read what the inspector signed. An inspection entry can document discrepancies that prevent [[return to service]]. <span class="src">14 CFR 43.11, 91.403, 91.407</span></p>
<p>As [[pilot in command|PIC]], you decide whether the airplane is safe for this flight. Stop, report the binding yoke and keep the airplane grounded until the problem is resolved. If an unairworthy mechanical, electrical or structural condition develops in flight, discontinue the flight. <span class="src">14 CFR 91.3, 91.7</span></p>`,
      viz: {type:"worked",opts:{example:"rg2/pic"}},
      body2: `<p><strong>What if you have to turn now?</strong> Suppose an engine failure forces you to turn off your assigned route toward a suitable runway. If an in-flight emergency requires immediate action, you may deviate from Part 91 as far as the emergency requires. If you deviate from an ATC clearance or instruction, notify ATC as soon as possible. For a clearance deviation, also obtain an amended clearance.</p>
<ul><li><strong>You deviated from a Part 91 rule to handle the emergency.</strong> If the FAA requests a report of the deviation, send it to the FAA in writing. Section 91.3 sets no 48-hour deadline.</li>
<li><strong>ATC gave you emergency priority and you stayed within the rules.</strong> A report is due only if ATC requests one. Send the details to that facility’s manager <strong>within 48 hours of the emergency</strong>. The request doesn’t restart the clock.</li></ul>
<p><span class="src">14 CFR 91.3(b)–(c), 91.123(c)–(d) · AIM 4-4-10, item 6</span></p>`,
      kdr: { k: "The owner or operator maintains the airplane. As pilot in command, you decide whether it’s safe for this flight.", d: "The yoke binds after an approved annual. What would you tell the person handing you the keys?", r: "Inspectors sign disapprovals too. Read the entry and follow each discrepancy through to its resolution.", codes: ["PA.I.B.K1e", "PA.I.B.S2", "PA.II.A.K2"] } },
    { id: "docs", label: "ARROW · 14 CFR 91.203", title: "Required aircraft documents (ARROW)",
      body: `<p>You find a handbook for the right model in the seat pocket, but the panel has a different autopilot. Check the manual against the airplane’s serial number, revisions and installed equipment.</p>
<p>Use [[ARROW]] to check airworthiness, registration, radio licensing, operating limitations, and weight and balance. The rule behind each letter tells you where to look and when it applies.</p>
<ul><li>Display the current [[airworthiness certificate]] at the cabin or cockpit entrance, legible to passengers or crew.</li>
<li>Carry effective registration. A regular initial [[registration certificate]] normally runs seven years from the end of its issue month. A transfer of ownership ends it earlier.</li>
<li>Check the [[FCC]] rule for an aircraft [[radio station license]]. A voluntary installation on an airplane making only domestic flights and domestic radio communications normally qualifies for licensing by rule. International flights or communications change that answer.</li>
<li>Verify [[operating limitations]] in the current approved [[AFM]] or approved portions of the [[POH]], required markings and [[placards|Placard]].</li>
<li>Use this airplane’s current [[weight and balance]] data. A new autopilot may change both empty weight and moment.</li></ul>`,
      body2: `<p><strong>Which autopilot is installed?</strong> Look in Section 9 of the 172S handbook for the applicable [[flight manual supplement]]. Read the limits and emergency procedures for the installed unit. A generic study handbook can leave those out. The maintenance logbooks usually stay on the ground. <span class="src">14 CFR 91.203, 91.9, 47.40, 47.41 · 47 CFR 87.18 · PHAK 9</span></p>`,
      viz: { type: "mnemo", opts: { set: "arrow" } },
      kdr: { k: "Look for operating limits in the approved manual, applicable supplements, markings and placards for this airplane.", d: "Name two numbers in the airplane’s weight and balance data that might change after an autopilot installation.", r: "An ownership transfer ends the seller’s registration even if the printed expiration date is years away.", codes: ["PA.I.B.K1a", "PA.I.B.S1", "PA.I.B.K4"] } },
    { id: "insp", label: "AV1ATE · 14 CFR 91.409", title: "Required inspections (AV1ATE)",
      body: `<p><strong>Who supplied the airplane?</strong> You hire an instructor to teach in your own 172. Your friend pays a school for both the instructor and the 172. On the usual annual inspection program, the school’s lesson triggers the 100-hour rule. Hiring an instructor for a lesson in your own airplane doesn’t trigger it by itself.</p>
<p>Start with the records. An [[annual inspection]] normally covers 12 calendar months. One approved on April 12, 2025 covers April 30, 2026. It’s overdue May 1, 2026. Find the type of inspection, completion date, total [[time in service]], signature, certificate details and return-to-service decision. For maintenance records, time in service runs from liftoff to touchdown. <span class="src">14 CFR 1.1, 43.11, 91.417</span></p>
<p>For the school lesson or a flight carrying passengers for hire, verify an approved annual or [[100-hour inspection]] within the previous 100 hours in service. An annual can satisfy both requirements. A 100-hour inspection by itself doesn’t change the annual due date.</p>
<p>A school provides the airplane and paid instruction. At 99 hours in service since the last qualifying inspection, can it plan two more hours in the air for a local lesson? No. Only one hour remains. The allowance of up to 10 extra hours applies only en route to a place where the 100-hour inspection can be done. Count every excess hour against the next 100. If the inspection was due at 100 hours and the trip to the shop put you at 103, the next one is still due at 200. You have 97 hours left. The annual gets no such extension. A [[progressive inspection]] program has its own schedule. <span class="src">14 CFR 91.409(a)–(d)</span></p>`,
      viz: [{ type: "mnemo", opts: { set: "av1ate" } }, { type: "worked", opts: { example: "rg2/insp" } }],
      body2: `<p><strong>Match the equipment to the flight.</strong> Use [[AV1ATE]] to remember the annual, VOR check, 100-hour inspection, altimeter and related systems, transponder and emergency locator transmitter ([[ELT]]). Which checks apply depends on the airplane and the operation.</p>
<p>Check a required ELT for both a 12-calendar-month inspection and a battery replacement or recharge date. A fresh battery doesn’t renew the inspection. One exception to the ELT requirement covers training conducted entirely within 50 NM of the departure airport. Verify that your flight qualifies.</p>
<p>Planning to use the transponder? Check its test and inspection even for VFR. For IFR in controlled airspace also check the altimeters, static pressure systems and automatic pressure altitude reporting systems. Both intervals are 24 calendar months. Certain maintenance can require earlier tests.</p>
<p>For IFR <strong>using VOR navigation</strong>, look for the receiver check within 30 days unless an approved procedure applies. Find the date, place, bearing error and signature. <span class="src">14 CFR 91.171, 91.207, 91.411, 91.413</span></p>`,
      kdr: { k: "An annual normally covers 12 calendar months. For a required 100-hour inspection, count time in service from liftoff to touchdown.", d: "The school supplies your trainer and paid instruction. Which inspection rule could change if you bring your own 172?", r: "A 100-hour inspection alone leaves the annual due date unchanged. Track both deadlines.", codes: ["PA.I.B.K1b", "PA.I.B.S2", "PA.II.A.R2"] } },
  ],
};

export const reasoning = {
  "pic": {
    question: "Your mechanic signed yesterday’s annual inspection entry. How can you tell whether the signature means the airplane was approved to fly?",
    why: "An inspector signs both approvals and disapprovals. Find the actual determination and follow any discrepancy forward to its resolution. You still make a fresh check of the airplane before and during the flight.",
    change: "The annual inspection entry approves return to service. During preflight, the yoke catches each time you turn it. How does that change your decision?",
    answer: "Stop and have the restriction resolved before flight. The owner or operator must maintain the airplane. As PIC you must determine it is safe for this flight.",
    find: "signed discrepancy list, return to service decision, who is responsible for airworthiness, PIC final authority",
    source: "14 CFR 43.11, 91.7, 91.403, 91.407",
  },
  "docs": {
    question: "This 172S has covers on the engine air inlets for cold weather. A placard, a label on the airplane, says to remove them above 20 °F. It’s 26 °F. Where would you check that limit?",
    why: "The 26°F outside air temperature exceeds the kit’s 20°F limit. Have the kit removed before flight. The placards put the warning on each inlet cover and on the panel. Supplement 4 specifies both the limit and where the warnings must appear. Check the supplement for the actual installation.",
    change: "You know the winterization kit must come off above 20°F, but a required placard is unreadable. Is knowing the limit enough?",
    answer: "Have the required placard restored before operating. The next pilot also needs the limit in the required location.",
    find: "required placards,AFM supplement,aircraft papers,ARROW documents,placard missing,documents on board,required aircraft documents,airworthiness paperwork,winterization kit,cowl inlet covers",
    source: "14 CFR 91.9 · 172SIMAUS-03 §9 · Supplement 4, S4-4",
  },
  "insp": {
    question: "You hire a flight school for a lesson in your own airplane. Tomorrow you’ll fly the school’s trainer with the same instructor. Why could the inspection requirements change?",
    why: "On a normal annual inspection program, the school supplying both the trainer and paid instruction triggers the 100-hour rule. An owner hiring a CFI to teach in the owner’s own airplane doesn’t trigger it by that fact alone.",
    change: "A school provides the trainer and paid instruction. The airplane has flown 60 hours since last month’s annual. Can that annual satisfy the 100-hour inspection rule for today’s one-hour lesson?",
    answer: "Yes, if approved for return to service. An annual can satisfy the 100-hour requirement. A 100-hour inspection alone can’t replace an annual. Check the other records and the airplane’s condition too.",
    find: "rental inspection, aircraft supplied by owner, AV1ATE applicability, 100 hour rule",
    source: "14 CFR 91.409",
  },
  "insp/2": {
    question: "Why doesn’t the annual inspection buy 365 days from the exact signoff date?",
    why: "Count 12 calendar months after the inspection month. An April 12 approval normally covers April 30 of the next year. On May 1 it’s overdue. Check any separate hours-in-service limit before the flight.",
    change: "The annual is current. You used three extra hours getting to the shop for a required 100-hour inspection. How long can the next interval be?",
    answer: "There are 97 hours left on the next interval after the inspection. The three hours used en route count toward the next 100. Keep the annual on its separate calendar.",
    find: "annual due date, 10 hour extension, 100 hour inspection overflight, maintenance interval",
    source: "14 CFR 91.409(a)–(b)",
  },
};
