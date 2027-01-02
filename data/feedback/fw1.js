import rev from "../lessons/rev/fw1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fw1-01": {
    "Preflight inspection · COMPLETE": "Start by confirming the preflight inspection is complete. The remaining cabin checks prepare you to start the engine, so catch any unfinished walkaround items first.",
    "Passenger briefing · COMPLETE": "The passenger briefing follows the preflight. Talk passengers through what they need to do, then verify their seat and belt adjustments before moving on to the airplane’s controls.",
    "Seats and seat belts · ADJUST and LOCK": "After the briefing, check seats and restraints, including the locks. A sliding seat can change your reach to the controls. Secure it before testing and setting the brakes.",
    "Brakes · TEST and SET": "Once everyone is secured, test and set the brakes. This verifies you can hold the airplane in place before the checklist turns your attention to the circuit breakers."
  },
  "fw1-02": {
    "To keep the alternator from charging": "The alternator has its own controls. Switching off the avionics takes sensitive equipment off the bus during start, when a sudden voltage change could damage it.",
    "To isolate the standby battery": "This item protects the radios and other avionics from voltage changes during cranking. Check the installed panel’s start procedure for any separate battery checks."
  },
  "fw1-03": {
    "Selector BOTH, shutoff pulled out": "Follow the fuel past the selector. BOTH connects the two wing tanks to the supply system, but pulling the separate shutoff closes the path to the engine. Verify it’s pushed fully in.",
    "Selector LEFT, shutoff pushed in": "The shutoff is open, but LEFT feeds from just one wing tank. That’s a setting you might find after parking. Before starting this 172S, verify BOTH and the shutoff fully in."
  },
  "fw1-04": {
    "The driver acknowledges your warning with a wave": "A wave accounts for the driver. Where’s the hose? Can you see everyone who got out of the truck? Hold the start until you’ve checked that people and equipment are clear.",
    "You call “Clear prop!” and hear no reply": "A worker wearing hearing protection might miss the call. The truck changed the scene, so look again before cranking. If you can’t verify the propeller area is clear, wait."
  },
  "fw1-05": {
    "Raise the RPM until the needle moves": "Higher RPM risks more damage if the engine lacks lubrication. With no pressure showing after about a minute in very cold weather, shut down this 172S now and find out why.",
    "Continue at idle until oil temperature rises": "Shut down and investigate now. Oil temperature can take longer to rise, but the pressure needle on this panel should have started moving by about a minute even in very cold weather."
  },
  "fw1-06": {
    "Setting the mixture to idle cutoff before cranking": "Start with the mixture at idle cutoff even when warm. Skip the pump and mixture steps that would briefly add fuel before cranking. That extra prime could flood the engine.",
    "Advancing the mixture as the engine catches": "Priming adds fuel before cranking. Advancing the mixture as the engine starts supplies fuel to keep it running. Skip the prime on this warm start and still advance smoothly to rich as it catches.",
    "Checking for oil pressure after the start": "A warm engine still needs lubrication right away. Check for oil pressure after every start. The steps you skip here are the pump and mixture movements used to prime the engine."
  },
  "fw1-07": {
    "Either 10° or 20° based on weight": "On this model 20° is outside the normal takeoff range. The Nav III checklist allows 0° through 10° for a normal takeoff and lists 10° as preferred.",
    "Flaps up for every normal takeoff": "Flaps up is one permitted setting. The range extends through 10°, and this Nav III handbook prefers 10° for a normal takeoff. Match the procedure to the airplane and takeoff you briefed."
  },
  "fw1-08": {
    "45 KIAS": "At 45 KIAS you’re still 10 knots short of the normal takeoff cue in this 172S. With the takeoff progressing normally, start lifting the nosewheel smoothly at 55 KIAS.",
    "65 KIAS": "Waiting for 65 puts you 10 knots past the checklist cue. Begin lifting the nosewheel at 55 KIAS. The airplane can leave the runway a little later as it accelerates.",
    "70 KIAS": "On page 4-18, 70 KIAS is the low end of the later climb range. Look one line earlier for the elevator cue. Start raising the nosewheel at 55 KIAS."
  },
  "fw1-09": {
    "Wing flaps · 0°–10°": "Confirm takeoff flaps first, 0° through 10° in this example. Before flying, review the different climb ranges on pages 4-3 and 4-18 with your instructor and the airplane’s approved handbook.",
    "Apply takeoff power with mixture set for conditions": "With flaps set, takeoff power and the correct mixture come before the nosewheel speed check. For actual flight, resolve the difference between the climb ranges on pages 4-3 and 4-18 with your instructor.",
    "Lift the nosewheel at 55 KIAS": "Lift the nosewheel at 55 KIAS in this example. The climb target comes later. Check the differing climb ranges on pages 4-3 and 4-18 against the airplane’s handbook with your instructor before flying.",
    "Establish the normal climb at 70–80 KIAS": "After lifting the nosewheel, establish the 70–80 KIAS climb on page 4-18 before retracting takeoff flaps at a safe altitude. Page 4-3 gives 75–85 KIAS. Resolve the difference with your instructor before flying."
  },
  "fw1-10": {
    "LEFT": "LEFT is one way to leave the selector when parked to prevent fuel transfer. For landing this 172S, check that the handle points to BOTH so either tank can feed the engine.",
    "RIGHT": "In flight, this 172S reserves RIGHT for level cruise. Verify BOTH for descent and check again before landing so either wing tank can supply fuel.",
    "The fuller tank": "Selecting the fuller tank can help correct an imbalance in level cruise. For landing, the 172S checklist calls for BOTH. Check the handle even if the two gauges read the same."
  },
  "fw1-11": {
    "Full flaps. With flaps up it’s 60–70 KIAS.": "Pair the lower range with full flaps. Both ends drop by 5 knots, from 65–75 KIAS with flaps up to 60–70 KIAS with full flaps on this normal approach.",
    "Either setting. The range changes only for short fields.": "At 68 KIAS you’d be inside both normal approach ranges, but 75 is outside the full-flap range. Brief 65–75 KIAS flaps up and 60–70 KIAS full flaps."
  },
  "fw1-12": {
    "Up": "Raising all the flaps at once can cost lift close to the runway. This 172S calls for full power, an initial reduction to 20° and a climb at 60 KIAS. Finish retraction in stages.",
    "10°": "Ten degrees comes later in this go-around. The first move from full flaps after applying full power is to 20°. That reduces drag while retaining lift for the 60 KIAS climb.",
    "Full": "Full flaps leave extra drag to overcome. With full power applied, reduce to 20° for the initial 60 KIAS climb in this example. Follow the handbook for the remaining stages."
  },
  "fw1-13": {
    "Lean to peak EGT": "Peak exhaust gas temperature appears in this handbook’s cruise economy guidance. For a go-around at 5,000 ft pressure altitude, you need climb power. The amplified procedure calls for leaning for maximum RPM.",
    "Leave it fully rich": "At 5,000 ft pressure altitude, the thinner air can leave a full-rich mixture too rich for best power. Above 3,000 ft pressure altitude this 172S go-around procedure calls for leaning for maximum RPM."
  },
  "fw1-14": {
    "To isolate the fuel strainer": "The strainer sits downstream of the selector. Either single-tank position still supplies that line. Selecting one tank breaks the path between tanks while parked. Verify BOTH before the next start.",
    "To empty the fuel supply lines": "Selecting one tank still connects it to the supply line. The purpose is to keep fuel from migrating between tanks, especially on a slope. Return the selector to BOTH for the next start."
  },
  "fw1-15": {
    "Set parking brake, then switch taxi light OFF": "Secure the parked airplane first. In this Nav III checklist, set the parking brake and turn off the taxi light, then move the throttle to idle.",
    "Throttle · IDLE": "After setting the brake and turning off the taxi light, bring the throttle to idle. The mixture stays in until after the equipment and avionics are switched off.",
    "Electrical equipment · OFF": "With the throttle at idle, switch off the electrical equipment next. The handbook gives the avionics buses their own line immediately afterward. The master stays on for now.",
    "Avionics BUS 1 and 2 · OFF": "The separate avionics switches are easy to miss after the electrical equipment check. Switch off both avionics buses before using the mixture to stop the engine.",
    "Mixture · IDLE CUTOFF": "With electrical equipment and avionics off, move the mixture to idle cutoff to stop the engine. The magneto switch comes next, followed by the master.",
    "Magnetos · OFF": "Once the mixture is at idle cutoff, switch off the magnetos. They can produce ignition independently of the master. After MASTER OFF the actual checklist continues with the standby battery."
  },
  "fw1m-01": {
    "Recite each item from memory with your eyes outside": "You can say the right words while a switch is still in the wrong position. After the flow, read the checklist and verify each actual setting on the airplane.",
    "Read only the lines where something felt different": "A skipped item may feel perfectly normal. Read every line of the checklist after the flow and compare it to what you can see or check on the airplane."
  },
  "fw1-16": {
    "Resume at the next control in your usual scan pattern": "Your eyes can move straight to the next control while your hand misses a step. Go back to the top of the interrupted section and verify each item against the airplane.",
    "Use the last position you recall hearing yourself say": "You might have said “brakes” just before the passenger spoke. Did you test and set them? Restart the before-start section and confirm each action as you go.",
    "Check the last switch and assume earlier items are done": "The last switch could already have been in the right position when you climbed in. It tells you nothing about the seat locks or belts. Recheck the interrupted section from the beginning."
  },
  "fw1-17": {
    "MAIN and STBY": "Standby power can light the primary flight display while both avionics buses are off. Read the AVIONICS switch itself. Verify BUS 1 and BUS 2 are both OFF before cranking.",
    "ALT and BAT": "ALT and BAT are the two sides of the master, which you switch on for this battery start. The separate AVIONICS switch stays OFF on both BUS 1 and BUS 2 during cranking.",
    "LEFT and RIGHT": "You’ll see LEFT and RIGHT on the fuel selector. At the AVIONICS switch, look for the numbered buses. Verify BUS 1 and BUS 2 are both OFF for the start."
  },
  "fw1-18": {
    "Turn the ignition switch to OFF": "Switching the ignition off normally grounds the magnetos. That step comes after the engine stops. For normal shutdown in this 172S, pull the mixture fully out to idle cutoff first.",
    "Turn off both sides of the master": "This engine can keep running with the master off because the engine drives its own magnetos. Stop fuel flow with the mixture at idle cutoff, then complete the ignition and electrical checks.",
    "Pull the fuel shutoff valve closed": "The shutoff valve can isolate the fuel supply, but fuel remains downstream. This normal shutdown uses the mixture control to stop metered fuel flow to the cylinders. Pull it to idle cutoff."
  },
  "fw1-19": {
    "Leaving the magnetos on BOTH": "Live magnetos create a serious propeller hazard. They generate their own spark as the engine turns. Verify the ignition is OFF and keep clear. To prevent battery drain, also check STBY BATT OFF.",
    "Leaving the fuel selector on BOTH": "BOTH can let fuel move between tanks while parked. That’s a separate concern from battery drain. Even with the master off, an armed standby battery can still power the essential bus. Switch it OFF.",
    "Leaving the throttle at idle": "Idle is the throttle position called for during shutdown. Look for the separate STBY BATT switch after turning off the master. Selecting OFF disconnects the standby battery from the essential bus."
  },
  "fw1-20": {
    "Elevator and rudder": "The yoke moves fore and aft for elevator and turns for ailerons. The pin restrains both motions. The rudder works through the pedals and needs separate protection in gusty winds.",
    "Ailerons and flaps": "Turning the wheel moves the ailerons. Moving the column fore and aft moves the elevator. The lock restrains both, while the flaps have their own control.",
    "All three primary controls": "Trace the three primary controls back to the cockpit. The ailerons and elevator connect to the yoke. The rudder connects to the pedals, beyond the reach of this lock."
  },
  "fw1-21": {
    "Tight enough to prevent any movement": "A chain has very little give. Pulling it tight can load the airplane’s structure as it moves in a gust. Leave just enough slack for slight movement.",
    "Loose enough for a wing to rise freely": "A freely rising wing can pick up speed before the chain catches it. Keep the chain snug enough to limit that travel, with a little slack to protect the airframe.",
    "More tension on the upwind wing than the other": "The wind can shift while you’re away. Leave a little slack in each chain. Pulling the upwind chain tight can strain the structure on that side."
  },
  "fw1-22": {
    "Install inlet plugs and log them on the dispatch sheet": "Inlet plugs protect openings in the cowling. The pitot tube has its own small opening where insects can nest. Fit a marked pitot cover, then remove it and check for blockage before flight.",
    "Fit a rudder gust lock and secure the control wheel": "Gust locks protect the flight controls from wind damage. Insects can still block the pitot tube and spoil the airspeed reading. Fit a marked pitot cover and verify removal of the cover and locks before flight.",
    "Switch the cabin static valve to its alternate source": "Alternate static changes only the static pressure source. The airspeed indicator still needs pressure from the pitot tube. Cover that opening while parked, then remove the cover and check the opening before flight."
  }
};

export default applyFeedback(notes, rev);
