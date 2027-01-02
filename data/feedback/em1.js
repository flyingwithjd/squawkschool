import rev from "../lessons/rev/em1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "em1-01": {
    "70 KIAS": "After an engine failure, 70 KIAS applies with flaps up immediately after takeoff or during landing. For maximum glide distance in still air, the chart uses 68 KIAS with the propeller windmilling and flaps up.",
    "65 KIAS": "65 KIAS applies with flaps down after an engine failure just after liftoff or during landing. The maximum glide chart assumes flaps up and a windmilling propeller. It shows 68 KIAS in still air.",
    "75 KIAS": "A familiar climb or approach speed can cost distance in a glide. Match the 2,550 lb airplane, flaps up and windmilling propeller to the chart. It uses 68 KIAS and assumes zero wind."
  },
  "em1-02": {
    "Time remaining in the air": "Think of a stopwatch and a map. Minimum sink gives you the most time on the stopwatch. Best glide takes you farthest across the map in still air for the height you have.",
    "Airspeed at the end of the glide": "Flying faster than best glide trades height for speed and steepens your path. At best glide you get the most miles across the ground from each thousand feet in still air."
  },
  "em1-03": {
    "Ignition switch off": "The ignition switch comes later in the shutdown. The immediate job is to stop on the remaining runway. Keep straight, bring the throttle to idle to remove any remaining thrust and apply the brakes.",
    "Fuel selector to BOTH": "BOTH is a fuel check for a restart in flight. While the airplane is still rolling, reject the takeoff. Hold direction, close the throttle and brake while there’s runway available."
  },
  "em1-04": {
    "Turn back toward the runway you just left": "A half circle would still leave you off the runway centerline. A low turnback is too risky for a student. Lower the nose for the glide and aim just left of the fence.",
    "Circle the field to judge its size and slope": "Inspecting the field from above makes sense when you have power to fly away again. Here you’re already low. Protect airspeed and steer just enough left to reach clear ground.",
    "Make a tight turn to reach a longer field abeam": "Tightening the turn with back pressure can raise stall speed when you have little height to recover. Establish the glide and make only the small change needed to miss the fence."
  },
  "em1-05": {
    "68 KIAS": "The maximum glide chart uses 68 KIAS for the still-air glide. The engine failure checklist has a separate entry for right after takeoff. With flaps up, lower the nose promptly for 70 KIAS.",
    "65 KIAS": "Check the flap position alongside the speed. The 65 KIAS figure goes with flaps down after takeoff. This 172S has flaps up, so establish 70 KIAS and plan to land ahead.",
    "55 KIAS": "Here 55 KIAS would put you 15 knots below the flaps-up target. Airspeed can fall quickly at climb pitch after losing thrust. Lower the nose promptly to establish 70 KIAS."
  },
  "em1-06": {
    "LEFT": "Pushing in the shutoff opens the fuel path downstream. With LEFT selected, the right tank still can’t feed it. Select BOTH so usable fuel from either wing can reach the system.",
    "RIGHT": "Moving straight from LEFT to RIGHT would exchange one single-tank supply for another. With the shutoff open, the restart checklist calls for BOTH, then the auxiliary pump.",
    "The fuller tank": "You can make fuel from the fuller tank available without ruling out the other one. The 172S restart procedure selects BOTH and then uses the electric pump to supply pressure."
  },
  "em1-07": {
    "Leave the switch at BOTH": "BOTH is the restart setting when a windmilling propeller already turns the engine. Here the engine needs cranking. Use START and follow the checklist’s throttle and mixture note.",
    "Select one magneto at a time": "Selecting one magneto at a time can help isolate rough running on a turning engine. With a stopped propeller neither selection will crank it. START engages the starter for this restart attempt."
  },
  "em1-08": {
    "Select just the fuller fuel tank": "A fuller tank can supply more fuel, yet the flow stopped exactly when you removed pump pressure. Turn the auxiliary pump back on immediately. Suspect the engine-driven pump and plan to land as soon as practical.",
    "Pull the mixture to idle cutoff": "Idle cutoff would stop fuel from reaching the cylinders. The immediate loss of flow as the electric pump goes off suggests the engine-driven pump has failed. Restore the auxiliary pump now and keep a landing area in reach.",
    "Turn off both master switches": "The auxiliary pump needs electrical power. Turn it back on immediately. The drop to zero as you switched it off suggests the engine-driven pump can’t maintain flow. Plan to land as soon as practical."
  },
  "em1-09": {
    "As soon as the engine stops": "The battery can still power the radio and electric flaps after the engine quits. With no sign of fire, follow this 172S checklist through flap selection and switch off the master when landing is assured.",
    "After the airplane stops rolling": "Waiting until the roll ends leaves wiring energized through touchdown. The checklist balances the need for electric flaps against fire risk. Select flaps as needed, then switch off the master once landing is assured.",
    "On the first turn toward a field": "Turning toward a field leaves plenty to judge, including whether you can clear obstacles and reach it. Preserve power for communications and flap selection. Switch the master off once you’re sure you can land."
  },
  "em1-10": {
    "Open doors can substitute for wing flaps": "The checklist has a separate step for setting the flaps. Unlatching the doors prepares a way out in case the cabin bends on impact. Keep everyone secured for touchdown.",
    "Venting the cabin reduces the descent rate": "Unlatching releases the catch without asking you to swing the door open. You’re making it easier to get out if the frame bends. Keep controlling the descent through touchdown.",
    "The latch needs power from the master": "The door handle operates the latch mechanically. In this checklist the master can already be off when you release the latch. Doing it before touchdown helps if impact jams the door."
  },
  "em1-11": {
    "Level on all three wheels": "Trying to touch all three wheels down together puts some of the initial load on the nose gear. A slightly tail-low attitude lets the mains touch first.",
    "Slightly nose low": "A low nose risks putting the first landing load on the nose gear. The 172S procedure calls for the tail just low enough to bring the mains down first."
  },
  "em1-12": {
    "121.5 MHz and 7600": "An unanswered call alone doesn’t establish a radio failure, which 7600 would signal. Here you’re in distress without immediate ATC contact. Try 121.5 MHz and squawk 7700 with altitude reporting if equipped.",
    "122.2 MHz and 7700": "The 7700 code signals an emergency. Many Flight Service stations use 122.2 MHz for routine en route calls. For the distress broadcast, try the emergency frequency, 121.5 MHz.",
    "122.2 MHz and 7600": "That pairs a common Flight Service frequency with the code for failed radio communications. Here you’re in distress without immediate ATC contact. Squawk 7700 with altitude reporting if equipped and try Mayday on 121.5 MHz."
  },
  "em1-13": {
    "Throttle · Idle": "Close the throttle to idle first. An engine that falters can still make thrust or surge again. Keep the airplane straight and use the remaining runway to stop.",
    "Wheel brakes · Apply": "With the throttle closed, apply the wheel brakes. Every second you spend on shutdown switches before braking uses more runway. Keep tracking straight as you slow.",
    "Wing flaps · Retract": "After braking starts, retract the flaps. Less wing lift puts more weight on the tires, helping the brakes slow the airplane. Keep directional control throughout the stop.",
    "Mixture · Idle cutoff": "Now the 172S procedure begins securing the engine. Move the mixture to idle cutoff to stop fuel delivery to the cylinders. Complete shutdown as time permits while controlling the rollout.",
    "Ignition · OFF": "Turn the ignition off to disable spark. The engine drives its own magnetos, so the electrical master alone can’t do that job. The master follows in this round-gauge example."
  },
  "em1-14": {
    "Airspeed · 68 KIAS in this example": "Set the glide before checking switches. Without thrust the airplane slows if you hold cruise pitch. Establish 68 KIAS in this example and keep the landing site in reach throughout the restart attempt.",
    "Fuel shutoff · Push to ON": "Push the fuel shutoff fully in to ON. That valve can block fuel from both tanks even when the selector is correctly set. Check the selector next.",
    "Fuel selector · BOTH": "With the shutoff open, check the source. Select BOTH so either tank with usable fuel can feed the system. The pump check follows once you’ve checked the supply path.",
    "Auxiliary fuel pump · ON": "Turn on the auxiliary fuel pump. Even with fuel available and the shutoff open, a failed engine-driven pump can leave the engine without pressure. Watch for a restart as you fly the glide.",
    "Mixture · Rich if the engine hasn’t restarted": "If the engine still hasn’t restarted, set the mixture rich. The pump can supply pressure while a mixture left at idle cutoff still keeps fuel out of the cylinders.",
    "Ignition · BOTH · START if the propeller has stopped": "A windmilling propeller already turns the engine, so check ignition on BOTH. Use START if the propeller has stopped and follow the throttle and mixture note. If switching the pump off immediately stops fuel flow, turn it back on."
  },
  "em1-15": {
    "Airspeed · 70 KIAS flaps up · 65 KIAS flaps down": "At climb pitch, speed can disappear quickly without power. Lower the nose promptly for 70 KIAS with flaps up or 65 KIAS with flaps down in this 172S. Land ahead and secure the engine as time permits.",
    "Mixture · Idle cutoff": "Once you’ve protected airspeed and chosen a path ahead, move the mixture to idle cutoff if time permits. This stops fuel delivery to the cylinders as you commit to landing.",
    "Fuel shutoff · Pull to OFF": "Pull the separate fuel shutoff fully out to OFF. The mixture stops metered fuel at the engine. Closing this valve also isolates the supply from the tanks. Keep the landing path your priority.",
    "Ignition · OFF": "If time permits, switch the ignition off to stop the magnetos from firing. The electric flaps can still operate with the master on. Set them as needed while flying the landing ahead."
  },
  "em1-16": {
    "Trace the engine’s fuel supply path": "Even a quick look at the selector can cost airspeed if you hold cruise pitch. Set the glide and choose a field first. Then check fuel supply as the restart procedure directs.",
    "Report the problem on the ATC frequency": "A distress call can bring help, but the airplane could stall while you transmit at the old pitch attitude. Establish glide speed, head for a landing site and call as soon as workload permits.",
    "Recheck the ignition and restart items": "Airspeed opens the 172S restart checklist. Set the glide attitude and head for a suitable field before checking ignition. That way, if the engine stays quiet you still have a landing plan."
  },
  "em1-17": {
    "Keep flying the original course until the restart fails": "Even at best glide, you could spend your remaining height flying away from a good field. Turn toward it early so every mile you glide brings you closer while you troubleshoot.",
    "Stay over the failure point until you reach ATC": "Circling the spot where power failed uses height without getting you any closer to a field. Head for a reachable site and call ATC as soon as you can manage both tasks."
  },
  "em1-18": {
    "Extra height to reach cruise airspeed": "Accelerating to cruise speed would spend precious height. Even at glide speed, a half circle can leave you parallel to the runway and off to one side. Realignment and flare take height too. Protect airspeed and land ahead.",
    "Time to complete a restart before turning": "The airplane could finish the turn still descending and far off centerline. A restart attempt could cost more height. Choose a safe path ahead with enough room to round out and land."
  },
  "em1-19": {
    "The planned turn to the first cruise checkpoint": "The first checkpoint assumes you can keep climbing. Brief where you could land if the engine stopped before that turn, from the remaining runway to clear areas beyond the departure end.",
    "The climb rate expected with normal power": "Climb performance helps predict your height, but where could you land if the engine quit? Brief the runway remaining and the clear areas ahead, considering wind and obstacles."
  },
  "em1-20": {
    "Fuel is reaching the cylinders": "Airflow can drive the propeller and crankshaft even with the fuel shutoff closed. Keep gliding toward the field and check the fuel supply as directed if time permits.",
    "Both magnetos must be producing spark": "A windmilling propeller tells you the crankshaft is turning. The engine can turn with the ignition off. Follow the ignition check in the restart procedure and keep your landing option.",
    "The propeller is producing useful thrust": "The airflow can drive the propeller, turning the crankshaft and creating drag. Rotation alone gives no assurance of useful power. Keep flying the glide toward a suitable landing site."
  },
  "em1-21": {
    "70 KIAS with 20° of flap": "The 20° setting fits the inspection pass. The 70 KIAS figure belongs to a flaps-up landing without power. For the powered inspection, this checklist calls for 65 KIAS.",
    "70 KIAS with 30° of flap": "The checklist separates the inspection pass from final. Look for obstructions at 65 KIAS with 20° of flap. The 30° setting comes on final, also at 65 KIAS.",
    "65 KIAS with 30° of flap": "That combination fits final approach. Both stages use 65 KIAS, so the flap setting tells them apart. Use 20° for the powered look at the field and 30° on final."
  }
};

export default applyFeedback(notes, rev);
