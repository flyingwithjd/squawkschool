// FL10 lesson text · Stalls and spins in depth. Sources: AFH FAA-H-8083-3C ch 5; PHAK FAA-H-8083-25C ch 5;
// ACS FAA-S-ACS-6C PA.VII.B–D; generic POH wording.
export default {
  sections: [
    { id: "poweroff", label: "Power-off stalls · AFH 5 · ACS PA.VII.B", title: "Power-off stalls",
      body: `<p>Imagine stretching a glide to reach the runway. Pulling the nose up as speed falls can take the wing to its critical angle of attack. <strong>In flight, respond to an unexpected stall warning immediately.</strong> Reduce the angle of attack and follow your airplane’s recovery procedure.</p>
<p>A planned <strong>power-off stall</strong> with your instructor demonstrates the cues in an approach or landing configuration. For the private pilot single-engine task, clear the area and choose an entry altitude high enough to <em>finish</em> at least 1,500 ft AGL. Allow room for recovery, changing terrain and an additional safety margin. <span class="src">AFH 5 · ACS PA.VII.B</span></p>`,
      viz: { type: "aoa" },
      body2: `<p><strong>What to notice</strong> · Starting from a stabilized descent, the instructor guides a gradual pitch change. Notice control feel, warning indications and buffet. Cues vary by airplane. For this planned demonstration, acknowledge the cues and recover promptly after the full stall.</p>
<p>Reducing angle of attack unstalls the wing. Follow the POH to recover, level the wings, manage power and return to the desired flight path. Pulling abruptly to regain altitude can stall the wing again. <span class="src">AFH 5 · ACS PA.VII.B.S3–9</span></p>
<p><strong>Break the chain.</strong> A distracted pilot on final may pull to stretch the glide as the runway appears to slip away. Keep checking speed and descent, avoid a skidding turn, and go around early if the approach is unstable. Avoid wind shear and microbursts. A gust can change angle of attack abruptly and high density altitude can reduce climb performance. <span class="src">AFH 5, 9</span></p>`,
      kdr: { k: "Power-off stall aerodynamics, cues and recovery.", d: "Power-off stalls to ACS standards, finishing above 1,500 ft AGL.", r: "Inadvertent stall on approach; stall warning limits.", codes: ["PA.VII.B.K1", "PA.VII.B.K4", "PA.VII.B.S2", "PA.VII.B.S7", "PA.VII.B.R1", "PA.VII.B.K3", "PA.VII.B.R6"] } },
    { id: "poweron", label: "Power-on stalls · AFH 5 · ACS PA.VII.C", title: "Power-on stalls",
      body: `<p>A <strong>power-on stall</strong> models the risk during departure or a go-around. The engine can be producing plenty of power while the wing reaches its critical angle of attack.</p>
<p>For the private pilot demonstration with an instructor, clear the area and plan the same minimum completion height as the power-off task. The evaluator assigns the configuration and power, at least <strong>65 percent power</strong>. Throttle position alone does not tell you the power being produced. <span class="src">ACS PA.VII.C.S1–5</span></p>
<p>In many trainers the nose wants to yaw left as speed falls. Stay coordinated. In this planned exercise, recognize the cues and recover promptly after the full stall using your POH. In an unexpected situation, respond at the first indication by reducing angle of attack. <span class="src">AFH 5 · ACS PA.VII.C.S7–8</span></p>`,
      body2: `<p>At high density altitude, a weak climb can tempt a pilot to keep pitching up. A gust can use the remaining margin. Avoid microbursts and wind shear. Respond to a real warning promptly, reduce angle of attack and use the airplane’s recovery procedure. Control yaw and avoid a hard pull during recovery. <span class="src">AFH 5, 6</span></p>`,
      viz: { type: "worked", opts: { example: "fl10/poweron" } },
      kdr: { k: "Power-on stall factors and recovery.", d: "Power-on stalls to ACS standards with at least 65% power.", r: "Departure stall; uncoordinated flight at high power.", codes: ["PA.VII.C.K3", "PA.VII.C.K4", "PA.VII.C.S4", "PA.VII.C.S7", "PA.VII.C.R1", "PA.VII.C.R4", "PA.VII.C.R6"] } },
    { id: "other", label: "Accelerated, cross-control, trim, secondary · AFH 5", title: "Accelerated and cross-control stalls",
      body: `<p>These four are why stalls happen at "normal" speeds near the ground. The ACS expects you to know them; your CFI may demonstrate some. <span class="src">ACS PA.VII.C.R5 · AFH 5</span></p>
<ul><li><strong>Accelerated stall</strong>: load factor raises the stall speed. An abrupt pull, or a steep turn with too much back-pressure, stalls the wing well above the 1 G stall speed.</li>
<li><strong>Cross-control stall</strong>: overshooting the turn to final, a pilot adds inside rudder to tighten it, holds opposite aileron against the steepening bank and pulls. The low wing stalls first and the airplane can roll under, toward a spin. Fix an overshoot with a go-around, never with rudder.</li>
<li><strong>Elevator trim stall</strong>: on a go-around with nose-up approach trim, full power pitches the nose up steeply. Hold firm forward pressure and retrim.</li>
<li><strong>Secondary stall</strong>: pulling out of a stall recovery too quickly, before the airplane has regained speed, stalls it again.</li></ul><span class="src">AFH 5</span>`,
      viz: { type: "steepturn" },
      kdr: { k: "Secondary, accelerated, elevator trim and cross-control stalls.", d: "Recognize the setups and avoid them.", r: "Low-altitude stall or spin in the pattern.", codes: ["PA.VII.B.R5", "PA.VII.C.R5", "PA.VII.B.R1"] } },
    { id: "spin", label: "Spin awareness · AFH 5 · ACS PA.VII.D", title: "Spin awareness",
      body: `<p>A <strong>spin</strong> is an aggravated stall with autorotation: one wing is more deeply stalled than the other, and the airplane rotates while it descends. It needs both a <strong>stall</strong> and <strong>yaw</strong>. Coordinated flight and a prompt stall recovery keep one from starting. <span class="src">AFH 5</span></p>`,
      viz: { type: "spin" },
      body2: `<p>The AFH's general recovery, unless your airplane's POH says otherwise: <strong>power</strong> to idle, <strong>ailerons</strong> neutral, full <strong>rudder</strong> opposite the rotation, then brisk forward <strong>elevator</strong> to break the stall. When the rotation stops, neutralize the rudder and ease out of the dive. <span class="src">AFH 5</span></p>
<p>Private pilot applicants need spin <em>awareness</em>, not spin training. Many trainers prohibit intentional spins, or allow them only in the utility category at limited weight and CG. Check your airplane's POH limitations and placards. <span class="src">ACS PA.VII.D · 14 CFR 91.9</span></p>
<p><strong>What comes before the rotation?</strong> The entry develops into an incipient spin as the stall and yaw produce rotation. A developed spin has a more settled rotation and descent. Recovery stops rotation and restores unstalled flight before the pullout. Never wait for a particular phase to act. <span class="src">AFH 5</span></p>
<p>Turbulence may rapidly change angle of attack and yaw. Avoid wind shear, microbursts and conditions that reduce recovery margin. High density altitude limits climb performance. Before any stall exercise, agree who clears for traffic and who takes control. Stop the exercise if distraction, another airplane or inadequate height threatens the recovery area. <span class="src">AFH 5 · ACS PA.VII</span></p>`,
      kdr: { k: "Spin causes and phases; spin recovery.", d: "Explain spin entry, phases and the recovery steps.", r: "Inadvertent spin at low altitude; loss of control.", codes: ["PA.VII.D.K1", "PA.VII.D.K2", "PA.VII.D.K3", "PA.VII.D.R1", "PA.VII.D.R4", "PA.VII.D.R5", "PA.VII.D.R6", "PA.VII.B.R7", "PA.VII.C.R7", "PA.VII.B.R8", "PA.VII.C.R8"] } },
    { id: "scn", label: "Flight decisions", title: "A turning stall or a spin?",
      body: `<p>Use the airplane’s motion to identify the problem and the first recovery priority.</p>`,
      viz: { type: "scenario", opts: { set: "fl10" } },
      kdr: { k: "Spin and accelerated stall decisions.", d: "Recover with PARE and by unloading.", r: "Loss of control in a steep turn or stall.", codes: ["PA.VII.D.R1", "PA.VII.D.R3", "PA.VII.C.R5", "PA.V.A.R1"] } },
  ],
  prep: {
    expect: ["Clearing turns, then power-off and power-on stalls, straight and in shallow turns.", "Your CFI may demonstrate an accelerated, cross-control or trim stall.", "Recoveries until they're automatic."],
    chairfly: ["Say the recovery: \"Nose down until the warning stops, wings level, power, back to the flight path.\"", "Feel for right rudder in a power-on stall.", "Picture an overshoot on final and say \"Go around\", not \"more rudder\"."],
    mistakes: ["Rolling with aileron before reducing the angle of attack.", "Pulling up too soon and stalling again.", "Letting the ball slide out during the stall."],
    debrief: ["Which cues did you notice first?", "How much altitude did each recovery take?", "Did you stay coordinated?"],
  },
};
