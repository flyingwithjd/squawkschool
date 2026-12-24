// Each destination opens the part of the illustration that explains the link.
// Pane numbers follow the visible tab order, starting at one.
export default {
  "gl1/parts": [
    ["gl1/build", "What’s inside the wing that carries my weight?", "The ribs give the wing its shape and help transfer loads to the spars. Follow a spar along the wing to see how those loads reach the fuselage.", 2, {type:"semi", sel:"spar"}],
    ["gl2/primary", "Why are the ailerons so far out on the wings?", "Turn the yoke and watch the surfaces near the wingtips. A force farther from the roll axis has more leverage, so changing lift out there creates a strong rolling moment."]
  ],
  "gl1/c172": [
    ["gl2/airframe", "How does moving the small wheel to the tail change a swerve?", "Compare Tricycle and Tailwheel using Start a swerve. With the main wheels ahead of the center of gravity, the sideways force at those wheels can turn the nose even farther into the swerve."]
  ],
  "gl1/axes": [
    ["gl13/turn", "If the wings are banked, how can I tell whether the airplane is slipping?", "The ball responds to the sideways force you feel in the seat. At the same bank angle it can move toward the low wing in a slip or the high wing in a skid."],
    ["gl2/primary", "Why can the nose initially swing away from the wing I lower?", "With normal linkage, turn the yoke right. The left aileron goes down. The extra lift on that rising wing comes with more drag, which initially pulls the nose left. Reverse the yoke and identify the higher-drag wing.", 2],
    ["gl3/load", "How does banking change the direction of lift?", "Raise the bank angle while holding altitude. Watch the lift arrow tilt with the wings. Part of the lift now pulls sideways, bending the flight path into a turn."]
  ],
  "gl1/aero": [
    ["gl3/climb", "Where does the extra thrust go if I climb without speeding up?", "Switch from Level to Climb. Part of the airplane’s weight now acts back along the flight path. Thrust has to balance that component as well as drag."],
    ["gl3/load", "Why do I feel heavier when I hold altitude in a turn?", "Banking tilts the lift. The wings have to produce more total lift to keep the upward part equal to the airplane’s weight, and the seat pushes harder on you.", 1, {bank:60}]
  ],
  "gl1/subs": [
    ["gl2/other", "How can I slow just one main wheel?", "In this trainer each toe brake pressurizes a separate hydraulic circuit. Follow the fluid line from either pedal to its brake."]
  ],
  "gl1/engine": [
    ["gl2/starting", "What turns the crankshaft before the first cylinder fires?", "The starter motor turns a small gear that drives the large ring gear on the engine. Once the engine catches, a clutch keeps it from driving the starter."],
    ["gl2/ignition", "Why are there two spark plugs in each cylinder?", "Each ignition system can supply its own spark. With both working, the mixture burns from two places and usually releases its energy more efficiently."]
  ],
  "gl1/build": [
    ["gl1/walk", "What can the dark trails behind these rivets tell me?", "A loose rivet can move in its hole and leave a dark oxide trail. Look along the stabilizer skin for repeated marks, then decide whether the attachment needs inspection.", 2, {focus:"oxide"}]
  ],
  "gl1/insts": [
    ["gl13/vsi", "Why can the altimeter start moving before the climb rate settles?", "The vertical speed indicator compares current static pressure with pressure that changes through a restricted opening. The difference takes time to settle."],
    ["fl2/att", "What can I read from the cowling before I look down?", "Its position against the horizon gives you a pitch reference. The angle of the horizon across the windshield also helps you judge bank.", 2],
    ["gl2/pitot", "Which instruments depend on the same pressure source?", "The altimeter, vertical speed indicator and airspeed indicator all use static pressure. Switch between Static blocked and Normal during the same climb and compare all three readings.", 1, {fault:"static", position:"climb"}]
  ],
  "gl1/walk": [
    ["gl2/fuellim", "How much fuel can hide behind a gauge that reads full?", "Compare Float limit with Full. This 172S float reaches its stop near 24 usable gallons per tank. Filling to 26.5 usable gallons adds fuel while the needle stays put.", 1, {level:"limit"}],
    ["gl2/refuel", "Could the whole sample cup be water?", "Yes. With no fuel floating on top there may be no dividing line, so a clear cup alone can be misleading."]
  ],
  "gl1/ground": [
    ["gl2/airframe", "Why can the nosewheel turn farther with a little inside brake?", "Play the Right pedal motion and follow the spring-loaded linkage. The pedal steers the wheel through a limited range. Inside braking can tighten the turn and let the wheel swivel farther.", 2, {mode:"steer"}]
  ],
  "gl1/handprop": [
    ["gl2/ignition", "How could the ignition switch say OFF and still leave a spark possible?", "Select Broken P-lead and compare R with L. The switch normally grounds a magneto to stop its spark. A broken connection can leave it able to fire when the propeller moves."]
  ],
  "gl1/wind": [
    ["fl8/xwind", "Why does the upwind wing matter again at touchdown?", "In a wing-low crosswind landing, banking into the wind counters drift while opposite rudder aligns the airplane. That puts the upwind main wheel closest to the runway.", 2]
  ],
  "gl1/runup": [
    ["gl2/ignition", "Can both magneto drops be within the individual limit and still fail the check?", "Try Check A. Compare R and L, returning to BOTH between checks. Each drop is within this example’s 150 RPM limit, but their 70 RPM difference exceeds the 50 RPM limit. Compare with Check B. Use the limits in your airplane’s handbook."]
  ],
  "gl1/papers": [
    ["rg2/insp", "Why does it matter who supplied the airplane for a paid lesson?", "When the instructor or school provides the airplane for instruction for hire, the 100-hour rule can apply. If you supply your own airplane, paying for instruction alone doesn’t trigger it."],
    ["gl11/pic", "What if the inspection paperwork is current but the elevator binds?", "The records describe completed work. The pilot still has to assess the airplane’s condition today, and a binding flight control needs to be resolved before flight."]
  ],
  "gl1/poh": [
    ["gl5/tochart", "Why do I have to carry the same pencil line across several parts of a chart?", "Each panel adjusts the result you brought from the previous one. Restarting at a new height can erase the effect of temperature, altitude or weight."]
  ],
  "gl1/cert": [
    ["rg1/solo", "If I’m signed off to solo, why does it matter which trainer is on the schedule?", "A solo endorsement applies to the make and model specified. A similar-looking airplane can fall outside that authorization."]
  ],
  "gl1/certs": [
    ["gl11/current", "How can a private pilot be current to fly alone but unable to take a friend?", "Move Practice from 85 to 95 days ago. The passenger experience window can close even while the pilot’s separate flight review remains current.", 1, {mode:"pax"}]
  ],
  "gl1/scn": [
    ["gl11/inop", "How can a delay until sunset change whether I can use this airplane?", "A delay can move the flight into a period when a failed light is required. Check the planned operating times against the rule for that particular light.", 2]
  ],

  "fw1/start": [
    ["gl2/fuel", "Why check a fuel shutoff valve after I’ve already selected BOTH?", "Close the shutoff, then change tanks. The selector determines which tanks supply fuel, but the closed valve farther along the common line still blocks flow to the engine."]
  ],
  "fw1/sec": [
    ["gl2/ignition", "Why doesn’t switching off the master stop the spark?", "The turning engine drives its magnetos. They can keep supplying ignition with the airplane’s electrical bus switched off."]
  ],
  "fl1/pre": [
    ["gl2/other", "Why does a small leak behind one wheel matter for steering?", "Try Both brakes, then release one pedal. A leak can leave just one brake able to grip, pulling the airplane toward that side. Trace the two independent pressure lines."]
  ],
  "fl1/crm": [
    ["gl17/eyes", "Why ask passengers to point out traffic if I’m already scanning?", "A windshield post can hide an airplane from one seat while it’s visible from another. Even shifting your head can uncover traffic."]
  ],
  "fl1/taxi": [
    ["ap3/hold", "Why can my seat be past the hold line while the airplane is still on the runway side?", "The tail follows well behind your seat. The whole airplane has to clear the marking as you exit.", 1, {exit:"mains"}],
    ["gl1/ground", "How could I clear a parked airplane with the nose but hit it with a wing?", "The outside wingtip sweeps a wider arc than the nosewheel. Watch its path as the turn tightens.", 2]
  ],
  "fl1/run": [
    ["gl5/tochart", "What changes in my takeoff calculation if the tower switches runway ends?", "Choose Wind and move the slider from a headwind to a tailwind. The airplane needs more groundspeed for liftoff. Watch how much farther the line travels up the chart."]
  ],
  "fl1/scn": [
    ["ap1/prep", "How does tracing the taxi route help when I can barely see the next sign?", "Switch from In sight to In mist. Tracing the route ahead of time helps you anticipate the next intersection and clearance limit. If the view stops matching the diagram, stop safely clear of runways and resolve your position."]
  ],

  "gl2/primary": [
    ["fl2/att", "How could the yoke move freely and still be unsafe?", "Smooth movement alone can hide a reversed connection. Turn the yoke right and check both surfaces. The right aileron should go up and the left down. Reverse the yoke and check again."]
  ],
  "gl2/secondary": [
    ["fl2/att", "Why does the nose drop when I relax my hand after pitching up?", "Pull back on the yoke, then let go. In this model the elevator returns toward neutral. In flight, relaxing pressure before retrimming can let the nose drop away from the new attitude."]
  ],
  "gl2/secctl": [
    ["vs1/marked", "Why might the first notch of flap be allowed above the white arc?", "The top of the white arc marks the full-flap limit. This trainer’s handbook permits a higher speed for the smaller first setting."]
  ],
  "gl2/engine": [
    ["gl1/engine", "Why spark before the piston reaches the top?", "The flame takes time to spread. Starting the burn a little early lets pressure build toward its peak as the piston starts down.", 2]
  ],
  "gl2/ignition": [
    ["gl2/combust", "Can the mixture start burning before either spark plug fires?", "Choose Hot spot and compare it with Normal. A hot spot can ignite the mixture while the piston is still compressing it, making the engine work against the rising pressure."]
  ],
  "gl2/starting": [
    ["gl2/elec", "Why might the battery be charging fastest just after startup?", "The starter drew a large current from the battery. In Normal, some alternator output replaces that charge. Compare Low-RPM taxi and watch the ammeter as you switch on a light."]
  ],
  "gl2/induct": [
    ["gl2/fuel", "How does one fuel line supply all four cylinders?", "Use Follow the fuel to reach the distribution valve. This flow divider splits metered fuel among four lines. Trace each one to a nozzle at a cylinder’s intake port."]
  ],
  "gl2/mixture": [
    ["gl3/atmo", "Why can the mixture get richer as I climb with the knob in the same place?", "Raise Field elevation and watch density altitude. Thinner air brings less oxygen into each cylinder. If fuel delivery doesn’t decrease in proportion, the mixture becomes richer.", 2]
  ],
  "gl2/combust": [
    ["gl2/mixture", "Why can two different mixture settings show the same exhaust temperature?", "Temperature rises toward a peak and falls again as you lean past it. You need to know which side of the peak you’re on."]
  ],
  "gl2/oilcool": [
    ["gl2/heat", "How could an exhaust problem affect everyone in the cabin?", "In this installation cabin air passes around the hot exhaust system. A crack can let exhaust gases mix with that air and enter the cabin."]
  ],
  "gl2/prop": [
    ["gl3/left", "Why does climbing at high power change how much rudder I need?", "At a high angle of attack the descending blade on this trainer can produce more thrust than the ascending blade. The uneven pull yaws the nose left.", 1, {mode:"pf"}]
  ],
  "gl2/fuel": [
    ["gl2/fuellim", "How could the engine lose fuel with gallons still in one wing?", "In the level-cruise example, empty the left tank and select Left. Fuel remains on the right, but that tank is disconnected. Compare the flow paths with Both selected.", 2]
  ],
  "gl2/fuellim": [
    ["gl5/effects", "Does burning fuel always move the balance point forward?", "It depends on where the fuel sits. Removing weight ahead of the center of gravity moves the balance point aft, and removing weight behind it does the opposite."]
  ],
  "gl2/refuel": [
    ["gl5/calc", "Why might filling both tanks mean leaving a bag behind?", "Fuel adds weight and changes the balance point. A full load can exceed a weight limit even when the balance point looks acceptable."]
  ],
  "gl2/elec": [
    ["gl2/ignition", "Why might the engine keep running while the panel goes dark?", "The magnetos on this engine make their own ignition power. A loss of electrical bus power can disable the panel while the plugs still fire."]
  ],
  "gl2/pitot": [
    ["gl13/block", "Why does a blocked pitot tube sometimes give a rising airspeed in a climb?", "If the inlet and drain both seal, the line traps pressure. As outside static pressure drops, the instrument sees a growing pressure difference.", 1, {fault:"pitotdrain", position:"climb"}]
  ],
  "gl2/gyro": [
    ["gl13/gyro", "How can the airplane roll around an artificial horizon?", "A spinning gyro tends to keep its orientation in space. The instrument case tilts with the airplane, revealing the bank relative to that reference.", 1, {mode:"rig"}]
  ],
  "gl2/airframe": [
    ["gl1/ground", "How does a tighter taxi turn change what I need to watch?", "The inside wheel can turn almost in place while the outside wingtip keeps sweeping across the ramp. Check clearance along that whole arc.", 2]
  ],
  "gl2/heat": [
    ["gl17/types", "Why could I be short of oxygen while breathing plenty of air?", "Carbon monoxide binds to hemoglobin. That leaves less capacity for the blood to carry oxygen to your tissues.", 1, {mode:2}]
  ],
  "gl2/icing": [
    ["gl7/ts", "Why could an icy wing stall at a speed that worked yesterday?", "Compare rime and clear ice on the leading edge. Ice changes the wing’s contour and can reduce maximum lift. The wing can then stall at a lower angle of attack and a higher airspeed.", 2]
  ],
  "gl2/ap": [
    ["gl16/auto", "Why is the airplane still following a heading after I selected GPS?", "A navigation mode can be armed while heading mode remains active. Look for the active mode to change as the airplane captures the course.", 1, {k:1}]
  ],
  "gl2/oxygen": [
    ["gl17/hyp", "Why does each breath deliver less oxygen if the percentage stays the same?", "At lower pressure the same volume of air contains fewer molecules. The oxygen fraction stays about the same, but its partial pressure falls."]
  ],
  "gl2/press": [
    ["gl17/ears", "Why can my ears hurt while the airplane stays level?", "A change in cabin pressure can leave a pressure difference across the eardrum. The middle ear needs time and an open passage to equalize."]
  ],
  "gl2/other": [
    ["gl2/airframe", "How does the nose strut soften a bump without bouncing like a spring?", "Compressed gas cushions the impact. Oil moving through a restriction slows the motion and damps the rebound.", 2]
  ],
  "gl2/limits": [
    ["vs1/va", "Why can’t the manufacturer paint one maneuvering speed on the dial?", "The same lift produces a higher load factor in a lighter airplane. The published maneuvering speed changes with weight."]
  ],
  "gl2/catlim": [
    ["gl5/terms", "Can the same bag produce twice the turning effect?", "Move the bag from 40 to 80 inches behind the datum. Its moment doubles because the same weight now acts through twice the arm."]
  ],
  "gl2/koel": [
    ["gl11/inop", "Why could a failed position light matter more on the return trip?", "In the lower 48, position lights are required from sunset to sunrise. A delay can put the return flight inside that window.", 2]
  ],
  "gl2/scn": [
    ["gl13/block", "Can two instruments agree and still be wrong?", "Yes. If both depend on the same blocked static line, both can respond to trapped pressure instead of the air outside.", 2]
  ],

  "vs1/dial": [
    ["gl14/wind", "Why can the needle stay still while I cover ground faster?", "Hold airspeed steady and turn the wind from a headwind toward a tailwind. Airspeed measures motion through the air. The moving air changes your speed over the ground."]
  ],
  "vs1/marked": [
    ["gl2/secctl", "What changes on the wing when I extend more flap?", "The wing’s curvature changes, and some flap designs add area. More lift at a given angle of attack generally comes with added drag."]
  ],
  "vs1/unmarked": [
    ["wx4/eff", "Why might I clear a ridge one day and fall short at the same climb rate the next?", "A higher groundspeed gets you to the ridge sooner. At the same climb rate, fewer minutes means fewer feet gained.", 2]
  ],
  "vs1/va": [
    ["gl2/catlim", "Where can I see the link between a stall and a structural limit?", "On the speed versus load diagram, follow the stall curve up to the positive load limit. Lowering weight moves that intersection toward a lower speed.", 1, {preset:"va"}]
  ],
  "vs1/approach": [
    ["fl8/stab", "If my aiming point stays still, why might I land long?", "The aiming point shows where the current path would meet the ground. The roundout bends that path, and excess speed can stretch the float."]
  ],
  "vs1/table": [
    ["fl8/short", "Why can the published obstacle speed differ from the usual best-angle speed?", "The short-field procedure uses a particular flap setting and climb profile. Its chart assumes the speed specified for that setup."]
  ],

  "gl3/forces": [
    ["gl3/drag", "How can the airplane need more thrust at both high and low speeds?", "At high speed parasite drag grows. In slow level flight the wing needs a greater angle of attack to support the airplane, increasing induced drag."],
    ["gl3/lift", "What happens to the air as the wing produces lift?", "Watch the flow leaving the wing as you raise the angle of attack a few degrees. The wing turns air downward. The pressure forces that push air down also push the wing up."]
  ],
  "gl3/lift": [
    ["fl3/stall", "How could the same airplane stall at two different speeds?", "In a steep, coordinated level turn the wing must produce more lift. It reaches its critical angle of attack at a higher speed than in straight, level flight.", 1, {bank:60}],
    ["gl3/plan", "Why might one part of the wing stall before another?", "A twisted wing can present different angles to the airflow along its span. A lower angle near the tip can keep air flowing over the aileron after the root starts to stall.", 2]
  ],
  "gl3/newton": [
    ["gl3/vortex", "Where does the air go at the end of a lifting wing?", "Look at the two rotating wakes from behind. Air curls around each tip from the higher-pressure underside toward the upper surface. Set the crosswind to zero and compare the rotation on the two sides.", 1, {mode:"xw"}]
  ],
  "gl3/drag": [
    ["gl3/ge", "Why does the airplane seem to float just above the runway?", "Close to the ground, the wing produces less induced drag for the same lift. Extra speed can take longer to bleed away."],
    ["gl5/cruise", "Why are the speeds for least drag and least power different?", "Power required is drag times airspeed. Slowing a little below the least-drag speed can reduce the power needed even as drag starts to rise."],
    ["fl3/slow", "What has to change to hold altitude as I slow down?", "The wing needs a higher angle of attack to keep supporting the same weight. This view holds speed fixed so you can isolate that effect. Raise the angle a few degrees and watch the lift change.", 1, {angle:12}]
  ],
  "gl3/climb": [
    ["gl5/speeds", "How can the slower airplane be higher over the trees?", "Best angle gives the greatest height gain per horizontal distance in still air. Best rate gives the most height per minute, which can take you farther across the ground."]
  ],
  "gl3/vortex": [
    ["wx3/wake", "How can a light crosswind keep a vortex over the runway?", "A vortex near the ground tends to move outward. A light crosswind can cancel that motion on the upwind side and leave the vortex near the runway.", 1, {mode:"xw"}]
  ],
  "gl3/load": [
    ["fl9/forces", "Why does stall speed increase in a steep turn?", "In a coordinated level turn, only part of the lift points up. At 60° of bank the wing must produce twice the lift, raising stall speed about 41% at the same weight and configuration.", 1, {bank:60}],
    ["gl3/lift", "Can I stall with the nose pointed down?", "Yes. Leave the chord at −2° and steepen the descent. The wing meets the air at a higher angle even though the nose stays low. A stall occurs at the wing’s critical angle, which this sketch leaves unspecified.", 2, {chord:-2, path:-10}],
    ["gl2/catlim", "How can turbulence overload the airplane if I’m holding the yoke still?", "A vertical gust can change the wing’s angle of attack and lift almost instantly. At higher speeds the same gust can produce a larger load change and push the structure beyond its limit.", 1, {preset:"gust"}]
  ],
  "gl3/left": [
    ["fl4/exec", "Why does the nose want to swing left during a go-around?", "Adding power rapidly increases the spiral flow around the fuselage. On this trainer it pushes the tail right, swinging the nose left."]
  ],
  "gl3/stab": [
    ["gl5/shift", "Can swapping two passengers change how readily the nose returns after a gust?", "Choose A heavier, then Swap seats. Moving the heavier passenger aft shifts the center of gravity aft and generally reduces the airplane’s restoring tendency in pitch. Try Equal to see why some swaps leave the balance point unchanged.", 2, {pair:"a"}]
  ],
  "gl3/plan": [
    ["gl3/lift", "Can a curved wing produce lift at zero angle of attack?", "At 0°, switch between Cambered and Symmetric. The curved section still creates a pressure difference and turns air downward even with its chord aligned with the airflow.", 1, {angle:0}]
  ],
  "gl3/ge": [
    ["fl8/soft", "Why stay close to the ground after lifting off from soft grass?", "Ground effect can let the airplane leave the surface before it has enough speed to climb away. Staying low briefly lets it accelerate with less induced drag."]
  ],
  "gl3/atmo": [
    ["wx4/eff", "Why might the same runway feel shorter on a hot afternoon?", "In thinner air the airplane needs more true airspeed for the same indicated liftoff speed. A normally aspirated engine also produces less power, so reaching that speed takes more runway."],
    ["gl5/da", "What changes between a cool morning and a hot afternoon?", "At the same pressure, warmer air is less dense. Density altitude rises even though the airport hasn’t moved."]
  ],
  "gl3/scn": [
    ["fl10/poweron", "Why can the stall margin shrink even if I hold the nose still?", "Compare Climbing with Sinking. If the airplane starts sinking, the flight path angles down relative to the wing. That increases angle of attack even with the same pitch attitude."]
  ],

  "fl2/att": [
    ["gl2/secondary", "How does the trim tab take the pressure off my hand?", "Airflow over the small tab supplies a force that helps hold the elevator in position. That reduces the continuous force you need on the yoke."]
  ],
  "fl2/turn": [
    ["gl3/load", "What does holding altitude in a steep turn cost me?", "At the same speed a tighter coordinated level turn requires more bank and more lift. That raises the stall speed and narrows the gap to your current speed.", 1, {bank:60}]
  ],
  "fl2/climb": [
    ["gl13/vsi", "Why can the climb needle still point up after I level off?", "The pressure inside a conventional vertical speed indicator takes a few seconds to equalize. The needle can lag behind the airplane’s actual change in flight path.", 1, {seconds:12}]
  ],
  "fl3/slow": [
    ["gl3/drag", "Why might I need more power to fly even slower without sinking?", "Below the minimum-power speed, induced drag rises enough that level flight requires more power as you slow down.", 2, {u:70}]
  ],
  "fl3/stall": [
    ["gl3/lift", "Why is the angle of attack so important even with plenty of engine power?", "Lower the angle until the flow reattaches. Power can help regain speed, but the wing can still exceed its critical angle. Reducing that angle is what unstalls the wing.", 1, {angle:18}]
  ],
  "fl3/spin": [
    ["fl10/other", "Why can crossed controls be useful in a slip but dangerous in a skidding turn?", "In a deliberate slip the pilot manages angle of attack and track. In a skidding turn, excess inside rudder combined with a stall can start a spin."]
  ],
  "fl3/scn": [
    ["fl3/spin", "How can a spin and a spiral dive both look like a steep descending turn?", "Both involve rotation and altitude loss. In a spin the wings are stalled, while a spiral dive can build airspeed rapidly with the wings still flying."]
  ]
};
