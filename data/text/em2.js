export default {
  sections: [
    { id: "eng", label: "Chair flying · C172S POH 3", title: "Engine fire in flight",
      body: `<p>Cut off the fuel first: mixture, shutoff, pump. Then master off, which also disables the electric flaps. Descend at 100 KIAS. If the fire keeps burning, go faster, within limits, to find an airflow that won’t sustain it. Extra speed costs glide distance. Finish with a forced landing and no restart (<a href="/lesson/gl9/fire">why</a>). <span class="src">172SIM §3 · 172SPHBUS-04 §3</span></p>
<p>On the GFC 700 panel, open the cabin vents as needed and turn cabin heat and air off. This unit rehearses the 172S checklists. In another airplane, use its handbook.</p>`,
      viz: { type: "chairfly", opts: { drills: ["efire"] } },
      body2: `<p><strong>Fire during start.</strong> Keep cranking. <span class="src">172SPHBUS-04 §3</span></p>
<ul>
<li><strong>Engine starts:</strong> 1,800 RPM for a few minutes, then shut down and inspect.</li>
<li><strong>Engine doesn’t start:</strong> throttle full, mixture idle cutoff, keep cranking, then secure and evacuate.</li>
</ul>
<p>Overpriming can leave a fuel puddle that a tailpipe flame could ignite, so move the airplane before trying again. Rehearse both branches of the <a href="/procedures/startfire">fire during start checklist</a>.</p>`,
      kdr: { k: "After an engine fire in flight, the 172S checklist calls for a forced landing without a restart.", d: "Why might a faster glide help extinguish the fire yet cost you a distant landing site?", r: "Returning fuel to a hot engine compartment can reignite a fire that seemed to be out.", codes: ["PA.IX.C.K3", "PA.IX.C.S1", "PA.IX.C.R1"] } },
    { id: "elec", label: "Chair flying · C172S POH 3", title: "Electrical fire in flight",
      body: `<p>Remove every electrical source: master off, preceded by standby battery off on the G1000. Close the vents to starve drafts. Leave the ignition on, since the magnetos make their own spark. <span class="src">AFH 18-9 to 18-10 · 172SIM §3, 7 · 172SPHBUS-04 §3, 7</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["elfire"] } },
      body2: `<p>Turn off the other electrical switches except ignition, and confirm the fire is out before ventilating. Restore power only if you need it to reach a landing area, and never reset a tripped breaker. Compare <a href="/procedures/elfire">leaving power off and restoring it</a>. <span class="src">172SIM §3 · 172SPHBUS-04 §3</span></p>`,
      kdr: { k: "The 172S NAV III standby battery can power essential circuits with the master off.", d: "During an electrical fire, which switch comes first in a round-gauge 172S? What changes in a Nav III 172S with GFC 700 and a standby battery?", r: "Resetting a tripped breaker after a fire can send current back into damaged wiring.", codes: ["PA.IX.C.K2a", "PA.IX.C.K3", "PA.IX.C.S2", "PA.IX.C.R4"] } },
    { id: "chg", label: "Chair flying · C172S POH 3", title: "Charging system failures",
      body: `<p>On the G1000 172S, <strong>[[M BUS|Bus bar]]</strong> is main bus voltage, normally about 28 V. <strong>[[M BATT|Ammeter]]</strong> is main battery current: positive charging, negative discharging. <span class="src">172SPHBUS-04 §7</span></p>
<p><strong>At idle on the ground,</strong> the alternator may not keep up. Raise RPM to 1,000. If LOW VOLTS stays on, don’t fly until maintenance inspects the system.</p>
<p><strong>In flight,</strong> try one reset: <span class="src">AFH 18 · 172SPHBUS-04 pp. 3-19 to 3-20</span></p>
<ol>
<li>Alternator side of the master off.</li>
<li>ALT FIELD breaker in.</li>
<li>Master on.</li>
<li>Confirm LOW VOLTS is out, at least 27.5 V, and the battery charging.</li>
</ol>`,
      viz: [{ type: "worked", opts: { example: "em2/chg" } }, { type: "bus-feed" }],
      body2: `<p><strong>If it stays on,</strong> switch the alternator off, shed the listed loads and land as soon as practical. Tell ATC early. Hold off on flaps until landing is assured.</p>
<p><strong>Why does the switch order matter?</strong> Tune <code>COM 1</code> and <code>NAV 1</code> and select them on the audio panel before turning avionics BUS 2 off. If <code>COM 2</code> and <code>NAV 2</code> are still selected when BUS 2 goes off, you can’t tune the radios. You also lose <code>COM 2</code>, the transponder, the autopilot and the multifunction display. In cloud, leave BUS 2 on. <span class="src">172SPHBUS-04 pp. 3-19 to 3-20</span></p>
<p>When the main battery fades, the standby battery runs the essential bus, including <code>COM 1</code>, for at least 30 minutes. It can’t power the flaps or transponder. The airplane’s wiring diagram shows what stays on. <span class="src">172SPHBUS-04 p. 3-38 · Fig 7-7 sheet 2</span></p>
<p><strong>Too much charge.</strong> For HIGH VOLTS (above 32 V) or more than 40 A of charge, switch the alternator off and shed loads the same way. Compare the <a href="/procedures/lowvolts">low voltage</a> and <a href="/procedures/highcharge">excessive charging</a> checklists, or <a href="/lesson/gl2/elec">experiment with the</a> [[ammeter]]. <span class="src">172SPHBUS-04 §3, 7 · PHAK 7</span></p>`,
      kdr: { k: "On the 172S NAV III, a negative M BATT reading means current is leaving the main battery.", d: "In a Nav III 172S, M BATT changes from −14 A to −8 A. How much less current is the main battery supplying?", r: "A working COM 1 can be misleading. Standby power alone can’t run the flap motor.", codes: ["PA.IX.C.K2a", "PA.IX.C.S1", "PA.IX.C.R2"] } },
  ],
};

export const reasoning = {
  "eng": {
    question: "Flames appear at the cowling in cruise. Which control do you move first?",
    why: "The mixture, to idle cutoff. Stopping the fuel supply is the fastest way to starve an engine fire. The fuel shutoff and auxiliary pump follow.",
    change: "A fire starts while you’re cranking a Nav III 172S on the ground. The engine catches. Which part of the fire checklist applies?",
    answer: "The engine-starts branch: run at 1,800 RPM for a few minutes, then shut down and have the airplane inspected.",
    find: "engine fire, fire during start, cranking, puddle, 100 KIAS, 1800 RPM, forced landing, restart",
    source: "172SPHBUS-04 §3",
  },
  "elec": {
    question: "You smell burning insulation in a 172S. Which switch do you reach for first?",
    why: "The master on a round-gauge panel. On a G1000 panel, the standby battery comes first and then the master, because the standby battery can keep essential circuits powered on its own.",
    change: "The electrical fire is out and you can reach a nearby airport without power. What do you do with the electrical system?",
    answer: "Leave it off and land. The checklist restores power only when it’s needed to reach a landing area, and re-energizing a damaged circuit could restart the fire.",
    find: "electrical fire, insulation, standby battery switch, magnetos, cabin vents, open circuit breaker, restore power",
    source: "172SPHBUS-04 §3, 7",
  },
  "chg/2": {
    question: "On a Nav III 172S in clear air, why can COM 1 still have power after both avionics buses go off?",
    why: "COM 1 is on the essential bus. The audio panel and COM 2 are on avionics bus 2, which is why you set up COM 1 and NAV 1 first.",
    change: "Only the standby battery is powering a G1000 172S. How will you configure for landing?",
    answer: "Plan a no-flap landing. The standby battery feeds only the essential bus, and the flap motor is on electrical bus 1.",
    find: "COM 1 MIC, NAV 1, audio panel, avionics bus 2, essential bus, standby battery, flap motor, load shedding",
    source: "172SPHBUS-04 §3 pp. 3-19 to 3-20, 3-38 · Fig 7-7, sheet 2",
  },
  "chg": {
    question: "In cruise, LOW VOLTS appears and M BATT reads −14 A. What is powering the radios?",
    why: "The main battery. A negative M BATT reading means current is flowing out of it, so the alternator isn’t carrying the load.",
    change: "After shedding loads in a G1000 172S, M BATT goes from −14 A to −8 A. What has changed?",
    answer: "The drain dropped by 6 A, but the battery is still discharging at 8 A. Charging hasn’t recovered, so continue to a landing.",
    find: "low volts, high volts, electrical load shedding, M BUS, M BATT, negative ammeter, alternator failure, battery endurance",
    source: "172SPHBUS-04 §3, 7 · PHAK 7",
  },
};
