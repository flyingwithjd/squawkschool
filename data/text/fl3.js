export default {
  sections: [
    { id: "slow", label: "Slow flight · AFH 5", title: "Slow flight",
      body: `<p>In slow flight you fly <strong>just above stall warning speed</strong>. A little more angle of attack or load, or a reduction in power, would bring on the warning. The goal is to learn how the airplane handles near the speeds used for takeoff and landing. <span class="src">ACS PA.VII.A.S3 · AFH 5</span></p>
<p>As you slow down in level flight, the wing needs a higher angle of attack to support your weight. The rush of air fades and the controls feel soft, so you need larger movements for the same response. High power at low speed yaws the nose left and calls for right rudder. <span class="src">PHAK 6 · AFH 5</span></p>`,
      viz: { type: "aoa" },
      body2: `<h3>Entry</h3>
<ol><li>Clear the area and pick an altitude that lets you finish at or above 1,500 ft above ground level (AGL). Over terrain at 2,800 ft above mean sea level (MSL), that’s 4,300 ft MSL.</li>
<li>Reduce power and add back pressure to hold altitude as speed decays.</li>
<li>Extend flaps in stages within their limits. In the 172S that’s 110 KIAS for 10° and 85 KIAS beyond 10°.</li>
<li>As you near the target speed, add power to hold altitude and right rudder to stay coordinated.</li>
<li>Trim off the control pressure. <span class="src">AFH 5 · C172S POH 2</span></li></ol>
<h3>Maneuvering</h3>
<p>Here you’re in the <a href="/lesson/gl3/drag">region of reversed command</a>, where slower takes <em>more</em> power. Use pitch for airspeed and power for altitude. If you’re sinking on speed, add power. Pulling back only adds induced drag and worsens the sink. Add a little power in turns too. <strong>If the warning sounds</strong>, lower the nose to reduce angle of attack.</p>
<p>The private pilot tolerances are altitude ±100 ft, heading ±10°, bank ±10° and airspeed +10/−0 kt. For a 55 kt target, stay between 55 and 65 kt. <span class="src">ACS PA.VII.A</span></p>
<h3>Recovery</h3>
<ol><li>Add power.</li>
<li>Apply forward pressure to lower the nose and hold altitude as speed builds.</li>
<li>Retract the flaps in stages, adjusting pitch so the airplane doesn’t sink.</li>
<li>Retrim and return to the desired flight path. <span class="src">AFH 5</span></li></ol>`,
      kdr: { k: "During private pilot slow flight, the stall warning should stay quiet. A little extra load could trigger it.", d: "Name two clues to low airspeed you could hear or feel before the horn sounds.", r: "Behind the power curve, pulling to stop a descent can increase induced drag and make the sink worse.", codes: ["PA.VII.A.S3", "PA.VII.A.S5", "PA.VII.A.R1", "PA.VII.A.R2", "PA.VII.A.R3", "PA.VII.A.R5", "PA.VII.A.R6"] } },
    { id: "stall", label: "Stalls · AFH 5", title: "Stall recognition and recovery",
      body: `<p>A wing stalls at any airspeed or attitude once it exceeds its critical angle of attack. The 172S horn sounds 5 to 10 knots before the stall, but don’t rely on it alone. Listen for fading airflow noise, feel for mushy controls and buffet, and watch for a high nose or a growing sink. At the break the nose drops, a wing drops or the sink increases sharply. <span class="src">C172S POH 4 · AFH 5</span></p>
<p>Load factor raises stall speed, as you saw in <a href="/lesson/gl3/load">load factor and stall speed</a>. A hard pull in a turn or out of a dive can cause an <strong>accelerated stall</strong> well above the published 1 g speed. Easing that pull lowers the stall speed at once.</p>`,
      viz: { type: "loadfactor" },
      body2: `<h3>Practice entries</h3>
<p>Clear the area and start high enough to finish at or above 1,500 ft AGL.</p>
<p><strong>Power-off stall</strong>, simulating an approach:</p>
<ol><li>Reduce power and hold altitude while slowing to approach speed.</li>
<li>Extend flaps and establish a stabilized descent.</li>
<li>Bring the throttle to idle and smoothly raise the nose.</li>
<li>Hold that attitude, wings level and coordinated, until the stall.</li></ol>
<p><strong>Power-on stall</strong>, simulating a takeoff or climb:</p>
<ol><li>Set the takeoff or climb configuration and slow to liftoff speed.</li>
<li>Apply takeoff or climb power and set a climb attitude.</li>
<li>Smoothly raise the nose and keep adding back pressure and right rudder until the stall. <span class="src">AFH 5</span></li></ol>
<h3>Recovery</h3>
<ol><li>Disconnect the autopilot or wing leveler.</li><li>Pitch down enough to reduce angle of attack until the stall indications stop. Stop any yaw with rudder.</li><li>Roll the wings level with coordinated controls.</li><li>Apply power as needed, with right rudder.</li><li>Retract spoilers or speedbrakes if fitted.</li><li>Return smoothly to the desired flight path. After a power-off stall, establish a climb and retract the flaps in stages. <span class="src">AFH 5 · Fig 5-10</span></li></ol>
<p>If the right wing drops, abrupt left aileron lowers the right aileron and can deepen the stall on that wing. Reduce angle of attack first. Pulling hard during recovery can cause a <strong>secondary stall</strong>.</p>`,
      kdr: { k: "Reducing angle of attack lets airflow reattach. Full power alone can leave the wing stalled.", d: "Why can a sharp pull in a turn trigger a warning above the published wings-level stall speed?", r: "Pulling hard to regain lost altitude during recovery can stall the wing again.", codes: ["PA.VII.B.K4", "PA.VII.C.K1", "PA.VII.B.R5", "PA.VII.B.K2", "PA.VII.C.K2", "PA.VII.B.R2", "PA.VII.C.R2", "PA.VII.B.R3", "PA.VII.C.R3", "PA.VII.C.R4", "PA.VII.D.R2"] } },
    { id: "spin", label: "Spin awareness · AFH 5, POH 4", title: "Spins and spiral dives",
      body: `<p>A spin needs a stall and yaw. Imagine making the last left turn to line up with the runway. You cross the extended centerline before you finish the turn. That’s called overshooting final. Pressing extra left rudder to swing the nose around while holding the bank with right aileron creates a skid. Pulling to keep the nose up can stall the airplane. One wing stalls more deeply, and the airplane starts to roll and yaw on its own. <strong>Go around early</strong> if you can’t make a normal turn onto final. <span class="src">AFH 5, 9</span></p>`,
      viz: { type: "spin", opts: {phase:"compare"} },
      body2: `<p>A spin has four phases: <strong>entry</strong>, when stall and yaw come together; <strong>incipient</strong>, the first two to four turns while forces are still unbalanced; <strong>developed</strong>, when rotation and airspeed stabilize; and <strong>recovery</strong>. Start recovering before the first full turn. <span class="src">AFH 5</span></p>
<p><strong>Spin recovery in the 172S</strong> <span class="src">C172S POH 3, 4</span></p>
<ol><li>Bring the throttle to idle and neutralize the ailerons.</li><li>Apply and hold full rudder against the rotation.</li><li>Just after the rudder reaches its stop, move the wheel briskly forward enough to break the stall.</li><li>Hold those inputs until rotation stops. Then center the rudder and ease out of the dive.</li></ol>
<p><strong>Spin or spiral dive?</strong> In a spin the wings are stalled and airspeed stays low and fairly steady. In a <strong>spiral dive</strong> the wings are flying, the turn steepens and airspeed builds rapidly. The recovery is different, because a hard pull in a spiral can overstress the airplane: <span class="src">AFH 5</span></p>
<ol><li>Reduce power to idle.</li><li>Apply some forward pressure to unload the wing to about 1 g.</li><li>Roll wings level with coordinated controls.</li><li>Gently raise the nose to level flight.</li><li>Add climb power once speed has settled near [[VY]].</li></ol>
<p>The 172S handbook has a separate procedure for a spiral in cloud after an instrument failure. You’ll meet it in <a href="/lesson/fl11/ua">unusual attitude recovery</a>. <span class="src">C172S POH 3</span></p>
<p>Private pilots study spin awareness. The 172S allows intentional spins only in the utility category, with rear seats empty, no baggage and flaps up. The handbook recommends finishing recovery at 4,000 ft AGL or higher. Other airplanes may prohibit spins or use a different recovery. <span class="src">C172S POH 2, 4</span></p>`,
      kdr: { k: "A stall with yaw can start a spin as one wing stalls more deeply than the other.", d: "Sketch the airspeed trends for a developed spin and a spiral dive. Which has stalled wings?", r: "Trying to save an overshoot with extra inside rudder can cause a skid too low for spin recovery.", codes: ["PA.VII.D.K1", "PA.VII.D.K2", "PA.VII.D.K3"] } },
    { id: "scn", label: "Flight decisions", title: "Stall decisions",
      body: `<p>The stall warning sounds and a wing begins to drop. Which action takes priority over leveling the wings?</p>`,
      viz: { type: "scenario", opts: { set: "fl3" } },
      kdr: { k: "An unexpected stall warning calls for an immediate reduction in angle of attack, even with takeoff power set.", d: "In a stall with the left wing low, how could turning the yoke sharply right worsen the drop?", r: "A positive climb rate can hide a loss of airspeed, especially when a passenger distracts you.", codes: ["PA.VII.A.R1", "PA.VII.C.R3", "PA.VII.B.R4", "PA.VII.B.R5"] } },
  ],
  prep: {
    expect: ["Clearing turns, then slow flight with turns, climbs and descents.", "Power-off stalls from an approach configuration and power-on stalls from a climb.", "Agree with your instructor when to begin recovery for each exercise, such as at the first warning or after a full stall."],
    chairfly: ["Brief your practice area, recovery floor and clearing turns.", "Walk through a power-off stall and recovery using your airplane’s handbook.", "Picture the airplane yawing as you add power. How do you stay coordinated?"],
    mistakes: ["Trying to roll level before reducing angle of attack.", "Missing a change in yaw when you add power.", "Pulling too hard during recovery and causing a secondary stall."],
    debrief: ["What changed first in the sound, controls or warning system?", "How much altitude did each recovery take?", "Was the ball centered at the break?"],
  },
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "slow": {
    lessonStart:true,
    initial: {angle:14},
    question: "You’re slow, sinking and already close to a warning. Why can pulling to hold altitude make the sink worse?",
    why: "Pulling adds induced drag faster than it adds useful lift. Without extra power the airplane slows further, loses stall margin and sinks faster. Add power to stop the sink, and lower the nose at once if the warning sounds.",
    change: "As you add power, the nose starts to swing left. How would you keep the airplane coordinated?",
    answer: "More power at a high angle of attack can mean more left yaw in the 172S. Adjust right rudder to stay coordinated as the speed and power change.",
    find: "slow flight, behind the power curve, stall warning, rudder pressure, airspeed tolerance",
    source: "AFH 5 · ACS PA.VII.A",
  },
  "stall": {
    question: "The engine is already at full power when the stall horn sounds. How can you keep the wing from stalling?",
    why: "Lower the nose to reduce angle of attack. That lets the airflow reattach even with no power left to add. Then level the wings with coordinated controls and return smoothly to the climb.",
    change: "The horn goes quiet and you immediately pull hard to regain height. Why might it sound again?",
    answer: "The pull increases load and angle of attack. A secondary stall can follow even though you just had the wing flying. Return to the desired path smoothly.",
    find: "power on stall, stalled at full power, wing drop, secondary stall, accelerated stall, stall recovery order",
    source: "AFH 5 · PHAK 5",
  },
  "spin": {
    question: "You’re turning left to line up with the runway. You’ll pass the centerline. Why is it dangerous to push harder on the left pedal and pull back while using right aileron to hold the bank?",
    why: "It sets up a spin close to the ground. The left rudder adds yaw and the pull raises angle of attack toward a stall. If one wing stalls more deeply, unequal lift and drag start a rotation with too little height to recover.",
    change: "The airplane is turning steeply downhill and airspeed is climbing fast. What does that suggest?",
    answer: "A spiral dive. The wings are still flying and the airplane is accelerating, unlike the low, steady airspeed of a spin. Reduce power to idle, unload the wing, roll level, then gently raise the nose.",
    find: "spin versus spiral dive, autorotation, incipient spin, skidding turn, overshoot final",
    source: "AFH 5, 9 · C172S POH 3, 4",
  },
};
