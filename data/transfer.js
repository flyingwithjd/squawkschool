// One more decision after a practice answer. Each case is unscored and
// read only on request. Both options rotate. Keep the sound choice first.
// [question, sound choice, competing choice, feedback, optional source]
export const transfers = {
  "gl18-01": [
    "You reset to the local pressure setting before crossing a ridge in very cold air. What error could remain above the reporting airport?",
    "Your true altitude can still be lower than indicated", "The local setting always cancels the temperature error",
    "The pressure setting corrects the reference. Cold air compresses the height between pressure levels, which can reduce terrain clearance.", "PHAK 8"
  ],
  "gl18-02": [
    "The pitot opening and drain both ice shut. Static pressure is still available. During a climb at steady actual speed, what may the airspeed indicator do?",
    "Indicate an apparent increase in speed", "Fall to zero as trapped pressure escapes",
    "With both openings closed, pitot pressure is trapped. Static pressure falls as you climb. The indicated difference grows. Maintain control, leave icing safely and use the aircraft procedure.", "PHAK 8 · AFH 18"
  ],
  "gl18-03": [
    "The vacuum instruments appear normal but the electrical system fails in a conventional trainer. Can you count on the electric turn coordinator?",
    "No. Check its own power source and failure indication", "Yes. Normal vacuum pressure keeps its gyro spinning",
    "Check what powers each instrument in the actual airplane. A normal suction indication says little about an electrically powered gyro.", "PHAK 8"
  ],
  "gl18-04": [
    "True course is 072°. Wind correction is 5° left, variation is 8° west and the card says steer 074° for 075°. What compass heading do you use?",
    "074° compass", "075° compass",
    "072° less 5° gives 067° true. Add 8° west for 075° magnetic. The correction card gives the final 074° compass heading.", "PHAK 16"
  ],
  "gl18-05": [
    "A night VFR airplane flight needs 8 gallons to the first intended landing. At 8 gallons per hour in normal cruise, how much usable fuel covers that trip and the required reserve?",
    "14 gallons before extra margin", "12 gallons before extra margin",
    "At night plan at least 45 minutes after the first intended landing point. That’s 6 gallons at this rate. Add them to the trip fuel and allow a practical margin.", "§91.151(a)"
  ],
  "gl18-06": [
    "The CDI is centered with 225° selected and a FROM indication. Which radial are you on?",
    "225° radial", "045° radial",
    "With a valid centered FROM indication, the OBS reads the radial directly. The airplane’s heading can be different.", "PHAK 16"
  ],
  "gl18-07": [
    "You’re uncertain of position. A cloud layer rules out a safe climb. When should you ask for help?",
    "While holding a safe flight path in visual conditions", "After finding a way to climb for better radio coverage",
    "A climb can help reception only if conditions allow. Maintain control, stay clear of hazards and ask early while you still have choices.", "AIM 6-2-1 · PHAK 16"
  ],
  "gl18-08": [
    "A red position light holds nearly the same bearing and grows brighter. What deserves immediate attention?",
    "Potential traffic conflict on a closing path", "Which landing runway the other aircraft will use",
    "The color suggests you’re seeing its left side. Little bearing change and apparent closure deserve prompt attention. Keep looking and take action as needed to avoid a collision.", "AFH 11 · §91.113"
  ],
  "gl18-09": [
    "On a dark approach the runway lights are unusually bright. How might this change what you think you see?",
    "The runway may seem closer than it is", "The runway may seem farther than it is",
    "Bright lighting against sparse surroundings can make the runway appear closer, inviting a high approach. Check the visual glidepath and altitude.", "AIM 8-1-5"
  ],
  "gl18-10": [
    "Sunset is 19:30 and evening civil twilight ends at 20:00. A full-stop landing at 20:15 is logged at night. Does that landing count toward ordinary night passenger currency?",
    "No. The currency window starts at 20:30", "Yes. The landing was logged at night",
    "The window to count these landings begins one hour after sunset and ends one hour before sunrise. Logging night uses the civil twilight boundaries instead.", "§§1.1, 61.57(b)"
  ],
  "gl18-11": [
    "Your friends arrange a ride home. The ceiling stays below your personal minimum. Which risk is still unresolved?",
    "The environment, because the ceiling is too low", "External pressure, because the friends found a ride",
    "The change reduces the deadline pressure. The weather still falls outside your limit, so change or postpone the flight.", "PHAK 2"
  ],
  "gl18-12": [
    "Required flight crew spend 20 minutes at a cabin pressure altitude of 13,000 ft and climb to 14,500 ft. When does the rule require them to use oxygen?",
    "For the entire time above 14,000 ft", "Only after another ten minutes at 14,500 ft",
    "Above 14,000 ft cabin pressure altitude, required minimum flight crew must have and use supplemental oxygen throughout. The 30-minute allowance no longer applies.", "§91.211(a)"
  ],
  "mn1-13": [
    "In a small airplane certificated under Part 23 in 2001, a pilot says the anticollision system is only on the night list. Check that claim for day VFR.",
    "Check the approved system under the day rule for this airplane too", "Check the approved system only when the pilot plans night operations",
    "The small civil airplane here was certificated under Part 23 after March 11, 1996. See §91.205(b)(11) and check the other requirements for this airplane.", "§91.205(b)(11)"
  ],
  "mn1-07": [
    "A pilot is still angry after a confrontation and wants to prove a point. Which IMSAFE question addresses the anger itself?",
    "Emotion, because the argument may affect judgment", "Fatigue, because the argument demands attention",
    "An intense emotion can bias a risk decision even after a full night of sleep. Resolve the issue and reassess fitness before flying.", "PHAK 2"
  ],
  "mn1-06": [
    "A U.S. aircraft station is carried voluntarily and flies and communicates only domestically. How is it normally licensed?",
    "By rule, without an individual station license", "By the pilot’s restricted radio operator permit",
    "Voluntary carriage and entirely domestic flights and communications meet the licensing-by-rule conditions in §87.18(b). The operator’s permit is separate.", "47 CFR 87.18(b)"
  ],
  "mn1-08": [
    "You have a reachable landing site after a power loss. Workload permits an emergency call now, before the checklist is complete. Should you wait for D in ABCDE?",
    "Declare distress now while protecting the glide and landing option", "Complete every checklist item before making the emergency call",
    "Declare as soon as practicable. The reminder helps organize tasks. Aircraft control and the landing plan remain priorities throughout.", "AIM 6-3 · AFH 18"
  ],
  "mn1-25": [
    "After a run-up interruption you recall saying “seats,” but one passenger’s belt is open. What evidence completes the check?",
    "Seeing the seat secure and restraints correctly fastened", "Recalling that you read the item and heard a reply",
    "Confirm the actual cabin condition. If an interruption leaves doubt, return to a known point on the written checklist and repeat the affected items.", "AFH 2 · §91.107"
  ],
  "mn1-27": [
    "At a towered airport you’ve verified the code and altitude reporting. Tower says “line up and wait.” What does action allow?",
    "Line up as cleared and wait for a takeoff clearance", "Start the takeoff once you can see the runway is clear",
    "The memory aid doesn’t grant takeoff authority. Continue to scan, and wait for the separate clearance.", "AIM 4-3 · §91.129"
  ],
  "mn1-29": [
    "Your true heading after correcting for wind is 164°. Local variation is 6° west. Which magnetic heading goes into the compass card?",
    "170° magnetic", "158° magnetic",
    "Add west variation when converting from true to magnetic. Use the compass card for the resulting magnetic heading.", "PHAK 16"
  ],
  "mn1-31": [
    "You’ve told ATC you’re unsure of position. Which detail would help a controller narrow down where to look?",
    "Last confirmed position, time over it, heading and altitude", "Planned destination, planned arrival time and parking request",
    "State what you actually know. Details of the last fix and your motion since then help narrow the search. Give additional information as requested and workload allows.", "AIM 6-2-1 · PHAK 16"
  ],
  "ad2-14": [
    "You switch to an into-wind runway and receive new taxi instructions. What should happen next in 3P?",
    "Look for new hazards, including any runway crossing and the usable length", "Finish taxiing before evaluating the decision because the wind is favorable",
    "The old crosswind concern is smaller, but the pavement, traffic and route may all have changed. Check the new risks before proceeding.", "PHAK 2"
  ],
  "ad2-08": [
    "After a diversion you expected a strong tailwind. The groundspeed stays much lower than planned. How do you evaluate the outcome?",
    "Recalculate arrival fuel and check whether the new route still works", "Keep the planned arrival fuel because the flight has already diverted",
    "The chosen solution depends on the flight time. Check actual progress now and look for another safe option if the margin is disappearing.", "PHAK 2 Fig 2-14"
  ],
  "ad2-11": [
    "Replacing a fouled plug is taking time and your passenger must reach a meeting. What would address both the defect and the deadline?",
    "Arrange ground travel and resolve the maintenance issue before flight", "Offer a shorter flight once the run-up sounds better than before",
    "A time limit doesn’t establish airworthiness. Resolve the defect, confirm any required maintenance release and check the airplane meets its operating criteria.", "§91.7 · PHAK 2"
  ],
  "ad2-20": [
    "You’re tired after work and worried your friends will miss a concert if you cancel. Which part is the external pressure?",
    "The expectation that you’ll get them to the concert on time", "The fatigue that might impair your decisions on the way home",
    "Fatigue belongs under Pilot. The deadline is a separate pressure. Arrange a backup ride and deal with your rest separately.", "PHAK 2"
  ],
  "ad1-02": [
    "You keep thinking about an argument and miss the same item twice on the ramp. What would help most?",
    "Stop the preflight and reassess whether you can focus on flying", "Restart the checklist more slowly to make up for lost attention",
    "A checklist catches the missed item. It can’t keep an unresolved worry from stealing attention again in flight. Delay if you can’t focus.", "AIM 8-1-1 · PHAK 2"
  ],
  "ad1-04": [
    "After several short nights, the pilot feels fine. A crewmate notices late calls and a missed turn. Which evidence matters?",
    "The missed tasks are warning signs even if the pilot feels fine", "Feeling fine is stronger evidence because sleep needs vary by pilot",
    "Fatigue can impair self-monitoring. Speak up and make a safe plan to stop the flight and rest.", "PHAK 17 · AIM 8-1-1"
  ],
  "ad1-06": [
    "Only one aircraft is available tomorrow. You’ll lose the booking if you cancel today. In PAVE, where does the urge to go belong?",
    "External pressures, because the schedule is pushing the decision", "Aircraft, because the issue is how often the airplane is available",
    "The airplane’s condition hasn’t changed. The booking creates a reason to accept a risk you might otherwise avoid.", "PHAK 2"
  ],
  "ad1-12": [
    "A pilot is unsure of position and thinks, “Nobody can do anything now.” Which thought helps break that pattern?",
    "I can keep flying, check my position and ask for help right away", "I have nothing to prove to anyone about my navigation skills",
    "Counter resignation with an action that can influence the outcome. Asking for help early preserves choices.", "PHAK 2 Fig 2-4"
  ],
  "gl16-41": [
    "Both panel displays agree on a 75-mile leg. Your independently plotted log shows 25 miles. Which evidence needs checking?",
    "The destination identifier and each leg against the chart", "Whether the two displays match when you change their scale",
    "The displays may share one wrong entry. Resolve the discrepancy before departure by comparing identifiers, positions, courses and distances with an independent reference.", "PHAK 2"
  ],
  "gl16-42": [
    "You’re overloaded approaching a busy towered airport. You don’t have time to set up a requested runway change safely. What helps?",
    "Tell tower you’re unable and request more time or another option", "Accept the change and sort out the new approach while turning",
    "Maintain control and a safe flight path. Tell ATC about the problem early so you can agree on a workable plan and complete the checks.", "PHAK 2"
  ],
  "gl16-34": [
    "You’re head-down troubleshooting. The passenger calls out traffic just ahead. Does a sterile cockpit mean they should have stayed quiet?",
    "No. Act on the traffic alert and keep flying the airplane", "Yes. Hold even urgent reports until the gauge is sorted",
    "A traffic warning belongs in the cockpit right now. Put the optional task aside, look for the aircraft and maintain separation. Agree on that exception before takeoff.", "PHAK 2"
  ],
  "gl16-31": [
    "You’re still in clear air. The road climbs toward cloud ahead. Where is the best time to change plans?",
    "While there is still room to turn in good visibility", "Once the road fades and the ceiling forces a descent",
    "Waiting spends the room needed to turn. A visible road tells you little about wire clearance, cloud clearance or visibility beyond the next bend.", "PHAK 2, Fig 2-15"
  ],
  "gl16-28": [
    "You changed course and now the next landmark is easier to see. Which part of DECIDE checks that effect?",
    "Evaluate the result", "Estimate the urgency",
    "Estimate asks how soon you need to act. Evaluate checks what actually happened after you acted. Continue monitoring the new route.", "PHAK 2 Fig 2-14"
  ],
  "gl16-24": [
    "You correctly read that a runway is closed. You dismiss the notice because you see no X. Why is this confirmation bias?",
    "You rejected evidence that challenged your plan.", "You heard the runway you expected without noticing.",
    "The pilot registered the conflict and discounted it. Temporary closures can lack visible markings. Stay clear and verify the current status before proceeding.", "RMH 6 · AIM 2-3"
  ],
  "gl16-20": [
    "This time the pilot knows the rule applies but says, “That accident could never happen to me.” What belief needs challenging?",
    "Invulnerability. I’m exposed to the hazard too.", "Macho. I have no need to impress anyone.",
    "The clue is immunity to harm. The pilot mentioned no audience or test of skill. Match the response to the reason for discounting the hazard.", "PHAK 2 Fig 2-4"
  ],
  "gl16-17": [
    "A passenger feels ill and you choose an earlier stop. You’re about to enter it on the GPS while close to traffic. Which part of the 5P review should change when you do that?",
    "Programming. Keep flying and watching for traffic first.", "Plane. Check whether your aircraft is equipped with GPS.",
    "A route change creates a programming task at the very moment you need your eyes outside. Manage that task when you have the capacity and request help if needed.", "PHAK 2"
  ],
  "gl16-13": [
    "You assessed a weather hazard and flew to an alternate. You’re now checking whether the change worked. Why do this immediately?",
    "The diversion changes the risks you face.", "The diversion ends the need to assess risk.",
    "Check the actual result of the action. A headwind on the new route can turn an adequate fuel margin into a problem. Run the 3Ps again whenever conditions change.", "PHAK 2"
  ],
  "gl16-10": [
    "The wind is still 12 kt, now 30° off the runway nose. Your personal crosswind limit is 10 kt. What do you know so far?",
    "The crosswind is 6 kt. Check everything else.", "The full 12 kt still counts as crosswind.",
    "At 30° off the nose, half the wind speed acts across the runway. The new alignment meets this one limit. Check other conditions, performance and pressure to arrive.", "PHAK 2, 11"
  ],
  "gl16-05": [
    "Two runways have the same surface and length. One has a wall just beyond the end. What does the wall most directly change for an overrun?",
    "How severe the consequences could be", "How likely the brakes are to lose grip",
    "The wall makes leaving the pavement more dangerous. Surface condition and braking performance affect whether you can stop in time.", "RMH 4 · PHAK 2"
  ],
  "gl16-01": [
    "You planned to turn back if the cloud base kept lowering at a checkpoint. It has, but another pilot says the route was open earlier. Which evidence should drive your decision?",
    "Use the current trend and the limit you briefed", "Use the earlier crossing as proof the route is open",
    "The earlier flight is one observation. Conditions have changed, and your checkpoint was chosen so you could still take the alternative.", "PHAK 2 · Risk Management Handbook"
  ],
  "gl17-01": [
    "Your third-class exam was February 5, 2026, at age 40. If there is no shorter limitation, which is the last day it supports private privileges?",
    "February 29, 2028", "February 5, 2028",
    "The 24th calendar month after February 2026 is February 2028. Its last day in that leap year is the 29th.", "14 CFR 61.23(d)"
  ],
  "gl17-03": [
    "You have recovered from an illness, but the treatment still prevents you from meeting the required medical standard. Does recovery alone settle the issue?",
    "No, the treatment can still ground you", "Yes, only the underlying illness matters",
    "Check the condition and the effects of treatment separately. Do not serve as PIC or a required pilot crewmember under those circumstances.", "14 CFR 61.53(a)"
  ],
  "gl17-05": [
    "The airplane is authorized for seven and has a maximum takeoff weight of 12,800 lb. Today it weighs 11,000 lb at takeoff. Does the airplane meet the BasicMed weight limit?",
    "No, use the aircraft’s maximum takeoff weight", "Yes, compare the limit with today’s loaded weight",
    "BasicMed caps the authorized maximum at 12,500 lb. A lighter load doesn’t change that figure.", "14 CFR 61.113(i)"
  ],
  "gl17-44": [
    "A passenger took a dive with no required stop 14 hours ago. You plan to top out at 7,500 feet, then accept a reroute to 9,500 feet. What does the reroute change?",
    "The new altitude calls for a longer wait", "The same dive means the same wait",
    "Crossing 8,000 feet MSL changes the minimum FAA recommendation from 12 hours to 24 hours for this dive. Recheck the plan before committing.", "AIM 8-1-2 · PHAK 17"
  ],
  "gl17-07": [
    "You finished a drink at 10 p.m. Which time marks the end of the federal eight-hour restriction alone?",
    "6 a.m. the next day", "10 a.m. the next day",
    "Count eight hours from the last drink. Even at 6 a.m. the other restrictions still apply. Allow a wider margin and reassess fitness.", "14 CFR 91.17(a) · AIM 8-1-1"
  ],
  "gl17-08": [
    "Twelve hours have passed. In this example the pilot feels fine but has an alcohol concentration of exactly 0.04. Can the pilot serve as a crewmember?",
    "No. The restriction includes 0.04 itself", "Yes. Only a value above 0.04 counts",
    "Each restriction stands on its own. The concentration limit still applies after eight hours, regardless of how the pilot feels.", "14 CFR 91.17(a)(4)"
  ],
  "gl17-12": [
    "You checked the daytime version of a cold remedy. The night version has the same brand and adds a sedating antihistamine. Which check carries over?",
    "Only the shared ingredients have been checked", "The original wait covers both versions",
    "One added ingredient can change the restrictions. Check each drug, the condition and any ground trial with your AME before flying.", "FAA OTC Medications Reference Guide"
  ],
  "gl17-41": [
    "You planned lunch and water at a fuel stop. A queue now adds an hour of loading in direct sun. Should your plan change before you feel thirsty?",
    "Arrange shade, fluids, a meal and a break now", "Keep loading until you feel the need to stop",
    "Thirst can lag behind fluid loss. Delayed meals and extra work can reduce attention before takeoff. Take care of both needs and reassess fitness before flying.", "PHAK 17"
  ],
  "gl17-39": [
    "After several demanding flights, you notice jerky corrections and a narrowing scan. You still remember the maneuver perfectly. What could be slipping?",
    "Your timing and attention, as in skill fatigue", "Only your memory of the maneuver",
    "Skill fatigue can break up a coordinated sequence and narrow the scan even when you know what to do. Recognize performance changes and get adequate rest before another flight.", "PHAK 17"
  ],
  "gl17-36": [
    "The CO detector alarms on a smooth flight. Everyone still feels fine. Can you wait for symptoms?",
    "No. Act on the alarm now", "Yes, if there is no exhaust smell",
    "CO itself is odorless. Keep control, follow the emergency checklist, shut off heat, maximize fresh air, use oxygen if safe and available and land as soon as possible. Get urgent medical help.", "PHAK 17 · FAA Carbon Monoxide Safety"
  ],
  "gl17-46": [
    "You’re making short stops in each patch of sky. A reported airplane still isn’t visible behind a doorpost. What changes the geometry of that search?",
    "Shift your head and rescan the area beyond the post", "Keep your head centered and switch to a faster sweep",
    "A nearby post moves across the background as you shift your head. Quick eye movements alone can leave the same patch hidden. Check above and below the horizon too.", "AIM 8-1-6 · PHAK 17"
  ],
  "gl17-32": [
    "The visual slope lights show you on path. The pavement is much wider than at home and makes you feel low. What might happen if you try to match the picture at home?",
    "You may raise the approach and flare high", "You may descend early and land short",
    "A wide runway fills more of the view at a given distance. Trying to shrink the picture can leave you high. Verify the runway and cross-check reliable guidance.", "AIM 8-1-5"
  ],
  "gl17-28": [
    "You’ve corrected a gradual left bank. Your instruments agree you’re level, but you now feel tipped to the right. What could recreate the original problem?",
    "Rolling left to cancel the sensation", "Holding level with a reliable instrument cross-check",
    "A quick roll to the right brought you to level. That may be the first roll you felt. Banking left to cancel the feeling puts you back in the original bank.", "AIM 8-1-5"
  ],
  "gl17-29": [
    "In a steady turn you feel upright, but your heading keeps changing and airspeed is increasing as you descend. What would a harder pull while still steeply banked risk?",
    "More load and a tightening spiral", "An automatic return to wings level",
    "Lift is tilted in a bank. Pulling to stop the altitude loss can tighten the turn. Use the trained recovery for the aircraft. A spiral dive and a stalled spin call for different responses.", "PHAK 17 · AFH 5"
  ],
  "gl17-25": [
    "Your ears cleared on the climb. Now a cold has blocked the tube and the cabin pressure is rising. Which side of the eardrum has higher pressure?",
    "The ear canal, open to the cabin", "The trapped middle ear, behind the drum",
    "The air behind the drum still has the lower pressure from higher up. Cabin air presses the drum inward. If the passage stays closed, the pressure difference can make it even harder to open.", "AIM 8-1-2"
  ],
  "gl17-23": [
    "The pilot’s fingers tingle at altitude. Oxygen is selected but flow hasn’t been confirmed. What should the pilot rule out immediately?",
    "Failure of oxygen delivery", "Anxiety before checking the oxygen system",
    "Low oxygen can cause rapid breathing. Maintain control, correct any oxygen problem, check delivery, descend safely and get help. Both conditions can occur together.", "AIM 8-1-3 · AC 61-107B"
  ],
  "gl17-19": [
    "A pilot with anemia breathes normal air at sea level but has reduced oxygen-carrying capacity. What type of hypoxia could result?",
    "Hypemic", "Stagnant",
    "The problem is capacity. A circulation problem would point to stagnant hypoxia. Both may occur without a climb.", "PHAK 17"
  ],
  "gl17-13": [
    "A sensor still reports 21% oxygen at 13,000 ft. What happens to the pressure oxygen contributes in this unpressurized cabin?",
    "It decreases with total pressure", "It stays at the sea level value",
    "The fraction is similar but the total pressure is lower. Oxygen contributes a smaller pressure, leaving less to drive it into the blood.", "AIM 8-1-2"
  ],
  "gl17-17": [
    "Your usually careful copilot at altitude sounds delighted but struggles with a familiar frequency. Is the cheerful mood reassuring?",
    "No. Treat possible hypoxia immediately", "Yes. Wait for drowsiness or blue lips",
    "Euphoria and a drop in performance can arrive together. Maintain control, use oxygen, check delivery, descend safely and seek help.", "PHAK 17 · AIM 8-1-2"
  ],
  "gl15-39": [
    "One unlit area is a known open field within reach. Another is an unmapped dark patch closer to town. Which fact matters most?",
    "The field is known to be suitable and within gliding range", "The unknown patch is closer to a line of streetlights",
    "Lights can help rescuers find you, but first protect a safe glide to suitable ground. An unlit patch may be a lake.", "AFH 11"
  ],
  "gl15-40": [
    "With a persistent alternator failure, why wait until landing is assured to extend electric flaps in this 172S NAV III example?",
    "The motor draws heavily from the remaining battery while it runs", "The flap motor needs the engine to run at cruise RPM",
    "Protect battery energy for essential loads. Selection moves an electric motor, so use the timing in your own airplane’s procedure.", "C172S POH 3"
  ],
  "gl15-37": [
    "On base at night the lights look far below. The altimeter shows you are already lower than planned. Should you descend early to see more detail?",
    "No. Recheck position, altitude and the descent plan", "Yes. Increase the descent until landmarks come into view",
    "Dark terrain can make you feel high. Preserve obstacle clearance, use independent cues and abandon an unstable approach.", "AFH 11"
  ],
  "gl15-32": [
    "You hold the brakes for run-up. A fixed taxiway light beside you starts sliding backward. What should you suspect?",
    "The airplane may be creeping forward", "The heading indicator must be precessing",
    "A fixed reference moving aft relative to the cockpit can reveal forward motion. Reduce power, stop the movement and resolve the brake concern before continuing.", "AFH 11"
  ],
  "gl15-33": [
    "You are on Bravo on the solid side of the Runway 9 holding position. Ground says “Continue taxi via Bravo.” What lets you cross?",
    "An explicit clearance to cross Runway 9, after checking for conflicts", "The taxiway name and an unobstructed view of the runway",
    "The route alone doesn’t authorize the crossing. Hold clear, get the specific clearance and read it back. Look both ways and check final before moving.", "AIM 2-3-5 · 4-3-18"
  ],
  "gl15-34": [
    "A line of lights looks horizontal after liftoff. Multiple flight instruments confirm a left bank. Which reference should guide your correction?",
    "The cross-checked instruments", "The row of lights outside",
    "The town may climb a hillside. A bank can cancel that slope in the windshield. Control attitude using the cross-check and avoid pressing on without the references you need for VFR.", "AFH 11 · PHAK 17"
  ],
  "gl15-29": [
    "The spread is still 1°C. A friend says that means fog is guaranteed in the next ten minutes. What is missing?",
    "Evidence from the weather trend, winds and local conditions", "Only the field elevation to convert the spread to a start time",
    "The small spread is a warning. Actual cooling, moisture, mixing and terrain all matter. Check for deterioration and plan an alternative before you need it.", "AFH 11 · PHAK 12"
  ],
  "gl15-30": [
    "The position light that flickered now looks steady. Does turning the anticollision lights on make the airplane ready for the night flight?",
    "No. Resolve the intermittent position light before departure.", "Yes. The brighter flashes cover its function.",
    "An anticollision system attracts attention. Steady position lights also show orientation. They serve separate purposes and the aircraft still needs approved working position lights.", "14 CFR 91.205(c), 91.209 · AFH 11"
  ],
  "gl15-17": [
    "You’re checking night equipment in a trainer that uses only circuit breakers. Which FLAPS reminder still applies even without replaceable fuses?",
    "An adequate electrical source for all installed electrical and radio equipment", "Three spare circuit breakers of every rating used in flight",
    "The spare-fuse item refers to fuses. Power for installed loads remains a separate requirement. Verify the actual equipment and limitations for your airplane.", "14 CFR 91.205(c)"
  ],
  "gl15-01": [
    "Sunrise is 06:45 and morning civil twilight starts at 06:15. You land to a full stop at 05:55. Which of the two night windows still applies?",
    "Only the window for logging night time", "Both logging night and the passenger-currency window",
    "Passenger currency stops counting at 05:45. Logging night continues until 06:15. The position lights are still required.", "14 CFR 1.1, 61.57(b), 91.209"
  ],
  "gl15-02": [
    "You will take off in Nebraska 15 minutes after sunset, before the end of evening civil twilight. Can you defer a failed position light because you’ll be back before twilight ends?",
    "No. Position lights are already required.", "Yes. Logging night starts at the end of twilight.",
    "The sunrise and sunset times control use of position lights here. Even a whole flight logged as day can require the lights.", "14 CFR 91.209(a)"
  ],
  "gl15-24": [
    "You counted one white, then a second quick white, between two green flashes. Which field would you check against the chart?",
    "A military airport", "A civilian land airport",
    "The quick pair of white flashes distinguishes the military pattern. One green and one white alone could sound like a civil airport if you missed the second white.", "AIM 2-1-9"
  ],
  "gl15-26": [
    "You first reach yellow edge lights on a 3,600 ft instrument runway. How much runway remains?",
    "1,800 ft", "2,000 ft",
    "Half of 3,600 ft is 1,800 ft, shorter than 2,000 ft. The short runway therefore has a shorter yellow section.", "AIM 2-1-4"
  ],
  "gl15-21": [
    "You’re northbound. An airplane due north points east. Which wing faces you?",
    "Its right wing, with the green position light", "Its left wing, with the red position light",
    "Picture yourself facing east in that cockpit. South is to your right. The observer is south of you and sees your green side. Establish the relative motion separately.", "AFH 11"
  ],
  "gl15-12": [
    "The runway looks narrow and distant over a dark lake, but the PAPI shows two white and two red. Are those visual impressions enough reason to descend below the indicated path?",
    "No, check your position and altitude against independent cues", "Yes, descend until the runway looks as wide as your home field",
    "A dark foreground and unfamiliar width can make a normal path look high. Two white and two red on a four-light PAPI indicate the visual path. Go around if the approach is in doubt.", "AIM 2-1-2 · AIM 8-1-5"
  ],
  "gl15-13": [
    "A sloping line of town lights looks level and you start rolling to match it. Which illusion fits?",
    "False horizon", "Autokinesis",
    "A false reference tilts your sense of level. Autokinesis is apparent movement of an isolated light after fixation. Cross-check the attitude instruments.", "AIM 8-1-5 · PHAK 17"
  ],
  "gl15-06": [
    "You can see an isolated dim light out of the corner of your eye. How do you check it again?",
    "Look about 10° to one side", "Point the center of your gaze at it and wait",
    "Moving the image off the fovea lets rods detect a faint source. A light can vanish from central view while still present.", "PHAK 17 · AFH 11"
  ],
  "gl15-07": [
    "You spent half an hour adapting to darkness. A nearby airplane’s landing light then shines into your eyes. Can you count on the same sensitivity right away?",
    "No, allow time to readapt", "Yes, the initial half hour protects it",
    "A bright exposure can reverse much of the gain quickly. Shield your eyes from glare and allow time for sensitivity to return before relying on your night scan.", "AFH 11 · AIM 8-1-6"
  ],
  "gl15-08": [
    "You already look beside a faint target. Why change your gaze again within a few seconds?",
    "A steady image can fade even off center", "Only the very center of the retina detects a weak light",
    "Rods respond well to faint light but a fixed image can fade. Keep moving between off-center points with brief stops.", "PHAK 17"
  ],
  "gl14p-20": [
    "A level VFR leg crosses 2,000 ft terrain. Magnetic course is 179° and magnetic heading is 186°. Without special ATC authorization, which cruise altitude fits above 3,000 ft AGL?",
    "5,500 ft MSL", "6,500 ft MSL",
    "Course 179° belongs to the odd-thousands plus 500 group. The heading crosses south because of the wind correction. At 5,500 you are 3,500 ft above this terrain.", "14 CFR 91.159(a)"
  ],
  "gl14p-23": [
    "The forecast puts a thunderstorm at the field shortly after your planned landing. You hear that the outflow has arrived early. Which fact matters more?",
    "The new outflow report near the runway", "The original forecast time for the rain",
    "Wind shifts and shear can reach the field before the rain. Reassess from a safe location, keep well clear of the storm and use a safe alternative. A forecast change time gives no guarantee.", "AIM 7-1 · PHAK 12"
  ],
  "gl14r-8": [
    "You cover 12 NM in eight minutes and still have 45 NM ahead. At this pace and 8 gal/h, how much cruise fuel remains to be burned?",
    "4 gallons", "6 gallons",
    "Twelve miles in eight minutes means 90 kt. The 45 NM take half an hour, so plan on 4 gallons for this segment. Add arrival fuel and check the reserve separately.", "PHAK 16 · 14 CFR 91.151"
  ],
  "gl14-36": [
    "You’re lost under a low ceiling but already in contact with ATC. Should you climb first to improve reception?",
    "Request help now while maintaining safe visual flight", "Climb toward the ceiling before making the call",
    "You already have radio contact. A climb that costs your weather margin can make the problem worse.", "AIM 6-2-1 · PHAK 16"
  ],
  "gl14-34": [
    "The chart shows only a stand-alone four-point VFR waypoint symbol and the code VPABC. How should you describe your location to ATC?",
    "Use a recognizable reference with distance and direction", "Spell out the VP code as the radio name",
    "The code is for entry and planning. A charted visual checkpoint can supply a spoken name if present.", "AIM 1-1-17"
  ],
  "gl14-35": [
    "The GPS passes its checks. The first leg runs west, but the destination and the shoreline you expect are east. Is the active leg trustworthy?",
    "Check the selected waypoint and your fix independently", "Follow the leg while the integrity indication is normal",
    "A valid position cannot tell the receiver which destination you meant to select. Maintain a safe path and resolve the mismatch.", "AIM 1-1-17 · PHAK 16"
  ],
  "gl14-24": [
    "You’re tracking inbound on the 080° radial. With no wind, what course would you set for a centered TO?",
    "260°", "080°",
    "The 080° spoke points out from the station. Returning along it calls for the reciprocal.", "PHAK 16"
  ],
  "gl14-25": [
    "The Morse identifier matches the chart on a receiver with no decoder. There’s no recorded voice. Have you identified the station?",
    "Yes, the transmitted Morse matches", "No, both Morse and voice are needed",
    "A matching transmitted identifier is positive evidence. Hearing both forms is unnecessary. Still check facility status before use.", "AIM 1-1-3"
  ],
  "gl14-26": [
    "You’re northwest of the station. A centered needle shows 135° TO. Which radial are you on?",
    "315°", "135°",
    "TO points in toward the station. Reverse 135° to find the radial extending northwest.", "IFH 9"
  ],
  "gl14-20": [
    "Flight Service accepts your revised ETA of 0010Z in place of 2330Z. Without further word, which time would normally start search procedures?",
    "0040Z, based on the update", "0000Z, based on the original",
    "Add 30 minutes to the current ETA on file. Report an emergency immediately whenever you need help.", "AIM 5-1-14, 6-2-6"
  ],
  "gl14-16": [
    "You know the last bridge crossing time and use estimated groundspeed to predict the next town. Which method made that prediction?",
    "Dead reckoning", "Pilotage",
    "The estimate comes from a known fix, direction, speed and time. Recognizing the town and road network afterward is pilotage.", "PHAK 16"
  ],
  "gl14-17": [
    "The crossing is also missing and the terrain ahead is rising. What changes?",
    "Protect clearance and ask for help early", "Keep pressing on for a third landmark",
    "Now the independent cross-check has failed. Fly the airplane and stay clear of terrain and airspace hazards while you reestablish your position.", "PHAK 16"
  ],
  "gl14p-01": [
    "You turn back along the 135 NM route. Groundspeed rises to 135 kt. What’s the new time en route?",
    "1 hour", "1 hour 30 minutes",
    "At 135 NM each hour, that trip takes exactly an hour. Recompute using groundspeed for the return leg.", "PHAK 16"
  ],
  "gl14p-02": [
    "The same 24 NM between checkpoints takes 18 minutes this time. What speed would you log?",
    "80 kt", "90 kt",
    "Longer time over the same ground means lower speed. Divide 24 NM by 0.30 hour to get 80 kt.", "PHAK 16"
  ],
  "gl14-10": [
    "Keep the 090° course and 120 kt TAS. The same 40 kt wind now comes from 135°. Which correction makes sense?",
    "About 14° right, still about 88 kt over the ground", "About 14° left, now about 152 kt over the ground",
    "Reflect the wind across your course. The crosswind changes sides, but the headwind component stays the same. Point the nose about 104° true.", "PHAK 16"
  ],
  "gl14-06": [
    "You fly east following a parallel of latitude. Which coordinate stays constant?",
    "Latitude", "Longitude",
    "A parallel circles Earth at the same north or south position. Moving east crosses meridians, changing longitude.", "PHAK 16"
  ],
  "gl14-07": [
    "A long plotted leg meets the western meridian at 082° and the eastern one at 086°. Which would you expect near the midpoint?",
    "About 084° true", "About 090° magnetic",
    "Measure from true north near the middle to get a representative angle between the ends. Magnetic variation is a later correction.", "PHAK 16"
  ],
  "gl14-02": [
    "The same checkpoint appears one inch off course on an original 1:250,000 terminal chart. How far is that?",
    "About 3.4 NM", "About 6.9 NM",
    "An inch covers half as much ground on the TAC as on the 1:500,000 sectional. Doubling the printed length leaves the ground distance unchanged.", "PHAK 16"
  ],
  "fg22-2": [
    "A large blue 8 with a small 1 appears in the next quadrant. At 8,100 ft MSL, what clearance does that number guarantee?",
    "No guaranteed clearance", "At least 1,000 ft",
    "It gives an 8,100 ft MSL maximum elevation figure. The allowances used to build the number cover charting uncertainties. You still need to plan clearance.", "FAA Chart Users' Guide"
  ],
  "fl11-01": [
    "Your instructor requests a descent at unchanged airspeed. In the control and performance method, what do you set and then check?",
    "Set pitch and power, then compare speed and altitude trend", "Set a rate on the VSI and let pitch and power follow",
    "Make a coordinated pitch and power change and verify what the airplane actually does. A conventional VSI can take several seconds to settle.", "IFH 6, 7"
  ],
  "fl11-02": [
    "You keep moving your eyes between the attitude indicator, airspeed and altimeter but never notice a 20° heading change. What was the scan error?",
    "Omission of heading", "Fixation on one instrument",
    "Attention kept moving. The missing heading check let the turn escape notice. Return to a reliable attitude reference between checks.", "IFH 6"
  ],
  "fl11-04": [
    "You roll out of a standard-rate turn 15° beyond target, right on altitude and airspeed. How does that compare with the private pilot ACS for this task?",
    "Outside the 10° rollout tolerance", "Inside the 20° straight-and-level tolerance",
    "The task matters. A turn to an assigned heading ends within 10° of the target. The 20° limit applies to straight-and-level and level-off tasks.", "ACS PA.VIII.D.S1"
  ],
  "fl11-08": [
    "Why could an immediate shallow turn toward your last clear position still be unsafe?",
    "The arc and wind could carry you toward unseen terrain", "The turn would put you on your exact inbound ground track",
    "A shallow turn takes time and room. Keep control, call for help early and evaluate the entire return path before assuming a turn is safe.", "AFH 18 · AIM 6-2"
  ],
  "gl13-40": [
    "At unchanged pressure altitude and calibrated airspeed you enter warmer air. What happens to true airspeed at trainer speeds?",
    "It rises because the air is less dense", "It falls because the air is less dense",
    "The same indicated pressure difference takes more speed through thinner air. With temperature and pressure altitude you can correct for that density change.", "PHAK 8, 11"
  ],
  "gl13-35": [
    "Start an ordinary right turn from south in the Northern Hemisphere. Which indication fits magnetic dip?",
    "The compass shows more turn than the heading gyro", "The compass shows less turn than the heading gyro",
    "Starting from south, the float compass leads. Compare the same turn from north, where it initially lags.", "PHAK 8"
  ],
  "gl13-36": [
    "Now keep heading west in the Northern Hemisphere but slow down. Which swing would you expect?",
    "A temporary swing toward south", "A temporary swing toward north",
    "Deceleration on either east or west in the Northern Hemisphere can show a false southerly turn. Let the card settle at steady speed.", "PHAK 8"
  ],
  "gl1x-05": [
    "You’ve set a small nose-up attitude. What would tell you the airplane actually started climbing?",
    "A sustained increase in indicated altitude", "The pitch change on the attitude indicator alone",
    "Pitch is a control reference. Power, speed and configuration affect the resulting flight path. Verify it with the performance instruments.", "IFH 6"
  ],
  "gl13-32": [
    "The heading gyro and compass differ by 10° just as you accelerate on an easterly heading. When would you adjust a free heading gyro?",
    "After speed and heading stabilize in straight, level flight", "Immediately, while the compass card is still swinging",
    "Acceleration can momentarily move a magnetic compass away from a correct heading. Let the reference settle and account for deviation before setting the gyro.", "PHAK 8 · IFH 5"
  ],
  "gl13-34": [
    "Both displays use one AHRS. One screen goes dark. What tells you whether the surviving attitude reading is trustworthy?",
    "Cross-check an independently sensed attitude and the performance trends", "Show the same AHRS data in a second window on the working display",
    "Changing displays can help with a screen failure. A second view of one faulty sensor repeats its error.", "PHAK 8"
  ],
  "fl11-06": [
    "The attitude display shows a steep climb. Airspeed, altimeter, VSI and independent standby attitude remain steady. What do you suspect?",
    "An attitude indication fault that requires a prompt cross-check", "A confirmed nose-high upset that requires an immediate push",
    "A convincing display can fail. Cross-check independent references, keep control and follow the aircraft failure procedure. An abrupt input on one bad reading can cause a real upset.", "IFH 7 · ACS PA.VIII.E"
  ],
  "fl11-07": [
    "You level the wings in a nose-low recovery and altitude is still falling rapidly. Why check pitch and airspeed next?",
    "Removing bank alone can leave the airplane diving", "Wings level automatically ends a descent",
    "Check speed and load as you ease the nose up according to the airplane’s procedure. Verify that the altitude and airspeed trends stabilize.", "IFH 7 · ACS PA.VIII.E"
  ],
  "gl13-24": [
    "Now the rotor spins clockwise. You press the top of its face away from you. Where does the response appear?",
    "At the right edge of the wheel", "At the left edge of the wheel",
    "Trace a quarter turn clockwise from the top. This is precession. Tilting the free gyro’s case instead lets you see rigidity in space.", "PHAK 8"
  ],
  "gl13-30": [
    "You turn right while taxiing on level pavement. The miniature airplane indicates right and the ball moves left. What do you conclude?",
    "The turn and ball indications both fit a taxi turn", "The ball has to move right for the instrument to pass",
    "On the ground the airplane turns with little bank, so the ball moves to the outside. The miniature airplane indicates the actual turn direction.", "PHAK 8 · IFH 5"
  ],
  "gl13-15": [
    "A descent ends. The attitude looks level, the altitude is steady and the conventional VSI still shows a small descent. What would you check first?",
    "Watch the altitude trend as the needle catches up", "Raise the nose until the needle reaches zero",
    "The VSI case takes time to match the new pressure. Chasing it may start a climb. Cross-check the other indications.", "PHAK 8"
  ],
  "gl13-18": [
    "Ice also closes the drain. The static port stays clear. You slow down in level flight. What happens to the airspeed reading?",
    "It can stay at the speed shown when both openings sealed", "It will drain down to zero as you slow",
    "With both openings sealed, total pressure is trapped. Holding altitude leaves static pressure almost unchanged too. A steady needle can hide a slowing airplane.", "PHAK 8"
  ],
  "gl13-21": [
    "You climb 200 feet above the altitude where the static port plugged. The pitot inlet is clear. Which error should concern you?",
    "Airspeed reads lower than a working instrument would show", "Airspeed reads higher than a working instrument would show",
    "The trapped static pressure is too high, reducing the measured difference. Diving for the indicated speed could put the airplane in danger.", "PHAK 8"
  ],
  "gl13-07": [
    "Turn the trip around. You fly from lower to higher pressure with the old setting and hold the same indicated altitude. Assume standard temperatures. Where are you?",
    "Higher than indicated", "Lower than indicated",
    "At the original height, rising pressure would make the dial read low. Climbing to hold the old indication puts you higher. Update the pressure reference and check the resulting indication.", "PHAK 8 · AIM 7-2"
  ],
  "gl13-01": [
    "The same pitot pressure acts inside an airspeed capsule. Static pressure outside it increases. Which way does the needle move?",
    "Toward a lower indicated speed", "Toward a higher indicated speed",
    "Extra pressure outside the capsule reduces the difference across it. That has the same effect as lowering the pressure inside.", "PHAK 8"
  ],
  "gl13-03": [
    "A 172S normal-category flight starts at 2,550 lb with a published VA of 105 KIAS. Would you still use 105 at 2,200 lb?",
    "Look up the lower value for 2,200 lb", "Keep 105 since the green arc stays put",
    "This handbook gives 98 KIAS at 2,200 lb. VA varies with weight. It does not protect against repeated reversals or simultaneous large inputs on multiple axes.", "C172S POH 2 · PHAK 5"
  ],
  "gl12-02": [
    "Your ETA is 2010Z. A new line reads FM122000 18008KT 2SM TSRA BKN015CB. What does the time now mean?",
    "New prevailing conditions start at 2000Z", "Temporary conditions have ended by 2000Z",
    "FM starts a new prevailing group. Ten minutes later the storm is still in your planning picture. Choose an alternative well away from the storms.", "AIM 7-1 · AWH 27"
  ],
  "gl12-04": [
    "You have a wide exit toward clear air. A gap between strong returns appears on a datalink mosaic. What would you use the picture for?",
    "Plan a wide diversion while the exit is open", "Pick a path between the two nearest echoes",
    "A mosaic shows past radar samples. Cells move and grow, and hail and turbulence can extend outside the brightest returns. Preserve the exit.", "AIM 7-1"
  ],
  "gl12-07": [
    "You hear “Skyhawk Two Six Juliet, stand by” approaching a Class B shelf. Your route would enter the shelf. What should you do?",
    "Stay outside until explicitly cleared into Bravo", "Enter and maintain contact with approach",
    "You have communication. Class B also requires a clearance before entry. Make a plan to stay clear if the frequency is busy.", "14 CFR 91.131 · AIM 3-2"
  ],
  "gl12-13": [
    "The light is still installed. A mechanic disconnected and placarded it. The hazard determination is complete, but the maintenance entry is missing. Ready to fly?",
    "Finish the required maintenance record first", "Wait until the next inspection to log the work",
    "Deactivation involving maintenance must be performed and recorded under Part 43. A placard tells the pilot the light is out. It cannot document the work by itself.", "14 CFR 91.213(d) · 14 CFR 43.9"
  ],
  "gl12-11": [
    "ATC answers after you lose the horizon. They have you on radar. What else do they need to hear?",
    "You are in cloud and cannot fly by instruments safely", "You want a direct course back to the airport",
    "Declare the emergency. State your location and altitude if known, your limitations and what help you need. A radar target does not show the controller your qualifications or your view outside. Keep flying the airplane.", "AIM 6-2 · AFH 18"
  ],
  "em2-01": [
    "A 172S loses power in flight and you see an engine fire. Should you select the ordinary restart checklist?",
    "No. Isolate the fuel as the engine fire checklist directs.", "Yes. Restore fuel pressure to stabilize the engine first.",
    "A restart can supply more fuel to a fire. Protect the flight path, use the aircraft’s fire procedure and plan the forced landing.", "172SIM §3 · 172SPHBUS-04 §3"
  ],
  "em2-05": [
    "A student memorized master OFF first for an electrical fire. Today’s 172S has the Nav III standby battery. What comes first in this example?",
    "Standby battery OFF, then master OFF.", "Master OFF, then standby battery OFF.",
    "The standby battery can supply the essential bus independently. Check the installed panel before learning the sequence. The round-gauge example has no standby battery step.", "172SPHBUS-04 §3, 7"
  ],
  "em2-09": [
    "The Nav III example shows HIGH VOLTS. Is the ground check for LOW VOLTS at idle the right procedure?",
    "No. The panel has a separate high-voltage procedure.", "Yes. Use the same first action for any voltage warning.",
    "Overvoltage threatens the equipment and the battery. This example calls for isolating the alternator and reducing loads as directed. The low-RPM check is for a different indication.", "172SPHBUS-04 §3"
  ],
  "em2-21": [
    "With the alternator offline the radio still works. You can reach a nearby suitable field. Does the main battery ammeter give you a safe number of minutes to continue?",
    "No. It tells you the present rate of discharge.", "Yes. You can use the full rated battery capacity.",
    "The load, battery condition and remaining capacity all matter. Communicate early, use the checklist and plan a timely landing with the equipment you may have left.", "172SPHBUS-04 §3, 7"
  ],
  "fl6-10": [
    "A field is 3 NM ahead. You estimate three minutes of glide and 50 kt groundspeed into wind. Can you count on making it?",
    "No. That gives 2.5 NM even before allowing for the approach.", "Yes. Three minutes is enough if the airspeed reads 65 kt.",
    "Multiply groundspeed by minutes and divide by 60. The indicated airspeed helps you fly the glide. The ground you can cover depends on groundspeed.", "AFH 3"
  ],
  "em1-01": [
    "You used 68 KIAS in the maximum glide example. On the next flight the engine quits just after liftoff with flaps up. Which figure applies?",
    "70 KIAS from the after-takeoff procedure.", "68 KIAS from the maximum glide chart.",
    "The takeoff checklist and maximum glide chart answer different questions. The first deals with landing just after liftoff. The second describes distance in a specified glide.", "172SIM §3"
  ],
  "em1-03": [
    "Power fades before liftoff with some thrust left. Why close the throttle as you reject the takeoff?",
    "Remaining thrust would work against the brakes.", "Closing it will retract the electric flaps.",
    "Reducing thrust helps you slow down. Keep directional control, apply the brakes and follow the actual airplane’s checklist. The flap switch is a separate control.", "172SIM §3"
  ],
  "em1-18": [
    "You finish a half-circle parallel to the runway. Are you now lined up to land back on it?",
    "No. That turn also left you displaced to the side.", "Yes. Reversing the heading puts you on centerline.",
    "The turn moves you sideways as well as changing heading. Realigning takes room and height. Brief ahead-of-aircraft options with your instructor before departure.", "AFH 18"
  ],
  "em1-14": [
    "At altitude you have a suitable field in reach. The selector is on BOTH. Does that prove fuel can reach the engine?",
    "No. A separate shutoff can block both tanks.", "Yes. BOTH bypasses the shutoff on this airplane.",
    "In the example the fuel shutoff and selector are different controls. Follow the restart procedure only as time and circumstances allow, and keep flying toward the field.", "172SIM §3, 7"
  ],
  "gl9-38": [
    "The door opens on climbout and you’re still climbing normally. Your passenger starts to unbuckle. What can you do immediately?",
    "Keep everyone secured and continue flying the climb.", "Ask the passenger to reach over and hold the door shut.",
    "An unsecured passenger can create a second problem. Fly first. Follow the airplane’s procedure once stable. The FAA’s general advice for a trainer that still handles normally is an orderly return.", "AFH Ch 18"
  ],
  "gl9-39": [
    "Over dark water the weather report sounds fine, but the horizon is gone. Your instruments are reliable. What do you do?",
    "Use the instruments to level the wings and cross-check the flight path.", "Wait to enter a cloud before relying on the instruments.",
    "The absence of a usable visual reference is enough. Trust the instruments, make small corrections and declare the emergency to get help.", "AFH Ch 18 · AIM 6-2"
  ],
  "gl9-42": [
    "While talking to Approach your situation worsens. You now need immediate assistance. How do you get attention?",
    "Declare distress on the frequency already in use.", "Wait until you have changed to 121.5 and set 7700.",
    "Use the contact you have. Say Mayday, preferably three times. Keep the current code and altitude reporting unless instructed otherwise.", "AIM 6-3-1 · AIM 6-3-2"
  ],
  "gl9-18": [
    "During a practice emergency descent you’ve established a stable descent within the airplane’s limits. Why begin recovery now?",
    "You’ve met the training objective and still have recovery space.", "You must wait until the aircraft is just above the terrain.",
    "Recovery needs height. The FAA example ends the practice descent once stabilized. Long idle descents can overcool a piston engine.", "AFH Ch 18"
  ],
  "gl9-21": [
    "You followed the engine fire checklist in the example 172S. The flames are gone and a field is in reach. What comes next?",
    "Continue the forced landing with the engine shut down.", "Attempt a restart now that the flames have stopped.",
    "The cowling can hide remaining fire. Renewing the fuel supply can feed it again. The example prohibits restarting after an engine fire.", "C172S POH §3 · AFH Ch 18"
  ],
  "gl9-27": [
    "Both flaps start down. Only the right flap retracts. Which wing can drop?",
    "The right wing, now with less flap.", "The left wing, with more flap remaining.",
    "Less flap generally means less lift on that wing at the same angle of attack. Control the roll and the accompanying yaw, and protect airspeed.", "AFH Ch 18"
  ],
  "gl9-01": [
    "A pilot loses all power and must land immediately, but reaches the departure airport. How is the landing classified?",
    "Forced landing", "Precautionary landing",
    "Having a runway within reach changes the surface. The inability to keep flying makes the landing forced.", "AFH 18"
  ],
  "gl9-05": [
    "At the same mass, one airplane has half the groundspeed of the other. How much horizontal kinetic energy does the slower one have?",
    "One quarter as much", "Half as much",
    "Energy scales with speed squared. Half times half gives a quarter.", "AFH 18"
  ],
  "gl9-14": [
    "The engine goes quiet during climbout and the nose is still high. A passenger offers to get the checklist. What needs your attention first?",
    "Establish the glide and pick a landing area", "Find the restart steps before changing pitch",
    "Protect airspeed and a reachable landing option. Only use remaining time for other tasks.", "AFH 18"
  ],
  "rg3-06": [
    "The usual runway is open, but the temperature is much higher than yesterday. Is the last takeoff roll enough to plan today’s?",
    "No. Use today’s performance data and available length", "Yes. The runway length hasn’t changed",
    "Warmer air can increase the distance required. Check weight, wind, temperature, pressure altitude and the actual surface before choosing a runway.", "14 CFR 91.103 · PHAK 11"
  ],
  "rg3-20": [
    "A failed instrument isn’t on your day VFR list. The airplane’s equipment list requires it for this operation. Can you simply placard and ignore it under §91.213(d)?",
    "No. A required item blocks that path", "Yes. The day VFR mnemonic decides",
    "The equipment list is a separate check. A placard can identify an inoperative item but cannot override the airplane’s requirements.", "14 CFR 91.213(d)"
  ],
  "rg2-02": [
    "You turned away from an ATC clearance to handle an immediate in-flight emergency. What follows?",
    "Tell ATC about the deviation as soon as possible", "Wait for a written request before telling ATC",
    "ATC needs to know your new path. A written FAA report of a Part 91 deviation, if requested, is a separate task.", "14 CFR 91.3, 91.123(c)"
  ],
  "rg2-03": [
    "You can read the airworthiness certificate at the cabin entrance. Where must the registration be?",
    "Aboard the airplane, with an effective registration", "On public display beside the airworthiness certificate",
    "Check both. The cabin or cockpit entrance display rule applies to the airworthiness certificate. Registration has a carriage requirement.", "14 CFR 91.203"
  ],
  "rg2-07": [
    "An annual was approved on February 29 of a leap year. When does it normally run out?",
    "The end of February the following year", "The first day of February the following year",
    "Count 12 calendar months. The end of February still exists in the following year, even though the 29th doesn’t.", "14 CFR 91.409(a)"
  ],
  "rg2-08": [
    "A student rents the school trainer for solo practice under the ordinary annual program. Does that rental alone trigger the 100-hour rule?",
    "No, renting alone doesn’t trigger it", "Yes, because the school owns the airplane",
    "Ask what the operation is. The solo rental alone involves neither paid instruction in an airplane the instructor provides nor carriage of a person for hire. Check all other requirements and school policy.", "14 CFR 91.409(b)"
  ],
  "gl1-25": [
    "A 15-year-old wants to start flying a 172 with an instructor. What can the school schedule?",
    "Dual instruction before the student certificate", "No flight training until the 16th birthday",
    "The minimum age of 16 applies to the student certificate for airplanes. The instructor can teach earlier. Solo adds training, qualification and endorsement requirements.", "14 CFR 61.83, 61.87"
  ],
  "rg1-07": [
    "Your 172S solo entry is 40 days old and has no tail-number restriction. Is a new tail number on a second 172S itself a model change?",
    "No. Check all other limits and the airplane’s equipment", "Yes. Every registration is a separate make and model",
    "A registration identifies an individual airplane. Check the model, instructor limits and your readiness to use this airplane before the flight.", "14 CFR 61.87, 61.89"
  ],
  "rg1-12": [
    "The airspace and daytime student rules would allow 4 SM today. The logbook says at least 5 SM. Which limit controls?",
    "Wait for at least 5 SM", "Use 4 SM while remaining in the pattern",
    "You must meet every applicable limit. Staying local doesn’t cancel a written restriction.", "14 CFR 61.89"
  ],
  "rg1-19": [
    "You’ve done several night landings with an instructor at the airport. You have only a daytime solo endorsement. What is still missing?",
    "Night solo authorization, with all required training verified", "Only a call confirming the lights work tonight",
    "The check also includes night navigation training near the airport and a night solo endorsement for the specific aircraft make and model.", "14 CFR 61.87(o)"
  ],
  "gl11r-01": [
    "A friend joins your planned trip. A wet rental with fuel costs $180 and landing fees add $20. You also pay a separate $40 insurance premium. How much can the friend contribute?",
    "Up to $100", "Up to $120",
    "Only $200 qualifies here. With two people aboard you cover at least half. Insurance is outside this exception and fuel is already in the rental.", "14 CFR 61.113(c) · AC 61-142"
  ],
  "gl11r-05": [
    "Your only qualifying flight review was February 1, 2026. Does it cover a flight on February 29, 2028?",
    "Yes, through that date", "No, only through February 1",
    "A review can cover the entire corresponding calendar month two years later. Leap day is still February. Check recent experience separately if passengers will join you.", "14 CFR 61.56(c)"
  ],
  "gl11-01": [
    "You found Class C’s legal boundary in Part 71. Where would you look up the operating rule for entering it?",
    "Part 91", "Part 61",
    "Location and entry are separate questions. Part 71 defines the area. Read §91.130 for operation there. Pilot qualifications are another check.", "14 CFR 71.1, 91.130"
  ],
  "gl11-34": [
    "Training moves from Field A to B for your first solo. Both have a Runway 9. Whose pattern procedures must the test include?",
    "Field B’s", "Field A’s, because that is your base",
    "The field proposed for solo is the one that matters. Identical runway numbers tell you the directions are similar. They tell you nothing about local turns or airspace.", "14 CFR 61.87(b)"
  ],
  "gl11-27": [
    "After takeoff a flight control jams, then works again. No injuries or damage. Does the operator still have to notify the NTSB?",
    "Yes, immediately", "Only if the jam recurs",
    "A flight control system malfunction is itself listed. Normal operation later doesn’t cancel the notification duty.", "49 CFR 830.5"
  ],
  "gl11r-10": [
    "An accidental airspace violation was apparent at once. The pilot first files with NASA 12 days later. What about the waiver?",
    "Outside the filing window here", "Eligible if the FAA hasn’t called yet",
    "The ten days in this example run from the event. A later enforcement inquiry does not restart the period.", "AC 00-46F"
  ],
  "gl11-22": [
    "An advisory bulletin recommends an inspection. An applicable directive independently requires the same inspection. Can you wait until the next annual if that would pass the directive’s deadline?",
    "No. The directive sets an enforceable deadline.", "Yes. The bulletin made this task voluntary.",
    "Read each document for its authority. A recommendation doesn’t cancel a mandatory action. Check the directive’s applicability, due point and compliance record.", "14 CFR 39.7, 39.11, 91.417"
  ],
  "gl11-07": [
    "The mechanic confirms yesterday’s inspection was complete. You find a fresh fuel leak on the ramp. Who decides whether to accept the airplane for flight?",
    "As PIC, stop and have the leak evaluated.", "The shop already made the decision at the inspection.",
    "An inspection records conditions at that inspection. The owner or operator must maintain the aircraft and the PIC must judge its present condition for safe flight.", "14 CFR 91.7, 91.403"
  ],
  "gl11-12": [
    "The day VFR equipment list in this trainer shows zero for position lights. You expect to finish taxiing in the lower 48 ten minutes after sunset, still in civil twilight. Can you defer the failed light for that plan?",
    "No. A separate use rule applies from sunset.", "Yes. The column stays at zero until twilight ends.",
    "The use rule in §91.209 applies when the sun sets, including during that last taxi. Choose a plan that avoids the requirement with a margin, or get the light repaired. Other deferral checks still apply.", "14 CFR 91.209, 91.213(d)"
  ],
  "gl10-03": [
    "A target appears on your traffic display at your altitude. Approach is busy with another aircraft. What should you do first?",
    "Scan outside for the traffic and be ready to avoid it.", "Wait to see whether ATC issues an alert first.",
    "An alert depends on someone recognizing the conflict in time. Use the display to direct your scan and keep looking for traffic it may miss.", "AIM 4-1-16, 4-1-20 · 14 CFR 91.113"
  ],
  "gl10-32": [
    "An applicable TFR starts at 1630Z. You reach the boundary at 1624Z and need nine minutes to cross. No exception applies. Keep the route at this time?",
    "No. You would have three minutes inside during activation.", "Yes. Entry is six minutes before activation.",
    "Add nine minutes to 1624Z. You clear at 1633Z, so replan. Compare the entire crossing with the effective period and build in margin.", "AIM 3-5-3"
  ],
  "gl10-24": [
    "An active MOA and an active restricted area both cross your VFR route at your altitude. Which requires advance permission to fly through the applicable restriction?",
    "The restricted area", "Both, since they are active",
    "The MOA itself allows VFR transit. Check activity, contact the controlling agency for advisories and use extreme caution. In the restricted area, verify advance permission or stay clear.", "AIM 3-4 · 14 CFR 73.13"
  ],
  "gl10-17": [
    "In Class D with 6 SM visibility, a cloud is 1,600 ft alongside you at the same altitude. Does that spacing meet basic VFR?",
    "No. You need 2,000 ft beside it.", "Yes. You have more than 1,000 ft.",
    "Measure sideways here. The 1,000 ft rule applies above a cloud in this class.", "14 CFR 91.155"
  ],
  "gl10-19": [
    "At exactly 10,000 ft MSL within a Class E area that starts far below, you have 6 SM visibility and a cloud 4,000 ft off the wing. Enough horizontal space?",
    "No. One statute mile is 5,280 ft.", "Yes. More than 2,000 ft is enough.",
    "The higher row starts at 10,000 ft MSL. Good flight visibility cannot make up for the missing 1,280 ft beside the cloud.", "14 CFR 91.155"
  ],
  "gl10-21": [
    "A Class E surface airport reports 5 SM visibility and OVC008. May you enter the pattern beneath it on basic VFR?",
    "No. The ceiling is only 800 ft.", "Yes. The visibility is above 3 SM.",
    "The airport surface area has a separate ceiling test. A path below an 800 ft ceiling fails it even in excellent visibility.", "14 CFR 91.155(c), (d)"
  ],
  "gl10-23": [
    "An endorsed solo student sees 6 SM in flight at night, with 4 SM at the surface. Does the student meet both visibility limits?",
    "No. Surface visibility falls short.", "Yes. The cockpit view meets 5 SM.",
    "The nighttime student rule tests each visibility. Four miles at the surface fails even though you can see farther in flight.", "14 CFR 61.89(a)"
  ],
  "fg26-1": [
    "Imagine the same airport with a dashed magenta circle added around its runways. What would begin at ground level while it’s in effect?",
    "Class E", "Class G up to 700 ft",
    "Inside the dashed area, the floor reaches the surface. The shaded transition area outside it still has its own higher floor.", "FAA Chart User’s Guide · AIM 3-2-6"
  ],
  "fg21-1": [
    "Imagine a towered field with a dashed blue boundary, a boxed −42 and a Bravo shelf starting at 4,200 ft MSL. Where is an airplane exactly at 4,200 ft?",
    "In the overlying Bravo shelf", "At the included top of Delta",
    "That minus excludes 4,200 from Delta. In this example Bravo begins at that altitude. Obtain the clearance before climbing into it.", "FAA Chart User’s Guide · AIM 3-2-3"
  ],
  "fg23-1": [
    "You are at 1,100 ft MSL beneath a 41 over 13 sector. Your route goes toward a 41 over SFC area. At the same altitude, can you remain below Charlie all the way?",
    "No. Contact Approach before reaching the surface area.", "Yes. You’re 200 ft below the 1,300 ft shelf.",
    "The outer floor applies only until you reach the inner boundary. Inside the surface area, Class C reaches the ground.", "AIM 3-2-4 · FAA Chart User’s Guide"
  ],
  "gl10p-02": [
    "A different Bravo shelf shows 90 over +40. At precisely 4,000 ft MSL, where are you relative to this shelf?",
    "Below Bravo in that sector", "Just inside Bravo",
    "The plus puts the base above 4,000 ft. An ordinary 40 would include 4,000 ft. Avoid planning right on the boundary.", "FAA Chart User’s Guide"
  ],
  "fg20-3": [
    "A diversion passes near a W- area over domestic coastal water. What do you need to check?",
    "Its limits, times and current activity", "Only whether you cross into international waters",
    "Warning areas may be over domestic waters, international waters or both. Hazardous activity can affect your route on either side.", "AIM 3-4-4"
  ],
  "gl10-12": [
    "Terrain is 2,300 ft MSL. On the shaded side of the magenta band, with no other designation, where does Class E begin?",
    "3,000 ft MSL", "3,500 ft MSL",
    "The magenta band gives a 700 ft AGL floor. Add that height to the local terrain. A different terrain elevation means a different MSL floor.", "FAA Chart User’s Guide · AIM 3-2-6"
  ],
  "gl10-15": [
    "A surface area is Class E. A pilot wants to cross the boundary under basic VFR without talking to ATC. Which detail would make you check for a separate call requirement?",
    "An operating tower on the route", "A magenta line instead of a blue one",
    "Check the facility, location and altitude. Class E alone generally allows a basic VFR crossing without contact. Operations involving an airport with an operating tower have their own communication rule.", "14 CFR 91.127(c) · AIM 3-2-6"
  ],
  "gl10-01": [
    "The tower has closed and the Chart Supplement says “other times Class E.” Is the surface airspace controlled for this basic VFR arrival?",
    "Yes. Apply the Class E weather requirements.", "No. Without a tower it must be Class G.",
    "Class E remains controlled. A closed tower changes which frequency and procedures you use. Check the published hours, NOTAMs and local traffic.", "AIM 3-2-5 · AIM 3-2-6"
  ],
  "gl10-05": [
    "Approach tells you “Skyhawk Five Hotel Lima, radar contact, expect Bravo clearance in two minutes.” The shelf is a minute ahead. What do you do?",
    "Keep clear and tell Approach you’re nearing the shelf.", "Fly inside because the delay is only a minute.",
    "“Expect” describes what may happen next. Before entering you need the actual clearance. Allow enough distance to turn away.", "14 CFR 91.131 · AIM 3-2-3"
  ],
  "gl10-06": [
    "Approach says “Skyhawk Five Hotel Lima, remain outside Charlie.” They used your identification. Now what?",
    "Acknowledge and keep clear of Charlie.", "Enter now that you have two-way contact.",
    "The controller answered you and gave a restriction in the same call. Satisfy both parts by maintaining communication and remaining outside.", "AIM 3-2-4 · 14 CFR 91.123"
  ],
  "gl10-11": [
    "The tower normally closes at 2100 local. A current NOTAM extends its hours and the Class D surface area until 2300. You arrive at 2130. Which plan fits?",
    "Call early and establish contact before entering Delta.", "Use the usual after-hours plan at 2100.",
    "The updated hours cover this arrival. Check current information for both the tower and the airspace before you switch to after-hours procedures.", "AIM 3-2-5 · 14 CFR 91.129"
  ],
  "gl10-10": [
    "You’re a private pilot student flying solo. Your current endorsement covers transit through one Bravo. Can you use it to cross a different Bravo if ATC clears you?",
    "No. You need training and an endorsement for that area too.", "Yes. The ATC clearance covers the change of area.",
    "The instructor signs for the specific Class B area. The ATC clearance covers the actual operation. Check both before crossing.", "14 CFR 61.95 · 14 CFR 91.131"
  ],
  "gl8p-16": [
    "At the proposed fuel stop, the latest METAR now includes TSRA. The outlook still shows pale green. Which fact changes your decision?",
    "A thunderstorm with rain is reported at the stop. Delay and reassess.", "The outlook would turn yellow if the storm mattered for landing.",
    "Even below severe thresholds, a storm can bring sudden wind changes and turbulence. The report gives you a specific hazard where you intend to land.", "AWH 24, 27.17.1 · AIM 7-1-26"
  ],
  "gl8p-13": [
    "A higher field at 5,000 ft MSL reports BKN015. A nearby pass is at 6,800 ft. What does that report tell you?",
    "The deck at the airport is at 6,500 ft MSL. Check the pass for obscuration.", "The ceiling also gives you 1,500 ft of space above the pass.",
    "The 1,500 ft applies at the field. Add field elevation before comparing with the pass. A single report can alert you to a risk but can’t describe the whole route.", "AWH 24, 27 · AWC GFA Help"
  ],
  "gl8p-04": [
    "With a 270° true wind at 42 kt, you turn from eastbound to a true course of 360°. What happens to the 42 kt tailwind?",
    "It becomes a crosswind from the left. Turn the nose west of north to hold course.", "It becomes a crosswind from the right. Turn the nose east of north to hold course.",
    "Face north on the chart. West is now on your left. A wind from the west pushes you right, so point into it. Some airspeed goes toward canceling drift.", "PHAK 16"
  ],
  "gl8p-08": [
    "The next report shows 4SM BR SCT006 SCT020. Where does the airport land on the category scale?",
    "MVFR because visibility is 4 SM", "IFR because the ceiling is 600 ft",
    "Neither scattered layer sets a ceiling. Four miles in mist puts the field in the blue band. Cloud clearance and legal limits still need a separate check.", "AWH 3.4.2.14 · 14 CFR 91.155"
  ],
  "gl8c-26": [
    "While you’re VFR on a vector, the controller calls light precipitation. You can see cloud blocking the heading. Who must act to keep the flight in visual conditions?",
    "You. Tell ATC you’re unable and request a different heading now.", "ATC. Continue on the assigned heading until the echo reaches moderate.",
    "The display tells the controller about reflectivity. Your view out the windshield tells you whether the heading is usable. Keep visual conditions and ask early for a change.", "AIM 7-1-12 · 14 CFR 91.155"
  ],
  "gl8x-09": [
    "A 15Z analysis puts the front just west of your field. At 16Z a special report shows a sharp wind shift. Which information helps locate the front now?",
    "Nearby observations on both sides of the field", "The position drawn on the 15Z analysis alone",
    "The line summarizes conditions at 15Z. Check whether wind and temperature changes have since spread through the neighboring stations.", "AWH 11, 25"
  ],
  "gl8-29": [
    "A pilot calls at 1700Z about an encounter at 1645Z. Which time should the /TM field show?",
    "1645Z, when the aircraft encountered the condition", "1700Z, when the pilot got through on frequency",
    "Use the encounter time to judge age. The weather was already 15 minutes old when the call came in.", "AWH 24.5"
  ],
  "gl8-30": [
    "A storm return disappears from the edge of a datalink display after reception drops. Does this confirm the way ahead is clear?",
    "No. Check coverage and age and plan well clear.", "Yes. A blank area is a fresh report of no precipitation.",
    "Missing data can look like an opening. A delayed or incomplete picture cannot verify a safe path through a storm.", "AIM 7-1-9 · NTSB SA-017"
  ],
  "gl8x-03": [
    "A shower appears on a radar 20 NM away but a radar much farther away shows a gap. What could account for both views?",
    "The distant beam passes above the shower", "Both radars must see rain at exactly the same height",
    "A rising beam, terrain and the times of the scans affect what appears. Check other observations and avoid using a blank patch as clearance.", "AWH 15, 24"
  ],
  "gl8-24": [
    "You need to compare the freezing level with a layer of forecast moderate icing. Which G-AIRMET group?",
    "Zulu", "Sierra",
    "Zulu covers freezing levels and moderate icing. Sierra deals with IFR conditions and mountain obscuration.", "AWH 26 · AIM 7-1"
  ],
  "gl8-25": [
    "Your destination is clear. A Tango flags moderate turbulence associated with mountain waves across your route. Does the clear report settle the choice?",
    "No. Review the altitude band, winds, terrain and alternate plans.", "Yes. With unlimited visibility there is no mountain wave concern.",
    "The turbulence can be in clear air above or downwind of a ridge. A surface observation alone cannot tell you what’s happening aloft.", "AWH 16, 19, 26 · NWS SCN 26-17"
  ],
  "gl8c-14": [
    "A 15Z icing area covers the route, but it is gone from the 18Z map. With no more precise timing, can you assume a 1730Z crossing will be clear?",
    "No, plan for icing to persist between snapshots", "Yes, the closer forecast time controls the whole interval",
    "When the hazard appears at either end of the interval, account for it throughout unless more precise information specifies a start or end. Check for updates and plan to avoid the risk.", "AWH 26"
  ],
  "gl8x-01": [
    "Airborne with no internet and time to plan a diversion. Where would you look for a Flight Service frequency?",
    "The current chart or Chart Supplement for your location", "The telephone number on your briefing receipt",
    "Use the published radio outlet and check for separate transmit and receive frequencies. If in doubt, 122.2 MHz is a common frequency. Range depends on location and altitude.", "AIM 4-2-14"
  ],
  "gl8-01": [
    "Your weather briefing is complete except for an update on a newly announced closure. What would you ask Flight Service for?",
    "An abbreviated briefing identifying the earlier source, time and the closure", "An outlook briefing because your departure time may shift",
    "An abbreviated briefing can fill a specific gap. Verify which runway or airport is affected and when before relying on the plan.", "AIM 7-1-5"
  ],
  "gl8-05": [
    "At 0010Z on day 17 your latest reports show 162353Z and a SPECI at 170004Z. Which observation is fresher?",
    "The SPECI, six minutes old", "The routine report, because 2353 is the larger number",
    "Count across midnight. The routine report is 17 minutes old. The special observation came afterward and may reflect a significant change.", "AWH 24"
  ],
  "fg12-1": [
    "A METAR shows 27012G20KT. A pilot writes “20 kt increase over 12.” What would you enter for the size of the increase?",
    "8 kt", "20 kt",
    "G20 gives the gust peak. Subtract 12 from 20 for the increase. Use the full peak when assessing the strongest wind component.", "AWH 24"
  ],
  "gl8-14": [
    "Your destination TAF looks good. Could a valley 15 SM short of the field still be closed by cloud?",
    "Yes. Check route forecasts and observations there", "No. A TAF covers the entire arrival path",
    "The main terminal forecast applies within 5 statute miles of the center of the runway complex. Terrain and weather in the valley can differ considerably.", "AWH 27"
  ],
  "fg15-2": [
    "The prevailing TAF wind is 20008KT. A TEMPO group lists 2SM RA BKN010. What wind applies during that change?",
    "Continue to use 20008KT", "Assume calm during the rain",
    "A temporary group changes only the elements it lists. Allow for reduced visibility and the ceiling while keeping the prevailing wind.", "AWH 27"
  ],
  "fg17-1": [
    "Your true course is now 050°. The wind forecast is still 2321-04. At 110 kt true airspeed, what groundspeed would you plan in level flight?",
    "131 kt", "89 kt",
    "A 230° wind blows toward 050°. This time it is directly behind the airplane. Add the full 21 kt to true airspeed.", "AWH 27 · PHAK 16"
  ],
  "gl8-16": [
    "A TAF includes FM091845 32012KT P6SM SCT025. You plan to arrive at 1835Z on day 9. Is that your prevailing group yet?",
    "No. Check the preceding group and allow for change", "Yes. The new group applies for the full 18Z hour",
    "FM specifies the minute. The forecast change comes ten minutes after your ETA, close enough to matter if you’re delayed or the weather shifts early.", "AWH 27"
  ],
  "gl7-28": [
    "A cell’s updraft has weakened. A curtain of rain sinks and spreads cool air along the ground. Where could it still disrupt a landing?",
    "At a runway beyond the rain as the gust front arrives", "Only beneath the part of the cloud still producing rain",
    "Even as a cell dissipates, air descending in the rain can spread along the surface. Watch for abrupt wind changes well away from the cloud.", "AWH 22"
  ],
  "gl7-29": [
    "During planning two storms leave a 32 NM gap edge to edge. Can a track through the middle give 20 NM from each?",
    "No. Detour well clear or wait for better conditions", "Yes. The total opening exceeds 20 NM",
    "The midpoint gives only 16 NM on each side before accounting for movement, growth or old radar data. A plotted gap alone can’t establish a safe route.", "AC 91-92 §8.2 · AIM 7-1-27"
  ],
  "gl7x-08": [
    "At sunrise you see 09004KT and WS010/09035KT in the forecast. On a descent toward 090° true, which change deserves attention?",
    "A sharp drop in headwind could reduce airspeed", "The wind direction stays steady, so shear is unlikely",
    "The headwind is 35 kt at 1,000 ft AGL and 4 kt at the surface. Speed alone can change sharply even when both winds come from the same direction.", "AWH 19, 27"
  ],
  "gl7x-15": [
    "At its source, how does a maritime polar air mass compare with a continental polar one?",
    "The maritime air tends to contain more moisture", "The continental air tends to contain more moisture",
    "Both are from cool regions. Water supplies moisture to the maritime air while continental polar air typically starts cold and dry over land.", "AWH 11"
  ],
  "gl7-23": [
    "Warmer air is advancing at the surface. What happens to it near the cooler air?",
    "It rises gradually over the denser air", "It sinks and displaces cooler air from below",
    "At a warm front the advancing warmer air rides up a gentle slope. With moisture, extensive cloud and precipitation can reach the field before the surface front.", "AWH 11"
  ],
  "gl7-19": [
    "The ceiling stays at 3,500 ft. A new scattered layer appears at 1,000 ft. Which planning task changes?",
    "Check separation from the new lower clouds", "Lower the reported ceiling to 1,000 ft",
    "Scattered coverage falls short of a ceiling, but you still have individual clouds at 1,000 ft to avoid. Check visibility, terrain and the required cloud clearances.", "AWH 24 · 14 CFR 91.155"
  ],
  "gl7-15": [
    "The thermometer reads 2 °C after a clear night. Can the wing still have frost?",
    "Yes, the wing could be colder than the air", "No, the air temperature rules it out",
    "The surface can radiate enough heat to drop below freezing while the air stays warmer. Check the entire wing and remove all contamination before flight.", "PHAK 12"
  ],
  "gl7-16": [
    "At sunrise, radiation fog still fills the valley. Can you use sunrise as a firm departure time?",
    "Wait for reports and observations to confirm it clears", "Count on sunlight clearing it by departure",
    "The surface must warm or drier air must mix in. Those changes can take time, especially with little sunlight reaching the valley floor.", "AWH 18"
  ],
  "gl7-17": [
    "Thin wisps rise off a warm lake when a much colder air mass arrives. Which process explains them?",
    "Evaporation adds moisture to the cold air", "The lake cools the passing air to its dew point",
    "Water vapor from the warmer lake mixes with cold air and condenses as steam fog. Advection fog favors moist air moving over a colder surface.", "AWH 18"
  ],
  "gl7x-13": [
    "The field reports 6 SM. Down your route, a rain shower hides the hills ahead. Which view determines flight visibility?",
    "The forward horizontal view from the cockpit", "The reported visibility at the field",
    "Look forward from the airplane. A shower can limit what you see well before it reaches the airport. Keep good references and change the plan early.", "14 CFR 1.1 · AWH 18"
  ],
  "gl7p-03": [
    "The air outside still cools 2 °C per 1,000 ft. This time the parcel starts saturated and cools 1.5 °C per 1,000 ft. What changes after the same 3,000 ft rise?",
    "The parcel ends up warmer and tends to rise", "The parcel ends up cooler and tends to sink",
    "The parcel cools 4.5 °C compared with 6 °C outside. Heat released by condensation let it stay 1.5 °C warmer. The layer is conditionally unstable.", "AWH 12, 13"
  ],
  "gl7-10": [
    "Now warm, humid air flows over cold water. Which problem could replace the bumps near the surface?",
    "A stable layer with low cloud or fog", "Stronger thermals from surface cooling",
    "Cooling from below makes a shallow layer denser and harder to mix. The air may reach saturation over the cold water. Check visibility along the coast.", "AWH 11, 18"
  ],
  "gl7-11": [
    "Around sunset you see the air temperature drop from 18 to 14 °C. The dew point remains 13 °C. Has the air gained water vapor?",
    "A narrower spread alone does not show that", "Yes, the smaller spread proves more vapor entered",
    "At constant pressure, cooling alone can bring the air closer to saturation. Look for worsening visibility and monitor changes before committing to the return leg.", "AWH 6, 18"
  ],
  "gl7-12": [
    "The next field reports 24/16 in the METAR. At about 400 ft per degree Celsius, where might rising air from that field first reach saturation?",
    "About 3,200 ft above that field", "About 1,800 ft above that field",
    "An 8 °C spread gives about 3,200 ft of lift. Dividing by 4.4 uses the Fahrenheit shortcut and would put you too low. Check observations for the actual ceiling.", "AWH 12, 24"
  ],
  "gl7x-01": [
    "Two adjacent fields are equally sunny. One is wet grass and one is dark asphalt. Could thermals develop over just one of them?",
    "Yes, the surfaces can warm at different rates", "No, they both receive the same sunlight",
    "Different amounts of energy can go into evaporation and heating. Air over warmer ground can rise even when the regional wind is light.", "PHAK 12 · AWH 5"
  ],
  "gl7-01": [
    "The flow reverses and now heads south in the Northern Hemisphere. Which way is the Coriolis deflection?",
    "West, on the right of the moving air", "East, the same direction as before",
    "Face south and point to your right. Your arm points west. The reference is the air’s own direction of travel.", "AWH 10"
  ],
  "gl7-05": [
    "The same wind from the east at 15 kt meets you on a southbound return leg. With the nose pointing south, which way will the airplane drift?",
    "Right, toward the west", "Left, toward the east",
    "East is now on your left. The wind still pushes west. Turning the airplane around changes which side feels it.", "AWH 25"
  ],
  "gl7x-06": [
    "Your airport is just west of a large lake. A local lake breeze develops on a warm afternoon. Which direction would you expect at the airport?",
    "From the east, off the lake", "From the west, off the land",
    "Air over the warmer land rises. In this example the cooler surface air replacing it comes from the lake to the east. Confirm with local observations.", "AWH 10"
  ],
  "gl7x-07": [
    "You see clear sky on the lee side of a ridge in a strong crosswind over the crest. What can you infer about sinking air?",
    "A strong downdraft could be invisible", "The lack of a cloud rules out strong sink",
    "Dry air can cross the ridge without forming a visible wave cloud. Check ridge-level winds and reports, and choose a route with room to turn away well before the ridge.", "AWH 16 · AIM 7-6-7"
  ],
  "gl6-13": [
    "The bag stays aboard but shifts 10 in farther aft. It weighs 15 lb. What is the change in moment?",
    "150 lb-in more", "150 lb-in less",
    "The new arm is longer. The 15 lb stays aboard, and its 10 in shift increases moment by 150 lb-in. Check CG again before departure.", "PHAK 10"
  ],
  "gl6-07": [
    "The wheels lift off early. Is the ability to fly a few feet above the pavement proof that you can clear a ridge?",
    "No. Check climb performance beyond ground effect", "Yes. Liftoff proves there is excess power for the climb",
    "Induced drag can be lower in ground effect. Climbing away requires sufficient airspeed and power as that benefit fades. Plan for terrain before takeoff.", "PHAK 5 · AFH 6"
  ],
  "gl6-01": [
    "The example Skyhawk table lists maximum recommended turbulence speeds of 98 KIAS at 2,200 lb and 90 KIAS at 1,900 lb. You now weigh 1,900 lb. Which value applies?",
    "90 KIAS", "98 KIAS",
    "Use the current weight. A lighter airplane reaches a given load factor with less lift. Consult its handbook for recommended speeds and keep control inputs smooth.", "C172S POH Sec 4 · PHAK 5"
  ],
  "fg40-2": [
    "At 2,800 lb, the two speed columns in knots show 64 at liftoff and 70 at 50 ft. Which one applies as the wheels leave the runway?",
    "64 kt", "70 kt",
    "Both speeds refer to the same weight. Match the column to the event. The higher speed here applies after the airplane has climbed to 50 ft.", "PHAK 11"
  ],
  "gl5p-10": [
    "A chart lists a 1,000 ft roll and 1,900 ft total, with a dry-grass allowance of 15% of roll. How much of 2,200 ft remains before any safety margin?",
    "150 ft", "15 ft",
    "Add 150 ft to 1,900 ft. That leaves 150 ft before any additional allowance. Multiplying the entire 1,900 ft by 1.15 would use the wrong base.", "PHAK 11"
  ],
  "fg37-1": [
    "The 2,800 lb row at 50 ft gives 68 knots or 78 mph. Which figure belongs on a knot-based airspeed indicator?",
    "68 kt", "78 kt",
    "Both columns describe one speed. The larger number counts statute miles per hour. Match the units on the airplane’s instrument.", "PHAK 11"
  ],
  "fg38-2": [
    "A different chart lists 500 ft of roll and 1,200 ft total. It says to add 20% of total distance to both figures. What is the new roll?",
    "740 ft", "600 ft",
    "The correction is 1,200 × 0.20, or 240 ft. Add those same 240 ft to the 500 ft roll. Read the entire note before deciding which number to multiply.", "PHAK 11"
  ],
  "fg35-1": [
    "A twin’s cruise table lists 11.5 US gal/hr per engine. For a two-hour cruise at that setting on both engines, how much fuel does the cruise segment need?",
    "46 US gal", "23 US gal",
    "Multiply 11.5 by two engines, then by two hours. Add other phases and reserves separately. Read the column heading before using any fuel figure.", "PHAK 11 · FAA Figure 35"
  ],
  "gl5x-11": [
    "At 2,550 lb with power off, full flaps and wings level, the 172S stall table gives 40 KIAS and 48 KCAS. Which number corresponds to the airspeed indicator?",
    "About 40 knots", "About 48 knots",
    "Read the indicated column. The 48 kt value in that same row and bank column is calibrated. The difference can be large at high angle of attack.", "C172S POH 5 · Fig 5-3"
  ],
  "gl5-19": [
    "An airport sits at 4,000 ft. The setting is 30.22 inHg. Estimate pressure altitude with the 1,000 ft per inch shortcut.",
    "3,700 ft", "4,300 ft",
    "30.22 is 0.30 inHg above 29.92. Subtract 300 ft. A higher setting puts pressure altitude below the field.", "PHAK 4, 11"
  ],
  "fg08-2": [
    "At a pressure altitude of 6,000 ft with a dry-air temperature of −7 °C, is density altitude above or below 6,000 ft?",
    "Below 6,000 ft", "Above 6,000 ft",
    "At 6,000 ft standard is about 3 °C. Air 10 °C colder is denser and matches the air at a lower standard altitude.", "PHAK 4, 11"
  ],
  "gl5x-01": [
    "After clearing obstacles, your objective changes to gaining as much height as possible in the next minute. Which speed serves that objective?",
    "Best rate, VY", "Best angle, VX",
    "Rate compares height gained in a fixed time. Best angle compares height in a fixed horizontal distance in still air. Use the applicable published speeds.", "PHAK 11 · AFH 6"
  ],
  "gl5-02": [
    "In a 2,175 lb loaded airplane a 15 lb bag moves from station 37 to 95. How much does the total moment increase?",
    "870 lb-in", "1,425 lb-in",
    "Subtract the old arm first. Multiply 58 inches by 15 lb. The final bag moment of 1,425 already includes the original 555 lb-in.", "PHAK 10"
  ],
  "fg32-1": [
    "A 150 lb rear passenger at station 121 adds 18,150 lb-in. If the table says moment ÷ 100, which rounded entry belongs in the sum?",
    "182", "18.2",
    "Divide by 100 to get 181.5 and use the table’s rounded 182. The same load would look ten times smaller on a chart labeled moment ÷ 1,000.", "FAA-CT-8080-2H Fig 32"
  ],
  "fg34-1": [
    "The dashed utility envelope stops at 2,000 lb. At 2,050 lb the point fits inside normal limits. Which envelope can you use for this load?",
    "Normal only", "Both if the CG is near the middle",
    "You must meet both the weight and the CG limits. Being above the utility ceiling on this particular graph rules out the category at any CG.", "FAA-CT-8080-2H Fig 34"
  ],
  "gl5-15": [
    "In a 2,000 lb airplane you shift a 40 lb bag 50 inches forward. How far and which way does the CG move?",
    "1 inch forward", "1 inch aft",
    "Moving 40 lb forward by 50 inches removes 2,000 lb-in of moment. Total weight stays at 2,000 lb, so the CG moves 1 inch toward the nose.", "PHAK 10"
  ],
  "fl10-01": [
    "On final with an operating engine, you’re getting low, slow and unstable. What decision protects your options before any stall warning?",
    "Start a timely go-around", "Raise the nose and hold the same power",
    "Pulling to stretch the glide uses up stall margin. Go around early. If a warning occurs, reduce angle of attack immediately and follow the airplane’s procedure.", "AFH 5, 9"
  ],
  "fl10-05": [
    "At high power the nose starts swinging left. Which control directly counters that yaw?",
    "Right rudder as needed", "Right aileron alone",
    "Aileron primarily changes bank. Use rudder to keep the airplane coordinated. Follow through as speed and power change.", "PHAK 5 · AFH 5"
  ],
  "fl10-06": [
    "The wings are level but the pilot pulls hard out of a dive. Can the wing stall above its familiar 1 g speed?",
    "Yes, load can rise during a pull-up", "No, that requires a steep bank",
    "An abrupt pull can raise angle of attack past critical at a higher speed. Wings level tells you very little about load during a pull-up.", "PHAK 5 · AFH 5"
  ],
  "fl10-07": [
    "On a straight final in wind from the left, a pilot lowers the left wing to check drift and uses right rudder to align. Is this the skidding-turn setup?",
    "No, it can be an intentional sideslip", "Yes, the controls oppose each other",
    "In a skid the pilot forces the nose into the turn with excess inside rudder. This pilot is maintaining alignment and correcting drift. Speed, angle of attack and aircraft limitations still matter.", "AFH 5, 9"
  ],
  "fl10-09": [
    "In recovery, the first warning has stopped. You pull back sharply and feel buffet again. Should you keep the pull to arrest the sink?",
    "No, reduce angle of attack again", "Yes, the first stall has ended",
    "The wing can stall again under the new load. Follow the aircraft procedure and restore the flight path smoothly to avoid another abrupt increase in angle of attack.", "AFH 5"
  ],
  "fl9-01": [
    "At 60° of bank half the lift acts vertically. You need 2,000 lb upward. How much total lift keeps you level?",
    "4,000 lb", "2,000 lb",
    "At 2,000 lb total, only 1,000 lb would support the weight. Double the total to get the needed vertical lift.", "PHAK 5"
  ],
  "fl9-02": [
    "In a coordinated 45° level turn the airplane carries 1.41 g. A 1 g stall occurs at 60 knots. About where is the new stall speed?",
    "71 knots", "85 knots",
    "Multiply by the square root of 1.41, about 1.19. Multiplying directly by the load would overstate the change.", "PHAK 5"
  ],
  "fl9-04": [
    "You enter at 3,500 ft and 90 kt. You see 3,450 ft, 96 kt and 51° of bank. Which value needs correction here?",
    "Bank", "Airspeed",
    "Six knots is within the ten-knot tolerance. Six degrees off the 45° target exceeds the five-degree allowance.", "ACS PA.V.A.S5"
  ],
  "fl9-07": [
    "You stabilize a steep right turn. Which wing follows the longer path?",
    "The left wing", "The right wing",
    "The left wing is farther from the center of a right turn. Its higher speed can increase lift and roll the airplane farther right.", "AFH 10"
  ],
  "fw1-07": [
    "You used 10° on a normal takeoff in the training 172S. Does the same flap angle make the short-field speeds interchangeable?",
    "No, the short-field procedure has its own targets", "Yes, flap angle alone sets the target",
    "Read the configuration and the maneuver together. In this handbook the obstacle climb calls for 56 KIAS, while a normal initial climb uses 70–80 KIAS.", "C172S 172SIMAUS-03 §4"
  ],
  "fl8-01": [
    "Calm wind, wings level. Takeoff power swings the nose left. Does turning the yoke right directly correct the yaw?",
    "No, use the rudder needed to stay straight", "Yes, the yoke directly controls yaw",
    "The yoke commands roll. The rudder controls the yaw you see relative to the centerline.", "AFH 6"
  ],
  "fl8-03": [
    "The left wind is unchanged, but you’re slowing down after touchdown. How should aileron input trend now?",
    "Increase correction into the wind", "Reduce correction until centered",
    "Less airflow over the controls means you need more deflection to protect the upwind wing.", "AFH 9"
  ],
  "fl8-06": [
    "A field sits at 4,100 ft MSL. For a visual check 500 ft above it, what altitude goes into your brief?",
    "4,600 ft MSL", "4,100 ft MSL",
    "Add the height above the airport to its elevation. Reassess stability continuously, even below the check.", "AFH 9"
  ],
  "fl8-09": [
    "The obstacle is behind you and the rest of the climb path is clear. Which target comes next in the short-field task?",
    "Best rate of climb", "Keep the obstacle speed",
    "You have the horizontal clearance. Now gain height per minute. Follow the handbook during the transition.", "ACS PA.IV.E"
  ],
  "fl8-11": [
    "You’ve just lifted off a soft strip below safe climb speed. Why could pulling up now put the wheels back on the strip?",
    "Induced drag rises as you leave ground effect", "The wheels regain drag while still airborne",
    "Stay close to the surface while you gain the speed needed to climb. Trying to climb too soon spends the energy you need to accelerate.", "AFH 6 · ACS PA.IV.C"
  ],
  "fl4-13": [
    "The visual stabilization check is still ahead. A truck stops in your touchdown zone. Wait for the check?",
    "Go around now", "Wait until the check altitude",
    "A planned check is useful for judging stability. A conflict can end the approach at any height.", "AFH 9"
  ],
  "fw1-12": [
    "You’ve set 20° flap as directed on the Nav III 172S go-around. Which speed belongs to this initial climb?",
    "60 KIAS", "65 KIAS",
    "The 65 KIAS check comes later, with a safe altitude, before the last 10° comes up.", "C172S 172SIMAUS-03 §4"
  ],
  "fl4-12": [
    "You’ve added power but the stall warning sounds as the nose rises. What comes first?",
    "Reduce the angle of attack", "Increase pitch to stop the sink",
    "Power can cause a sharp pitch-up with approach trim. Protect control and airspeed before trying to climb away.", "AFH 5, 9"
  ],
  "fl4-09": [
    "The airplane below disappears under your nose as you climb. Can you assume you’ve passed it?",
    "No, keep clear and reestablish visual contact", "Yes, it must be behind you",
    "The rising nose can hide a conflict. Keep looking for the other aircraft, adjust the path as necessary and coordinate with the tower where applicable.", "ACS PA.IV.N · AFH 9"
  ],
  "fl7-01": [
    "With an individual drop limit of 175 RPM and a split limit of 50, the drops are 90 and 160. Pass?",
    "No, the difference is 70 RPM", "Yes, both are below 175 RPM",
    "Check each drop and then compare them. An excessive split also calls for resolving the discrepancy before flight.", "C172S Nav III POH 4"
  ],
  "fl7-02": [
    "The runway is long, but you’re outside the agreed stabilization limits at the check. Does runway length cancel the brief?",
    "Go around as briefed", "Use the extra pavement to keep trying",
    "A longer runway cannot settle an unstable approach. You set the limits before the pressure to land built up.", "AFH 9"
  ],
  "wx4-04": [
    "The setting is 29.62 inHg at a 2,000 ft field. About what pressure altitude should you expect?",
    "2,300 ft", "1,700 ft",
    "The lower pressure matches a higher standard altitude. Add roughly 300 ft for the 0.30 inch difference. Reset and verify the correct local setting after any ground check.", "PHAK 4, 8"
  ],
  "wx4-06": [
    "The tower reports a strong headwind. Can you count on it to restore the engine power lost on a hot, high day?",
    "No, check the climb performance in this air", "Yes, more headwind restores sea-level power",
    "A steady headwind can improve distance over the ground while the engine still breathes thin air. Consider both the runway and the climb beyond it.", "PHAK 11"
  ],
  "wx4-17": [
    "The runway looks as if it’s passing faster than usual on final at a hot, high field. In calm air, should you slow below the planned indicated approach speed just to match the familiar view?",
    "No, cross-check the indicator and the landing plan", "Yes, hold the same visual speed over the ground",
    "Your groundspeed can be higher at the correct indicated speed. Use the handbook and check your landing margin. Go around if the approach becomes unstable.", "PHAK 11 · AFH 9"
  ],
  "wx3-01": [
    "A 20 kt headwind stays constant from five miles out to touchdown. Does that fact alone show shear?",
    "No, look for a change over distance", "Yes, any wind that strong is shear",
    "Strength and shear are different. Dropping from a 15 kt headwind to calm in one short layer could cost airspeed even though both winds are weaker.", "PHAK 12"
  ],
  "wx3-02": [
    "A calm morning surface observation shows no gusts. A strong wind blows just above a shallow inversion. What could happen on climbout?",
    "The airplane could meet an abrupt wind change", "The calm observation rules out shear",
    "Stable air can keep the surface and the faster flow aloft separate. Crossing the top of the layer can take only seconds.", "PHAK 12"
  ],
  "wx3-06": [
    "A steady west wind blows over hangars. Which side deserves particular attention on a low approach?",
    "East of the buildings", "West of the buildings",
    "A west wind travels east. Trace the airflow from its source over the roofs to the eddies downwind.", "PHAK 12"
  ],
  "wx3-09": [
    "The heavier jet has just touched down. What happened to its wake on short final?",
    "It can still be sinking or drifting", "It vanished at touchdown",
    "Generation ends at touchdown, but the circling air takes time to dissipate. Check elapsed time and wind drift even when the pavement looks clear.", "AIM 7-4-4"
  ],
  "fl6-02": [
    "The airplane heads west while the wind comes from the west. How does the bank compare to the eastbound side at the same radius?",
    "Shallower now", "Steeper now",
    "You are heading into the wind. The lower groundspeed requires less turning force for the same ground radius.", "AFH 7"
  ],
  "fl6-14": [
    "At the same airspeed the wind now pushes you away from the runway on downwind. How does the crab change?",
    "Point slightly toward the runway", "Keep pointing away from the runway",
    "Point into the wind enough to hold a track parallel to the runway. Confirm the spacing against outside references.", "AFH 7, 8"
  ],
  "fl6-09": [
    "Now the objective is greatest distance in still air. Which published speed should you look up?",
    "Best glide", "Minimum sink",
    "Minimum sink buys time. Best glide provides the greatest still-air distance per foot of height in the specified configuration.", "AFH 3 · C172S POH 3"
  ],
  "fl5-01": [
    "Instead of slipping, you just lower the nose to get rid of the same excess height. Where can the energy go?",
    "Into extra airspeed and a longer float", "Into less airspeed and a shorter float",
    "Trading height for speed can put you over the runway too fast. A planned slip increases drag, letting you lose height while managing speed.", "AFH 9"
  ],
  "fl5-03": [
    "Wind from the left. Which combination helps you stay on the original track in a forward slip?",
    "Lower the left wing and use right rudder", "Lower the right wing and use left rudder",
    "The airplane slips toward the low wing. Slipping into the wind helps you stay on track while the nose is yawed away.", "AFH 9"
  ],
  "fl5-09": [
    "A different airplane’s handbook tells you to avoid steep slips with the flaps extended. Which guidance applies?",
    "That airplane’s guidance", "The 172S example with the 20° note",
    "Flap wake and tail airflow depend on the aircraft. Review its limitations and procedures and agree on the plan with your instructor.", "AFH 9 · C172S POH 4"
  ],
  "wx2-01": [
    "You’re tracking north. Wind now pushes you east. Which way should the nose point to hold course?",
    "A little west of north", "A little east of north",
    "The push is toward the east, so the wind comes from the west. Aim a little into it to keep the ground track north.", "PHAK 16"
  ],
  "wx2-05": [
    "You crabbed into a left crosswind. You’re changing to wing-low. What keeps you aligned?",
    "Left wing low and right rudder", "Right wing low and left rudder",
    "Lower the wing toward the wind to stop drift and use opposite rudder to bring the nose onto the runway heading.", "AFH 9"
  ],
  "wx2-09": [
    "With a constant ground radius and airspeed, what happens to bank as you turn from downwind toward upwind?",
    "It decreases", "It increases",
    "You cover less ground per second as you lose the tailwind. Less turning force is needed for the same radius.", "AFH 7"
  ],
  "fg36-1": [
    "The angle off the nose decreases from 40° to 30°. Wind stays at 20 kt. Which reading falls to 10 kt?",
    "The crosswind", "The headwind",
    "Follow 30° to the same 20 kt arc. Read down for the crosswind. At 30° exactly half the wind is across the runway.", "PHAK 11"
  ],
  "wx1-06": [
    "Your personal limit is 8 kt. A fresh solo endorsement sets 6 kt. The crosswind is 7 kt. Does the flight fit both limits?",
    "No, it exceeds the endorsement", "Yes, it is below 8 kt",
    "The more restrictive condition governs. A personal limit can narrow your options, but it cannot expand a solo endorsement.", "14 CFR 61.89"
  ],
  "wx1-09": [
    "The same 1,600 ft calm figure now has a 4 kt tailwind. What distance does the example chart give?",
    "1,920 ft", "1,760 ft",
    "Each 2 kt of tailwind adds 10%. At 4 kt add two increments of 160 ft to the calm value.", "C172S POH 5"
  ],
  "rc1-02": [
    "You’ve just switched from Ground to Tower. Ground shortened your callsign. How do you identify yourself on this first Tower call?",
    "With the full aircraft identification", "With the short form used by Ground",
    "The new controller needs an unambiguous identification. Return to the full callsign for first contact. Let that controller initiate any shortening and watch for similar callsigns.", "AIM 4-2-3, 4-2-4"
  ],
  "rc1-13": [
    "Another pilot hears only the last second of your base report. Which ending tells them where to scan?",
    "The airport name", "The aircraft type",
    "Names at both ends make a partial transmission more useful on a shared frequency. Give your position and intentions and keep watching for traffic.", "AIM 4-1-9"
  ],
  "rc1-16": [
    "You heard the entire ATC instruction and it would put you into cloud while flying VFR. Which words explain the problem?",
    "“Unable due weather”", "“Say again”",
    "A repeat helps if you missed the instruction. Here you understood and can’t comply safely. Identify yourself, explain and request an alternative promptly.", "14 CFR 91.123 · AIM 4-2"
  ],
  "ap7-04": [
    "A station calls “left base Two Seven.” Two nearby airports use 27 and the same CTAF. Which extra words would resolve the biggest ambiguity?",
    "The airport name", "The aircraft type",
    "Knowing the leg and runway lets you look for traffic only once you know which airport the pilot is approaching. Use the airport name at both ends of your report.", "AIM 4-1-9"
  ],
  "ap7-11": [
    "An empty airport has two suitable runway ends, 09 and 27. Wind is from 070° magnetic. Which end has the headwind?",
    "Runway 09", "Runway 27",
    "Face about 090°. A wind from 070° meets the nose from slightly left. Face the opposite direction and the same wind is mostly a tailwind.", "AC 90-66C 11.5"
  ],
  "fg49-2": [
    "You’re landing north on 36. The short arm at the approach end runs west from its corner. What turn takes you from base onto final?",
    "A left turn", "A right turn",
    "Start at the west tip. Fly east on base, then turn left to face north along the runway. Trace toward the corner, then toward the circle.", "AIM 4-3-4"
  ],
  "ap6-15": [
    "At the same holding point the signal changes to flashing green before you move. Does flashing green authorize takeoff?",
    "No. It is a taxi clearance", "Yes. Green authorizes takeoff in either pattern",
    "On the surface steady green is the takeoff signal. Flashing green only authorizes taxi. Stay short and resolve uncertainty with tower.", "14 CFR 91.125 · AIM 4-3-13"
  ],
  "ap5-01": [
    "One white lamp on an on-path four-light PAPI turns red. Which way did your eye move relative to the path?",
    "Below it", "Above it",
    "Each lamp sends red below its transition. A third red means slightly below path. You still need the runway or its lights for lateral alignment.", "AIM 2-1-2 · PHAK 14"
  ],
  "ap5-11": [
    "At the next airport there are two quick white flashes between greens. Which detail changes your identification?",
    "The white double flash indicates a military field", "The green flash identifies a water airport",
    "Military and civilian land airports can share the two colors. Count the whites between successive greens. Water airports use yellow with white.", "AIM 2-1-9"
  ],
  "ap4-02": [
    "Taxiing from the other side of the same runway, you face 33-15. Where is the threshold for 15 now?",
    "To your right", "Still on your left",
    "Each sign arranges the runway ends from your viewpoint as you face it. Read its order before looking for traffic.", "AIM 2-3-8"
  ],
  "fg65-1": [
    "ATC instead instructs you to hold short of the ILS critical area. Which panel and marking go together?",
    "Red ILS and a yellow ladder", "Red 4-APCH and four yellow lines",
    "The ladder protects signal guidance. An APCH sign identifies a runway’s approach-area limit. Match your stop to the specific instruction.", "AIM 2-3-5 · AIM 2-3-8"
  ],
  "ap3-01": [
    "Leaving the runway you see the dashed pair first. Your nose is clear of all four lines. Can you report clear?",
    "Wait until every part is across", "Yes, the nose passed the marking",
    "The nose is the first part to cross. Keep moving until the tail and wings are clear too.", "AIM 2-3-5"
  ],
  "ap3-07": [
    "The dashes now run in a pair along the edge beside a run-up pad. What changes?",
    "They border pavement intended for aircraft", "They indicate a runway hold within 150 ft",
    "The dashes that warn of a runway flank the centerline. A dashed double edge marks usable adjoining pavement. Check the route before turning.", "AIM 2-3-4"
  ],
  "ap3r-01": [
    "A private pilot familiar with LAHSO has 2,800 ft from the threshold to the hold point. Touchdown would be 900 ft past the threshold. How much pavement would remain to stop?",
    "1,900 ft", "2,800 ft",
    "The first 900 ft are already behind the wheels. That leaves 1,900 ft to the hold point. Before accepting, check the whole landing distance with a margin for today’s conditions. A student pilot should decline.",
    "AIM 4-3-11"
  ],
  "fg64-1": [
    "You’re offered a landing that would require stopping before the same intersection at D. What should a student pilot do?",
    "Decline and request a different clearance", "Accept if there’s room before D",
    "Students should decline LAHSO. Let ATC know early, then wait for another clearance.", "AIM 4-3-11"
  ],
  "ap2-05": [
    "You pass the first group of three narrow bars and see two broad rectangles ahead. Which pair gives the visual aiming reference?",
    "The broad pair", "The first triple group",
    "The broad aiming markings are usually about 1,000 ft in. The narrower groups mark distance through the touchdown zone.", "AIM 2-3-3"
  ],
  "fg48-1": [
    "The pavement before the threshold now carries yellow chevrons. May you count it for normal rollout from the other end?",
    "No, exclude that pavement", "Yes, treat it like white arrows",
    "Chevrons exclude landing, takeoff and taxi use. The arrows at a displaced threshold have different rules.", "AIM 2-3-3"
  ],
  "ap1-01": [
    "On final your runway points about 004° magnetic. What number should you expect on a single runway?",
    "36", "4",
    "004° is close to 360°. Runway 4 would point about 040°.", "AIM 4-3-6"
  ],
  "gl4x-13": [
    "Ground assigned Runway 27. Your route crosses 18 and you heard no crossing clearance. What changes that?",
    "An explicit clearance to cross 18", "A pilot reporting clear of 18",
    "A runway can be empty and still require a crossing clearance. Hold short and ask Ground before moving across the marking.", "AIM 4-3-18 · 14 CFR 91.129(i)"
  ],
  // gl1 · Introduction to the Airplane
  "gl1-02": [
    "The rudder is moving. The fin ahead of it stays still. Which parts belong to the empennage?",
    "Both the fin and the rudder", "Only the moving rudder",
    "The empennage is the tail assembly. It includes the fixed vertical stabilizer as well as the hinged rudder, the horizontal stabilizer and the elevator on this airplane."
  ],
  "gl1t-01": [
    "A different high-wing airplane has no outside wing strut. What carries the wing’s bending load?",
    "An internal structure designed for that load", "The top skin alone because the wing is higher",
    "In a full cantilever wing the spar structure and its attachments carry the load internally. Wing height alone cannot tell you how the wing is supported."
  ],
  "gl1-16": [
    "You start full in this 172S. Starting and taxiing use 2 gallons and the trip uses 38. How much usable fuel remains before checking the reserve?",
    "13 gallons", "16 gallons",
    "Start with 53 usable gallons. Subtract 2 and 38 to get 13. The three unusable gallons were already excluded. Now compare the usable time remaining with the required reserve and your own margin."
  ],
  "gl1-21": [
    "Both wings stay level, but the nose swings right. Is that still a roll?",
    "No, that is yaw", "Yes, that is roll",
    "The nose is swinging around the vertical axis. Watch a wingtip in a roll instead. It moves up or down as the airplane rotates about the nose-to-tail line."
  ],
  "gl1-22": [
    "The nose pitches up while the altimeter still shows a descent. Could the elevator have worked normally?",
    "Yes, the flight path can lag the pitch change", "No, a pitch increase must start a climb",
    "The elevator can change where the nose points before the flight path changes much. The airplane can still be moving downhill."
  ],
  "gl1x-19": [
    "The airplane stays level but slows on a straight track. In the simple model, how do the horizontal forces compare?",
    "Drag exceeds thrust", "Drag equals thrust",
    "Being level describes height. Losing forward speed means the net force points back along the path. Equal thrust and drag would keep the speed steady here."
  ],
  "gl1x-61": [
    "The piston again moves away from the head. This time the intake valve is open. What is happening?",
    "A fresh charge is entering", "Expanding gas is delivering power",
    "Both strokes move the piston away from the head. The open intake valve identifies intake. During the power stroke, combustion pressure pushes against the piston with the valves closed in this model."
  ],
  "gl1x-13": [
    "The dark trail reappears at the same rivet after cleaning. The rivet head still looks flush. What next?",
    "Flag it for evaluation before flight", "Clear the item because the head is flush",
    "Working surfaces can produce a fresh dark trail even while the fastener looks seated. A flush head alone cannot establish the joint is sound."
  ],
  "gl1c-15": [
    "After your clear call, someone walks behind the cowling and disappears. Is silence enough to crank?",
    "Wait and positively clear the area again", "Crank after a second unanswered call",
    "The cowling creates a blind area. A person may be unable to hear or answer. Hold the start until you know everyone is clear, then repeat the clearance check."
  ],
  "gl1t-04": [
    "A mechanic clears yesterday’s dent. On today’s walkaround, a new fluid leak appears. What does the earlier sign-off tell you about the leak?",
    "The new leak still needs evaluation", "The sign-off covers it until the next inspection",
    "An earlier finding addressed the condition at that time. Establish the cause and airworthiness before flying. The pilot in command has to assess today’s airplane."
  ],
  "gl1t-05": [
    "Two trainers have the same model number but different approved equipment. Can one airplane’s supplement set the limit for the other?",
    "Only if it also applies to that airplane and installation", "Yes, the matching model number is enough",
    "Check the aircraft and equipment identifiers and the approved documents for the installation. A supplement can change limits only where it applies."
  ],
  "gl1x-69": [
    "A radio call interrupts your before-takeoff check. You remember saying the mnemonic but lose your place. What restores confidence?",
    "Return to a known point and verify every remaining item", "Resume at the next item you remember saying",
    "A familiar sequence can feel complete even if a step was skipped. Reestablish your place on the written checklist. Restart it if you cannot verify where you left off."
  ],
  // fw1 · Checklists and Flows
  "fw1m-01": [
    "You call out “brakes set” but can’t remember feeling the pedals. What would resolve the doubt?",
    "Test and set the brakes as directed and verify the result", "Have the passenger confirm they heard you say it",
    "A callout records words. Checking brake response and verifying the airplane stays put tests the actual condition. Check the remaining items from a known point.", "POH 4 · AFH 2"
  ],
  "fw1-01": [
    "You briefed everyone and checked the seats. A passenger then adjusts theirs. Which check needs to be repeated?",
    "Seat latch and restraints", "The passenger briefing alone",
    "The seat moved after you verified it. Check the new position, latch and belts before continuing. A repeated briefing can’t tell you whether the seat latched."
  ],
  "fw1-02": [
    "This NAV III PFD lights up during the standby battery check. Does that prove the avionics switches are on?",
    "No, check BUS 1 and BUS 2 directly", "Yes, the display confirms both positions",
    "The display can run on the standby supply. Check the actual switches before cranking to protect the avionics."
  ],
  "fw1-14": [
    "You return to the parked 172S and find the selector on RIGHT. What do you do for the next normal start?",
    "Verify the fuel and select BOTH as the start checklist directs", "Leave it there because that was the last verified position",
    "RIGHT isolated the tanks while parked. BOTH makes the two tanks available for the start. One airplane can need different positions in different phases."
  ],
  // fl1 · Preflight & Ground Ops
  "fl1-01": [
    "The left tank gives a clean sample. Can you skip a drain under the other wing?",
    "No, water can collect in another low spot", "Yes, the selector was on BOTH",
    "BOTH describes which tanks can feed the engine. A clean cup tells you only about that sample point. Follow the checklist at every drain."
  ],
  "fl1-14": [
    "You say “You have the flight controls.” Radio chatter masks your instructor’s reply. Who should you assume is flying?",
    "I’m still flying until we confirm the handoff", "The instructor is flying because I offered",
    "Keep flying, clarify and finish the agreed exchange. Check visually. A transfer needs confirmation from both pilots."
  ],
  "fl1-05": [
    "You turn until the wind comes from the right front in this 172S. Which aileron should now be up?",
    "The right one", "The left one",
    "The upwind side changed. Turn right to raise the right aileron and reduce the tendency of that wing to lift. Keep the elevator neutral for this trainer in a quartering headwind."
  ],
  "fl1-10": [
    "You saw 1,800 on BOTH and 1,670 on R. What should you return to before checking L?",
    "BOTH, verifying the original baseline", "Leave it on R and go directly to L",
    "With a stable reference you can measure each individual drop, then compare them. Going straight from R to L could hide two equally large drops."
  ],
  // gl2 · Flight Controls, Systems & Limitations
  "gl2-01": [
    "You’re facing forward. The right aileron goes down and the left goes up. Which way would a conventional trainer start rolling?",
    "Left", "Right",
    "The right wing gains lift with the down aileron. That wing starts rising, so the bank develops to the left."
  ],
  "gl2-05": [
    "You’re holding forward pressure in a 172S. As you add nose-down trim, which way does the tab move relative to the elevator?",
    "Up", "Down",
    "Air pushes the raised tab down. That helps hold the elevator down and relieves forward pressure. Continue holding the desired attitude."
  ],
  "gl2c-02": [
    "Both wing flaps extend together. Which surfaces still provide normal roll control on the Skyhawk?",
    "The two ailerons", "The elevator and its trim tab",
    "Differential lift between the wings starts the roll. In this trainer the outboard ailerons move in opposite directions, while the inboard flaps usually move together."
  ],
  "gl2-10": [
    "A technician finds a broken left P-lead. With the key at OFF, which magneto could still spark if the prop moves?",
    "Left", "Right",
    "OFF needs a working ground connection to each magneto. The broken wire leaves the left side ungrounded. Stay clear of the propeller and have the fault corrected."
  ],
  "gl2-13": [
    "A glowing deposit starts the burn as the piston rises, before the timed spark. Which event occurred first?",
    "Preignition", "Detonation",
    "The clue is the start before the spark. Detonation can follow when the remaining mixture burns abruptly, but the early start is preignition."
  ],
  "gl2-16": [
    "The wing tanks feed the reservoir by gravity. What supplies pressure for normal fuel injection?",
    "The engine-driven pump raises pressure downstream.", "The weight of the fuel in the wings provides all the pressure needed.",
    "Gravity gets fuel down to the reservoir. Injection needs more pressure. The engine drives the normal pump and the electrical system powers its backup."
  ],
  "gl2x-01": [
    "A paint stripe lies twice as far from the propeller axis as a second stripe. In one turn, how far does it travel around the axis?",
    "Twice the distance", "The same distance",
    "Circumference grows with radius. At the same RPM, the outer point moves twice as fast around the circle. Twist helps accommodate the different airflow angles."
  ],
  "gl2-19": [
    "The engine is at cruise RPM. The bus is down near battery voltage and the ammeter reads −8 A. Why is that concerning?",
    "The battery is supplying 8 amps to the bus.", "The alternator is replacing 8 amps used for starting.",
    "The sign shows which way current flows. The battery is giving up energy in cruise. Use the electrical checklist for that installation."
  ],
  "gl2-22": [
    "You have three readings and one blocked static port. Which error could be easiest to miss at first?",
    "Airspeed still looks plausible at the blockage altitude.", "The turn coordinator shows a false climb.",
    "At the same altitude the trapped static pressure can still be right. A climb or descent exposes the error. The turn coordinator has a different source and gives no pitch indication."
  ],
  "gl2-26": [
    "The vacuum gauge is low. Two indications look normal. Why check another source?",
    "Both gyros can still be spinning as their common drive weakens.", "Two matching gyros prove the pump is working.",
    "The rotors take time to slow down. Watch suction, compare independent instruments and use the appropriate procedure."
  ],
  "gl2c-123": [
    "A crack lets exhaust mix with heated air. After ventilation the detector clears but a passenger still feels dizzy. What matters now?",
    "Treat suspected exposure urgently and land as soon as possible", "Wait for a second alarm before changing the flight plan",
    "The detector measures the air. It cannot rule out poisoning. Keep the heat off, ventilate within limits, use oxygen if available and safe, follow the checklist and seek prompt medical care.", "POH 3 · PHAK 17 · AIM 8-1-4"
  ],
  "gl2-29": [
    "The 172S is at 100 KIAS with 10° of flap. Can you select 20° at this speed?",
    "Slow to 85 KIAS or less first", "Yes, the 110 KIAS limit covers it",
    "Only the 10° setting has the higher listed limit here. Beyond 10°, the white arc’s upper boundary of 85 KIAS applies."
  ],
  "gl2c-109": [
    "The failed item shows zero for today’s flight in a 172S without an MEL. What have you decided?",
    "Only that this row permits zero", "The airplane is ready after placarding",
    "The remaining checks include certification requirements, operating rules and directives, proper removal or deactivation, records, placarding and the no-hazard determination."
  ],
  "gl2c-05": [
    "After you hold A/P TRIM DISC for runaway trim on the example 172S, the trim stops moving. What comes next?",
    "Keep holding, trim manually and isolate the system as directed", "Release the button now and see whether it happens again",
    "On this GFC 700 installation keep holding the disconnect through manual retrimming and opening the AUTO PILOT circuit breaker. Then release the button. Leave the system off until the malfunction is corrected.", "C172S Nav III GFC 700 POH 3"
  ],
  "gl2-14": [
    "In descent each intake stroke gets more air mass. If the fuel per stroke stays fixed, which way does the mixture move?",
    "Leaner", "Richer",
    "More oxygen for the same fuel makes a leaner mixture. Check the descent mixture procedure as altitude and power change."
  ],
  "gl2x-10": [
    "The airplane is now stopped for a long ground delay on a hot day. What happens to cooling as forward speed disappears?",
    "Less air can carry heat away", "The engine stops producing heat at idle",
    "Airflow from the propeller still helps, but forward motion is gone. Monitor the limits and use the POH. Avoid letting a delay turn into overheating."
  ],
  "gl2c-45": [
    "The forecast changes during planning. The route would take your IFR-equipped 172S into known icing. Can an ATC clearance make that legal?",
    "No, change the plan to avoid known icing", "Yes, if the controller knows the airplane type",
    "A clearance addresses traffic. It cannot change the aircraft operating limitations. Pitot heat protects the probe while the wings and other surfaces remain vulnerable."
  ],
  "gl2c-60": [
    "The warning cleared during the prescribed ground check. It returns at cruise RPM. Can low taxi RPM still explain it?",
    "No. Use the electrical malfunction checklist.", "Yes. Assume it is still the idle condition.",
    "The earlier explanation depended on low RPM. At cruise the alternator should normally carry the loads. The remaining battery energy is limited."
  ],
  "gl2c-91": [
    "In an airplane equipped with pneumatic boots, some rough ice is still visible after one cycle. Which conclusion is sound?",
    "Ice can remain after the boots operate", "The boot switch prevents further ice anywhere on the wing",
    "Deicing can leave residual ice. Check system indications and follow the aircraft procedures. Boots do not protect every surface or eliminate the need to leave hazardous icing.", "PHAK 7 · AC 91-74B"
  ],
  "gl2c-98": [
    "Your only high segment is 35 minutes at exactly 14,000 ft cabin pressure altitude. When must the required crew use oxygen under §91.211(a)?",
    "For the last five minutes", "All 35 minutes",
    "Exactly 14,000 ft is still in the timed band. Above 14,000 ft use is required throughout. Planning to use it sooner can help protect performance."
  ],
  // vs1 · V-speeds
  "vs1-09": [
    "One entry says 48 KCAS with full flaps. Another says 48 KIAS with flaps up. Why are they different?",
    "Both the units and the configuration changed", "The stall speed is the same whenever the numbers match",
    "The first number is corrected for instrument and position errors. The second is a direct indication with a different flap setting.", "C172S POH 2, 5"
  ],
  "vs1-03": [
    "At 92 KIAS the flaps are already at 10°. What needs to happen before 20°?",
    "Slow below 85 KIAS", "Stay below 110 KIAS",
    "The higher limit only covers 10°. The normal landing checklist requires slowing below 85 KIAS before extending farther.", "C172S POH 2, 4"
  ],
  "vs1-12": [
    "Clear of the obstacle, the new goal is maximum height gained in one minute. Which speed fits?",
    "VY for the current conditions", "VX for the current conditions",
    "The constraint is now time. VX gives the most height per horizontal distance in still air."
  ],
  "vs1-19": [
    "The same airplane lands lighter after a long flight. What happens to VA?",
    "Look up a lower value for the new weight", "Keep the departure value because the strength is unchanged",
    "At the lower weight the same lift produces a higher load factor, so the handbook lists a lower VA.", "PHAK 5 · C172S POH 2"
  ],
  "vs1-17": [
    "In calm air at maximum weight you cross 50 ft at 69 KIAS with full flaps. Can you use the short-field distance unchanged?",
    "No, that chart assumes 61 KIAS", "Yes, 69 fits the normal approach range",
    "A faster crossing can add float and reduce the pavement left to stop. A speed inside the normal range still changes the assumptions of the short-field chart.", "C172S POH 4, 5 · AFH 9"
  ],
  // gl3 · General Aerodynamics
  "gl3-01": [
    "You’re in a coordinated level turn at constant speed. Do all four forces still add to zero?",
    "No, a net force turns the airplane", "Yes, the airspeed and altitude are steady",
    "Velocity includes direction. The vertical lift component balances weight and the inward component changes the direction of motion."
  ],
  "gl3-04": [
    "The nose stays steady as the flight path through still air angles farther down. What happens to AOA?",
    "It increases", "It stays the same",
    "The chord has stayed fixed relative to the horizon. The angle between that chord and the oncoming flow grows."
  ],
  "gl3x-05": [
    "The air pushes forward on the propeller. Where does the matching rearward force act?",
    "On the air", "On the engine mounts as drag",
    "These two forces act on different objects. Thrust and drag can balance on the airplane, but they come from different interactions."
  ],
  "gl3-08": [
    "A second trainer flies at the same true airspeed in the same air, with the same wings but more weight. In steady level flight, which has more induced drag?",
    "The heavier one", "Both have the same induced drag",
    "The heavier airplane has to make more lift at the same speed. It needs a higher lift coefficient, so induced drag rises even with the same wing and speed."
  ],
  "gl3-14": [
    "In a coordinated level turn, a 2,400 lb airplane needs 4,800 lb of lift. After unloading to 1 G at the same bank, what happens immediately?",
    "The vertical lift falls short of the weight", "The vertical lift stays the same because the bank is unchanged",
    "At 2 G the vertical share was half the lift. At 1 G you have only 1,200 lb acting upward against 2,400 lb of weight. The airplane starts accelerating downward."
  ],
  "gl3x-08": [
    "The jet ahead departs instead of landing. With plenty of separation, you’ll land on that same runway. Which point matters now?",
    "Land well before the jet’s rotation point", "Land just beyond the jet’s rotation point",
    "Picture the start of the wake trail. The jet began leaving vortices at rotation. Plan to land well before that point and get more spacing if you cannot stay clear.", "AIM 7-4-6"
  ],
  "gl3-18": [
    "A clockwise propeller keeps turning as its axis lines up with the oncoming air. Does this take away every reason the nose might yaw left?",
    "No. Slipstream can still push the vertical tail sideways", "Yes. The blades are now making equal thrust",
    "The blades meeting similar airflow reduces P-factor. Spiraling prop wash can still strike the left side of the fin and push the tail right. Follow the nose and adjust rudder as needed."
  ],
  "gl3-23": [
    "The POH shows 48 KIAS with flaps up at both CG limits. Does that mean the airplane has the same pitch stability at both limits?",
    "No. The aft CG still reduces the restoring tendency", "Yes. The same stall speed implies equal pitch stability",
    "The table rounds indicated speeds. A 1 G stall speed describes one flight condition. Stability describes the airplane’s tendency to return after a disturbance. Those are separate questions.", "PHAK 5 · C172S POH 5"
  ],
  "gl3-27": [
    "A fast approach brings you into the flare with runway disappearing underneath. How does the same ground effect change the landing?",
    "It can lengthen the float and use up stopping room", "It rapidly removes excess airspeed near the runway",
    "Less induced drag makes the excess speed last longer. Go around early if a safe touchdown and stop are in doubt. Forcing the nose down can lead to a bounce or a nosewheel-first landing.", "PHAK 5 · AFH 9"
  ],
  // fl2 · The Four Fundamentals
  "fl2-04": [
    "The ridge ahead slopes down to your right, but a flat horizon is visible farther away. Which line is the better bank reference?",
    "The distant natural horizon", "The closer mountain ridgeline",
    "A sloping ridge can make level wings look banked. Use a reliable horizon and confirm with the attitude indicator."
  ],
  "fl2-03": [
    "After leveling off, you accelerate and need steady forward pressure. What should you do as speed stabilizes?",
    "Hold the new attitude and retrim", "Release the pressure and keep the climb trim",
    "The forces on the tail have changed. Use the controls to hold the intended attitude, then trim away the sustained push."
  ],
  "fl2-05": [
    "You’re rolling out of a right turn with left aileron. Which way does adverse yaw tend to move the nose now?",
    "Toward the right", "Toward the left",
    "The right aileron goes down to lift the right wing. Its added drag can yaw the nose right. Coordinate the left roll with rudder."
  ],
  "fl2-06": [
    "You level the wings but keep all the extra back pressure used in the turn. At the same speed, what tends to happen?",
    "The airplane starts to climb", "The airplane starts to descend",
    "As the wings level, more of that lift points up. Ease the added pressure in step with the changing bank."
  ],
  "fl2-10": [
    "Your climb rate drops from 800 to 400 fpm as you near 4,000 ft. About where would you start leveling off now?",
    "Near 3,960 ft", "Near 3,920 ft",
    "Use the current rate. At 400 fpm, 10% suggests 40 ft of lead. Keep checking the trend during the transition."
  ],
  // fl3 · Slow Flight & Stalls
  "fl3-01": [
    "You reach yesterday’s target speed but the horn sounds continuously. Keep that speed?",
    "Reduce angle of attack and recover promptly", "Hold the speed since it worked yesterday",
    "Loading and configuration can change the warning speed. The private pilot task calls for flight just above the warning."
  ],
  "fl3-05": [
    "At low speed the controls feel soft, yet the nose responds when you add power. How can that be?",
    "Propeller slipstream can increase airflow over the tail", "The control cables tighten as RPM rises",
    "The air around the tail can speed up as the propeller accelerates air rearward, even before the whole airplane accelerates.", "AFH 5 · PHAK 5"
  ],
  "fl3-07": [
    "You feel a buffet in a hard pull above the published 1 g stall speed. Can the wing be near a stall?",
    "Yes, the pull raises the load factor", "No, the aircraft is above its listed speed",
    "More load requires more lift. The wing can reach its critical angle at a higher speed in a pull-up."
  ],
  "fl3-09": [
    "The horn sounds and a wing starts down during a power-on stall. Should you roll first?",
    "Reduce angle of attack and control yaw first", "Raise the dropped wing with abrupt aileron first",
    "Aileron alone can worsen the drop while stalled. Roll level with coordinated controls as the wing recovers."
  ],
  "fl3-13": [
    "The airplane is descending in a steep turn and speed is rising rapidly. What does that suggest?",
    "A spiral dive with the wing flying", "A fully developed spin",
    "A spin requires a stall. Low, fairly steady indicated airspeed is more typical in a developed spin. Use the appropriate recovery immediately."
  ],
  "fl3-14": [
    "You’re about to overshoot final and a normal turn won’t work. What changes the risk most?",
    "Go around while you have room", "Use extra inside rudder to point down the runway",
    "Rudder can point the nose without fixing the flight path. A skid combined with increasing angle of attack can lead to a spin."
  ],
  // gl4 · Airport Operations & Traffic Patterns
  "gl4-01": [
    "An airplane is flying downwind for Runway 18. Which way is it tracking?",
    "Generally north", "Generally south",
    "Runway 18 means landing roughly south. Downwind runs the other way on either side of the runway."
  ],
  "gl4-13": [
    "A sectional shows RP 9 only. You plan to land on 27 at this nontowered airport. Which turns do you expect, assuming no contrary indicators?",
    "Left turns on 27", "Right turns on both ends",
    "The marking applies to the listed runway end. Check the Chart Supplement and traffic pattern indicators.", "14 CFR 91.126 · AIM 4-3"
  ],
  "gl4-26": [
    "Your passenger spots a target growing in the same windshield spot but your traffic display is empty. Which cue matters?",
    "Treat the sighting as a potential collision", "Wait for an electronic alert before acting",
    "Traffic displays can omit aircraft. A steady bearing with decreasing range still calls for prompt avoidance.", "14 CFR 91.113 · AC 90-48E"
  ],
};
