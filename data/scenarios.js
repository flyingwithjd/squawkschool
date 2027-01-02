// Original two-decision exercises. The reading is a stable lesson/page link.
// Each choice is [text, grade, explanation]. One best answer per decision,
// written first for review. The exercise shuffles the displayed choices.
// The ACS tags identify relevant concepts, risks or skills. No flight-skill credit.
import { SCEN3 } from "./scenarios3.js?v=026efb1c50";
import { SCEN2 } from "./scenarios2.js?v=026efb1c50";
export const SCEN = {
  gl4: [
    { id: "hold", t: "Traffic on final", reading: "gl4/row", acs: ["PA.III.B.R1", "PA.IV.A.R7"], src: "14 CFR 91.113(g) · AIM 4-1-9 · AIM 2-3-5 · AC 90-66C",
      set: "You’re ready for takeoff at a non-towered field. The frequency is quiet, but a landing light is getting bigger about a mile out on final.",
      steps: [
        { q: "Where do you keep the airplane as the arrival gets closer?", o: [
          ["Behind the hold line until it’s clear.", "best", "Stay entirely on the solid-line side. An airplane on final has the right of way even if its pilot never makes a call."],
          ["On the runway after a departure call.", "poor", "A pilot on another frequency or without a radio won’t hear you. Announcing your departure can’t give you priority."],
          ["Just over the line for a better view.", "poor", "Even with the wheels on the taxiway, the nose or a wing can enter the protected area. Keep the whole airplane back."]] },
        { q: "The first airplane clears. Another reports a 3-mile final, but haze hides it. What would you rely on before taking the runway?", o: [
          ["A clear runway and a gap I can verify.", "best", "Keep scanning the approaches and runway. If you can’t judge the gap, wait. Announce your departure when it’s safe to go."],
          ["A time estimate at my approach speed.", "poor", "Three miles means very different times for different airplanes. You don’t know the speed or how current the report is."],
          ["The arriving pilot agreeing I can go.", "poor", "A radio agreement still leaves the other traffic and the spacing unverified."]] }],
      deb: "Scan final even on a quiet frequency. Someone on the way in may never hear your call." },
    { id: "taxi", t: "A runway change", reading: "gl4/incursion", acs: ["PA.II.D.R2", "PA.II.D.R4"], src: "AIM 4-3-18 · 14 CFR 91.129(i) · PHAK 14",
      set: "You usually depart on Runway 27. Today Ground says, “Runway Niner, taxi via Bravo, hold short of Runway One Eight.” You see a red 18–36 sign ahead.",
      steps: [
        { q: "Which readback will you give with your call sign?", o: [
          ["“Runway Niner via Bravo, hold short of Runway One Eight.”", "best", "You confirmed both the assigned runway and the specific runway you must stop before. Check the diagram before moving."],
          ["“Runway Two Seven via Bravo, hold short of Runway One Eight.”", "poor", "Runway 27 is the familiar departure. Ground assigned the other direction today."],
          ["“Runway Niner via Bravo, hold short of Runway Three Six.”", "poor", "Both numbers mark the same pavement. Read back the runway Ground named so a mix-up is easy to catch."]] },
        { q: "On Bravo, the hold line comes up sooner than you expected. You’re unsure where you are. What next?", o: [
          ["Stop short and ask Ground for help.", "best", "Stay clear of the line. Give your last known position and ask for progressive taxi if you need directions one turn at a time."],
          ["Follow the trainer ahead across it.", "poor", "That pilot may have a crossing clearance. You still have a hold-short instruction."],
          ["Taxi up to the sign across the runway.", "poor", "The yellow taxi line continues across the runway. You still need specific clearance to cross."]] }],
      deb: "Trace the route while stopped. Mark every hold point before the wheels move." },
    { id: "wake", t: "Behind a larger airplane", reading: "wx3/wake", acs: ["PA.III.B.R3"], src: "AIM 7-4 · PHAK 14",
      set: "Tower clears you to land behind a large jet on the same runway. You have the jet in sight. There’s a light quartering tailwind.",
      steps: [
        { q: "Which approach reduces your exposure to the jet’s wake?", o: [
          ["Stay at or above its path and land beyond its touchdown.", "best", "Wake sinks behind the jet. Note where its wheels touch and check that you can land farther down the runway with room to stop."],
          ["Stay slightly below its path and land beyond its touchdown.", "poor", "You’d fly through the region where the vortices sink before you even reach the runway."],
          ["Stay above its path and land short of its touchdown.", "poor", "Aiming for an earlier touchdown brings you back through the jet’s path as you descend."]] },
        { q: "The jet floats. Landing beyond its touchdown would leave less runway than you need. What now?", o: [
          ["Go around and tell Tower why.", "best", "Keep clear of the wake as you climb and coordinate with Tower. A light quartering tailwind can hold one vortex near the centerline and carry it farther down the runway."],
          ["Land where the jet touched down.", "poor", "The jet generated wake all the way to touchdown. Wind can move it down the runway."],
          ["Land short of the jet’s touchdown.", "poor", "You’d gain pavement by descending through the area where the jet’s wake may still be sinking."]] }],
      deb: "If you can’t avoid the wake and still land with room to stop, ask for spacing or go around." },
  ],
  gl9: [
    { id: "eng", t: "Engine quits in cruise", reading: "gl9/kinds", acs: ["PA.IX.B.R1", "PA.IX.B.R6"], src: "AFH 18 · Best Glide Speed and Distance · AIM 6-3 · Aircraft POH §3",
      set: "The engine quits over farmland at 3,000 ft above the ground. The nearest airport is 15 miles away, beyond gliding range in your trainer. Airspeed is falling.",
      steps: [
        { q: "What needs your attention first?", o: [
          ["Pitch for the recommended glide speed.", "best", "Set the attitude, check airspeed and trim. Pick a reachable landing site and turn toward it while you still have options."],
          ["Start the engine restart checklist.", "poor", "Run the checks as time permits. Looking down while speed is falling can leave you close to a stall with no approach planned."],
          ["Call Mayday and give your position.", "poor", "Call as soon as you can while flying the glide and protecting a reachable landing site. The radio can’t stop the loss of airspeed."]] },
        { q: "The restart fails. You can reach a long field, but a road closer to town looks just beyond gliding range. Where do you aim?", o: [
          ["Set up an approach to the field.", "best", "Check wind, wires and surface. Keep adjusting the path so the field stays within reach. Fit the checklist and radio calls around that approach."],
          ["Raise the nose to reach the road.", "poor", "Slowing below the recommended glide speed can steepen your glide and bring on a stall. The road may also have wires and traffic."],
          ["Circle to try one more restart.", "poor", "Each turn and each second cost altitude. Another check can wait if it would put the field out of reach."]] }],
      deb: "Keep asking, “Can I still make that field?” Recheck after every turn and before adding drag." },
    { id: "fire", t: "Smoke at the panel", reading: "gl9/fire", acs: ["PA.IX.C.R1", "PA.III.A.R2"], src: "AFH 18 · AIM 6-3 · 172SIM Rev. 5 §3 · 172SPHBUS-04 §3",
      set: "At 4,500 ft in a round-gauge 172S, you smell burning insulation and see smoke behind the panel. Daylight is good and a suitable airport is in sight.",
      steps: [
        { q: "You’re flying toward the airport. What does the electrical fire procedure call for first?", o: [
          ["Switch the electrical master off.", "best", "Start by switching off the master. Continue the fire checklist immediately, including the vents, cabin air, heat and extinguisher. Keep flying and get on the ground promptly."],
          ["Switch off the avionics master.", "poor", "That leaves other circuits energized. This checklist puts the electrical master first. The avionics switch comes later."],
          ["Open the vents to clear the smoke.", "poor", "Airflow can feed the fire. This checklist closes vents, cabin air and heat early. Ventilate once you’re certain the fire is out."]] },
        { q: "The smoke stops with power off. You can land safely at the airport in sight without electrical power. What now?", o: [
          ["Leave the power off and land now.", "best", "A hidden fault can flare up again. This procedure allows restoring electrical power only after the fire is out and if power is necessary to reach a suitable landing site."],
          ["Turn the master on to check for heat.", "poor", "Restoring power just to test the circuit could restart the fire. You can land without it."],
          ["Restore power for a radio call.", "poor", "Use an independent radio if you can. Restoring power just to make a call could feed the fault again."]] }],
      deb: "Know which switch cuts power in your airplane. A standby battery can leave circuits live on a different panel." },
    { id: "alt", t: "Alternator fails", reading: "gl9/systems", acs: ["PA.I.G.R2", "PA.IX.C.R1"], src: "PHAK 7 · AFH 18 · 172SIM Rev. 5 §3 · AIM 6-3",
      set: "In daylight cruise at normal RPM in a round-gauge 172S, the low-voltage light comes on and the ammeter shows a discharge. You’re talking to Approach, 40 minutes from home. There’s no smoke or burning smell.",
      steps: [
        { q: "The prescribed reset clears the warning briefly. It comes back. What’s next?", o: [
          ["Switch the alternator off and cut nonessential loads.", "best", "The battery is supplying the load. Turn off nonessential radios and equipment, keep what you need and end the flight as soon as practical."],
          ["Repeat the reset with fewer radios switched on.", "poor", "The warning came back after the checklist reset. This procedure calls for isolating the alternator. Repeated resets can aggravate a fault."],
          ["Raise RPM and wait for the warning to clear.", "poor", "Low RPM during taxi can cause a brief warning. Here the discharge came back at cruise power."]] },
        { q: "You’ve decided to divert to Lake Airport. The radio is getting weak. With your call sign, which message gives Approach the most useful information?", o: [
          ["“Charging failure, diverting to Lake, may lose radios.”", "best", "Use your call sign. Tell Approach what failed, where you’re going and what help you need while you still have a radio. Declare an emergency if safety is in doubt."],
          ["“Request the latest winds and runway in use at Lake.”", "poor", "The wind matters, but a routine request leaves Approach unprepared for your diversion or a sudden loss of contact."],
          ["“Request a radio check and another frequency for Lake.”", "poor", "A frequency change won’t fix low voltage. Tell the controller about the failure and your plan before the radio quits."]] }],
      deb: "A discharge shows which way current is flowing. It can’t tell you how many minutes the battery has left." },
  ],
  gl8: [
    { id: "taf", t: "A TEMPO at arrival time", reading: "gl8/taf", acs: ["PA.I.C.R1"], src: "AWH 27 · NWSI 10-813 B2.9.3 · PHAK 2",
      set: "You expect to arrive at 1800Z on the 14th. Your minimums are a 3,000 ft ceiling and 5 SM visibility. The prevailing forecast meets both. The TAF also says TEMPO 1417/1419 3SM BR OVC015.",
      steps: [
        { q: "Which conditions does the TEMPO group put in your arrival window?", o: [
          ["3 SM in mist with a 1,500 ft ceiling.", "best", "The window runs from 17Z to 19Z on the 14th. At 18Z, mist could cut visibility to 3 SM and the overcast could be at 1,500 ft above the field. Move the arrival or delay."],
          ["3 SM in mist with a 15,000 ft ceiling.", "poor", "Cloud heights use hundreds of feet above the field. Multiply 015 by 100. The ceiling and visibility could both be below your limits."],
          ["At least 5 SM with a 3,000 ft ceiling.", "poor", "TEMPO can interrupt the prevailing conditions at any point in that window. The midpoint gets no special protection."]] },
        { q: "You leave later after a new briefing puts the flight within limits. Halfway there, clouds are lowering over rising terrain. It’s clear behind you. What next?", o: [
          ["Turn back or divert while still clear.", "best", "Use a known escape route while you have weather, terrain and airspace margins."],
          ["Descend to keep the ground in view.", "poor", "Chasing the ceiling down shrinks your view of obstacles and your room to turn."],
          ["Continue to the next weather station.", "poor", "Reports can lag local changes. The narrowing gap between clouds and terrain is reason enough to act."]] }],
      deb: "Mark your arrival time on the forecast. A short spell of bad weather can cover your whole approach." },
    { id: "storm", t: "A line of storms", reading: "gl8/atcwx", acs: ["PA.I.C.R1", "PA.VI.C.R3"], src: "AIM 7-1-9 · AIM 7-1-27 · AC 91-92 §8.2 · AWH 22.8 · NTSB SA-017",
      set: "A convective SIGMET warns of severe storms crossing your route. Datalink radar shows the line about 40 miles ahead with a thin gap. The airport behind you and the route back are clear.",
      steps: [
        { q: "How will you use the datalink picture?", o: [
          ["Take the clear route back and land.", "best", "Use datalink to avoid the line. The FAA advises planning to stay at least 20 NM from thunderstorms. A moving line may need more room."],
          ["Use the gap if the next image agrees.", "poor", "Even the next update combines earlier scans. The gap can close before it appears closed on your screen."],
          ["Use the edge of the rain as your boundary.", "poor", "Hail, turbulence and outflow can reach well beyond the rain on the screen."]] },
        { q: "You turned back because a line of thunderstorms blocked your route. Two hours later the rain stops at your airport. What would justify another departure?", o: [
          ["An updated briefing showing a clear route around the line.", "best", "Check storm movement, new development, outflow, warnings, fuel and escape routes. Stay down if you can’t keep a wide margin."],
          ["A new radar image showing a gap along the original route.", "poor", "A gap on a delayed image can close quickly. Plan to avoid the line and check the whole route again."],
          ["Improving reports at both the departure and arrival fields.", "poor", "Two clear runways can still have a line of storms between them. Check the weather along the route too."]] }],
      deb: "Use the big picture to pick a route. The time on your display can be newer than the oldest radar scan in that picture." },
    { id: "fog", t: "Dusk in the valley", reading: "gl7/fog", acs: ["PA.I.C.R1"], src: "AWH 18.1 · PHAK 12",
      set: "You plan to reach a river valley airport after sunset. The sky is clear and the wind is calm. The temperature is falling and is now just 2 °C above the dew point.",
      steps: [
        { q: "Which change is most likely to take away your runway view?", o: [
          ["Fog forming as the valley floor cools.", "best", "The surface loses heat quickly under a clear sky. Cool air settles into the valley, where even a little more cooling can bring moist air to saturation."],
          ["Fog blowing in on a moist onshore wind.", "poor", "That would take moving air. Calm wind, evening cooling and a shrinking spread point to fog forming right at the field."],
          ["Low cloud forming as wind climbs the hills.", "poor", "Upslope cloud needs air moving uphill. Here the air is calm and the cooling is near the valley floor."]] },
        { q: "Fog fills the valley. You still see a few runway lights from above. You have a clear route to another suitable airport and ample fuel. What now?", o: [
          ["Divert while the route is clear.", "best", "The glow you see from overhead can disappear as you descend. Take the clear route before the fog spreads."],
          ["Descend to check the runway lights.", "poor", "Lights seen from above can disappear as you try to look through the fog at a shallow angle."],
          ["Orbit until the next weather report.", "poor", "Cooling can continue overnight. Waiting spends the fuel you may need to reach clear weather."]] }],
      deb: "From overhead you’re looking down through a thin layer. On final you’re looking along it. The same fog can hide the runway." },
  ],
  gl14: [
    { id: "fuel", t: "Late at the checkpoint", reading: "gl14/calc", acs: ["PA.VI.C.R3", "PA.I.D.R6"], src: "14 CFR 91.151 · PHAK 16",
      set: "You planned a 32-nautical-mile leg in 16 minutes. It took 24 minutes and the headwind is holding. Another 64 nautical miles on the same course remain.",
      steps: [
        { q: "Which groundspeed should you use to estimate the remaining time?", o: [
          ["80 knots", "best", "At 24 minutes you’ve flown four tenths of an hour. Divide 32 by 0.4 to get 80 knots. A shortcut for the next leg is to double both values. Twice the distance takes 48 minutes in the same conditions."],
          ["120 knots", "poor", "That’s the planned speed. The leg took 24 minutes instead of 16, so you covered fewer miles per hour."],
          ["96 knots", "poor", "96 knots would cover this distance in 20 minutes. Use the actual 24 minutes."]] },
        { q: "Continuing at this rate leaves 20 minutes of fuel at landing in daylight. A suitable fuel stop is 8 NM off your wing. The headwind is holding. What’s your plan?", o: [
          ["Divert to the nearby fuel stop.", "best", "Take the stop while it’s close. For a day VFR airplane flight, §91.151 requires planning enough fuel at departure for the first intended landing plus at least 30 minutes at normal cruising speed. Protect your margin in flight too."],
          ["Use more power to cut the time.", "poor", "Extra power can cost more fuel than the time it saves. You’d need to compare fuel used per mile before counting on any improvement."],
          ["Check again after the next 32 NM.", "poor", "At 80 knots that’s another 24 minutes. The fuel stop will be well behind you and you have no sign the headwind is letting up."]] }],
      deb: "At each checkpoint, compare your remaining flight time with your usable fuel time. Decide where to stop before you pass the last easy option." },
    { id: "lost", t: "Where’s the highway?", reading: "gl14/lost", acs: ["PA.VI.D.R4", "PA.VI.D.R2"], src: "AIM 5-5-15 · AIM 6-1-2 · AIM 6-2-1 · AIM 6-3-2 · PHAK 16",
      set: "In clear daylight, neither the highway nor the town matches your chart. Your last positive fix was over a lake. You may be close to the edge of Class C airspace.",
      steps: [
        { q: "You have control. What’s your next move?", o: [
          ["Call Approach for help with your position.", "best", "Protect terrain and airspace margins. Say you’re lost and give the last fix, time, heading since then, altitude and fuel in minutes. Ask early."],
          ["Climb for a wider view before calling.", "poor", "A climb may improve radio range or the view. Check weather, terrain and airspace first. A shelf of controlled airspace may be right above you."],
          ["Follow the highway to identify the town.", "poor", "Until you know which highway it is, you can’t tell where it leads. You could cross the airspace boundary while you’re trying to sort it out."]] },
        { q: "Approach doesn’t answer. You’re still lost, fuel is low and you doubt you can reach a safe landing. How will you ask for help?", o: [
          ["Call Mayday on 121.5 and request help.", "best", "If you can’t immediately reach ATC, squawk 7700 if equipped. Give your call sign, problem, last fix and time, heading, altitude and fuel in minutes. Ask for help reaching a suitable landing site."],
          ["Call the local traffic frequency for a fix.", "poor", "A nearby pilot might help, but you need emergency assistance now. Use 121.5 and make the distress clear."],
          ["Report minimum fuel on the next frequency.", "poor", "“Minimum fuel” alerts ATC that you can’t accept much delay. Here a safe landing is already in doubt. Declare the emergency and give fuel remaining in minutes."]] }],
      deb: "Tell ATC where you were, when you were there and which way you’ve flown since. Ask while you still have time and fuel." },
    { id: "gps", t: "The tablet goes dark", reading: "gl14/gps", acs: ["PA.VI.B.R4", "PA.VI.B.R3"], src: "PHAK 16 · AC 91-78A",
      set: "Your tablet overheats and goes dark. You’ve held course at about 90 knots groundspeed since crossing a checkpoint six minutes ago. You have a current paper chart and a log with the time you crossed.",
      steps: [
        { q: "Where along your course will you start looking for landmarks to confirm your position?", o: [
          ["About 9 NM beyond the checkpoint.", "best", "Six minutes is one tenth of an hour. Take one tenth of 90 knots to get 9 NM. Confirm the estimate against distinctive landmarks and ask ATC early if unsure."],
          ["About 6 NM beyond the checkpoint.", "poor", "One mile a minute works at 60 knots. At 90 knots you cover a mile and a half each minute."],
          ["About 15 NM beyond the checkpoint.", "poor", "At 90 knots, 15 NM would take ten minutes. Six minutes is one tenth of an hour, so divide the groundspeed by ten."]] },
        { q: "Before your next flight, how will you prepare for another tablet shutdown?", o: [
          ["Mark fixes and times on a separate chart.", "best", "Keep a current chart and log you can use independently. Mark the time at each confirmed fix so you have a starting point if the screen goes dark."],
          ["Save the route for offline use in the app.", "poor", "Offline maps help if the network fails. You’d lose both the map and the route if the same device overheats."],
          ["Add a battery pack and spare power cable.", "poor", "Extra power helps with a flat battery. It won’t give you access to a screen that’s shut down from heat."]] }],
      deb: "For six minutes at steady groundspeed, move the decimal one place left. At 95 knots that’s 9.5 NM. Check the estimate against what you see." },
  ],
  gl16: [
    { id: "press", t: "A ride home tonight", reading: "gl16/pave", acs: ["PA.I.D.R4", "PA.I.H.R2"], src: "PHAK 2 · 14 CFR 91.213(d) · 14 CFR 91.205 · AC 91-67A",
      set: "Friends are counting on a flight home for a family event tonight. Your ceiling limit is 2,500 ft AGL. The destination is right at that limit now, with 1,500 ft forecast at arrival. “We have to make it,” one says.",
      steps: [
        { q: "What do you tell your friends?", o: [
          ["“Take the car. I’ll wait for better weather.”", "best", "The arrival forecast is 1,000 ft below your personal minimum. Giving your friends another way home takes the deadline out of your flight decision."],
          ["“We’ll go if it’s still 2,500 ft at takeoff.”", "poor", "Today’s report describes the airport now. It can meet your minimum at takeoff and be well below it by the time you arrive."],
          ["“We’ll use the airport’s VFR minimums today.”", "poor", "The airspace rules don’t measure your proficiency. A passenger deadline is a poor reason to lower your own limit."]] },
        { q: "Your friends drive. Next morning, the small piston trainer’s landing light is out. It’s optional for this day flight and there’s no approved MEL. What now?", o: [
          ["Complete the deferral or have it repaired.", "best", "Under §91.213(d), arrange removal or deactivation, placarding and any required maintenance records. An appropriately certificated and rated pilot or maintenance professional must find that it poses no hazard."],
          ["Log the fault and return before sunset.", "poor", "Even when the light is optional for this operation, a note alone leaves the equipment and hazard check unresolved."],
          ["Mark the switch and use the taxi light.", "poor", "A label and a working taxi light don’t complete the deferral. The failed item still needs proper handling and a safety check."]] }],
      deb: "Take the deadline away first. Then make a fresh decision about the pilot, the airplane and the weather." },
    { id: "tired", t: "After a long day", reading: "gl16/hf", acs: ["PA.I.D.R1", "PA.I.H.R1"], src: "PHAK 2, 17 · AIM 8-1-1 · FAA Fatigue in Aviation",
      set: "You slept five hours last night, worked twelve hours today and keep losing your place in the checklist. The sky is clear. You’ve already paid for the booking.",
      steps: [
        { q: "What does your IMSAFE check tell you about today’s flight?", o: [
          ["Rebook for a day you’re rested.", "best", "You’re already missing steps on the ground. In the pattern you would also be watching traffic and making radio calls."],
          ["Keep it to a few trips in the pattern.", "poor", "Each lap puts takeoff, climb, approach and landing close together. A shorter flight can still demand your full attention."],
          ["Get coffee and redo the checklist.", "poor", "Caffeine can mask sleepiness for a while. Completing the list once won’t show how long your attention will hold up."]] },
        { q: "You often work long shifts. What change to your booking routine would reduce pressure to fly when you’re tired?", o: [
          ["Leave time to rest and decide before paying.", "best", "Check how alert you are after the shift, while it’s still easy to cancel. Leave enough time to sleep or pick another day."],
          ["Book a shorter session at a lower rate.", "poor", "A smaller fee may help, but you’d still lose it by canceling. Even a short flight demands your full attention."],
          ["Reserve a longer block for the preflight.", "poor", "Extra time can keep you from rushing. It can’t replace sleep after a long shift."]] }],
      deb: "Use the fatigue part of IMSAFE before you pay and again at the airplane. Losing your place is evidence you can act on." },
    { id: "dist", t: "Distracted on final", reading: "gl16/work", acs: ["PA.IV.B.R6", "PA.I.H.R3"], src: "AFH 8, 9 · PHAK 2",
      set: "Your passenger is telling a story. On short final you notice you missed the landing checklist. You’re fast and high and the airplane isn’t configured as planned.",
      steps: [
        { q: "What do you do first?", o: [
          ["Start a go-around.", "best", "You’re short on time with extra height, extra speed and checks still to do. Fly the airplane’s go-around procedure and coordinate with ATC or other traffic as able."],
          ["Finish the checklist.", "poor", "Checking the airplane matters, but looking down now leaves too little time to recover the approach. Make room for the checks by going around."],
          ["Slip off the height.", "poor", "A slip can help on a planned approach. Here you’d still have excess speed, a configuration change and a missed checklist close to the ground."]] },
        { q: "Back on downwind, what do you tell your passenger before you start the checks?", o: [
          ["“Just traffic or safety calls until we’re clear.”", "best", "Keep the passenger’s extra pair of eyes. Pause the stories, run the checklist at the normal point and verify the setup early."],
          ["“Let’s finish the story before we turn final.”", "poor", "You need this part of the pattern for traffic, planning and the checks you missed. Save the story for after landing."],
          ["“Please stay silent until we’re parked.”", "poor", "Ask for quiet but make an exception for traffic or safety concerns. Your passenger might spot something you missed."]] }],
      deb: "Brief the quiet period before takeoff. Give passengers a specific reason to interrupt, such as an airplane you might not see." },
  ],
  gl17: [
    { id: "med", t: "Cold medicine", reading: "gl17/alc", acs: ["PA.I.H.R1"], src: "14 CFR 61.53 · 14 CFR 91.17 · AIM 8-1-1 · AIM 8-1-2 · FAA OTC Medications Reference Guide",
      set: "Your cold medicine contains diphenhydramine. You took it this morning, your nose is still blocked and you’re due to fly at noon. You feel alert.",
      steps: [
        { q: "Which minimum wait does the FAA list for diphenhydramine?", o: [
          ["Wait at least 60 hours after the last dose.", "best", "Cancel the noon flight. FAA guidance gives this sedating antihistamine a 60-hour wait. It can slow reactions even if you feel alert. Review every ingredient and the illness with an aviation medical examiner."],
          ["Wait at least 24 hours after the last dose.", "poor", "A full day sounds cautious, but the FAA gives this long-lasting antihistamine a longer wait. Feeling awake can be misleading."],
          ["Wait at least 12 hours after the last dose.", "poor", "Half a day is shorter than the FAA guidance for this ingredient. The dosing schedule doesn’t tell you when you can fly."]] },
        { q: "The medication wait is over, but your nose is still blocked. When would you be most likely to have trouble getting air into your middle ears?", o: [
          ["Descending into higher outside pressure.", "best", "During descent, air needs to enter the middle ear. Swelling can block that flow and cause severe pain. Keep the flight on hold while you’re congested."],
          ["Climbing into lower outside pressure.", "poor", "During a climb, trapped air expands and usually escapes more easily. The return trip down can be much more painful."],
          ["Cruising at steady outside pressure.", "poor", "At steady pressure there’s little change to equalize. A trouble-free cruise tells you little about the descent."]] }],
      deb: "Check the drug and the illness separately. Finishing the wait for a medicine can still leave a good reason to stay down." },
    { id: "alc", t: "The morning after", reading: "gl17/alc", acs: ["PA.I.H.R1", "PA.I.H.R2"], src: "14 CFR 91.17 · AIM 8-1-1 · PHAK 17",
      set: "You finished several drinks at 10 p.m. It’s 8 a.m. and you still have a headache and feel foggy. A friend points out that ten hours have passed.",
      steps: [
        { q: "What do you decide about the flight?", o: [
          ["Postpone until you’ve fully recovered.", "best", "Eight hours is the minimum time from drinking to acting as a crewmember. The rule also bars acting or trying to act under the influence or at an alcohol concentration of 0.04 or more. Your symptoms alone are reason to wait."],
          ["Fly since ten hours have already passed.", "poor", "You’ve passed the eight-hour time test. The clock can’t tell you whether your judgment or reactions have recovered."],
          ["Go if your breath test reads zero.", "poor", "A hangover can affect performance even at zero. You still have a headache and trouble thinking clearly."]] },
        { q: "You’re invited to dinner before an early Saturday flight. What does the AIM suggest for planning time between drinking and flying?", o: [
          ["Allow at least 12 to 24 hours, depending on intake.", "best", "Leave more time if needed. An easy way to protect an early booking is to skip alcohol at dinner. Check fitness again before flight."],
          ["Count back eight hours from Saturday’s takeoff.", "poor", "Eight hours is a regulatory minimum before acting as a crewmember. The AIM suggests more time and the rule still prohibits impairment."],
          ["Allow one hour per drink after dinner ends.", "poor", "Drinks vary in strength and people vary in how quickly they clear alcohol. A fixed rate can’t predict when you’ll be fit."]] }],
      deb: "Use time to plan. Use your condition, the full rule and a fresh fitness check to decide." },
    { id: "dive", t: "Diving trip, flight home", reading: "gl17/dcs", acs: ["PA.I.H.R1"], src: "AIM 8-1-2 · PHAK 17 · FAA altitude DCS · CDC diving",
      set: "You surfaced at 8 a.m. local time after a single scuba dive with no required decompression stops. Everyone feels well. Your highest planned flight altitude is 6,500 ft above sea level.",
      steps: [
        { q: "Which local time first meets the AIM minimum for this dive and altitude?", o: [
          ["8 p.m. the same day", "best", "The AIM minimum here is 12 hours after 8 a.m. The FAA’s medical brochure recommends the more conservative wait of at least 24 hours after any scuba dive."],
          ["2 p.m. the same day", "poor", "Six hours is too short. Lower atmospheric pressure during flight can promote bubble formation."],
          ["8 a.m. the next day", "poor", "Waiting until then gives 24 hours and follows the FAA’s more conservative medical guidance. The AIM minimum for this example is 12 hours."]] },
        { q: "Before departure, a passenger who dived reports tingling fingers and deep elbow pain. What do you do?", o: [
          ["Stay on the ground and call for emergency care.", "best", "These can be signs of decompression sickness. Tell responders about the dive and symptoms. A wait time for a well diver no longer answers the question."],
          ["Give it another 12 hours and reassess the pain.", "poor", "Waiting for symptoms to clear can delay urgent treatment. Seek emergency medical care now."],
          ["Use a lower route to get closer to a hospital.", "poor", "Even a low flight can worsen a diving injury. Get emergency medical help where you are and let responders arrange transport."]] }],
      deb: "Use actual flight altitude above sea level, even in a pressurized airplane. Ask a dive medicine specialist about repeated or complex dives." },
  ],
};
Object.assign(SCEN, SCEN2, SCEN3);
