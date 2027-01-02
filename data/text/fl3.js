export default {
  sections: [
    { id: "slow", label: "Slow flight · AFH 5", title: "Slow flight",
      body: `<p>Before you look at the airspeed indicator, what tells you the airplane is slowing down? The private pilot exercise asks you to fly <strong>just above stall warning speed</strong>. Stay coordinated. A little more angle of attack or load, or a reduction in power, would bring on the warning. <span class="src">ACS PA.VII.A.S3</span></p>
<p>As you slow down in level flight, the wing needs a higher angle of attack to keep supporting your weight. Near the critical angle, airflow begins to separate over more of the wing. In the airplane, listen for the rush of air to fade. The controls may feel soft. At lower airspeed, the same aileron movement usually makes a smaller difference in lift between the wings. The roll starts more slowly. As you add power, watch the nose for yaw and use rudder to stay coordinated. <span class="src">PHAK 6 · AFH 5</span></p>`,
      viz: { type: "aoa" },
      body2: `<p>Behind the power curve, slowing down can take <em>more</em> power to hold altitude. If you’re sinking at your target speed, pulling back can increase induced drag and worsen the sink. Add power as needed, adjust pitch for speed and use rudder to stay coordinated. <strong>If a warning starts</strong>, promptly reduce angle of attack and recover.</p>
<p><strong>Before practice</strong>, clear the area with your instructor and brief the recovery. Scan outside throughout. In a single-engine airplane, plan to finish slow flight and stall recoveries at or above 1,500 ft above ground level (AGL), or higher if your handbook or instructor requires it. If the terrain is 2,800 ft above mean sea level (MSL), add 1,500 ft to get a minimum completion altitude of 4,300 ft MSL. Start higher to allow for altitude loss.</p>
<p>The private pilot slow flight tolerances are altitude ±100 ft, heading ±10°, bank ±10° and airspeed +10/−0 kt. For a 55 kt target, the speed range is 55–65 kt. Aim for 55 only if you can do so without a stall warning. A warning calls for recovery even if the speed looks right. <span class="src">AFH 5 · ACS PA.VII.A</span></p>`,
      kdr: { k: "During private pilot slow flight, the stall warning should stay quiet. A little extra load could trigger it.", d: "Name two clues to low airspeed you could hear or feel before the horn sounds.", r: "Behind the power curve, pulling to stop a descent can increase induced drag and make the sink worse.", codes: ["PA.VII.A.S3", "PA.VII.A.S5", "PA.VII.A.R1", "PA.VII.A.R2", "PA.VII.A.R3", "PA.VII.A.R5", "PA.VII.A.R6"] } },
    { id: "stall", label: "Stalls · AFH 5", title: "Stall recognition and recovery",
      body: `<p><strong>What if the horn stays quiet?</strong> A wing can stall at any airspeed when its critical angle of attack is exceeded. The 172S warning normally sounds 5 to 10 knots before the stall. Warning devices can fail, and the time available can be short. <span class="src">C172S POH 4, 7</span></p>
<p>Feel for buffet or weaker controls. Watch the pitch and descent trend. Listen for a change in airflow. The wing design, power and configuration affect the cues. A full stall can bring a nose drop, a wing drop or a pronounced sink. Don’t wait for a dramatic break.</p>`,
      viz: { type: "loadfactor" },
      body2: `<p>Load factor raises stall speed as you pull harder. A steep level turn or a sharp pull-up can produce an <strong>accelerated stall</strong> well above the chart’s 1 g speed.</p>
<p>Picture a steady, coordinated level turn at 60° of bank. Only half the lift points upward, so the wing must produce twice the airplane’s weight in lift to <strong>hold altitude</strong>. That’s a load factor of 2 g. To estimate stall speed, multiply the 1 g <em>calibrated</em> speed by the square root of the load factor. <span class="src">PHAK 5</span></p>
<p>Take a Nav III 172S at 2,550 lb with power off, 10° flaps and the center of gravity at its aft limit. Its wings-level stall speed is 50 knots calibrated (KCAS). In a coordinated level turn at 60°, 50 × √2 gives about 71 KCAS.</p>
<p>What would the airspeed indicator show? With wings level, that 50 KCAS stall reads about 42 knots indicated (KIAS). In a steep turn the indicated figure depends on the chart edition. At 60° one 172S chart lists 59 KIAS and a newer one lists 70 KIAS, while both list 71 KCAS. Calculate with calibrated speed, and take indicated speed from the chart for the airplane you fly. <span class="src">172SPHAUS-04 Fig 5-3 · 172SPHBUS-04 §5</span></p>
<p><strong>Unexpected stall warning?</strong> Act immediately. Follow your airplane’s handbook. Walk through the FAA’s general sequence for the equipment installed. <span class="src">AFH 5 · Fig 5-10</span></p>
<ol><li>Disconnect the autopilot or wing leveler.</li><li>Pitch down enough to reduce angle of attack and stop the stall indications. Counter yaw with rudder.</li><li>Roll the wings level with coordinated controls.</li><li>Apply power as needed.</li><li>Retract spoilers or speedbrakes if fitted.</li><li>Return smoothly to the desired flight path.</li></ol>
<p>If the right wing drops, abrupt left aileron lowers the right aileron and can deepen the stall on that wing. Reduce angle of attack before trying to roll level. Pulling hard during recovery can bring on a secondary stall. Practice with an instructor at a safe altitude.</p>`,
      kdr: { k: "Reducing angle of attack lets airflow reattach. Full power alone can leave the wing stalled.", d: "Why can a sharp pull in a turn trigger a warning above the published wings-level stall speed?", r: "Pulling hard to regain lost altitude during recovery can stall the wing again.", codes: ["PA.VII.B.K4", "PA.VII.C.K1", "PA.VII.B.R5", "PA.VII.B.K2", "PA.VII.C.K2", "PA.VII.B.R2", "PA.VII.C.R2", "PA.VII.B.R3", "PA.VII.C.R3", "PA.VII.C.R4", "PA.VII.D.R2"] } },
    { id: "spin", label: "Spin awareness · AFH 5, POH 4", title: "How a stall becomes a spin",
      body: `<p>A spin needs a stall and yaw. Imagine making the last left turn to line up with the runway. You cross the extended centerline before you finish the turn. Pilots call that overshooting final. Pressing extra left rudder to swing the nose around while holding the bank with right aileron creates a skid. Pulling to keep the nose up can stall the airplane. One wing stalls more deeply, and the airplane starts to roll and yaw on its own. <strong>Go around early</strong> if you can’t make a normal turn onto final. <span class="src">AFH 5, 9</span></p>`,
      viz: { type: "spin", opts: {phase:"compare"} },
      body2: `<p><strong>Spin or spiral?</strong> In a developed spin the wings are stalled and indicated airspeed usually stays low and fairly steady. A spiral dive is a steepening turn with the wings flying and airspeed building rapidly. Recognize the signs early and follow the appropriate recovery procedure. <span class="src">AFH 5</span></p>
<p><strong>Spin awareness</strong> is the private pilot goal. Check the actual POH and placards with your instructor. For the 172S NAV III example, intentional spins require weight and center of gravity within the utility category limits, empty rear seats, no baggage and flaps up. Other limitations apply. <span class="src">C172S POH 2, 4</span></p>
<p><strong>Inadvertent spin in this 172S</strong> <span class="src">C172S POH 3, 4</span></p>
<ol><li>Bring the throttle to idle and neutralize the ailerons.</li><li>Apply and hold full rudder against the rotation.</li><li>Just after the rudder reaches its stop, move the wheel briskly forward enough to break the stall.</li><li>Maintain those inputs until rotation stops. As it stops, center the rudder and ease out of the dive.</li></ol>
<p>For a different airplane, use its own recovery procedure.</p>`,
      kdr: { k: "A stall with yaw can start a spin as one wing stalls more deeply than the other.", d: "Sketch the airspeed trends for a developed spin and a spiral dive. Which has stalled wings?", r: "Trying to save an overshoot with extra inside rudder can cause a skid too low for spin recovery.", codes: ["PA.VII.D.K1", "PA.VII.D.K2", "PA.VII.D.K3"] } },
    { id: "scn", label: "Flight decisions", title: "At the first sign of a stall",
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
    initial: {angle:14},
    question: "You’re slow, sinking and already close to a warning. Why can pulling to hold altitude make the sink worse?",
    why: "Pulling for more lift raises angle of attack and induced drag. With no extra power you may slow down, lose even more stall margin and sink faster. Manage power, pitch and yaw together. Reduce angle of attack promptly if a warning starts.",
    change: "As you add power, the nose starts to swing left. How would you keep the airplane coordinated?",
    answer: "More power at a high angle of attack can mean more left yaw in the 172S. Adjust right rudder to stay coordinated as the speed and power change.",
    find: "slow flight, behind the power curve, stall warning, rudder pressure, airspeed tolerance",
    source: "AFH 5 · ACS PA.VII.A",
  },
  "stall": {
    question: "The engine is already at full power when the stall horn sounds. How can you keep the wing from stalling?",
    why: "Lower the nose enough to reduce angle of attack. That lets airflow reattach even when there is no power left to add. Stay coordinated and use the recovery procedure for your airplane.",
    change: "The horn goes quiet and you immediately pull hard to regain height. Why might it sound again?",
    answer: "The pull increases load and angle of attack. A secondary stall can follow even though you just had the wing flying. Return to the desired path smoothly.",
    find: "power on stall, stalled at full power, wing drop, secondary stall, accelerated stall, stall recovery order",
    source: "AFH 5 · PHAK 5",
  },
  "spin": {
    question: "You’re turning left to line up with the runway. You’ll pass the centerline. Why is it dangerous to push harder on the left pedal and pull back while using right aileron to hold the bank?",
    why: "The skid adds yaw. Pulling to keep the nose up brings the wings closer to a stall. If one wing stalls more deeply than the other, unequal drag and lift can sustain rotation. There may be too little height to recover.",
    change: "The airplane is turning steeply downhill and airspeed is climbing fast. What does that suggest?",
    answer: "A spiral dive. In a spiral dive the wing is still below its critical angle of attack and the airplane is accelerating. A developed spin usually shows low, fairly steady indicated airspeed. Use all the cues and follow the appropriate recovery procedure promptly.",
    find: "spin versus spiral dive, autorotation, incipient spin, skidding turn, overshoot final",
    source: "AFH 5, 9 · C172S POH 3, 4",
  },
};
