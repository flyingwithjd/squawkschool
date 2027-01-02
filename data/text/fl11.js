// FL11 lesson text · Basic attitude instrument flying. Sources: FAA-H-8083-15B (Instrument Flying Handbook) ch 6–7;
// AFH FAA-H-8083-3C ch 18; ACS FAA-S-ACS-6C PA.VIII.
export default {
  sections: [
    { id: "cp", label: "Control and performance · FAA-H-8083-15B ch 6", title: "Control and performance instruments",
      body: `<p>Under a training hood, separate <strong>what you set</strong> from <strong>what it did</strong>. With the [[control and performance]] method, use the attitude indicator and a power instrument, such as the tachometer, to set attitude and power. Trim and [[cross-check]] airspeed, altitude and vertical speed to confirm the result.</p>
<p>In a radial scan, return to a reliable attitude indicator between checks of airspeed, altitude, vertical speed, heading and turn indications.</p>
<p>When your eyes stay on one dial, that’s [[fixation]]. Skipping airspeed in a climb is an [[omission|Omission error]]. Seeing the other needles but chasing every twitch of the VSI is an [[emphasis error]]. Adapt the scan to the maneuver. <span class="src">FAA-H-8083-15B ch 6</span></p>`,
      viz: { type: "instpanel", opts:{scan:true} },
      body2: `<p><strong>On the sample panel,</strong> you start level at 4,500 ft and 100 knots. Setting 6° nose up and 2,450 RPM produces a climb at 80 knots. The performance needles take a moment to show it. The course indicator in the corner shows whether you’re on a selected radio course, covered in <a href="/lesson/gl14/vor">VOR navigation</a>.</p>
<p>In <strong>Level off</strong> you’re climbing through 4,400 ft at 600 ft/min. You’re only ten seconds from 4,500 ft. Start leveling before the target. A conventional vertical speed indicator lags. Confirm with airspeed and altitude before making another pitch change. Let the airplane respond, trim away steady pressure and keep scanning. The numbers on this panel apply to the exercise only.</p>
<p><strong>Someone has to watch outside.</strong> Before you put on a view-limiting device, agree who will watch for traffic and terrain and who will take control if needed. Simulated instrument flight requires a qualified safety pilot in the other control seat, adequate outside visibility for the lookout and suitable controls. <span class="src">14 CFR 91.109(c)</span></p>`,
      kdr: { k: "On this trainer, attitude and RPM show what you set. Airspeed and altitude show the result.", d: "You reduce power and lower the nose to descend from 4,500 ft at 100 knots. Which two instruments confirm that the descent is on speed?", r: "Fixating on altitude can hide a heading change. Return to a reliable attitude indicator between checks.", codes: ["PA.VIII.A.K1d", "PA.VIII.A.R5", "PA.VIII.A.R6", "PA.VIII.A.R8", "PA.VIII.A.R3", "PA.VIII.B.R3", "PA.VIII.C.R3", "PA.VIII.D.R3", "PA.VIII.E.R3", "PA.VIII.A.R4", "PA.VIII.B.R4", "PA.VIII.C.R4", "PA.VIII.D.R4", "PA.VIII.E.R4", "PA.VIII.B.K1", "PA.VIII.C.K1", "PA.VIII.D.K1", "PA.VIII.B.R5", "PA.VIII.C.R5", "PA.VIII.D.R5"] } },
    { id: "man", label: "The basic maneuvers · ACS PA.VIII.A–D", title: "Basic instrument maneuvers",
      body: `<p>In a standard-rate turn the heading changes <strong>3° per second</strong>. It keeps changing while you roll the wings level, so you start rolling out before the target heading.</p>
<p>Try the 80 kt right turn to 010°. First start rolling out at 010°, then try 6° early, at 004°. The airplane keeps turning another 6° or so while you level the wings. The first rollout ends near 016°, the second near 010°. Here the bank decreases by 3° each second during rollout, so the turn rate gradually falls to zero.</p>`,
      viz: { type: "rollout" },
      body2: `<p><strong>Follow the turn.</strong> Cross-check the bank on the attitude indicator and the rate on the turn coordinator. Keep checking the ball, altitude and airspeed. Start rolling out early by <strong>half your bank angle</strong>, so 6° early in a 12° bank. Refine that lead as you learn your own roll rate. Coordinate the controls, adjust pitch and power as the wings level and trim if needed. Confirm the new heading. <span class="src">FAA-H-8083-15B ch 7</span></p>
<p><strong>Compare the turns.</strong> At 120 kt the same turn rate of 3° per second needs about 18° of bank, up from about 12° at 80 kt. With the same roll rate it takes longer to level the wings. Try starting the left rollout about 9° before 350°, at 359°. That’s again half the bank angle.</p>
<p><strong>Change altitude.</strong> For a constant-airspeed climb, set climb power and pitch for the target speed. For a descent, reduce power and adjust pitch to hold speed. Cross-check heading and altitude trend in each case. Trim once stabilized.</p><p><strong>Level off.</strong> From a climb, start down with the nose early by <strong>10% of your vertical speed</strong>: 50 ft early at 500 ft/min. Let airspeed build, then reduce to cruise power. From a 500 ft/min descent back to a faster cruise speed, lead by about 100–150 ft and add cruise power at that point. Retrim for level flight. <span class="src">FAA-H-8083-15B ch 7</span></p>
<p>On the private pilot test, the tolerances for straight-and-level flight and level-offs are ±200 ft, ±20° and ±10 kt. A standard-rate turn has the same altitude and airspeed tolerances, but you must roll out within 10° of the assigned heading. <span class="src">ACS PA.VIII.A–D</span></p>`,
      kdr: { k: "The heading keeps changing as the wings roll level, so rollout starts before the target heading.", d: "Sketch the left turn to 350°. What heading gives 9° of lead? Check it on the display.", r: "Higher true airspeed requires more bank at standard rate. At the same roll rate, expect more rollout lead.", codes: ["PA.VIII.A.S2", "PA.VIII.B.S3", "PA.VIII.C.S3", "PA.VIII.A.R7", "PA.VIII.B.R6", "PA.VIII.C.R6", "PA.VIII.D.R6", "PA.VIII.B.R7", "PA.VIII.C.R7", "PA.VIII.D.R7", "PA.VIII.B.R8", "PA.VIII.C.R8", "PA.VIII.D.R8"] } },
    { id: "ua", label: "Unusual attitudes · FAA-H-8083-15B ch 7 · ACS PA.VIII.E", title: "Unusual attitude recovery",
      body: `<p>Look for <strong>agreement across instruments</strong>. A nose-low attitude with a steep bank should come with rising airspeed, falling altitude and a turn toward the low wing. One failed display can give a convincing false picture, so speed up your cross-check to confirm what you see.</p>
<p>If the attitude indicator shows a steep bank while the independent turn instrument shows no turn and heading, airspeed and altitude stay steady, suspect a faulty attitude indication. Hold the wings level with the turn coordinator and keep pitch with the altimeter and airspeed. If the indications confirm an upset, start the recovery immediately. <span class="src">FAA-H-8083-15B ch 7 · ACS PA.VIII.E</span></p>`,
      viz: { type: "attind", opts: { mode: "unusual" } },
      body2: `<p><strong>Nose high and slowing.</strong> Increase power as needed, lower the nose to prevent a stall and level the wings with coordinated controls. These actions can be nearly simultaneous. If the stall warning sounds, push forward to reduce angle of attack immediately, as in any <a href="/lesson/fl3/stall">stall recovery</a>.</p>
<p><strong>Nose low and accelerating.</strong> Use this sequence. Where your airplane’s handbook gives its own, use that.</p><ol><li>Reduce power.</li><li>Release back pressure. A little forward pressure takes the extra load off the wing.</li><li>Roll the wings level with coordinated controls.</li><li>Raise the nose smoothly.</li></ol><p>Pulling while steeply banked tightens the turn and loads the wing, and a loaded wing is easier to overstress during the roll. Unloading first also slows the turn. In a <a href="/lesson/fl9/risk">spiral dive</a>, bring power all the way to idle, then add climb power once speed has settled near [[VY]]. <span class="src">AFH 5 · FAA-H-8083-15B ch 7</span></p>
<p><strong>The 172S procedure in cloud.</strong> For a spiral in cloud after an instrument failure, the 172S handbook has its own steps: idle, stop the turn (aileron only with feet off the rudder in the Nav III), ease back to 80 KIAS and trim for an 80 KIAS glide. <span class="src">172SIM p. 3-18 · 172SPHAUS-04 p. 3-29 · 172SPHBUS-04 p. 3-31</span></p>
<p><strong>Confirm the recovery.</strong> You’re done when the wings are level, airspeed is stabilizing and the altimeter has stopped. A lagging VSI will be the last to agree. <span class="src">FAA-H-8083-15B ch 7 · ACS PA.VIII.E</span></p>
<p><strong>Prevent the upset.</strong> Fatigue, turbulence, a failed display or a long look at a radio can break the scan. So can <a href="/lesson/gl17/sd">spatial disorientation</a>: in a graveyard spiral, a sustained turn feels like level flight, and pulling back to stop the descent tightens it.</p>
<p><strong>Use automation at the right time.</strong> An autopilot or wing leveler helps keep a controlled airplane steady. If an upset develops or the automation surprises you, disconnect it first and recover by hand. <span class="src">AFH 5, 18 · FAA-H-8083-15B ch 7</span></p>`,
      kdr: { k: "Falling altitude and rising airspeed support a nose-low reading. Cross-check bank against independent turn indications.", d: "The attitude indicator shows a steep bank. What two other readings would make you question it?", r: "Pulling hard in a steep descending turn can tighten a spiral and overload the airplane.", codes: ["PA.VIII.E.K2", "PA.VIII.E.S1", "PA.VIII.E.R8", "PA.VIII.E.R9", "PA.VIII.E.K1", "PA.VIII.E.K4", "PA.VIII.E.R1", "PA.VIII.E.R5", "PA.VIII.E.R7", "PA.VIII.E.R10"] } },
    { id: "t180", label: "Escape turn · AFH 18", title: "Turning back after losing the horizon",
      body: `<p>The first moves after losing the horizon come from <a href="/lesson/gl9/imc">inadvertent flight into IMC</a>: level the wings on the attitude indicator, engage a working autopilot or wing leveler, and make a Mayday call telling ATC you’re a VFR pilot in instrument conditions. This page covers the turn back out. <span class="src">AFH 18 · AIM 6-2, 6-3</span></p>
<p><strong>When to turn back.</strong> Once the airplane is under control, the usual way out is a level 180° turn back toward the clear air you just left. Make it promptly, and call ATC as soon as you can. Every minute straight ahead takes you farther in. Turn toward the side with lower terrain. If you know the way back is blocked, or you can’t hold control in a turn, stay straight and level and let ATC guide you. <span class="src">C172S POH 3 · AFH 18 · ACS PA.VIII.E.K3</span></p>
<p><strong>Would turning around take you back over the same ground?</strong> No. In this example clear air and safe terrain lie behind you. You make a level right turn from 090° to 270° in calm air. At 100 kt true airspeed and 10° of bank, it takes about 93 seconds and ends 1.65 NM south of where it began. At 5° of bank both time and distance roughly double, and a 16 kt wind from the north pushes you farther south. The terrain and weather beside your inbound track matter as much as what’s behind you.</p>`,
      viz: { type: "turn180" },
      body2: `<p><strong>Keep the bank shallow.</strong> The Airplane Flying Handbook recommends the smallest practical bank, no more than 10°. A shallow bank costs little lift, so altitude barely moves. For a large heading change, turn a few degrees, level the wings and repeat. That stops the bank from creeping steeper. Rolling level after a long turn can feel like banking the other way, the illusion called [[the leans]]. Believe the attitude indicator. <span class="src">AFH 18 · PHAK 17</span></p>
<p><strong>Change altitude with power.</strong> Leave the airplane trimmed for cruise. To descend, take off power 100 RPM at a time and stay at or below 500 ft/min. To climb, add power the same way, raise the nose no more than one bar width and expect a pull to the left. Avoid turning while you climb or descend. <span class="src">AFH 18</span></p>
<p><strong>After a gyro failure,</strong> the 172S handbook’s own procedure applies: a 60-second timed turn, or a trimmed descent if turning back won’t work. For that descent, get an ATC clearance if possible and pick an easterly or westerly heading, where the compass swings least. In the round-gauge airplane, set 500–800 ft/min, trim for 70–80 KIAS, keep your hands off the yoke and steer with rudder using the turn coordinator. The Nav III version trims for 80 KIAS and uses the standby attitude indicator. <span class="src">172SIM pp. 3-16, 3-17 · 172SPHAUS pp. 3-26 to 3-28</span></p>
<p><strong>Working with ATC.</strong> Approach or Center may give you headings to better conditions. Say “unable” if an instruction is unsafe and ask right away about anything unclear. <span class="src">AIM 6-2-1 · 14 CFR 91.123</span></p>`,
      kdr: { k: "Losing the horizon under VFR calls for control by instruments, usually a prompt 180° turn back, and an emergency call to ATC.", d: "You’re Skyhawk 172SP at 4,500 ft, in cloud without an instrument rating. You’re talking to Approach. Practice a Mayday call asking for help reaching visual conditions.", r: "Even in calm air, a 180° turn shifts your track sideways. Check terrain, weather and turning room.", codes: ["PA.VIII.E.K3", "PA.VIII.A.R1", "PA.VIII.A.R2", "PA.VIII.B.R1", "PA.VIII.C.R1", "PA.VIII.D.R1", "PA.VIII.B.R2", "PA.VIII.C.R2", "PA.VIII.D.R2", "PA.VIII.F.K3", "PA.VIII.F.R1", "PA.VIII.F.R2"] } },
    { id: "scn", label: "Flight decisions", title: "Instrument flying decisions",
      body: `<p>Pick a reliable reference and decide when to ask for help.</p>`,
      viz: { type: "scenario", opts: { set: "fl11" } },
      kdr: { k: "A slow climb can go unnoticed with wings level. The altimeter and vertical speed indicator can reveal it.", d: "You spot 4,700 ft with 4,500 assigned. Talk through a scan that would have caught the climb sooner.", r: "Without a visible horizon, correcting a bank you only feel can start a real turn.", codes: ["PA.VIII.A.R1", "PA.VIII.A.R2", "PA.VIII.A.R5", "PA.VIII.A.R6"] } },
  ],
  prep: {
    expect: ["Flying under a view-limiting device while your CFI watches outside.", "Straight-and-level first, then climbs, descents and turns to headings.", "During unusual attitude practice, your CFI sets up the exercise, then positively transfers control for your recovery."],
    chairfly: ["Say a sample scan aloud. \"Attitude, airspeed, attitude, altimeter, attitude, heading.\"", "Use two indications to explain how you would recognize a nose-high or nose-low attitude.", "Rehearse an emergency call to ATC. Once in control, which way would you usually turn, and when would you skip that turn?"],
    mistakes: ["Fixating on the altimeter while the heading wanders.", "Big pitch changes instead of a degree or two.", "Pulling before leveling the wings in a nose-low attitude."],
    debrief: ["Which instrument did you fixate on?", "In straight-and-level flight, did you stay within 200 ft of the assigned altitude, 20° of heading and 10 knots of airspeed?", "How did the unusual attitude feel compared with what the instruments showed?"],
  },
};

