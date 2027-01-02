export default {
  sections: [
    { id: "start", label: "Checklists · AFH 1 · C172S POH 4", title: "How to use checklists and flows",
      body: `<p>A checklist is a memory aid that keeps critical items from being skipped. The FAA expects one for every phase of flight, from the preflight inspection through shutdown. There are two ways to use it. <span class="src">AFH 1</span></p>
<ul><li><strong>Read and do.</strong> Read one item, do it, confirm the result, then read the next. Use this while you’re learning and for anything unfamiliar.</li>
<li><strong>Do and verify.</strong> Work around the cockpit in a fixed pattern called a <strong>flow</strong>, then read the checklist to verify each setting. The flow saves time. The checklist afterward is what catches the item you missed.</li></ul>
<p>Either way, look at or touch the actual control as you check it. Saying “brakes set” from memory proves nothing. <span class="src">AFH 1, 2 · AC 120-71B</span></p>
<h3>When you’re interrupted</h3>
<p>Go back to the last item you know you completed, or restart the section if you’re unsure. A switch that happens to be in the right place doesn’t prove you did the steps before it. <span class="src">AC 120-71B §5.2.3</span></p>
<h3>Follow the power and fuel</h3>
<p>The order of a checklist has reasons behind it. On the 172S before-start list, people come first: finish the preflight and passenger briefing, lock the seats and belts, then test and set the brakes. A seat that slides back at liftoff can pull you away from the pedals. <span class="src">C172S POH 4 · 14 CFR 91.107</span></p>
<p>Next come the circuit breakers, electrical equipment and the [[avionics master|Avionics master]]. The avionics stay off during cranking because a sudden voltage change, called a <strong>voltage transient</strong>, can damage them. In a [[G1000]] Skyhawk that means both <code>BUS 1</code> and <code>BUS 2</code>. The primary display can be lit on standby power while both are off, so read the switches themselves.</p>
<p>Then the fuel: [[fuel selector|Fuel selector]] on BOTH and the separate [[fuel shutoff valve|Fuel shutoff valve]] pushed in. Each has its own line because either one can stop the fuel. The start itself follows the steps in <a href="/lesson/gl1/ground">Engine start and taxi</a>, including skipping the prime when the engine is warm. <span class="src">C172S POH 4</span></p>
<p class="note cfi">These examples follow the round-gauge and G1000 versions of the 172S handbook. Use the checklist for the airplane you fly.</p>`,
      viz: [{ type: "startflow", opts: { flow: "bstart" } }, { type: "worked", opts: { example: "fw1/start" } }],
      kdr: { k: "After an interruption, go back to the last item you know you completed, or restart the section if you’re unsure.", d: "You slide your seat forward one notch after buckling in. Which checks need another look?", r: "An unlocked pilot seat can slide back at liftoff and put the pedals out of reach.", codes: ["PA.II.B.K2", "PA.II.C.S2", "PA.II.B.S2"] } },
    { id: "sec", label: "Securing · C172S POH 4", title: "Securing the airplane after shutdown",
      body: `<p>Set the parking brake. On the G1000 checklist, switch the taxi light <code>OFF</code> and bring the throttle to <code>IDLE</code>. Turn off electrical equipment and avionics. A closed throttle leaves the engine idling. Pull the [[mixture]] to [[idle cutoff]] to stop fuel flow and wait for the engine and propeller to stop. <span class="src">172SIM p. 4-17 · 172SPHBUS-04 p. 4-22</span></p>
<p>Turn the ignition OFF, then the master. The G1000 version also has a separate [[standby battery]] to switch off. Keep clear of the propeller even with the key out, for the reason in <a href="/lesson/gl1/handprop">Propeller safety</a>.</p>
<p>Install the [[control lock]] to restrain the ailerons and elevator. Set the fuel selector to LEFT or RIGHT. On a slope, BOTH could let fuel move between tanks while parked. <span class="src">C172S POH 4, 7</span></p>
<p>Once everyone is safely clear, inspect the airplane and tie it down or hangar it. Leave a little slack in tie-down chains so they won’t strain the structure. Tie ropes snug. Fit the cover on the [[pitot tube]], which feeds the airspeed indicator, so insects and debris stay out. Add cowl plugs and an external [[gust lock|Control lock]] when conditions call for them. Every cover has to come off at the next preflight. <span class="src">AFH 2</span></p>`,
      viz: { type: "startflow", opts: { flow: "secure" } },
      body2: `<p><strong>Brief the exit before anyone gets out.</strong> Keep passengers seated until the airplane is secure and the propeller has stopped. Escort them along the safe ramp route, away from propellers and moving traffic.Then do a postflight walkaround and report any defect with the symptom, time and conditions. <span class="src">AFH 2 · ACS PA.XII.A</span></p>
<details class="worked"><summary>Your passenger heads for the gate while you’re writing up a brake problem. What comes first?</summary>
<p>Keep the passenger with you and escort them out first. Then write up the defect so the next crew knows about it.</p>
<p>“Brakes seemed funny” leaves the next pilot guessing. “Left pedal felt soft on the last turn into parking at 1540 local. I needed more travel than on the first taxi check” gives the operator a symptom, timing and conditions without guessing at a diagnosis. <span class="src">ACS PA.XII.A.R3–R4</span></p></details>`,
      kdr: { k: "In these Skyhawks, closing the throttle leaves the engine idling. Moving the mixture to idle cutoff stops fuel flow.", d: "Explain to a passenger why you wait for the propeller to stop and still walk clear of it.", r: "The G1000 version’s standby battery has its own switch. Leaving it armed after shutdown can drain the battery.", codes: ["PA.XII.A.K1", "PA.XII.A.S3", "PA.XII.A.R1", "PA.XII.A.K2", "PA.XII.A.R3", "PA.XII.A.R4"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "start": {
    question: "A pilot sets up the cockpit from memory in the same pattern every time. What is the written checklist for afterward?",
    why: "It verifies the work. A flow done from memory is quick, but one skipped switch feels exactly like a completed one. Reading each item and looking at the actual control catches the omission.",
    change: "You’re new to this airplane and don’t know a flow yet. How should you use the checklist?",
    answer: "Read and do. Read one item, perform it and confirm the result before moving to the next line.",
    find: "fuel selector vs shutoff,won’t start,propeller area,clear prop,why both,how to use a checklist,flow check,read and do,do and verify",
    source: "AFH 1 · C172S POH 4",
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
    why: "The magnetos make their own spark as the engine turns, so the master switch doesn’t affect them. The checklist stops the engine by pulling the mixture to idle cutoff, which cuts off its fuel. The ignition switch goes to OFF after that.",
    change: "The 172S ignition is off and the key is in your pocket. Is it safe to move a propeller blade out of the way by hand?",
    answer: "Treat the propeller as live. A broken magneto ground lead can leave you with spark, and a cylinder may have enough mixture left to fire. Keep people clear.",
    find: "hot mag,ignition off,live prop,p lead,master off,mixture idle cutoff,airplane shutdown",
    source: "POH 4, 7 · AFH 2",
  },
};
