// Each destination opens the part of the illustration that explains the link.
// Pane numbers follow the visible tab order, starting at one.
export default {
  "gl1/parts": [
    ["gl1/build", "Which parts of the wing keep it from bending too far?", "The two spars carry most of the wing’s bending load. Choose Wing ribs to see the crosspieces that hold the wing’s shape and pass loads from the skin to the spars.", 2, {"type":"semi", "sel":"spar"}],
    ["gl2/primary", "Why are the ailerons so far out on the wings?", "Turn the yoke and watch the surfaces near the wingtips. A force farther from the roll axis has more leverage, so changing lift out there creates a strong rolling moment."]
  ],
  "gl1/c172": [
    ["gl2/airframe", "Why can a small swerve get worse in a tailwheel airplane?", "The main wheels sit ahead of the center of gravity. As the tires resist sliding sideways, that force can tighten the swerve. Choose Start a swerve, then switch to Tricycle and repeat.", 1, {"gear":"tail"}]
  ],
  "gl1/axes": [
    ["gl13/turn", "Where should the ball be in a turn?", "In a coordinated turn it stays centered. Keep the same bank and compare Slip and Skid. The ball moves toward the low wing in a slip and the high wing in a skid."],
    ["gl2/primary", "Why might the nose swing left when I roll right?", "The left aileron goes down, increasing lift and drag on the rising left wing. That extra drag pulls the nose left. Choose With rudder to see how right rudder can counter this adverse yaw.", 1, {"preset":"roll"}],
    ["gl3/load", "How does banking change the direction of lift?", "As the wings bank, the lift arrow tilts. Its sideways component turns the airplane. Compare Hold altitude with Ease to 1 G to see how much lift still points up."]
  ],
  "gl1/aero": [
    ["gl3/climb", "Where does the extra thrust go if I climb without speeding up?", "Switch from Level to Climb. Part of the airplane’s weight now acts back along the flight path. Thrust has to balance that component as well as drag."],
    ["gl3/load", "Why do I feel heavier when I hold altitude in a turn?", "At 60° of bank in a coordinated level turn, only half the lift points up. The wings produce twice the airplane’s weight in lift. Your seat pushes twice as hard, too.", 1, {bank:60}]
  ],
  "gl1/subs": [
    ["gl2/other", "How can I slow just one main wheel?", "Press the top of the left pedal in the drawing. Hydraulic pressure travels to the left main brake alone. Each main wheel has its own circuit. The nosewheel steers but has no brake."]
  ],
  "gl1/engine": [
    ["gl2/starting", "What turns the crankshaft before the first cylinder fires?", "The starter motor turns a small gear that drives the large ring gear on the engine. Once the engine catches, a clutch keeps it from driving the starter.", 1, {"master":true}],
    ["gl2/ignition", "Why are there two spark plugs in each cylinder?", "Each magneto fires one plug in every cylinder. Losing one magneto still leaves a spark in each cylinder. With both working, the flame spreads from two places and the mixture burns more efficiently."]
  ],
  "gl1/build": [
    ["gl1/walk", "What could cause dark streaks behind rivets?", "A loose rivet can work back and forth in its hole, leaving a trail of dark oxide. Repeated marks on the stabilizer skin warrant a closer inspection before flight.", 2, {focus:"oxide"}]
  ],
  "gl1/insts": [
    ["gl13/vsi", "Why can the altimeter start moving before the climb rate settles?", "The altimeter responds directly to changing static pressure. The vertical speed indicator compares that pressure with a delayed version of it. At two seconds, compare the actual climb rate with the needle."],
    ["fl2/att", "Can the cowling tell me whether I’m climbing?", "The cowling shows pitch against the horizon. The nose can be slightly high even in level flight. Choose Cross-check instruments in Reference and again in Pass A to compare vertical speeds.", 2],
    ["gl2/pitot", "How could one blocked port fool three instruments?", "The altimeter, vertical speed indicator and airspeed indicator all use static pressure. Compare Static blocked with Normal in a climb. The altimeter freezes, the climb indication fades to zero and airspeed reads low.", 1, {fault:"static", position:"climb"}]
  ],
  "gl1/walk": [
    ["gl2/fuellim", "Can a gauge at the top of its scale tell me the tank is full?", "No. In this 172S NAV III example the float stops near 24 gallons indicated. Compare Float limit with Full. Another 2.5 usable gallons fit in that wing. Check both tanks visually.", 1, {level:"limit"}],
    ["gl2/refuel", "Could the whole sample cup be water?", "Yes. When the whole cup is water there’s no dividing line. Compare samples 1 and 2 against the white card for the expected blue tint of 100LL. Resolve any doubt before starting.", 1, {"kind":"clear", "white":true}]
  ],
  "gl1/ground": [
    ["gl2/airframe", "Why can the nosewheel turn farther with a little inside brake?", "Braking the inside main wheel tightens the turn and lets the nosewheel swivel up to 30° either way on this 172S. Press Play to see how the spring-loaded linkage steers about 10° with the pedal alone.", 2, {"mode":"steer"}]
  ],
  "gl1/handprop": [
    ["gl2/ignition", "How could the ignition switch say OFF and still leave a spark possible?", "OFF normally grounds both magnetos. Choose Broken P-lead and select R in the model. The broken wire leaves the left magneto firing, so treat the propeller as dangerous even with the key out."]
  ],
  "gl1/wind": [
    ["fl8/xwind", "Which wheel touches first in a crosswind landing?", "In a wing-low landing with wind from the right, bank right to stop drift and use left rudder to align the nose. The right main wheel normally touches first. Reverse the wind and compare.", 2]
  ],
  "gl1/runup": [
    ["gl2/ignition", "Can both magneto drops be within the individual limit and still fail the check?", "Yes. This 172S allows up to 150 RPM per drop and 50 RPM between drops. In Check A, select R, BOTH, L, then BOTH and subtract the smaller drop from the larger one."]
  ],
  "gl1/papers": [
    ["rg2/insp", "Why does it matter who supplied the airplane for a paid lesson?", "If your paid instructor or school supplies the airplane, § 91.409(b) generally requires an annual or 100-hour inspection within the preceding 100 hours in service. Paying for instruction in your own airplane doesn’t trigger that rule by itself."],
    ["gl11/pic", "What if the inspection paperwork is current but the elevator binds?", "Stop the check without forcing the yoke. A current annual tells you about past work. The pilot must decide whether the airplane is safe today. Resolve the binding before flight."]
  ],
  "gl1/poh": [
    ["gl5/tochart", "Where do I start the next panel of a performance chart?", "Carry the previous result straight across to the next reference line. Here the air conditions give 2,000 ft. The weight correction brings that to 1,740 ft. That’s where the wind correction starts."]
  ],
  "gl1/cert": [
    ["rg1/solo", "Can I fly a different trainer on the same solo endorsement?", "Check the make and model in your logbook against the schedule. A 172S endorsement won’t cover the Piper here. After a break, check the 90-day limit as well.", 1, 1]
  ],
  "gl1/certs": [
    ["gl11/current", "How can a private pilot be current to fly alone but unable to take a friend?", "Move Practice from 85 to 95 days ago. The three takeoffs and landings now fall outside the preceding 90 days. A current flight review alone doesn’t meet the passenger rule in § 61.57.", 1, {mode:"pax"}]
  ],
  "gl1/scn": [
    ["gl11/inop", "Can I fly home 15 minutes after sunset with a failed position light?", "Here sunset is 19:30. A 19:45 return requires working position lights even though twilight hasn’t ended. In the lower 48, § 91.209 requires them from sunset to sunrise.", 2]
  ],

  "fw1/start": [
    ["gl2/fuel", "Why check a fuel shutoff valve after I’ve already selected BOTH?", "In the drawing, close the shutoff and try each selector position. The tanks feed a common line. The separate valve in that line can stop fuel from either wing before it reaches the engine.", 1, {"part":"shut"}]
  ],
  "fw1/sec": [
    ["gl2/ignition", "Why doesn’t switching off the master stop the spark?", "The turning engine drives its magnetos. They can keep supplying ignition with the airplane’s electrical bus switched off."]
  ],
  "fl1/pre": [
    ["gl2/other", "Why does a small leak behind one wheel matter for steering?", "If a leak weakens the left brake, braking can pull the airplane right. Tap the top of the left pedal in the drawing to see which line stays pressurized. Have the leak checked before taxi.", 1, {"brake":"both"}]
  ],
  "fl1/crm": [
    ["gl17/eyes", "Why ask passengers to point out traffic if I’m already scanning?", "A windshield post can hide an airplane from you while a passenger sees it. In block 6, choose Lean left to see why. A useful call would be “Traffic ahead and to the right, just above the horizon.”", 1, {"block":6}]
  ],
  "fl1/taxi": [
    ["ap3/hold", "Am I clear of the runway once my main wheels pass the line?", "The tail may still be on the runway side. When exiting, continue until the entire airplane is beyond the runway holding position marking. Follow the tail in the replay.", 1, {exit:"mains"}],
    ["gl1/ground", "How could I clear a parked airplane with the nose but hit it with a wing?", "In a right turn the left wingtip sweeps a wider arc than the nosewheel. Trace the turn to 45° and compare both paths at the pole. If clearance is in doubt, stop and check.", 2]
  ],
  "fl1/run": [
    ["gl5/tochart", "What changes in my takeoff calculation if the tower switches runway ends?", "If the wind stays the same, the 6 kt headwind becomes a 6 kt tailwind. Set the wind slider to 6 kt tail and watch the distance grow. You need more groundspeed to lift off, so recheck available distance and obstacles.", 1, {"view":"wind", "v":6}]
  ],
  "fl1/scn": [
    ["ap1/prep", "What if I lose sight of the next taxi sign in mist?", "If you’re on a taxiway and unsure of the route, stop. Give Ground your last known position and ask for progressive taxi instructions. If you might be on a runway, tell ATC immediately.", 1, 1]
  ],

  "gl2/primary": [
    ["fl2/att", "How could the yoke move freely and still be unsafe?", "Smooth movement alone can hide a reversed connection. Turn the yoke right and check both surfaces. The right aileron should go up and the left down. Reverse the yoke and check again."]
  ],
  "gl2/secondary": [
    ["fl2/att", "Why might the nose drop when I relax back pressure?", "Your hand may be doing work the trim could do. Choose Ease grip and watch the horizon. Select Hold, add nose-up trim in small steps, then ease your grip again.", 3]
  ],
  "gl2/secctl": [
    ["vs1/marked", "Can I extend the first notch of flap above the white arc?", "Yes, this 172S allows 10° of flap up to 110 KIAS. Compare the two flap limits here at 95 kt, above the white arc. Slow to 85 KIAS or less before extending past 10°.", 1, {"focus":"vfe", "speed":95, "flaps":"10"}]
  ],
  "gl2/engine": [
    ["gl1/engine", "Why does the spark come before the piston finishes compressing the mixture?", "The flame needs time to spread. Follow the pressure curve in Normal. Starting the burn just before the piston reaches the end of compression lets pressure peak just into the power stroke.", 2]
  ],
  "gl2/ignition": [
    ["gl2/combust", "Can the mixture start burning before either spark plug fires?", "Yes. A hot spot can ignite the mixture before the scheduled spark. That’s preignition. Compare Hot spot and Normal to see when the piston starts working against the extra pressure.", 1, 1]
  ],
  "gl2/starting": [
    ["gl2/elec", "Where does the alternator’s output go after startup?", "In Normal the alternator supplies 12 amps. Equipment uses 10, leaving 2 to recharge the battery after starting. Choose Low-RPM taxi and turn on the landing light. Which way does current flow now?"]
  ],
  "gl2/induct": [
    ["gl2/fuel", "How does one fuel line supply all four cylinders?", "The distribution valve splits metered fuel into four lines. Choose Next to highlight the four injector nozzles, one at each cylinder’s intake port.", 1, {"part":"dist"}]
  ],
  "gl2/mixture": [
    ["gl3/atmo", "Why can the mixture get richer as I climb with the knob in the same place?", "Thinner air brings less oxygen into each cylinder. If fuel delivery doesn’t decrease in proportion, the mixture becomes richer. Raise Field elevation and watch the density percentage fall.", 2]
  ],
  "gl2/combust": [
    ["gl2/mixture", "Why can two different mixture settings show the same exhaust temperature?", "Exhaust gas temperature rises to a peak and then falls as you lean. Compare fuel flow at 50° rich and 50° lean, both 50 °F below peak. The lean side is for comparison only.", 1, {"panel":"g1000", "setting":"rec"}]
  ],
  "gl2/oilcool": [
    ["gl2/heat", "How could an exhaust problem affect everyone in the cabin?", "The heater warms outside air by passing it around the muffler. A crack can let exhaust, including odorless carbon monoxide, into that air. Choose Simulate leak and trace the path to the cabin."]
  ],
  "gl2/prop": [
    ["gl3/left", "Why does climbing at high power change how much rudder I need?", "At high power with the propeller shaft angled up into the airflow, this trainer’s descending right blade can pull harder. That imbalance, called P-factor, yaws the nose left. Coordinate with right rudder.", 1, {mode:"pf"}]
  ],
  "gl2/fuel": [
    ["gl2/fuellim", "How can the engine run out of fuel with plenty left in one wing?", "In the drawing choose Level cruise, empty the left tank and select Left. Fuel remains on the right, but that tank is disconnected. Compare Both. The selector determines which tank can feed the engine.", 2]
  ],
  "gl2/fuellim": [
    ["gl5/effects", "Does burning fuel always move the balance point forward?", "The balance point shifts away from fuel you remove unless the fuel is right at that point. Start at 39 inches and compare burning fuel at 60 inches with burning it at 30."]
  ],
  "gl2/refuel": [
    ["gl5/calc", "Why might filling both tanks mean leaving a bag behind?", "The sample already reaches the ramp and takeoff weight limits. Raise Ramp fuel from 35 to 53 gallons and you add 108 lb. Even with Bag A at zero, you’re still 52 lb over both limits.", 1, {"station":"fuel"}]
  ],
  "gl2/elec": [
    ["gl2/ignition", "Why might the engine keep running while the panel goes dark?", "The magnetos on this engine make their own ignition power. A loss of electrical bus power can disable the panel while the plugs still fire."]
  ],
  "gl2/pitot": [
    ["gl13/block", "Why does a blocked pitot tube sometimes give a rising airspeed in a climb?", "If the pitot inlet and drain both seal, the line traps pressure. As you climb with the static port clear, static pressure falls and the growing pressure difference drives the needle up. Select Inlet blocked to see what an open drain changes.", 1, {"fault":"pitotdrain", "position":"climb"}]
  ],
  "gl2/gyro": [
    ["gl13/gyro", "How can the airplane roll around an artificial horizon?", "A spinning gyro tends to keep its orientation in space. The instrument case tilts with the airplane, revealing the bank relative to that reference.", 1, {mode:"rig"}]
  ],
  "gl2/airframe": [
    ["gl1/ground", "How does a tighter taxi turn change what I need to watch?", "Even when the nosewheel tracks a tight curve, the outside wingtip still sweeps a broad arc. Compare Pedal only with Pedal + brake. Check the whole path and stop if clearance is uncertain.", 2, {"angle":45}]
  ],
  "gl2/heat": [
    ["gl17/types", "Why could I be short of oxygen while breathing plenty of air?", "Carbon monoxide in exhaust binds to hemoglobin, leaving fewer places in your blood to carry oxygen. Compare Normal with CO. Breathing cabin air contaminated by the heater can affect everyone aboard.", 1, {mode:2}]
  ],
  "gl2/icing": [
    ["gl7/ts", "Why could an icy wing stall at a speed that worked yesterday?", "Ice changes the wing’s contour and can reduce maximum lift. The wing can then stall at a lower angle of attack and a higher airspeed. Compare Rime and Clear with the dashed outline of the clean wing.", 2, {"mode":"rime"}]
  ],
  "gl2/ap": [
    ["gl16/auto", "Why is the airplane still following a heading after I selected GPS?", "Green HDG is still commanding 090°. White GPS is armed, waiting to capture the course. In this sketch, select Capture and then Track to see the mode change before the airplane turns.", 1, {"k":1}]
  ],
  "gl2/oxygen": [
    ["gl17/hyp", "Why does each breath deliver less oxygen if the percentage stays the same?", "At lower pressure the same volume of air contains fewer molecules. The oxygen fraction stays about the same, but its partial pressure falls."]
  ],
  "gl2/press": [
    ["gl17/ears", "Why can my ears hurt while the airplane stays level?", "A rise in cabin pressure can push your eardrum inward even in level flight. The Descent view shows the same pressure change. Choose Equalize to see air enter the middle ear from the throat."]
  ],
  "gl2/other": [
    ["gl2/airframe", "How does the nose strut soften a bump without bouncing like a spring?", "Compressed gas cushions the impact. Oil moving through a restriction slows the motion and damps the rebound.", 2]
  ],
  "gl2/limits": [
    ["vs1/va", "Why does maneuvering speed change when I leave a passenger behind?", "The same lift produces more g at a lower weight. Keep lift fixed and change the weight from 2,550 to 1,900 lb. This 172S’s normal-category maneuvering speed drops from 105 to 90 KIAS."]
  ],
  "gl2/catlim": [
    ["gl5/terms", "How can I double a bag’s moment without adding weight?", "Moment is weight times arm. At 40 inches behind the datum, a 15 lb bag adds 600 lb-in. Move it to 80 inches and its moment doubles to 1,200 lb-in."]
  ],
  "gl2/koel": [
    ["gl11/inop", "Why could a failed position light matter more on the return trip?", "This equipment list allows zero position lights for day VFR, but § 91.209 requires them from sunset to sunrise in the lower 48. Compare 18:45 with 19:45. A daytime flight still needs a proper deferral.", 2]
  ],
  "gl2/scn": [
    ["gl13/block", "Both altimeters agree. Could they both be wrong?", "Yes. Here both use the same blocked static port. At an actual 3,500 ft, each still reads 3,000 ft. Change the actual altitude and watch what happens until you clear the port.", 2]
  ],

  "vs1/dial": [
    ["gl14/wind", "Why can my airspeed stay steady while the ground goes by faster?", "Airspeed measures motion through the air. With the course set to 090°, compare wind from 090° with wind from 270°. Switching from a headwind to a tailwind increases groundspeed at the same airspeed.", 1, {"from":90, "speed":20}]
  ],
  "vs1/marked": [
    ["gl2/secctl", "What changes on the wing when I extend more flap?", "More flap generally increases lift and drag at the same angle of attack. Increase Deflection to see this Fowler flap slide back to add wing area, then turn down to increase curvature.", 1, {"device":"fowler", "deflection":30}]
  ],
  "vs1/unmarked": [
    ["wx4/eff", "Why might I clear a ridge one day and fall short at the same climb rate the next?", "At 90 kt groundspeed you cover 1½ NM per minute. A 550 ft/min climb gives about 367 ft per NM. Higher groundspeed means less height gained before the ridge. Allow a safety margin.", 2]
  ],
  "vs1/va": [
    ["gl2/catlim", "What happens if I pull hard just above maneuvering speed?", "A sharp pull can overload the airplane before the wing stalls. In this model, move the Load factor slider past +3.8 g at 110 KCAS. Select a lighter weight and watch the stall curve meet the limit at a lower speed.", 1, {"preset":"cruise"}]
  ],
  "vs1/approach": [
    ["fl8/stab", "If my aiming point stays still, why might I land long?", "The aiming point shows where the current path would meet the ground. The roundout bends that path, and excess speed can stretch the float.", 1, {"startStep":2}]
  ],
  "vs1/table": [
    ["fl8/short", "Why can the published obstacle speed differ from the usual best-angle speed?", "Flaps change lift and drag. The short-field chart assumes a specific configuration and technique. Use the handbook speed for clearing the obstacle, which can differ from best angle with flaps up.", 1, {"startStep":2}]
  ],

  "gl3/forces": [
    ["gl3/drag", "How can the airplane need more thrust at both high and low speeds?", "Move the slider either way from minimum drag. At high speed parasite drag grows. In slow level flight the wing needs a greater angle of attack to support the same weight, increasing induced drag."],
    ["gl3/lift", "What happens to the air as the wing produces lift?", "Watch the flow leaving the wing as you raise the angle of attack a few degrees. The wing turns air downward. The pressure forces that push air down also push the wing up."]
  ],
  "gl3/lift": [
    ["fl3/stall", "How could the same airplane stall at two different speeds?", "In a steep, coordinated level turn the wing must produce more lift. It reaches its critical angle of attack at a higher speed than in straight, level flight.", 1, {bank:60}],
    ["gl3/plan", "Why might one part of the wing stall before another?", "Wing twist can reduce angle of attack toward the tip. Here the root is at 17° and the tip at 14°. Only the root exceeds this model’s 16° critical angle.", 2]
  ],
  "gl3/newton": [
    ["gl3/vortex", "Where does the air go at the end of a lifting wing?", "Look at the two rotating wakes from behind. Air curls around each tip from the higher-pressure underside toward the upper surface. Set the crosswind to zero and compare the rotation on the two sides.", 1, {mode:"xw"}]
  ],
  "gl3/drag": [
    ["gl3/ge", "Why does the airplane seem to float just above the runway?", "Close to the ground, the wing produces less induced drag for the same lift. Extra speed can take longer to bleed away."],
    ["gl5/cruise", "Why are the speeds for least drag and least power different?", "Power required is drag times true airspeed. Move from Least drag toward Least power. At first, speed falls enough to outweigh the small rise in drag. Slow farther and rising drag wins."],
    ["fl3/slow", "What has to change to hold altitude as I slow down?", "At a lower speed the wing needs a higher angle of attack to support the same weight. The demonstration holds speed fixed. Raise the angle through 16° to see why lift has a limit.", 1, {angle:12}]
  ],
  "gl3/climb": [
    ["gl5/speeds", "How can the slower airplane be higher over the trees?", "Compare the climbs at 1 NM. In still air, best angle gains the most height per mile, so the slower airplane crosses 75 ft higher here. Give both a full minute and best rate wins instead."]
  ],
  "gl3/vortex": [
    ["wx3/wake", "How can a light crosswind keep a vortex over the runway?", "A vortex near the ground tends to move outward. A light crosswind can cancel that motion on the upwind side and leave the vortex near the runway.", 1, {mode:"xw"}]
  ],
  "gl3/load": [
    ["fl9/forces", "Why does stall speed increase in a steep turn?", "At 60° of bank in a coordinated level turn, only half the lift points up. The wing must produce twice the lift. Multiply wings-level calibrated stall speed by √2 for an increase of about 41%.", 1, {bank:60}],
    ["gl3/lift", "Can I stall with the nose pointed down?", "Yes. A chord 2° below the horizon and a flight path 10° down give an 8° angle of attack. Steepening the descent increases that angle even with the nose fixed. Exceed the critical angle and the wing stalls.", 2, {chord:-2, path:-10}],
    ["gl2/catlim", "How can turbulence overload the airplane if I’m holding the yoke still?", "A vertical gust changes angle of attack before you move the controls. At high speed the added lift can be large. Compare the 4.2 g gust load with the 3.8 g limit here.", 1, {preset:"gust"}]
  ],
  "gl3/left": [
    ["fl4/exec", "Why does the nose want to swing left during a go-around?", "At low speed and high power the spiraling propeller wash strikes the left side of this trainer’s fin. It pushes the tail right and the nose left. Compare Slipstream with P-factor to see a second cause."]
  ],
  "gl3/stab": [
    ["gl5/shift", "Can swapping two passengers change how readily the nose returns after a gust?", "Yes. Select Swap seats and watch the center of gravity move aft with the heavier passenger. That usually weakens the airplane’s tendency to return to its trimmed angle of attack.", 2, {"pair":"a"}]
  ],
  "gl3/plan": [
    ["gl3/lift", "How can a wing make lift at zero angle of attack?", "At 0°, switch between Cambered and Symmetric. The cambered section still turns air downward and creates a pressure difference even with its chord aligned with the airflow. The symmetric section produces no lift here.", 1, {angle:0}]
  ],
  "gl3/ge": [
    ["fl8/soft", "Why stay close to the ground after lifting off from soft grass?", "Ground effect reduces induced drag, so the airplane can lift off before it has enough speed to climb away. Stay near the surface while accelerating to the climb speed in the soft-field procedure.", 1, {"startStep":2}]
  ],
  "gl3/atmo": [
    ["wx4/eff", "Why might the same runway feel shorter on a hot afternoon?", "In thinner air you need more true airspeed for the same indicated liftoff speed. A normally aspirated engine also produces less power. Select Hold this case, then raise Temperature and compare the total distances over 50 ft."],
    ["gl5/da", "Why does the airport seem higher on a hot afternoon?", "Its elevation stays the same. At the same pressure, warmer air is less dense. Raise Temperature and watch density altitude climb. The airplane performs more like it would at a higher airport."]
  ],
  "gl3/scn": [
    ["fl10/poweron", "Why can the stall margin shrink even if I hold the nose still?", "Angle of attack depends on the gap between the wing chord and the path through the air. Compare Climbing with Sinking. The chord stays at 12° while the path drops away from it."]
  ],

  "fl2/att": [
    ["gl2/secondary", "How does the trim tab take the pressure off my hand?", "Choose Nose up. On this trainer the tab moves down, and the airflow pushes it up. That helps hold the elevator up. Keep the attitude where you want it and trim until the back pressure eases."]
  ],
  "fl2/turn": [
    ["gl3/load", "What does holding altitude in a steep turn cost me?", "At 60° of bank, holding altitude in a coordinated turn takes 2 g and raises stall speed. Choose Ease to 1 G. Some stall margin returns, but there’s too little upward lift to stay level.", 1, {bank:60}]
  ],
  "fl2/climb": [
    ["gl13/vsi", "Why can the climb needle still point up after I level off?", "Air takes time to move through a calibrated opening in a conventional vertical speed indicator. At 12 seconds here the airplane is nearly level. Cross-check attitude and altitude before correcting again.", 1, {seconds:12}]
  ],
  "fl3/slow": [
    ["gl3/drag", "Why might I need more power to fly even slower without sinking?", "In this model, power required is lowest at 76 kt. Slow from 70 kt toward 60 kt. Induced drag rises so quickly that staying level takes more power even as speed falls.", 2, {u:70}]
  ],
  "fl3/stall": [
    ["gl3/lift", "Can the wing stall with the engine at full power?", "Yes. Exceeding the critical angle of attack stalls the wing at any power setting. Reduce that angle first to restore attached flow. Power can help regain speed.", 1, {angle:18}]
  ],
  "fl3/spin": [
    ["fl10/other", "Why can crossed controls be useful in a slip but dangerous in a skidding turn?", "Either can become dangerous near a stall. A sideslip can control drift and alignment. Forcing the nose around with inside rudder and pulling during an overshoot risks a spin. Go around if the approach is unstable."]
  ],
  "fl3/scn": [
    ["fl3/spin", "How can I tell a spin from a spiral dive?", "Compare Developed with Spiral dive. Both involve rotation and altitude loss. In a spin the wings are stalled and airspeed typically stays low. In a spiral the wings are flying and speed can build rapidly."]
  ]
};
