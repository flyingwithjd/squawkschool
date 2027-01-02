import rev from "../lessons/rev/em2.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "em2-01": ["During an engine fire in flight in the example 172S, you’ve moved the mixture to idle cutoff. What happens next to the fuel supply?","Close the fuel shutoff valve, then switch the pump off","Switch the pump off and leave the fuel shutoff valve open","Both 172S checklists close the valve before turning off the electric pump. The valve isolates fuel from the tanks. Keep flying, follow the fire procedure and plan the forced landing.","172SIM §3 · 172SPHBUS-04 §3"],
  "em2-05": ["You’ve switched off the standby battery and master for an electrical fire in a Nav III 172S. The fire is still burning. What does this checklist call for at the cabin vents?","Close the vents to limit drafts","Open the vents to clear smoke","Close the vents and turn cabin heat and air off. After extinguisher use, ventilate when you’re sure the fire is out. The engine fire procedure allows opening vents as needed, so identify which fire you’re dealing with.","172SPHBUS-04 §3 p. 3-11"],
  "em2-09": ["In the NAV III example the main battery shows a sustained charge of +45 amps in cruise. The HIGH VOLTS message is absent. Which procedure applies?","High voltage or excessive charging","Low voltage with the engine above idle","The high-voltage checklist also applies when M BATT is charging at more than 40 amps. Either indication is sufficient. Follow this panel’s checklist for isolating the alternator and reducing the electrical load.","172SPHBUS-04 §3 p. 3-17"],
  "em2-21": ["With the alternator offline, shedding loads changes M BATT from −20 to −10 amps. What can you conclude from those readings?","The main battery is discharging at half the earlier rate","Half the main battery’s stored charge is still available","Amps tell you how fast charge is leaving. Available time also depends on the battery’s initial charge, condition and future loads. Communicate early and plan a timely landing while you still have power.","172SPHBUS-04 §3, 7"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "em2-01": ["A round-gauge 172S develops an engine fire in cruise with the mixture already leaned. What further change starts the procedure, and why?","Move the mixture fully to idle cutoff. A leaned engine still gets fuel. Close the fuel shutoff valve, switch off the auxiliary pump and continue the fire procedure toward a forced landing."],
  "em2-02": ["A round-gauge 172S is gliding at 90 KIAS with flaps up. At the in-flight engine fire checklist’s airspeed step, what change is called for?","Increase by 10 knots to 100 KIAS. If the fire persists at that speed, the procedure calls for a further increase within limits to find airflow that stops combustion."],
  "em2-03": ["During a ground start fire in a Nav III 172S, the engine catches and the flames disappear. What takes the place of taxiing out?","Run at 1,800 RPM for a few minutes, then shut down and have the airplane inspected for damage. Smooth running can’t rule out heat damage to wiring or other components."],
  "em2-04": ["A Nav III 172S has a fire during start on the ramp and the engine hasn’t caught. How do the throttle and mixture settings support continued cranking?","Full throttle opens the air passage while idle cutoff stops metering fuel. Cranking helps draw accumulated fuel and flames into the engine. Continue the failed-start checklist through shutdown and evacuation.","172SPHBUS-04 §§3, 7 · 172SIM §3"],
  "em2-05": ["A pilot knows the round-gauge 172S electrical fire procedure. What extra step comes before master OFF in a Nav III 172S, and why?","Switch the standby battery OFF first, then the master OFF. An armed standby battery could keep essential circuits energized after the master goes off. Continue the electrical fire checklist."],
  "em2-06": ["During a Nav III 172S electrical fire, a passenger wants fresh air to clear the smell. What risk does opening an overhead vent create?","A draft could feed the fire behind the panel. Close the vents and turn cabin heat and air off as directed. Ventilate only once you’re certain the fire is out."],
  "em2-07": ["Smoke thins after an extinguisher discharge during a Nav III 172S electrical fire. Is the improving view enough to start ventilating?","An improving view alone isn’t enough. Insulation can still burn out of sight, and fresh airflow could fan it. Ventilate as directed once you’re sure the fire is completely out."],
  "em2-08": ["The landing light breaker tripped during a Nav III 172S electrical fire. With the fire out and power essential to reach the nearest suitable field, is one reset appropriate?","Leave the breaker open and plan without that light. Resetting it could send current through damaged wiring and rekindle the fire. Follow the restoration procedure and land as soon as possible.","172SPHBUS-04 §§3, 7 · AFH 18"],
  "em2-09": ["A Nav III 172S shows HIGH VOLTS in cruise with M BATT at +3 A. Does the small charging current change which procedure applies?","Use the high-voltage or excessive charging procedure immediately. Either HIGH VOLTS or a main battery charge above 40 A is enough. This procedure starts with the alternator side of the master OFF."],
  "em2-10": ["In a Nav III 172S on standby power alone, COM 1 works. How can you tell whether COM 2 also has power?","Trace both radios on this airplane’s electrical diagram. COM 1 draws from the essential bus. COM 2 needs avionics bus 2, which the standby battery can’t supply.","172SPHBUS-04 §§3, 7 · PHAK 7"],
  "em2-11": ["In a Nav III 172S, LOW VOLTS appears at idle, stays on at 1,000 RPM and clears at run-up speed. How does that affect departure?","Stay on the ground. The warning persisted at the specified 1,000 RPM check. Even though it cleared later, this procedure requires an electrical system inspection by authorized maintenance personnel before flight."],
  "em2-12": ["With the alternator offline in a Nav III 172S, a pilot expects the standby battery to extend the flaps on final. How should the plan change?","Allow for a no-flap landing. The motor needs electrical bus 1, which standby power can’t supply. On the main battery alone, delay that heavy load until landing is assured.","172SPHBUS-04 §§3, 7"],
  "em2-15": ["After a 172S engine fire appears out, a runway is just beyond glide range and a suitable pasture is reachable. Where should the pilot aim?","Commit to the pasture and leave the engine shut down. A restart to reach the runway could feed a hidden fire or ignite fuel on a hot surface."],
  "em2-13": ["During an engine fire in a Nav III 172S in flight, the mixture is at idle cutoff, fuel shutoff closed and auxiliary pump off. How do the next three items handle electricity and cabin airflow?","Switch the master OFF, open cabin vents as needed, then turn cabin heat and air OFF. The separate vents allow airflow while the heat and air controls stay off. Continue toward a forced landing."],
  "em2-14": ["During a Nav III 172S electrical fire, standby battery and master are off. What sequence takes you from the cabin airflow controls through the avionics switches?","Close the vents and turn cabin heat and air off to limit drafts. Use the extinguisher if available, then switch off avionics buses 1 and 2. Continue the checklist, leaving the magnetos alone."],
  "em2-17": ["A failed cold start after heavy priming leaves fuel on the ramp under a Nav III 172S. What needs to happen before another attempt?","Keep the engine off. Get help moving the airplane clear and handling the spill. Fuel collected in the exhaust can ignite during cranking and send a flame from the tailpipe into the puddle."],
  "em2-18": ["In a round-gauge 172S, an engine fire persists at 100 KIAS. Why might the next airspeed step put a distant field out of reach?","Increasing glide speed within limits may create airflow that won’t sustain the fire. The faster glide can also cost more height per mile. Recheck the landing area and continue without restarting."],
  "em2-19": ["The round-gauge 172S panel goes dark during the electrical fire checklist. Why can the engine keep running, and which switch should stay untouched?","The engine drives its own magnetos, which supply spark independently of the battery. Leave the ignition switch alone. Turning it off would normally stop the engine."],
  "em2-20": ["A Nav III 172S in cruise shows LOW VOLTS and M BATT −12 A. Which way is current flowing, and why is the radio still receiving?","The main battery is supplying 12 amps to the electrical system. Stored energy can keep the radio working while the battery drains. Follow the higher-RPM low-voltage procedure now."],
  "em2-21": ["At night a Nav III 172S is on battery power alone. With home 35 minutes beyond a ridge and a suitable airport in sight, where would you land?","Use the suitable airport in sight. The battery could run down en route, costing you lights and radios over high terrain in the dark. Conserve power as the checklist directs.","AFH 18 · 172SPHBUS-04 §§3, 7"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["gl9/fire","emergflow","Cutting off the fuel supply",["em2-01"],{"initial":{"case":"Cowling"}}],
  ["gl9/fire","emergflow","Airspeed during an engine fire",["em2-02"],{"initial":{"case":"Cowling"}}],
  ["gl9/fire","emergflow","Isolating both power sources",["em2-05"],{"initial":{"case":"Panel"}}],
  ["gl9/fire","emergflow","Cabin air during a panel fire",["em2-06"],{"initial":{"case":"Panel"}}],
  ["gl9/fire","emergflow","When to ventilate",["em2-07"],{"initial":{"case":"Panel"}}],
  ["gl9/fire","emergflow","Restoring essential power",["em2-08"],{"initial":{"case":"Panel"}}],
  ["em2/chg","bus-feed","What stays on?",["em2-10","em2-12"]],
  ["em2/chg","worked","The 1,000 RPM check",["em2-11"],{"initial":3}],
  ["gl9/fire","emergflow","Landing after an engine fire",["em2-15"],{"initial":{"case":"Cowling"}}],
  ["gl9/fire","emergflow","Electrical fire in the Nav III",["em2-14"],{"initial":{"case":"Panel"}}],
  ["gl9/fire","emergflow","If the engine fire persists",["em2-18"],{"initial":{"case":"Cowling"}}],
  ["em2/chg","worked","Battery current in cruise",["em2-20"],{"initial":0}],
  ["gl15/emerg","emergflow","Losing electrical power at night",["em2-21"],{"initial":{"case":"Low volts"}}],
];

applyPractice({ comparisons, entries, situations }, rev);
