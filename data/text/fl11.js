// FL11 lesson text · Basic attitude instrument flying. Sources: FAA-H-8083-15B (Instrument Flying Handbook) ch 6–7;
// AFH FAA-H-8083-3C ch 18; ACS FAA-S-ACS-6C PA.VIII.
export default {
  sections: [
    { id: "cp", label: "Control and performance · FAA-H-8083-15B ch 6", title: "Control and performance instruments",
      body: `<p>A training hood blocks your view outside. As you fly with your instructor, ask yourself two questions. <strong>What did I set, and what did it do?</strong> With the [[control and performance]] method, use the attitude indicator and a power instrument, such as the tachometer, to set attitude and power. Trim and [[cross-check]] the result. Are you climbing at the speed you wanted?</p>
<p>In a radial scan, return to a reliable attitude indicator between checks of airspeed, altitude, vertical speed, heading and turn indications.</p>
<p>When your eyes stay on one dial, that’s [[fixation]]. Skipping airspeed in a climb is an [[omission|Omission error]]. Seeing the other needles but chasing every twitch of the VSI is an [[emphasis error]]. Adapt the scan to the maneuver. <span class="src">FAA-H-8083-15B ch 6</span></p>`,
      viz: { type: "instpanel", opts:{scan:true} },
      body2: `<p><strong>Try the panel.</strong> Choose <strong>Climb</strong>. You start level at 4,500 ft and 100 knots. The goal is to climb at 80 knots. At Set, pitch rises to 6° nose up and power increases from 2,300 to 2,450 RPM. Predict the trends before choosing Check. As you pass 4,600 ft, airspeed should settle near 80 knots.</p>
<p>In <strong>Level off</strong> you’re climbing through 4,400 ft at 600 ft/min. You’re only ten seconds from 4,500 ft. Start leveling before the target. A conventional vertical speed indicator lags. Check airspeed and altitude before making another pitch change. Let the airplane respond, trim away steady pressure and keep scanning. The numbers on this panel apply to the exercise only.</p>
<p><strong>Who’s looking outside?</strong> Here you’re flying in clear conditions with your instructor. Before you put on a view-limiting device, agree who will watch for traffic and terrain and who will take control if needed. Simulated instrument flight requires a qualified safety pilot in the other control seat, adequate outside visibility for the lookout and suitable controls. <span class="src">14 CFR 91.109(c)</span></p>`,
      kdr: { k: "On this trainer, attitude and RPM show what you set. Airspeed and altitude show the result.", d: "You reduce power and lower the nose to descend from 4,500 ft at 100 knots. Which two instruments confirm that the descent is on speed?", r: "Fixating on altitude can hide a heading change. Return to a reliable attitude indicator between checks.", codes: ["PA.VIII.A.K1d", "PA.VIII.A.R5", "PA.VIII.A.R6", "PA.VIII.A.R8", "PA.VIII.A.R3", "PA.VIII.B.R3", "PA.VIII.C.R3", "PA.VIII.D.R3", "PA.VIII.E.R3", "PA.VIII.A.R4", "PA.VIII.B.R4", "PA.VIII.C.R4", "PA.VIII.D.R4", "PA.VIII.E.R4", "PA.VIII.B.K1", "PA.VIII.C.K1", "PA.VIII.D.K1", "PA.VIII.B.R5", "PA.VIII.C.R5", "PA.VIII.D.R5"] } },
    { id: "man", label: "The basic maneuvers · ACS PA.VIII.A–D", title: "Basic instrument maneuvers",
      body: `<p>You’re established in a level, standard-rate turn. The heading changes <strong>3° per second</strong>. Your instructor wants you to stop on a particular heading. What happens if you wait for that number before you begin to roll out?</p>
<p>Try the 80 kt right turn to 010°. First start rolling out at 010°, then try 6° early, at 004°. The airplane keeps turning another 6° or so while you level the wings. The first rollout ends near 016°, the second near 010°. Here the bank decreases by 3° each second during rollout, so the turn rate gradually falls to zero.</p>`,
      viz: { type: "rollout" },
      body2: `<p><strong>Follow the turn.</strong> Cross-check the bank on the attitude indicator and the rate on the turn coordinator. Keep checking the ball, altitude and airspeed. Start rolling out before the target. Coordinate the controls, adjust pitch and power as the wings level and trim if needed. Confirm the new heading. <span class="src">FAA-H-8083-15B ch 7</span></p>
<p><strong>Compare the turns.</strong> At 120 kt the same turn rate of 3° per second needs about 18° of bank, up from about 12° at 80 kt. With the same roll rate it takes longer to level the wings. Try starting the left rollout about 9° before 350°, at 359°. These leads depend on the airplane and your roll rate.</p>
<p><strong>Change altitude.</strong> For a constant-airspeed climb, set climb power and pitch for the target speed. For a descent, reduce power as appropriate and adjust pitch to hold speed. Cross-check heading and altitude trend in each case. Trim once stabilized. Anticipate the level-off and reset pitch, power and trim for level flight. <span class="src">FAA-H-8083-15B ch 7</span></p>
<p>For straight-and-level flight and level-offs on the private pilot test, aim for the assigned altitude, heading and speed. The tolerances are ±200 ft, ±20° and ±10 kt respectively. A standard-rate turn has the same altitude and airspeed tolerances, but you must roll out within 10° of the assigned heading. <span class="src">ACS PA.VIII.A–D</span></p>`,
      kdr: { k: "The heading keeps changing as the wings roll level, so rollout starts before the target heading.", d: "Sketch the left turn to 350°. What heading gives 9° of lead? Check it on the display.", r: "Higher true airspeed requires more bank at standard rate. At the same roll rate, expect more rollout lead.", codes: ["PA.VIII.A.S2", "PA.VIII.B.S3", "PA.VIII.C.S3", "PA.VIII.A.R7", "PA.VIII.B.R6", "PA.VIII.C.R6", "PA.VIII.D.R6", "PA.VIII.B.R7", "PA.VIII.C.R7", "PA.VIII.D.R7", "PA.VIII.B.R8", "PA.VIII.C.R8", "PA.VIII.D.R8"] } },
    { id: "ua", label: "Unusual attitudes · FAA-H-8083-15B ch 7 · ACS PA.VIII.E", title: "Unusual attitude recovery",
      body: `<p>Look for <strong>agreement across instruments</strong>. If the attitude display shows a steep bank, do the heading and turn indications agree? If the nose looks low, is airspeed building as altitude falls? Cross-check promptly. One failed display can give a convincing false picture.</p>
<p>Suppose the attitude indicator shows a steep bank. The turn instrument has an independent power source and sensor. If it shows no turn and your heading, airspeed and altitude remain steady, suspect a faulty attitude indication. Maintain control using reliable references and follow the failure procedure. If the indications confirm an upset, start the appropriate recovery immediately. <span class="src">FAA-H-8083-15B ch 7 · ACS PA.VIII.E</span></p>`,
      viz: { type: "attind", opts: { mode: "unusual" } },
      body2: `<p><strong>Nose high and slowing.</strong> Increase power as needed, lower the nose to prevent a stall and level the wings with coordinated controls. These actions can be nearly simultaneous. If a stall warning occurs, reduce angle of attack immediately and follow the stall recovery procedure.</p>
<p><strong>Nose low and accelerating.</strong> Reduce power as appropriate, roll the wings level with coordinated controls, then raise the nose smoothly. A hard pull in a steep bank can tighten a spiral and overload the airplane. In a <a href="/lesson/fl9/risk">spiral dive</a>, the FAA also calls for relieving the load before rolling level. Follow your airplane’s recovery procedure. <span class="src">AFH 5 · FAA-H-8083-15B ch 7</span></p>
<p><strong>Check the result.</strong> Are the wings level? Is the airspeed stabilizing? Is the altimeter slowing toward a steady indication? Avoid chasing a lagging VSI. Verify performance as well as attitude. <span class="src">FAA-H-8083-15B ch 7 · ACS PA.VIII.E</span></p>
<p><strong>Prevent the upset.</strong> Fatigue, turbulence, a failed display or a long look at a radio can break the scan. Check attitude against other indications, protect airspeed and load limits and keep clear of terrain and traffic. If automation surprises you, apply the aircraft procedure for taking control. Only use modes you understand within their limits. <span class="src">FAA-H-8083-15B ch 7 · AFH 18</span></p>`,
      kdr: { k: "Falling altitude and rising airspeed support a nose-low reading. Cross-check bank against independent turn indications.", d: "The attitude indicator shows a steep bank. What two other readings would make you question it?", r: "Pulling hard in a steep descending turn can tighten a spiral and overload the airplane.", codes: ["PA.VIII.E.K2", "PA.VIII.E.S1", "PA.VIII.E.R8", "PA.VIII.E.R9", "PA.VIII.E.K1", "PA.VIII.E.K4", "PA.VIII.E.R1", "PA.VIII.E.R5", "PA.VIII.E.R7", "PA.VIII.E.R10"] } },
    { id: "t180", label: "When the horizon disappears · AFH 18", title: "When the horizon disappears",
      body: `<p><strong>Make an escape plan while you still have a horizon.</strong> Divert, turn away or land at a suitable airport before losing visual conditions. If visual references disappear, fly by the instruments, stabilize the airplane and get ATC assistance promptly. Declare the emergency and explain that you are a VFR pilot in instrument conditions. Include position if known and altitude. <span class="src">AFH 18 · AIM 6-2, 6-3</span></p>
<p><strong>Would turning around take you back over the same ground?</strong> In this example you have confirmed a safe route back to visual conditions, including room for the turn. Select Calm and set the heading change to 180° for a level right turn from 090° to 270°. At 100 kt true airspeed and 10° of bank, the model takes about 93 seconds and puts you 1.65 NM south of the starting point. At 5° bank both time and distance roughly double. A 16 kt wind from the north pushes you even farther south. Is there still room to turn?</p>`,
      viz: { type: "turn180" },
      body2: `<p>When a turn is needed, the Airplane Flying Handbook recommends the smallest practical bank, no more than 10° for a pilot with little instrument experience in this emergency. A shallower bank reduces control demands but takes more time and space. Cross-check instruments throughout. Return to wings level between smaller heading changes if needed to control bank. Never descend blindly to search for the ground. <span class="src">AFH 18</span></p>
<p><strong>Get help.</strong> Use the frequency you’re already on with ATC. For example, “Mayday, Mayday, Mayday, Approach, Skyhawk One Seven Two Sierra Papa, in cloud, no instrument rating, four thousand five hundred, need help getting back to visual conditions.” If you can’t establish contact, use 121.5 MHz for emergency help. Approach or Center may provide headings to better conditions. Report your experience and equipment. Say “unable” if an instruction is unsafe, clarify any doubt immediately and keep flying. <span class="src">AIM 6-2-1 · AIM 6-3-1 · 14 CFR 91.123</span></p>`,
      kdr: { k: "Losing the horizon under VFR calls for control by instruments and a prompt emergency call to ATC.", d: "You’re Skyhawk 172SP at 4,500 ft, in cloud without an instrument rating. You’re talking to Approach. Practice a Mayday call asking for help reaching visual conditions.", r: "Even in calm air, a 180° turn shifts your track sideways. Check terrain, weather and turning room.", codes: ["PA.VIII.E.K3", "PA.VIII.A.R1", "PA.VIII.A.R2", "PA.VIII.B.R1", "PA.VIII.C.R1", "PA.VIII.D.R1", "PA.VIII.B.R2", "PA.VIII.C.R2", "PA.VIII.D.R2", "PA.VIII.F.K3", "PA.VIII.F.R1", "PA.VIII.F.R2"] } },
    { id: "scn", label: "Flight decisions", title: "A lost horizon and a missed altitude",
      body: `<p>Pick a reliable reference and decide when to ask for help.</p>`,
      viz: { type: "scenario", opts: { set: "fl11" } },
      kdr: { k: "A slow climb can go unnoticed with wings level. The altimeter and vertical speed indicator can reveal it.", d: "You spot 4,700 ft with 4,500 assigned. Talk through a scan that would have caught the climb sooner.", r: "Without a visible horizon, correcting a bank you only feel can start a real turn.", codes: ["PA.VIII.A.R1", "PA.VIII.A.R2", "PA.VIII.A.R5", "PA.VIII.A.R6"] } },
  ],
  prep: {
    expect: ["Flying under a view-limiting device while your CFI watches outside.", "Straight-and-level first, then climbs, descents and turns to headings.", "During unusual attitude practice, your CFI sets up the exercise, then positively transfers control for your recovery."],
    chairfly: ["Say a sample scan aloud. \"Attitude, airspeed, attitude, altimeter, attitude, heading.\"", "Use two indications to explain how you would recognize a nose-high or nose-low attitude.", "Rehearse an emergency call to ATC. How would you check that the return path is safe before turning?"],
    mistakes: ["Fixating on the altimeter while the heading wanders.", "Big pitch changes instead of a degree or two.", "Pulling before leveling the wings in a nose-low attitude."],
    debrief: ["Which instrument did you fixate on?", "In straight-and-level flight, did you stay within 200 ft of the assigned altitude, 20° of heading and 10 knots of airspeed?", "How did the unusual attitude feel compared with what the instruments showed?"],
  },
};

