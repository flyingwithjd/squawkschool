// FL10 lesson text · Stalls and spins in depth. Sources: AFH FAA-H-8083-3C ch 5; PHAK FAA-H-8083-25C ch 5;
// ACS FAA-S-ACS-6C PA.VII.B–D. Spin timing example from 172S NAV III POH §§3, 4.
export default {
  sections: [
    { id: "poweroff", label: "Power-off stalls · AFH 5 · ACS PA.VII.B", title: "Power-off stalls",
      body: `<p>You’re gliding toward a landing site that now looks out of reach. Pulling back to stretch the glide can trade away the airspeed you need. As speed falls, the wing needs a higher angle of attack for the same lift. Another pull can push it past the critical angle. Protect glide speed and choose a reachable site. On an unstable approach with power available, <strong>go around early</strong>.</p>
<p><strong>Unexpected stall warning?</strong> Reduce angle of attack immediately and follow the airplane’s recovery procedure. A horn can fail. Feel for buffet or soft controls and watch for an increasing sink. A full stall can show up as a nose drop, a wing drop or a pronounced sink. <span class="src">AFH 5, 9</span></p>`,
      viz: { type: "worked", opts: { example: "fl10/poweroff" } },
      body2: `<p><strong>Brief the demonstration.</strong> With your instructor, clear the area. For both private pilot single-engine stall tasks, choose enough height to <em>finish</em> at least 1,500 ft AGL. Include room for the recovery, rising terrain and a safety margin.</p>
<p>Start the power-off task in a stabilized descent in the assigned approach or landing configuration. Stay coordinated and change pitch smoothly. In straight flight hold heading within ±10°. In a turn the assigned bank is at most 20°, with a ±10° tolerance. Aim for the assigned bank.</p>
<p>Call out the warning cues. In this planned full-stall demonstration, recover promptly when the stall occurs. <strong>Reducing angle of attack</strong> below critical allows the airflow to reattach. Control yaw and follow your airplane’s recovery procedure. Configure as recommended, accelerate to V<sub>X</sub> or V<sub>Y</sub> and return to the assigned flight conditions. <span class="src">ACS PA.VII.B · AFH 5</span></p>`,
      kdr: { k: "An unexpected stall warning on approach calls for an immediate reduction in angle of attack.", d: "Imagine the horn stays silent. Name two other signs the wing may be nearing a stall.", r: "Waiting for the nose to drop can waste what little height you have left on final.", codes: ["PA.VII.B.K1", "PA.VII.B.K4", "PA.VII.B.S2", "PA.VII.B.S6", "PA.VII.B.S7", "PA.VII.B.S9", "PA.VII.B.R2", "PA.VII.B.R3", "PA.VII.B.R4", "PA.VII.B.R1", "PA.VII.B.K3", "PA.VII.B.R6"] } },
    { id: "poweron", label: "Power-on stalls · AFH 5 · ACS PA.VII.C", title: "Power-on stalls",
      body: `<p>A <strong>power-on stall</strong> models the risk during departure or a go-around. The engine can be at full power while the wing reaches its critical angle of attack. Picture a line from the wing’s leading edge to its trailing edge. That’s the chord. In a side view, compare its angle above the horizon with the direction the airplane travels through the air.</p>
<p>Hold the chord 12° above horizontal. At first the airplane climbs at 8° above horizontal. Then it sinks at 4° below horizontal. Subtract the flight path angle from the chord angle, counting a descent as negative. How does the angle of attack change?</p>
<p>In many trainers, high power and low speed tend to swing the nose left. Look over the nose and use enough rudder to stay coordinated. If the airplane yaws close to the stall, one wing can stall more deeply and drop. <span class="src">PHAK 5 · AFH 5</span></p>`,
      viz: { type: "worked", opts: { example: "fl10/poweron" } },
      body2: `<p><strong>For the test</strong>, clear the area and allow room to finish at least 1,500 ft AGL in a single-engine airplane. The evaluator assigns the takeoff, departure or cruise configuration and a setting of at least <strong>65 percent power</strong>. Moving the throttle 65% of its travel doesn’t establish that power. Use engine indications and the applicable power data for the airplane and conditions.</p>
<p>Change pitch smoothly and stay coordinated. Hold heading within ±10° or the assigned bank (up to 20°) within ±10°. Acknowledge the cues and recover promptly after the full stall per the POH. Configure as recommended, accelerate to V<sub>X</sub> or V<sub>Y</sub> and return to the assigned conditions. <span class="src">ACS PA.VII.C</span></p>
<p>High density altitude can limit climb. Avoid wind shear and microbursts. A gust can change angle of attack rapidly. Respond to an <strong>unexpected</strong> warning immediately by reducing angle of attack, controlling yaw and following the recovery procedure. <span class="src">AFH 5, 6</span></p>`,
      kdr: { k: "With pitch unchanged, a steeper descent through the air increases angle of attack.", d: "Sketch the chord 12° above horizontal and the flight path 4° below. What angle separates them?", r: "At high power and low speed, unchecked yaw near a stall can let one wing drop.", codes: ["PA.VII.C.K3", "PA.VII.C.K4", "PA.VII.C.S4", "PA.VII.C.S6", "PA.VII.C.S7", "PA.VII.C.S9", "PA.VII.C.R3", "PA.VII.C.R1", "PA.VII.C.R4", "PA.VII.C.R6"] } },
    { id: "other", label: "Accelerated, cross-control, trim, secondary · AFH 5", title: "Accelerated and cross-control stalls",
      body: `<p>You’ve overshot the turn from base to final. Excess inside rudder can swing the nose around while the airplane keeps sliding outside the turn. You apply opposite aileron to stop the bank increasing, then pull to keep the nose up. At high angle of attack a wing can drop abruptly. A <strong>cross-control stall</strong> can become a spin very close to the ground.</p>
<p>Go around early if a normal turn won’t work. Compare that skid with a deliberate sideslip on a straight final. In a sideslip, bank counters crosswind drift and opposite rudder aligns the nose with the runway. You still need a safe margin above the stall. <span class="src">AFH 5, 9</span></p>`,
      viz: { type: "worked", opts: { example: "fl10/other" } },
      body2: `<p><strong>Three other ways to run out of margin</strong> <span class="src">AFH 5 · ACS PA.VII.C.R5</span></p>
<ul><li>An <strong>accelerated stall</strong> can follow a hard pull in a turn or a dive recovery. The added load raises stall speed. Respond to the warning even if the airspeed looks high.</li>
<li>An <strong>elevator trim stall</strong> can follow a go-around with nose-up approach trim. Power and propwash can pitch the nose up quickly. Anticipate the force, control pitch and yaw, then retrim as needed.</li>
<li>A <strong>secondary stall</strong> happens when you exceed the critical angle again during recovery. Pulling hard to save altitude can do it. Reduce angle of attack again and recover smoothly according to the POH.</li></ul>`,
      kdr: { k: "Excess inside rudder can point the nose down the runway while the airplane skids past it.", d: "What does the rudder do in a crosswind sideslip versus a skidding turn to final?", r: "Pulling hard to salvage a skidding turn can trigger a stall and spin close to the ground.", codes: ["PA.VII.B.R5", "PA.VII.C.R5", "PA.VII.B.R1"] } },
    { id: "spin", label: "Spin awareness · AFH 5 · ACS PA.VII.D", title: "Spin awareness",
      body: `<p>A <strong>spin</strong> needs a stall and yaw. One wing stalls more deeply than the other. The difference in lift and drag can keep the airplane rolling and yawing on its own as it descends. That motion is <strong>autorotation</strong>.</p>
<p><strong>What comes before a developed spin?</strong> Look for yaw with stall cues. In the incipient phase, rotation and descent are still changing. In a developed spin, the motion settles into a repeating pattern and indicated airspeed is usually low and steady. Compare the spiral dive, where the wings are flying and airspeed rises rapidly. Start the appropriate recovery immediately. <span class="src">AFH 5</span></p>`,
      viz: { type: "spin" },
      body2: `<p><strong>What does PARE leave out?</strong> The letters stand for power, ailerons, rudder and elevator. The airplane’s handbook gives the order, timing and follow-through. In the <strong>172S NAV III</strong> example, for an inadvertent spin, use the following sequence. <span class="src">POH 3, 4</span></p>
<ol><li>Bring <strong>power</strong> to idle and neutralize <strong>ailerons</strong>.</li>
<li>Apply and hold full <strong>rudder</strong> against the rotation.</li>
<li>Just after the rudder reaches its stop, move the wheel briskly forward far enough to break the stall with <strong>elevator</strong>. Hold these inputs until rotation stops.</li>
<li>As rotation stops, center the rudder and ease out of the dive. An abrupt pull can produce another stall.</li></ol>
<p>Private pilot applicants need spin awareness. Many airplanes prohibit intentional spins. Check the exact airplane’s POH, loading and placards. <span class="src">ACS PA.VII.D · 14 CFR 91.9</span></p>
<p>Before stall practice brief who scans for traffic and who takes control. Stop if traffic, a distraction or rising terrain threatens your recovery area. Turbulence can change angle of attack and yaw. Avoid wind shear and microbursts. High density altitude can reduce climb performance after recovery. <span class="src">AFH 5</span></p>`,
      kdr: { k: "In a spin, one wing stalls more deeply. Unequal lift and drag can sustain the rotation.", d: "Compare a developed spin with a spiral dive. Sketch the usual indicated airspeed trend for each.", r: "Waiting to see a fully developed spin can use up the height needed for recovery.", codes: ["PA.VII.D.K1", "PA.VII.D.K2", "PA.VII.D.K3", "PA.VII.D.R1", "PA.VII.D.R4", "PA.VII.D.R5", "PA.VII.D.R6", "PA.VII.B.R7", "PA.VII.C.R7", "PA.VII.B.R8", "PA.VII.C.R8"] } },
    { id: "scn", label: "Flight decisions", title: "A turning stall or a spin?",
      body: `<p>Use the airplane’s motion to identify the problem and the first recovery priority.</p>`,
      viz: { type: "scenario", opts: { set: "fl10" } },
      kdr: { k: "A hard pull raises the load factor. Stall speed rises with it.", d: "Talk through the round-gauge 172S spin recovery. What changes the instant rotation stops?", r: "A rushed pullout after rotation stops can overload the airplane or cause another stall.", codes: ["PA.VII.D.R1", "PA.VII.D.R3", "PA.VII.C.R5", "PA.V.A.R1"] } },
  ],
  prep: {
    expect: ["Brief the practice area, coordination and recovery floor.", "Work with your instructor on planned power-off and power-on stalls, straight and in shallow turns.", "Discuss how to prevent a spin and how your aircraft’s recovery procedure works."],
    chairfly: ["Imagine the airspeed indicator is hard to read. Name two other cues of an approaching stall.", "Compare the response to a warning in a planned full stall and one on final.", "Visualize an overshoot on final. When will you commit to going around?"],
    mistakes: ["Rolling with aileron before reducing the angle of attack.", "Pulling up too soon and stalling again.", "Letting the ball slide out during the stall."],
    debrief: ["Which cues did you notice first?", "How much altitude did each recovery take?", "Did you stay coordinated?"],
  },
};