export const reasoning = {
  "cp": {
    initial: {maneuver:"Drift"},
    question: "You’re level at 4,500 ft and 100 knots and want to climb at 80 knots. Which two instruments show your inputs first?",
    why: "The attitude indicator and the tachometer. They show the pitch and power you set. Airspeed, altitude and vertical speed respond afterward and tell you what those settings produced.",
    change: "Your eyes keep moving between attitude, heading and altitude in a climb. You miss airspeed. Which scan error is that?",
    answer: "That’s an omission. You kept scanning but missed a key instrument. Sample airspeed to see if you’re trading away too much speed for the climb.",
    find: "cross check,fixation,radial scan,omission vs fixation,control and performance,emphasis error,scan breakdown",
    source: "IFH 6",
  },
  "man": {
    question: "Both airplanes change heading at 3° per second. Their pilots take out 3° of bank each second during rollout. Why does the faster airplane need to start leveling its wings sooner?",
    why: "The faster airplane has more bank to take off. It needs about 18° to match the slower airplane’s turn rate at 12°. At 3° of bank per second it takes about six seconds to level the wings instead of four, and the heading keeps changing during those extra seconds.",
    change: "You roll out faster while keeping the same entry speed, bank and lead. How does the final heading change?",
    answer: "You turn through fewer degrees as the bank comes off, so you may finish short. The amount of lead depends on the particular rollout. Check the result and adjust on the next turn.",
    find: "lead turn,rollout lead,standard rate turn,roll out early,overshoot heading,turn to heading,level off lead,half the bank angle",
    source: "IFH 7 · PHAK 5",
  },
  "t180": {
    lessonStart: true,
    initial: {degrees:180,wind:0},
    question: "You start eastbound at 090° in calm air. After a 180° right turn you’re heading west at 270°. Why are you south of the track you flew in on?",
    why: "The turn carried you sideways by the full width of its circle. Halfway around, the nose points south. By the time you face west, you’re about 1.65 NM south of your inbound track. Select wind from the north and watch how much farther south you end up.",
    change: "You know high terrain and more cloud lie beside and behind your inbound track. What should you do in place of a 180° turn?",
    answer: "Hold a steady heading and altitude on the instruments, declare the emergency and ask ATC for a heading to visual conditions. Skip the reversal when you know the way back is blocked.",
    find: "autopilot in clouds,descent through clouds,timed turn in clouds,lost horizon,accidental IMC,VFR into IMC,inadvertent IMC,180 degree turn,cloud escape,turn back,reciprocal heading",
    source: "AFH 18 · C172S POH 3 · AIM 6-2 · AIM 6-3",
  },
  "ua": {
    lessonStart: true,
    initial: {panel:2},
    question: "The nose is 15° low in a 40° left bank and airspeed has climbed from 95 to 119 knots. What will a hard pull do while the wings are still tilted?",
    why: "It will tighten the turn and overload the wing. With the lift vector tilted, part of the extra lift pulls you around the turn while airspeed keeps building. Reduce power, release back pressure and roll the wings level before smoothly raising the nose.",
    change: "The wings are level now, but altitude keeps falling rapidly and airspeed is increasing. What’s left to do?",
    answer: "Raise the nose smoothly. Level wings fix only the bank. Then verify that airspeed and altitude stabilize.",
    find: "unusual attitude recovery,nose high,nose low,spiral dive,spiral dive in clouds,80 KIAS glide,attitude indicator failure,check the result",
    source: "IFH 7 · AFH 5 · ACS PA.VIII.E · C172S POH 3",
  },
};
