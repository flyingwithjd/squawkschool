// Each question opens a different lesson’s illustration. Pane numbers start at 1.
export default {
  "gl4/legs": [
    ["wx2/pat", "Why does the turn from base to final sometimes sneak up on me?", "A tailwind on base carries you toward the extended centerline faster. Even at your usual airspeed, the turn needs room sooner."]
  ],
  "gl4/dir": [
    ["ap6/seg", "Can the windsock tell me which way to turn after takeoff?", "The sock shows the wind. The traffic pattern indicators around a segmented circle show the turn direction for each runway end."]
  ],
  "gl4/entry": [
    ["gl4/see", "Why is it hard to see an airplane I’m about to merge with?", "Traffic on a collision course can grow in the windshield without moving sideways. That missing motion makes it easy to overlook."]
  ],
  "gl4/see": [
    ["gl15/poslights", "How can I tell which way another airplane is facing after dark?", "Its left wing shows red, its right wing green and its tail white. The combination you see gives you a clue to its orientation."]
  ],
  "gl4/row": [
    ["gl4/see", "If I have the right of way, why keep watching the other airplane?", "The other pilot may never see you. A target that stays on the same bearing and grows larger is a warning that your paths can still meet."]
  ],
  "gl4/tower": [
    ["ap7/twr", "Why does Ground name two runways in one taxi instruction?", "Listen for the different roles. Runway 27 is your destination. Runway 18 is where you must stop first. Trace Bravo to that first limit before choosing a response.", 2]
  ],
  "gl4/radar": [
    ["gl4/see", "Why might I see empty sky where the controller just pointed out traffic?", "The reported bearing is a starting point. A wing or windshield post can hide the traffic until you change your viewing angle.", 2]
  ],
  "gl4/incursion": [
    ["ap3/hold", "Why do the same four yellow lines look different when I taxi back off the runway?", "You’re approaching from the other side. The solid pair faces traffic entering the runway and the dashed pair faces traffic leaving it.", 1, {exit:"mains"}]
  ],
  "gl4/kinds": [
    ["gl4/tower", "If the runway is open, why might I still have less pavement than the chart shows?", "An intersection departure leaves part of the runway behind you. A partial closure can shorten the usable stretch ahead as well."]
  ],
  "gl4/scn": [
    ["rc1/call", "How does adding a pattern leg to a radio call help another pilot find me?", "The runway sets the direction of final. The leg and turn direction narrow the search to a particular side of the runway and direction of travel."]
  ],
  "ap1/num": [
    ["wx1/comp", "Why does a wind from 270° help on Runway 27 but hurt on 09?", "Choose Compare Runway 9. The wind stays at 270°, but you face the opposite way, so the headwind becomes a tailwind.", 1, {from:270}]
  ],
  "ap1/par": [
    ["ap3/hs", "Why can’t I use heading alone to identify a parallel runway?", "Look at HS 3. Both strips agree with your heading. Find 36R using the number, letter and the runway’s position as you approach.", 1, {spot:"cylinder"}]
  ],
  "ap1/prep": [
    ["ap4/learn", "At a fork, which sign confirms where I am before I choose the next turn?", "A yellow letter on black names your current taxiway. The black letters and arrows on yellow point along the branches ahead.", 1, {group:"dir",sign:"dir"}]
  ],
  "ap2/types": [
    ["ap5/papi", "How can I judge my approach angle when the runway has few painted markings?", "Where a PAPI is installed, its red and white lights show how your eye height compares with the approach path."]
  ],
  "ap2/elem": [
    ["fl8/stab", "Why do the wheels touch beyond the white blocks I aimed at?", "The aiming point marks where the descent path would meet the ground. The roundout flattens that path and carries you farther."]
  ],
  "ap2/disp": [
    ["ap5/rwy", "Why might I see green lights well beyond the beginning of the pavement?", "Green lights facing an arriving pilot mark the runway threshold. A displaced threshold puts that boundary farther down the pavement.", 2]
  ],
  "ap3/hold": [
    ["ap4/learn", "Why can a red runway sign show two numbers beside one hold line?", "You’re approaching one strip with two possible landing directions. The numbers identify the runway ends on either side of the intersection.", 1, {group:"mand",sign:"hold"}]
  ],
  "ap3/twy": [
    ["ap4/learn", "Why can’t I just keep following the yellow centerline to my runway?", "The line can split or lead across another runway. Direction signs help you trace the assigned route, and a crossing still needs its own clearance at an operating tower.", 1, {group:"dir",sign:"dir"}]
  ],
  "ap3/hs": [
    ["ap1/par", "Why does the same strip change from left to right when I approach from the other end?", "Runway letters describe the layout from the arriving pilot’s viewpoint. Turning around reverses which parallel strip appears on the left."]
  ],
  "ap3/lahso": [
    ["fl8/stab", "Why does floating a little matter so much when I have to stop before an intersection?", "Each foot in the air takes a foot away from the ground roll available before the hold-short point. The runway beyond that point isn’t part of your stopping distance."]
  ],
  "ap4/learn": [
    ["ap3/hold", "Why can a runway boundary sign pass my window before I’m clear?", "The entire airplane has to be beyond the applicable runway holding position marking. The tail may still be inside the protected area after the pilot passes the line.", 1, {exit:"mains"}]
  ],
  "ap4/drill": [
    ["ap3/hs", "Why might an airport diagram flag a turn that looks easy from above?", "From the cockpit, a straight taxiway can lead directly onto a runway. The hot spot highlights the place where a familiar-looking route deserves a closer look."]
  ],
  "ap5/papi": [
    ["fl8/xwind", "Can I see two red and two white lights while drifting off the centerline?", "Yes. The PAPI shows your vertical angle, so the runway edges and centerline still matter for spotting sideways drift.", 2]
  ],
  "ap5/vasi": [
    ["ap5/papi", "How can a single row of lights give me the same kind of height cue as two bars?", "Each PAPI unit changes color at a different viewing angle. As you move below the path, more units appear red."]
  ],
  "ap5/rwy": [
    ["ap3/hold", "Why is there a hold marking on the taxiway if the airport has runway status lights?", "The marking locates the protected boundary even when no warning lights are on. Unlit status lights alone never grant permission to cross."]
  ],
  "ap5/bcn": [
    ["gl15/illus", "Why might turning the runway lights up make the runway seem closer?", "Bright lights stand out against dark surroundings and can make distance hard to judge. An independent glidepath cue helps check that impression.", 1, {condition:"bright"}]
  ],
  "ap6/seg": [
    ["gl4/dir", "How do those little right-angle markers help me picture where to look for traffic?", "They show the base-to-final turn. Trace that turn backward to place the downwind leg on the correct side of the runway."]
  ],
  "ap6/gun": [
    ["ap3/hold", "Does a flashing green light on the ground let me cross the next runway?", "The signal clears you to taxi. You still need specific authorization from Tower to cross the runway holding position."]
  ],
  "ap6/scn": [
    ["ap5/rwy", "How can I tell whether a colored light is telling me something about the pavement or about my clearance?", "Runway lights form fixed patterns along the surface. A tower light gun directs a signal at a particular aircraft.", 2]
  ],
  "ap7/ctaf": [
    ["gl4/see", "How can two pilots make good position calls and still miss each other?", "A call narrows the search, but converging traffic may barely move across the windshield. Look for a small shape that grows in one spot."]
  ],
  "ap7/rwy": [
    ["wx1/comp", "When the wind is diagonal, how much of it actually helps me slow down over the ground?", "Only the component along the runway changes your headwind or tailwind. The rest blows across the runway."]
  ],
  "ap7/entry": [
    ["ap7/ctaf", "Why listen for the pattern direction before joining on the 45?", "The runway number alone leaves two possible sides to search for downwind traffic. Picture the landing direction, then use the reported left or right pattern to locate the other pilot."]
  ],
  "ap7/twr": [
    ["ap3/hs", "Why can a controller ask me to hold short when I’m already off the landing runway?", "Trace the route at HS 1. One runway lies between the ramp and the other runway, and each has its own holding position."]
  ],
  "rc1/tech": [
    ["ap7/twr", "Why repeat the whole runway designation when the controller just said it?", "A missing letter can send two aircraft toward different parallel runways. The readback lets the controller catch the mismatch before anyone moves.", 2]
  ],
  "rc1/phon": [
    ["ap1/par", "Why say “left” instead of “Lima” after a runway number?", "The letter describes which parallel runway you’re facing. On the radio, the designation uses the full word left, right or center."]
  ],
  "rc1/call": [
    ["gl4/dir", "Where should I look when I hear “right downwind” over the radio?", "Picture yourself facing the landing direction. Right traffic puts downwind to your right, with the airplane flying opposite the landing direction."]
  ],
  "rc1/lost": [
    ["rc1/tech", "Why might Tower be silent even when I can see its frequency on my radio?", "A frequency can be set in standby while the radio is still listening and transmitting on the old one. The active window tells you which frequency is in use.", 2]
  ],
  "rc1/scn": [
    ["gl4/radar", "Can a controller still see my airplane if my voice radio stops working?", "Voice and surveillance use separate equipment. A working transponder may still reply to radar even if neither pilot nor controller can hear the other."]
  ],
  "wx1/comp": [
    ["fl8/xwind", "What does the crosswind component change in the last few feet before touchdown?", "With the nose aligned, a stronger crosswind calls for more correction to stop sideways drift. In a wing-low landing, bank counters the drift and rudder keeps the wheels pointing down the runway.", 2]
  ],
  "wx1/lim": [
    ["wx3/mech", "Why might the same reported crosswind feel worse beside a row of hangars?", "Buildings can break the flow into eddies. A windsock in open air can miss the rapid changes just downwind of the roofs.", 2]
  ],
  "wx1/perf": [
    ["wx4/eff", "How can a headwind help clear a ridge without improving climb rate?", "Keep the climb rate fixed and lower groundspeed from 90 to 75 kt to model a stronger headwind. You gain the same feet per minute, but have more time to climb before the ridge.", 2]
  ],
  "wx2/wca": [
    ["gl14/wind", "Why is the heading I steer different from the line I drew on the chart?", "The chart line shows the path you want over the ground. The airplane’s velocity through the air combines with the wind to produce that path."]
  ],
  "wx2/crab": [
    ["fl8/xwind", "Why can I point the nose down the runway and still drift sideways?", "Rudder aligns the nose, but the bank counters the drift. Change the crosswind and watch which wing goes low while the nose stays aligned.", 2]
  ],
  "wx2/pat": [
    ["fl2/turn", "Could I overshoot final even on a calm day?", "Yes. At the same bank angle a faster airplane needs more room to turn, so a turn point that worked at a lower true airspeed can leave you wide."]
  ],
  "wx3/shear": [
    ["gl7/ts", "Why can the wind reverse so quickly under a thunderstorm?", "Descending air spreads outward when it hits the surface. Crossing that outflow can take an airplane from a headwind through sinking air into a tailwind.", 1, {mode:"ma"}]
  ],
  "wx3/mech": [
    ["wx1/comp", "If the wind speed doubles in a gust, does the crosswind component always double too?", "Keep the wind direction fixed and raise the speed from 10 to 20 kt. The crosswind doubles. Now change only the direction to see why a shifting gust can give a different result.", 1, {from:300,kt:10}]
  ],
  "wx3/wake": [
    ["gl3/vortex", "Why can a light crosswind matter after a jet lands?", "The wind can oppose the upwind vortex’s outward motion and leave it near the runway. Reverse the crosswind and watch which vortex lingers.", 1, {mode:"xw"}]
  ],
  "wx3/scn": [
    ["wx3/mech", "Can the air be rough on just one side of the runway on a clear day?", "Wind crossing a treeline or hangar can tumble into the approach path. Move the wind to the other side and the disturbed air moves too.", 2]
  ],
  "fl4/dec": [
    ["fl8/stab", "Why can the aiming point look steady even when I’m carrying too much speed?", "A steady point tells you where the current path meets the runway. Extra speed can keep you airborne well beyond that point during the flare."]
  ],
  "fl4/exec": [
    ["gl3/lift", "Why can I hear the stall warning just as I add power to go around?", "The nose can rise before the flight path bends upward. That increases the wing’s angle of attack even though the engine is producing more power. Raise the chord while keeping the flight path fixed.", 2, {chord:6,path:-4}]
  ],
  "fl4/after": [
    ["wx3/wake", "Does a large airplane still leave a wake if it never touched the runway?", "Yes. Its wings were producing lift throughout the approach and climb, so the air behind it can still contain strong vortices.", 1, {mode:"miss"}]
  ],
  "fl4/scn": [
    ["fl4/exec", "Why does going around feel different from a normal takeoff at the same power?", "You may already be trimmed for a slow approach with flaps extended. Adding power can bring a strong pitch change while you’re still close to the ground.", 1, {mode:"trim"}]
  ],
  "fl5/what": [
    ["gl13/turn", "Why does the ball move off center in a deliberate slip?", "The airplane is turning less than its bank would produce in coordinated flight. The ball moves toward the low wing even when the slip keeps your ground track straight. Compare Coordinated and Slip at the same bank."]
  ],
  "fl5/fwd": [
    ["gl2/pitot", "How can the airspeed needle move as soon as I slip?", "The airspeed indicator compares pitot and static pressures. Air flowing across the ports at an angle can change that reading even before your actual speed changes much. Trace the two pressure sources here. The blockage controls model faults, not a slip."]
  ],
  "fl5/risk": [
    ["gl2/fuel", "Why would a fuel restriction have anything to do with a slip?", "In a prolonged slip, fuel can move away from a tank outlet even with fuel still aboard. The tank and pickup layout helps explain why the aircraft handbook matters. Select Left or Right to trace which tank is feeding the engine."]
  ],
  "fl6/point": [
    ["gl3/load", "Why can tightening a level turn around a point leave me closer to a stall?", "At a steeper bank the wing must make more lift to hold altitude. The higher load factor raises stall speed.", 1, {bank:60}]
  ],
  "fl6/rect": [
    ["wx2/wca", "Why can the nose point outside the rectangle while I fly a straight side?", "With wind blowing into the rectangle, pointing partly out into the wind offsets the drift. The ground track can stay parallel to the road even with the nose angled away."]
  ],
  "fl6/emer": [
    ["gl9/terrain", "Why might the best-looking field inside the glide circle still be hard to reach?", "Wind changes how much ground you cover for each foot of height. A turn around trees or room to line up can cost the height you counted on for landing."]
  ],
  "wx4/da": [
    ["gl5/da", "Why can two airports at the same elevation have different pressure altitudes?", "Keep field elevation fixed and lower the altimeter setting. The local pressure changes, and the pressure altitude rises even though the airport hasn’t moved."]
  ],
  "wx4/eff": [
    ["wx4/da", "Why does the runway pass faster on a hot day at the same indicated liftoff speed?", "In thinner air, the same indicated speed corresponds to a higher true airspeed. With the same wind along the runway, that means more groundspeed too.", 2]
  ],
  "gl5/terms": [
    ["gl5/shift", "What changes when I move a bag without adding weight?", "Compare Move forward and Move aft. Both keep the airplane at 2,000 lb. The bag changes the moment, so the CG follows it by a fraction of the distance."],
    ["gl5/wbgraph", "Why do 100 pounds of baggage add more moment than 100 pounds in the front seats?", "Set Front and Bag to 100 lb each, then switch between their lines. Baggage sits farther from the datum, so the same weight multiplies by a longer arm."],
    ["gl5/calc", "How do I find where the loaded airplane balances?", "Open Empty weight and worksheet. Divide the total takeoff moment by takeoff weight. The sample shows a moment index of 112.826, so 112,826 lb-in ÷ 2,550 lb gives a CG of 44.25 inches."]
  ],
  "gl5/calc": [
    ["gl5/shift", "Why do I divide total moment by total weight instead of averaging the seat positions?", "An average of the seat positions treats both occupants as equally heavy. Compare Equal with A heavier, swapping seats each time. Only the unequal pair moves the CG.", 2],
    ["gl5/effects", "Why does the landing dot move sideways when all I did was burn fuel?", "You removed weight from the tank’s location. If that location was behind the CG, the remaining airplane balances farther forward."]
  ],
  "gl5/wbgraph": [
    ["gl5/terms", "Why does moving a bag change the moment much more than the CG?", "Change the arm from 40 to 100 inches. The bag’s moment changes by its weight times 60 inches. Divide that change by the whole airplane’s weight to get the small CG shift.", 1, {arm:40}],
    ["gl5/calc", "Why can’t I put gallons straight onto a loading graph marked in pounds?", "Gallons are volume. The loading graph needs weight to calculate moment. Change Ramp fuel and open Empty weight and worksheet to see the same fuel in pounds."]
  ],
  "gl5/shift": [
    ["gl5/terms", "Why does sliding a bag a few inches move the airplane’s CG by so little?", "You’re moving only the bag’s share of the total weight. Try the same arm change with a light bag and a heavy one.", 1, {arm:50}],
    ["gl5/calc", "Can I fix an overweight loading by moving a bag?", "Choose Extra bag. Set Bag A to 56 lb and Bag B to 20 lb. Moving those 20 lb shifts the CG aft, but takeoff weight stays at 2,570 lb, still over the limit."],
    ["gl3/stab", "How does an aft loading change the feel of the airplane?", "Aft loading can make pitch controls feel lighter. Try Gust with the CG forward, then farther aft. Watch how readily the nose settles after the same disturbance."]
  ],
  "gl5/effects": [
    ["gl3/stab", "Why can an airplane feel more sensitive in pitch with a passenger in back?", "With the CG farther aft, the airplane has less tendency to return to its original angle of attack after a disturbance. A small pitch input can feel more pronounced."],
    ["gl5/calc", "Can I exceed the weight limit while the CG barely changes?", "Compare Sample and Extra bag. The CG moves less than half an inch, but the takeoff dot crosses the top of the envelope. You still have to satisfy both limits."]
  ],
  "gl5/da": [
    ["wx4/da", "If the tires leave the runway at the same indicated speed, why does the ground look faster on a hot day?", "At a given indicated speed, thinner air means more true airspeed. With no wind, the airplane covers more runway each second.", 2],
    ["wx4/eff", "Why can thin air hurt twice on a departure over trees?", "The takeoff roll can use more runway, leaving less room to climb. Reduced climb performance can then leave you lower at the trees."]
  ],
  "gl5/speeds": [
    ["wx4/eff", "How can the same climb rate get me over a ridge one day and leave me short the next?", "A tailwind covers the miles to the ridge in less time. The airplane gains fewer feet per mile even if it gains the same feet per minute.", 2]
  ],
  "gl5/cruise": [
    ["gl14/calc", "Why can I land with less fuel when the engine burned exactly the gallons per hour I planned?", "A stronger headwind stretches the trip. Multiply the same hourly fuel flow by more hours and you use more fuel before arrival.", 1, {mode:"fuel"}],
    ["gl3/drag", "Why can slowing down to save fuel eventually take more power?", "In slow level flight the wing needs a higher angle of attack to support the airplane. Induced drag can rise enough that even the power needed to stay level increases.", 2]
  ],
  "gl5/stallchart": [
    ["fl9/forces", "Why can the stall speed change if the wing still stalls at the same angle?", "Holding altitude in a bank calls for extra lift. With the same wing configuration, that extra demand brings the wing to its critical angle of attack at a higher speed.", 1, {bank:60}]
  ],
  "gl5/perf": [
    ["gl4/tower", "Why does a runway that looks long enough on the chart sometimes come up short at the hold line?", "A takeoff from an intersection starts partway down the runway. The pavement behind you contributes nothing to the distance available ahead.", 1, {start:1,cut:0}]
  ],
  "gl5/runway": [
    ["fl8/soft", "Why might a pilot want the wheels off soft grass before the airplane is ready to climb?", "Once the tires leave the grass, they stop plowing through it. Staying close to the surface during acceleration also keeps induced drag down."]
  ],
  "gl5/tochart": [
    ["wx1/comp", "Why can entering the full wind speed make the takeoff distance look too short?", "Only the part blowing straight down the runway toward you helps as a headwind. Crediting a diagonal wind at full strength exaggerates that benefit.", 2],
    ["gl5/speeds", "Why does the chart need a separate distance to clear an obstacle after the wheels are up?", "The climb still uses horizontal distance. How far the airplane travels to gain those first feet depends on its climb angle."]
  ],
  "gl5/scn": [
    ["gl5/calc", "Why might two trips with the same passengers need different seating plans?", "A different fuel load changes weight and usually changes the balance point. The fuel burned before landing can also move the CG closer to a limit."]
  ],
  "gl6/what": [
    ["gl5/shift", "If two passengers swap places, how can I picture the change without redoing the whole worksheet?", "Imagine moving only the weight difference between the passengers from the rear seat to the front. The rest of the load balances exactly as before. Choose A heavier, then Swap seats. Compare that shift with an equal-weight swap.", 2],
    ["gl5/calc", "If I take out fuel to make room for bags, can I still end up too far aft?", "Yes. Replacing a pound of fuel with a pound farther back adds moment while keeping weight the same. The CG moves aft."]
  ],
  "gl6/how": [
    ["wx4/eff", "What does a tailwind do to the climb after liftoff?", "At the same climb rate, a tailwind carries the airplane farther for every foot it gains. That leaves less height over a fixed obstacle.", 2]
  ],
  "fl7/what": [
    ["fl6/rect", "Why can I be parallel to a road at first and end up farther away by the next turn?", "A steady heading parallel to the road leaves a crosswind free to carry you sideways. It’s the ground track that needs to parallel the road."]
  ],
  "fl7/talk": [
    ["wx2/pat", "How could I tell my instructor why the turn to final felt rushed on just one circuit?", "Compare how quickly the extended centerline came toward you on each circuit. A tailwind on base can shorten the time available even when the airspeed matches."]
  ],
};
