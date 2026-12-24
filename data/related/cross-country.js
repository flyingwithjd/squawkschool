// A nearby problem to try with a different lesson's illustration.
// Pane numbers match the numbered views in lesson URLs, starting at one.
export default {
  "gl13/asi": [
    ["gl14/wind", "Why can the needle stay steady while my groundspeed changes?", "Airspeed comes from the flow of air past the airplane. Change the wind in the triangle and the whole mass of air carries you across the ground at a different speed."],
    ["gl13/block", "Can an airspeed indicator act like an altimeter?", "Yes. With the pitot inlet and drain sealed, the trapped pressure stays nearly constant. If the static source is clear, falling static pressure in a climb makes indicated airspeed rise.", 1, {fault:"pitotdrain", position:"climb"}]
  ],
  "gl13/alt": [
    ["gl13/vsi", "Why can I see the altimeter move before the climb rate settles?", "A conventional VSI needs a pressure difference to show a climb. Its calibrated leak delays the pressure change on one side of the diaphragm, so the rate takes time to settle."],
    ["gl10/overview", "Why does the altimeter setting matter under an airspace shelf?", "If the altimeter reads low, the airplane may be closer to a shelf than the pilot thinks. Leave the distance at 15 NM and raise the altitude by 500 ft. Watch what happens at the Bravo floor.", 2]
  ],
  "gl13/vsi": [
    ["gl13/block", "My VSI reads zero and the altimeter is frozen. Do they confirm I’m level?", "They share a static source. A blockage can trap the same pressure at both instruments, freezing the altimeter and letting the VSI settle to zero even in a climb.", 1, {fault:"static", position:"climb"}]
  ],
  "gl13/block": [
    ["gl2/pitot", "Why can the airspeed indicator be wrong even with a clear pitot tube?", "The instrument compares two pressures. If the static port freezes over, the airspeed indicator compares the pitot pressure with an old static pressure.", 1, {fault:"static", position:"descend"}],
    ["fl11/cp", "Which instruments could give me an independent check on a suspected static blockage?", "Choose Climb, then 2 · Set. Watch attitude and RPM first. On this conventional panel, the attitude gyro and tachometer have sources independent of static pressure. Compare the expected performance in 3 · Check."]
  ],
  "gl13/gyro": [
    ["gl13/turn", "Why can a turn coordinator show a different turn rate at the same bank?", "Its tilted gyro senses roll and turn rate. In a steady level turn, the same bank produces a slower turn at higher airspeed. Keep the bank fixed and compare 90 with 120 KTAS."]
  ],
  "gl13/turn": [
    ["fl8/xwind", "Can I have the ball off center and still track straight down the runway?", "Yes. Compare Sideslip with Crab. In a sideslip the bank into the wind counters drift and opposite rudder aligns the nose. The airplane can track straight with the ball off center.", 2],
    ["fl3/spin", "What makes a skid on the turn to final especially risky?", "Excess rudder into the turn creates yaw. If the wing stalls with that yaw present, the airplane can start to spin with very little height left."]
  ],
  "gl13/aihi": [
    ["gl2/gyro", "Why would the attitude and heading indicators start drifting together?", "On a panel where both gyros depend on one vacuum pump, a failing pump can slow them together. Trace the power sources to find an independent instrument."],
    ["gl13/compass", "Could a compass disagree with a healthy heading indicator during a turn?", "Yes. Magnetic dip can make the compass lead or lag the turn. Compare the two in straight, level, unaccelerated flight and account for compass deviation."]
  ],
  "gl13/compass": [
    ["gl14/wind", "Why do two airplanes flying the same magnetic heading need different compass readings?", "Follow TVMDC to the deviation correction. Each airplane can have its own magnetic influences. Use the deviation card for that airplane to turn the magnetic heading into a compass heading.", 2]
  ],
  "gl13/oat": [
    ["gl13/alt", "How can the indicated altitude change while I’m parked?", "Turning the setting knob changes the reference pressure. Leave the local pressure alone and try two different dial settings at the same spot.", 1, {mode:"fixed"}],
    ["wx4/da", "Why recheck the temperature just before takeoff?", "A hot ramp can mean less dense air than you planned for earlier. Raise the temperature at the same pressure altitude and watch the density altitude climb."]
  ],
  "gl13/scn": [
    ["gl2/gyro", "Why might the radios and a turn coordinator fail together?", "Choose Power lost, then Electrical. A conventional electric turn coordinator may share the airplane’s electrical supply with the radios. Compare the gyros that still have vacuum power."]
  ],
  "fl11/cp": [
    ["gl13/vsi", "Why can chasing the VSI turn one small error into a series of climbs and descents?", "The rate indication can lag the airplane. A second pitch correction before the first one shows up may be more than you needed.", 1, {seconds:12}]
  ],
  "fl11/man": [
    ["fl2/turn", "At the same bank, why does a faster airplane need more space to turn?", "In a coordinated level turn the bank sets the sideways acceleration. With more speed, the airplane covers more ground in still air while its direction changes more slowly."]
  ],
  "fl11/ua": [
    ["gl3/load", "Why can a sharp pull out of a dive bring on a stall at high speed?", "Curving the flight path upward can demand several times the airplane’s weight in lift. That higher load raises stall speed, just as it does in a steep level turn.", 1, {bank:60}]
  ],
  "fl11/t180": [
    ["gl17/sd", "Why might rolling level feel like starting a turn the other way?", "Your inner ear can adapt to a sustained turn. Rolling out then creates a fresh sensation of rotation in the opposite direction, even when the instruments show level wings.", 2, {phase:"stop"}]
  ],
  "fl11/scn": [
    ["gl16/work", "Why can changing a frequency make it harder to keep up on arrival?", "Tuning draws your attention away from flying. Add a traffic call, then try Stage radios. See how much work moves out of the busiest part of the arrival."]
  ],
  "gl14/charts": [
    ["gl10/chart", "Two airports have magenta circles. Do the same rules apply at both?", "Read the line style. A dashed magenta boundary can mark Class E at the surface, while a shaded magenta edge commonly marks a transition to Class E beginning at 700 ft AGL.", 1, {key:"E"}],
    ["gl14/latlong", "Why measure a mile using latitude marks instead of longitude marks?", "One minute of latitude is about one nautical mile. Change Latitude while keeping Span constant. The meridians converge toward the pole, so the same span of longitude covers less ground."]
  ],
  "gl14/latlong": [
    ["gl8/taf", "Why does this evening’s weather forecast have tomorrow’s date?", "TAFs use UTC. An evening arrival in the United States can fall after midnight UTC. Select FM120000 and find where day 11 becomes day 12 on the timeline."]
  ],
  "gl14/wind": [
    ["gl8/fbcalc", "If I climb to escape a headwind, will I need a new heading too?", "Possibly. Compare true heading and groundspeed at different forecast levels. Turn the course north and check again. A wind that slowed you on one course may push you sideways on another."],
    ["wx2/pat", "Why can my downwind leg drift away from the airport when I’m pointing parallel to the runway?", "A crosswind can move the airplane sideways even when the nose points parallel to the runway. In Rectangle, set Wind from to 180°. Compare heading with track to see the correction needed to stay on the line."]
  ],
  "gl14/calc": [
    ["gl14/plan", "What can a late checkpoint tell me about the plan?", "Increase the time for the last 30 NM. That implies a lower groundspeed. If it continues, the remaining legs take longer and use more fuel. Compare the arrival fuel with the planned reserve.", 2],
    ["gl5/cruise", "Will slowing down always get me farther on the same fuel?", "Range depends on miles covered per gallon. Add a strong headwind and compare NM/gal across power settings. Lower fuel flow can still leave fewer miles per gallon if groundspeed falls enough.", 2]
  ],
  "gl14/plan": [
    ["gl14/calc", "Will the fuel plan hold if the next leg takes longer?", "Keep groundspeed at 100 kt and fuel flow at 8 gal/h. Compare 100 NM with 125 NM. The extra 15 minutes costs 2 gallons. How much can you still keep in reserve?", 1, {mode:"fuel", gph:8, gs:100, dist:100}],
    ["gl15/prep", "Which of my daytime checkpoints will disappear after sunset?", "Choose Route and compare the river bend with the lit junction. Unlit features can blend into the terrain. Look for a distinctive light pattern and confirm it with another landmark."]
  ],
  "gl14/fp": [
    ["gl4/radar", "If ATC sees me on radar, is my VFR flight plan open?", "A radar identification gives the controller a way to follow your target. An ordinary VFR flight plan has a separate activation and closure process with Flight Service."]
  ],
  "gl14/vor": [
    ["gl14/wind", "Why might the VOR needle stay centered with the nose pointed off course?", "A steady wind correction can hold the selected course over the ground. The VOR shows where you are relative to that course, while your nose points into the crosswind."]
  ],
  "gl14/gps": [
    ["gl13/asi", "My GPS and airspeed indicator disagree. Which one tells me how soon I’ll arrive?", "Compare 6,000 ft with Headwind. The airspeed indicator responds to the air flowing past the airplane. When tracking directly to the airport, use GPS groundspeed to estimate your arrival.", 2],
    ["gl16/auto", "Why is the flight plan on the screen while the airplane flies past the turn?", "The route can be displayed while the autopilot still holds a heading. Compare the active mode and the actual track with the leg you expected to fly.", 1, {k:1}]
  ],
  "gl14/lost": [
    ["gl14/plan", "How can my last reliable checkpoint help when two towns look alike?", "Select the bridge leg. Start from the last place you positively identified, the lake. Change the wind speed and check the estimated time to the bridge. Time, track and another landmark help confirm your position.", 1, {leg:1}]
  ],
  "gl14/xc": [
    ["gl8/fbcalc", "Why doesn’t the tailwind on the way home make up for the headwind going out?", "Note the time at 12,000 ft, then choose Reverse course. For equal legs at the same true airspeed, you spend longer fighting the headwind than enjoying the tailwind. Compare the combined time with the calm example."]
  ],
  "gl14/scn": [
    ["ad2/sbt", "What could I lose by waiting ten more minutes to divert?", "The fuel used while you wait also reduces your range. Try the delay and see whether you can still reach your backup with the reserve you planned."]
  ],
  "gl15/vision": [
    ["gl17/hyp", "Why can the runway be harder to spot from altitude even on a clear night?", "The light-sensitive cells you rely on at night are vulnerable to reduced oxygen. Night vision can suffer before you feel short of breath."],
    ["gl17/eyes", "Is the spot where a light disappears at night the same as my everyday blind spot?", "They have different causes. The center of your vision has few rods for dim light. The blind spot you can find in daylight is off center, where the optic nerve leaves the eye.", 2]
  ],
  "gl15/illus": [
    ["ap5/papi", "I feel high over dark water. How can I check my height?", "Dark water takes away the surface detail you normally use to judge height. Once aligned and within coverage, the PAPI gives an independent glidepath cue. Two white and two red lights indicate on path.", 1, {papi:3.65}]
  ],
  "gl15/poslights": [
    ["gl4/see", "A light gets brighter but stays beside the same windshield screw. Why is that a concern?", "A steady bearing with decreasing distance can mean a collision course. The traffic you most need to spot can show very little sideways motion."]
  ],
  "gl15/apt": [
    ["ap5/bcn", "Why can I see an airport beacon but no runway lights?", "The beacon helps locate the airport. The runway lighting may be pilot controlled on a published frequency, so check the airport listing for how to activate it."],
    ["ap2/disp", "Why is there pavement before the green threshold lights?", "A displaced threshold moves the start of the landing area in that direction down the runway. The pavement you see first can be available for other uses."]
  ],
  "gl15/def": [
    ["gl11/current", "Can I log a night landing that doesn’t count toward carrying passengers at night?", "Yes. Logging night time and carrying passengers at night have different time windows. Compare Night Touch & go with Night Full stops. Even during the passenger window, the kind of landing matters.", 1, {mode:"pax", night:true}]
  ],
  "gl15/equip": [
    ["gl11/inop", "The flight starts in daylight. Why does a broken position light matter now?", "At a typical airport in the contiguous U.S., the position light requirement begins at sunset. Move the planned return past sunset and check the equipment decision again.", 2]
  ],
  "gl15/prep": [
    ["gl15/vision", "Why might a dim light vanish when I look straight at it?", "Under Dark sky, compare Direct with Glance 10° left. The center of your vision has few rods for dim light. Looking slightly to one side can bring the light back into view."]
  ],
  "gl15/ground": [
    ["ap3/hs", "Why mark the tricky intersections before I start rolling?", "At night it’s easy to mistake a line of lights for your turn. Locating the hot spots on the diagram gives you a place to slow down and verify the signs before you get there."]
  ],
  "gl15/climb": [
    ["gl17/sd", "Why can acceleration into a dark sky feel like the nose is pitching up?", "Choose Speed-up. Compare what the pilot feels with the actual pitch. The inner ear can mistake acceleration for tilting back, tempting the pilot to lower the nose. Cross-check the instruments."]
  ],
  "gl15/land": [
    ["gl17/opt", "Why might a narrow runway tempt me to fly a low approach?", "A narrow strip can look like your familiar runway viewed from farther above it. Trying to make the picture look familiar can pull you below the intended glidepath."],
    ["ap5/rwy", "Why do some centerline lights turn red as I roll out?", "On a runway with standard centerline lighting, alternating red and white marks the stretch from 3,000 to 1,000 feet remaining. The final 1,000 feet shows red.", 2]
  ],
  "gl15/emerg": [
    ["gl2/elec", "Why can the engine keep running after the panel goes dark?", "Switch to Alternator failed and turn on the landing light. The battery now supplies the load. Even if the bus loses power, this trainer’s engine-driven magnetos supply their own ignition spark."],
    ["gl9/terrain", "Why is the darkest patch a poor clue to an open field?", "An unlit obstruction can disappear into the background. Switch from Road to Wires and see what was there all along. Identifying terrain and obstacles before dark is more useful than judging a field by a patch of darkness.", 2]
  ],
  "gl15/scn": [
    ["gl15/land", "Could I be lined up with a taxiway even though I see two rows of lights?", "Yes. Compare Views 2 and 3. Blue edges outline a taxiway. Trace the edge lights to both ends and check the threshold colors before deciding whether either strip is a runway."]
  ],
  "gl17/hyp": [
    ["gl15/vision", "What might I lose at night before I even notice I’m short of oxygen?", "Sensitivity to faint lights can fall early. Try Direct and Glance 10° left under Dark sky. The illustration shows which cells pick up dim lights, the ability reduced oxygen can impair."]
  ],
  "gl17/types": [
    ["gl2/heat", "How can I be short of oxygen at low altitude with plenty of air in the cabin?", "A leak in the exhaust system can let carbon monoxide enter through the heater. It binds to hemoglobin, reducing the blood’s ability to carry oxygen."]
  ],
  "gl17/hv": [
    ["gl17/types", "How can a pilot breathe faster and still have too little oxygen?", "At altitude the pressure of oxygen in each breath is lower. Faster breathing can also reduce carbon dioxide, so symptoms of hypoxia and hyperventilation can overlap.", 1, {mode:1}]
  ],
  "gl17/ears": [
    ["gl2/press", "Why can my ears feel a descent inside a pressurized airplane?", "Your ears respond to cabin pressure. Change aircraft altitude and compare the cabin altitude with it. As cabin pressure rises in descent, the middle ear needs time and an open passage to equalize."]
  ],
  "gl17/sd": [
    ["gl2/gyro", "If my body says we’re level, what could tell me we’re still turning?", "Select All working, then compare Vacuum failure. In this example the electric turn coordinator still shows a right turn even when the vacuum-powered attitude indicator looks level."]
  ],
  "gl17/opt": [
    ["ap5/vasi", "If the runway slope fools my eyes, how can I check my glidepath?", "A two-bar VASI gives you a separate vertical reference when aligned and within coverage. On path, the far bar is red and the near bar white."]
  ],
  "gl17/eyes": [
    ["gl4/see", "I scanned the whole windshield. How could I still miss a banked airplane?", "Choose High wing and change the bank. A wing can hide traffic even after you have scanned the entire visible sky. Compare the same view in Low wing to see how the blind area changes.", 2]
  ],
  "gl17/mot": [
    ["gl2/heat", "Why does it matter that both passengers got headaches when the heat came on?", "Several people getting sick together suggests a shared exposure. Trace the air around the exhaust shroud to see how a leak could carry odorless carbon monoxide into the cabin.", 2]
  ],
  "gl17/stress": [
    ["gl16/work", "Why does a routine arrival start to feel rushed at the end of a long day?", "Fatigue leaves less attention for overlapping tasks. Briefing the arrival earlier spreads out the work so a frequency change and a turn need less of your attention at once."]
  ],
  "gl17/dehyd": [
    ["ad1/fit", "Why repeat the fitness check after a long wait on a hot ramp?", "Heat and fluid loss can change your alertness while you wait. Reconsider how you feel now, including any headache or fatigue, before committing to the flight."]
  ],
  "gl17/alc": [
    ["rg3/alc", "Why might the morning flight still be a poor choice eight hours after the last drink?", "Eight hours is only one condition. Residual impairment, a prohibited alcohol concentration or a hangover can still rule out the flight."]
  ],
  "gl17/dcs": [
    ["gl2/press", "After a dive, why does cabin altitude matter if I’m riding in an airliner?", "The cabin can be pressurized and still have lower pressure than at sea level. A pressure drop can let dissolved nitrogen form bubbles, so the dive and the flight both matter."]
  ],
  "gl17/med": [
    ["ad1/fit", "My medical is current. What could still make this a day to stay on the ground?", "A new illness, a medication, or a night without sleep can affect today’s performance. The fitness check looks at what has changed since the exam."]
  ],
  "gl17/scn": [
    ["gl17/stress", "Why ask how much I slept all week if I got a decent night yesterday?", "Compare Long day with Sleep debt. Sleep loss can accumulate across several short nights. One better night may leave part of that fatigue in place.", 2]
  ],
  "gl16/why": [
    ["gl15/def", "If I want to be back before dark, which time should I put on my plan?", "Choose a specific cutoff that gives you the daylight you need, with room for a delay. Sunset, the end of evening civil twilight and the passenger currency window happen at different times.", 1, {time:60}]
  ],
  "gl16/risk": [
    ["gl5/runway", "Could a longer runway still leave me less room to stop?", "Yes. Compare Uphill and Downhill. Slope can change stopping distance, so useful margin depends on the distance you need as well as the runway length."]
  ],
  "gl16/pave": [
    ["ad1/pave", "How could arranging a ride for my passenger change a weather decision?", "Choose Arrange a ride. Taking the pressure off gives you room to wait. Check which risks are still present before deciding whether to go."]
  ],
  "gl16/three": [
    ["gl8/gfa", "The airport is clear. Could a cloud layer still block the pass on the way?", "The terrain rises toward the ridge. Compare cloud bases and terrain using the same altitude reference to see where the space between them runs out."]
  ],
  "gl16/p5": [
    ["ad2/sbt", "How could delaying a diversion cost me my backup airport?", "Choose Mill, then Wait 10 min. Compare the fuel left on arrival with your 45-minute goal. Now close Alder. How many options still meet your goal?"]
  ],
  "gl16/att": [
    ["gl16/risk", "I’ve landed there in stronger wind. Why might today’s risk be higher?", "That memory leaves out factors like a wet runway or a different wind angle. Change one condition at a time and reconsider how likely a runway excursion has become."]
  ],
  "gl16/hf": [
    ["gl17/stress", "Why would a pilot still be tired after eight hours in bed?", "Choose Sleep debt. Look for gaps in the final night. Several short nights and interrupted sleep can add up, even if the pilot set aside eight hours for the last night.", 2]
  ],
  "gl16/decide": [
    ["gl8/metar", "After I divert, how can I tell whether the new plan is working?", "Check the time, visibility and ceiling in the latest observation at the new airport against the conditions you counted on. Keep checking the route and what you see outside as well."]
  ],
  "gl16/pit": [
    ["gl16/pave", "What could I say to a passenger before departure to make turning back easier?", "Try “We’ll check the weather again at the river. If it’s below our limit, we’ll land early and drive.” That gives everyone a plan they can count on."]
  ],
  "gl16/sa": [
    ["gl14/gps", "Both GPS screens agree. Why should a bridge in the wrong place bother me?", "The bridge below you is independent evidence. Switch between At bridge and 3 NM east. Two screens can repeat the same position error when they share one GPS source.", 2]
  ],
  "gl16/work": [
    ["ap1/prep", "How can I make my first taxi at a busy airport easier before the wheels even touch?", "Find the likely exits, crossings and hot spots while you have time. When the clearance comes, compare the actual instructions with the diagram and clarify any difference."]
  ],
  "gl16/auto": [
    ["gl2/ap", "Why does the airplane turn toward different headings in HDG and NAV?", "Engage AP and select HDG, then NAV. Here HDG follows the heading bug and NAV follows the captured course. Watch the active mode and check which way the airplane turns."]
  ],
  "gl16/scn": [
    ["ad1/pave", "My passenger has to be home tonight. Which parts of the flight can I still change?", "You can change the departure time, route, airport or even how the passenger gets home. Taking the deadline off the pilot can make the weather decision easier."]
  ],
  "ad1/fit": [
    ["gl17/alc", "Why check a familiar cold medicine before flying?", "A medicine you use comfortably on the ground may still slow your reactions or make you drowsy. The illness itself can also affect your fitness.", 2]
  ],
  "ad1/pave": [
    ["wx1/comp", "Why might a small wind shift matter more than a few extra knots of wind?", "A shift toward a right angle to the runway puts more of the wind across it. Keep the speed fixed and change the direction to see how much the crosswind grows."]
  ],
  "ad1/att": [
    ["gl16/why", "When I catch myself thinking “it’ll be fine,” what can I check?", "Compare the latest estimate with a limit you chose before the pressure built. A specific time, fuel amount or weather minimum makes it easier to spot when your reasoning has changed."]
  ],
  "ad1/scn": [
    ["gl16/hf", "Could the pressure to get home make me miss a change to the runway?", "Compare Last visit with Today. Pressure to leave can make it easy to rely on memory. Checking the current runway notice can catch a closure that changes the whole plan.", 2]
  ],
  "ad2/p3": [
    ["gl8/adv", "The advisory is near my route. How do I decide whether it affects my flight?", "Compare its affected area, altitude range and valid times with where you expect to be. A delay or altitude change can put you inside a hazard that the original plan avoided."]
  ],
  "ad2/dec": [
    ["gl14/plan", "I changed heading to correct for drift. What would tell me the correction worked?", "Predict where the next landmark should appear and when you should reach it. Its position tests the new track, and the time tests your groundspeed estimate.", 1, {leg:1}]
  ],
  "ad2/sbt": [
    ["rg3/fuel", "If my planned reserve exceeds the legal minimum, why avoid spending it on a delay?", "That extra fuel protects you against errors in wind, routing and arrival time. Using it now leaves fewer ways to manage the next surprise."]
  ],
  "mn1/reg": [
    ["gl11/inop", "The broken item isn’t in my equipment mnemonic. What else could require it?", "The airplane’s certification requirements, equipment list, an airworthiness directive or another operating rule could still require it. Use the actual inoperative equipment process to check."]
  ],
  "mn1/adm": [
    ["ad1/pave", "What could PAVE catch after I’ve passed my IMSAFE check?", "You could be rested and healthy while the airplane is short on fuel, fog is forming or a passenger is pressing you to leave. PAVE brings those parts of the trip into the same decision."]
  ],
  "mn1/chk": [
    ["gl1/runup", "Why go back to the written checklist if I can say every item from memory?", "You can recite a step without having made the check, especially after an interruption. Compare the actual switch positions and indications with the written sequence."]
  ],
  "mn1/nav": [
    ["gl14/wind", "Where does wind correction belong when I convert a chart course into a compass heading?", "Start with the true course and apply wind correction to get the true heading. Variation and then deviation take you from that heading to the compass reading.", 2]
  ],
  "gl18/what": [
    ["gl8/taf", "Could arriving fifteen minutes late put me in a different forecast?", "Move the arrival from 17:45Z to 18:00Z. Check the wind and cloud groups on both sides of the change. A small delay can put you in the next prevailing forecast.", 2, {t:1065}],
    ["gl14/calc", "How much fuel does a six-minute delay use at nine gallons an hour?", "Compare 100 NM with 110 NM at 100 kt. Leg time increases from 60 to 66 minutes. At 9 gal/h the extra tenth of an hour uses 0.9 gallon.", 1, {mode:"fuel", gph:9, gs:100, dist:100}]
  ],
  "gl18/how": [
    ["gl15/apt", "The beacon works. Why might I still need to activate the runway lights?", "The beacon helps you locate the airport. It does not tell you which runway lights are on. Try the published keying sequence in this example and watch which lights appear.", 1, {inUse:false}]
  ],
  "gl19/what": [
    ["wx4/eff", "How could a headwind help me clear a ridge while costing me fuel to get there?", "Keep the climb rate fixed and reduce groundspeed. You gain more height per mile because you take longer to reach the ridge. At the same hourly fuel flow, that extra time uses more fuel.", 2],
    ["gl8/gfa", "What could make a longer diversion along a valley a better choice?", "High terrain may leave too little room below the clouds near the direct route. Check the whole valley route for visibility, terrain, escape options and the fuel needed to get out."]
  ],
  "gl19/how": [
    ["wx1/comp", "How can the same 16-knot gust give me 14 knots across one runway and only 8 across another?", "At 60° to the runway, about 87% of the wind acts across it. At 30°, only half does. Try both angles at 16 knots and compare the headwind too.", 1, {from:330, kt:16}],
    ["gl5/perf", "Once I find a runway inside my crosswind limit, what could still make it too short?", "Start with the tailwind, then set Head / tail to calm. Check the change in landing distance and margin. Compare with the runway length available for the landing.", 1, {mode:"ld", wind:-5}]
  ]
};
