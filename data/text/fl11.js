// FL11 lesson text · Basic attitude instrument flying. Sources: FAA-H-8083-15B (Instrument Flying Handbook) ch 6–7;
// AFH FAA-H-8083-3C ch 18; ACS FAA-S-ACS-6C PA.VIII.
export default {
  sections: [
    { id: "cp", label: "Control and performance · FAA-H-8083-15B ch 6", title: "Control and performance instruments",
      body: `<p>Cover the horizon and you still need to know two things. <strong>What did I set, and what did it do?</strong> Look at attitude and power, then sample heading, altitude, airspeed, vertical speed and turn indications to check the result. Return to attitude between checks.</p>
<p>When your eyes stay on one dial, that’s <strong>fixation</strong>. Skipping a dial is <strong>omission</strong>. Giving one indication too much weight is <strong>emphasis</strong>. The scan should change with the maneuver. <span class="src">FAA-H-8083-15B ch 6</span></p>`,
      viz: { type: "instpanel" },
      body2: `<p><strong>Try the panel.</strong> Select a climb. The pitch and power change first. Which needles follow? A conventional vertical speed indicator lags. Cross-check airspeed and altitude before correcting. Make a small correction, let the airplane respond and trim away steady pressure. Keep checking.</p>
<p><strong>Who’s outside?</strong> In these exercises you’re flying with an instructor in clear conditions. Agree who watches for traffic and terrain and who takes control if needed. Simulated instrument practice requires a qualified safety pilot and suitable controls. Arrange it with your instructor. <span class="src">14 CFR 91.109(c)</span></p>`,
      kdr: { k: "Instrument cross-check; control and performance instruments.", d: "Fly by attitude and power, confirming with the performance instruments.", r: "Fixation, omission and emphasis.", codes: ["PA.VIII.A.K1d", "PA.VIII.A.R5", "PA.VIII.A.R6", "PA.VIII.A.R8", "PA.VIII.A.R3", "PA.VIII.B.R3", "PA.VIII.C.R3", "PA.VIII.D.R3", "PA.VIII.E.R3", "PA.VIII.A.R4", "PA.VIII.B.R4", "PA.VIII.C.R4", "PA.VIII.D.R4", "PA.VIII.E.R4", "PA.VIII.B.K1", "PA.VIII.C.K1", "PA.VIII.D.K1", "PA.VIII.B.R5", "PA.VIII.C.R5", "PA.VIII.D.R5"] } },
    { id: "man", label: "The basic maneuvers · ACS PA.VIII.A–D", title: "Basic instrument maneuvers",
      body: `<p>You’re established in a level, standard-rate turn. The heading changes <strong>3° per second</strong>. Your instructor wants you to stop on a particular heading. What happens if you wait for that number before you begin to roll out?</p>
<p>Try the turn, then move the slider to start leveling the wings earlier. Compare the two speeds. Both turns start at standard rate and the bank decreases by 3° each second in this example.</p>`,
      viz: { type: "rollout" },
      body2: `<p><strong>Follow the turn.</strong> Cross-check the bank on the attitude indicator and the rate on the turn coordinator. Keep checking the ball, altitude and airspeed. Start rolling out before the target. Coordinate the controls, adjust pitch and power as the wings level and trim if needed. Confirm the new heading. <span class="src">FAA-H-8083-15B ch 7</span></p>
<p><strong>Change altitude.</strong> For a constant-airspeed climb, set climb power and pitch for the target speed. For a descent, reduce power as appropriate and adjust pitch to hold speed. Cross-check heading and altitude trend in each case. Trim once stabilized. Anticipate the level-off and reset pitch, power and trim for level flight. <span class="src">FAA-H-8083-15B ch 7</span></p>
<p>Aim for the assignment. In these private pilot tasks, the straight-and-level and level-off tolerances are ±200 ft, ±20° and ±10 kt. In a standard-rate turn hold altitude within 200 ft and airspeed within 10 kt, then finish within 10° of the assigned heading. <span class="src">ACS PA.VIII.A–D</span></p>`,
      kdr: { k: "Attitude indications; standard-rate turns.", d: "Straight-and-level, climbs, descents and turns to ACS standards by instruments.", r: "Control application by instruments alone.", codes: ["PA.VIII.A.S2", "PA.VIII.B.S3", "PA.VIII.C.S3", "PA.VIII.A.R7", "PA.VIII.B.R6", "PA.VIII.C.R6", "PA.VIII.D.R6", "PA.VIII.B.R7", "PA.VIII.C.R7", "PA.VIII.D.R7", "PA.VIII.B.R8", "PA.VIII.C.R8", "PA.VIII.D.R8"] } },
    { id: "ua", label: "Unusual attitudes · FAA-H-8083-15B ch 7 · ACS PA.VIII.E", title: "Unusual attitude recovery",
      body: `<p>Look for <strong>agreement across instruments</strong>. If the attitude display shows a steep bank, do the heading and turn indication fit? If the nose looks low, is airspeed building as altitude falls? Cross-check promptly. One failed display can give a convincing false picture.</p>
<p>In these examples the turn instrument has its own power and sensor. Check the airplane’s procedures with your instructor. Start the appropriate recovery as soon as you recognize the upset. <span class="src">FAA-H-8083-15B ch 7 · ACS PA.VIII.E</span></p>`,
      viz: { type: "attind", opts: { mode: "unusual" } },
      body2: `<p><strong>Nose high and slowing.</strong> Increase power as needed, lower the nose to prevent a stall and level the wings with coordinated controls. These actions can be nearly simultaneous.</p>
<p><strong>Nose low and accelerating.</strong> Reduce power as appropriate, roll the wings level, then raise the nose smoothly. Pulling hard while banked can tighten a spiral and increase the load on the airplane.</p>
<p><strong>Check the result.</strong> Are the wings level? Is the airspeed stabilizing? Is the altimeter slowing toward a steady indication? Avoid chasing a lagging VSI. Verify performance as well as attitude. <span class="src">FAA-H-8083-15B ch 7 · ACS PA.VIII.E</span></p>
<p><strong>Prevent the upset.</strong> Fatigue, turbulence, a failed display or a long look at a radio can break the scan. Check attitude against other indications, protect airspeed and load limits and keep clear of terrain and traffic. If automation surprises you, apply the aircraft procedure for taking control. Only use modes you understand within their limits. <span class="src">FAA-H-8083-15B ch 7 · AFH 18</span></p>`,
      kdr: { k: "Procedures for recovery from unusual attitudes.", d: "Identify and recover from nose-high and nose-low attitudes.", r: "Control input errors; assessing the attitude.", codes: ["PA.VIII.E.K2", "PA.VIII.E.S1", "PA.VIII.E.R8", "PA.VIII.E.R9", "PA.VIII.E.K1", "PA.VIII.E.K4", "PA.VIII.E.R1", "PA.VIII.E.R5", "PA.VIII.E.R7", "PA.VIII.E.R10"] } },
    { id: "t180", label: "When the horizon disappears · AFH 18", title: "When the horizon disappears",
      body: `<p><strong>Make an escape plan while you still have a horizon.</strong> If visual references disappear, fly by the instruments, stabilize the airplane and get ATC assistance promptly. Declare the emergency and explain that you are a VFR pilot in instrument conditions. Include position if known and altitude. <span class="src">AFH 18 · AIM 6-2</span></p>
<p>In this example the route back is known to be clear of weather and terrain. A shallow, level turn toward the reciprocal heading is an option. Notice how long it takes. Wind can move you away from the original track.</p>`,
      viz: { type: "turn180" },
      body2: `<p>When a turn is needed, the handbook suggests using the smallest practical bank, no more than 10° for a pilot with little instrument experience in this situation. Use small inputs and keep cross-checking. Never descend blindly to search for the ground. <span class="src">AFH 18</span></p>
<p><strong>Speak while you still have options.</strong> Tell the controller what you need on the frequency you’re using. If you can’t establish contact, use 121.5 MHz for emergency help. Approach or Center may provide headings to better conditions. Report your experience and equipment. Say “unable” if an instruction is unsafe, clarify any doubt immediately and keep flying. <span class="src">AIM 6-2-1 · 14 CFR 91.123</span></p>`,
      kdr: { k: "Procedures to regain VMC after inadvertent IMC.", d: "Stabilize by instruments, get ATC help and evaluate a shallow reversal to known clear conditions.", r: "Spatial disorientation; loss of control.", codes: ["PA.VIII.E.K3", "PA.VIII.A.R1", "PA.VIII.A.R2", "PA.VIII.B.R1", "PA.VIII.C.R1", "PA.VIII.D.R1", "PA.VIII.B.R2", "PA.VIII.C.R2", "PA.VIII.D.R2", "PA.VIII.F.K3", "PA.VIII.F.R1", "PA.VIII.F.R2"] } },
    { id: "scn", label: "Flight decisions", title: "When the horizon disappears",
      body: `<p>Pick a reliable reference and decide when to ask for help.</p>`,
      viz: { type: "scenario", opts: { set: "fl11" } },
      kdr: { k: "Instrument decisions: losing the horizon and fixation.", d: "Protect the scan, seek assistance early and assess the escape route.", r: "Spatial disorientation and fixation.", codes: ["PA.VIII.A.R1", "PA.VIII.A.R2", "PA.VIII.A.R5", "PA.VIII.A.R6"] } },
  ],
  prep: {
    expect: ["Flying under a view-limiting device while your CFI watches outside.", "Straight-and-level first, then climbs, descents and turns to headings.", "Unusual attitudes: your CFI sets one up while your eyes are closed, then hands you the controls."],
    chairfly: ["Say the scan: \"Attitude, airspeed, attitude, altimeter, attitude, heading.\"", "Use two indications to explain how you would recognize a nose-high or nose-low attitude.", "Rehearse a call for help to ATC. What would you need to know before reversing course?"],
    mistakes: ["Fixating on the altimeter while the heading wanders.", "Big pitch changes instead of a degree or two.", "Pulling before leveling the wings in a nose-low attitude."],
    debrief: ["Which instrument did you fixate on?", "Did you hold ±200 ft and ±20°?", "How did the unusual attitude feel compared with what the instruments showed?"],
  },
};

export const reasoning = {
  "ua": {
    question: "Why can pulling harder in a steep nose-low turn make the recovery more difficult?",
    why: "With the lift vector tilted, part of the extra lift tightens the turn. Pulling hard also increases load while the airspeed is building. Manage power and bank before smoothly easing out of the dive.",
    change: "The wings are level now, but altitude keeps falling rapidly and airspeed is increasing. Is the recovery complete?",
    answer: "No. Level wings tell you about bank. Check pitch and performance together. Follow the aircraft’s recovery procedure, control the load and airspeed, then verify that the trends stabilize.",
    find: "unusual attitude recovery,nose high,nose low,spiral dive,attitude indicator failure,check the result",
    source: "IFH 7 · ACS PA.VIII.E",
  },
};
