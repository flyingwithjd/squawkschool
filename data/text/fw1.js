export default {
  sections: [
    { id: "start", label: "Before start · C172S POH 4", title: "Before-start checklist flow",
      body: `<p>Before Starting Engine sets up the cockpit: preflight and passenger briefing done, seats locked, brakes set, breakers in, electrical equipment and the [[avionics master|Avionics master]] off, [[fuel selector]] BOTH and [[fuel shutoff valve|Fuel shutoff valve]] ON. The avionics stay off during start to prevent possible damage. (In the [[G1000]] 172S the avionics switch has two halves, BUS 1 and BUS 2.) <span class="src">C172S POH 4</span></p>
<p><strong>What will you check as soon as the engine catches?</strong> Look for oil pressure. In this 172S, shut down and investigate if there is no indication within 30 seconds in warm weather or about a minute in very cold weather. Check the limits in your own handbook. <span class="src">C172S POH 4</span></p>
<p>Try the flow, then check your work against the checklist. If interrupted, stop and recheck the affected section before going on. <span class="src">AFH 2</span></p>
<p class="note cfi">Steps follow the round-gauge Cessna 172S POH. Flying a G1000 (NAV III) 172S? Use the Panel switch: its checklist names the avionics as BUS 1 and 2 and adds the standby battery. Your airplane's checklist may differ.</p>`,
      viz: [{ type: "startflow", opts: { flow: "bstart" } }, { type: "worked", opts: { example: "fw1/start" } }],
      kdr: { k: "Use of appropriate checklists.", d: "Complete the appropriate checklist.", r: "Checklist usage.", codes: ["PA.II.B.K2", "PA.II.C.S2", "PA.II.B.S2"] } },
    { id: "sec", label: "Securing · C172S POH 4", title: "Securing the airplane after shutdown",
      body: `<p>Shut down in order: parking brake set, electrical equipment and avionics off, [[mixture]] to [[idle cutoff]] to stop the engine, then the ignition switch and master off (in the [[G1000]] 172S, also the [[standby battery]]). Install the [[control lock]] and set the fuel selector to LEFT or RIGHT to prevent crossfeeding. <span class="src">C172S POH 4</span></p>
<p>Then tie it down or hangar it. Chains don't stretch, so leave them snug but not taut, letting the airplane move a little without straining the structure; ropes can be cinched to the tiedown rings. Pitot tube covers, cowl inlet covers, rudder [[gust locks|Control lock]] and propeller locks add protection. <span class="src">AFH 2</span></p>
<p class="note cfi">Steps follow the round-gauge Cessna 172S POH. Flying a G1000 (NAV III) 172S? Use the Panel switch: its checklist names the avionics as BUS 1 and 2 and adds the standby battery. Your airplane's checklist may differ.</p>`,
      viz: { type: "startflow", opts: { flow: "secure" } },
      body2: `<p><strong>Before anyone walks away</strong>, keep passengers seated until the aircraft is secure and the propeller has stopped. Escort them along the safe ramp route, away from all propellers and moving traffic. Follow local gate, escort, locking and key procedures. Record any defect with the symptom, time and conditions, tell the operator and ensure it’s addressed before the next flight. <span class="src">AFH 2 · ACS PA.XII.A</span></p>`,
      kdr: { k: "Shutdown, securing and postflight.", d: "Complete the securing checklist.", r: "Activities and distractions.", codes: ["PA.XII.A.K1", "PA.XII.A.S3", "PA.XII.A.R1", "PA.XII.A.K2", "PA.XII.A.R3", "PA.XII.A.R4"] } },
  ],
};
