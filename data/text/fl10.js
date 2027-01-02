// FL10 lesson text · Stalls and spins in depth. Sources: AFH FAA-H-8083-3C ch 5; PHAK FAA-H-8083-25C ch 5;
// ACS FAA-S-ACS-6C PA.VII.B–D. Spin timing example from 172S NAV III POH §§3, 4.
export default {
  sections: [
    { id: "poweroff", label: "Power-off stalls · AFH 5 · ACS PA.VII.B", title: "Power-off stalls",
      body: `<p>A power-off stall rehearses the stall you’d meet stretching a glide or getting slow on final. In practice you carry it to a full stall. Outside practice, recover at the first warning (<a href="/lesson/fl3/stall">stall recovery</a>). <span class="src">AFH 5</span></p>
<h3>Entry</h3>
<ol>
<li>Clear the area high enough to finish at or above 1,500 ft AGL. A 172S stall recovery can cost up to 230 ft.</li>
<li>Reduce power and slow to approach speed while holding altitude.</li>
<li>Extend flaps and set up a stabilized descent at approach speed.</li>
<li>Bring power to idle, then smoothly raise the nose to an attitude that will cause a stall.</li>
<li>Hold that attitude, coordinated, with heading within ±10° or an assigned bank of up to 20° within ±10°. Call out the cues: horn, buffet, mushy controls.</li>
</ol>`,
      viz: { type: "worked", opts: { example: "fl10/poweroff" } },
      body2: `<h3>Recovery</h3>
<ol>
<li>At the break, lower the nose enough to stop the stall warning.</li>
<li>Level the wings with aileron, coordinated with rudder.</li>
<li>Apply full power, adding right rudder.</li>
<li>In the 172S, retract flaps to 20° right away, as in a go-around, and establish a climb.</li>
<li>Accelerate to V<sub>X</sub> or V<sub>Y</sub>, retract the remaining flaps in stages and return to the assigned altitude and heading.</li>
</ol>
<p>The 172S handbook gives no separate stall procedure, so these steps follow FAA guidance. The same applies to the other stalls in this unit. Spins follow the 172S procedure. <span class="src">AFH 5 · ACS PA.VII.B · C172S POH 4, 5</span></p>`,
      kdr: { k: "An unexpected stall warning on approach calls for an immediate reduction in angle of attack.", d: "Imagine the horn stays silent. Name two other signs the wing may be nearing a stall.", r: "Waiting for the nose to drop can waste what little height you have left on final.", codes: ["PA.VII.B.K1", "PA.VII.B.K4", "PA.VII.B.S2", "PA.VII.B.S6", "PA.VII.B.S7", "PA.VII.B.S9", "PA.VII.B.R2", "PA.VII.B.R3", "PA.VII.B.R4", "PA.VII.B.R1", "PA.VII.B.K3", "PA.VII.B.R6"] } },
    { id: "poweron", label: "Power-on stalls · AFH 5 · ACS PA.VII.C", title: "Power-on stalls",
      body: `<p>A power-on stall rehearses over-rotating on takeoff, forcing a climb over an obstacle or mishandling a go-around. Full power doesn’t prevent it. With the chord 12° above the horizon and the airplane sinking 4°, the angle of attack is already 16°. <span class="src">AFH 5 · PHAK 5</span></p>
<h3>Entry</h3>
<ol>
<li>Clear the area with room to finish at or above 1,500 ft AGL.</li>
<li>Set the takeoff, departure or cruise configuration and slow to about liftoff speed, 55 KIAS in the 172S. Slowing first avoids a long, excessively steep climb.</li>
<li>Apply the assigned power, at least 65%. Judge that from RPM and the handbook’s power chart. Throttle travel isn’t a measure of power.</li>
<li>Smoothly raise the nose and hold the attitude. As speed decays, keep adding back pressure and right rudder to stop the left yaw.</li>
<li>Stay coordinated within ±10° of heading or of the assigned bank, up to 20°. Yaw near the stall lets one wing drop.</li>
</ol>`,
      viz: { type: "worked", opts: { example: "fl10/poweron" } },
      body2: `<h3>Recovery</h3>
<ol>
<li>At the break, promptly lower the nose enough to stop the stall warning.</li>
<li>Level the wings with coordinated aileron and rudder. Relax right rudder as speed returns.</li>
<li>Apply full power, or confirm it’s already set.</li>
<li>Return to a climb at V<sub>X</sub> or V<sub>Y</sub> and clean up any flaps.</li>
</ol>
<p>High density altitude weakens the climb after recovery, and turbulence can trigger the stall early. <span class="src">AFH 5 · ACS PA.VII.C</span></p>`,
      kdr: { k: "With pitch unchanged, a steeper descent through the air increases angle of attack.", d: "Sketch the chord 12° above horizontal and the flight path 4° below. What angle separates them?", r: "At high power and low speed, unchecked yaw near a stall can let one wing drop.", codes: ["PA.VII.C.K3", "PA.VII.C.K4", "PA.VII.C.S4", "PA.VII.C.S6", "PA.VII.C.S7", "PA.VII.C.S9", "PA.VII.C.R3", "PA.VII.C.R1", "PA.VII.C.R4", "PA.VII.C.R6"] } },
    { id: "other", label: "Other stalls · AFH 5", title: "Accelerated, cross-control, trim and secondary stalls",
      body: `<p><strong>Cross-control stall.</strong> The classic case is a skidded base-to-final turn. Overshooting final, a pilot pushes inside rudder, holds opposite aileron against the rising bank and pulls. The stall can come with little warning and roll the airplane toward inverted. This differs from a deliberate crosswind sideslip, which is flown with a safe margin above the stall. Prevent it by going around early. <span class="src">AFH 5, 9</span></p>
<p><strong>Accelerated stall.</strong> An abrupt pull in a turn or dive recovery stalls the wing above its 1 g speed, often more sharply and at a lower pitch attitude than you expect. <span class="src">AFH 5</span></p>`,
      viz: { type: "worked", opts: { example: "fl10/other" } },
      body2: `<p><strong>Elevator trim stall.</strong> Adding full power with nose-up approach trim pitches the nose up hard. Push forward, add right rudder and retrim. <span class="src">AFH 5</span></p>
<p><strong>Secondary stall.</strong> Pulling up too soon after one stall causes another. <span class="src">AFH 5</span></p>
<h3>Recovery for all four</h3>
<ol>
<li>Reduce angle of attack until the warning stops.</li>
<li>Level the wings with aileron, coordinated with rudder.</li>
<li>Set power as needed.</li>
<li>Return smoothly to the desired flight path.</li>
</ol>`,
      kdr: { k: "Excess inside rudder can point the nose down the runway while the airplane skids past it.", d: "What does the rudder do in a crosswind sideslip versus a skidding turn to final?", r: "Pulling hard to salvage a skidding turn can trigger a stall and spin close to the ground.", codes: ["PA.VII.B.R5", "PA.VII.C.R5", "PA.VII.B.R1"] } },
    { id: "spin", label: "Spins · AFH 5 · ACS PA.VII.D", title: "Spin phases and recovery",
      body: `<p>Allow at least 1,000 ft for a one-turn spin and recovery in a 172S. A spin that starts at pattern altitude leaves no room for that, so prevention (<a href="/lesson/fl3/spin">spin basics</a>) matters most. <span class="src">172SPHAUS-04 p. 4-40</span></p>
<h3>Four phases</h3>
<ol>
<li><strong>Entry.</strong> The wing stalls while the airplane is yawing.</li>
<li><strong>Incipient.</strong> Rotation builds over roughly two to four turns. Start recovery before the first full turn.</li>
<li><strong>Developed.</strong> Rotation, airspeed and descent rate stabilize. Self-sustaining rotation like this is called autorotation.</li>
<li><strong>Recovery.</strong> Rotation stops and the wing unstalls, taking anywhere from a quarter turn to several turns.</li>
</ol>
<p>If airspeed is increasing, you’re in a spiral dive. A 172S held in a spin beyond two or three turns tends to slip into one. <span class="src">AFH 5 · C172S POH 4</span></p>`,
      viz: { type: "spin", opts: { phase: "inc" } },
      body2: `<h3>Why each recovery step matters</h3>
<ol>
<li><strong>Idle power.</strong> Power flattens the spin and speeds rotation.</li>
<li><strong>Neutral ailerons.</strong> Aileron either way can delay recovery.</li>
<li><strong>Full opposite rudder, briskly.</strong> Timid rudder may not stop the rotation. If disoriented, oppose the turn shown on the turn coordinator or the G1000 turn-rate indicator. Ignore the ball.</li>
<li><strong>Brisk forward elevator</strong> right after the rudder, without waiting. An aft center of gravity may need full forward travel.</li>
<li><strong>Hold</strong> until rotation stops.</li>
<li><strong>Neutralize rudder and pull out smoothly</strong> to avoid a secondary stall or overload.</li>
</ol>
<p>PARE (power, ailerons, rudder, elevator) is the memory aid for the first four. <span class="src">AFH 5 · C172S POH 3</span></p>
<p><strong>Loading changes everything.</strong> Even small shifts in weight and balance change spin behavior. An airplane approved for spins only in the utility category may not recover beyond one turn when loaded in the normal category. Intentional spins require approval in the handbook and placards. For 172S practice, plan to recover by 4,000 ft AGL. <span class="src">AFH 5 · C172S POH 4 · 14 CFR 91.9</span></p>`,
      kdr: { k: "In a spin, one wing stalls more deeply. Unequal lift and drag can sustain the rotation.", d: "Compare a developed spin with a spiral dive. Sketch the usual indicated airspeed trend for each.", r: "Waiting to see a fully developed spin can use up the height needed for recovery.", codes: ["PA.VII.D.K1", "PA.VII.D.K2", "PA.VII.D.K3", "PA.VII.D.R1", "PA.VII.D.R4", "PA.VII.D.R5", "PA.VII.D.R6", "PA.VII.B.R7", "PA.VII.C.R7", "PA.VII.B.R8", "PA.VII.C.R8"] } },
    { id: "scn", label: "Flight decisions", title: "Stall and spin decisions",
      body: `<p>Use the airplane’s motion to identify the problem and the first recovery priority.</p>`,
      viz: { type: "scenario", opts: { set: "fl10" } },
      kdr: { k: "A hard pull raises the load factor. Stall speed rises with it.", d: "Talk through the round-gauge 172S spin recovery. What changes the instant rotation stops?", r: "A rushed pullout after rotation stops can overload the airplane or cause another stall.", codes: ["PA.VII.D.R1", "PA.VII.D.R3", "PA.VII.C.R5", "PA.V.A.R1"] } },
  ],
  prep: { expect: ["Brief the practice area, coordination and recovery floor.", "Work with your instructor on planned power-off and power-on stalls, straight and in shallow turns.", "Discuss how to prevent a spin and how your aircraft’s recovery procedure works."], chairfly: ["Imagine the airspeed indicator is hard to read. Name two other cues of an approaching stall.", "Compare the response to a warning in a planned full stall and one on final.", "Visualize an overshoot on final. When will you commit to going around?"], mistakes: ["Rolling with aileron before reducing the angle of attack.", "Pulling up too soon and stalling again.", "Letting the ball slide out during the stall."], debrief: ["Which cues did you notice first?", "How much altitude did each recovery take?", "Did you stay coordinated?"] },
};

