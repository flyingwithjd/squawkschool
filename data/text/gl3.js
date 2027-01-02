// GL3 lesson text
export default {
  sections: [
    { id: "forces", label: "The four forces · PHAK 4, 5", title: "The four forces in balance",
      body: `<p>Picture a Skyhawk cruising straight and level at a steady speed. In this model [[lift]] balances [[weight]], and [[thrust]] balances [[drag]]. The net force is zero, so the airplane keeps the same speed and direction. <span class="src">PHAK 5</span></p>
<p><strong>In a bank.</strong> Lift tilts with the wings and stays perpendicular to the [[relative wind]]. Weight still points straight down through the [[center of gravity]]. Drag opposes motion through the air. <span class="src">PHAK 5</span></p>
<p>Choose <strong>Add power</strong> and keep <strong>Hold altitude</strong> selected. Thrust grows first. As the airplane speeds up, drag catches up. Choose <strong>Hands off</strong> to see a different outcome from the same power change. Here the trimmed airplane settles into a climb near its original speed.</p>
<p><strong>Does a steady climb need more lift than weight?</strong> No. Lift rises briefly as you raise the nose to start the climb. Once the climb is steady, the FAA handbook says lift is, “for all practical purposes,” the same as in level flight at the same airspeed. Strictly, it is a little less. In a 10° climb with thrust along the flight path, a 2,000 lb airplane needs about 1,970 lb of lift, only 1.5% less than its weight. Lift balances the part of weight across the path. Thrust balances drag plus the 347 lb of weight pulling back along the path. <span class="src">PHAK 5 · AFH 4</span></p>`,
      viz: { type: "forces3d" },
      kdr: { k: "In this model of steady, straight-and-level cruise, lift balances weight and thrust balances drag.", d: "Add power to a trainer trimmed for level cruise. Compare holding altitude with leaving the controls alone in this example. Which response increases speed? Which increases altitude?", r: "A steady climb can have balanced forces, too. Check whether speed or direction is changing.", codes: ["PA.I.G.K1a"] } },
    { id: "lift", label: "Lift and angle of attack · PHAK 5", title: "Angle of attack and stalls",
      body: `<p>The [[angle of attack]] (AOA) is the angle between the [[chord line]], drawn in gold, and the oncoming air, or [[relative wind]], shown by the dashed line. <span class="src">PHAK 5</span></p>
<p>In this wind tunnel, hold airspeed, air density and wing shape fixed. Raise the angle to 16°. Lift reaches its peak. That’s the [[critical angle of attack]] for this example. Other wings can reach it at different angles.</p>
<p>Go one degree farther. Airflow separates over enough of the upper surface that lift drops. That’s a [[stall]]. Look at the dot on the graph. The wing still produces lift, just less than it did at the peak.</p>
<p><strong>Reading the curve.</strong> The <strong>lift coefficient</strong> is a number that tells you how much lift the wing produces for a given airspeed, air density and wing area. With those three held constant, doubling the coefficient doubles the lift. The peak of the curve marks the highest coefficient for that configuration.</p>
<p><strong>Try zero degrees.</strong> With the chord parallel to the airflow, a symmetric section produces no lift. A <strong>cambered</strong> section still turns air downward and produces lift at 0°. Both produce upward lift a few degrees higher. Some drawings claim the air over the top must rejoin the air underneath at the trailing edge. It doesn’t, and a longer path alone doesn’t explain lift. <span class="src">PHAK 4 · NASA Glenn, Bernoulli and Newton</span></p>
<p><strong>Now slow down.</strong> True airspeed is your speed through the surrounding air. Lift depends on the <em>square</em> of that speed. Cut the speed in half without changing the wing, angle of attack or air density and you get just a quarter of the lift. To stay level as you slow, you need a higher lift coefficient. You normally get it by increasing angle of attack. With each increase you use some of the margin to the critical angle.</p>`,
      viz: [{ type: "aoa" }, { type: "experiment", opts: { id: "angle" } }],
      body2: `<p><strong>Stalls in a turn.</strong> In a steeper level turn, the wing must produce more lift. At the same speed you’re closer to the critical AOA. A properly calibrated [[angle of attack indicator]] can show that shrinking margin even with the airspeed steady. <span class="src">PHAK 5-26–5-27 · PHAK 8-22–8-23</span></p>
<p>The 172S stall warning horn normally sounds 5 to 10 knots above the stall in all configurations. Respond to an unexpected warning by reducing angle of attack immediately. Pull too hard or too soon afterward and you can stall the wing again. <span class="src">C172S POH 4, 7 · AFH 5</span></p>
<p><strong>Draw two lines to find angle of attack.</strong> Pitch tells you where the nose points against the horizon. Angle of attack tells you how the wing meets the air. Draw one line along the wing chord and a second along the flight path through still air. Compare two steady conditions.</p>
<ul><li><strong>Slow descent.</strong> The chord points 3° above the horizon and the path slopes 4° below it. The two lines are 3° + 4° = 7° apart.</li>
<li><strong>Faster climb.</strong> The chord points 9° up and the path climbs at 4°. The angle between them is 9° − 4° = 5°.</li></ul>
<p>The climbing airplane holds its nose higher, yet its angle of attack is smaller. At the higher speed the wing makes the lift it needs with less angle. Measure from the flight path every time, because a high nose alone doesn’t tell you how close the wing is to a stall. Because of the wing’s angle of incidence, the chord and the fuselage point at slightly different angles. <span class="src">PHAK 5 · AFH 1</span></p>`,
      kdr: { k: "A wing stalls when its critical angle of attack is exceeded.", d: "In still air, sketch a chord 3° above the horizon and a 4° descent. Label the angle of attack.", r: "You can exceed the critical angle of attack while descending with the nose below the horizon.", codes: ["PA.VII.C.K1", "PA.VII.A.K1", "PA.VII.B.K1"] } },
    { id: "drag", label: "Drag · PHAK 5", title: "Parasite and induced drag",
      body: `<p>Imagine slowing from 120 kt in steady level flight with the same weight, configuration and air density. In this example total drag falls until you reach 100 kt. Keep slowing and it starts to <em>rise</em>. Two kinds of drag explain that.</p>
<ul><li>[[Parasite drag]] comes from pushing the airplane through the air. With the shape, configuration and air density fixed, doubling true airspeed roughly quadruples this drag.</li>
<li>[[Induced drag]] comes from making lift. To support the same weight as you slow, the wing needs a higher lift coefficient. Increasing angle of attack to get it raises induced drag. <span class="src">PHAK 5</span></li></ul>
<p>In this model the two contributions are equal at the lowest total drag. The wing is carrying the same load for the least drag, its best lift-to-drag ratio or [[L/D max]]. In a glide, that ratio gives the most distance per foot lost in still air. For maximum glide in still air, the Nav III 172S chart gives <strong>68 KIAS</strong> with flaps up and the propeller windmilling. <span class="src">172SPHAUS-04 p. 3-6, Fig 3-1</span></p>
<h3>Why can you need more thrust but less power?</h3>
<p>Power required is drag times true airspeed in steady level flight. Take the example airplane from 100 to 90 kt. Drag rises about 2%, so it takes a little more thrust to balance it. Multiply 1.02 times the old drag by 0.90 times the old speed. The airplane now needs about 92% of the original power. In this model, the minimum power occurs at about 76 kt, well below the 100 kt speed for minimum drag.</p>
<p>Below the speed for minimum power required, drag rises so sharply that <strong>slower takes more power</strong> to hold altitude. This is the [[region of reversed command]]. Raise the nose on a low, slow final without enough power and the sink can get worse. <span class="src">PHAK 11</span></p>`,
      viz: [{ type: "dragcurve" }, { type: "experiment", opts: { id: "power" } }],
      body2: `<h3>Would you rather go farther or stay up longer?</h3>
<p>In a steady glide through still air, watch both <strong>distance</strong> and <strong>time</strong>. Best glide covers the most miles for each foot lost. Minimum sink, usually a little slower, loses the fewest feet each minute. Gravity supplies the power to overcome drag. When that power requirement is lowest, so is the sink rate. <span class="src">AFH 3 · FAA · Best Glide Speed and Distance</span></p>
<p>[[Glide ratio]] is the distance you travel forward for each foot of height you lose. The 172S maximum glide chart gives about 1.5 NM per 1,000 ft in still air. That’s roughly 9,000 ft forward per 1,000 ft down, a glide ratio of about 9 to 1. From 3,000 ft you can cover about 4.5 NM. At 70 kt through the air, that slope works out to about 780 ft/min down and just under 4 minutes aloft. Minimum sink speed, a few knots slower, keeps you up a little longer and covers less distance. The 172S handbook publishes only the 68 KIAS best glide speed. <span class="src">AFH 3 · 172SPHAUS-04 Fig 3-1</span></p>
<h3>Where does parasite drag come from?</h3>
<p>On a walkaround, look for three places where airflow costs you speed. <span class="src">PHAK 5-6–5-7</span></p>
<ul><li><strong>At the wheel.</strong> A bare tire leaves a large wake. A streamlined wheel fairing reduces this [[form drag]] by changing the shape the air flows around.</li>
<li><strong>At the wing root.</strong> Airflows around the wing and fuselage meet and disturb each other. Blending the junction with a fairing reduces [[interference drag]].</li>
<li><strong>Across the skin.</strong> Even a smooth wing experiences [[skin friction drag]] as air moves over it. Surface roughness can increase that drag.</li></ul>
<h3>What happens right against the wing?</h3>
<p>Because air has [[viscosity]], the air touching the skin moves with it. In a thin [[boundary layer]] above the skin, the speed changes until it matches the outside flow. Smooth [[laminar flow]] has less skin friction. A turbulent layer mixes faster air down toward the skin, adding friction but helping the flow stay attached longer.</p>
<p>Imagine a rough strip of frost near the leading edge. It can disrupt that thin layer and cause earlier [[flow separation]]. Even a light coating can cost lift and add drag. Start with a clean wing. <span class="src">PHAK 4-2 · PHAK 5-46–5-47 · PHAK Ch 11</span></p>
<details class="worked"><summary>Why can slower and faster both cause buffet?</summary><p>On a high-altitude jet, slowing increases the angle of attack needed to support the weight. Speeding up can bring local airflow over the wing to the speed of sound. A shock wave can separate that flow. The gap between low-speed and high-speed buffet can shrink with altitude, weight and maneuvering load.</p><p>Mach compares true airspeed with the local speed of sound, which falls in colder air. High-speed designs may use powered controls or a movable stabilizer as control loads and pressure patterns change. In your trainer, fly by its marked limits and approved speeds. The FAA groups speeds as subsonic (below Mach 0.75), transonic (0.75 to 1.20), supersonic (1.20 to 5) and hypersonic (above 5). <span class="src">PHAK 5</span></p></details>
`,
      kdr: { k: "In level flight at the same weight and configuration, slowing reduces parasite drag but increases induced drag.", d: "As you slow from 100 to 90 kt in level flight, drag rises by 2%. Why does the power needed to hold altitude still fall?", r: "The curves use an imaginary airplane. After a power loss, check your airplane’s procedure for that phase of flight.", codes: ["PA.VII.A.K1"] } },
    { id: "load", label: "Stalls and load factor · PHAK 5", title: "Load factor and stall speed in turns",
      body: `<p>To hold altitude in a steady coordinated turn, tilt the lift <em>and</em> increase it. At 60° of bank only half points upward, so a 2,000 lb airplane needs 4,000 lb of lift. Dividing lift by weight gives the [[load factor]], 2 G here. At other bank angles, divide 1 by the cosine of the bank for this level turn. <span class="src">PHAK 5</span></p>
<p><strong>Stalls at any speed.</strong> A hard pull can take the wing to its critical angle of attack well above its usual stall speed. An abrupt input can also overload the airplane. <span class="src">PHAK 5</span></p>
<p>At the same weight and configuration, stall speed rises with the square root of load factor. Double the load and the speed rises about 41%. Do this math with calibrated airspeed (KCAS), which corrects the indicated airspeed (KIAS) on the dial for instrument and position errors. The 172S stall chart gives a wings-level stall at 53 KCAS at 2,550 lb with flaps up and power off. In a steady, coordinated 60° level turn, 53 × √2 gives about 75 KCAS. The indicator reads differently. Wings level, that same stall shows about 48 KIAS. For a steep turn, read the indicated speed from the chart for your airplane, because 172S chart editions disagree on it even though they list the same KCAS. <span class="src">172SPHAUS-04 · Fig 5-3</span></p>
<p>Ease the pull at 60° until lift equals weight, a load of 1 G. Stall speed drops back to its wings-level value, but only half the weight is supported and the airplane starts to accelerate downward. Bank predicts load factor only while you hold altitude.</p>`,
      viz: { type: "loadfactor" },
      body2: `<h3>Which force turns the airplane?</h3>
<p>Picture a steady, coordinated left turn in still air. Seen from the ground, the horizontal part of lift points left, toward the center of the turn. It provides the [[centripetal force]] that bends the flight path.</p>
<p>Now ride along. Your inertia tends to carry you straight ahead. In the turning cockpit, we describe that as an apparent outward pull to the right, called [[centrifugal force]]. With the turn coordinated, that apparent pull and gravity combine straight down into the seat. You feel heavier and the ball stays centered. <span class="src">PHAK 5-22–5-24 · FAA Glider Flying Handbook 3</span></p>
<h3>What does that extra load mean?</h3>
<p>Maneuvering speed ties this together. [[Maneuvering speed]] (VA) marks where the stall curve meets the limit load factor, the most load the structure is designed to carry without damage. For a normal-category trainer that limit is 3.8 G. Above it, one abrupt pull can overload the structure before a stall. Even below it, avoid abrupt reversals and combined full inputs. <span class="src">PHAK 5 · POH 2</span></p>
<p><strong>A lighter airplane has a lower VA.</strong> A pull that produces 4,000 lb of lift gives 2 G at 2,000 lb but only 1.6 G at 2,500 lb. The lighter airplane reaches the same load factor with less lift. Use the handbook value for your weight. In the example 172S, normal-category VA falls from 105 KIAS at 2,550 lb to 90 KIAS at 1,900 lb. <span class="src">C172S POH 2 · PHAK 5</span></p>
<p><strong>Weight adds to it.</strong> A heavier airplane has a higher wings-level stall speed, and the same multiplier applies on top of that. <span class="src">PHAK 5, 11</span></p>`,
      kdr: { k: "In a steady, coordinated level turn, more bank requires more lift and raises stall speed.", d: "At 60° of bank only half the lift points up. How much of a 2,000 lb airplane’s weight does that support with 4,000 lb of lift? What about 2,000 lb of lift?", r: "If you pull harder while skidding through a turn, you can stall and enter a spin with little height to recover.", codes: ["PA.VII.C.K1"] } },
    { id: "left", label: "Left-turning tendencies · PHAK 5", title: "Left-turning tendencies",
      body: `<p>At high power and low speed, a 172’s nose swings left and the left wing tends to drop. The wing dropping is <strong>roll</strong>. The nose swinging is <strong>yaw</strong>. These effects assume the propeller turning clockwise as seen from the 172’s cockpit. <span class="src">PHAK 5</span></p>`,
      viz: { type: "leftturn" },
      body2: `<h3>Which effects roll the airplane and which yaw it?</h3>
<p><strong>Torque</strong> tends to roll the airplane left. On the ground that can put more load on the left wheel, adding drag on that side.</p>
<p><strong>Spiraling slipstream</strong> strikes the left side of the vertical fin. The tail moves right and the nose yaws left. At low forward speed and high propeller RPM that spiral wraps tightly around the fuselage. As the airplane accelerates, it stretches aft.</p>
<p><strong>P-factor</strong> is unequal thrust. Tilt the propeller axis up relative to the oncoming air. The descending blade on the right now takes a bigger bite of air than the blade rising on the left. Its extra thrust pulls the right side ahead and the nose left. Line up the axis with the air and this effect fades.</p>
<p><strong>Gyroscopic precession</strong> appears when you tilt the spinning disc. A tailwheel airplane raising its tail pushes the top of the disc forward. The response appears a quarter turn ahead in the direction of rotation, on the pilot’s right. That side moves forward, yawing the nose left. Raising the tail faster increases that moment. Lowering it reverses the moment. <span class="src">PHAK 5</span></p>
<h3>Correcting for it</h3>
<p>Use the runway or another outside reference. Correct the unwanted left yaw with right rudder as needed and use coordinated aileron to control bank. Adjust as the pitch, power and airspeed change. A fixed amount of rudder will rarely fit the whole climb. <span class="src">AFH 9</span></p>`,
      kdr: { k: "In a 172, torque tends to drop the left wing. Spiraling slipstream can swing the nose left.", d: "Sketch the 172 from above. Which way does the tail move when slipstream hits the fin’s left side?", r: "As the airplane accelerates, the same rudder pressure can overcorrect the yaw.", codes: ["PA.IV.C.K6"] } },
    { id: "stab", label: "CG, dihedral and keel effect · PHAK 5", title: "Stability in pitch, roll and yaw",
      body: `<p>Imagine a trimmed trainer. A gust nudges the nose up. If it initially tends to pitch back toward trim on its own, it has positive [[static stability]]. If there’s no initial tendency either way it’s neutral. A tendency to move farther from trim is negative. Watch the next few swings. If each gets smaller, you’re seeing positive [[dynamic stability]]. If they grow, dynamic stability is negative. A first swing toward trim can still be followed by larger swings.</p>
<p>Pitch takes place about the <strong>center of gravity</strong> (CG). In this model the wing lifts just behind the CG, tending to lower the nose. Farther back, the tail pushes down and tends to raise the nose. Each turning effect is a [[moment]]. Multiply the force by the perpendicular distance from the CG to its line of action, the [[moment arm]]. A small force on a long arm can balance a much larger one on a short arm.</p>
<p>In the level-flight model, a 1,950 lb trainer with its CG at the forward limit needs about 164 lb of downward force at the tail. The wing must carry 1,950 + 164 = 2,114 lb. At the aft limit, the tail pushes down with only 34 lb, so the wing carries 1,984 lb.</p>
<p>Now picture a gust that raises the nose. In this example the nose settles back toward trim more quickly with the CG forward. The tendency to recover in pitch is [[longitudinal stability]]. <span class="src">PHAK 5-13–5-17</span></p>
<h3>What changes when the bag moves aft?</h3>
<p>Moving a bag aft shifts the CG aft without changing total weight. On a loading sheet, arms are measured from a fixed reference called the datum, so a 20 lb bag moved 30 inches aft adds 20 × 30 = 600 lb-in of moment. You’ll work these out in <a href="/lesson/gl5/shift">shifting weight</a>. <span class="src">PHAK 10</span></p>
<p>With the CG closer to the point where wing lift acts, the wing has less leverage to lower the nose. A smaller tail force can balance it. Imagine 10 lb pushing down at a perpendicular distance of 15 ft. That gives 150 lb-ft of nose-up moment, the same as 30 lb at 5 ft.</p>
<p>Less tail downforce means less lift required from the wing. That can lower stall speed slightly, though a handbook may show the same rounded value for both CG limits. Moving the CG aft also reduces the restoring tendency in pitch. A lower stall speed alone says little about how easy recovery will be. <span class="src">PHAK 5 · C172S POH 5</span></p>`,
      viz: [{ type: "stability" }, { type: "experiment", opts: { id: "keel" } }],
      body2: `<h3>What if a gust drops the left wing?</h3>
<p>Picture the airplane beginning a [[sideslip]] to the left. The airflow now meets it partly from the left. Three effects can help lift the low wing. This tendency to correct a roll about the nose-to-tail axis is [[lateral stability]].</p>
<ul><li><strong>[[Keel effect]].</strong> On a high-wing trainer, much of the side area can sit above the CG. Air pushing that area to the right rolls the airplane right, raising the left wing. Where the weight sits matters because it sets the CG.</li>
<li><strong>[[Dihedral]].</strong> The wingtips sit higher than the roots. In the slip, the left wing meets the flow at a higher angle of attack than the right, so it tends to make more lift.</li>
<li><strong>[[Sweepback]].</strong> On a swept wing, the left wing meets that same airflow more squarely, which also tends to raise it.</li></ul>
<h3>Which way does the nose go?</h3>
<p>The vertical fin sits <em>behind</em> the CG. That same airflow pushes the tail right and yaws the nose <em>left</em> into the relative wind. That’s [[directional stability]] about the vertical axis. One gust can produce a right roll and a left yaw at the same time. <span class="src">PHAK 5-17–5-20 · Figs. 5-31, 5-32</span></p>
<div data-sideslip></div>
<p><strong>It won’t always level itself.</strong> If the nose turns into the slip faster than the wings level, the bank can steepen into a descending turn. That’s [[spiral instability]]. A repeating side-to-side swing in yaw and roll is called [[Dutch roll]]. <span class="src">PHAK 5-20</span></p>
`,
      kdr: { k: "Moving the CG aft weakens the trainer’s tendency to pitch back toward trim after a gust.", d: "Predict the roll from a rightward push above the CG and the yaw from one behind it.", r: "Loading beyond the aft CG limit can hinder stall recovery and make spin recovery impossible.", codes: ["PA.I.F.K1"] } },
    { id: "ge", label: "Ground effect · PHAK 5", title: "Ground effect",
      body: `<p>Close to the surface, the ground interferes with the wing’s downwash and vortices. With less downwash the lift force tilts back less, so the wing produces the same lift with <strong>less induced drag</strong>. This is ground effect. <span class="src">PHAK 5</span></p>
<p>Use <strong>wing height</strong> above the surface. A 36 ft span puts the wing at one-quarter span when it is 9 ft up. The handbook example shows induced drag reduced by roughly a quarter there. At a tenth of a span, or 3.6 ft in this example, it’s reduced by nearly half. Only the induced part of drag changes by that percentage.</p>
<h3>What does that feel like from the cockpit?</h3>
<p>On a soft-field takeoff the airplane may fly very near the surface before it can sustain a climb. Stay in ground effect until you reach at least best angle of climb speed. As you climb out, induced drag returns, the wing needs more angle of attack, the nose tends to pitch up and indicated airspeed increases. <span class="src">AFH 6 · PHAK 5</span></p>
<p>On landing the same reduction in drag can prolong a <strong>float</strong>. If you cross the threshold fast, grass or pavement passes beneath you while you wait for that speed to bleed off. Go around early if you can’t touch down with enough runway left to stop. Forcing the nose down risks a bounce or a nosewheel-first touchdown. <span class="src">AFH 9</span></p>`,
      viz: { type: "groundeffect" },
      kdr: { k: "Close to the runway, less downwash means less induced drag for the same lift.", d: "A wing with a 36 ft span is 9 ft above the runway. What fraction of the span is that? Explain why extra speed prolongs float.", r: "Lifting off too slowly can leave you unable to climb out of ground effect.", codes: ["PA.IV.C.K4"] } },
    { id: "scn", label: "Flight decisions", title: "Stall and load decisions",
      body: `<p>Before you move a control, picture what you’re asking the wing to do.</p>`,
      viz: { type: "scenario", opts: { set: "gl3" } },
      kdr: { k: "An unstable turn to final calls for a go-around. Pulling harder costs stall margin.", d: "A tailwind on base carries you past final. Why would extra inside rudder make a stall especially dangerous?", r: "Even the green arc can include speeds above the handbook’s rough-air recommendation for your current weight.", codes: ["PA.V.A.R5", "PA.VII.B.R5", "PA.VII.A.R4", "PA.I.F.R2"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "forces": {
    question: "If thrust exactly matches drag, why doesn’t the airplane slow to a stop?",
    why: "Nothing is slowing it down. With thrust equal to drag there is no net force, and it takes a net force to change speed. In straight, level cruise the propeller replaces the energy lost to drag, so both forces can be large while acceleration is zero.",
    change: "What if you cut the power and keep the same airspeed in a glide?",
    answer: "The flight path now slopes down. Part of the airplane’s weight acts along that path to balance drag. The airplane spends altitude to keep its speed.",
    find: "thrust equals drag,balanced forces,constant speed cruise,why keep moving",
    source: "PHAK 4, 5",
  },
  "lift": {
    question: "You’re pointing the nose downhill in a dive and pull back hard. How could the wing stall before the nose comes up?",
    why: "The nose can swing up faster than the flight path bends. That opens the angle between the chord and the relative wind, and it can reach the critical angle while you’re still descending.",
    change: "Two airplanes show the same pitch attitude. One flies level and one descends steeply. With the same wing setting, which has the greater angle of attack?",
    answer: "The descending airplane. Its flight path points farther below its nose. With the same pitch and wing incidence, the greater gap means a larger angle of attack.",
    find: "nose down stall,can you stall at any speed,stall in a dive,pitch vs angle of attack,critical aoa",
    source: "PHAK 5 · AFH 5",
  },
  "newton": {
    question: "Does pressure make lift, or does turning air downward make lift?",
    why: "Both describe the same lift. Pressure differences act on the wing, and the wing pushes air downward. Measuring the air’s change in momentum accounts for the same reaction on the wing, so counting both as separate lifts would double the result.",
    change: "A drawing shows two air particles parting at the leading edge. Must they meet again at the trailing edge?",
    answer: "No. Nothing ties their travel times together. A longer route over the top by itself cannot explain the speed difference. Look at how the whole flow turns and how pressure changes around the wing.",
    find: "bernoulli vs newton,equal transit time,air molecules meet,lift pressure,downwash,how wings make lift,lift production,where lift comes from,pressure distribution",
    source: "PHAK 4, 5",
  },
  "drag": {
    initial: {speed:62}, lessonStart: true,
    question: "You’re holding altitude in slow flight. You slow down a little more and have to add power. Why?",
    why: "Induced drag is climbing fast. To hold the same load at lower speed, the wing needs a higher angle of attack. Far enough down the slow side, that added drag outweighs the drop in parasite drag, so you need more power.",
    change: "You slow down from fast cruise while holding altitude. Does required power rise immediately?",
    answer: "Usually it falls at first. Parasite drag falls quickly as speed drops. The reversal comes below the speed for minimum power, which is slower than the speed for minimum drag in this propeller example.",
    find: "region of reversed command,behind the power curve,back side of power curve,slow flight power,minimum drag vs minimum power",
    source: "PHAK 5, 11",
  },
  "climb": {
    question: "This airplane needs 250 lb of thrust to fly level. Why does it need more to hold the same speed in a steady climb?",
    why: "Part of its weight now pulls back along the flight path. Thrust has to balance that downhill pull as well as drag. In a 10° climb the extra pull is about 17% of the weight, or 347 lb here.",
    change: "You settle into a straight climb with steady airspeed and a steady climb angle. Is there still a net force pulling you forward?",
    answer: "No. The velocity is constant. Along the flight path, thrust must now balance drag and the downhill component of weight. The excess power goes into altitude.",
    find: "energy trade,zoom climb,excess thrust,lift in a climb,constant airspeed climb,climb force balance",
    source: "PHAK 5, 11",
  },
  "vortex": {
    initial: {mode:"xw"}, lessonStart: true,
    question: "A jet has just landed. Two tubes of spinning air trail from its wings. How can a light crosswind keep one of them over your runway?",
    why: "It cancels the vortex’s outward drift. Near the ground the two vortices spread apart at 2 or 3 knots. A light crosswind opposes the upwind vortex and can hold it over the pavement, while pushing the other one toward a parallel runway.",
    change: "The wind is now from the right. Which vortex could linger on the runway?",
    answer: "The right, upwind vortex. Wind blowing left opposes its motion to the right. Position is uncertain, so allow spacing and stay clear of the wake path.",
    find: "upwind vortex,quartering tailwind,wake drift,wake crosswind,light crosswind wake",
    source: "PHAK 5 · AIM 7-4",
  },
  "load": {
    initial: {bank:60}, lessonStart: true,
    question: "For a 2,550 lb 172S with flaps up and power off, the wings-level stall speed is 53 KCAS. Why does it rise to about 75 KCAS in a steady, coordinated 60° level turn?",
    why: "The wing must make twice as much lift. At 60° of bank only half the lift points up. At the critical angle of attack, twice the lift takes twice the dynamic pressure. Dynamic pressure rises with speed squared, so multiply calibrated stall speed by √2: 53 × 1.414 is about 75 knots.",
    change: "Keep the same 60° bank but ease the pull from 2 G to 1 G. What happens to stall speed? Can you still hold altitude?",
    answer: "It returns to about 53 knots calibrated at the same weight and configuration. At 1 G the tilted lift can no longer hold altitude. The 2 G result depended on holding a level turn.",
    find: "accelerated stall,bank angle stall speed,load factor stall speed,square root,two g,60 degree steep turn,altitude loss in a turn,steep turns,wing loading in turns",
    source: "PHAK 5 · POH 5",
  },
  "left": {
    initial: {mode:"pf"},
    question: "At high power and low speed, the nose of a 172S swings left. What does the propeller’s airflow have to do with it?",
    why: "The spiraling slipstream strikes the left side of the vertical fin. That pushes the tail right and yaws the nose left. P-factor adds to it when the nose is high: the descending blade on the right makes more thrust than the rising blade on the left.",
    change: "If the propeller axis lines up with the oncoming air, will every left-turning tendency disappear?",
    answer: "No. The blade asymmetry from that angle decreases, but spiraling slipstream can still push the vertical tail sideways. Watch the actual yaw and keep the airplane coordinated.",
    find: "asymmetric blade effect,p factor,why right rudder,propeller left turning,spiraling slipstream,pulling left on takeoff",
    source: "PHAK 5",
  },
  "stab": {
    lessonStart: true,
    initial: {cg:0},
    question: "This 1,950 lb trainer is flying level. With the balance point at the forward limit, the tail pushes down with about 164 lb of force. How much lift do the wings have to make?",
    why: "About 2,114 lb. The wings support the airplane and also offset the downward push of the tail: 1,950 + 164. The wings lift just behind the center of gravity, tending to tip the nose down, and the tail’s downward push balances that.",
    change: "If the airplane is trimmed hands-off, does that prove it will return to its original attitude after a gust?",
    answer: "No. Trim lets you hold the current condition without steady pressure on the controls. After a gust, watch which way the nose first tends to move. That tells you about static stability. Whether each swing gets smaller, stays the same or grows tells you about dynamic stability.",
    find: "trim vs stability,wing lifts more than weight,center of gravity pivot,why tail downforce,static vs dynamic stability,aft cg control",
    source: "PHAK 5, 10 · POH 6",
  },
  "plan": {
    question: "You stretch this rectangular wing from 36 to 54 ft without adding area. What happens to its shape and its induced drag?",
    why: "The chord shrinks and induced drag falls. Chord goes from 4.5 to 3 ft and aspect ratio from 8 to 18. Spreading the same lift across a longer span reduces downwash and the rearward tilt of the lift force.",
    change: "At the same lift, speed, air density and span efficiency, going from a 36 ft to a 54 ft span cuts induced drag by 56%. Would the whole airplane have 56% less drag?",
    answer: "No. The comparison holds lift, airspeed, air density and span efficiency fixed. It only covers the drag from making lift. The fuselage, landing gear and wing surfaces still contribute parasite drag.",
    find: "aspect ratio,wing area,span squared,chord,induced drag,downwash,long wings,short wings",
    source: "PHAK 5",
  },
  "plan/2": {
    question: "Why design a wing so its root can stall before its tip?",
    why: "To keep some roll control as the stall begins. The ailerons sit near the tips, so if the root stalls first the outer wing still has attached flow. Twisting the tips to a lower angle of incidence helps that happen.",
    change: "What if a wingtip is already close to stalling and its aileron moves down?",
    answer: "It asks that section for more lift and can worsen separation. A roll command can be weak or even aggravate a wing drop. Reducing the wing’s angle of attack is fundamental to recovery.",
    find: "wing twist,washout,tip stall,root stall,aileron effectiveness",
    source: "PHAK 5 · AFH 5",
  },
  "ge": {
    question: "Why might the airplane lift off and then refuse to climb?",
    why: "It lifted off too slowly, relying on ground effect. Very near the runway the wing makes less induced drag for the same lift. As the airplane climbs out, that drag returns and there isn’t enough excess power to keep climbing.",
    change: "What if you arrive over the runway a little fast instead?",
    answer: "The same drag reduction now slows the loss of airspeed. The airplane can float down the runway and consume stopping distance. Reassess the landing while a go-around is still available.",
    find: "float,early liftoff,stuck in ground effect,induced drag near runway",
    source: "PHAK 5 · AFH 6, 9",
  },
  "atmo": {
    question: "If the oxygen percentage stays about the same, why does a hot, high airport hurt performance?",
    why: "The air is thinner, so fewer molecules fit into each cubic foot. The engine takes in less oxygen per stroke, the propeller has less air to push, and the wing needs more true airspeed to reach the same indicated liftoff speed.",
    change: "Same runway and pressure altitude, but the morning is much cooler. What changes?",
    answer: "Air density increases. The airplane typically reaches flying speed in less runway and climbs better. Use the actual weight, temperature and pressure altitude in the performance charts.",
    find: "oxygen percentage,density vs altitude,hot and high,takeoff true airspeed",
    source: "PHAK 4, 11",
  },
  "lift/2": {
    initial: {path:-6},
    question: "In still air the wing chord points 4° above the horizon while the flight path slopes 6° below it. What’s the angle of attack?",
    why: "It’s 10°. Draw the horizon between the two lines. From the flight path up to the horizon is 6°. From the horizon up to the chord is another 4°. Add them to get the angle between the chord and the oncoming air.",
    change: "The chord stays 4° above the horizon, but now you’re climbing at 2° through still air. What’s the angle of attack?",
    answer: "It drops to 2°. Both lines are above the horizon, so the difference is 4° minus 2°. Use the path through the air, especially if the air is moving.",
    find: "flight path angle,relative wind,wing chord,angle of attack calculation",
    source: "PHAK 5",
  },
  "stab/2": {
    question: "How can the same sideways push roll an airplane either way?",
    why: "It depends on whether the push acts above or below the center of gravity. A push to the right above the CG tips the top of the airplane right. The same push below the CG tips the bottom right and rolls the airplane left.",
    change: "What if the sideways force acts right through the center of gravity?",
    answer: "There is no rolling moment from that force. The sideways push remains, but its lever arm is zero. Wing dihedral and other effects can still influence the actual roll.",
    find: "keel effect,side area above cg,sideslip stability,lateral stability,rolling moment,keel vs dihedral,vertical tail in a sideslip,weather vane effect,tail lines up with relative wind",
    source: "PHAK 5",
  },
  "drag/2": {
    question: "In level flight you slow from 100 to 90 kt and drag rises 2%. How can the airplane need less power?",
    why: "Power required is drag times speed, and speed fell more than drag rose. Here 1.02 × 0.90 gives about 92% of the previous power. That’s why the bottom of the power curve sits left of minimum drag.",
    change: "What changes if you slow below the minimum power speed in level flight?",
    answer: "The increase in induced drag now outweighs the speed decrease. Holding altitude at this lower speed requires more power. In the example the minimum drag occurs at 100 kt and the minimum power at about 76 kt.",
    find: "power vs thrust,power required curve,minimum power speed,drag polar",
    source: "PHAK 5, 11",
  },
  "atmo/2": {
    question: "On a hot afternoon at a 5,000 ft airport, what does a density altitude of about 7,600 ft tell you?",
    why: "The airplane will perform as if it were at about 7,600 ft on a standard day. Heat spreads the air out, so it matches the density found much higher in the standard atmosphere, even though the runway hasn’t moved.",
    change: "If density altitude rises 2,000 feet between morning and afternoon, what happened to pressure altitude?",
    answer: "Nothing, as long as the air pressure held steady. Pressure altitude depends only on pressure. The rise came from warmer air.",
    find: "density altitude vs elevation,high density altitude,pressure altitude temperature",
    source: "PHAK 4, 11",
  },
  "newton/2": {
    question: "Both surfaces of this wing curve. How can a wing like that have zero camber?",
    why: "By having upper and lower surfaces that mirror each other. Select Symmetric and move the blue dot. Every point halfway between the surfaces lands on the straight chord. On the Cambered section those halfway points sit above the chord.",
    change: "A symmetric wing section makes no lift at zero angle of attack. Can you make it lift without changing its shape?",
    answer: "Yes. Give the symmetric section a small positive angle of attack. It now turns the air downward and the air pushes the wing upward. The shape stays the same.",
    find: "airfoil section, mean camber line, chord vs camber, symmetric airfoil, can a flat wing make lift",
    source: "PHAK 4, 5 · NASA Glenn, Wing Geometry",
  },
};
