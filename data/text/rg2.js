export default {
  sections: [
    { id: "pic", label: "PIC · 14 CFR 91.3, 91.7", title: "Who decides if it’s safe to fly?",
      body: `<p>Your rental just came out of annual. You see a signature in the log, but the controls bind when you move the yoke. Who can stop the flight?</p>
<p><strong>The owner or operator</strong> is primarily responsible for keeping the airplane [[airworthy]], including compliance with applicable [[airworthiness directives|AD]]. Read what the inspector signed. An inspection entry can document discrepancies that prevent [[return to service]]. <span class="src">14 CFR 43.11, 91.403, 91.407</span></p>
<p>You decide whether the airplane is safe for the flight as [[pilot in command|PIC]]. Keep it grounded until the problem is resolved. If an unairworthy mechanical, electrical or structural condition develops in flight, discontinue the flight. <span class="src">14 CFR 91.3, 91.7</span></p>`,
      viz: {type:"worked",opts:{example:"rg2/pic"}},
      body2: `<p><strong>In an emergency requiring immediate action in flight,</strong> the PIC can deviate from Part 91 to the extent necessary. If you deviate from a clearance or instruction, tell ATC as soon as possible. Send a written report of the rule deviation if the FAA requests it.</p>
<p>ATC gives you emergency priority without a rule deviation? If ATC requests a detailed report, submit it within 48 hours to that facility’s manager. <span class="src">14 CFR 91.3, 91.123(c)–(d)</span></p>`,
      kdr: { k: "Pilot-in-command responsibilities.", d: "Determine the airplane is airworthy.", r: "Accepting an unairworthy airplane.", codes: ["PA.I.B.K1e", "PA.I.B.S2", "PA.II.A.K2"] } },
    { id: "docs", label: "ARROW · 14 CFR 91.203", title: "Required aircraft documents (ARROW)",
      body: `<p>You find a handbook for the right model in the seat pocket, but the panel has a different autopilot. Check the manual against the airplane’s serial number, revisions and installed equipment.</p>
<p>Use [[ARROW]] to find the documents. The rule behind each letter tells you where to look and when it applies.</p>
<ul><li>Display the current [[airworthiness certificate]] at the cabin or cockpit entrance, legible to passengers or crew.</li>
<li>Carry effective registration. A regular initial [[registration certificate]] normally runs seven years from the end of its issue month. A transfer of ownership ends it earlier.</li>
<li>Check [[FCC]] [[radio station license]] requirements for international flights, international radio communications or a compulsory installation.</li>
<li>Verify [[operating limitations]] in the current approved [[AFM]] or approved portions of the [[POH]], required markings and [[placards|Placard]].</li>
<li>Use the actual airplane’s current [[weight and balance]] data.</li></ul>`,
      body2: `<p><strong>Back to that autopilot.</strong> Check Section 9 in a standard POH for the applicable [[flight manual supplement]]. Read the installed unit’s limits and emergency procedures. A generic study handbook can leave those out. The maintenance logbooks usually stay on the ground. <span class="src">14 CFR 91.203, 91.9, 47.40, 47.41 · 47 CFR 87.18 · PHAK 9</span></p>`,
      viz: { type: "mnemo", opts: { set: "arrow" } },
      kdr: { k: "Location and expiration of required certificates.", d: "Locate the airworthiness and registration documents.", r: "Missing documents.", codes: ["PA.I.B.K1a", "PA.I.B.S1", "PA.I.B.K4"] } },
    { id: "insp", label: "AV1ATE · 14 CFR 91.409", title: "Required inspections (AV1ATE)",
      body: `<p><strong>Who supplied the airplane?</strong> Two pilots fly identical trainers with paid instructors. One brings their own airplane. The other pays a school that provides instruction and the airplane. For a typical trainer on annual inspections, the second operation triggers the 100-hour rule. Paying a CFI alone doesn’t.</p>
<p>Start with the records. An [[annual inspection]] normally covers 12 calendar months. Find the type of inspection, completion date, total [[time in service]], signature, certificate details and return-to-service decision. Check later entries too. <span class="src">14 CFR 43.11, 91.417</span></p>
<p>For passenger carriage for hire or paid instruction in an airplane the provider supplies, check for an annual or [[100-hour inspection]] within 100 hours in service. An annual can satisfy both. A routine 100-hour entry leaves the annual due date alone.</p>
<p>Up to 10 extra hours are allowed only en route to a place where that 100-hour inspection can be done. Count every excess hour against the next 100. The annual gets no such extension. A [[progressive inspection]] program has its own schedule. <span class="src">14 CFR 91.409(a)–(d)</span></p>`,
      viz: [{ type: "mnemo", opts: { set: "av1ate" } }, { type: "worked", opts: { example: "rg2/insp" } }],
      body2: `<p><strong>Match the equipment to the flight.</strong> Use [[AV1ATE]] as a reminder. A required [[ELT]] has a 12-calendar-month inspection and separate battery limits. A local training operation conducted entirely within 50 NM of the departure airport is one ELT exception. Verify the operation and equipment rules before relying on it.</p>
<p>Check the transponder test for use, including VFR. For IFR in controlled airspace also check the altimeters, static pressure systems and automatic pressure altitude reporting systems. Both test intervals are 24 calendar months, with certain work triggering earlier tests.</p>
<p>For IFR <strong>using VOR navigation</strong>, look for the receiver check within 30 days unless an approved procedure applies. Find the date, place, bearing error and signature. <span class="src">14 CFR 91.171, 91.207, 91.411, 91.413</span></p>`,
      kdr: { k: "Required inspections and logbook documentation.", d: "Verify the inspections are current.", r: "Flying an airplane with lapsed inspections.", codes: ["PA.I.B.K1b", "PA.I.B.S2", "PA.II.A.R2"] } },
  ],
};

