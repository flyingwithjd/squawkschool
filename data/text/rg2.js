export default {
  sections: [
    { id: "pic", label: "PIC · 14 CFR 91.3, 91.7", title: "Pilot in command: final authority",
      body: `<p>The pilot in command is directly responsible for the flight and is its final authority. In an emergency that needs immediate action, you may deviate from any Part 91 rule as needed; the FAA may ask for a written report. <span class="src">14 CFR 91.3</span></p>
<p>You decide whether the airplane is in condition for safe flight, and you discontinue the flight when it isn't. A signed annual doesn't make that decision for you. <span class="src">14 CFR 91.7</span></p>`,
      kdr: { k: "Pilot-in-command responsibilities.", d: "Determine the airplane is airworthy.", r: "Accepting an unairworthy airplane.", codes: ["PA.I.B.K1e", "PA.I.B.S2", "PA.II.A.K2"] } },
    { id: "docs", label: "Documents · ARROW", title: "Required aircraft documents (ARROW)",
      body: `<p>ARROW lists what must be on board. Read what each letter stands for and the rule behind it. <span class="src">14 CFR 91.203, 91.9; PHAK Ch 9</span></p>
<p>ARROW stands for: the [[Airworthiness certificate]], displayed at the cabin or cockpit entrance where passengers or crew can read it; the [[Registration certificate]], which is valid 7 years from the last day of the month it was issued; the [[radio station license|Radio station license]], an [[FCC]] license to check for international flights or communications and compulsory installations; the operating limitations, which are the approved flight manual or POH plus the markings and [[placards|Placard]]; and [[Weight and balance]] data. The maintenance logbooks are not on the list. <span class="src">14 CFR 91.203, 91.9, 47.40; 47 CFR 87.18; PHAK Ch 9</span></p>`,
      viz: { type: "mnemo", opts: { set: "arrow" } },
      kdr: { k: "Location and expiration of required certificates.", d: "Locate the airworthiness and registration documents.", r: "Missing documents.", codes: ["PA.I.B.K1a", "PA.I.B.S1", "PA.I.B.K4"] } },
    { id: "insp", label: "Inspections · AV1ATE", title: "Required inspections (AV1ATE)",
      body: `<p><strong>Who supplied the airplane?</strong> Two pilots fly identical trainers with paid instructors. One brings their own airplane. The other pays a school that provides instruction and the airplane. For a typical trainer on annual inspections, the second operation triggers the 100-hour rule. Paying a CFI alone doesn’t.</p>
<p>Start with the records. An annual is normally due within 12 calendar months. For passenger carriage for hire or flight instruction for hire in an aircraft the instructor or school provides, check the 100 hours in service as well. An annual can satisfy the 100-hour requirement. A 100-hour inspection alone cannot replace an annual. <span class="src">14 CFR 91.409(a)–(c)</span></p>
<p>An extension of up to 10 hours applies only en route to a place where the 100-hour inspection can be done. Count that extra time toward the next 100 hours. This allowance does not extend the annual.</p>`,
      viz: [{ type: "mnemo", opts: { set: "av1ate" } }, { type: "worked", opts: { example: "rg2/insp" } }],
      body2: `<p><strong>Match the equipment to the flight.</strong> AV1ATE is a reminder to check applicability. For a typical trainer, check the ELT inspection (12 calendar months) and transponder test for use (24 calendar months). Check battery dates and maintenance since the last test too.</p>
<p>For IFR in controlled airspace, check the altimeter, static system and automatic pressure altitude reporting system (24 calendar months). For IFR using VOR navigation, verify the applicable VOR check, normally within 30 days. Ask your instructor to show you the actual records. <span class="src">14 CFR 91.171, 91.207, 91.411, 91.413</span></p>`,
      kdr: { k: "Required inspections and logbook documentation.", d: "Verify the inspections are current.", r: "Flying an airplane with lapsed inspections.", codes: ["PA.I.B.K1b", "PA.I.B.S2", "PA.II.A.R2"] } },
  ],
};
