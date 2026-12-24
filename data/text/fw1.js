export default {
  sections: [
    { id: "start", label: "Before start · C172S POH 4", title: "Before-start checklist flow",
      first: { more: "Walk through the two Skyhawk panels", text: `You were about to start when your passenger needed help with a headset. Where were you? Pause. Go back to a point you know you completed and verify the affected section again. If in doubt, start the checklist over.` },
      body: `<p><strong>Read and do, or do and verify?</strong> With a read-and-do checklist, read each item, act and confirm the result. In a flow, work around the cockpit in the pattern you were taught, then use the checklist to verify the actual settings. Use the method specified for your airplane and operation. <span class="src">AFH 2</span></p>
<h3>Start with the people</h3>
<p>Complete the preflight and passenger briefing. Check seats and restraints. Rock each adjustable seat to check that it latched. If the pilot’s seat slides back at liftoff, the pilot can pull on the yoke and lose reach of the pedals. Test and set the brakes. <span class="src">C172S POH 4</span></p>
<h3>Follow the power and fuel</h3>
<p>Check the circuit breakers. Investigate a trip before going on. Switch off electrical equipment and the [[avionics master|Avionics master]] before cranking. The starter draws heavy current and can cause voltage transients. In the [[G1000]] NAV III version check both avionics switches, BUS 1 and BUS 2.</p>
<p>Two handles, two questions. <strong>Which tanks?</strong> [[Fuel selector]] on BOTH. <strong>Is the path open?</strong> [[Fuel shutoff valve]] pushed in. For a battery start with a warm engine, these checklists omit the cold prime. Always check the propeller area again just before cranking. <span class="src">C172S POH 4</span></p>
<h3>Watch the first indication</h3>
<p>After the engine catches, control RPM and check oil pressure promptly. The round-gauge example calls for pressure to <strong>start rising</strong> within 30 seconds in warm weather or about a minute in very cold weather. This NAV III checklist calls for a rise <strong>into the green</strong> in 30–60 seconds. If the required indication fails, shut down and investigate. <span class="src">C172S POH 4</span></p>
<p>Try the flow, then check your work against the checklist. Switch panels to find what changes.</p>
<p class="note cfi">These examples use the round-gauge 172S and the NAV III 172SPHBUS-04 checklist. Use the current handbook and checklist for the exact airplane you fly.</p>`,
      viz: [{ type: "startflow", opts: { flow: "bstart" } }, { type: "worked", opts: { example: "fw1/start" } }],
      kdr: { k: "Which checklist and panel match this airplane?", d: "Resume from a verified point after an interruption.", r: "A familiar flow can hide a missed switch or an unlocked seat.", codes: ["PA.II.B.K2", "PA.II.C.S2", "PA.II.B.S2"] } },
    { id: "sec", label: "Securing · C172S POH 4", title: "Securing the airplane after shutdown",
      body: `<p><strong>The propeller has stopped. What could still move, drain or cause damage?</strong> Work from the engine to the switches, then out to the wings.</p>
<p>Set the parking brake. The NAV III list also calls out throttle <code>IDLE</code> here. Turn off electrical equipment and avionics. A closed throttle leaves the engine running at idle. Pull the [[mixture]] to [[idle cutoff]] to stop fuel flow and let the engine stop. <span class="src">C172S POH 4</span></p>
<p>Turn the ignition OFF, then the master. On this NAV III, turn off the separate [[standby battery]] too. A faulty ground lead can leave a magneto live even with the key out. Keep clear of the propeller.</p>
<p>Install the [[control lock]] to restrain the ailerons and elevator. Select LEFT or RIGHT. On a slope, BOTH could let fuel move between tanks while parked. <span class="src">C172S POH 4, 7</span></p>
<p>Then tie it down or hangar it. Leave chains snug with a little give. A taut chain can strain the structure. Cinch ropes appropriately. Use the recommended covers, cowl plugs and external [[gust locks|Control lock]] for the conditions. Make every item easy to spot and remove on preflight. <span class="src">AFH 2</span></p>`,
      viz: { type: "startflow", opts: { flow: "secure" } },
      body2: `<p><strong>Before anyone walks away</strong>, keep passengers seated until the aircraft is secure and the propeller has stopped. Escort them along the safe ramp route, away from all propellers and moving traffic. Follow local gate, escort, locking and key procedures. Record any defect with the symptom, time and conditions, tell the operator and ensure it’s addressed before the next flight. <span class="src">AFH 2 · ACS PA.XII.A</span></p>
<details class="worked"><summary>Your passenger heads for the gate while you’re writing up a brake problem. What comes first?</summary>
<p>Keep the passenger with you. Once the airplane is secure, escort them along the designated route and follow the local gate procedure. Then make sure the next crew knows about the defect. Which report would help them investigate?</p>
<p>“Brakes seemed funny” leaves the next pilot guessing. “Left pedal felt soft on the last turn into parking at 1540 local. I needed more travel than on the first taxi check” gives the operator a symptom, timing and conditions without guessing at a diagnosis. Follow the operator’s reporting process. <span class="src">ACS PA.XII.A.R3–R4</span></p></details>`,
      kdr: { k: "Which loads remain when the master goes off?", d: "Secure the airplane, escort passengers and report defects.", r: "Rushing to leave can hide a live magneto or a draining standby battery.", codes: ["PA.XII.A.K1", "PA.XII.A.S3", "PA.XII.A.R1", "PA.XII.A.K2", "PA.XII.A.R3", "PA.XII.A.R4"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "start": {
    question: "Why can you still be short of fuel with both tanks full and the selector on BOTH?",
    why: "The selector chooses which tanks supply fuel. A separate shutoff controls the path to the engine. Read the actual position of each control. One correct setting cannot make up for a closed valve.",
    change: "The fuel path checks out. A lineman walks toward the nose after your warning call. Can you crank?",
    answer: "No. Hold the start and check the entire area again. People and equipment can move after you check, and someone wearing ear protection may never hear you.",
    find: "fuel selector vs shutoff,won't start,propeller area,clear prop,why both",
    source: "POH 4 · AFH 2",
  },
  "start/2": {
    question: "Why can you miss a step you know by heart?",
    why: "When you resume a familiar sequence, the next familiar sight can feel like a confirmation that you finished the previous steps. Check the actual airplane against the written list from a known point.",
    change: "You finished checking the seat, then moved it forward for a better view. Do you have to revisit that line?",
    answer: "Yes. Moving the seat changed what you verified. Check that it has latched again and that you can still use the controls fully. Recheck the restraints.",
    find: "lost my place,interrupted checklist,flow vs checklist,seat latch,do verify,read and do",
    source: "AFH 2 · POH 4",
  },
  "sec": {
    question: "Why could the engine keep running with the master off?",
    why: "The magnetos produce spark as the engine turns. In this Skyhawk, moving the mixture to idle cutoff stops the metered fuel. The ignition switch then grounds the magnetos and the master switches off the main electrical supply.",
    change: "The key is in your pocket. Is it safe to move a blade out of the way by hand?",
    answer: "Treat the propeller as live. A broken magneto ground lead can leave you with spark, and a cylinder may have enough mixture left to fire. Keep people clear.",
    find: "hot mag,ignition off,live prop,p lead,master off,mixture idle cutoff,airplane shutdown",
    source: "POH 4, 7 · AFH 2",
  },
};