export const reasoning = {
  "pic": {
    question: "Why read the statement above an inspector’s signature before you accept the airplane?",
    why: "An inspector signs both approvals and disapprovals. Find the actual determination and follow any discrepancy forward to its resolution. You still make a fresh check of the airplane before and during the flight.",
    change: "The entry approves the airplane. The yoke now catches at the same spot each time you turn it. How does that change your decision?",
    answer: "Stop and have the restriction resolved before flight. The owner or operator must maintain the airplane. As PIC you must determine it is safe for this flight.",
    find: "signed discrepancy list, return to service decision, who is responsible for airworthiness, PIC final authority",
    source: "14 CFR 43.11, 91.7, 91.403, 91.407",
  },
  "docs": {
    question: "Why could a placard and an approved supplement both matter for the same piece of equipment?",
    why: "At 26°F the covers in this example have to come off before flight. The placards put the temperature limit in sight. Supplement 4 for this 172S winterization kit specifies the limit and where to find the warnings on the covers and panel. Check the supplement for the actual installation.",
    change: "You know the number by heart, but a required placard is unreadable. Is recalling the limit enough?",
    answer: "Have the required placard restored before operating. The next pilot also needs the limit in the required location.",
    find: "required placards,AFM supplement,aircraft papers,ARROW documents,placard missing,documents on board,required aircraft documents,airworthiness paperwork,winterization kit,cowl inlet covers",
    source: "14 CFR 91.9 · C172S POH Sec 9 · Supplement 4, S4-4",
  },
  "insp": {
    question: "Why can two identical trainers, each with a paid instructor aboard, have different 100-hour requirements?",
    why: "On a normal annual inspection program, the school supplying both the trainer and paid instruction triggers the 100-hour rule. An owner hiring a CFI to teach in the owner’s own airplane doesn’t trigger it by that fact alone.",
    change: "The school’s trainer had its annual 60 hours ago. Does that inspection count for this flight?",
    answer: "Yes, if approved for return to service. An annual can satisfy the 100-hour requirement. A 100-hour inspection alone can’t replace an annual. Check the other records and the airplane’s condition too.",
    find: "rental inspection, aircraft supplied by owner, AV1ATE applicability, 100 hour rule",
    source: "14 CFR 91.409",
  },
  "insp/2": {
    question: "Why doesn’t the annual inspection buy 365 days from the exact signoff date?",
    why: "The interval is measured in calendar months. An April signoff normally covers the end of the following April. Check any separate hours-in-service limit before the flight.",
    change: "The annual is current. You used three extra hours getting to the shop for a required 100-hour inspection. How long can the next interval be?",
    answer: "There are 97 hours left on the next interval after the inspection. The three hours used en route count toward the next 100. Keep the annual on its separate calendar.",
    find: "annual due date, 10 hour extension, 100 hour inspection overflight, maintenance interval",
    source: "14 CFR 91.409(a)–(b)",
  },
};