export const reasoning = {
  "poweroff": {
    question: "The stall horn sounds unexpectedly on final. How does your response differ from a practice stall at altitude?",
    why: "Recover immediately. On final you lower the nose at the first warning and go around. Waiting for the full stall belongs only in a planned exercise with plenty of height.",
    change: "During a practice power-off stall in a 172S with full flaps, the nose drops. What are your next actions?",
    answer: "Lower the nose to break the stall, level the wings, add full power with right rudder, bring the flaps to 20° and climb away, retracting the rest in stages.",
    find: "stall horn,buffet,power off stall,stall warning,stretch glide,stall height",
    source: "ACS PA.VII.B · AFH 5",
  },
  "poweron": {
    lessonStart: true,
    initial: 1,
    question: "Why can the wing stall in a go-around with full power and the nose only slightly high?",
    why: "The airplane is still sinking while the nose comes up. Angle of attack is measured from the flight path, so a modest nose-up attitude over a descending path can exceed the critical angle at any power setting.",
    change: "During a go-around the wing chord stays 12° above the horizon. As the flight path changes from a descent to an 8° climb, what happens to angle of attack?",
    answer: "It drops to 4°. As the flight path bends up toward the chord line, the angle between them closes.",
    find: "departure stall,power on stall,pitch versus flight path angle,takeoff trim",
    source: "PHAK 5 · AFH 5",
  },
  "other": {
    question: "Overshooting a left turn to final, the pilot adds left rudder, right aileron and back pressure. What happens if the wing stalls now?",
    why: "The nose can drop and the airplane can roll off abruptly into a spin. The skid and the high angle of attack make one wing stall before the other, and at pattern altitude there may be no room to recover.",
    change: "You’re about to overshoot final and feel tempted to use more rudder and back pressure. What can you do instead?",
    answer: "Go around while you still have control. If the stall warning is already sounding, lower the nose first, then roll level.",
    find: "overshoot,skidded base to final,base to final,skid,skidding turn,cross control stall,deliberate sideslip",
    source: "AFH 5, 9",
  },
  "spin": {
    question: "The rotation has just begun and is still speeding up. Which phase of the spin is this, and when should recovery start?",
    why: "The incipient phase. Forces haven’t balanced yet, which can take two to four turns. Start recovery immediately, before completing the first turn.",
    change: "In a 172S spin you’ve applied full opposite rudder. When do you move the yoke forward?",
    answer: "Right after the rudder reaches its stop. Don’t wait for rotation to stop. Hold both inputs until it does, then neutralize the rudder and pull out smoothly.",
    find: "spin awareness,PARE,opposite rudder,rotation,developed spin,incipient spin",
    source: "AFH 5 · C172S NAV III POH 3, 4",
  },
};
