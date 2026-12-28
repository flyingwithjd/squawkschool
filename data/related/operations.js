// Each question opens a different lesson’s illustration. Pane numbers start at 1.
export default {
  "gl4/legs": [
    ["wx2/pat", "Why does the turn from base to final sometimes sneak up on me?", "A tailwind on base carries you toward the centerline faster. Compare Calm and Tailwind at the same turn point. If you overshoot final in flight, go around.", 2]
  ],
  "gl4/dir": [
    ["ap6/seg", "Can the windsock tell me which way to turn in the pattern?", "It shows the wind. The L-shaped traffic pattern indicators show the turns for each runway end. In this example, Runway 27 uses right traffic and Runway 9 uses left traffic. Check each end separately."]
  ],
  "gl4/entry": [
    ["gl4/see", "What does traffic on a collision course look like?", "Look for traffic that grows while staying in almost the same spot on the windshield. Drag the time slider and compare each airplane with its starting mark."]
  ],
  "gl4/see": [
    ["gl15/poslights", "How can I tell which way another airplane is facing after dark?", "Red marks the left wing, green the right and white the tail. Red alone suggests you’re seeing the airplane’s left side. Try Lights only and turn the traffic. Keep checking bearing and distance too."]
  ],
  "gl4/row": [
    ["gl4/see", "If I have the right of way, why keep watching the other airplane?", "The other pilot may never see you. You still have a duty to see and avoid. Watch for traffic growing on a steady bearing and act in time to avoid a collision."]
  ],
  "gl4/tower": [
    ["ap7/twr", "Why does Ground name two runways in one taxi instruction?", "One can be your departure runway and another a restriction en route. Listen for “hold short,” then trace Bravo. A runway assignment alone gives no permission to cross another runway.", 2]
  ],
  "gl4/radar": [
    ["gl14/wind", "Why might I see empty sky where the controller just pointed out traffic?", "ATC’s clock follows your ground track. With this wind your heading is 076°, so “12 o’clock” along the gold 090° track is about 14° right of the nose. Scan both sides of the reported position and check blind spots."]
  ],
  "gl4/incursion": [
    ["ap3/hold", "Which pair of yellow lines should I see first when leaving a runway?", "On a normal exit you see the dashed lines first. Continue until even the tail is beyond all four lines. Approaching from the taxiway, stop before the solid pair unless authorized to enter.", 1, {exit:"mains"}]
  ],
  "gl4/kinds": [
    ["gl4/tower", "If the runway is open, why might I still have less pavement than the chart shows?", "A closure takes the far 1,000 ft here. Starting at B leaves another 900 ft behind you. That leaves 3,100 ft of the published 5,000. Check current notices and declared distances.", 1, {"start":1}]
  ],
  "gl4/scn": [
    ["rc1/call", "How much does “left downwind” tell another pilot?", "For Runway 27 here, final goes west. Left traffic puts downwind south of the runway, flying east. Compare Entering downwind with Turning base to see how a short call narrows the search."]
  ],
  "ap1/num": [
    ["wx1/comp", "Why does a wind from 270° help on Runway 27 but hurt on 09?", "The direction tells you where the wind comes from. Facing 270°, you meet it head-on. Choose Compare Runway 09 and it’s behind you. Use the runway’s actual bearing and the same north reference for both.", 1, {from:270}]
  ],
  "ap1/par": [
    ["ap3/hs", "Why can’t I use heading alone to identify a parallel runway?", "Both runways in this arrival alert agree with your heading. Check the number, letter and side as you approach 36R. If you can’t confirm the assigned runway, go around and clarify.", 1, {spot:"arrival"}]
  ],
  "ap1/prep": [
    ["ap4/learn", "At a fork, which sign confirms where I am before I choose the next turn?", "Find the yellow letter on black. Here you’re on B. The signs with black letters and arrows on yellow show where you could turn next. Check those branches against your taxi instructions.", 1, {group:"dir",sign:"dir"}]
  ],
  "ap2/types": [
    ["ap5/papi", "How can I judge my approach angle when the runway has few painted markings?", "Once aligned with the runway and within coverage, use the PAPI if installed. In the four-light example, two red and two white indicate the glidepath. More red means lower. The lights give vertical guidance only."]
  ],
  "ap2/elem": [
    ["fl8/stab", "Why do the wheels touch beyond the white blocks I aimed at?", "The aiming point marks where the descent path would meet the ground. The roundout flattens that path and carries you farther.", 1, {"startStep":2}]
  ],
  "ap2/disp": [
    ["ap5/rwy", "Why might I see green lights well beyond the beginning of the pavement?", "Green lights facing you mark the landing threshold. Here they’re at the start of the runway. With a displaced threshold, look for them farther down the pavement at the white bar beyond the arrows.", 2]
  ],
  "ap3/hold": [
    ["ap4/learn", "Why can a red runway sign show two numbers beside one hold line?", "It’s one runway usable in two directions. On the 15–33 sign here, the threshold for 15 is to your left and 33 to your right. Both numbers share one stopping point on this taxiway.", 1, {group:"mand",sign:"hold"}]
  ],
  "ap3/twy": [
    ["ap4/learn", "Why can’t I just keep following the yellow centerline to my runway?", "A centerline can fork or continue across a runway. Match the signs and arrows to your assigned route. At an operating tower, wait for an explicit crossing clearance even if the yellow line continues straight ahead.", 1, {group:"dir",sign:"dir"}]
  ],
  "ap3/hs": [
    ["ap1/par", "Why does the same strip change from left to right when I approach from the other end?", "Left and right are read from the arriving pilot’s viewpoint. Choose Other end. The strip that was on your left facing north, 36L, is on your right facing south, 18R."]
  ],
  "ap3/lahso": [
    ["fl8/stab", "Does the available landing distance start where the wheels touch?", "For land and hold short operations, distance runs from the landing threshold to the hold-short point. Notice how much runway passes before touchdown. Student pilots should decline these clearances and request full length.", 1, {"startStep":2}]
  ],
  "ap4/learn": [
    ["ap3/hold", "Why can a runway boundary sign pass my window before I’m clear?", "The entire airplane has to be beyond the applicable runway holding position marking. The tail may still be inside the protected area after the pilot passes the line.", 1, {exit:"mains"}]
  ],
  "ap4/drill": [
    ["ap3/hs", "Why might an airport diagram flag a turn that looks easy from above?", "Look at HS 1. The route to the far parallel runway crosses another runway first. Find that first hold line before taxiing and decide where to stop if you don’t receive a crossing clearance."]
  ],
  "ap5/papi": [
    ["fl8/xwind", "Can I see two red and two white lights while drifting off the centerline?", "Yes. A PAPI shows your vertical angle. Use the runway edges and centerline to judge drift. In Sideslip, change the wind and see how the bank changes while the nose stays aligned.", 2]
  ],
  "ap5/vasi": [
    ["ap5/papi", "How can a single row of lights give me the same glidepath cue as two bars?", "Each PAPI light changes color at a different viewing angle. Lower the angle in the four-light view. The row changes one lamp at a time, with more red as you go lower."]
  ],
  "ap5/rwy": [
    ["ap3/hold", "If the red runway entrance lights go out, can I cross?", "You still need explicit ATC clearance at a towered airport. Hold before the solid lines until you have it. If the entrance lights show red despite a clearance, stay stopped and resolve the conflict with ATC.", 1, {"marking":"hold"}]
  ],
  "ap5/bcn": [
    ["gl15/illus", "How can brighter runway lights throw off my approach?", "Against a dark background, unusually bright runway lights can make you feel closer than you are. Before changing your descent, check your glidepath against a PAPI or VASI when aligned and within coverage.", 1, {condition:"bright"}]
  ],
  "ap6/seg": [
    ["gl4/dir", "How do those little right-angle markers help me picture where to look for traffic?", "The short arm shows base and the long arm lines up with final. Trace Runway 27’s right pattern backward by selecting Base, then Downwind. Look north of the runway for downwind traffic.", 1, {"leg":"final"}]
  ],
  "ap6/gun": [
    ["ap3/hold", "Does a flashing green light on the ground let me cross the next runway?", "No. A flashing green light directed at you on the ground clears you to taxi. Hold short of the runway until ATC specifically authorizes the crossing.", 1, {"marking":"hold"}]
  ],
  "ap6/scn": [
    ["ap5/rwy", "Are green lights across the runway a landing clearance?", "Green lights in a row facing you mark the threshold. A steady green light gun signal from the tower to an airplane in flight means cleared to land. Check the source.", 2]
  ],
  "ap7/ctaf": [
    ["gl4/see", "How can two pilots make good position calls and still miss each other?", "A call narrows the search, but converging traffic may barely move across the windshield. Look for a small shape that grows in one spot."]
  ],
  "ap7/rwy": [
    ["wx1/comp", "How much of a quartering wind counts as a headwind?", "On Runway 27 here, 20 kt from 300° blows 30° off the nose. You get about 17 kt of headwind and 10 kt of crosswind. They act at right angles, so adding them won’t give wind speed."]
  ],
  "ap7/entry": [
    ["ap7/ctaf", "Why listen for “left” or “right” in a downwind call?", "Face the landing direction in your mind. A left downwind is on your left and a right downwind is on your right. Locate the caller, then check the published pattern and airport indicators before joining."]
  ],
  "ap7/twr": [
    ["ap3/hs", "Why can a controller ask me to hold short when I’m already off the landing runway?", "Leaving one runway can put you close to another. Trace the route from 36L to the ramp, opposite the yellow arrow. At HS 1, hold short of 18L/36R unless ATC clears you to cross."]
  ],
  "rc1/tech": [
    ["ap7/twr", "Why repeat the whole runway designation when the controller just said it?", "One wrong digit or letter can send you to the wrong runway. Read back the runway assignment, runway entry or crossing clearances and hold-short instructions with your call sign so ATC can catch a mismatch.", 2]
  ],
  "rc1/phon": [
    ["ap1/par", "Why say “left” instead of “Lima” after a runway number?", "On the radio, pilots say the side in full. For 36L say “Runway Three Six Left.” Choose Other end. The same pavement is now “Runway One Eight Right.”"]
  ],
  "rc1/call": [
    ["gl4/dir", "Where should I look when I hear “right downwind” over the radio?", "Picture yourself landing on Runway 27, facing west. Your right is north. Look north of the runway for an airplane flying east. Switch to Runway 9 and try again."]
  ],
  "rc1/lost": [
    ["rc1/tech", "Why might Tower be silent even when I can see its frequency on my radio?", "Entering Tower’s frequency in Standby leaves Approach active. Read or listen to the call, enter the new frequency and select Swap. Verify the active frequency and, in the airplane, which radio is selected.", 2]
  ],
  "rc1/scn": [
    ["gl4/radar", "Can a controller still see my airplane if my voice radio stops working?", "Possibly. Primary radar can detect a reflection, and a working transponder can still reply despite a voice radio failure. Compare Open path with High ridge. Coverage also depends on where you are."]
  ],
  "wx1/comp": [
    ["fl8/xwind", "What does the crosswind component change in the last few feet before touchdown?", "As the airplane slows, the controls lose effectiveness. In a wing-low landing you may need more aileron into wind and more opposite rudder. Go around if you can’t stay aligned and stop drifting.", 2]
  ],
  "wx1/lim": [
    ["wx3/mech", "Why might the same reported crosswind feel worse beside a row of hangars?", "Buildings can break the flow into eddies. A windsock in open air can miss the rapid changes just downwind of the roofs.", 2]
  ],
  "wx1/perf": [
    ["wx4/eff", "How can a headwind help clear a ridge without improving climb rate?", "At 550 ft/min, reducing groundspeed from 90 to 75 kt lets you climb 440 ft per NM instead of 367. The sketch leaves no allowance for downdrafts or a safety margin.", 2]
  ],
  "wx2/wca": [
    ["gl14/wind", "Why is the heading I steer different from the line I drew on the chart?", "The line is your intended track. In this example the wind pushes you south of an eastbound course. Switch from Aim along course to Correct for wind. Pointing about 14° left cancels the drift.", 1, {"crab":false}]
  ],
  "wx2/crab": [
    ["fl8/xwind", "Why can I point the nose down the runway and still drift sideways?", "The wind can still carry you sideways. In a wing-low landing, bank into the wind to stop drift and use opposite rudder to align the nose. Change the wind direction and watch which wing goes low.", 2]
  ],
  "wx2/pat": [
    ["fl2/turn", "Could I overshoot final even on a calm day?", "Yes. In a coordinated level turn at fixed bank, radius grows with true airspeed squared. Going from 90 to 120 kt increases radius about 78%. Go around if you can’t join final safely."]
  ],
  "wx3/shear": [
    ["gl7/ts", "Why can the wind reverse so quickly under a thunderstorm?", "A downdraft hits the ground and spreads outward. Crossing the outflow could take you from a headwind into sinking air and then a tailwind. Avoid takeoff or landing in the path of an approaching storm.", 1, {mode:"ma"}]
  ],
  "wx3/mech": [
    ["wx1/comp", "If the wind speed doubles in a gust, does the crosswind component always double too?", "It doubles if the direction holds. At 30° off the nose, increasing wind from 10 to 20 kt doubles the crosswind from 5 to 10 kt. A shift toward the runway heading reduces that component.", 1, {from:300,kt:10}]
  ],
  "wx3/wake": [
    ["gl3/vortex", "Why can a light crosswind matter after a jet lands?", "A light crosswind can hold the upwind vortex near the touchdown zone and carry the other one toward a parallel runway. Set the crosswind to 3 kt from the right and see which vortex lingers now.", 1, {"mode":"xw"}]
  ],
  "wx3/scn": [
    ["wx3/mech", "Can the air be rough on just one side of the runway on a clear day?", "Wind crossing a treeline or hangar can tumble into the approach path. Move the wind to the other side and the disturbed air moves too.", 2]
  ],
  "fl4/dec": [
    ["fl8/stab", "Why can the aiming point look steady even when I’m carrying too much speed?", "A steady aiming point shows where your path meets the runway. Excess speed can still mean a long float in the flare. Cross-check airspeed and go around if the approach is unstable.", 1, {"startStep":1}]
  ],
  "fl4/exec": [
    ["gl3/lift", "Why can I hear the stall warning just as I add power to go around?", "The nose can rise before the flight path follows. A chord 6° up and a path 4° down give 10° angle of attack here. Raising the nose farther increases it even as power comes in.", 2, {chord:6,path:-4}]
  ],
  "fl4/after": [
    ["wx3/wake", "Does a large airplane still leave a wake if it never touched the runway?", "Yes. Its wings still produce lift and leave trailing vortices. After a larger aircraft’s low approach, missed approach or touch-and-go, the AIM recommends at least two minutes before takeoff or landing. Wait longer if needed.", 1, {mode:"miss"}]
  ],
  "fl4/scn": [
    ["fl4/exec", "Why does going around feel different from a normal takeoff at the same power?", "You may be trimmed for a slow approach with flaps extended. Power can raise the nose before the flight path follows. Compare Pitch tendency with Pilot input to see why controlling pitch matters immediately.", 1, {mode:"trim"}]
  ],
  "fl5/what": [
    ["gl13/turn", "Why does the ball move off center in a deliberate slip?", "At the same bank a slipping airplane turns more slowly than a coordinated one. Choose Slip and watch the turn rate drop as the ball moves toward the low wing. In a sideslip you can even track straight down the runway."]
  ],
  "fl5/fwd": [
    ["gl2/pitot", "How can the airspeed needle move as soon as I slip?", "The indicator compares pitot and static pressures. Air meeting the ports at an angle can change the reading before your actual speed changes much. Trace the blue and green lines here. The controls demonstrate blockages separately."]
  ],
  "fl5/risk": [
    ["gl2/fuellim", "Why does a slip limit depend on how much fuel is left?", "A slip can uncover a fuel outlet. With one tank dry, this 172S NAV III limits slips or skids to 30 seconds. In the model, leave Both selected, set Left tank to zero and choose Slip or skid.", 2]
  ],
  "fl6/point": [
    ["gl3/load", "Why can tightening a level turn around a point leave me closer to a stall?", "Holding altitude in a steeper bank takes more lift and raises stall speed. Compare 30° with 45° here. If the circle would take more than 45° of bank, exit the maneuver and set up farther from the point.", 1, {"bank":30}]
  ],
  "fl6/rect": [
    ["wx2/wca", "Why can the nose point outside the rectangle while I fly a straight side?", "Picture the field on your left as you fly north along the dashed blue line. Wind from the right pushes you toward the field, so you point slightly right to stay on track. Reduce Wind speed to zero and watch the nose line up."]
  ],
  "fl6/emer": [
    ["gl9/terrain", "Why might the best-looking field inside the glide circle still be hard to reach?", "A still-air glide circle assumes a direct path. Add a 10 kt headwind here and the field 6 NM away falls outside your range. You also need height to turn, clear obstacles and line up.", 1, {"alt":3900}]
  ],
  "wx4/da": [
    ["gl5/da", "Why can two airports at the same elevation have different pressure altitudes?", "Different pressures can occur at the same elevation. At 5,000 ft here, a setting of 30.10 inHg gives about 4,820 ft pressure altitude. Lower the setting to 29.92 and pressure altitude rises to 5,000 ft."]
  ],
  "wx4/eff": [
    ["wx4/da", "Why does the runway pass faster on a hot day at the same indicated liftoff speed?", "In thinner air, the same indicated speed takes more true airspeed. Both airplanes here show 65 KIAS, but the hotter, higher one covers the ground at about 73 kt with no wind. Try Fly 10 s.", 2]
  ],
  "gl5/terms": [
    ["gl5/shift", "What changes when I move a bag without adding weight?", "The airplane still weighs 2,000 lb. A 50 lb bag is 1/40 of that, so the CG moves 1/40 as far as the bag, in the same direction. Compare Move forward with Move aft."],
    ["gl5/wbgraph", "Why do 100 pounds of baggage add more moment than 100 pounds in the front seats?", "The bag has a longer arm, 95 inches versus 37. Switch from Front to Bag at 100 lb each. The moment rises from 3,700 to 9,500 lb-in, shown as 3.7 and 9.5 on the graph.", 1, {"station":"front", "load":{"front":100, "bagA":100}}],
    ["gl5/calc", "How do I find where the loaded airplane balances?", "Divide total moment by total weight. In the worksheet, the takeoff index of 112.826 stands for 112,826 lb-in. Divide by 2,550 lb to get a center of gravity 44.25 inches aft of the datum.", 1, {"sheet":true}]
  ],
  "gl5/calc": [
    ["gl5/shift", "Why do I divide total moment by total weight instead of averaging the seat positions?", "An average of the seat positions treats both occupants as equally heavy. Compare Equal with A heavier, swapping seats each time. Only the unequal pair moves the CG.", 2],
    ["gl5/effects", "Why does the landing dot move sideways when all I did was burn fuel?", "With the tank behind the initial CG, burning fuel leaves the airplane lighter and balanced farther forward. Switch the fuel station from 60 to 30 inches to reverse the shift."]
  ],
  "gl5/wbgraph": [
    ["gl5/terms", "How can 900 lb-in of extra moment move the CG less than an inch?", "Move the 15 lb bag from 40 to 100 inches. The moment change is 15 × 60, or 900 lb-in. Divide by the whole airplane’s weight, 2,000 lb. The CG moves just 0.45 inch aft.", 1, {arm:40}],
    ["gl5/calc", "Why can’t I put gallons straight onto a loading graph marked in pounds?", "Gallons measure volume. Here each gallon of avgas weighs 6 lb, so 35 gallons add 210 lb at the ramp. In the worksheet, compare that fuel row with the separate allowance for starting and taxiing.", 1, {"station":"fuel", "sheet":true}]
  ],
  "gl5/shift": [
    ["gl5/terms", "Why does sliding a bag a few inches move the airplane’s CG by so little?", "The 15 lb bag is only 15/2,000 of the airplane’s weight. Moving it from 40 to 50 inches shifts the CG that same fraction of 10 inches, just 0.075 inch. Set Arm to 60 inches to double the move.", 1, {"arm":50}],
    ["gl5/calc", "Can I fix an overweight loading by moving a bag?", "No. Set Bag A to 56 lb and Bag B to 20 lb to move 20 lb aft. The CG moves back but takeoff weight stays at 2,570 lb, so you still need to remove weight.", 1, {"problem":"heavy"}],
    ["gl3/stab", "How does an aft loading change the feel of the airplane?", "Aft loading can make pitch controls feel lighter. Try Gust with the CG forward, then farther aft within limits. Watch how readily the nose settles after the same disturbance.", 1, {"cg":0.15}]
  ],
  "gl5/effects": [
    ["gl3/stab", "Why can an airplane feel more sensitive in pitch with a passenger in back?", "With the CG farther aft, the airplane has less tendency to return to its original angle of attack after a disturbance. A small pitch input can feel more pronounced.", 1, {"cg":0.85}],
    ["gl5/calc", "Can I exceed the weight limit while the CG barely changes?", "Compare Sample with Extra bag. An extra 20 lb moves the CG less than half an inch, yet takeoff weight rises from 2,550 to 2,570 lb. Check both coordinates against the envelope."]
  ],
  "gl5/da": [
    ["wx4/da", "How much farther can I travel in ten seconds at the same indicated speed?", "Choose Fly 10 s. In thinner air, 65 KIAS gives about 73 kt true here. In calm air that adds roughly 140 ft in ten seconds. Both airplanes start at speed, so acceleration distance is excluded.", 2],
    ["wx4/eff", "Why can thin air hurt twice on a departure over trees?", "A longer takeoff roll leaves less room before the trees. Reduced climb performance can then leave you lower when you reach them. Raise Temperature and compare ground roll with total distance over a 50 ft obstacle."]
  ],
  "gl5/speeds": [
    ["wx4/eff", "How can the same climb rate get me over a ridge one day and leave me short the next?", "A stronger tailwind carries you to the ridge sooner. Compare 75 and 90 kt groundspeed while keeping the climb rate at 550 ft/min. At 90 kt you gain about 73 fewer feet per nautical mile.", 2]
  ],
  "gl5/cruise": [
    ["gl14/calc", "Why is my fuel running low if the engine is burning exactly what I planned per hour?", "At 100 kt groundspeed, 120 NM takes 72 minutes and 10.2 gallons. At 80 kt it takes 90 minutes and 12.75 gallons at the same 8.5 gal/h. Recheck your reserve.", 1, {mode:"fuel"}],
    ["gl3/drag", "Why can slowing down to save fuel eventually take more power?", "In slow level flight the wing needs a higher angle of attack to support the airplane. Induced drag can rise enough that even the power needed to stay level increases.", 2, {"u":60}]
  ],
  "gl5/stallchart": [
    ["fl9/forces", "Why can the stall speed change if the wing still stalls at the same angle?", "In a 60° coordinated level turn, this 2,000 lb airplane needs 4,000 lb of lift. At twice the load, the wing reaches its critical angle at about 1.41 times the wings-level calibrated stall speed.", 1, {bank:60}]
  ],
  "gl5/perf": [
    ["gl4/tower", "How much runway do I lose by taking off at an intersection?", "At intersection B, 900 ft of the 5,000 ft runway is already behind you. Verify the 4,100 ft available here and check for closures or other reductions before accepting an intersection departure.", 1, {"start":1, "cut":0}]
  ],
  "gl5/runway": [
    ["fl8/soft", "Why lift off from soft grass before I’m ready to climb?", "Once the tires leave the grass, they stop plowing through it. Ground effect keeps induced drag low as you accelerate. Build the required climb speed before climbing out of ground effect.", 1, {"startStep":2}]
  ],
  "gl5/tochart": [
    ["wx1/comp", "Why can entering the full wind speed make the takeoff distance look too short?", "The part blowing across the runway gives no headwind credit. Set Off nose to 60° and choose Read to see how 20 kt of wind gives just 10 kt of headwind. Use your airplane’s chart for the correction.", 2],
    ["gl5/perf", "Does the distance over a 50 ft obstacle start at liftoff?", "The total starts when the takeoff roll begins. It includes the ground roll and the horizontal distance flown to reach 50 ft. Here the roll fits, but the total exceeds the runway length.", 1, {"rwy":2000}]
  ],
  "gl5/scn": [
    ["gl5/calc", "Why might two trips with the same passengers need different seating plans?", "Fuel can shift the CG enough to change where people can sit. Compare takeoff and landing in the Fuel burn example. Here the tanks sit aft of the CG, so burning 24 gallons moves the CG forward.", 1, {"problem":"trip"}]
  ],
  "gl6/what": [
    ["gl5/shift", "Is there a quick way to picture the CG shift if two passengers swap seats?", "Follow the heavier passenger. In A heavier, 180 lb moves aft as 140 lb moves forward. That’s equivalent to moving 40 lb aft. Try Swap seats with equal weights and compare.", 2, {"pair":"a"}],
    ["gl5/calc", "If I take out fuel to make room for bags, can I still end up too far aft?", "Yes. Lower Ramp fuel from 35 to 30 gal and set Bag B to 30 lb. The bag sits behind the tanks, so the same 2,500 lb now balances beyond the 47.3-inch aft limit. Recheck balance through landing and allow for trip fuel, reserve and margin.", 1, {"station":"fuel", "values":{"front":166, "rear":400, "bagA":90}}]
  ],
  "gl6/how": [
    ["wx4/eff", "What does a tailwind do to the climb after liftoff?", "A steady tailwind gets you to the obstacle sooner, leaving less time to gain height at the same climb rate. It can also lengthen the takeoff roll. This drawing starts after liftoff.", 2]
  ],
  "fl7/what": [
    ["fl6/rect", "Why do I drift away from the road if my nose stays parallel to it?", "A crosswind still pushes you sideways. Move Position to 35%, then 85%, and compare heading with track. To hold each short leg in this west wind, the nose points slightly west of north and then west of south."]
  ],
  "fl7/talk": [
    ["wx2/pat", "What could make the turn to final feel rushed on just one circuit?", "A tailwind on base can carry you past final at the same airspeed and bank. Select Tailwind and move the turn point earlier. Watch where the gold track ends.", 2, {wind:0}]
  ],
};
