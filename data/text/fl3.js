export default {
  sections: [
    { id: "slow", label: "Slow flight · AFH 5", title: "Slow flight",
      body: `<p>Could you tell you were getting slow with the airspeed indicator covered? The private pilot exercise asks you to fly <strong>just above stall warning speed</strong>. Stay coordinated. A little more angle of attack or load, or a reduction in power, would bring on the warning. <span class="src">ACS PA.VII.A.S3</span></p>
<p>Move the angle of attack toward the critical angle. Watch the airflow separate. As the airplane slows, less air pressure on the controls can make them feel soft. Watch the nose for yaw as you add power. Use just enough rudder to stay coordinated.</p>`,
      viz: { type: "aoa" },
      body2: `<p>Behind the power curve, think pitch for airspeed and power for altitude. If you’re sinking at your target speed, pulling alone adds drag. Add power as needed and adjust pitch and rudder together. <strong>If a warning starts</strong>, promptly reduce angle of attack and recover.</p>
<p><strong>Before practice</strong>, clear the area with your instructor and brief the recovery. Scan outside throughout. In a single-engine airplane, plan to finish slow flight and stalls at or above 1,500 ft AGL. Allow extra height for recovery.</p>
<p>Private pilot slow flight targets are altitude ±100 ft, heading ±10°, bank ±10° and airspeed +10/−0 kt. For a 55 kt target, 54 is already outside the range. <span class="src">AFH 5 · ACS PA.VII.A</span></p>`,
      kdr: { k: "Flight at high AOA; control effectiveness.", d: "Slow flight to ACS standards.", r: "Inadvertent slow flight leading to loss of control.", codes: ["PA.VII.A.S3", "PA.VII.A.S5", "PA.VII.A.R1", "PA.VII.A.R2", "PA.VII.A.R3", "PA.VII.A.R5", "PA.VII.A.R6"] } },
    { id: "stall", label: "Stalls · AFH 5", title: "Stall recognition and recovery",
      body: `<p><strong>What if the horn stays quiet?</strong> A wing can stall at any airspeed when its critical angle of attack is exceeded. The 172S warning normally sounds 5 to 10 knots before the stall. Warning devices can fail, and the time available can be short. <span class="src">C172S POH 4, 7</span></p>
<p>Feel for buffet or weaker controls. Watch the pitch and descent trend. Listen for a change in airflow. The wing design, power and configuration affect the cues. A full stall can bring a nose drop, a wing drop or a pronounced sink. Don’t wait for a dramatic break.</p>`,
      viz: { type: "loadfactor" },
      body2: `<p>Load factor raises stall speed as you pull harder. A steep level turn or a sharp pull-up can produce an <strong>accelerated stall</strong> well above the chart’s 1 g speed. <span class="src">PHAK 5</span></p>
<p><strong>Unexpected stall warning?</strong> Act immediately. Follow your airplane’s handbook. Walk through the FAA’s general sequence for the equipment installed. <span class="src">AFH 5 · Fig 5-10</span></p>
<ol><li>Disconnect the autopilot or wing leveler.</li><li>Pitch down enough to reduce angle of attack and stop the stall indications. Counter yaw with rudder.</li><li>Roll the wings level with coordinated controls.</li><li>Apply power as needed.</li><li>Retract spoilers or speedbrakes if fitted.</li><li>Return smoothly to the desired flight path.</li></ol>
<p>Trying to raise a dropped wing with abrupt aileron while stalled can worsen the drop. Pulling hard in the recovery can stall the wing again. Practice with an instructor at a safe altitude.</p>`,
      kdr: { k: "Stall aerodynamics and recovery fundamentals.", d: "Recognize the earliest cues and explain how to reduce angle of attack.", r: "Secondary, accelerated and cross-control stalls.", codes: ["PA.VII.B.K4", "PA.VII.C.K1", "PA.VII.B.R5", "PA.VII.B.K2", "PA.VII.C.K2", "PA.VII.B.R2", "PA.VII.C.R2", "PA.VII.B.R3", "PA.VII.C.R3", "PA.VII.C.R4", "PA.VII.D.R2"] } },
    { id: "spin", label: "Spin awareness · AFH 5, POH 4", title: "How a stall becomes a spin",
      body: `<p>A spin needs a stall and yaw. Picture overshooting the turn to final. Adding inside rudder to swing the nose around creates a skid. Pulling to keep the nose up can stall the airplane. One wing stalls more deeply, and the airplane starts to roll and yaw on its own. <strong>Go around early</strong> if you can’t make a normal turn onto final. <span class="src">AFH 5, 9</span></p>`,
      viz: { type: "spin" },
      body2: `<p><strong>Spin awareness</strong> is the private pilot goal. Check the actual POH and placards with your instructor. On the 172S NAV III shown here, intentional spins require utility loading, empty rear seats, no baggage and flaps up. Other limitations apply. <span class="src">C172S POH 2, 4</span></p>
<p><strong>Inadvertent spin in this 172S</strong> <span class="src">C172S POH 3, 4</span></p>
<ol><li>Bring the throttle to idle and neutralize the ailerons.</li><li>Apply and hold full rudder against the rotation.</li><li>Just after the rudder reaches its stop, move the wheel briskly forward enough to break the stall.</li><li>Maintain those inputs until rotation stops. As it stops, center the rudder and ease out of the dive.</li></ol>
<p>For a different airplane, use its own recovery procedure.</p>`,
      kdr: { k: "Spin causes, phases and recovery.", d: "Explain spin recovery for your airplane.", r: "Cross-controlled flight at low altitude.", codes: ["PA.VII.D.K1", "PA.VII.D.K2", "PA.VII.D.K3"] } },
    { id: "scn", label: "Flight decisions", title: "At the first sign of a stall",
      body: `<p>Think about what restores control first and what can safely wait.</p>`,
      viz: { type: "scenario", opts: { set: "fl3" } },
      kdr: { k: "Stall decisions: an unexpected stall warning and a wing drop.", d: "Reduce angle of attack first; practice at a safe altitude.", r: "Inadvertent stalls from distraction.", codes: ["PA.VII.A.R1", "PA.VII.C.R3", "PA.VII.B.R4", "PA.VII.B.R5"] } },
  ],
  prep: {
    expect: ["Clearing turns, then slow flight with turns, climbs and descents.", "Power-off stalls from an approach configuration and power-on stalls from a climb.", "Brief the recovery cue for this exercise with your instructor."],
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
    change: "The nose starts to swing left as you add power. What else changes?",
    answer: "More power at a high angle of attack can mean more left yaw in the 172S. Adjust right rudder to stay coordinated as the speed and power change.",
    find: "slow flight, behind the power curve, stall warning, rudder pressure, airspeed tolerance",
    source: "AFH 5 · ACS PA.VII.A",
  },
  "stall": {
    question: "If the engine is already at full power, how can you stop a stall developing?",
    why: "Lower the nose enough to reduce angle of attack. That lets airflow reattach even when there is no power left to add. Stay coordinated and use the recovery procedure for your airplane.",
    change: "The horn goes quiet and you immediately pull hard to regain height. Why might it sound again?",
    answer: "The pull increases load and angle of attack. A secondary stall can follow even though you just had the wing flying. Return to the desired path smoothly.",
    find: "power on stall, stalled at full power, wing drop, secondary stall, accelerated stall, stall recovery order",
    source: "AFH 5 · PHAK 5",
  },
  "spin": {
    question: "Why can trying to turn faster with the inside rudder be so dangerous on final?",
    why: "The skid adds yaw. Pulling to keep the nose up brings the wings closer to a stall. If one wing stalls more deeply than the other, unequal drag and lift can sustain rotation. There may be too little height to recover.",
    change: "The airplane is turning steeply downhill and airspeed is climbing fast. What does that suggest?",
    answer: "A spiral dive. The wing is flying and the airplane is accelerating. A developed spin usually shows low, fairly steady indicated airspeed. Use all the cues and follow the appropriate recovery procedure promptly.",
    find: "spin versus spiral dive, autorotation, incipient spin, skidding turn, overshoot final",
    source: "AFH 5, 9 · C172S POH 3, 4",
  },
};
