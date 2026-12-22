export default {
  sections: [
    { id: "eng", label: "Engine fire · C172S POH 3", title: "Engine fire in flight",
      body: `<p><strong>The engine is on fire in flight.</strong> Keep control and choose a reachable landing area. Unlike an ordinary power loss, restoring fuel could feed the fire. In these 172S examples the mixture goes to idle cutoff, the fuel shutoff closes and the auxiliary pump goes off.</p>
<p>Why <strong>100 KIAS</strong> in this procedure? If the fire persists, the checklist calls for more glide speed within limits to try to change the air and fuel mix around the fire so it can no longer burn. That can cost glide distance. Keep checking the landing site. Even if the fire appears out, continue to a forced landing without a restart. <span class="src">172SIM §3 · 172SPHBUS-04 §3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["efire"] } },
      body2: `<p><strong>During a start on the ground</strong>, excess priming can leave fuel in the exhaust and on the ramp. An exhaust flame could ignite the spilled fuel. With a puddle present, stop and get help moving the airplane clear before any further attempt.</p>
<p>If there is a <strong>fire during start</strong>, the Nav III 172S procedure begins with continued cranking. Follow the branch that matches what happens next.</p>
<ul><li><strong>It starts.</strong> The checklist calls for a few minutes at 1,800 RPM, then shutdown and a damage inspection.</li>
<li><strong>It fails to start.</strong> The failed-start branch uses full throttle and idle cutoff with continued cranking. Follow the complete checklist to secure the airplane, evacuate and address the fire.</li></ul>
<p>Rehearse both branches of the <a href="#/procedures/startfire">fire during start checklist</a>. Check the sequence for your airplane with your instructor. <span class="src">172SPHBUS-04 §3</span></p>`,
      kdr: { k: "Engine fire in flight and during start.", d: "Identify the situation and use its checklist.", r: "Reintroducing fuel after an engine fire.", codes: ["PA.IX.C.K3", "PA.IX.C.S1", "PA.IX.C.R1"] } },
    { id: "elec", label: "Electrical fire · C172S POH 3", title: "Electrical fire in flight",
      body: `<p><strong>You smell burning insulation behind the panel.</strong> Keep flying. Use the electrical fire procedure for the installed system. In the G1000 example, switching off the master alone could leave the standby battery feeding the essential bus. That’s why this checklist starts with standby battery OFF, then master OFF. The round-gauge example starts with the master.</p>
<p>Look at two other clues. Closing vents, air and heat limits drafts that could feed the fire. The ignition switch stays out of the electrical shutdown because the magnetos produce their own spark. Compare the two panels in the exercise. <span class="src">172SIM §3, 7 · 172SPHBUS-04 §3, 7</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["elfire"] } },
      body2: `<p><strong>Only after confirming the fire is out</strong> does the checklist call for ventilation. A second decision follows. Is electrical power necessary to reach the nearest suitable airport or landing area?</p>
<p>If so, follow that panel’s restoration procedure. Leave any open breaker open. Resetting one can feed a damaged circuit again. Compare <a href="#/procedures/elfire">leaving power off and restoring it</a>. <span class="src">172SIM §3 · 172SPHBUS-04 §3</span></p>`,
      kdr: { k: "Electrical malfunctions and fire.", d: "Complete the checklist.", r: "Startle response.", codes: ["PA.IX.C.K2a", "PA.IX.C.K3", "PA.IX.C.S2", "PA.IX.C.R4"] } },
    { id: "chg", label: "Charging · C172S POH 3", title: "Is the battery charging?",
      body: `<p><strong>The radio still works. Where is its power coming from?</strong> In the Nav III example, <strong>[[M BUS|Bus bar]]</strong> shows main bus voltage. <strong>[[M BATT|Ammeter]]</strong> shows current entering (+) or leaving (−) the main battery. Look for the direction of the arrow as you change the situation. Standby circuits are omitted from this drawing. <span class="src">172SPHBUS-04 §7</span></p>
<p>At idle on the ground the alternator can fall behind demand. A warning that clears at the handbook’s 1,000 RPM ground check means something different from a continuing low-voltage indication at cruise power. In flight, maintain control, use the correct checklist and plan for a landing as soon as practical. Smoke or a burning smell calls for the applicable fire procedure. <span class="src">AFH 18 · 172SPHBUS-04 §3</span></p>`,
      viz: { type: "worked", opts: { example: "em2/chg" } },
      body2: `<p><strong>What might you lose next?</strong> Communicate while power remains. Reduce loads as directed and account for lighting, pitot heat and the electric flap motor. Standby power supports only certain equipment. Use the aircraft’s distribution diagram to see which radios and instruments it can supply.</p>
<p>Compare <a href="#/procedures/lowvolts">low voltage</a> with <a href="#/procedures/highcharge">excessive charging</a>. In this Nav III example, a bus above 32 V triggers HIGH VOLTS. The high-voltage checklist also applies for a main battery charge above 40 A. These thresholds depend on the installation. <a href="#/lesson/gl2/elec">Change the load</a> and watch the [[ammeter]]. <span class="src">172SPHBUS-04 §3, 7 · PHAK 7</span></p>`,
      kdr: { k: "Electrical malfunction.", d: "Respond to annunciators.", r: "Task prioritization.", codes: ["PA.IX.C.K2a", "PA.IX.C.S1", "PA.IX.C.R2"] } },
  ],
};

export const reasoning = {
  "eng": {
    question: "Why commit to a forced landing if the engine fire seems to be out?",
    why: "The fire may have stopped because you cut off the fuel supply. A restart could feed the same leak or hot area again. Continue flying toward the landing area.",
    change: "A fire starts while cranking on the ground. The engine catches. Does the in-flight instruction to avoid restarting tell you what to do next?",
    answer: "Use the fire during start checklist. In the Nav III example, the engine-starts branch calls for 1,800 RPM for a few minutes, then shutdown and inspection for damage. Don’t resume the normal start flow.",
    find: "engine fire, fire during start, cranking, puddle, 100 KIAS, 1800 RPM, forced landing, restart",
    source: "172SPHBUS-04 §3",
  },
  "elec": {
    question: "How could wiring still be powered with both halves of the master off?",
    why: "In the example G1000 installation the standby battery can feed essential equipment independently. The electrical fire checklist isolates that supply first. The magnetos make their own ignition power.",
    change: "After confirming the fire is out, you can reach the nearest suitable field without electrical power. Should you restore the radios to make a routine call?",
    answer: "Leave power off in this example. The checklist has a separate restoration branch only if electricity is necessary to reach a suitable landing area. Reconnecting a faulty circuit could bring the fire back.",
    find: "electrical fire, insulation, standby battery switch, magnetos, cabin vents, open circuit breaker, restore power",
    source: "172SPHBUS-04 §3, 7",
  },
  "chg": {
    question: "How can the radio keep working when the alternator has stopped?",
    why: "Stored energy can still feed the bus. A negative main battery current shows the battery supplying power. Compare voltage, current and engine RPM to distinguish a charging fault from high demand at idle.",
    change: "You switch off some loads and the current goes from −14 A to −8 A. Has the battery begun charging? Is the radio guaranteed to last until landing?",
    answer: "Neither follows. The discharge rate fell by 6 A, but it is still a discharge. Current alone can’t tell you the remaining energy. Plan for equipment loss and follow the applicable checklist.",
    find: "low volts, high volts, electrical load shedding, M BUS, M BATT, negative ammeter, alternator failure, battery endurance",
    source: "172SPHBUS-04 §3, 7 · PHAK 7",
  },
};
