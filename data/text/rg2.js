export default {
  sections: [
    { id: "pic", label: "Pilot in command · 14 CFR 91.3, 91.7", title: "Pilot in command and airworthiness responsibilities", 
      body: `<p>An airplane is [[airworthy]] when it conforms to its approved type design, including approved changes, and is in condition for safe operation. Two people share the job of keeping it that way. <span class="src">14 CFR 3.5</span></p>
<p><strong>The owner or operator</strong> is primarily responsible for keeping the airplane airworthy, including compliance with applicable [[airworthiness directives|AD]]. The inspector who does the annual signs either way. An approval says the airplane “was determined to be in airworthy condition.” A disapproval says a list of discrepancies was given to the owner. The airplane stays grounded until they are resolved and it is approved for [[return to service]]. <span class="src">14 CFR 43.11, 91.403, 91.407</span></p>
<p>As [[pilot in command|PIC]], you decide whether the airplane is safe for this flight, and you have final authority over its operation. If the yoke binds on preflight, stop, report it and leave the airplane on the ground until the problem is fixed. A fresh annual or a dispatcher’s assurance doesn’t change that. If an unairworthy mechanical, electrical or structural condition develops in flight, discontinue the flight. <span class="src">14 CFR 91.3, 91.7</span></p>`, 
      viz: {"type":"worked","opts":{"example":"rg2/pic"}}, 
      body2: `<p><strong>Emergency authority.</strong> If an in-flight emergency requires immediate action, such as an engine failure that forces you off your assigned route, you may deviate from any Part 91 rule as far as the emergency requires. You don’t need permission first. If you deviate from an ATC clearance or instruction, notify ATC as soon as possible, and after a clearance deviation obtain an amended clearance.</p>
<ul><li><strong>You deviated from a Part 91 rule.</strong> Send the FAA a written report only if the FAA requests one. Section 91.3 sets no deadline.</li>
<li><strong>ATC gave you emergency priority and you stayed within the rules.</strong> A report is due only if ATC requests one. Send the details to that facility’s manager <strong>within 48 hours of the emergency</strong>. The request doesn’t restart the clock.</li></ul>
<p><span class="src">14 CFR 91.3(b)–(c), 91.123(c)–(d) · AIM 4-4-10, item 6</span></p>`, 
      kdr: {"k":"The owner or operator maintains the airplane. As pilot in command, you decide whether it’s safe for this flight.","d":"The yoke binds after an approved annual. What would you tell the person handing you the keys?","r":"Inspectors sign disapprovals too. Read the entry and follow each discrepancy through to its resolution.","codes":["PA.I.B.K1e","PA.I.B.S2","PA.II.A.K2"]} },
    { id: "docs", label: "Aircraft documents · 14 CFR 91.203", title: "Required aircraft documents (ARROW)", 
      body: `<p>[[ARROW]] lists the papers that travel in the airplane: airworthiness certificate, registration, radio license, operating limitations, and weight and balance.</p>
<ul><li><strong>Airworthiness.</strong> Display the [[airworthiness certificate]] at the cabin or cockpit entrance where passengers or crew can read it. A standard certificate has no expiration date. It stays effective while the airplane is registered in the U.S. and maintained under Parts 43 and 91, and it transfers with the airplane on a sale.</li>
<li><strong>Registration.</strong> Carry an effective [[registration certificate]]. A new one runs seven years from the end of its issue month, and the owner may renew during the last six months. A sale ends it immediately. While waiting for a new certificate, the buyer of a previously U.S.-registered airplane may carry the second copy of the application, which is valid only within the United States.</li>
<li><strong>Radio license.</strong> An airplane that carries its radio voluntarily and makes only domestic flights and communications needs no individual [[radio station license]]. International flights or communications require one from the Federal Communications Commission ([[FCC]]).</li>
<li><strong>Operating limitations.</strong> The [[operating limitations]] are in the approved airplane flight manual ([[AFM]]) or the approved parts of the pilot’s operating handbook ([[POH]]), plus the required markings and [[placards|Placard]]. A required placard that is missing or unreadable must be replaced.</li>
<li><strong>Weight and balance.</strong> Use this airplane’s current [[weight and balance]] data. New equipment changes empty weight and moment.</li></ul>
<p>The FAA’s preflight list also includes the compass correction card, if required, and the external data plate. The maintenance logbooks usually stay on the ground. <span class="src">14 CFR 91.203, 91.9, 21.179, 21.181, 47.31(c), 47.40, 47.41 · 47 CFR 87.18 · AFH 2</span></p>`, 
      body2: `<p><strong>Match the handbook to the airplane.</strong> The serial number, revisions and installed equipment must agree. Optional equipment such as an autopilot or a winterization kit has its own [[flight manual supplement]] in Section 9 of the 172S handbook, with limits and procedures a generic study copy leaves out. <span class="src">PHAK 9 · C172S POH 9</span></p>
<h3>Standard and special airworthiness certificates</h3>
<p>A [[standard airworthiness certificate|Standard airworthiness certificate]] (FAA Form 8100-2) covers airplanes type certificated in categories such as normal, utility and acrobatic. New normal-category designs meet Part 23. A [[special airworthiness certificate|Special airworthiness certificate]] (Form 8130-7, traditionally pink) covers primary, restricted, limited, provisional, light-sport and experimental aircraft, and [[special flight permits|Special flight permit]]. Read its category or purpose and the attached operating limitations. <span class="src">14 CFR 21.175 · PHAK 3 · FAA Order 8130.2M</span></p>
<ul><li><strong>Experimental.</strong> Fly only for the purpose the certificate was issued for. Unless the FAA authorizes otherwise, stay in day VFR and away from densely populated areas and congested airways. Tell each passenger and ATC that the airplane is experimental.</li>
<li><strong>Light-sport.</strong> Paid use is limited to flight training, checking and testing, and specified towing and aerial work. An airplane may carry at most four occupants, and each passenger must be told the airplane doesn’t meet standard airworthiness requirements.</li></ul>
<p><span class="src">14 CFR 91.319, 91.327</span></p>`, 
      viz: {"type":"mnemo","opts":{"set":"arrow"}}, 
      kdr: {"k":"Look for operating limits in the approved manual, applicable supplements, markings and placards for this airplane.","d":"Name two numbers in the airplane’s weight and balance data that might change after an autopilot installation.","r":"An ownership transfer ends the seller’s registration even if the printed expiration date is years away.","codes":["PA.I.B.K1a","PA.I.B.S1","PA.I.B.K4"]} },
    { id: "insp", label: "Required inspections · 14 CFR 91.409", title: "Required inspections (AV1ATE)", 
      body: `<p>An [[annual inspection]] is required within the preceding 12 calendar months. One approved on April 12, 2025 covers you through April 30, 2026 and is overdue on May 1. Start with the records and find the type of inspection, date, total [[time in service]], the inspector’s signature and certificate details, and the approval statement. Time in service runs from liftoff to touchdown. <span class="src">14 CFR 1.1, 43.11, 91.409(a)</span></p>
<p><strong>Who supplied the airplane?</strong> A [[100-hour inspection]] is also required when someone carries a person for hire or gives paid flight instruction in an airplane that person provides. A school that supplies both the trainer and the instructor is covered. An owner who hires an instructor, or a pilot who rents for a solo practice flight, is not. An annual counts as a 100-hour inspection, but a routine 100-hour inspection doesn’t reset the annual.</p>
<p>You may exceed the 100 hours by up to 10 only while flying to a place where the inspection can be done. Those extra hours come out of the next interval. If the inspection was due at 100 and you reached the shop at 103, the next is still due at 200, leaving 97 hours. The annual has no such extension. An approved [[progressive inspection]] program replaces this schedule with its own. <span class="src">14 CFR 91.409(a)–(d)</span></p>`, 
      viz: [{"type":"mnemo","opts":{"set":"av1ate"}},{"type":"worked","opts":{"example":"rg2/insp"}}], 
      body2: `<p><strong>Match the equipment to the flight.</strong> [[AV1ATE]] stands for annual, VOR, 100-hour, altimeter, transponder and emergency locator transmitter ([[ELT]]).</p>
<ul><li><strong>ELT.</strong> Inspect a required ELT within 12 calendar months. Replace or recharge its battery after more than 1 cumulative hour of use or when 50 percent of its useful life has expired. The new date goes on the transmitter and in the records. Training flown entirely within 50 NM of the departure airport is exempt.</li>
<li><strong>Transponder.</strong> It must have been tested within the preceding 24 calendar months before you use it, even for VFR.</li>
<li><strong>Altimeter and static system.</strong> For IFR in controlled airspace, the altimeters, static pressure system and automatic altitude reporting system need testing within the preceding 24 calendar months.</li>
<li><strong>VOR.</strong> For IFR <strong>using VOR navigation</strong>, the receiver needs a check within the preceding 30 days, recorded with the date, place, bearing error and signature, unless an approved procedure applies.</li></ul>
<p>Opening the static system or working on the transponder can require an earlier test. <span class="src">14 CFR 91.171, 91.207, 91.411, 91.413</span></p>
<p><strong>Other records.</strong> The owner also keeps the status of each airworthiness directive, life-limited parts and [[Form 337]] for major alterations. <a href="/lesson/gl11/maint">Maintenance records</a> and <a href="/lesson/gl11/ad">airworthiness directives</a> cover these in detail. Light-sport and experimental airplanes follow their own inspection rules, such as the 12-calendar-month condition inspection for light-sport aircraft. <span class="src">14 CFR 91.417, 91.327 · Part 43 App. B</span></p>`, 
      kdr: {"k":"An annual normally covers 12 calendar months. For a required 100-hour inspection, count time in service from liftoff to touchdown.","d":"The school supplies your trainer and paid instruction. Which inspection rule could change if you bring your own 172?","r":"A 100-hour inspection alone leaves the annual due date unchanged. Track both deadlines.","codes":["PA.I.B.K1b","PA.I.B.S2","PA.II.A.R2"]} },
  ],
};

