// GL3 lesson text
export default {
  sections: [
    { id: "forces", label: "The four forces · PHAK 4, 5", title: "Four forces, one balance",
      body: `<p>Picture a Skyhawk cruising straight and level at a steady speed. <strong>Which two arrows should match?</strong> [[Lift]] balances [[weight]], and [[thrust]] balances [[drag]]. The airplane can keep moving even though the forces add up to zero. <span class="src">PHAK 5</span></p>
<p>Choose <strong>Add power</strong> and keep <strong>Hold altitude</strong> selected. Watch thrust grow first. As the airplane speeds up, drag catches up. Now choose <strong>Hands off</strong> to see how the same power change can lead to a climb in this example.</p>
<p>In a straight, steady climb, the forces still add up to zero. This time lift is tilted and part of the weight acts back along the flight path. Thrust has to balance drag <em>and</em> that part of the weight. <span class="src">PHAK 5</span></p>
<p><strong>Can an airplane climb with less lift than weight?</strong> In a steady, straight climb with thrust along the flight path, lift balances the part of weight perpendicular to that path. Thrust balances drag plus the part of weight acting downhill. At a 30° climb angle in this idealized example, that downhill component is half the airplane’s weight. Speed can stay constant even while altitude increases. <span class="src">PHAK 5</span></p>`,
      viz: { type: "forces3d" },
      kdr: { k: "The four forces and how they balance in steady flight.", d: "Use pitch and power together to change speed or altitude.", r: "Pitch without power trades airspeed for altitude, toward the stall.", codes: ["PA.I.G.K1a"] } },
    { id: "lift", label: "Lift and angle of attack · PHAK 5", title: "Angle of attack makes lift",
      body: `<p>[[Angle of attack]] is the angle between the wing's [[chord line]] and the [[relative wind]], the airflow meeting the wing. It is not the pitch attitude: a wing can be at a high AOA with the nose level, for example when slow or heavily loaded. <span class="src">PHAK 5</span></p>
<p>Air flowing over the curved upper surface speeds up and its pressure drops ([[Bernoulli's principle]]). The wing also turns the airflow downward, and the reaction pushes the wing up (Newton's third law). Both describe the same lift. <span class="src">PHAK 4</span></p>
<p>Lift grows with AOA up to the peak lift coefficient. It also depends on air density, wing area and the square of true airspeed. The page on the standard atmosphere explains what sets that density. Slow down and you need more AOA for the same lift. Past the [[critical angle of attack]], enough airflow separates from the wing that the lift coefficient drops. That’s a [[stall]]. In the 172S a pneumatic stall warning horn sounds 5 to 10 knots above the stall in all configurations. <span class="src">POH 4, 7</span></p>`,
      viz: [{ type: "aoa" }, { type: "experiment", opts: { id: "angle" } }],
      body2: `<p><strong>Why can a stall warning surprise you in a turn?</strong> In a steeper level turn, the wing must produce more lift. At the same speed you’re closer to the critical AOA. A properly calibrated [[angle of attack indicator]] can show that shrinking margin even with the airspeed steady. <span class="src">PHAK 5-26–5-27 · 8-22–8-23</span></p>
<p>At the first unexpected indication of a stall, reduce the angle of attack. A nose drop by itself doesn’t tell you the wing has recovered. Pull too hard or too soon and you can stall it again. Allow room to recover. <span class="src">AFH 5</span></p>
<p><strong>Draw two lines in the flare.</strong> One follows the chord. The other follows the airplane’s motion through the air. At 3° chord-up with a 4° descent through still air, the angle between them is about 7°. Raising the chord to 5° as the path levels leaves about 5°. More nose-up and less angle of attack can occur together. The wing’s mounting angle means the chord and the airplane’s pitch reference can differ.</p><p>A symmetric airfoil can produce lift at a positive angle of attack. Follow the change from undisturbed upstream flow to the downward-moving wake and the pressure distribution around the airfoil. The air above and below has no appointment to meet at the trailing edge. <span class="src">PHAK 4 · NASA Glenn, Bernoulli and Newton</span></p>`,
      kdr: { k: "AOA vs pitch; what lift depends on; the critical AOA.", d: "Feel AOA rise as you slow: more back pressure, quieter air, stall horn.", r: "A stall can happen at any airspeed or attitude.", codes: ["PA.VII.C.K1"] } },
    { id: "drag", label: "Drag · PHAK 5", title: "Parasite and induced drag",
      body: `<p>In steady level flight, [[parasite drag]] dominates at high speed. With the same configuration and air density it grows roughly with the square of airspeed. [[Induced drag]] is the cost of making lift. It dominates at low speed, when you need more angle of attack to hold altitude. <span class="src">PHAK 5</span></p>
<p>Add them and total drag has a minimum where the two are equal. That point is [[L/D max]]: the most lift for the least drag. Flying near it gives the best glide (68 KIAS in the 172S). <span class="src">POH 3</span></p>
<p>Below that speed, slowing down <em>increases</em> drag, so holding altitude takes more thrust. Slow further, below the speed for minimum power required, and you are in the [[region of reversed command]]: a lower airspeed needs a <em>higher</em> power setting to hold altitude. It matters in slow flight and on a low, slow final. <span class="src">PHAK 11</span></p>`,
      viz: [{ type: "dragcurve" }, { type: "experiment", opts: { id: "power" } }],
      body2: `<h3>Would you rather go farther or stay up longer?</h3>
<p>In a steady glide through still air, watch both <strong>distance</strong> and <strong>time</strong>. Best glide covers the most miles for each foot lost. Minimum sink, usually a little slower, loses the fewest feet each minute. Gravity supplies the power to overcome drag. When that power requirement is lowest, so is the sink rate. <span class="src">FAA · Best Glide Speed and Distance</span></p>
<p>Suppose one glide loses 600 ft/min at 72 kt horizontally and another loses 560 ft/min at 60 kt. From 1,200 ft above a field the first lasts 2 minutes and covers 2.4 NM. The second lasts about 2 minutes 9 seconds but covers only 2.1 NM. These are example numbers. Use your airplane’s published procedure after a power loss.</p>
<h3>Where does parasite drag come from?</h3>
<p>On a walkaround, look for three places where airflow costs you speed. <span class="src">PHAK 5-6–5-7</span></p>
<ul><li><strong>At the wheel.</strong> A bare tire leaves a large wake. A streamlined wheel fairing reduces this [[form drag]] by changing the shape the air flows around.</li>
<li><strong>At the wing root.</strong> Airflows around the wing and fuselage meet and disturb each other. Blending the junction with a fairing reduces [[interference drag]].</li>
<li><strong>Across the skin.</strong> Even a smooth wing experiences [[skin friction drag]] as air moves over it. Surface roughness can increase that drag.</li></ul>
<h3>What happens right against the wing?</h3>
<p>Because air has [[viscosity]], the air touching the skin moves with it. In a thin [[boundary layer]] above the skin, the speed changes until it matches the outside flow. Smooth [[laminar flow]] has less skin friction. A turbulent layer mixes faster air down toward the skin, adding friction but helping the flow stay attached longer.</p>
<p>Imagine a rough strip of frost near the leading edge. It can disrupt that thin layer and cause earlier [[flow separation]]. Even a light coating can cost lift and add drag. Start with a clean wing. <span class="src">PHAK 4-2 · 5-46–5-47 · 11</span></p>
<details class="worked"><summary>Why can slower and faster both cause buffet?</summary><p>On a high-altitude jet, slowing increases the angle of attack needed to support the weight. Speeding up can bring local airflow over the wing to the speed of sound. A shock wave can separate that flow. The gap between low-speed and high-speed buffet can shrink with altitude, weight and maneuvering load.</p><p>Mach compares true airspeed with the local speed of sound, which falls in colder air. High-speed designs may use powered controls or a movable stabilizer as control loads and pressure patterns change. In your trainer, fly by its marked limits and approved speeds. <span class="src">PHAK 5</span></p></details>
<p><strong>Where is the speed of sound?</strong> Subsonic flow stays below it. Transonic flow can have regions on both sides. Above it the flow is supersonic. Around Mach 5 and faster, heating becomes important enough to talk about hypersonic flight. <span class="src">PHAK 5</span></p>`,
      kdr: { k: "Parasite vs induced drag; L/D max; best glide.", d: "Hold 68 KIAS for best glide in the 172S.", r: "On the back side of the curve, pulling up without power makes things worse.", codes: ["PA.I.G.K1a"] } },
    { id: "load", label: "Stalls and load factor · PHAK 5", title: "Load factor and stall speed in turns",
      body: `<p>In a coordinated level turn, lift tilts with the wings. Only its vertical part holds the airplane up, so the wing has to make more total lift. The ratio of lift to weight is the [[load factor]]: 1/cos(bank). It is 2 G at 60°, and climbs steeply past 45–50°. <span class="src">PHAK 5</span></p>
<p>Stall speed rises with the square root of load factor. Compare the bank angles in the diagram with the 172S figures. <span class="src">POH 5</span></p>`,
      viz: { type: "loadfactor" },
      body2: `<h3>Which force turns the airplane?</h3>
<p>Picture a steady, coordinated left turn in still air. Seen from the ground, the horizontal part of lift points left, toward the center of the turn. It provides the [[centripetal force]] that bends the flight path.</p>
<p>Now ride along. Your inertia tends to carry you straight ahead. In the turning cockpit, we describe that as an apparent outward pull to the right, called [[centrifugal force]]. Why don’t you slide sideways? With the turn coordinated, that apparent pull and gravity combine straight down into the seat. You feel heavier and the ball stays centered. <span class="src">PHAK 5-22–5-24 · FAA Glider Flying Handbook 3</span></p>
<h3>What does that extra load mean?</h3>
<p>Maneuvering speed ties this together. On a simplified load chart, [[VA|maneuvering speed]] marks where the positive stall curve meets the limit load. Above it, one abrupt pull can overload the structure before a stall. Even below it, avoid abrupt reversals and combined full inputs. <span class="src">PHAK 5 · POH 2</span></p>
<p><strong>Steeper bank or heavier airplane?</strong> In a steady coordinated level turn, 60° bank demands twice the airplane’s weight in lift. A 50-knot wings-level stall speed becomes about 71 knots at the same weight and configuration. Add weight and even that baseline rises. In an unloaded descending turn, bank alone no longer tells you the load factor. <span class="src">PHAK 5, 11</span></p>`,
      kdr: { k: "Load factor in turns; stall speed vs load factor; VA.", d: "Hold altitude in a 45° steep turn without exceeding limits (later stages).", r: "Steep, uncoordinated turns at low altitude cause stall-spin accidents.", codes: ["PA.VII.C.K1"] } },
    { id: "left", label: "Left-turning tendencies · PHAK 5", title: "Left-turning tendencies",
      body: `<p>Seen from the cockpit, the 172’s propeller turns clockwise. During takeoff and climb you may notice a tendency to turn left. Look for both a roll and a yaw. <span class="src">PHAK 5</span></p>`,
      viz: { type: "leftturn" },
      body2: `<h3>What moves first?</h3>
<p><strong>Torque</strong> tends to roll the airplane left. On the ground that can put more load on the left wheel, adding drag on that side.</p>
<p><strong>Spiraling slipstream</strong> strikes the left side of the vertical tail. The tail moves right and the nose yaws left. <strong>P-factor</strong> also produces a left yaw when the descending blade on the right makes more thrust than the rising blade on the left.</p>
<p><strong>Gyroscopic precession</strong> depends on how the propeller’s axis changes. In the example, a tailwheel airplane raises its tail during takeoff. The resulting yaw is to the left. Reversing the pitch change reverses that effect.</p>
<p>The balance between these effects changes during flight. Use the controls as needed to maintain direction and coordination. <span class="src">PHAK 5</span></p>`,
      kdr: { k: "Torque, spiraling slipstream, P-factor, gyroscopic precession.", d: "Compare the roll from torque with the yaw from the slipstream.", r: "The amount of correction changes with the flight conditions.", codes: ["PA.IV.C.K6"] } },
    { id: "stab", label: "CG, dihedral and keel effect · PHAK 5", title: "Stability in pitch, roll and yaw",
      body: `<p>A gust nudges the nose up. Does the airplane initially tend to pitch back toward trim? That’s positive [[static stability]]. Watch the next few swings. If each gets smaller, you’re seeing positive [[dynamic stability]].</p>
<p>Pitch takes place about the <strong>center of gravity</strong> (CG). In this model the wing lifts just behind the CG, tending to lower the nose. Farther back, the tail pushes down and tends to raise the nose. Each turning effect is a [[moment]]. Multiply the force by the perpendicular distance from the CG to its line of action, the [[moment arm]]. A small force on a long arm can balance a much larger one on a short arm.</p>
<p>Select <strong>Gust</strong> at two CG positions. Compare the pitch response about the wingtip-to-wingtip axis. The tendency to recover in pitch is [[longitudinal stability]]. <span class="src">PHAK 5-13–5-17</span></p>`,
      viz: [{ type: "stability" }, { type: "experiment", opts: { id: "keel" } }],
      body2: `<h3>What if a gust drops the left wing?</h3>
<p>Picture the airplane beginning a [[sideslip]] to the left. The airflow now meets it partly from the left. Three effects can help lift the low wing. This tendency to correct a roll about the nose-to-tail axis is [[lateral stability]].</p>
<ul><li><strong>[[Keel effect]].</strong> On a high-wing trainer, much of the side area can sit above the CG. Air pushing that area to the right rolls the airplane right, raising the left wing. Where the weight sits matters because it sets the CG.</li>
<li><strong>[[Dihedral]].</strong> The wingtips sit higher than the roots. In the slip, the left wing meets the flow at a higher angle of attack than the right, so it tends to make more lift.</li>
<li><strong>[[Sweepback]].</strong> On a swept wing, the left wing meets that same airflow more squarely, which also tends to raise it.</li></ul>
<h3>Which way does the nose go?</h3>
<p>The vertical fin sits <em>behind</em> the CG. That same airflow pushes the tail right and yaws the nose <em>left</em> into the relative wind. That’s [[directional stability]] about the vertical axis. One gust can produce a right roll and a left yaw at the same time. <span class="src">PHAK 5-17–5-20 · Figs. 5-31, 5-32</span></p>
<div data-sideslip></div>
<p><strong>Will it level itself?</strong> Keep checking the bank. If the nose turns into the slip faster than the wings level, the bank can steepen into a descending turn. That’s [[spiral instability]]. A repeating side-to-side swing in yaw and roll is called [[Dutch roll]]. <span class="src">PHAK 5-20</span></p>
<p><strong>Try it aloud.</strong> Reverse the slip. Air now pushes from the right. What would a side force above the CG do? What about one aft of it?</p>
<details class="worked"><summary>Check your reasoning</summary><p>A push to the left above the CG tends to roll the airplane left, lifting the right wing. A push to the left on the tail yaws the nose right. Think of the lever arm for each axis separately.</p></details>
<p><strong>Two different departures from straight flight.</strong> Repeating yaw and roll together suggest Dutch roll. A bank that deepens in one direction as speed and descent build suggests a spiral. To assess damping, compare the second peak with the first. A smaller second peak tells you more than a single return toward level. <span class="src">PHAK 5</span></p>`,
      kdr: { k: "The CG affects pitch stability. In a sideslip, side force above the CG affects roll and side force behind it affects yaw.", d: "Compare the gust response at forward and aft CG. Explain why a left slip can produce right roll and left yaw.", r: "Aft of the aft limit, stall and spin recovery may be impossible.", codes: ["PA.I.F.K1"] } },
    { id: "ge", label: "Ground effect · PHAK 5", title: "Ground effect",
      body: `<p>Close to the ground the wingtip vortices and the downwash are squeezed, so induced drag drops. At one wingspan up the reduction is 1.4%; at a quarter span 23.5%; at a tenth of span 47.6%. <span class="src">PHAK 5</span></p>
<p>Two consequences: on landing, excess speed makes the airplane <strong>float</strong>. On takeoff, the airplane can lift off before it can really climb, then sink back when it leaves ground effect. That is why soft-field technique accelerates in ground effect before climbing.</p>`,
      viz: { type: "groundeffect" },
      kdr: { k: "What ground effect does to induced drag and to the airspeed indication.", d: "Hold the airplane in ground effect to accelerate on a soft-field takeoff.", r: "Lifting off too slowly can leave you unable to climb out of ground effect.", codes: ["PA.IV.C.K4"] } },
    { id: "scn", label: "Flight decisions", title: "When the wing is close to its limit",
      body: `<p>Picture what the wing is doing before you move a control.</p>`,
      viz: { type: "scenario", opts: { set: "gl3" } },
      kdr: { k: "Aerodynamics in practice: the base-to-final turn and turbulence.", d: "Avoid skidding turns; slow to maneuvering speed in turbulence.", r: "Cross-control stalls and overstress.", codes: ["PA.V.A.R5", "PA.VII.B.R5", "PA.VII.A.R4", "PA.I.F.R2"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "forces": {
    question: "If thrust exactly matches drag, why doesn’t the airplane slow to a stop?",
    why: "A force changes motion. It takes no net forward force to keep moving at the same speed. In straight, level cruise the propeller replaces the energy lost to drag, so the two forces can be large while the acceleration is zero.",
    change: "What if you cut the power and keep the same airspeed in a glide?",
    answer: "The flight path now slopes down. Part of the airplane’s weight acts along that path to balance drag. The airplane spends altitude to keep its speed.",
    find: "thrust equals drag,balanced forces,constant speed cruise,why keep moving",
    source: "PHAK 4, 5",
  },
  "lift": {
    question: "Could you stall with the nose below the horizon?",
    why: "Compare the wing with the oncoming air. If you pull hard out of a dive, the nose can swing up faster than the flight path bends. The angle between the chord and the relative wind can reach the stall angle while you’re still descending.",
    change: "Two airplanes show the same pitch attitude. One flies level and one descends steeply. With the same wing setting, which has the greater angle of attack?",
    answer: "The descending airplane. Its flight path points farther below its nose. With the same pitch and wing incidence, the greater gap means a larger angle of attack.",
    find: "nose down stall,can you stall at any speed,stall in a dive,pitch vs angle of attack,critical aoa",
    source: "PHAK 5 · AFH 5",
  },
  "newton": {
    question: "Does pressure make lift, or does turning air downward make lift?",
    why: "They describe the same interaction. Pressure differences act on the wing. The wing also pushes air downward. If you measure the air’s change in momentum, you account for the reaction on the wing. Counting both as separate lifts would double the result.",
    change: "A drawing shows two air particles parting at the leading edge. Must they meet again at the trailing edge?",
    answer: "No. Nothing ties their travel times together. A longer route over the top by itself cannot explain the speed difference. Look at how the whole flow turns and how pressure changes around the wing.",
    find: "bernoulli vs newton,equal transit time,air molecules meet,lift pressure,downwash",
    source: "PHAK 4, 5",
  },
  "drag": {
    question: "Why can it take more power to fly slower?",
    why: "In level flight the wing still has to support the load. With less airspeed it needs a higher lift coefficient, usually from a higher angle of attack. Induced drag grows. Far enough down the slow side of the power curve, that cost outweighs the drop in parasite drag.",
    change: "You slow down from fast cruise while holding altitude. Does required power rise immediately?",
    answer: "Usually it falls at first. Parasite drag falls quickly as speed drops. The reversal comes below the speed for minimum power, which is slower than the speed for minimum drag in this propeller example.",
    find: "region of reversed command,behind the power curve,back side of power curve,slow flight power,minimum drag vs minimum power",
    source: "PHAK 5, 11",
  },
  "climb": {
    question: "Can you gain altitude without adding power?",
    why: "Try trading airspeed for height. Raising the nose can give a short climb while the airplane slows. A sustained climb at constant speed needs excess power, the power left after overcoming drag.",
    change: "What if you hold a steady climb at constant airspeed and constant climb angle? Must the forces still be unbalanced?",
    answer: "No. The velocity is constant. Along the flight path, thrust must now balance drag and the downhill component of weight. The excess power goes into altitude.",
    find: "energy trade,zoom climb,excess thrust,constant airspeed climb,climb force balance",
    source: "PHAK 5, 11",
  },
  "vortex": {
    question: "Why might a light crosswind make one runway edge more dangerous after a large airplane lands?",
    why: "The two vortices descend, then tend to spread out near the ground. A light crosswind can oppose the outward motion of the upwind vortex, leaving it over the pavement. The other one may travel toward a parallel runway.",
    change: "The wind is now from the right. Which vortex could linger on the runway?",
    answer: "The right, upwind vortex. Wind blowing left opposes its motion to the right. Position is uncertain, so allow spacing and stay clear of the wake path.",
    find: "upwind vortex,quartering tailwind,wake drift,wake crosswind,light crosswind wake",
    source: "PHAK 5 · AIM 7-4",
  },
  "load": {
    question: "Why could a wing that stalls at 48 knots stall near 68 knots in a turn?",
    why: "In a steady coordinated 60° bank at constant altitude, the vertical component is half the total lift. The wing must produce twice the lift of level flight with wings level. At the same critical angle it needs twice the dynamic pressure. Pressure varies with speed squared, so speed rises by the square root of two.",
    change: "Keep the 60° bank but unload to 1 G. Is the stall speed still 68 knots in this example?",
    answer: "It returns to about 48 knots for the same weight and configuration. At 1 G the tilted lift can no longer hold altitude. The 2 G result depended on holding a level turn.",
    find: "accelerated stall,bank angle stall speed,load factor stall speed,square root,two g,60 degree steep turn",
    source: "PHAK 5 · POH 5",
  },
  "left": {
    question: "Why can a small change of pitch change the right rudder you need at high power?",
    why: "At a high positive angle between the propeller axis and the oncoming air, the descending blade on this 172’s right takes a more effective bite. Its extra thrust acts to the right of the CG and yaws the nose left. That part of the effect is P-factor.",
    change: "If the propeller axis lines up with the oncoming air, will every left-turning tendency disappear?",
    answer: "No. The blade asymmetry from that angle decreases, but spiraling slipstream can still push the vertical tail sideways. Watch the actual yaw and keep the airplane coordinated.",
    find: "asymmetric blade effect,p factor,why right rudder,propeller left turning,spiraling slipstream",
    source: "PHAK 5",
  },
  "stab": {
    question: "Why would the wing of a 1,950 lb airplane need to lift more than 1,950 lb?",
    why: "The tail pushes down to balance the nose-down moment from lift behind the CG. In this level-flight example the wing carries both the airplane and that extra downward force. Move the CG forward and the wing force gets a longer arm. The tail must work harder to balance it.",
    change: "If the airplane is trimmed hands-off, does that prove it will return to its original attitude after a gust?",
    answer: "No. Trim says the moments balance now. Static stability asks which way the airplane initially responds after a disturbance. Dynamic stability asks what happens to the motion over time.",
    find: "trim vs stability,wing lifts more than weight,center of gravity pivot,why tail downforce,static vs dynamic stability,aft cg control",
    source: "PHAK 5, 10 · POH 6",
  },
  "plan": {
    question: "Why design a wing so its root can stall before its tip?",
    why: "The ailerons are usually near the tips. If the root reaches its stall angle first, the outer wing may still have attached flow and some roll control. Designers can twist the tips to a lower angle of incidence to help that happen.",
    change: "What if a wingtip is already close to stalling and its aileron moves down?",
    answer: "It asks that section for more lift and can worsen separation. A roll command can be weak or even aggravate a wing drop. Reducing the wing’s angle of attack is fundamental to recovery.",
    find: "wing twist,washout,tip stall,root stall,aileron effectiveness",
    source: "PHAK 5 · AFH 5",
  },
  "ge": {
    question: "Why might the airplane lift off and then refuse to climb?",
    why: "Very near the runway the wing produces less induced drag for the same lift. As the airplane leaves ground effect, the drag bill rises. An early liftoff can leave too little speed or excess power to keep climbing.",
    change: "What if you arrive over the runway a little fast instead?",
    answer: "The same drag reduction now slows the loss of airspeed. The airplane can float down the runway and consume stopping distance. Reassess the landing while a go-around is still available.",
    find: "float,early liftoff,stuck in ground effect,induced drag near runway",
    source: "PHAK 5 · AFH 6, 9",
  },
  "atmo": {
    question: "If the oxygen percentage stays about the same, why does a hot, high airport hurt performance?",
    why: "Fewer air molecules fit into each cubic foot. A normally aspirated engine takes in less oxygen per intake stroke, and the propeller works in thinner air. The wing also needs more true airspeed to reach the same indicated liftoff speed.",
    change: "Same runway and pressure altitude, but the morning is much cooler. What changes?",
    answer: "Air density increases. The airplane typically reaches flying speed in less runway and climbs better. Use the actual weight, temperature and pressure altitude in the performance charts.",
    find: "oxygen percentage,density vs altitude,hot and high,takeoff true airspeed",
    source: "PHAK 4, 11",
  },
  "lift/2": {
    question: "The wing chord points 4° up. What angle does it make with the air in a 6° descent?",
    why: "The relative wind comes from the direction the airplane is moving through the air. The wing chord sits 4° above the horizon and the flight path sits 6° below it. The separation is 10°. Both lines matter.",
    change: "Keep that chord angle and change to a 2° climb. What happens?",
    answer: "It drops to 2°. Both lines are above the horizon, so the difference is 4° minus 2°. Use the path through the air, especially if the air is moving.",
    find: "flight path angle,relative wind,wing chord,angle of attack calculation",
    source: "PHAK 5",
  },
  "stab/2": {
    question: "How can the same sideways push roll an airplane either way?",
    why: "Picture air coming from the left in a sideslip. A force pushing right above the center of gravity tips the top of the airplane right. Move that force below the center of gravity and it tips the bottom right instead. This is one contribution to roll stability.",
    change: "What if the sideways force acts right through the center of gravity?",
    answer: "There is no rolling moment from that force. The sideways push remains, but its lever arm is zero. Wing dihedral and other effects can still influence the actual roll.",
    find: "keel effect,side area above cg,sideslip stability,lateral stability,rolling moment,keel vs dihedral",
    source: "PHAK 5",
  },
  "drag/2": {
    question: "Could the airplane need less power even as drag starts to increase?",
    why: "Power required equals drag times true airspeed. Slow down slightly from minimum drag. The small drag increase can be outweighed by the decrease in speed. That puts the bottom of the power curve to the left of minimum drag.",
    change: "What changes if you slow below the minimum power speed in level flight?",
    answer: "The increase in induced drag now outweighs the speed decrease. Holding altitude at this lower speed requires more power. Watch the two curves separate as you slow.",
    find: "power vs thrust,power required curve,minimum power speed,drag polar",
    source: "PHAK 5, 11",
  },
  "atmo/2": {
    question: "Can density altitude be higher than the mountain next to the airport?",
    why: "Density altitude describes the air the airplane is working in. On a hot day the same amount of air occupies more space. The air can match the density of a much higher level in the standard atmosphere, while the runway stays put.",
    change: "If density altitude rises 2,000 feet, should you add 2,000 feet to the runway elevation on the chart?",
    answer: "No. The field elevation still describes its height above sea level. Use the airplane’s performance charts with the inputs they call for. Applying the temperature effect twice gives a misleading answer.",
    find: "density altitude vs elevation,high density altitude,pressure altitude temperature",
    source: "PHAK 4, 11",
  },
};
