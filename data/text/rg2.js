export default {
  sections: [
    { id: "pic", label: "PIC · 14 CFR 91.3, 91.7", title: "Pilot in command: final authority",
      body: `<p>The pilot in command is directly responsible for the flight and is its final authority. In an in-flight emergency requiring immediate action you may deviate from Part 91 only as far as the emergency requires. If the FAA requests a written report of the deviation, you must provide one. <span class="src">14 CFR 91.3</span></p>
<p>You decide whether the airplane is in condition for safe flight, and you discontinue the flight when it isn't. A signed annual doesn't make that decision for you. <span class="src">14 CFR 91.7</span></p>`,
      kdr: { k: "Pilot-in-command responsibilities.", d: "Determine the airplane is airworthy.", r: "Accepting an unairworthy airplane.", codes: ["PA.I.B.K1e", "PA.I.B.S2", "PA.II.A.K2"] } },
    { id: "docs", label: "Documents · ARROW", title: "Required aircraft documents (ARROW)",
      body: `<p>You find a handbook for the right model in the seat pocket, but the panel has a different autopilot. Use <strong>ARROW</strong> to check what belongs aboard this trainer.</p>
<ul><li>Display the current [[airworthiness certificate]] at the cabin or cockpit entrance where passengers or crew can read it.</li>
<li>Carry the current [[registration certificate]]. Initial registration normally expires seven years after the end of the issue month.</li>
<li>Check [[FCC]] [[radio station license]] requirements for international flights, international communications or a compulsory radio installation.</li>
<li>Verify [[operating limitations]] in the current approved [[AFM]] or approved portions of the [[POH]], required markings and [[placards|Placard]].</li>
<li>Use current [[weight and balance]] data for the actual airplane.</li></ul>
<p><strong>Back to that autopilot.</strong> Match the manual to the airplane’s serial number and revisions. Look in Section 9 of a standard POH for the applicable [[flight manual supplement]] and read the installed unit’s limits and emergency procedures. A generic study handbook won’t establish those. Maintenance logs usually stay on the ground. <span class="src">14 CFR 91.203, 91.9, 47.40 · 47 CFR 87.18 · PHAK 9</span></p>`,
      viz: { type: "mnemo", opts: { set: "arrow" } },
      kdr: { k: "Location and expiration of required certificates.", d: "Locate the airworthiness and registration documents.", r: "Missing documents.", codes: ["PA.I.B.K1a", "PA.I.B.S1", "PA.I.B.K4"] } },
    { id: "insp", label: "Inspections · AV1ATE", title: "Required inspections (AV1ATE)",
      body: `<p><strong>Who supplied the airplane?</strong> Two pilots fly identical trainers with paid instructors. One brings their own airplane. The other pays a school that provides instruction and the airplane. For a typical trainer on annual inspections, the second operation triggers the 100-hour rule. Paying a CFI alone doesn’t.</p>
<p>Start with the records. An annual is normally due within 12 calendar months. For passenger carriage for hire or flight instruction for hire in an aircraft the instructor or school provides, check the 100 hours in service as well. An annual can satisfy the 100-hour requirement. A 100-hour inspection alone cannot replace an annual. <span class="src">14 CFR 91.409(a)–(c)</span></p>
<p>An extension of up to 10 hours applies only en route to a place where the 100-hour inspection can be done. Count that extra time toward the next 100 hours. This allowance does not extend the annual.</p>
<p><strong>Progressive inspections</strong> are an alternative under §91.409(d). A qualifying program spreads the work across scheduled inspections that cover the entire aircraft within each 12 calendar months. Check the program and its records before relying on it.</p>`,
      viz: [{ type: "mnemo", opts: { set: "av1ate" } }, { type: "worked", opts: { example: "rg2/insp" } }],
      body2: `<p><strong>Match the equipment to the flight.</strong> AV1ATE is a reminder to check applicability. For a typical trainer, check the ELT inspection (12 calendar months) and transponder test for use (24 calendar months). Check battery dates and maintenance since the last test too.</p>
<p>For IFR in controlled airspace, check the altimeter, static system and automatic pressure altitude reporting system (24 calendar months). For IFR using VOR navigation, verify the applicable VOR check, normally within 30 days. Ask your instructor to show you the actual records. <span class="src">14 CFR 91.171, 91.207, 91.411, 91.413</span></p>`,
      kdr: { k: "Required inspections and logbook documentation.", d: "Verify the inspections are current.", r: "Flying an airplane with lapsed inspections.", codes: ["PA.I.B.K1b", "PA.I.B.S2", "PA.II.A.R2"] } },
  ],
};