export const reasoning = {
  "cp": {
    initial: {maneuver:"Drift"},
    question: "You’ve been assigned 4,500 ft and a heading of 120°. The wings are level and the heading is right. What else would you check before saying you’re holding altitude?",
    why: "Check the altimeter and the vertical speed indicator. The altimeter tells you whether you’re at 4,500 ft. Vertical speed helps you tell whether you’re staying there. The wings can be level throughout a climb or descent.",
    change: "Your eyes keep moving between attitude, heading and altitude in a climb. You miss airspeed. Which scan error is that?",
    answer: "That’s an omission. You kept scanning but missed a key instrument. Sample airspeed to see if you’re trading away too much speed for the climb.",
    find: "cross check,fixation,radial scan,omission vs fixation,control and performance,emphasis error,scan breakdown",
    source: "IFH 6",
  },
  "man": {
    question: "Both airplanes change heading at 3° per second. Their pilots take out 3° of bank each second during rollout. Why does the faster airplane need to start leveling its wings sooner?",
    why: "The faster airplane needs a steeper bank to match the slower airplane’s turn rate. It starts with about 18° of bank instead of 12°. At 3° of bank per second it takes about six seconds to level the wings instead of four. The heading keeps changing during those extra seconds.",
    change: "You roll out faster while keeping the same entry speed, bank and lead. How does the final heading change?",
    answer: "You turn through fewer degrees as the bank comes off, so you may finish short. The amount of lead depends on the particular rollout. Check the result and adjust on the next turn.",
    find: "lead turn,rollout lead,standard rate turn,roll out early,overshoot heading,turn to heading",
    source: "IFH 7 · PHAK 5",
  },
  "t180": {
    initial: {degrees:180,wind:0},
    question: "You start eastbound at 090° in calm air. After a 180° right turn you’re heading west at 270°. Why are you south of the track you flew in on?",
    why: "Trace the half-circle. Halfway around, the nose points south. By the time you face west, you’ve moved south by the full width of that circle. Select wind from the north and watch how much farther south you end up.",
    change: "You can’t verify terrain clearance or better weather along a return path. Should you start a 180° turn just because the horizon vanished?",
    answer: "A heading reversal needs a safe route. Keep control by reference to reliable instruments, protect terrain clearance, declare the emergency and get ATC help promptly. Make a diversion decision early while you have visual conditions.",
    find: "lost horizon,accidental IMC,VFR into IMC,inadvertent IMC,180 degree turn,cloud escape,turn back,reciprocal heading",
    source: "AFH 18 · AIM 6-2 · AIM 6-3",
  },
  "ua": {
    initial: {panel:2},
    question: "The nose is low, the airplane is banked steeply and the airspeed is increasing. What will a hard pull do while the wings are still tilted?",
    why: "With the lift vector tilted, part of the extra lift tightens the turn. Pulling hard also increases load while the airspeed is building. Manage power and bank before smoothly easing out of the dive.",
    change: "The wings are level now, but altitude keeps falling rapidly and airspeed is increasing. Is the recovery complete?",
    answer: "No. Level wings tell you about bank. Check pitch and performance together. Follow the aircraft’s recovery procedure, control the load and airspeed, then verify that the trends stabilize.",
    find: "unusual attitude recovery,nose high,nose low,spiral dive,attitude indicator failure,check the result",
    source: "IFH 7 · ACS PA.VIII.E",
  },
};
