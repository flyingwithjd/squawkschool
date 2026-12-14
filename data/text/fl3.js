export default {
  sections: [
    { id: "slow", label: "Slow flight · AFH 5", title: "Slow flight",
      body: `<p>The aim is to recognize a shrinking margin. In the private pilot exercise, fly <strong>just above a warning</strong>. A little more angle of attack or load, or a reduction in power, would produce the warning. Keep the controls coordinated. <span class="src">ACS PA.VII.A.S3</span></p>
<p>Move the angle of attack toward the critical angle. Watch the airflow separate. In an airplane, changes in control feel, sound and response are additional clues.</p>`,
      viz: { type: "aoa" },
      body2: `<p>Behind the power curve, use pitch to manage airspeed and power to manage altitude. Each change affects the other. Balance yaw with rudder. A skid near a stall can lead to a spin. If you get a warning in slow flight, correct promptly.</p>
<p><strong>Before practice</strong>, clear the area with your instructor. Brief recovery, watch for traffic and guard against fixation on the airspeed indicator. Finish at or above 1,500 ft AGL. The private pilot targets are altitude ±100 ft, heading ±10°, airspeed +10/−0 kt and bank ±10°. <span class="src">AFH 5 · ACS PA.VII.A</span></p>`,
      kdr: { k: "Flight at high AOA; control effectiveness.", d: "Slow flight to ACS standards.", r: "Inadvertent slow flight leading to loss of control.", codes: ["PA.VII.A.S3", "PA.VII.A.S5", "PA.VII.A.R1", "PA.VII.A.R2", "PA.VII.A.R3", "PA.VII.A.R5", "PA.VII.A.R6"] } },
    { id: "stall", label: "Stalls · AFH 5", title: "Stall recognition and recovery",
      body: `<p><strong>What if the horn stays quiet?</strong> A wing can stall at any airspeed when its critical angle of attack is exceeded. The 172S warning normally sounds 5 to 10 knots before the stall. Warning devices can fail, and the time available can be short. <span class="src">C172S POH 4, 7</span></p>
<p>Feel for buffet or weaker controls. Watch the pitch and descent trend. Listen for a change in airflow. The wing design, power and configuration affect the cues. A full stall can bring a nose drop, a wing drop or a pronounced sink. Don’t wait for a dramatic break.</p>`,
      viz: { type: "loadfactor" },
      body2: `<p>Load factor raises stall speed, so a wing can stall above the published speed in a steep turn or a hard pull. That is an accelerated stall. <span class="src">PHAK 5</span> <span class="dim">Confirm with your CFI and your aircraft's POH.</span></p>
<p><strong>Unexpected warning?</strong> Act immediately. Take manual control, disconnect automation as applicable and reduce angle of attack. Level the wings, adjust power as needed and recover smoothly using the POH. Pulling too soon can cause a second stall. Only explore full stalls in a planned, supervised exercise at a safe altitude. <span class="src">AFH 5</span></p>`,
      kdr: { k: "Stall aerodynamics and recovery fundamentals.", d: "Recognize the earliest cues and explain how to reduce angle of attack.", r: "Secondary, accelerated and cross-control stalls.", codes: ["PA.VII.B.K4", "PA.VII.C.K1", "PA.VII.B.R5", "PA.VII.B.K2", "PA.VII.C.K2", "PA.VII.B.R2", "PA.VII.C.R2", "PA.VII.B.R3", "PA.VII.C.R3", "PA.VII.C.R4", "PA.VII.D.R2"] } },
    { id: "spin", label: "Spin awareness · AFH 5, POH 4", title: "Spin awareness: stall plus yaw",
      body: `<p>A spin needs a stall and yaw. Coordination reduces the risk. A centered ball by itself cannot prove the wing is safe. The dangerous case is a skidding turn near the ground, such as adding inside rudder to tighten an overshot turn to final while pulling back. <span class="src">AFH 5</span></p>
<p>172S POH recovery: throttle idle and ailerons neutral; full rudder opposite the rotation; just after the rudder reaches the stop, wheel briskly forward far enough to break the stall; hold until rotation stops; neutralize rudder and recover smoothly from the dive. <span class="src">POH 4</span> Check the actual model, loading, limitations and placards with an instructor. Utility category alone does not authorize spins. <span class="dim">Confirm with your CFI and your aircraft's POH.</span></p>`,
      kdr: { k: "Spin causes, phases and recovery.", d: "Explain spin recovery for your airplane.", r: "Cross-controlled flight at low altitude.", codes: ["PA.VII.D.K1", "PA.VII.D.K2", "PA.VII.D.K3"] } },
    { id: "scn", label: "Flight decisions", title: "At the first sign of a stall",
      body: `<p>Think about what restores control first and what can safely wait.</p>`,
      viz: { type: "scenario", opts: { set: "fl3" } },
      kdr: { k: "Stall decisions: an unexpected stall warning and a wing drop.", d: "Reduce angle of attack first; practice at a safe altitude.", r: "Inadvertent stalls from distraction.", codes: ["PA.VII.A.R1", "PA.VII.C.R3", "PA.VII.B.R4", "PA.VII.B.R5"] } },
  ],
  prep: {
    expect: ["Clearing turns, then slow flight with turns, climbs and descents.", "Power-off stalls from an approach configuration; power-on stalls from a climb.", "Your instructor will set the standard: impending or full stall."],
    chairfly: ["Say the clearing turn, then each step of a power-off stall entry and recovery.", "Practice the recovery words: \"Pitch down. Wings level. Power. Climb.\"", "Picture where your feet go when the nose yaws."],
    mistakes: ["Recovering by rolling level before lowering the nose.", "Not enough right rudder in power-on stalls.", "Pulling too hard during recovery and causing a secondary stall."],
    debrief: ["Which cues came first: sound, feel, buffet or horn?", "How much altitude did each recovery take?", "Was the ball centered at the break?"],
  },
};