export const reasoning = {
  "poweroff": {
    question: "A pilot practices recovering from a full stall at altitude with an instructor. What should that pilot do if the warning horn sounds unexpectedly on final?",
    why: "On approach, respond to an unexpected warning immediately. A planned full stall is a supervised exercise at altitude, with the area cleared and recovery briefed.",
    change: "During single-engine stall practice the terrain rises from 700 to 1,200 ft MSL. To finish at least 1,500 ft above the higher ground, what minimum altitude must you allow in feet MSL?",
    answer: "At 2,700 ft MSL. Start with extra room to finish the entire task at least 1,500 ft above the terrain. Allow for altitude loss during recovery.",
    find: "stall horn,buffet,power off stall,stall warning,stretch glide,stall height",
    source: "ACS PA.VII.B · AFH 5",
  },
  "poweron": {
    initial: 1,
    question: "Why can the wing stall in a go-around with full power and the nose only slightly high?",
    why: "Angle of attack depends on the angle between the wing chord and the relative wind. A sinking flight path can make that angle large even with a modest nose-up attitude. Raising the nose while still sinking can drive the wing past its critical angle of attack.",
    change: "During a go-around the wing chord stays 12° above the horizon. As the flight path changes from a descent to an 8° climb, what happens to angle of attack?",
    answer: "The angle of attack decreases as the upward path gets closer to the chord line. Check the actual flight path and coordination. A power setting by itself cannot guarantee a climb.",
    find: "departure stall,power on stall,pitch versus flight path angle,takeoff trim",
    source: "PHAK 5 · AFH 5",
  },
  "other": {
    question: "You’ve used opposite aileron and rudder to land in a crosswind. Why could those same crossed controls be dangerous if you’re skidding through a turn close to a stall?",
    why: "In a crosswind sideslip, bank stops drift and rudder keeps the nose aligned. In a skidding turn, excess inside rudder forces the nose around. Opposite aileron and a pull at high angle of attack can lead to a sudden wing drop.",
    change: "You’re about to overshoot final and feel tempted to use more rudder and back pressure. What can you do instead?",
    answer: "Go around early while the airplane is under control. If there is already a stall warning, reduce angle of attack immediately and follow the recovery procedure.",
    find: "overshoot,base to final,skid,cross control stall,deliberate sideslip",
    source: "AFH 5, 9",
  },
  "spin": {
    question: "Why can a stalled airplane keep turning on its own?",
    why: "With yaw, one wing can be more deeply stalled. The combination of unequal lift and drag can sustain roll and yaw. That self-sustaining rotation is called autorotation.",
    change: "In a Nav III 172S spin, power is idle, ailerons are neutral and opposite rudder has reached its stop. Should the pilot wait for rotation to stop before moving the wheel forward?",
    answer: "No. Move the wheel briskly forward enough to break the stall just after full opposite rudder. Hold the prescribed inputs until rotation stops. Then center rudder and recover smoothly from the dive.",
    find: "spin awareness,PARE,opposite rudder,rotation,developed spin,incipient spin",
    source: "AFH 5 · C172S NAV III POH 3, 4",
  },
};
