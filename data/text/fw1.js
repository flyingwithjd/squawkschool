export default {
  sections: [
    { id: "start", label: "Before start · C172S POH 4", title: "Before-start checklist flow",
      first: { more: "Walk through the two Skyhawk panels", text: `Your passenger needed help with a headset in the middle of the before-start checklist. Go back to the last item you know you completed, or restart the section if you’re unsure. Verify each item against the airplane.` },
      body: `<p><strong>Read and do, or do and verify?</strong> With a read-and-do checklist, read each item, act and confirm the result. In a flow, work around the cockpit in the pattern you were taught, then use the checklist to verify the actual settings. Follow the method for your airplane and operation. After an interruption, Go back to the last item you know you completed, or restart the section if you’re unsure. <span class="src">AFH 1, 2 · AC 120-71B §5.2.3</span></p>
<h3>Start with the people</h3>
<p>Complete the preflight and passenger briefing. Show everyone how to fasten and release the restraints. Check the seat locks and belts. Rock each adjustable seat to verify it latched. If your seat slides back at liftoff, you can pull on the yoke and lose reach of the pedals. Test and set the brakes. <span class="src">C172S POH 4 · 14 CFR 91.107</span></p>
<h3>Follow the power and fuel</h3>
<p>Check the circuit breakers. If one has tripped, stop and find out why before proceeding. Switch off electrical equipment and the [[avionics master|Avionics master]] before cranking. The starter draws a lot of current. A sudden change in voltage can damage the radios and other avionics. You may hear that brief change called a <strong>voltage transient</strong>.</p>
<p><strong>Which tanks?</strong> Check the [[fuel selector|Fuel selector]] on BOTH. <strong>Is the path open?</strong> Verify the [[fuel shutoff valve|Fuel shutoff valve]] is pushed in.</p>
<p>Priming supplies fuel before cranking. For a battery start with a warm engine, both 172S checklists skip priming. The [[mixture]] still starts at [[idle cutoff]], pulled all the way out. Recheck that the propeller area is clear just before cranking. A person in hearing protection may have missed your warning call. <span class="src">172SIM pp. 4-11 to 4-12 · 172SPHBUS-04 pp. 4-11 to 4-12</span></p>
<h3>Watch the first indication</h3>
<p>As the engine starts, advance the mixture smoothly to rich. Control RPM and check oil pressure promptly. Both examples call for pressure to <strong>start rising</strong> within 30 seconds in warm weather or about a minute in very cold weather. The NAV III checklist also calls for a rise <strong>into the green</strong> in 30–60 seconds. If it’s warm and you see no pressure after 30 seconds, shut down and investigate. Don’t wait another 30 seconds for the green band. <span class="src">172SIM p. 4-20 · 172SPHBUS-04 pp. 4-13, 4-25</span></p>
<p>Before cranking, verify the single avionics master is off in the round-gauge 172S. In the [[G1000]] Skyhawk, verify both avionics bus switches, <code>BUS 1</code> and <code>BUS 2</code>, are off. Standby power can light the primary display with both switches off.</p>
<p class="note cfi">These examples use the round-gauge 172SIM Rev. 5 and the NAV III 172SPHBUS-04. Use the current handbook and checklist for the exact airplane you fly.</p>`,
      viz: [{ type: "startflow", opts: { flow: "bstart" } }, { type: "worked", opts: { example: "fw1/start" } }],
      kdr: { k: "After an interruption, Go back to the last item you know you completed, or restart the section if you’re unsure.", d: "You slide your seat forward one notch after buckling in. Which checks need another look?", r: "An unlocked pilot seat can slide back at liftoff and put the pedals out of reach.", codes: ["PA.II.B.K2", "PA.II.C.S2", "PA.II.B.S2"] } },
    { id: "sec", label: "Securing · C172S POH 4", title: "Securing the airplane after shutdown",
      body: `<p><strong>You’re parked and the engine is idling.</strong> Which control stops the engine? Which switches protect the batteries?</p>
<p>In this example the brakes are cool and dry. Set the parking brake. The NAV III checklist used here calls for the taxi light <code>OFF</code>, then throttle <code>IDLE</code>. Turn off electrical equipment and avionics. A closed throttle leaves the engine idling. Pull the [[mixture]] to [[idle cutoff]] to stop fuel flow and wait for the engine and propeller to stop. <span class="src">172SIM p. 4-17 · 172SPHBUS-04 p. 4-22</span></p>
<p>Turn the ignition OFF, then the master. On the Nav III Skyhawk, the G1000 replaces the round gauges with screens. This example has a GFC 700 autopilot and a separate [[standby battery]]. The shutdown checklist calls for switching that battery off too. A faulty ground lead can leave a magneto live even with the key out. Keep clear of the propeller.</p>
<p>Install the [[control lock]] to restrain the ailerons and elevator. Set the fuel selector to LEFT or RIGHT. On a slope, BOTH could let fuel move between tanks while parked. <span class="src">C172S POH 4, 7</span></p>
<p>Once everyone is safely clear, inspect the airplane and tie it down or hangar it. Leave a little slack in tie-down chains so they won’t strain the structure. Secure ropes as directed for the airplane. Use the recommended pitot cover, cowl plugs and external [[gust locks|Control lock]] for the conditions. Check that every cover and lock is off at the next preflight. <span class="src">AFH 2</span></p>`,
      viz: { type: "startflow", opts: { flow: "secure" } },
      body2: `<p><strong>Brief the exit before anyone gets out.</strong> Keep passengers seated until the airplane is secure and the propeller has stopped. Escort them along the safe ramp route, away from propellers and moving traffic. Follow local gate, locking and key procedures. Report any defect to the operator with the symptom, time and conditions. Make sure it’s addressed before the next flight. <span class="src">AFH 2 · ACS PA.XII.A</span></p>
<details class="worked"><summary>Your passenger heads for the gate while you’re writing up a brake problem. What comes first?</summary>
<p>Keep the passenger with you. Once the airplane is secure, escort them along the designated route and follow the local gate procedure. Then make sure the next crew knows about the defect. Which report would help them investigate?</p>
<p>“Brakes seemed funny” leaves the next pilot guessing. “Left pedal felt soft on the last turn into parking at 1540 local. I needed more travel than on the first taxi check” gives the operator a symptom, timing and conditions without guessing at a diagnosis. Follow the operator’s reporting process. <span class="src">ACS PA.XII.A.R3–R4</span></p></details>`,
      kdr: { k: "In these Skyhawks, closing the throttle leaves the engine idling. Moving the mixture to idle cutoff stops fuel flow.", d: "Explain to a passenger why you wait for the propeller to stop and still walk clear of it.", r: "This NAV III’s standby battery has its own switch. Leaving it armed after shutdown can drain the battery.", codes: ["PA.XII.A.K1", "PA.XII.A.S3", "PA.XII.A.R1", "PA.XII.A.K2", "PA.XII.A.R3", "PA.XII.A.R4"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "start": {
    question: "Why might a 172S engine get no fuel even with both tanks full and the selector on BOTH?",
    why: "The separate fuel shutoff valve could be closed. The selector chooses which tanks supply fuel, and the shutoff controls the shared path to the engine. Read the actual position of each control. One correct setting cannot make up for a closed valve.",
    change: "The fuel path checks out. A ramp worker walks toward the nose after your warning call. Can you crank?",
    answer: "No. Hold the start and check the entire area again. People and equipment can move after you check, and someone wearing ear protection may never hear you.",
    find: "fuel selector vs shutoff,won't start,propeller area,clear prop,why both",
    source: "POH 4 · AFH 2",
  },
  "start/2": {
    question: "You pause the before-start checklist to help with a headset. When you look back, the avionics are off. How do you know whether you checked the seat locks?",
    why: "You can’t tell from the avionics switch. Go back to the last item you know you completed, or restart the section if you’re unsure. A switch in its usual position can make it feel as if you finished the earlier steps, so check each item on the written list against the airplane.",
    change: "You checked that your seat was locked, then slid it forward for a better view. What do you need to check again before starting the engine?",
    answer: "Make sure the seat has latched in its new position. Check that you can still move the controls through their full travel and that your belt and shoulder harness fit.",
    find: "lost my place,interrupted checklist,flow vs checklist,seat latch,do verify,read and do",
    source: "AFH 2 · POH 4 · AC 120-71B §5.2.3",
  },
  "sec": {
    question: "Why could a 172S engine keep running after you switch the electrical master off?",
    why: "The magnetos produce spark as the engine turns. In this Skyhawk, moving the mixture to idle cutoff stops the metered fuel. Moving the ignition switch to OFF normally grounds the magnetos. The master controls the main electrical supply.",
    change: "The 172S ignition is off and the key is in your pocket. Is it safe to move a propeller blade out of the way by hand?",
    answer: "Treat the propeller as live. A broken magneto ground lead can leave you with spark, and a cylinder may have enough mixture left to fire. Keep people clear.",
    find: "hot mag,ignition off,live prop,p lead,master off,mixture idle cutoff,airplane shutdown",
    source: "POH 4, 7 · AFH 2",
  },
};