export const reasoning = {
  "pic": {
    question: "Your mechanic signed yesterday’s annual inspection entry. How can you tell whether the signature means the airplane was approved to fly?",
    why: "Read the statement above the signature. An approval says the airplane was determined to be in airworthy condition. A disapproval says a list of discrepancies went to the owner, and each one must be resolved before the airplane flies.",
    change: "The annual inspection entry approves return to service. During preflight, the yoke catches each time you turn it. How does that change your decision?",
    answer: "Keep the airplane on the ground and have the binding fixed. The owner or operator maintains the airplane, but as pilot in command you must decide whether it is safe for this flight.",
    find: "signed discrepancy list, return to service decision, who is responsible for airworthiness, PIC final authority",
    source: "14 CFR 43.11, 91.7, 91.403, 91.407",
  },
  "docs": {
    question: "This 172S has covers on the engine air inlets for cold weather. A placard, a label on the airplane, says to remove them above 20 °F. It’s 26 °F. Where would you check that limit?",
    why: "In the winterization kit’s supplement in Section 9 of the handbook. The supplement sets the 20°F limit and requires the placards on each inlet cover and on the panel. At 26°F the kit must come off before flight.",
    change: "You know the winterization kit must come off above 20°F, but a required placard is unreadable. Is knowing the limit enough?",
    answer: "No. Have the required placard restored before operating. The next pilot also needs to see the limit in its required location.",
    find: "required placards,AFM supplement,aircraft papers,ARROW documents,placard missing,documents on board,required aircraft documents,airworthiness paperwork,winterization kit,cowl inlet covers",
    source: "14 CFR 91.9 · 172SIMAUS-03 §9 · Supplement 4, S4-4",
  },
  "insp": {
    question: "You hire a flight school for a lesson in your own airplane. Tomorrow you’ll fly the school’s trainer with the same instructor. Why could the inspection requirements change?",
    why: "Because the school supplies the airplane tomorrow. Paid instruction in an airplane provided by the instructor or school requires a 100-hour inspection. Hiring an instructor to teach in your own airplane doesn’t trigger that rule.",
    change: "A school provides the trainer and paid instruction. The airplane has flown 60 hours since last month’s annual. Can that annual satisfy the 100-hour inspection rule for today’s one-hour lesson?",
    answer: "Yes. An annual with approval for return to service satisfies the 100-hour requirement. A 100-hour inspection alone can’t replace an annual.",
    find: "rental inspection, aircraft supplied by owner, AV1ATE applicability, 100 hour rule",
    source: "14 CFR 91.409",
  },
  "insp/2": {
    question: "Why doesn’t the annual inspection buy 365 days from the exact signoff date?",
    why: "Because the rule counts 12 calendar months, which run to the end of the month. An April 12 approval covers you through April 30 of the next year, and the inspection is overdue on May 1.",
    change: "The annual is current. You used three extra hours getting to the shop for a required 100-hour inspection. How long can the next interval be?",
    answer: "97 hours. The three hours used en route count toward the next 100. The annual stays on its own calendar.",
    find: "annual due date, 10 hour extension, 100 hour inspection overflight, maintenance interval",
    source: "14 CFR 91.409(a)–(b)",
  },
};
