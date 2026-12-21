// GL3 lesson text
export default {
  sections: [
    { id: "forces", label: "The four forces · PHAK 4, 5", title: "Four forces, one balance",
      body: `<p>Picture a Skyhawk cruising straight and level at a steady speed. <strong>Which two arrows should match?</strong> [[Lift]] balances [[weight]], and [[thrust]] balances [[drag]]. The airplane can keep moving even though the forces add up to zero. <span class="src">PHAK 5</span></p>
<p>Choose <strong>Add power</strong> and keep <strong>Hold altitude</strong> selected. Watch thrust grow first. As the airplane speeds up, drag catches up. Now choose <strong>Hands off</strong> to see how the same power change can lead to a climb in this example.</p>
<p>In a straight, steady climb, the forces still add up to zero. This time lift is tilted and part of the weight acts back along the flight path. Thrust has to balance drag <em>and</em> that part of the weight. <span class="src">PHAK 5</span></p>`,
      viz: { type: "forces3d" },
      kdr: { k: "The four forces and how they balance in steady flight.", d: "Use pitch and power together to change speed or altitude.", r: "Pitch without power trades airspeed for altitude, toward the stall.", codes: ["PA.I.G.K1a"] } },
    { id: "lift", label: "Lift and angle of attack · PHAK 5", title: "Angle of attack makes lift",
      body: `<p>[[Angle of attack]] is the angle between the wing's [[chord line]] and the [[relative wind]], the airflow meeting the wing. It is not the pitch attitude: a wing can be at a high AOA with the nose level, for example when slow or heavily loaded. <span class="src">PHAK 5</span></p>
<p>Air flowing over the curved upper surface speeds up and its pressure drops ([[Bernoulli's principle]]). The wing also turns the airflow downward, and the reaction pushes the wing up (Newton's third law). Both describe the same lift. <span class="src">PHAK 4</span></p>
<p>Lift grows with AOA up to the peak lift coefficient. It also depends on air density, wing area and the square of true airspeed. The page on the standard atmosphere explains what sets that density. Slow down and you need more AOA for the same lift. Past the [[critical angle of attack]], enough airflow separates from the wing that the lift coefficient drops. That’s a [[stall]]. In the 172S a pneumatic stall warning horn sounds 5 to 10 knots above the stall in all configurations. <span class="src">POH 4, 7</span></p>`,
      viz: { type: "aoa" },
      body2: `<p><strong>Why can a stall warning surprise you in a turn?</strong> In a steeper level turn, the wing must produce more lift. At the same speed you’re closer to the critical AOA. A properly calibrated [[angle of attack indicator]] can show that shrinking margin even with the airspeed steady. <span class="src">PHAK 5-26–5-27 · 8-22–8-23</span></p>
<p>At the first unexpected indication of a stall, reduce the angle of attack. A nose drop by itself doesn’t tell you the wing has recovered. Pull too hard or too soon and you can stall it again. Allow room to recover. <span class="src">AFH 5</span></p>`,
      kdr: { k: "AOA vs pitch; what lift depends on; the critical AOA.", d: "Feel AOA rise as you slow: more back pressure, quieter air, stall horn.", r: "A stall can happen at any airspeed or attitude.", codes: ["PA.VII.C.K1"] } },
    { id: "drag", label: "Drag · PHAK 5", title: "Parasite and induced drag",
      body: `<p>In steady level flight, [[parasite drag]] dominates at high speed. With the same configuration and air density it grows roughly with the square of airspeed. [[Induced drag]] is the cost of making lift. It dominates at low speed, when you need more angle of attack to hold altitude. <span class="src">PHAK 5</span></p>
<p>Add them and total drag has a minimum where the two are equal. That point is [[L/D max]]: the most lift for the least drag. Flying near it gives the best glide (68 KIAS in the 172S). <span class="src">POH 3</span></p>
<p>Below that speed, slowing down <em>increases</em> drag, so holding altitude takes more thrust. Slow further, below the speed for minimum power required, and you are in the [[region of reversed command]]: a lower airspeed needs a <em>higher</em> power setting to hold altitude. It matters in slow flight and on a low, slow final. <span class="src">PHAK 11</span></p>`,
      viz: { type: "dragcurve" },
      body2: `<h3>Where does parasite drag come from?</h3>
<p>On a walkaround, look for three places where airflow costs you speed. <span class="src">PHAK 5-6–5-7</span></p>
<ul><li><strong>At the wheel.</strong> A bare tire leaves a large wake. A streamlined wheel fairing reduces this [[form drag]] by changing the shape the air flows around.</li>
<li><strong>At the wing root.</strong> Airflows around the wing and fuselage meet and disturb each other. Blending the junction with a fairing reduces [[interference drag]].</li>
<li><strong>Across the skin.</strong> Even a smooth wing experiences [[skin friction drag]] as air moves over it. Surface roughness can increase that drag.</li></ul>
<h3>What happens right against the wing?</h3>
<p>Because air has [[viscosity]], the air touching the skin moves with it. In a thin [[boundary layer]] above the skin, the speed changes until it matches the outside flow. Smooth [[laminar flow]] has less skin friction. A turbulent layer mixes faster air down toward the skin, adding friction but helping the flow stay attached longer.</p>
<p>Imagine a rough strip of frost near the leading edge. It can disrupt that thin layer and cause earlier [[flow separation]]. Even a light coating can cost lift and add drag. Start with a clean wing. <span class="src">PHAK 4-2 · 5-46–5-47 · 11</span></p>`,
      kdr: { k: "Parasite vs induced drag; L/D max; best glide.", d: "Hold 68 KIAS for best glide in the 172S.", r: "On the back side of the curve, pulling up without power makes things worse.", codes: ["PA.I.G.K1a"] } },
    { id: "load", label: "Stalls and load factor · PHAK 5", title: "Load factor and stall speed in turns",
      body: `<p>In a coordinated level turn, lift tilts with the wings. Only its vertical part holds the airplane up, so the wing has to make more total lift. The ratio of lift to weight is the [[load factor]]: 1/cos(bank). It is 2 G at 60°, and climbs steeply past 45–50°. <span class="src">PHAK 5</span></p>
<p>Stall speed rises with the square root of load factor. Compare the bank angles in the diagram with the 172S figures. <span class="src">POH 5</span></p>`,
      viz: { type: "loadfactor" },
      body2: `<h3>Which force turns the airplane?</h3>
<p>Picture a steady, coordinated left turn in still air. Seen from the ground, the horizontal part of lift points left, toward the center of the turn. It provides the [[centripetal force]] that bends the flight path.</p>
<p>Now ride along. Your inertia tends to carry you straight ahead. In the turning cockpit, we describe that as an apparent outward pull to the right, called [[centrifugal force]]. Why don’t you slide sideways? With the turn coordinated, that apparent pull and gravity combine straight down into the seat. You feel heavier and the ball stays centered. <span class="src">PHAK 5-22–5-24 · FAA Glider Flying Handbook 3</span></p>
<h3>What does that extra load mean?</h3>
<p>Maneuvering speed ties this together. On a simplified load chart, [[VA|maneuvering speed]] marks where the positive stall curve meets the limit load. Above it, one abrupt pull can overload the structure before a stall. Even below it, avoid abrupt reversals and combined full inputs. <span class="src">PHAK 5 · POH 2</span></p>`,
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
<p>The CG sits ahead of the wing’s center of lift in this model. Moving the CG aft weakens the restoring tendency. The tail pushes down behind the CG to balance the nose-down turning effect. That turning effect is a [[moment]] — force times its perpendicular distance from the pivot, the [[moment arm]]. Even a small force far back on the tail can make a big difference.</p>
<p>Select <strong>Gust</strong> at two CG positions. Compare the pitch response about the wingtip-to-wingtip axis. The tendency to recover in pitch is [[longitudinal stability]]. <span class="src">PHAK 5-13–5-17</span></p>`,
      viz: { type: "stability" },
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
<details class="worked"><summary>Check your reasoning</summary><p>A push to the left above the CG tends to roll the airplane left, lifting the right wing. A push to the left on the tail yaws the nose right. Think of the lever arm for each axis separately.</p></details>`,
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
