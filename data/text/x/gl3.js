// GL3 supplement text: the atmosphere, Newton's laws and airfoil terms, wingtip vortices, planform and handling qualities, climbs and descents (PHAK 4, 5).
export default {
  sections: [
    { id: "atmo", at: "^", label: "The atmosphere · PHAK 4", title: "The standard atmosphere",
      body: `<p>The atmosphere is <strong>78% nitrogen, 21% oxygen and 1% other gases</strong>. Air has mass and weight, so it presses on everything with a force we call pressure, and it acts equally in all directions. <span class="src">PHAK 4</span></p>
<p>At sea level in the <strong>standard atmosphere</strong> (ISA), the temperature is <strong>15 °C (59 °F)</strong> and the pressure is <strong>29.92 "Hg (1,013.2 mb)</strong>, about 14.7 psi. Temperature drops about <strong>2 °C (3.5 °F) per 1,000 ft</strong> up to about 36,000 ft. Pressure drops about <strong>1 "Hg per 1,000 ft</strong> in the lower atmosphere, and at 18,000 ft it's about half of sea-level pressure. <span class="src">PHAK 4</span></p>
<p>Instruments are calibrated to the standard atmosphere, and performance charts are based on it, so pilots use two corrected altitudes: <span class="src">PHAK 4</span></p>
<ul><li><strong>Pressure altitude</strong>: the altitude shown with 29.92 set in the altimeter. It's the starting point for performance charts and for flight levels at and above 18,000 ft.</li>
<li><strong>Density altitude</strong>: pressure altitude corrected for nonstandard temperature, the altitude the airplane "feels". At a given pressure altitude, a warmer day raises density altitude. In thinner air, expect less performance from this trainer. See how the bars change in <strong>Hot day</strong>.</li></ul>`,
      viz: [{ type: "lapse" }, { type: "densalt" }],
      body2: `<p><strong>Same pressure and temperature, but a more humid day. Which air is denser?</strong> The drier air. Water vapor displaces heavier molecules in the air. Higher humidity leaves less oxygen in each intake stroke of a normally aspirated engine, adding to the performance loss on a hot day. <span class="src">PHAK 4-4–4-5</span></p>`,
      kdr: { k: "State the standard atmosphere values and define pressure and density altitude.", d: "Find pressure altitude by setting 29.92, and estimate whether the day is hotter than standard.", r: "Higher density altitude means weaker performance.", codes: ["PA.I.F.K2a", "PA.I.C.K3a"] } },
    { id: "newton", at: "lift", label: "Newton and the airfoil · PHAK 4", title: "Newton's laws and the airfoil",
      body: `<p>A Skyhawk moves down the runway. What gets it moving? The propeller pushes air backward and the air pushes the propeller forward. Those two forces act on <strong>different objects</strong>. That’s Newton’s third law.</p>
<p>Now picture air moving through a narrow passage called a [[venturi]]. In steady flow the same mass of air passes each cross-section every second. What changes where the passage narrows?</p>
<h3>What the air does</h3>
<p>In this idealized horizontal passage, the density is constant. A throat with half the area requires twice the speed. As the air speeds up its static pressure falls. With negligible losses, total pressure stays the same along a streamline. As dynamic pressure rises, static pressure falls. The air slows again as the passage widens. That trade between speed and static pressure illustrates <strong>Bernoulli’s principle</strong>. <span class="src">PHAK 4</span></p>
<p>On a lifting wing, air often moves faster over the upper surface, where static pressure is lower. The pressure distribution produces a net force on the wing. The wing deflects air downward, and the air pushes the wing upward. Newton and Bernoulli help explain the same lift. <span class="src">PHAK 4</span></p>
<h3>Find your way around an airfoil</h3>
<p>Imagine slicing across a wing. The rounded front of the section is the <strong>leading edge</strong> and the thin back is the <strong>trailing edge</strong>. Draw a straight line between them to get the <strong>chord line</strong>. Trace a line midway between the upper and lower surfaces to get the mean camber line. How far it bows away from the chord tells you about the airfoil’s [[camber]]. <span class="src">PHAK 4</span></p>
<p>Now draw a line along the fuselage. The angle between it and the wing chord is the [[angle of incidence]], normally fixed when the wing is installed. Pull back to flare and you change the chord’s angle to the <em>airflow</em> — the angle of attack. <span class="src">FAA Airframe Handbook, Fig. 2-6 · PHAK 4-8</span></p>
<p>The pressure over the wing changes as you do that. Picture replacing all those tiny pressure forces with one arrow. Where its line of action crosses the chord is the [[center of pressure]]. It can move as the angle of attack changes, affecting pitch. <span class="src">PHAK 4-8</span></p>
<h3>Back on the runway</h3>
<p>Newton’s first law says the airplane stays at rest or keeps moving at constant velocity until the forces on it are out of balance. His second law tells you how fast its velocity changes. <strong>Net force = mass × acceleration.</strong> With the same net forward force, a heavier airplane takes longer to gain speed. <span class="src">PHAK 4</span></p>`,
      viz: [{ type: "flightprinciples", opts: { topic: "flow" }, after: "p:nth-of-type(2)" }, { type:"aoa", opts:{ anatomy:true } }],
      kdr: { k: "State Newton's three laws and name the parts of an airfoil.", d: "Compare inertia, acceleration with different loads and the reaction to propeller thrust.", r: "Assuming two equal and opposite forces cancel even when they act on different objects.", codes: ["PA.I.F.K3"] } },
    { id: "vortex", at: "drag", label: "Wingtip vortices · PHAK 5", title: "Wingtip vortices",
      body: `<p>When a wing makes lift, the pressure below it is higher than the pressure above. Air spills around the tips from bottom to top and combines with the downwash into a fast-spinning <strong>vortex</strong> trailing from each tip. That energy is induced drag. <span class="src">PHAK 5</span></p>
<p>Vortex strength grows with the generating aircraft's <strong>weight</strong> and falls with its <strong>wingspan and speed</strong>. They're strongest when the aircraft is <strong>heavy, clean and slow</strong>, which means at takeoff, climb and landing. <span class="src">PHAK 5</span></p>
<p>To avoid wake turbulence: <span class="src">PHAK 5</span></p>
<ul><li>Avoid flying through another aircraft's flight path, and avoid following one on a similar path within 1,000 ft below it.</li>
<li>Taking off behind a larger aircraft, rotate <strong>before</strong> the point where it rotated.</li>
<li>Landing behind one, stay <strong>above</strong> its approach path and touch down <strong>beyond</strong> its touchdown point.</li>
<li>Stay at least <strong>three rotor diameters</strong> from a hovering helicopter.</li></ul>
<p>More in the Shear, Turbulence &amp; Wake unit.</p>`,
      viz: { type: "wake", opts: { mode: "dep" } },
      kdr: { k: "Explain how vortices form and when they're strongest.", d: "Plan takeoffs and landings behind larger aircraft to stay above and away from their wake.", r: "Wake turbulence can roll a light airplane beyond its control authority.", codes: ["PA.III.B.R3", "PA.I.F.K3"] } },
    { id: "climb", at: "load", label: "Climbs and descents · PHAK 5", title: "Forces in climbs and descents",
      body: `<p>You’re climbing straight ahead at a steady airspeed. Why do you need more thrust if you’re no longer speeding up? Choose <strong>Climb</strong>, then <strong>Descend</strong>. Watch the gold thrust arrow and the direction of the weight arrow.</p>
<h3>Which way is gravity pulling?</h3>
<p>Weight always points straight down. On a climb, part of it pulls <strong>back along the flight path</strong>. In a steady 10° climb with thrust along the path, thrust balances drag plus about 17% of the airplane’s weight. Lift balances the part of weight perpendicular to the path. That makes lift slightly <em>less</em> than weight in this example. <span class="src">PHAK 5</span></p>
<p>In a descent, part of the weight pulls <strong>forward along the path</strong>. For the same drag and speed, less thrust is needed. The airplane can even glide without engine thrust when that forward component balances drag.</p>
<h3>Steeper or faster?</h3>
<p>Excess thrust determines how steeply you can climb. Excess power determines how quickly you can gain altitude. If you pitch up without enough power to sustain the climb at that speed, airspeed falls. At the <strong>absolute ceiling</strong>, even the best rate of climb is zero. <span class="src">PHAK 5</span></p>`,
      viz: { type: "flightprinciples", opts: { topic: "path" }, after: "p:nth-of-type(1)" },
      kdr: { k: "Explain the force balance in climbs and descents.", d: "Add power when you raise the nose to climb at a given airspeed; reduce it when you descend.", r: "Pitching up without power bleeds airspeed toward the stall.", codes: ["PA.I.F.K3"] } },
    { id: "plan", at: "stab", label: "Planform and handling · PHAK 5", title: "Wing planform and handling",
      body: `<p>Look down on a wing and you see its <strong>planform</strong>. Imagine you have the same amount of wing area to work with. Choose <strong>Long</strong>. What has to happen to the distance from the leading edge to the trailing edge?</p>
<h3>Read a wing from above</h3>
<p><strong>Wingspan</strong> runs from tip to tip. <strong>Chord</strong> runs from front to back. A long, narrow wing has a high <strong>aspect ratio</strong>. Calculate it by squaring the wingspan and dividing by wing area. For a rectangular wing, you can also divide span by chord. In the comparison above, increasing span reduces induced drag. <span class="src">PHAK 5</span></p>
<p>On a <strong>tapered wing</strong>, the chord gets shorter toward the tip. <strong>Sweepback</strong> describes how far the wing angles back as it extends away from the fuselage.</p>
<h3>Why the root matters</h3>
<p>A rectangular wing tends to stall first at the <strong>root</strong>, where it meets the fuselage. The airflow can stay attached longer out near the tips, where the ailerons are. This helps preserve roll control as the stall begins. Designers can also twist a wing so the root reaches its critical angle of attack before the tip. <span class="src">PHAK 5</span></p>
<p><strong>Controllability</strong> describes how the airplane responds to control inputs. <strong>Maneuverability</strong> describes how readily it can change attitude or direction within its structural limits. Greater stability often comes with less maneuverability. <span class="src">PHAK 5</span></p>
<p><strong>Look at the tip.</strong> A winglet changes the three-dimensional flow there and can reduce induced drag, especially when the wing is working hard. It also adds surface area and bending load. Wing twist addresses a different problem. With washout the outboard wing meets the air at a smaller angle, helping the ailerons remain effective as the root starts to stall. <span class="src">PHAK 5</span></p>`,
      viz: { type: "flightprinciples", opts: { topic: "plan" }, after: "p:nth-of-type(1)" },
      kdr: { k: "Define aspect ratio, taper and sweep, and explain why a root-first stall helps.", d: "Notice the stall warning buffet in a trainer and how ailerons still work early in the stall.", r: "Aggressive aileron use near the stall can still drop a wing.", codes: ["PA.I.F.K3"] } },
  ],
};
