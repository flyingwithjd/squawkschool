// Original two-decision exercises. The reading is a stable lesson/page link.
// Each choice is [text, grade, explanation]. One best answer per decision,
// written first for review. The exercise shuffles the displayed choices.
// The ACS tags identify relevant concepts, risks or skills. No flight-skill credit.
import { SCEN3 } from "./scenarios3.js?v=1b8537ec57";
import { SCEN2 } from "./scenarios2.js?v=1b8537ec57";
export const SCEN = {
  gl4: [
    { id: "hold", t: "Traffic on final", reading: "gl4/row", acs: ["PA.III.B.R1", "PA.IV.A.R7"], src: "14 CFR 91.113(g) · AIM 4-1-9 · AC 90-66C",
      set: "You’re ready for takeoff at a non-towered field. The frequency is quiet, but a landing light is getting bigger about a mile out on final.",
      steps: [
        { q: "What do you do with the airplane?", o: [
          ["Hold short and watch the arrival.", "best", "The airplane on final has priority. Stay clear even if you hear no call."],
          ["Call your departure and roll now.", "poor", "The pilot may be on a different frequency or have no radio. Your transmission doesn’t establish separation."],
          ["Line up so you can see final better.", "poor", "Moving the nose across the line puts part of your airplane in the arrival’s path."]] },
        { q: "The first airplane clears. Another pilot reports a 3-mile final, but haze keeps you from seeing it. What would settle the decision?", o: [
          ["Wait until you can verify a safe gap.", "best", "Base the decision on what you can verify. Scan the runway and approaches, then announce before departing when clear."],
          ["Work out the gap at trainer speed.", "poor", "Three miles means very different times for different airplanes. You don’t know the speed or how current the report is."],
          ["Ask if they mind a quick departure.", "poor", "A radio agreement still leaves the other traffic and the spacing unverified."]] }],
      deb: "A radio call helps people find each other. It can’t tell you the runway is yours." },
    { id: "taxi", t: "A runway you didn't expect", reading: "gl4/incursion", acs: ["PA.II.D.R2", "PA.II.D.R4"], src: "AIM 4-3-18 · 14 CFR 91.129(i) · PHAK 14",
      set: "You usually leave on Runway 27. Today Ground says, “Runway Nine, taxi via Bravo, hold short of Runway One Eight.” The sign ahead marks the crossing of Runway 18/36.",
      steps: [
        { q: "Which readback goes with your callsign?", o: [
          ["“Runway 9 via Bravo, hold short Runway 18.”", "best", "You confirmed both the assigned runway and the specific runway you must stop before. Check the diagram before moving."],
          ["“Runway 27 via Bravo, hold short Runway 18.”", "poor", "Runway 27 is the familiar departure. Ground assigned the other direction today."],
          ["“Runway 9 via Bravo, hold short at the crossing.”", "poor", "Name Runway 18 in the hold-short readback so Ground can catch a misunderstanding."]] },
        { q: "On Bravo, the markings ahead don’t match your mental picture. What next?", o: [
          ["Stop before the line and ask Ground.", "best", "Stay clear while you resolve your location. Give Ground your last known position and ask for progressive taxi if needed."],
          ["Follow the trainer on Bravo ahead.", "poor", "The other pilot may have an entirely different clearance."],
          ["Cross the line to read the far sign.", "poor", "The painted line may already be protecting the runway. A better view isn’t a crossing clearance."]] }],
      deb: "Trace the route while stopped. Mark every hold point before the wheels move." },
    { id: "wake", t: "Behind a larger airplane", reading: "wx3/wake", acs: ["PA.III.B.R3"], src: "AIM 7-4 · PHAK 14",
      set: "Tower clears you to land behind a large jet on the same runway. You have the jet in sight. There’s a light quartering tailwind.",
      steps: [
        { q: "Which flight path helps you avoid its wake?", o: [
          ["Stay at or above its path and touch down beyond it.", "best", "Vortices trail the lifting wing and sink. Note its touchdown and check how much runway will remain for you."],
          ["Fly a little lower and land on the jet’s marks.", "poor", "Flying below the jet’s glidepath can put you in the descending vortices."],
          ["Fly a steeper path to touch down short of the jet.", "poor", "A steeper approach still takes you through the wake if you aim short of the touchdown point."]] },
        { q: "The jet floats a long way. Landing beyond it leaves less runway than your minimum. What now?", o: [
          ["Go around and tell Tower.", "best", "Keep clear of the jet’s wake during the go-around and coordinate with Tower. A light quartering tailwind can keep wake near your path."],
          ["Aim for the jet’s tire marks.", "poor", "The touchdown marks are where the jet stopped generating substantial lift. There is little margin there."],
          ["Touch down just before the jet.", "poor", "Chasing extra pavement would put you under the jet’s flight path."]] }],
      deb: "If you can’t avoid the wake and still land with room to stop, ask for spacing or go around." },
  ],
  gl9: [
    { id: "eng", t: "Engine quits in cruise", reading: "gl9/kinds", acs: ["PA.IX.B.R1", "PA.IX.B.R6"], src: "AFH 18 · AIM 6-3 · Aircraft POH",
      set: "Over open farmland at 3,000 feet above the ground, the engine stops. The nearest airport is 15 miles away. The airspeed is falling.",
      steps: [
        { q: "What needs your attention first?", o: [
          ["Set the glide attitude and airspeed.", "best", "Control the airplane. Establish the recommended glide speed for the airplane and conditions, trim and identify a reachable site."],
          ["Turn toward the nearest airport.", "poor", "A nearby field may be within reach. Turning toward an unreachable airport can take you away from it."],
          ["Transmit your position and MAYDAY.", "poor", "Calling early is valuable once you have control and a landing plan. The radio won’t stop the airspeed decaying."]] },
        { q: "A restart attempt fails. You have a long, clear field within reach. Where do you focus?", o: [
          ["Fly a planned approach to the field.", "best", "Protect the approach, checking wind, wires and surface. Use the emergency checklist and call for help as time permits."],
          ["Hold a level attitude for another restart.", "poor", "With no power, holding the nose up can spend the speed you need for control."],
          ["Trade speed to stretch the glide to a road.", "poor", "Trying to stretch a glide risks a stall. Roads can also hide wires, vehicles and signs."]] }],
      deb: "Protect control and the landing site. Fit the checklist and radio calls into the time left." },
    { id: "fire", t: "Smell of burning insulation", reading: "gl9/fire", acs: ["PA.IX.C.R1", "PA.III.A.R2"], src: "AFH 18 · AIM 6-3 · Aircraft POH",
      set: "At 4,500 feet you smell hot insulation. Smoke curls out from behind the panel. You have a suitable airport close by.",
      steps: [
        { q: "While keeping control and planning to land, what gets priority?", o: [
          ["Start the POH electrical fire actions.", "best", "Apply the immediate actions for this airplane, then confirm with its checklist. Declare the emergency if able."],
          ["Find the circuit by testing switches.", "poor", "Troubleshooting an energized fault can feed the fire. Start the appropriate emergency procedure immediately."],
          ["Get a vector before touching the panel.", "poor", "Help from ATC is useful, but waiting for a reply delays urgent fire control."]] },
        { q: "The smoke stops after the checklist has you isolate power. You can reach a suitable runway in sight. What now?", o: [
          ["Keep power isolated and land promptly.", "best", "Use the safe landing option now. Restore only what is necessary and only as the aircraft procedure permits."],
          ["Restore the panel to check for smoke.", "poor", "Re-energizing the fault for a test risks another fire."],
          ["Continue while monitoring the smell.", "poor", "The visible smoke stopping doesn’t establish that the fire is out behind the panel."]] }],
      deb: "An electrical fire can hide behind the panel and flare again. Keep flying the airplane and get it on the ground promptly." },
    { id: "alt", t: "Alternator fails", reading: "gl9/systems", acs: ["PA.I.G.R2", "PA.IX.C.R1"], src: "PHAK 7 · AFH 18 · Aircraft POH",
      set: "In daylight, a low-voltage light comes on and the ammeter shows a discharge. You’re talking to Approach, 40 minutes from your destination. There’s no smoke or odor.",
      steps: [
        { q: "Which response protects your options?", o: [
          ["Follow the checklist and reduce loads.", "best", "Use the procedure for this aircraft. Preserve essential equipment and plan to land soon if charging isn’t restored."],
          ["Cycle the alternator until it charges.", "poor", "Repeated resets can aggravate a fault. Only attempt the checks the POH calls for."],
          ["Wait for the bus voltage to stabilize.", "poor", "With the battery supplying the load, waiting can use up the time available to divert."]] },
        { q: "Charging has not returned. You decide to land nearby and the radio is getting weak. Which message matters most?", o: [
          ["Tell Approach about the fault and diversion.", "best", "Share the problem, position, intentions and help needed while you still can. Declare an emergency if warranted."],
          ["Request a clearance through to your destination.", "poor", "Continuing toward the original destination adds exposure to a total electrical loss."],
          ["Ask Approach for a battery endurance estimate.", "poor", "The controller can help with airports and traffic, but can’t know how much charge remains."]] }],
      deb: "Battery time depends on charge, condition and load. Make a landing plan before any more equipment drops off." },
  ],
  gl8: [
    { id: "taf", t: "A TEMPO at arrival time", reading: "gl8/taf", acs: ["PA.I.C.R1"], src: "AWH 27 · NWSI 10-813 · PHAK 2",
      set: "Your ETA is 1800Z on the 14th. The prevailing forecast meets your limits of a 3,000 ft ceiling and 5 SM visibility. The TAF also includes TEMPO 1417/1419 3SM BR OVC015.",
      steps: [
        { q: "When would you change the arrival plan?", o: [
          ["Before leaving, move the arrival or delay.", "best", "The temporary window spans 17Z to 19Z on the 14th. At 18Z you could face 3 SM and a 1,500 ft ceiling. Both miss your limits."],
          ["After takeoff, if the prevailing group changes.", "poor", "The prevailing forecast can stay good throughout the temporary conditions."],
          ["On arrival, if the temporary group verifies.", "poor", "By arrival you may have lost fuel, daylight or an easy escape route."]] },
        { q: "You leave later after a new briefing puts you within limits. Halfway there, clouds ahead are lowering toward rising terrain. It’s clear behind you. What next?", o: [
          ["Turn back or divert while still clear.", "best", "Use a known escape route while you have weather, terrain and airspace margins."],
          ["Descend to keep the ground in view.", "poor", "Chasing the ceiling down shrinks your view of obstacles and your room to turn."],
          ["Press on to confirm the next report.", "poor", "Reports can lag local changes. The trend outside is reason enough to act."]] }],
      deb: "The temporary group describes conditions you may have to handle. Have a way out before you need one." },
    { id: "storm", t: "A line of storms", reading: "gl8/atcwx", acs: ["PA.I.C.R1", "PA.VI.C.R3"], src: "AIM 7-1-9 · AIM 7-1-26 · AWH 22.8 · NTSB SA-017",
      set: "A convective SIGMET warns of severe storms crossing your route. Datalink radar shows the line about 40 miles ahead with a thin gap. The airport behind you and the route back are clear.",
      steps: [
        { q: "What is the best use of that image?", o: [
          ["Turn back early to land and wait.", "best", "Plan wide avoidance. FAA guidance calls for at least 20 miles from a severe storm or intense radar echo. Give a moving line more room as needed."],
          ["Aim for the center of the gap.", "poor", "The image combines earlier scans. It cannot show a safe path between cells in real time."],
          ["Fly along the edge of the returns.", "poor", "Hail, turbulence and outflow can extend well beyond the rain on the screen."]] },
        { q: "You’re back on the ground. Two hours later the local rain stops. What would you use to decide whether to launch again?", o: [
          ["A fresh briefing for the whole route.", "best", "Check movement, new development, outflow, warnings, escape routes and fuel. Wait if you can’t maintain a wide margin."],
          ["A new image showing the field in the clear.", "poor", "The local runway can be clear while the route ahead is blocked."],
          ["The wind and ceiling at the destination.", "poor", "Good conditions at both ends can hide a line between them."]] }],
      deb: "Use datalink to stay well away from storms. A gap in an old image may already have closed." },
    { id: "fog", t: "Evening arrival, narrowing spread", reading: "gl7/fog", acs: ["PA.I.C.R1"], src: "AWH 18.1 · PHAK 12",
      set: "You plan to reach a riverside airport after sunset. The sky is clear and the wind is calm. The temperature is falling and is now just 2 °C above the dew point.",
      steps: [
        { q: "Which risk most affects your arrival plan?", o: [
          ["Fog forming as the surface cools.", "best", "Clear skies favor rapid surface cooling. Moist air in a low river valley can reach saturation quickly."],
          ["A growing headwind as the surface cools.", "poor", "These observations don’t give a reason to expect increasing headwind. The shrinking temperature spread is the stronger clue."],
          ["High overcast moving into the valley.", "poor", "The readings are at the surface. Air cooling to its dew point there can put the runway in cloud."]] },
        { q: "Fog starts filling the valley. You can still see some runway lights from above. An alternate and the route to it are clear and within fuel range. What now?", o: [
          ["Divert before the route closes.", "best", "Even patchy fog can hide the approach or runway suddenly. Take the clear route while you have it."],
          ["Descend to check the runway lights.", "poor", "Lights seen from above can disappear as you try to look through the fog at a shallow angle."],
          ["Circle above the field until it clears.", "poor", "With continuing cooling overnight, you may simply use up your diversion fuel."]] }],
      deb: "A narrowing spread can warn of fog without predicting its exact timing. Keep a clear alternate and enough fuel to get there." },
  ],
  gl14: [
    { id: "fuel", t: "Late at the checkpoint", reading: "gl14/calc", acs: ["PA.VI.C.R3", "PA.I.D.R6"], src: "14 CFR 91.151 · PHAK 16",
      set: "You planned a 32-nautical-mile leg in 16 minutes. It took 24 minutes and the headwind is holding. Another 64 nautical miles on the same course remain.",
      steps: [
        { q: "What new average groundspeed should go in your fuel estimate?", o: [
          ["80 knots", "best", "24 minutes is 0.4 hour. Divide 32 nautical miles by 0.4 to get 80 knots. Allow about 48 more minutes at that speed."],
          ["120 knots", "poor", "120 knots was the plan. The actual leg took half as long again."],
          ["96 knots", "poor", "96 knots would cover this distance in 20 minutes. Use the actual 24 minutes."]] },
        { q: "At this rate you’d land with 20 minutes of fuel in daylight. There’s a suitable fuel stop 8 NM abeam your checkpoint. What’s the prudent move?", o: [
          ["Divert now to refuel.", "best", "Take the early stop. The 30-minute day VFR planning reserve in §91.151 applies at departure. Protect a real margin in flight too."],
          ["Continue at climb power.", "poor", "Extra power can cost more fuel than the time it saves. You already have a good landing option."],
          ["Wait for the next tank change.", "poor", "Switching tanks doesn’t increase the usable fuel aboard. Waiting can take the nearby stop out of reach."]] }],
      deb: "Use actual checkpoint times to protect your fuel margin. Decide where to stop while there’s still a choice." },
    { id: "lost", t: "Nothing matches the chart", reading: "gl14/lost", acs: ["PA.VI.D.R4", "PA.VI.D.R2"], src: "AIM 6-2-1 · AIM 6-3-2 · PHAK 16",
      set: "In clear daylight you can’t match the highway or town to your chart. You marked your last fix at a lake. Now you’re unsure of your position near a Class C boundary.",
      steps: [
        { q: "You have the airplane under control. How do you limit the risk?", o: [
          ["Stay clear of hazards and call ATC now.", "best", "Say you’re lost and request assistance. Give the last fix and time, heading since then, altitude and fuel in minutes. If you’re unsure of your safety, declare an emergency."],
          ["Climb immediately for a wider view.", "poor", "A climb can help radio range only if terrain, weather and airspace permit. An automatic climb may create a new problem."],
          ["Follow the highway to the next town.", "poor", "A highway can lead toward rising terrain or restricted airspace. Ask for help before uncertainty grows."]] },
        { q: "You get no reply on the local frequency. You’re still lost and fuel is low enough that a safe landing is in doubt. What takes priority?", o: [
          ["Call on 121.5 and state the emergency.", "best", "Use the emergency frequency. Give your callsign and problem, last fix and time, heading, altitude and fuel in minutes. Request help reaching a suitable landing site."],
          ["Continue to the next charted checkpoint.", "poor", "An uncertain position undermines that estimate. Low fuel leaves little time for another guess."],
          ["Try to identify a VOR before calling.", "poor", "Navigation aids can help, but don’t spend the remaining fuel trying to solve the problem alone."]] }],
      deb: "A request for help works best while you still have fuel, daylight and room to maneuver." },
    { id: "gps", t: "The tablet goes dark", reading: "gl14/gps", acs: ["PA.VI.B.R4", "PA.VI.B.R3"], src: "PHAK 16 · AC 91-78A",
      set: "A tablet on the sunny side of the cockpit overheats and goes dark. Your current chart and log are within reach. You marked the last checkpoint six minutes ago with a groundspeed of 90 kt.",
      steps: [
        { q: "The route is clear. With similar wind and speed, how do you find yourself on the chart?", o: [
          ["Look about 9 NM ahead of the last fix and cross-check.", "best", "Six minutes is a tenth of an hour. At 90 kt that gives a 9 NM estimate along course. Fly the airplane, confirm with distinctive features and ask ATC early if unsure."],
          ["Assume the last saved tablet position is still accurate.", "poor", "The last position is already behind you. Restarting an overheated tablet may fail and can keep your eyes inside too long."],
          ["Turn to the nearest highway and follow it to a town.", "poor", "The road could take you away from your route. Identify it before using it as a navigation aid."]] },
        { q: "For the next trip, what best protects against the same failure?", o: [
          ["Track each fix on an independent backup.", "best", "A current, independent chart plus checkpoint times lets you continue or divert if the first device fails."],
          ["Save the app’s route on the tablet.", "poor", "An offline route helps with network loss. It’s trapped on the same hot tablet here."],
          ["Power the tablet from the airplane.", "poor", "External power helps with battery life. It doesn’t fix an overheated display."]] }],
      deb: "A backup works best when it’s up to date and you already know where to look." },
  ],
  gl16: [
    { id: "press", t: "Passengers who need to be home", reading: "gl16/pave", acs: ["PA.I.D.R4", "PA.I.H.R2"], src: "PHAK 2 · 14 CFR 91.213(d) · 14 CFR 91.205",
      set: "Friends are counting on a flight home for a family event tonight. Your ceiling limit is 2,500 ft AGL. The destination is right at that limit now, with 1,500 ft forecast at arrival. “We have to make it,” one says.",
      steps: [
        { q: "Which response protects the limit you set?", o: [
          ["“Take the car. I’ll fly another day.”", "best", "An alternate ride removes the deadline. The forecast at arrival is already 1,000 ft below the ceiling limit you set for yourself."],
          ["“We’ll use the legal minimums today.”", "poor", "Regulatory minimums don’t account for your individual proficiency or this extra pressure."],
          ["“Let’s launch and beat the weather.”", "poor", "A plan that depends on outrunning deteriorating weather leaves little room for delay."]] },
        { q: "The passengers go by car. Next morning it’s clear but the landing light is out. The small piston trainer has no approved MEL. What comes before day VFR departure?", o: [
          ["Verify requirements and handle the defect.", "best", "Daylight alone can’t clear a defect. Repair it or verify eligibility under §91.213(d), including equipment requirements, directives, proper removal or deactivation, placarding, any required records and a no-hazard determination."],
          ["Record the fault and fly in daylight.", "poor", "A written note alone doesn’t make the airplane airworthy with a known defect."],
          ["Rely on the working taxi light instead.", "poor", "Another light doesn’t settle what’s required for this airplane or whether you can legally defer the fault."]] }],
      deb: "An alternate way home takes the pressure off the next decision." },
    { id: "tired", t: "After a long day", reading: "gl16/hf", acs: ["PA.I.D.R1", "PA.I.H.R1"], src: "PHAK 2, 17 · AIM 8-1-1",
      set: "You slept five hours last night, worked twelve hours today and keep losing your place in the checklist. The sky is clear. You’ve already paid for the booking.",
      steps: [
        { q: "How does your IMSAFE check change this flight?", o: [
          ["Reschedule and get some sleep.", "best", "Losing your place is a warning about performance right now. Clear skies don’t restore attention."],
          ["Shorten it to a few circuits.", "poor", "A circuit still puts you through several high-workload phases close together."],
          ["Have coffee and check again.", "poor", "Caffeine may mask sleepiness for a while. It can’t restore the judgment you lost to fatigue."]] },
        { q: "You book another flight after work. What planning step could prevent a repeat?", o: [
          ["Allow time for rest and a fitness check.", "best", "Allow a realistic rest period and agree on a cancellation plan. Recheck your alertness before leaving for the airport."],
          ["Schedule a longer airplane checkout.", "poor", "More time on site won’t replace rest, especially after work."],
          ["Book only in calm afternoon weather.", "poor", "Calm air eases one source of workload. It has little bearing on how rested you are."]] }],
      deb: "Set your personal limits before you have money, passengers or a deadline riding on the flight." },
    { id: "dist", t: "Distracted on final", reading: "gl16/work", acs: ["PA.IV.B.R6", "PA.I.H.R3"], src: "AFH 8, 9 · PHAK 2",
      set: "Your passenger is telling a story. On short final you notice you missed the landing checklist. You’re fast and high and the airplane isn’t configured as planned.",
      steps: [
        { q: "What is your next move?", o: [
          ["Fly a go-around.", "best", "Follow the airplane’s go-around procedure and coordinate with ATC or traffic as appropriate. Forcing a landing combines a hurried configuration change, excess speed and a missed check."],
          ["Select full flaps.", "poor", "You may be above the flap limit. A rapid configuration change introduces another task close to the ground."],
          ["Slip to the runway.", "poor", "A slip can manage excess height in the right situation. It won’t sort out the missed checks and excess speed here."]] },
        { q: "Once safely established in the pattern, how do you protect the next approach?", o: [
          ["Ask for quiet and run the checklist.", "best", "A brief quiet period frees attention. Invite the passenger to speak up for traffic or safety concerns."],
          ["Let the passenger handle radio calls.", "poor", "Introducing an unbriefed person to the radio adds coordination when you need less."],
          ["Save the checklist until short final.", "poor", "Short final is already busy. Complete the checks at the normal point in your approach."]] }],
      deb: "A go-around gives you another opportunity to set up an unhurried approach." },
  ],
  gl17: [
    { id: "med", t: "Cold medicine", reading: "gl17/alc", acs: ["PA.I.H.R1"], src: "14 CFR 61.53 · 14 CFR 91.17 · AIM 8-1 · FAA OTC guide",
      set: "Your cold medicine contains diphenhydramine. You took it this morning, your nose is still blocked and you’re due to fly at noon. You feel alert.",
      steps: [
        { q: "What do you do about the flight?", o: [
          ["Postpone and check the FAA guidance.", "best", "Diphenhydramine can slow reactions even when you feel alert. The FAA lists at least 60 hours after the last dose. Check every ingredient and the illness with an AME."],
          ["Wait until the next dose is due.", "poor", "A dosing interval tells you when you may take more medicine. It isn’t a return-to-flight interval."],
          ["Go if you feel alert at the airport.", "poor", "Feeling alert is a poor way to detect slowed reactions. The illness also needs a separate assessment."]] },
        { q: "Later, the wait is complete. Your nose is still blocked. When could pressure equalization be especially painful?", o: [
          ["During descent as outside pressure rises.", "best", "As outside pressure increases, air needs to enter the middle ear and sinuses. Swelling can block it. Postpone until you’re well."],
          ["During climb as air has to enter the ear.", "poor", "In a climb, expanding air usually flows out more easily. On descent, the pressure difference can hold a swollen passage shut."],
          ["At cruise as outside pressure stabilizes.", "poor", "Steady pressure demands less equalization. Even if cruise feels fine, congestion can cause severe pain when outside pressure rises on descent."]] }],
      deb: "Consider the illness and the treatment separately. A nonprescription label says nothing about fitness to fly." },
    { id: "alc", t: "The morning after", reading: "gl17/alc", acs: ["PA.I.H.R1", "PA.I.H.R2"], src: "14 CFR 91.17 · AIM 8-1-1 · PHAK 17",
      set: "You finished several drinks at 10 p.m. It’s 8 a.m. and you still have a headache and feel foggy. A friend points out that ten hours have passed.",
      steps: [
        { q: "What do you decide?", o: [
          ["Postpone until fully recovered.", "best", "Eight hours is a minimum. The rule also bars crewmember duties while under the influence or at an alcohol concentration of 0.04 or greater. You’re unwell now."],
          ["Proceed after another coffee.", "poor", "Coffee can’t speed the clearance of alcohol or restore lost sleep."],
          ["Go if a breath test reads zero.", "poor", "Residual effects can interfere with performance even at zero. The symptoms alone are a reason to wait."]] },
        { q: "Next Friday you’re invited to dinner before an early Saturday flight. How will you handle the timing?", o: [
          ["Allow ample time and reassess fitness.", "best", "The AIM suggests allowing at least 12 to 24 hours depending on consumption. Allow more when needed and don’t fly impaired."],
          ["Count eight hours back from takeoff.", "poor", "Eight hours is a legal floor, measured from drinking to acting as a crewmember. It cannot predict recovery."],
          ["Use drink count to set a launch time.", "poor", "Consumption matters, but an estimate cannot guarantee clearance or freedom from a hangover."]] }],
      deb: "Elapsed time is one test. You also need to be free of impairment and fit for the flight." },
    { id: "dive", t: "Diving trip, flight home", reading: "gl17/dcs", acs: ["PA.I.H.R1"], src: "AIM 8-1-2 · PHAK 17",
      set: "After one recreational dive that required no decompression stops, you plan to fly home at 6,500 feet. Everyone feels well. You surfaced at 8 a.m. local time.",
      steps: [
        { q: "Under FAA guidance, what is the earliest time that meets the minimum interval for this dive and flight?", o: [
          ["8 p.m. the same day", "best", "Allow at least 12 hours after this single no-stop dive at flight altitudes up to 8,000 feet. Above 8,000 or after a required decompression stop, allow at least 24 hours."],
          ["2 p.m. the same day", "poor", "Six hours is too short. Lower atmospheric pressure during flight can promote bubble formation."],
          ["8 a.m. the next day", "poor", "Waiting 24 hours gives more margin, but the question asks for the minimum in this particular case."]] },
        { q: "Before departure, a passenger who dived reports tingling fingers and deep elbow pain. What do you do?", o: [
          ["Stay down and get emergency medical help.", "best", "Possible decompression sickness requires urgent medical evaluation. Tell responders about the dive. The planning interval assumes no symptoms."],
          ["Wait for the flight interval to expire.", "poor", "Symptoms change the problem. A clock can’t clear a suspected diving injury."],
          ["Use the lowest route to fly them home.", "poor", "Even a relatively low flight can worsen decompression sickness. Get help on the ground."]] }],
      deb: "Use the highest planned flight altitude and the dive profile. Get qualified advice for repeated or complex dives." },
  ],
};
Object.assign(SCEN, SCEN2, SCEN3);
