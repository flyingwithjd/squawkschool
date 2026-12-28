export default {
  sections: [
    { id: "eng", label: "Engine fire · C172S POH 3", title: "Engine fire in flight",
      body: `<p><strong>The engine is on fire in flight.</strong> Keep control and choose a reachable landing area. Fuel flowing into a hot engine compartment can keep the fire burning. In both 172S examples the mixture goes to idle cutoff, the fuel shutoff closes and the auxiliary pump goes off. The master goes off next. Plan for the loss of powered equipment, including the electric flaps.</p>
<p>The NAV III engine fire checklist calls for opening cabin vents as needed and turning cabin heat and air off. Compare that with the closed vents on the electrical fire checklist.</p>
<p><strong>Why 100 KIAS?</strong> That’s the airspeed step for this fire. If the fire persists, the checklist calls for increasing glide speed within limits. The aim is to change the air and fuel mixture around the fire until it can no longer burn. The extra speed can cost glide distance. Keep checking the landing site. Even if the fire appears out, continue to a forced landing without a restart. <span class="src">172SIM §3 · 172SPHBUS-04 §3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["efire"] } },
      body2: `<p><strong>Fuel on the ramp after a failed start?</strong> Excess priming can leave fuel in the exhaust and on the ramp. A flame from the tailpipe could ignite the spill. Stop and get help moving the airplane clear before another start attempt.</p>
<p>If there is a <strong>fire during start</strong>, the Nav III 172S procedure begins with continued cranking. Follow the branch that matches what happens next.</p>
<ul><li><strong>It starts.</strong> The checklist calls for a few minutes at 1,800 RPM, then shutdown and a damage inspection.</li>
<li><strong>It fails to start.</strong> The failed-start branch uses full throttle and idle cutoff with continued cranking. Follow the complete checklist to secure the airplane, evacuate and address the fire.</li></ul>
<p>Rehearse both branches of the <a href="/procedures/startfire">fire during start checklist</a>. Check the sequence for your airplane with your instructor. <span class="src">172SPHBUS-04 §3</span></p>`,
      kdr: { k: "After an engine fire in flight, the 172S checklist calls for a forced landing without a restart.", d: "Why might a faster glide help extinguish the fire yet cost you a distant landing site?", r: "Returning fuel to a hot engine compartment can reignite a fire that seemed to be out.", codes: ["PA.IX.C.K3", "PA.IX.C.S1", "PA.IX.C.R1"] } },
    { id: "elec", label: "Electrical fire · C172S POH 3", title: "Electrical fire in flight",
      body: `<p><strong>You smell burning insulation behind the panel.</strong> Keep control, start the electrical fire procedure for your airplane and plan to land as soon as possible. In the G1000 example, switching off the master alone could leave the standby battery feeding the essential bus. That’s why this checklist starts with standby battery OFF, then master OFF. The round-gauge example starts with the master.</p>
<p>For an electrical fire, close the vents, cabin air and heat to limit drafts that could feed the fire. Follow the extinguisher and switch steps for your panel. Why leave the ignition alone? The magnetos produce their own spark. Compare the two panels in the exercise. <span class="src">AFH 18-9 to 18-10 · 172SIM §3, 7 · 172SPHBUS-04 §3, 7</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["elfire"] } },
      body2: `<p><strong>Confirm the fire is out before ventilating.</strong> Then ask whether electrical power is necessary to reach the nearest suitable airport or landing area.</p>
<p>If so, follow that panel’s restoration procedure. Leave any open breaker open. Resetting one can feed a damaged circuit again. Compare <a href="/procedures/elfire">leaving power off and restoring it</a>. <span class="src">172SIM §3 · 172SPHBUS-04 §3</span></p>`,
      kdr: { k: "The 172S NAV III standby battery can power essential circuits with the master off.", d: "Which switch comes first on each 172S electrical fire checklist? Explain the difference.", r: "Resetting a tripped breaker after a fire can send current back into damaged wiring.", codes: ["PA.IX.C.K2a", "PA.IX.C.K3", "PA.IX.C.S2", "PA.IX.C.R4"] } },
    { id: "chg", label: "Charging · C172S POH 3", title: "Is the battery charging?",
      body: `<p><strong>The radio still works. Where is its power coming from?</strong> In the Nav III example, <strong>[[M BUS|Bus bar]]</strong> shows main bus voltage. <strong>[[M BATT|Ammeter]]</strong> shows current entering (+) or leaving (−) the main battery. Look for the direction of the arrow as you change the situation. The battery current view leaves out the standby circuits. <span class="src">172SPHBUS-04 §7</span></p>
<p><strong>At idle on the ground</strong>, the alternator may fall behind demand. This Nav III checklist calls for a check at 1,000 RPM if LOW VOLTS appears below that speed. If the warning stays on at 1,000 RPM, stay on the ground. Authorized maintenance personnel must inspect the electrical system before flight.</p>
<p><strong>At cruise power</strong>, use the higher-RPM checklist. A continuing warning calls for immediate load reduction as directed and landing as soon as practical. Smoke or a burning smell calls for the applicable fire procedure. <span class="src">AFH 18 · 172SPHBUS-04 pp. 3-19 to 3-20</span></p>`,
      viz: [{ type: "worked", opts: { example: "em2/chg" } }, { type: "bus-feed" }],
      body2: `<p><strong>What might you lose next?</strong> Communicate while power remains. Account for lights, pitot heat and radios. The flap motor draws heavily from electrical bus 1 while it runs. On the main battery alone, wait until you’re sure you can land before extending flaps. The standby battery can feed the essential bus, which powers <code>COM 1</code>. It can’t run the flaps. <span class="src">172SPHBUS-04 p. 3-38 · Fig 7-7 sheet 2</span></p>
<p><strong>Why does the switch order matter?</strong> In the NAV III example, the load reduction checklist calls for tuning the first communication and navigation radios to the active frequencies. Select <code>COM 1 MIC</code> and <code>NAV 1</code> on the audio panel before the step for avionics BUS 2. Turning that bus off too soon can leave you unable to tune the radios. This checklist calls for keeping BUS 2 on in clouds. <span class="src">172SPHBUS-04 pp. 3-19 to 3-20</span></p>
<p>Compare <a href="/procedures/lowvolts">low voltage</a> with <a href="/procedures/highcharge">excessive charging</a>. In this Nav III example, a bus above 32 V triggers HIGH VOLTS. The high-voltage checklist also applies for a main battery charge above 40 A. These thresholds depend on the installation. <a href="/lesson/gl2/elec">Change the load</a> and watch the [[ammeter]]. <span class="src">172SPHBUS-04 §3, 7 · PHAK 7</span></p>`,
      kdr: { k: "On the 172S NAV III, a negative M BATT reading means current is leaving the main battery.", d: "Compare −14 A with −8 A. How much less current is the battery supplying?", r: "A working COM 1 can be misleading. Standby power alone can’t run the flap motor.", codes: ["PA.IX.C.K2a", "PA.IX.C.S1", "PA.IX.C.R2"] } },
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
  "chg/2": {
    question: "In clear air, why can COM 1 still have power after both avionics buses go off?",
    why: "In this NAV III, COM 1 has a feed from the essential bus. The audio panel and COM 2 draw from avionics bus 2. The checklist has you set up COM 1 and NAV 1 while the panel still has power.",
    change: "Now only the standby battery is supplying power. COM 1 still works. Can you count on electric flaps for landing?",
    answer: "No. The standby battery feeds only the essential bus. The flap motor needs electrical bus 1. Plan for a landing without flaps if that power is gone.",
    find: "COM 1 MIC, NAV 1, audio panel, avionics bus 2, essential bus, standby battery, flap motor, load shedding",
    source: "172SPHBUS-04 §3 pp. 3-19 to 3-20, 3-38 · Fig 7-7, sheet 2"
  },
  "chg": {
    question: "How can the radio keep working when the alternator has stopped?",
    why: "Stored energy can still feed the bus. A negative main battery current shows the battery supplying power. Compare voltage, current and engine RPM to distinguish a charging fault from high demand at idle.",
    change: "You switch off some loads and the current goes from −14 A to −8 A. Has the battery begun charging? Is the radio guaranteed to last until landing?",
    answer: "The battery is still supplying 8 A. You reduced the drain by 6 A. The ammeter can’t tell you how much charge remains or how long the radio will work. Plan for equipment loss and follow the applicable checklist.",
    find: "low volts, high volts, electrical load shedding, M BUS, M BATT, negative ammeter, alternator failure, battery endurance",
    source: "172SPHBUS-04 §3, 7 · PHAK 7",
  },
};
