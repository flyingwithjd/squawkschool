import rev from "../lessons/rev/gl9.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl9-01": {
    "Forced landing": "Landing in a field can be a choice. A forced landing means you can’t keep flying. Here you still have the option to continue, so landing before the weather closes in is precautionary.",
    "Emergency ditching": "Ditching describes a landing on water. Here you’re choosing a field while flight is still possible. Making that precautionary landing early leaves more time to check the approach and surface."
  },
  "gl9-02": {
    "More gliding distance at the same height and airspeed": "The engine can take you closer to the field before you even start gliding. That leaves height for an inspection and a better approach without changing how far the airplane glides per foot lost.",
    "A lower touchdown speed as the remaining fuel burns": "Burning fuel would take time, and a rough engine could quit during the wait. While it still holds altitude, you have time to check the surface and power to adjust your approach.",
    "An automatic guarantee of priority landing clearance": "Tell ATC what help you need. Even at a field with no tower and no landing clearance to obtain, acting early may leave you power to inspect the site and correct a low approach."
  },
  "gl9-03": {
    "Lowering the nose promptly after a power loss in a climb": "Lowering the nose after losing climb power protects airspeed and gives you control over where you touch down. Pulling up to reach distant pavement can cost you that control.",
    "Choosing the rougher field with a clear, reachable approach": "The rough field might damage the airplane, yet its clear approach gives everyone a better chance of a controlled landing. Trying to stretch a glide to smoother ground risks a stall.",
    "Briefing the passengers on impact and how to get out": "A briefing helps people brace and find an exit. Risking a stall to reach a smooth runway puts everyone in danger just to spare the airplane a rough landing."
  },
  "gl9-04": {
    "Completing every restart item in the checklist": "You could stall before you finish the checklist. Lower the nose to establish the glide, pick a field within reach and work the restart items as time permits.",
    "Finding the cause of the power loss before descending": "You can start a safe glide without knowing why the engine stopped. Holding the nose high while you diagnose the problem risks a stall. Establish glide speed and turn toward a reachable site.",
    "Getting permission to land away from the airport": "The airplane is already slowing. Set the glide attitude and choose a place you can reach now. Tell ATC where you’re headed when you can spare the attention."
  },
  "gl9-05": {
    "Twice as much": "The speed doubles. Kinetic energy depends on speed squared, so the energy ratio is 2 × 2, or four. A headwind can help lower touchdown groundspeed while you maintain a safe approach airspeed.",
    "Eight times as much": "The mass stays the same. Only the groundspeed changes, and it enters the energy calculation twice. Divide 80 by 40 and square the result. That gives four times the energy to lose after touchdown."
  },
  "gl9-06": {
    "About 19 ft": "Doubling speed doubles the stopping time at the same deceleration. Average speed during that time also doubles. That takes four times the distance, or about 38 ft in this idealized example.",
    "About 9 ft": "The 9.4 ft applies at 50 mph. At 100 mph the airplane has four times the energy to shed. With the same deceleration, multiply 9.4 ft by four to get 37.6 ft.",
    "About 75 ft": "At 100 mph you need four times the stopping distance because the energy rises with speed squared. Multiply 9.4 ft by four to get about 38 ft under uniform deceleration. Real crash forces vary."
  },
  "gl9-07": {
    "Give ATC a final position report and intentions": "A position report helps rescuers find you. With the ground this close, the best protection you can give everyone aboard is to control pitch and reduce the sink before contact.",
    "Tune the frequency for the nearest airport": "Tuning a radio can take your eyes inside just as the nose drops. You’ve already found a reachable field. Keep watching the approach and control how the airplane meets the ground.",
    "Look inside to complete the restart checklist": "Even an easy restart item takes time away from the landing. A nose-low touchdown can dig the nose into soft ground. Keep flying the airplane and manage the sink through contact."
  },
  "gl9-08": {
    "Commit to the first spot and ignore any new signs of hazards": "A field that looks open from 5,000 feet can have wires across the approach. Choose a reachable area now and leave room to adjust if a real hazard appears.",
    "Wait to select a site until you can see every surface detail": "While you wait for the surface to come into focus, the area you can reach keeps shrinking. Head toward a suitable area early, then pick the best approach as you get closer.",
    "Use the longest visible road as your primary selection rule": "A long road may have short stretches between wires, signs and traffic. First narrow the search to areas within reach. Check the whole approach for obstacles before settling on a spot."
  },
  "gl9-09": {
    "The crosswind reduces the wing’s critical angle of attack": "A steady crosswind changes how you correct drift. It leaves the wing’s critical angle of attack unchanged. The clear approach may let you fly a controlled descent without risking contact with the obstacles.",
    "The headwind increases groundspeed on short final": "At the same true airspeed a headwind actually lowers groundspeed. That helps at touchdown, provided you can get there safely. Tall obstacles on short final can outweigh that advantage.",
    "Only the length after touchdown matters in a forced landing": "You need a clear path to the field as well as room to stop. The airplane carries far more energy over the approach obstacles than it will near the end of a slide."
  },
  "gl9-10": {
    "One wingtip entering the crowns first to turn into a small opening": "If one tip catches first, the airplane could swing around or lose a wing. Meeting the crowns with both wings and the belly together helps keep the airplane upright as it slows.",
    "The nose contacting the treetops first to reduce forward travel": "Nose-first contact puts the windshield in the path of branches. A controlled, nose-high landing attitude lets both wings and the underside of the fuselage spread the impact across the treetops.",
    "The fuselage passing beneath the branches between two trunks": "Trying to thread between trunks in flight risks catching a wing or striking the cabin. The handbook describes settling onto the crowns with both wings and the belly sharing the load."
  },
  "gl9-11": {
    "They reduce the wing’s stall speed on approach": "The trees can help cushion the airplane only after contact. Protect flying speed on approach. Low, dense branches may catch the wings and leave less distance to fall.",
    "They guarantee a flat surface under the branches": "The canopy can hide rocks and uneven ground. The advantage lies in the branches themselves. Dense crowns may support the airplane close to the ground and shorten the drop if they give way.",
    "They keep wind speed constant through the flare": "The trees give you no assurance of steady wind. Look at the gap below the crowns. Even a well-controlled arrival in tall, sparse tops can leave a long fall."
  },
  "gl9-12": {
    "Shadows from the row of poles": "A shadow might help you spot a pole. Now look for the next pole, including across the road. A thin wire between them can disappear against the ground.",
    "Painted markings near the shoulder": "Paint on the shoulder lies at road level. The poles warn of something above it. An almost invisible span of wire can cross a road that looks wide open."
  },
  "gl9-13": {
    "The wind indication reverses close to still water": "The problem can occur even in calm air. With no ripples or texture to show the surface getting closer, you can misjudge how much height you have left.",
    "The altimeter measures height above the reflection": "An altimeter senses air pressure and can’t detect the water or its reflection. With no surface detail to judge height by, you could hit the water while it still looks far below."
  },
  "gl9-14": {
    "Bank toward the departure runway": "At climb pitch the airplane slows rapidly without thrust. Lower the nose promptly for the prescribed glide and select a reachable area ahead. Trying to turn back this low risks a stall with little recovery height.",
    "Complete the restart procedure": "At 400 ft, searching for the cause can use up the time you need to land. Lower the nose immediately to protect airspeed, establish the glide and choose the safest reachable path ahead.",
    "Tell the tower you have lost power": "With the nose still high, you could lose critical airspeed during the call. Lower the nose promptly to establish the glide and choose a landing area ahead. Tell the tower as soon as workload permits."
  },
  "gl9-15": {
    "About 54°": "You’d turn 54° if you used all 18 seconds for turning. Four seconds pass before the turn starts, leaving 14 seconds at 3° per second. That’s just 42°, with no time left for a flare.",
    "About 180°": "A half circle at 3° per second takes a full minute. Here 300 ft lasts only 18 seconds, including four before the turn starts. The remaining 14 seconds buy about 42° of turn.",
    "About 225°": "The handbook uses 225° to illustrate the extra turn toward the runway after reversing heading. At 1,000 ft/min, 300 ft lasts 18 seconds. After the delay, 14 seconds allow just 42°. Plan to land ahead."
  },
  "gl9-16": {
    "It increases as the stall speed falls": "The harder pull asks the wing for more lift at the same speed. That takes more angle of attack, bringing the wing closer to its stall even with a steady airspeed indication.",
    "It stays the same while the engine is idle": "Even at idle, doubling the load factor raises stall speed in calibrated knots by about 41% in the same configuration. You can lose stall margin without losing a knot of airspeed.",
    "It depends only on the direction of the wind": "A steady wind affects your path over the ground. The pull changes the load on the wing, raising stall speed even in perfectly still air."
  },
  "gl9-17": {
    "The increase in glide distance from a headwind": "A headwind shortens your glide over the ground. Even in calm air, a half circle leaves you two turn radii off the centerline. After a power loss at liftoff, plan to land ahead.",
    "The drop in stall speed when pulling through a turn": "Pulling harder raises stall speed. Even if you complete the half circle in still air, you’re off to one side and still need height to line up. Avoid a low turnback as a student.",
    "The guarantee of a headwind on the return leg": "If you took off into the wind, you’d come back with a tailwind. You’d also have to get back onto the centerline after reversing direction. As a student, plan to land ahead."
  },
  "gl9-18": {
    "10° to 20°": "A shallow turn changes the view below slowly. For this practice descent the handbook describes starting at about 30° to 45° to help maintain positive loading while you scan for traffic and landing areas.",
    "50° to 60°": "At 60° you’d have more bank to remove during recovery. The example uses about 30° to 45° to maintain positive loading and check below. Follow the airplane’s procedure and end the practice descent once stabilized."
  },
  "gl9-19": {
    "A headwind that requires a fuel stop": "A headwind can eat into your fuel reserve by adding time to the trip. Divert early for fuel. An uncontrolled fire can damage the structure in the time a normal descent would take.",
    "Loss of one of two radios": "The second radio can still let you reach ATC while you deal with the failure. An uncontrolled fire threatens the airplane itself and can demand a rapid descent within its limits.",
    "Light turbulence in clear air": "Light turbulence alone doesn’t call for a rapid descent. An uncontrolled fire can weaken the airplane in a short time. Follow its emergency procedure and stay within the applicable speed limits."
  },
  "gl9-20": {
    "Excessive cylinder pressure": "Think about what happens to cylinder temperature at low power. The engine produces little heat while airflow keeps carrying it away. The handbook warns about cooling during a prolonged practice descent.",
    "Excessive cylinder heating": "Picture the engine near idle with plenty of air passing through the cowling. The longer the practice descent lasts, the more the cylinders can cool. End the exercise once stabilized."
  },
  "gl9-21": {
    "Opening vents to clear the smoke": "Vents affect cabin airflow. Flames at the cowling call for cutting off fuel first. In this 172S, move the mixture to idle cutoff and close the fuel shutoff. Continue the fire checklist through a forced landing without restarting.",
    "Turning off the ignition with fuel still on": "Turning off the ignition stops the spark. Fuel could still feed a fire under the cowling. Start with mixture at idle cutoff and the fuel shutoff closed. Follow the fire checklist through a forced landing without restarting."
  },
  "gl9-22": {
    "A fuel-fed fire": "The handbook associates bright orange flames with burning fuel. Thick black smoke from the cowling suggests oil. Start the engine fire procedure immediately, even if you can’t see flames.",
    "An electrical fire": "Scorched insulation behind the panel would point more directly to wiring. Here the smoke comes from the cowling, and its thick black appearance suggests oil. Act on the engine fire promptly.",
    "A cabin upholstery fire": "Burning seat fabric would put the source inside the cabin. Thick black smoke from under the cowling suggests burning oil. Use the engine fire procedure without waiting to see flames."
  },
  "gl9-23": {
    "Smell of hot engine oil": "Hot oil can warn of engine trouble. Behind the panel, wiring insulation can scorch as current heats a damaged circuit. That distinctive smell calls for the electrical fire checklist right away.",
    "Smell of unburned aviation fuel": "A fuel smell deserves urgent attention even without flames. The clue to overheated wiring is the sharp smell of burning insulation. Start the electrical fire procedure as soon as you recognize it."
  },
  "gl9-24": {
    "Leave them open to clear the fumes": "Venting can help clear lingering fumes after a fire is out. If opening the vents makes the smoke thicker, close them immediately. The airflow may be carrying smoke into the cabin.",
    "Open the remaining vents too": "More airflow could feed a fire that’s still burning. The first increase in smoke is your cue to close the vents immediately and follow the airplane’s fire procedure."
  },
  "gl9-25": {
    "Reset it with avionics off": "Turning off the avionics leaves other circuits capable of carrying current when you restore power. The Nav III fire checklist calls for checking which breakers opened and leaving them out.",
    "Reset it once after cooling": "Even after the breaker cools, damaged wiring could still start another fire. Leave the breaker open so restoring needed power won’t feed that circuit again.",
    "Hold it in while testing the circuit": "A tripped breaker has disconnected a circuit that may have started the fire. Leave it out. The checklist calls for spotting open breakers before restoring essential power, without trying to energize those circuits."
  },
  "gl9-26": {
    "68 KIAS": "The 68 KIAS figure buys maximum glide distance in the still-air example. The engine fire checklist starts its airspeed step at 100 KIAS, even though the faster glide can cost range.",
    "85 KIAS": "On this 172S, 85 KIAS is the flap speed limit beyond 10° of extension. The engine fire procedure specifies 100 KIAS initially. Observe all applicable limits if a persistent fire calls for more speed."
  },
  "gl9-27": {
    "The left flap extended and the right stayed up": "If only the left flap came down, its extra lift would tend to raise the left wing. A left wing drop points to more lift on the right. Use aileron against the roll and rudder against yaw.",
    "Both flaps extended equally beyond the selected setting": "Equal extension affects both wings together. The right flap alone could lift the right wing and pull the nose right with added drag. Oppose the left roll with aileron and the yaw with rudder."
  },
  "gl9-28": {
    "Slow to the stall speed with full flaps": "One wing still has its flap up and may stall first. Keep a safe margin above the flaps-up stall speed through touchdown. A deep flare could bring on a sudden roll.",
    "Hold off until the full-flap touchdown speed": "A full-flap touchdown assumes both wings have extra lift available. With a split flap, fly the airplane onto the runway safely above the flaps-up stall speed and avoid an excessive flare."
  },
  "gl9-29": {
    "About 5% at most": "The handbook illustrates a possible 50% increase, ten times the 5% allowance. Without flap drag, the airplane can float past the point where you’d normally be braking.",
    "At least 100%": "A 100% increase would double the distance. The handbook’s 50% example means one and a half times the usual distance. Check your airplane’s actual landing data before accepting a short runway.",
    "No significant increase": "The runway starts disappearing under you while the airplane is still floating. Less drag with the flaps up can add considerable distance. The FAA example illustrates an increase of as much as 50%."
  },
  "gl9-30": {
    "Trim nose-down and vary back pressure": "That combination works in the handbook’s opposite case, when pulling still raises the nose. Here only the push works. Use nose-up trim to raise the nose as you ease forward pressure.",
    "Neutralize trim and increase back pressure": "Pulling harder can’t transmit a force through a broken cable. Nose-up trim gives the nose a tendency to rise. Pushing the yoke still works through the intact down cable.",
    "Trim nose-down and vary forward pressure": "Nose-down trim and a push would both act in the same direction. Trim nose-up so you can lower the nose by pushing and let it rise by easing the push."
  },
  "gl9-31": {
    "The flap actuator": "Flaps can affect the airplane’s pitch, but their actuator moves surfaces on the wings. A working tab on the free elevator lets airflow move the elevator itself.",
    "The rudder trim system": "Rudder trim relieves pressure you’d otherwise hold on a pedal. The elevator has its own trim tab. Air pushing on that tab can pivot the free elevator about its hinges.",
    "An aileron balance weight": "An aileron balance weight moves with a surface out on the wing. The elevator’s own tab can use airflow to move the disconnected elevator, provided the hinge is free."
  },
  "gl9-32": {
    "Left main first, keeping the right brake in reserve": "The sooner the flat left tire takes weight, the sooner it can pull you left. Land on the right main and use aileron to delay left tire contact as long as possible.",
    "Both mains together, using immediate left braking": "Left braking would add drag on the side that already wants to slow down. Touch the good right main first, keep the left off with aileron and use right braking as needed for direction.",
    "Nosewheel first to keep weight off both mains": "A nosewheel-first touchdown puts the landing load on the nose gear. You still have one good main. Land on the right main and use aileron to hold the left off."
  },
  "gl9-33": {
    "A sharp veer right as the left wing starts to drop": "Picture the left wingtip dragging along the runway while the right wheel rolls freely. That drag pulls the nose left. A ditch close to the left edge could be in your path.",
    "A loss of lift on both wings at the same instant": "One wing can stay clear for a while with aileron. The risk comes when the unsupported left wing finally touches. Its drag can turn the airplane sharply toward the left edge.",
    "An increase in nosewheel steering effectiveness": "Even with the nosewheel down, the left wing can catch the surface far out from the centerline of the airplane. The resulting pull to the left can use up runway width fast."
  },
  "gl9-34": {
    "Keep every circuit on until the next checkpoint": "Every extra load draws from the same dwindling supply. The next checkpoint could come after the radios quit. Shed unnecessary loads now, tell ATC and head for a suitable airport.",
    "Cycle the flaps to check remaining battery capacity": "A flap motor can draw enough current to exhaust a weak battery. Skip that test, shed nonessential loads and plan a prompt landing that you can manage if the flaps stay up.",
    "Save the radio call until the panel goes dark": "The panel radio may lose power along with the displays. Let ATC know while you can still transmit, conserve power for what you need and plan to land promptly."
  },
  "gl9-35": {
    "A blocked pitot tube with an open drain": "An open drain with a blocked pitot inlet lets the airspeed reading fall toward zero. Here all three instruments disagree with the descent. They share a static source that can lag if restricted.",
    "Vacuum pump failure": "A failed vacuum pump can affect the attitude and heading gyros. These three instruments share static pressure. If the line lags as outside pressure rises, altitude and airspeed can both read high.",
    "Alternator failure": "An alternator failure affects the electrical supply. Here the common link is pressure. In descent a restricted static line lags low, so altitude reads high and the airspeed indicator subtracts too little from pitot pressure."
  },
  "gl9-36": {
    "A temporary indication from cold oil": "Here the oil is getting hotter as pressure disappears. That combination warns the engine could quit soon. Reduce power immediately, pick a suitable forced-landing site and use only enough power to reach it.",
    "A normal effect of reducing RPM": "A change in RPM alone can’t explain away zero pressure with rising temperature. Expect possible engine failure. The 172S procedure calls for immediate power reduction and minimum power to reach a suitable landing area."
  },
  "gl9-37": {
    "Changing bus voltage changes magnetic variation": "Variation is the local angle between true north and magnetic north. An electrical fault can change a magnetic field right beside the compass. The resulting onboard error is called deviation.",
    "Reduced current changes the compass dip angle": "Dip describes how Earth’s magnetic field tilts relative to the horizon. Switching a circuit off can change the magnetic field from nearby wiring and shift the compass reading through deviation."
  },
  "gl9-38": {
    "Reach across the cabin to secure the latch": "Reaching across can pull your eyes off the climb and move the controls unintentionally. With normal handling, keep everyone strapped in and maintain the climb. Follow the airplane’s door procedure once you’re safely established.",
    "Make an immediate low turn back to the field": "A low turn adds a new hazard while the airplane is climbing normally. Keep everyone buckled and fly a safe climb. The FAA’s general guidance allows time for a normal pattern and landing."
  },
  "gl9-39": {
    "Climb quickly until you see the cloud tops": "You can feel level in a bank. Pulling into a climb before checking attitude can tighten a turn. Level the wings on the instruments, cross-check pitch and airspeed, then declare the emergency and get help promptly.",
    "Search for lights below to judge bank angle": "Scattered lights can give you a false horizon. Level the wings on the attitude indicator and cross-check pitch, altitude and speed. As soon as you can, declare the emergency and ask ATC for help reaching visual conditions.",
    "Retune the radio and request a weather report": "Looking down to tune can let an unnoticed bank steepen. Level the wings by instruments first and keep checking pitch and speed. Declare the emergency promptly and ask ATC for help reaching visual conditions."
  },
  "gl9-40": {
    "30°": "A 30° bank may feel familiar with a clear horizon. Without that reference, a bank can steepen unnoticed. The handbook recommends the shallowest practical turn, at most 10° in this emergency.",
    "45°": "At 45° much more of the lift points sideways. Losing altitude and pulling back in a steepening turn can lead to a spiral. The emergency guidance keeps bank at 10° or less.",
    "20°": "Even 20° is twice the bank the handbook recommends as a maximum here. If a turn is necessary, use the smallest practical bank up to 10° to minimize altitude changes."
  },
  "gl9-41": {
    "1,000 fpm": "A thousand feet per minute is double the handbook’s maximum for this emergency. Once clear of terrain, keep the wings level and use small power reductions to descend at 500 fpm or less.",
    "1,500 fpm": "At 1,500 fpm you’d lose 500 feet in 20 seconds. That leaves little time to notice a pitch or bank change. With safe terrain clearance, limit this descent to 500 fpm.",
    "There is no limit": "Terrain clearance settles whether you have room below. The handbook also gives a rate to help you keep control on instruments. Use small power reductions, wings level and at most 500 fpm."
  },
  "gl9-42": {
    "After the first sign that fuel flow to the engine is interrupted": "Waiting for the engine to falter could cost you a safe diversion. Doubt about fuel endurance or position already counts as at least an urgency condition. Ask ATC for help now.",
    "When you can give the controller a precise position report": "Being unsure where you are is itself reason to call now. ATC may help you locate the airplane. Explain the fuel concern and give your last known position, the time and your heading since then."
  },
  "gl9-43": {
    "MAYDAY, three times": "MAYDAY tells everyone you’re in distress and need immediate help. For an urgency, use PAN-PAN three times if possible. That call takes priority over routine traffic and yields to distress.",
    "PAN-PAN, once only": "Each PAN-PAN counts as one signal. The preferred opening is “Pan-Pan, Pan-Pan, Pan-Pan.” Repeating it helps listeners recognize an urgency even if they miss the first pair."
  },
  "gl9-44": {
    "1200": "1200 is the usual VFR code. If you’re already talking to ATC, keep your current code unless directed otherwise. Here you can’t establish contact in distress, so use 7700 with altitude reporting.",
    "7500": "7500 specifically signals unlawful interference. For the distress situation here, use 7700 with altitude reporting to alert controllers within radar coverage. Keep trying to make radio contact.",
    "7600": "7600 signals loss of two-way radio capability. An unanswered call alone doesn’t establish radio failure. In distress without immediate contact, squawk 7700 with altitude reporting and keep trying to reach ATC."
  },
  "gl9-45": {
    "121.5 MHz": "Rescuers can home in on 121.5 MHz near the crash site. The satellite alert comes from the 406 MHz transmission. A modern ELT can send both signals for these different jobs.",
    "243.0 MHz": "243 MHz is a military emergency frequency that older beacons can transmit on. Satellite monitoring of that frequency ended in 2009. A 406 MHz beacon can alert rescuers by satellite.",
    "Any of these three": "An aircraft or ground station might hear an older beacon. Satellites stopped listening on 121.5 and 243 MHz in 2009. Of these three frequencies, only 406 MHz provides a satellite alert."
  },
  "gl9-46": {
    "Wait for the scheduled 12-calendar-month inspection": "The inspection and the battery have separate deadlines. At 65 minutes of use, this battery is five minutes past the one-hour threshold. Replace it now or recharge it if rechargeable.",
    "Keep using it until a single activation exceeds one hour": "The clock doesn’t reset when the ELT stops transmitting. Add both tests and the activation. At 65 minutes, replace the battery or recharge it if it’s rechargeable."
  },
  "gl9c-01": {
    "Open vents and cabin air, switch off avionics, use the extinguisher": "Opening vents could fan the flames, and the avionics switch leaves other circuits powered. In this round-gauge 172S, turn the master off, close vents, cabin air and heat, then use the extinguisher.",
    "Mixture idle cutoff, fuel shutoff off, auxiliary fuel pump off": "Those controls cut off fuel during an engine fire. The burning fabric is in the cabin. This checklist starts with the master off, vents, cabin air and heat closed, then the extinguisher.",
    "Master on for the radios, close cabin heat, open the vents": "Leaving the master on for the radios could keep a faulty circuit live. Turn it off first. Close vents, cabin air and heat to limit drafts before using the extinguisher."
  },
  "gl9c-02": {
    "Keep the vents closed and continue if visibility improves": "Closed vents helped limit drafts while the fire was burning. Now ventilate to clear the fumes. Even with clear air in the cabin, land as soon as possible to check for damage.",
    "Restore electrical power and test the affected circuits": "Restoring needed power is a separate branch of the electrical fire procedure. After a cabin fire is fully out, ventilate and land as soon as possible for a damage inspection."
  },
  "gl9c-04": {
    "A lower nose attitude and more drag": "Extending the flaps usually adds drag and lets you see more runway over the nose. With both up, expect a higher nose position and more float as you round out.",
    "A steeper descent at the usual power and speed": "The missing flap drag makes it harder to lose height at the usual speed. Allow room for a shallower approach with a higher nose attitude and more float in the roundout.",
    "A lower approach speed and shorter roll": "Retracted flaps generally raise stall speed. Check the published flaps-up approach speed and landing distance. You may approach faster with the nose higher and float farther before the tires touch."
  },
  "gl9c-05": {
    "Cycle the flap selector to diagnose the fault": "The roll can get ahead of you while you test the selector. Counter the roll with aileron and the yaw with rudder. Protect airspeed so both controls stay effective.",
    "Check both flap positions before correcting the roll": "Looking out at both wings takes time you may need to arrest the roll. Counter it with aileron, use rudder against the yaw and guard airspeed. You may need nearly all your aileron."
  },
  "gl9c-06": {
    "The wind adds enough lift on the left to reverse all roll control": "With only the right flap down, the right wing tends to rise. You may need nearly full right aileron just to hold level. Avoid a crosswind from that side because you’d need even more right aileron.",
    "The crosswind cancels drag on the right and increases it on the left": "Rudder counters yaw from the extra drag on the right. You still need right aileron to oppose the left roll. Avoid a right crosswind because the additional correction could exceed the available aileron travel.",
    "The indicated stall speed falls to the normal full-flap value": "The left flap is still up, so protect the margin above the flaps-up stall speed. Avoid a right crosswind here because countering the left roll may already take nearly all your right aileron."
  },
  "gl9c-07": {
    "Adjust trim, keeping power fixed": "You’ve already used trim to establish about 65 KIAS. Changing it now would disturb that setting. Use power to adjust the glide angle until the flare, when the procedure calls for trim again.",
    "Change flap setting for each correction": "Each flap movement changes lift and drag together. Leave the flaps at 20° and keep the trim you found in level flight. Use power alone to adjust the glide angle before the flare."
  },
  "gl9c-08": {
    "The trim wheel locks as the throttle closes": "The procedure relies on trim still working in the flare. A power reduction tends to lower the nose, so the pilot coordinates nose-up trim and power to reach a level touchdown attitude.",
    "The flaps retract with the power reduction": "Reducing power leaves the flaps where you set them. What can change is pitch. Without the usual elevator response, the nose may drop enough for the nosewheel to touch first.",
    "Propeller drag moves the center of gravity forward": "The center of gravity depends on where the weight is carried. Reducing power changes the forces pitching the airplane. Here it tends to lower the nose, so the flare calls for coordinated trim and power."
  },
  "gl9c-10": {
    "Ease the elevator to neutral immediately": "The nosewheel touching doesn’t end the job. While air is still flowing over the tail, full up elevator helps take weight off that flat tire as the airplane slows.",
    "Hold down elevator for better steering": "Down elevator presses the damaged tire harder against the runway. For a flat nose tire on this 172S, hold full up elevator as the airplane slows to a stop.",
    "Apply full braking to load the nose tire": "Heavy braking can shift more load onto the damaged nose tire. The checklist calls for full up elevator once the wheel touches to help keep that load light as you slow."
  },
  "gl9c-11": {
    "Use pitot heat to supply a second static pressure source": "Pitot heat warms the tube that collects ram air. All three instruments need a reliable static pressure source. Pull the alternate static valve on and check the Section 5 airspeed calibration table.",
    "Cross-check the VSI against the same blocked static line": "The VSI can agree with the altimeter while both use bad pressure. Pull the alternate static valve on to use cabin air and check Section 5 for the resulting airspeed differences.",
    "Keep the valve closed and adjust the altimeter setting": "Turning the setting knob changes the altimeter reading alone. Pulling the alternate valve on gives all three instruments a fresh pressure source. Use Section 5 for the alternate-source airspeed calibration."
  },
  "gl9c-12": {
    "Finish the flight because the temperature proves the pressure indication is wrong": "Oil temperature can still look normal with a pressure problem. A faulty indication is only one possibility. Follow the round-gauge 172S guidance and land at the nearest airport to find the cause.",
    "Cycle the electrical master until the warning clears": "Cycling the master can interrupt useful equipment without telling you whether the engine has enough oil pressure. Even with normal temperature, this 172S calls for landing at the nearest airport to investigate."
  },
  "gl9c-13": {
    "Maintain cruise power until directly overhead": "Zero pressure with rising temperature warns that the engine may quit before you reach the field. Stay within gliding distance and use only the power needed to reach your touchdown spot.",
    "Alternate high and low power to check the gauge": "Rising temperature backs up the pressure warning. Varying power to test a gauge asks more of an engine that may be failing. Use only what you need to reach the landing site."
  },
  "gl9c-14": {
    "Whether the displays use matching scales": "Two identical speed scales can both display bad data from one air data computer. Trace the readings back to their pressure sources. Even separate computers can share a blocked pitot tube.",
    "Whether both screens have separate dimmers": "Separate dimmers let you change each screen’s brightness. The same sensor could still be feeding both screens. Check for an independent source and compare the indicated speed with the airplane’s attitude and power."
  },
  "gl9c-15": {
    "Continue the usual pattern assuming only the door has opened": "The usual pattern advice assumes you still have normal control. Noise might come from a door, but the dropping wing and unusual control response demand immediate attention. Fly the airplane and seek help as able.",
    "Lean across to check the latch while the airplane is banking": "Leaning toward the latch takes your attention off a bank that’s already developing close to the ground. Stay strapped in and use the available controls to protect the flight path and airspeed.",
    "Start a low turn back before assessing how the controls respond": "A low turn demands control you may no longer have. Deal with the wing drop and protect airspeed first. Treat the abnormal response as an emergency even if the noise stops."
  },
  "gl9c-16": {
    "Quiet airflow followed by complete loss of roll control": "An unlatched door often bangs open, then settles partly closed. Some roll or yaw is possible, but the pilot usually retains control. Treat a loss of roll control as an emergency.",
    "A sharp airspeed increase with no change in sound": "Air rushing past the opening can cause a loud roar and vibration while the airplane still handles normally. Keep watching pitch and airspeed while you follow the door procedure.",
    "Loss of lift across both wings as the cabin vents": "A door opening changes airflow around part of the cabin. The wings usually keep flying and the controls still work. The bigger risk is missing a change in bank while reaching for the latch."
  },
  "gl9c-17": {
    "Pitot inlet and drain both blocked": "Blocking both openings traps pressure, so the airspeed reading can rise in a climb and fall in a descent. With the drain open, that pressure escapes and indicated airspeed drops toward zero.",
    "Static line blocked with the pitot inlet clear": "The working altimeter and VSI are important clues. Both need a clear static source. With a blocked pitot inlet and an open drain, pressure in the tube falls to outside pressure and indicated airspeed disappears.",
    "A restriction in the line to the VSI alone": "A restriction confined to the VSI would affect its rate indication, yet the VSI still works. When the pitot inlet blocks and the drain stays open, ram pressure escapes and indicated airspeed falls to zero."
  },
  "gl9c-18": {
    "20 knots and 300 feet": "Even the Nav III handbook’s 11 knots and 50 feet are smaller than those figures. For this round-gauge 172S the maximum differences are 4 knots and 30 feet under the stated conditions.",
    "1 knot and 5 feet": "A small change at one speed could be well below the maximum. The round-gauge handbook allows for differences up to 4 knots and 30 feet. Use the Section 5 table for your actual setup.",
    "No variation in either instrument": "Airflow around the cabin can leave its pressure slightly different from outside pressure even with windows closed. The round-gauge manual gives maximum differences of 4 knots in airspeed and 30 feet in altitude."
  },
  "gl9m-01": {
    "Any aircraft reporting an urgency with Pan-Pan": "Pan-Pan moves an urgency ahead of ordinary calls. Mayday goes one step higher. Leave the frequency clear for the aircraft in distress and the stations helping it.",
    "Aircraft receiving routine taxi clearances": "A routine taxi clearance can wait. Mayday calls for radio silence from stations outside the distress exchange. Listen so the pilot and those assisting can hear each other.",
    "The first station that called before the distress signal": "The order in which pilots keyed their microphones stops mattering when a Mayday comes through. Hold your routine call and listen for the distress message and the reply."
  },
  "gl9t-01": {
    "The fastest descent demonstrated on the last lesson": "Last lesson’s descent may have used a different configuration. Check this airplane’s procedure and the speed limit for the flaps you selected before starting. Airspeed can build quickly once the nose lowers.",
    "The other model’s speed if the airspeed stays below VNE": "You can damage extended flaps well below the red line. Check the flap limit for the selected setting and use this airplane’s emergency descent procedure within all applicable limits."
  },
  "gl9t-02": {
    "Soft, rough grass expected to cushion an unplanned slide": "Rough grass can catch part of the airplane during a slide. A smooth, hard runway may reduce damage, though sparks can ignite fuel. Favor an otherwise suitable airport with emergency crews ready.",
    "A quiet frequency so no ground coordination is necessary": "A quiet frequency tells you little about who can reach the airplane after it stops. Use the time and fuel available to coordinate with ATC and arrange for rescue and firefighting crews to stand by."
  },
  "gl9t-03": {
    "“Move to the rear and try the latch again.”": "Moving aft leaves the passenger unrestrained while you’re still close to the ground. With normal handling, have them buckle back in and leave the latch alone so you can concentrate on the climb.",
    "“Hold the door shut until we are on final.”": "The passenger could stay unrestrained for the whole pattern trying to hold the door shut. It often settles partly closed on its own. Have them buckle back in now and leave the door alone."
  },
  "gl9t-04": {
    "Base the clothing on the colder of the two airport forecasts": "Both airport forecasts can miss a freezing night on higher terrain between them. Picture everyone waiting there for help. Check that each person has suitable layers, footwear, shelter and water for 48–72 hours.",
    "Match the kit to the weather at the closest paved alternate": "A forced landing may leave you well short of the alternate. Check conditions on the mountain route and pack for everyone to spend a cold night there, with wind protection, shelter and water for 48–72 hours."
  },
  "gl9t-05": {
    "The nozzle needs gravity to open the valve": "Gravity keeps the agent at the bottom of the upright cylinder, where the pickup tube reaches it. Tipping the bottle can let gas escape while agent stays behind. Follow the instructions on your unit.",
    "The bottle has to sit above the base of the fire": "You can aim low with the nozzle while the cylinder stays upright. That keeps the pickup tube in the agent. Follow the unit’s instructions and aim at the base of the fire."
  },
  "gl9t-06": {
    "The elevator is jammed. Use the procedure for a fixed surface.": "A jammed elevator would prevent normal pitch response to the yoke. Here you can still fly with the elevator. Hold the pressure you need and use the electric trim failure procedure for this installation.",
    "The up cable has failed. Plan to pitch up with the trim tab.": "In the handbook’s broken up-cable example, pulling back has no effect. Here the yoke still controls pitch. Maintain control and follow the trim checklist. Depending on the system, manual trim may still work."
  }
};

export default applyFeedback(notes, rev);
