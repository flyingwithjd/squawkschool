import rev from "../lessons/rev/em2.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "em2-01": {
    "Master switch to OFF": "The master controls electrical power. Fuel can still reach a hot engine compartment with the master off. Start with mixture at idle cutoff, close the fuel shutoff and continue the engine fire checklist through a forced landing.",
    "Fuel selector valve to BOTH": "Selecting BOTH allows fuel from either tank to feed the system. A fire calls for stopping that supply. Move the mixture to idle cutoff, close the shutoff and continue the checklist. Leave the engine off."
  },
  "em2-02": {
    "68 KIAS": "The 68 KIAS figure comes from the maximum glide chart. During an engine fire the checklist calls for 100 KIAS initially. Keep checking your landing site because that faster glide can shorten your reach.",
    "70 KIAS": "The 70 KIAS target applies to the flaps-up landing without power. Earlier, while fighting the engine fire, the airspeed step starts at 100 KIAS to change the airflow around the fire.",
    "65 KIAS": "The 65 KIAS landing speed assumes flaps down. After the fire checklist turns the master off, electric flaps may be unavailable. The fire procedure specifies 100 KIAS before any further increase within limits."
  },
  "em2-03": {
    "Use the normal idle check and resume the preflight flow": "The engine may run despite fire damage. Since it started, this Nav III checklist calls for 1,800 RPM for a few minutes, followed by shutdown and inspection before considering another flight.",
    "Cut the mixture first, then continue cranking": "Continued cranking at idle cutoff belongs to the branch where the engine fails to start. Here it caught. The Nav III procedure calls for 1,800 RPM for a few minutes, then shutdown and a damage inspection."
  },
  "em2-04": {
    "Throttle at idle, mixture full rich": "Cranking can draw flames and pooled fuel into the engine. Since it hasn’t started, open the throttle fully and pull the mixture to idle cutoff while continuing to crank. Follow the remaining shutdown and evacuation steps.",
    "Throttle full, mixture full rich": "Full throttle admits air, while a rich mixture could add fuel to the fire. Use full throttle with the mixture at idle cutoff as cranking continues. Complete the failed-start fire procedure, including evacuation."
  },
  "em2-05": {
    "Master OFF, then standby battery OFF": "The round-gauge checklist starts with the master. In this Nav III, an armed standby battery could take over when main power disappears. Turn the standby battery off first, then the master, and continue the electrical fire checklist.",
    "Avionics OFF, then standby battery OFF": "The avionics switches control selected circuits. Other wiring could still have power. Isolate the standby battery first, then switch off the master. The avionics switches come later in this Nav III fire procedure.",
    "Master OFF, then both avionics buses OFF": "The master and both avionics switches can all be off while the standby battery feeds essential equipment. Use the Nav III electrical fire sequence, starting with standby battery OFF and then master OFF."
  },
  "em2-06": {
    "Clear smoke before using the extinguisher": "Closing the vents limits the fresh air that could fan the fire. Clearing smoke comes later, after using the extinguisher and making sure the fire is completely out.",
    "Disconnect power to the cabin fan": "The master and any standby battery switch isolate electrical power. Closing the vents, heat and air controls limits drafts that could feed burning material even after the circuit is dead."
  },
  "em2-07": {
    "The visible smoke is getting thinner": "Smoke can thin while material behind the panel still smolders. Fresh airflow could bring the flames back. Make sure the fire is completely out before opening the vents.",
    "The master switch is in the OFF position": "Turning the master off can remove the source of heat while insulation that already caught fire keeps burning. Verify the fire is out before introducing outside air.",
    "The aircraft is on final approach": "A fire can still be burning when you turn final. Before letting fresh air into the cabin, make sure the fire is completely out so the draft can’t feed it."
  },
  "em2-08": {
    "Reset it once": "Even one reset can reconnect a circuit that overheated. The electrical fire checklist calls for leaving the breaker open. Follow the restoration steps for your panel and land as soon as possible.",
    "Reset it after both buses come on": "Restoring power to the buses can bring other equipment back while the damaged circuit stays isolated. Leave the tripped breaker open to avoid another fire and continue to the nearest suitable landing area.",
    "Hold it in while testing its equipment": "Holding the breaker in could keep feeding the very fault that started the fire. Leave it open and accept the loss of that equipment. Use the panel’s restoration procedure and land as soon as possible."
  },
  "em2-09": {
    "Low voltage at higher RPM": "Cruise RPM matters when diagnosing LOW VOLTS. Here 32.4 V exceeds the Nav III warning threshold of 32 V. Use the high-voltage checklist, which starts by switching off the alternator side of the master.",
    "Alternator check at ground idle": "The idle check addresses low alternator output at low RPM. This bus is 0.4 V above the high-voltage threshold in cruise. Follow the high-voltage checklist, reduce electrical loads as directed and plan a prompt landing."
  },
  "em2-10": {
    "The total number of radios installed in the panel": "Two radios side by side can draw from different buses. In the Nav III example, the distribution diagram shows COM 1 on the essential bus and COM 2 on avionics bus 2.",
    "The capacity printed on the main battery": "The amp-hour rating describes stored charge under specified conditions. To see which radios the standby battery can actually power, trace the connections from the essential bus on the airplane’s wiring diagram."
  },
  "em2-11": {
    "Depart and check the voltage again after climb": "A warning at idle may clear as the alternator turns faster. On this Nav III, if LOW VOLTS stays on at 1,000 RPM, authorized maintenance personnel must inspect the electrical system before flight.",
    "Depart if the standby supply passes its test": "A successful standby test checks the backup supply. It leaves the charging problem unresolved. With LOW VOLTS still on at 1,000 RPM, this Nav III needs an electrical inspection by authorized maintenance personnel before flight."
  },
  "em2-12": {
    "The drive belt powers the flap system": "The belt drives the alternator. The flap motor draws heavily from electrical bus 1 while it runs. With the main battery supplying that bus, save flap extension until you’re sure you can land.",
    "The flap lever isolates the alternator": "The alternator is already off. Moving the flap lever starts a motor that draws heavily on the main battery. Wait until landing is assured because the standby battery can’t run that motor."
  },
  "em2-15": {
    "Attempt a restart once the smoke clears": "The smoke may have cleared because cutting off fuel starved the fire. A restart could feed it again. Leave the engine off and continue to a forced landing.",
    "Restart at idle to check engine operation": "Even an idle test puts fuel back into a hot engine compartment that may still be damaged. The 172S fire procedure rules out a restart. Concentrate on landing without power."
  },
  "em2-13": {
    "Mixture · Idle cutoff": "Pull the mixture fully out to idle cutoff. That immediately stops metered fuel to the engine. The next two fuel steps isolate the supply. Continue toward a forced landing even if the flames disappear.",
    "Fuel shutoff · Pull to OFF": "Pull the fuel shutoff fully out to OFF. Mixture cutoff acts at the engine. This separate valve also blocks the path from the tanks to a possible leak farther downstream.",
    "Auxiliary fuel pump · OFF": "Switch the electric fuel pump off. Closing the shutoff valve blocks fuel downstream while the pump itself can still run. This finishes the three fuel steps before you address electrical power.",
    "Master · OFF": "Switch off both sides of the master after cutting off the fuel. Expect to lose powered equipment, including the electric flaps. Account for that as you plan the forced landing.",
    "Cabin vents · Open as needed": "Open the cabin vents as needed. The Nav III engine fire procedure treats those vents separately from cabin heat and air, which both go off next. Continue the fire checklist without attempting a restart."
  },
  "em2-14": {
    "Standby battery · OFF": "Switch the standby battery off first. Left armed, it can keep the essential bus powered when the master goes off. A damaged circuit could then keep heating.",
    "Master · OFF": "Switch off both sides of the master next. Disconnecting the standby battery still leaves the main battery and alternator available to feed a fault. Continue the electrical fire procedure promptly.",
    "Cabin vents · Close": "Close the cabin vents. Removing electrical power can stop the original heating while ignited material keeps burning. Limiting drafts helps keep fresh air from feeding the fire.",
    "Cabin heat and air · Both off": "Turn cabin heat and cabin air off to stop drafts through those outlets as well. Wait until you’re sure the fire is completely out before using outside air to clear smoke.",
    "Fire extinguisher · Activate if available": "Use the extinguisher if available. Isolating power and stopping drafts may leave burning material behind. Both avionics buses go off next. Confirm the fire is out before ventilating."
  },
  "em2-17": {
    "A spark from the starter reaching the fuel tank": "The fuel at risk is already on the pavement. Excess fuel in the exhaust can ignite during cranking and send flame out the tailpipe. Get help moving the airplane clear before another attempt.",
    "A backfire igniting fuel in the wing vents": "Overpriming can leave fuel in two places that matter here, the exhaust and the pavement below. A tailpipe flame can reach the puddle. Keep the engine off and get help moving clear of the spill."
  },
  "em2-18": {
    "Gain more gliding distance to reach an airport": "The faster glide may actually cost range. If fire persists, the procedure increases speed within limits to find airflow that won’t sustain combustion. Keep a landing site in reach and continue the forced landing.",
    "Keep the propeller turning to help restart the engine": "A restart could feed the fire again. Increasing glide speed within limits aims to change the air and fuel mixture around the flames until it won’t burn. Keep the engine shut down and land without power.",
    "Build airspeed for the final approach to the field": "The checklist uses extra airflow to try to extinguish the fire under the cowling. A faster glide may cost range, so stay within airspeed limits and keep checking that you can reach the forced-landing site."
  },
  "em2-19": {
    "Avionics master": "The avionics master has its own OFF step just after the extinguisher. Leave the ignition switch alone so the engine-driven magnetos can keep supplying spark while you isolate electrical equipment.",
    "Pitot heat switch": "Pitot heat draws electrical power and goes off with the other loads. The magnetos generate their own ignition energy. Leave the ignition switch in place to keep the engine running.",
    "Navigation light switch": "Switching off the navigation lights removes one electrical load. Switching off the ignition would disable the engine’s magnetos and normally stop the engine. Leave the ignition switch alone."
  },
  "em2-20": {
    "+2 A": "Positive current means the main battery is charging. At −8 A it’s supplying power, so the radio can still work. Use the higher-RPM low-voltage checklist. If the warning persists, reduce loads as directed and land as soon as practical.",
    "0 A": "Zero shows no net current into or out of the main battery. At −8 A it’s supplying 8 amps. Use the cruise low-voltage procedure now and plan for the radio to quit as the battery drains."
  },
  "em2-21": {
    "How long it took the battery to recharge after start": "The time the battery took to recharge on the ground can’t predict its endurance under today’s load. Conserve power as directed and choose a suitable field you can reach safely even if the radios quit.",
    "How far you can continue on the fuel still aboard": "You could have hours of fuel and lose essential lights or radios much sooner. Follow the electrical checklist, reduce loads as directed and plan a timely landing that accounts for weather and possible equipment loss."
  }
};

export default applyFeedback(notes, rev);
