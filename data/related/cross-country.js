// A nearby problem to try with a different lesson's illustration.
// Pane numbers match the numbered views in lesson URLs, starting at one.
export default {
  "gl13/asi": [
    ["gl14/wind", "Why can the needle stay steady while my groundspeed changes?", "Wind moves the air you’re flying through. Here 120 kt through the air gives only 88 kt along the route. Reduce wind to zero with airspeed fixed and compare the arrows."],
    ["gl13/block", "Can an airspeed indicator act like an altimeter?", "Yes. With pitot inlet and drain sealed, trapped pressure stays fixed. If the static source is clear, the reading rises as you climb and falls as you descend. Compare Inlet blocked with Inlet + drain.", 1, {fault:"pitotdrain", position:"climb"}]
  ],
  "gl13/alt": [
    ["gl13/vsi", "Why can I see the altimeter move before the climb rate settles?", "The altimeter senses static pressure directly. The conventional vertical speed indicator compares that pressure with a delayed sample. A calibrated leak creates the delay. The needle can show a climb before it shows the correct rate."],
    ["gl10/overview", "Why does the altimeter setting matter under an airspace shelf?", "If the altimeter reads low, you’re higher than you think. At 15 NM here, 2,500 ft leaves just 500 ft below Bravo. Another 500 ft puts you inside. Check the local setting and allow a margin.", 2]
  ],
  "gl13/vsi": [
    ["gl13/block", "My VSI reads zero and the altimeter is frozen. Do they confirm I’m level?", "They share a static source. A blockage can trap the same pressure at both instruments, freezing the altimeter and letting the VSI settle to zero even in a climb.", 1, {fault:"static", position:"climb"}]
  ],
  "gl13/block": [
    ["gl2/pitot", "Why can the airspeed indicator be wrong even with a clear pitot tube?", "It compares pitot pressure with static pressure. Here the static port blocked at 4,500 ft. Below that altitude, trapped static pressure is too low, so airspeed reads high. Climb above it and the error reverses.", 1, {fault:"static", position:"descend"}],
    ["fl11/cp", "Which instruments could give me an independent check on a suspected static blockage?", "Compare attitude and RPM with the performance you’d expect. The attitude gyro and tachometer on this panel are independent of static pressure. Try Climb, Set and Check. Neither instrument alone can verify altitude or airspeed."]
  ],
  "gl13/gyro": [
    ["gl13/turn", "Why can a turn coordinator show a different turn rate at the same bank?", "The tilted gyro senses roll as well as turn rate. Once bank is steady, a coordinated level turn takes longer at higher true airspeed. Keep the bank fixed and switch from 90 to 120 kt."]
  ],
  "gl13/turn": [
    ["fl8/xwind", "Can I have the ball off center and still track straight down the runway?", "Yes. Compare Sideslip with Crab. In a sideslip the bank into the wind counters drift and opposite rudder aligns the nose. The airplane can track straight with the ball off center.", 2],
    ["fl3/spin", "What makes a skid on the turn to final especially risky?", "Excess inside rudder adds yaw while the airplane may still be overshooting. If you stall with that yaw present, a spin can start close to the ground. Go around if you can’t make a safe, coordinated turn."]
  ],
  "gl13/aihi": [
    ["gl2/gyro", "Why would the attitude and heading indicators start drifting together?", "Both mechanical gyros on this panel use vacuum power. A common loss of suction can slow them together. In Vacuum failure, compare the electric turn coordinator with the apparently level attitude indicator."],
    ["gl13/compass", "Could a compass disagree with a healthy heading indicator during a turn?", "Yes. In the Northern Hemisphere a turn from north can make the compass initially indicate the opposite direction. Compare From north with From south. Check alignment in straight, level, unaccelerated flight and account for deviation."]
  ],
  "gl13/compass": [
    ["gl14/wind", "Why do two airplanes flying the same magnetic heading need different compass readings?", "Electrical equipment and nearby metal can affect each compass differently. For a magnetic heading of 090°, the example cards call for 087° in Trainer A and 094° in Trainer B. Use the card for your airplane.", 2]
  ],
  "gl13/oat": [
    ["gl13/alt", "How can the indicated altitude change while I’m parked?", "The setting knob changes the reference pressure. Here the dial is set 0.25 inHg above the local report, adding about 250 ft to the indication. Select Set local. The reading changes without moving the airplane.", 1, {mode:"fixed"}],
    ["wx4/da", "Why recheck the temperature just before takeoff?", "Warmer air at the same pressure is less dense. Raise Temperature with pressure altitude unchanged. Higher density altitude can mean a longer takeoff roll and less climb performance than you planned for earlier."]
  ],
  "gl13/scn": [
    ["gl2/gyro", "Why might the radios and a turn coordinator fail together?", "A total electrical failure can silence the radios and let the electric turn gyro wind down. Compare Power lost with All working to see which gyros keep running on vacuum. Check the power sources in your airplane.", 1, {"fail":"elec"}]
  ],
  "fl11/cp": [
    ["gl13/vsi", "Why can chasing the VSI turn one small error into a series of climbs and descents?", "At 12 seconds the actual climb is nearly over, but the conventional needle still shows about 260 ft/min up. Chasing that old rate can start a descent. Cross-check attitude and altitude and let the correction take effect.", 1, {seconds:12}]
  ],
  "fl11/man": [
    ["fl2/turn", "At the same bank, why does a faster airplane need more space to turn?", "At a given bank in coordinated level flight, sideways acceleration stays the same. A faster airplane changes direction more slowly while covering more distance. Compare both the radius and the time for a 90° turn."]
  ],
  "fl11/ua": [
    ["gl3/load", "Why can a sharp pull out of a dive bring on a stall at high speed?", "Pulling sharply increases the load on the wing. It can reach its critical angle of attack at a much higher speed. Compare 1 g and 2 g here. Pulling hard while banked can tighten a dive.", 1, {bank:60}]
  ],
  "fl11/t180": [
    ["gl17/sd", "Why might rolling level feel like starting a turn the other way?", "Your inner ear can adapt to a sustained turn. Rolling out then produces a fresh sensation of turning the opposite way. Without a reliable horizon, keep scanning the flight instruments and ask ATC for help promptly.", 2, {phase:"stop"}]
  ],
  "fl11/scn": [
    ["gl16/work", "Why can changing a frequency make it harder to keep up on arrival?", "Tuning competes with looking for traffic and flying the arrival. Add a traffic call, then try Stage radios. Loading the expected frequency in standby early saves time. Verify the assigned frequency before switching."]
  ],
  "gl14/charts": [
    ["gl10/chart", "Do a dashed magenta line and a shaded magenta band mean the same thing?", "No. Here the dashed boundary marks Class E at the surface. The shaded band fades toward the side where Class E starts at 700 ft above ground. Compare the floors at 6 and 2 NM.", 1, {key:"E"}],
    ["gl14/latlong", "Why measure a mile using latitude marks instead of longitude marks?", "One minute of latitude is about one nautical mile. Longitude lines converge toward the poles. At 60° north, 18 minutes of longitude span about 9 NM, while 18 minutes of latitude still span about 18 NM."]
  ],
  "gl14/latlong": [
    ["gl8/taf", "Why does this evening’s weather forecast have tomorrow’s date?", "TAFs use UTC. An evening arrival in the U.S. can fall after midnight UTC. Select FM120000. The first two digits give the day, the next four the time. The change starts at 0000Z on the 12th."]
  ],
  "gl14/wind": [
    ["gl8/fbcalc", "If I climb for a stronger tailwind, will I need a new heading too?", "Possibly. A different crosswind calls for a new heading to hold the same track. Compare headings and groundspeeds at each level. Choose Fly north to see how the same west wind can become a crosswind."],
    ["wx2/pat", "Why can my downwind leg drift away from the airport when I’m pointing parallel to the runway?", "A crosswind can carry you away from the field. Try a wind from 330° on this eastbound leg. The nose points slightly north of east to cancel the southward drift."]
  ],
  "gl14/calc": [
    ["gl14/plan", "What can a late checkpoint tell me about the plan?", "Taking longer over 30 NM means lower groundspeed. Here you still have 90 NM to go. If the slower groundspeed holds, each extra minute on the last 30 NM adds three minutes to the remaining estimate.", 2],
    ["gl5/cruise", "Will slowing down always get me farther on the same fuel?", "No. In this 40 kt headwind, you burn less per hour at 2,200 RPM but cover only 8.06 NM per gallon. At 2,400 RPM the higher groundspeed gives 8.29 NM per gallon. Set the wind to calm and compare again.", 2, {"wind":40}]
  ],
  "gl14/plan": [
    ["gl14/calc", "Will the fuel plan hold if the next leg takes longer?", "At 100 kt, extending the leg from 100 to 125 NM adds 15 minutes. That’s a quarter hour at 8 gal/h, or 2 more gallons. Before accepting the longer route, check how much fuel you’d have left at landing.", 1, {"mode":"fuel", "gph":8, "gs":100, "dist":100}],
    ["gl15/prep", "Which of my daytime checkpoints will disappear after sunset?", "The unlit river bend can blend into the terrain. Look for the highway junction near the south edge of town. Check that its pattern of lights, location and the time you reach it all fit your plan.", 1, 1]
  ],
  "gl14/fp": [
    ["gl4/radar", "If ATC sees me on radar, is my VFR flight plan open?", "Radar contact alone can’t tell you. ATC can receive your code and altitude without an active VFR flight plan. Confirm activation with Flight Service or your filing service and close the plan on arrival, even at a towered airport.", 1, {"source":"mode"}]
  ],
  "gl14/vor": [
    ["gl14/wind", "Why might the VOR needle stay centered with the nose pointed off course?", "The needle shows where you are relative to the selected course. In a crosswind you may have to point the nose well into the wind to stay there. Compare Aim along course with Correct for wind."]
  ],
  "gl14/gps": [
    ["gl13/asi", "My GPS and airspeed indicator disagree. Which one tells me how soon I’ll arrive?", "Use reliable GPS groundspeed when tracking directly to the airport. Compare Headwind with the calm 6,000 ft case. Both show 90 kt indicated, but the headwind cuts groundspeed from 95 to 75 kt, so 25 NM takes 20 minutes.", 2, 2],
    ["gl16/auto", "Why is the flight plan on the screen while the airplane flies past the turn?", "A displayed flight plan doesn’t guarantee the autopilot is following it. Here green HDG is still active and white GPS is armed. In the sketch, select Capture and then Track to check the mode change and the turn toward 120°.", 1, {"k":1}]
  ],
  "gl14/lost": [
    ["gl14/plan", "How can my last reliable checkpoint help when two towns look alike?", "From the lake, the bridge is about seven minutes away here. Change the wind and recalculate. Compare your track, elapsed time and another landmark. If unsure of your position, ask ATC for help early.", 1, {leg:1}]
  ],
  "gl14/xc": [
    ["gl8/fbcalc", "Why doesn’t the tailwind going out make up for the headwind on the way home?", "You spend longer in the headwind. At 12,000 ft here, 60 NM east takes about 24 minutes. Reverse course and it takes about 53 minutes west. In calm air the round trip takes about 65½ minutes."]
  ],
  "gl14/scn": [
    ["ad2/sbt", "What could I lose by waiting ten more minutes to divert?", "You could lose the option of reaching Mill with 45 minutes of fuel left. Select Mill, then Wait 10 min to see the fuel at landing drop from 49 to 39 minutes. What if Alder closes too?"]
  ],
  "gl15/vision": [
    ["gl17/hyp", "Why can the runway be harder to spot from altitude even on a clear night?", "At 5,000 ft the oxygen fraction is still about 21%, but a lungful can deliver less oxygen. Compare the gold pairs in the two samples. Night vision can suffer well below the altitude where crew oxygen use becomes mandatory.", 1, {"altitude":5000}],
    ["gl17/eyes", "Is the spot where a light disappears at night the same as my everyday blind spot?", "No. The center of vision lacks the rods that detect faint light. Your everyday blind spot lies off center, where the optic nerve leaves the eye. Change the spacing to move the X off that spot.", 2, {"mode":"model", "spacing":60}]
  ],
  "gl15/illus": [
    ["ap5/papi", "Over dark water, how can I check my approach angle?", "Dark water removes height cues. Once aligned and within coverage, check the PAPI. Four white lights here indicate you’re high. Move the viewing angle to 3° and compare the two white and two red lights on path.", 1, {papi:3.65}]
  ],
  "gl15/poslights": [
    ["gl4/see", "A light gets brighter but stays beside the same windshield screw. Why is that a concern?", "A nearly fixed bearing with decreasing distance can mean a collision course. Brightness alone is unreliable. Keep scanning and look for a growing shape that stays in the same part of the windshield."]
  ],
  "gl15/apt": [
    ["ap5/bcn", "Why can I see an airport beacon but no runway lights?", "The beacon helps locate the airport. Runway lights may be pilot controlled, out of service or on a different schedule. Check the airport listing, lighting frequency and current notices. Confirm the runway before descending.", 1, {"inUse":false}],
    ["ap2/disp", "Why is there pavement before the green threshold lights?", "At this displaced threshold, the pavement with white arrows is usable for takeoff. Select Threshold bar to see where landing distance begins in this direction. Yellow chevrons rule out normal takeoffs, landings and taxiing.", 1, {"mark":"disp"}]
  ],
  "gl15/def": [
    ["gl11/current", "Can I log a night landing that doesn’t count toward carrying passengers at night?", "Yes. Night logging starts at the end of evening civil twilight. For night passenger currency, takeoffs and full-stop landings must fall between one hour after sunset and one hour before sunrise. Compare the two night entries.", 1, {"mode":"pax", "night":true, "entry":"night"}]
  ],
  "gl15/equip": [
    ["gl11/inop", "The flight starts in daylight. Why does a broken position light matter now?", "In the lower 48, position lights are required from sunset to sunrise. Here a 19:45 return falls in twilight after sunset. Even for an earlier daytime flight, repair or properly defer the defect.", 2]
  ],
  "gl15/prep": [
    ["gl15/vision", "Why might a dim light vanish when I look straight at it?", "The center of vision is rich in cones but lacks the rods that detect faint light. Under Dark sky, switch from Direct to Glance 10° left. The image falls on a more sensitive part of the retina. Keep scanning."]
  ],
  "gl15/ground": [
    ["ap3/hs", "Why mark the tricky intersections before I start rolling?", "At night a line of lights can look like your turn. Follow the yellow arrow toward HS 1 and find the first hold line. Expect a red 36R–18L sign there because heading west puts the 36R threshold on your left."]
  ],
  "gl15/climb": [
    ["gl17/sd", "Why can acceleration into a dark sky feel like the nose is pitching up?", "Your inner ear can mistake forward acceleration for tilting backward. Compare Speed-up with Slowdown to see how the sensation reverses. A false nose-high feeling can tempt you to push forward, so check attitude and climb indications first.", 1, {"illusion":"somato"}]
  ],
  "gl15/land": [
    ["gl17/opt", "Why might a narrow runway tempt me to fly a low approach?", "A narrow runway can look like a familiar one seen from greater height. Trying to widen the picture by descending can put you below the glidepath. Choose Compare to see why the same position looks different."],
    ["ap5/rwy", "Why do some centerline lights turn red as I roll out?", "On the standard centerline lighting shown here, alternating red and white starts with 3,000 ft left. All red means the last 1,000 ft. Check the centerline separately from the yellow runway edge lights.", 2]
  ],
  "gl15/emerg": [
    ["gl2/elec", "Why can the engine keep running after the panel goes dark?", "This Skyhawk’s engine-driven magnetos make their own ignition power. Compare Low battery with Normal and find the magnetos in the drawing. Even if the battery can no longer power the panel, the plugs can still fire.", 1, {"case":"reserve"}],
    ["gl9/terrain", "Why is the darkest patch a poor clue to an open field?", "Darkness can hide a ditch, wires or trees. Compare Road with Closer look to see how easy it is to miss wires even in daylight. Identify terrain, obstacles and potential landing areas along your route before dark.", 2]
  ],
  "gl15/scn": [
    ["gl15/land", "Could I be lined up with a taxiway even though I see two rows of lights?", "Yes. Compare Views 2 and 3. Blue edge lights outline a taxiway. Before descending, confirm the green threshold, red far end, heading and airport layout together. A road can look convincing too."]
  ],
  "gl17/hyp": [
    ["gl15/vision", "What might I lose at night before I even notice I’m short of oxygen?", "A faint light may disappear. The rods you rely on in dim light are sensitive to oxygen shortage. Compare Direct with Glance 10° left under Dark sky to see where those rods help most."]
  ],
  "gl17/types": [
    ["gl2/heat", "How can I be short of oxygen at low altitude with plenty of air in the cabin?", "A leak in the exhaust system can let carbon monoxide enter through the heater. It binds to hemoglobin, reducing the blood’s ability to carry oxygen.", 1, {"cabin":"leak"}]
  ],
  "gl17/hv": [
    ["gl17/types", "How can a pilot breathe faster and still have too little oxygen?", "At altitude, lower oxygen pressure means less oxygen passes from lungs to blood. Breathing too fast can also drive down carbon dioxide. Hypoxia and hyperventilation can happen together. Take possible oxygen shortage seriously.", 1, {mode:1}]
  ],
  "gl17/ears": [
    ["gl2/press", "Why can my ears feel a descent inside a pressurized airplane?", "As cabin pressure rises, air has to enter the middle ear through a narrow tube to equalize pressure. Lower the airplane below 8,000 ft here and watch cabin pressure rise as cabin altitude falls."]
  ],
  "gl17/sd": [
    ["gl2/gyro", "If my body says we’re level, what could tell me we’re still turning?", "Here the electric turn coordinator shows a right turn and the attitude indicator shows a right bank. Select Vacuum failure. The turn coordinator still shows a right turn even when the attitude indicator looks level.", 1, {"fail":"none"}]
  ],
  "gl17/opt": [
    ["ap5/vasi", "If the runway slope fools my eyes, how can I check my glidepath?", "A two-bar VASI gives you a separate vertical reference when aligned and within coverage. On path, the far bar is red and the near bar white."]
  ],
  "gl17/eyes": [
    ["gl4/see", "I scanned the whole windshield. Where could traffic still be hiding?", "Your own wing can block the view into a turn. With High wing selected, compare Level and Raise left. Clear the area before turning and keep looking as you turn.", 2]
  ],
  "gl17/mot": [
    ["gl2/heat", "Why does it matter that both passengers got headaches when the heat came on?", "Suspect carbon monoxide from an exhaust leak. Keep flying the airplane, shut off cabin heat, open fresh air vents and follow the emergency checklist. Land as soon as possible and get urgent medical help.", 1, {"cabin":"leak"}]
  ],
  "gl17/stress": [
    ["gl16/work", "Why does a routine arrival start to feel rushed at the end of a long day?", "Fatigue leaves less attention for tasks that pile up at once. Switch on Traffic call, then move the radio setup into cruise. Watch how much attention that frees for the arrival."]
  ],
  "gl17/dehyd": [
    ["ad1/fit", "Why repeat the fitness check after a long wait on a hot ramp?", "Heat and fluid loss can dull attention, just as too little sleep can. A new headache on the ramp or trouble following the briefing is a reason to stop and reassess before starting the engine."]
  ],
  "gl17/alc": [
    ["rg3/alc", "Can I fly as soon as eight hours have passed since my last drink?", "Eight hours is one condition. Under § 91.17, being under the influence or having an alcohol concentration of 0.04 or more also rules out crewmember duties. A hangover can still impair you.", 1, 1]
  ],
  "gl17/dcs": [
    ["gl2/press", "After scuba diving, can I use an airliner’s cabin altitude to choose my wait time?", "Use the airplane’s actual altitude. Here a pressure loss could expose you to 20,000 ft instead of 8,000 ft. For flights above 8,000 ft MSL, the FAA recommends waiting at least 24 hours after any scuba dive."]
  ],
  "gl17/med": [
    ["ad1/fit", "My medical is current. What could still make this a day to stay on the ground?", "A medical certificate doesn’t tell you how you’ll perform on three hours of sleep. Check today’s illness, medication, stress, alcohol, fatigue and emotional state before you decide."]
  ],
  "gl17/scn": [
    ["gl17/stress", "I slept longer last night. Why ask about the whole week?", "Fatigue can build over several short nights. In Sleep debt, the pilot slept an hour longer on Thursday than in Long day, yet keeps repeating checklist items. Compare the earlier nights.", 2, {"week":"short"}]
  ],
  "gl16/why": [
    ["gl15/def", "If I want to be back before dark, which time should I put on my plan?", "Work back from the daylight you need, allowing for delays. Here sunset is 19:30, night logging starts at 20:00 and the night passenger window opens at 20:30. Use published times for your date and airport.", 1, {time:60}]
  ],
  "gl16/risk": [
    ["gl5/runway", "Could a longer runway still leave me less room to stop?", "Yes. Gravity helps slow you uphill and works against you downhill. Compare Uphill and Downhill. Use performance data for the actual conditions, including any slope correction the airplane’s handbook provides.", 1, 2]
  ],
  "gl16/pave": [
    ["ad1/pave", "How could arranging a ride for my passenger change a weather decision?", "A waiting passenger can make a delay feel costly. Choose Arrange a ride. The deadline eases, but the fog, low fuel and pilot fatigue still need separate decisions."]
  ],
  "gl16/three": [
    ["gl8/gfa", "The airport is clear. Could a cloud layer still block the pass on the way?", "Yes. At 19Z airport A is clear, yet the 5,800 ft MSL cloud base puts the 6,000 ft pass in cloud. Choose Ceiling & vis to see why both airports still show VFR.", 1, {"hour":7, "layer":"cld"}]
  ],
  "gl16/p5": [
    ["ad2/sbt", "How could delaying a diversion cost me my backup airport?", "You have only four minutes to spare for Mill. Of your 75 minutes of fuel, you need 26 for the flight and want 45 left at landing. Select Mill, then Wait 10 min and compare Alder."]
  ],
  "gl16/att": [
    ["gl16/risk", "I’ve landed there in stronger wind. Why might today’s risk be higher?", "A different wind angle can mean more crosswind. A wet surface can also leave less stopping margin. Try the longer, dry runway. Does that change the chance of an overrun, the possible harm, or both?"]
  ],
  "gl16/hf": [
    ["gl17/stress", "Why would a pilot still be tired after eight hours in bed?", "Time in bed can overstate sleep. In Sleep debt, the pilot slept only six hours on Thursday, broken into three stretches, after several short nights. Look for the gaps in the final row.", 2, {"week":"short"}]
  ],
  "gl16/decide": [
    ["gl8/metar", "After I divert, how can I tell whether the new plan is working?", "Compare a fresh report with your limits. Here KDSM reports 3 SM visibility and a 1,200 ft ceiling at 1653Z. Check the report’s age, conditions along your route and the fuel left for another option.", 1, {"group":"3SM"}]
  ],
  "gl16/pit": [
    ["gl16/pave", "What could I say to a passenger before departure to make a diversion easier?", "“We have a ten-knot crosswind limit. If the wind gets too strong for this runway, we’ll use the other airport if it’s suitable and drive from there.” Arrange the ride before leaving."]
  ],
  "gl16/sa": [
    ["gl14/gps", "Both GPS screens agree. Why should a bridge in the wrong place bother me?", "Both screens use GPS 1, so both put you 3 NM east of the bridge. Switch the tablet to GPS 2 and compare the two maps. The bridge directly below you gives you an independent position check.", 2]
  ],
  "gl16/work": [
    ["ap3/hs", "How can I prepare for taxi at a busy airport before I land?", "While workload is low, find likely exits and crossings on the airport diagram. Compare the traffic at hot spots HS 1 and HS 2. Check your taxi instructions against the diagram. If unsure, stop clear of the runway and ask for help."]
  ],
  "gl16/auto": [
    ["gl2/ap", "Why does the airplane turn toward different headings in HDG and NAV?", "HDG follows the heading bug and NAV tracks a captured course. With the autopilot already on, select HDG, then NAV. Check the active mode as the airplane turns toward 120°, then 060° in this no-wind example.", 1, {"mode":"single"}]
  ],
  "gl16/scn": [
    ["ad1/pave", "My passenger has to be home tonight. Which parts of the flight can I still change?", "Separate the passenger’s trip from yours. Try Arrange a ride and Rest overnight. You can still delay, reroute or cancel. Check which hazards remain before deciding whether the airplane leaves."]
  ],
  "ad1/fit": [
    ["gl17/alc", "Why check a familiar cold medicine before flying?", "Similar packages can contain different drugs. Compare the active ingredients in Product A and Product B. Both the illness and the medicine can impair you. Check with an aviation medical examiner if you’re unsure.", 2, {"product":"first"}]
  ],
  "ad1/pave": [
    ["wx1/comp", "Can the crosswind get stronger even if the wind speed stays the same?", "Yes. On Runway 27, a 20 kt wind from 300° gives 10 kt across the runway. Change the direction to 330°. The larger angle puts about 17 kt across it."]
  ],
  "ad1/att": [
    ["gl16/why", "When I catch myself thinking “it’ll be fine,” what can I check?", "Check the limit you set before the pressure built. In Delayed, compare the new arrival time with your 17:30 cutoff. Try Stop short and check again. Which plan still works?", 1, 1]
  ],
  "ad1/scn": [
    ["gl16/hf", "Could the pressure to get home make me miss a change to the runway?", "Yes. Repeated visits train you to expect the same runway. Compare Last visit with Today. Match both ends of the runway in the current closure notice to the diagram before you plan the approach.", 2]
  ],
  "ad2/p3": [
    ["gl8/adv", "The advisory is near my route. How do I decide whether it affects my flight?", "Compare your altitude, position and time with the forecast. Here 6,500 ft lies inside the turbulence layer. For a 17Z crossing, check both the 15Z and 18Z areas. Their edges can move between forecasts."]
  ],
  "ad2/dec": [
    ["gl14/plan", "I changed heading to correct for drift. What would tell me the correction worked?", "From Lake, predict where you’ll see Bridge. At 120 kt over the ground, the 14.2 NM leg takes about seven minutes. The bridge’s position tests your track, and the time tests your groundspeed estimate.", 1, {leg:1}]
  ],
  "ad2/sbt": [
    ["rg3/fuel", "If I’ve planned extra fuel, how much delay can it cover?", "Subtract trip fuel and your planned reserve from usable fuel, then convert what’s left to minutes at the expected burn rate. Compare Day with Wind. Can you plan for ten extra minutes and still meet the 30-minute reserve requirement for this day VFR departure?"]
  ],
  "mn1/reg": [
    ["gl11/inop", "The broken item isn’t in my equipment mnemonic. What else could require it?", "For this trainer without an approved minimum equipment list, check certification requirements, equipment lists, operating rules and airworthiness directives. Even if none requires the item, § 91.213(d) has further steps before flight."]
  ],
  "mn1/adm": [
    ["ad1/pave", "What could PAVE catch after I’ve passed my IMSAFE check?", "You might be fit while the airplane is short on fuel, fog covers the route and a passenger is waiting. PAVE brings the aircraft, environment and outside pressure into the decision too.", 1, {"rest":true}]
  ],
  "mn1/chk": [
    ["gl1/runup", "Why go back to the written checklist if I can say every item from memory?", "After an interruption it’s easy to remember saying “parking brake set” without setting it. Check the actual brake position. Use the written checklist to verify each action and indication before moving on."]
  ],
  "mn1/nav": [
    ["gl14/wind", "Where does wind correction belong when I convert a chart course into a compass heading?", "Apply wind correction to true course to get true heading. Apply variation for magnetic heading, then use your airplane’s compass card for deviation. For a magnetic heading of 090°, Trainer A calls for 087°.", 2]
  ],
  "gl18/what": [
    ["gl8/taf", "Could arriving fifteen minutes late put me in a different forecast?", "Yes. At 1745Z temporary rain and an 800 ft ceiling are possible. At 1800Z the new forecast calls for scattered clouds at 4,000 ft. Weather can change early or late. Check current observations.", 2, {t:1065}],
    ["gl14/calc", "How much fuel does a six-minute delay use at nine gallons an hour?", "Six minutes is a tenth of an hour. At 9 gal/h that’s 0.9 gallon. Compare 100 NM with 110 NM at 100 kt to see the extra six minutes in the fuel plan.", 1, {mode:"fuel", gph:9, gs:100, dist:100}]
  ],
  "gl18/how": [
    ["gl15/apt", "The beacon works. Why might I still need to activate the runway lights?", "The beacon helps you find the airport. Here seven clicks on the published frequency within five seconds bring working runway lights up to high. MIRL U/S means the runway edge lights are out of service.", 1, {inUse:false}]
  ],
  "gl19/what": [
    ["wx4/eff", "How could a headwind help me clear a ridge while costing me fuel to get there?", "At the same climb rate, lower groundspeed gives you more minutes to climb per mile. Those extra minutes cost fuel. A downdraft near the ridge can erase the climb advantage.", 2, {"gs":75}],
    ["gl12/how", "What could make a longer diversion along a valley a better choice?", "The valley may leave more room between terrain and cloud. Compare Low ground with High ground at the same altitude. A valley can narrow or rise into cloud too, so check visibility, escape routes and fuel along the entire diversion."]
  ],
  "gl19/how": [
    ["wx1/comp", "How can the same 16-knot gust give me 14 knots across one runway and only 8 across another?", "The angle changes. Keep the wind at 16 kt from 330° and move the Runway slider from 270° to 300°. As the angle drops from 60° to 30°, the crosswind falls from 13.9 kt to 8 kt.", 1, {"from":330, "kt":16}],
    ["gl5/perf", "Once I find a runway inside my crosswind limit, what could still make it too short?", "A tailwind increases touchdown groundspeed. Here a 5 kt tailwind raises the landing distance over a 50 ft obstacle from 1,460 to 1,825 ft. Set calm wind and compare the margin on the same runway.", 1, {"mode":"ld", "wind":-5, "rwy":1750}]
  ]
};
