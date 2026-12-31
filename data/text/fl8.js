// FL8 lesson text · Takeoffs and landings. Sources: AFH FAA-H-8083-3C ch 6, 9; ACS FAA-S-ACS-6C PA.IV; generic POH wording.
export default {
  sections: [
    { id: "normal", label: "Normal takeoff and climb · AFH 6 · ACS PA.IV.A", title: "Normal takeoff and climb",
      body: `<p>You’re well into the takeoff roll, the engine sounds strong and the nose is tracking the centerline. <strong>The airspeed needle still reads zero.</strong> What would make you stop? Agree on reasons to reject, stopping distance and options after liftoff before you line up.</p>
<p><strong>Brief the departure.</strong> Check runway length, slope, surface, obstacles, wind and gusts, density altitude and aircraft performance. Leave margin. Check for traffic on final and on the runway, wake turbulence and signs of wind shear. Decide where you could land if power failed just after liftoff. A steep turn back at low altitude can cost speed and height. <span class="src">AFH 6, 18 · AIM 7-4</span></p>`,
      viz: { type: "fieldprof", opts: { phase: "to", tech: "normal" } },
      body2: `<p><strong>Ground roll.</strong> Verify the runway, line up on the centerline and smoothly add takeoff power. Watch engine indications, acceleration and airspeed. In a 172, anticipate left yaw at high power and low speed. Use enough right rudder to track straight in calm air.</p>
<p><strong>Reject the takeoff</strong> for inadequate power, abnormal engine readings, missing airspeed as you accelerate, poor acceleration or loss of directional control. While on the runway, reduce power to idle, keep straight and brake as needed. An unverified airspeed removes the cue for raising the nose. Don’t wait until the last stopping point to act. <span class="src">AFH 6</span></p>
<h3>Which speed goes where?</h3>
<p>In the example Nav III 172S (172SIMAUS-03), use 0°–10° flaps for normal takeoff, with 10° preferred. Set mixture for conditions. At <strong>55 KIAS</strong> lift the nosewheel smoothly and let the airplane fly off. Correct for drift in the climb. Before retracting flaps, check obstacle clearance, airspeed and safe altitude. <a href="/procedures/takeoff">Try the normal takeoff flow →</a> <span class="src">C172S POH 4</span></p>
<p><strong>Which climb speed?</strong> In the Nav III 172S study manual (172SIMAUS-03), the normal takeoff checklist on page 4-19 lists <strong>70–80 KIAS</strong>. Its summary table on page 4-5 gives 75–85 KIAS for normal climb-out. Resolve any discrepancy with your instructor using the current, approved handbook for your airplane before flying. <span class="src">172SIMAUS-03 pp. 4-5, 4-19, 4-31</span></p>
<p>Use your own airplane’s published normal climb target or [[VY]] if none is given. The private pilot test allows +10/−5 kt. For an airplane with a 78 kt target, that’s 73–88 kt. Aim for 78. <span class="src">ACS PA.IV.A</span></p>`,
      kdr: { k: "Before lining up, brief your reasons to reject a takeoff and the stopping distance you’d need.", d: "Airspeed rises on the roll, but the engine won’t make takeoff power. What’s your call?", r: "Waiting for a missing airspeed indication can use up the runway you need to stop.", codes: ["PA.IV.A.K1", "PA.IV.A.K2", "PA.IV.A.S11", "PA.IV.A.R1", "PA.IV.A.R3", "PA.IV.C.R3", "PA.IV.E.R3", "PA.IV.A.R4", "PA.IV.C.R4", "PA.IV.E.R4", "PA.IV.A.R5", "PA.IV.C.R5", "PA.IV.E.R5", "PA.IV.A.R6", "PA.IV.C.R6", "PA.IV.E.R6", "PA.IV.C.R2", "PA.IV.E.R2", "PA.IV.E.R1"] } },
    { id: "xwind", label: "Crosswind takeoffs and landings · AFH 6, 9", title: "Crosswind takeoffs and landings",
      body: `<p><strong>Read the wind.</strong> Assume Runway 27 points exactly 270° magnetic. The tower reports wind from 310° at 15 kt. <strong>Which wing will try to rise?</strong> For this exercise, brief a 10 kt crosswind limit and no tailwind.</p>
<p>The wind is 40° from the right. Multiply 15 by the sine of 40° for about 9.6 kt across the runway. Multiply 15 by the cosine of 40° for about 11.5 kt of headwind. Turn around to face 090° and that becomes an 11.5 kt tailwind. The same 9.6 kt now comes from the left. Check gusts too.</p>
<p><strong>On the takeoff roll</strong>, wind from the right can lift the right wing. Turn the yoke right to hold it down. As the ailerons gain authority, you’ll need less input. Steer with rudder and correct for drift after liftoff.</p>
<p>How far should you turn the yoke? The FAA’s general technique begins with full aileron into the wind. The 172S NAV III handbook describes partial deflection for a strong crosswind takeoff. Follow the procedure for the airplane you’re flying. <span class="src">AFH 6 · 172SIMAUS-03 p. 4-31</span></p>
<p><strong>Line up the wheels.</strong> On final, a crab can keep you over the centerline while the nose points into the wind. To switch to a wing-low [[sideslip]] before touchdown, bank into the wind to stop drift and use opposite rudder to align the nose. On Runway 27, compare wind from 310° with wind from 230°. Predict which main wheel will touch first in each case. <span class="src">AFH 9</span></p>`,
      viz: [{type:"xwind",opts:{rwy:270,wind:310,kt:15,personal:10}},{type:"slip",opts:{mode:"side"}}],
      body2: `<p><strong>With the wing-low method</strong>, the upwind main wheel touches first. As the airplane slows the ailerons lose effectiveness. Increase correction into the wind, keeping straight with rudder. This is the reverse of the takeoff trend. Reassess the wind as you turn off the runway. <span class="src">AFH 9</span></p>
<p>Go around if you can’t hold alignment and stop drift. Correct for wind as you climb. A <strong>demonstrated crosswind</strong> records what was shown in testing. Check the actual limitations and operating rules separately. Set your own limit with your instructor and honor the most restrictive one. <span class="src">AFH 9 · PHAK 2, 11 · 172SPHAUS p. 4-5</span></p>`,
      kdr: { k: "In a wing-low landing, banking into the wind checks drift. Opposite rudder aligns the nose.", d: "Sketch a sideslip with wind from the right. Which main wheel should touch first?", r: "A crab can keep you over the centerline with the wheels misaligned. Touching down that way risks side loads.", codes: ["PA.IV.A.K3", "PA.IV.B.K3", "PA.IV.B.S8", "PA.IV.B.R2a", "PA.IV.D.K3", "PA.IV.F.K3", "PA.IV.N.K3"] } },
    { id: "stab", label: "Stabilized approach and normal landing · AFH 9 · ACS PA.IV.B", title: "Stabilized approach and normal landing",
      body: `<p>Pick a marking that stays still in the windshield on a steady final. That’s the <strong>aiming point</strong>. Extend your path straight into the runway and that’s where it meets the surface. Now follow the curve as you round out. Where do the main wheels actually touch?</p>
<p>You’ll travel beyond the aiming point as the descent flattens. Extra speed can make you float farther. Choose a <strong>touchdown point</strong> that leaves room to stop, then plan for that travel when you pick where to aim. Trying to force a fast airplane down can start <a href="/lesson/fl4/dec/view/2">a bounce or a series of pitch swings</a>. <span class="src">AFH 9</span></p>`,
      viz: [{ type: "fieldprof", opts: { phase: "ld", tech: "normal" } }, { type: "mnemo", opts: { set: "gumps" } }],
      body2: `<h3>From downwind to touchdown</h3>
<p><strong>Before you turn base</strong>, use your airplane’s before-landing checklist. Downwind usually leaves time for the checks and a good lookout. GUMPS is a memory aid for gas, undercarriage, mixture, propeller, seat belts and switches. A 172S has fixed gear and a fixed-pitch propeller. On a retractable, check the indications that confirm the gear is down and locked. Moving the handle alone doesn’t confirm gear position. <a href="/procedures/preland">Check the 172S panel →</a></p>
<p>In this Nav III 172S, verify the fuel selector on BOTH. For a normal approach use 65–75 KIAS with flaps up or 60–70 KIAS with full flaps. Check the landing mixture setting and the go-around procedure for the field elevation. Brief the target speed and any gust adjustment using your airplane’s guidance. <span class="src">C172S POH 4</span></p>
<p><strong>Make the decision early.</strong> In visual conditions, check for a stable approach by 500 ft above airport elevation. At a 1,400 ft airport that’s 1,900 ft MSL. Are you configured, on speed, trimmed and on path with only small corrections needed? Go around for an unstable approach, including one that becomes unstable lower down. Never skid through an overshoot to save the turn. <span class="src">AFH 9</span></p>
<p>At the same indicated speed, high density altitude raises true airspeed and a tailwind adds groundspeed. Check the landing distance and wind limits. Wind shear, wake turbulence, poor braking or obstacles can call for a delay, diversion or another runway.</p>
<p><strong>On the private pilot test</strong> use the published approach speed. If none is given, use a target no higher than 1.3 times the stall speed in landing configuration (V<sub>S0</sub>). The tolerance is +10/−5 kt with the appropriate gust correction. Touch down on the specified point or within 400 ft beyond it, aligned with no drift at the proper pitch. Go around if the landing won’t work. <span class="src">ACS PA.IV.B</span></p>`,
      kdr: { k: "The roundout flattens the approach path, so the wheels normally touch beyond the aiming point.", d: "Sketch the aiming point and touchdown point. How would extra speed affect the gap?", r: "A steady aiming point can hide excess speed. An unstable approach calls for a go-around.", codes: ["PA.IV.B.K1", "PA.IV.B.S7", "PA.IV.B.S10", "PA.IV.B.R3a", "PA.IV.B.K2", "PA.IV.D.K2", "PA.IV.F.K2", "PA.IV.M.K2", "PA.IV.B.R4", "PA.IV.D.R4", "PA.IV.F.R4", "PA.IV.M.R4", "PA.IV.B.R5", "PA.IV.D.R5", "PA.IV.M.R5", "PA.IV.D.K1", "PA.IV.F.K1", "PA.IV.D.R2", "PA.IV.F.R2", "PA.IV.M.R2", "PA.IV.D.R6", "PA.IV.F.R6", "PA.IV.M.R6"] } },
    { id: "short", label: "Short-field takeoff and landing · AFH 6, 9 · ACS PA.IV.E, F", title: "Short-field takeoff and landing",
      body: `<p><strong>Would you clear the trees?</strong> The POH gives separate distances for the ground roll and for clearing a 50-foot obstacle. Ground roll ends at liftoff. Compare the total with the space available and check the actual obstacle height. Check the chart assumptions, surface, slope, wind, temperature and loading. Leave margin or change the plan.</p>
<p><strong>Use the short-field procedure.</strong> Start with the full usable runway. For this 2,550 lb Nav III 172S example, set 10° of flap. Hold the brakes while setting full power and confirm the expected power and indications before release. Lift off slightly tail-low.</p>
<p><strong>Two speeds, two places.</strong> For this weight and flap setting, the performance chart shows <strong>51 KIAS</strong> at liftoff and <strong>56 KIAS</strong> at 50 ft. After liftoff, accelerate to 56 KIAS and hold it until clear of obstacles. Once clear, retract the flaps slowly above 60 KIAS. <a href="/procedures/shortto">Check the short-field steps →</a> <span class="src">C172S 172SIMAUS-03 §4, Fig 5-5</span></p>
<p>Use your airplane’s obstacle speed, or best angle of climb speed ([[VX]]) if none is specified. Best angle gives the most height for a given distance over the ground in still air. For a simulated obstacle on the private pilot test, hold that speed to 50 ft above the surface. Once clear, accelerate toward best rate of climb speed ([[VY]]) and reconfigure per the handbook. The greatest height gain per minute matters after you’ve cleared the trees. <span class="src">AFH 6 · ACS PA.IV.E</span></p>`,
      viz: { type: "fieldprof", opts: { phase: "to", tech: "short" } },
      body2: `<p>For a short-field landing, fly the published configuration and approach speed on a stable path. This Nav III example uses full flaps and 61 KIAS until the flare in smooth air. On the private pilot test, touch down <strong>on the specified point or within 200 ft beyond it</strong>, aligned over the centerline with no drift and minimal float. Follow the handbook for configuration and braking after touchdown. <span class="src">172SIMAUS-03 pp. 4-22, 4-46</span> <span class="src">AFH 9 · ACS PA.IV.F</span></p>
<p>Brief the go-around path before committing to a short runway. If the approach is unstable or you can’t land in the planned area, go around. Forcing the airplane down risks a bounce or loss of control. Check the distance available to any hold-short point separately. As a student, decline land and hold short operations. <span class="src">AFH 9 · AIM 4-3-11</span></p>`,
      kdr: { k: "Ground roll ends at liftoff. The takeoff total includes the climb to the stated height.", d: "You’re climbing at the short-field obstacle speed toward trees beyond the runway. When can you accelerate toward best rate?", r: "The distance to clear 50 ft may fall short for taller trees. Check their height and location.", codes: ["PA.IV.E.K1", "PA.IV.E.S10", "PA.IV.F.S10", "PA.IV.F.R1", "PA.IV.E.K2", "PA.IV.E.K3", "PA.IV.F.R3"] } },
    { id: "soft", label: "Soft-field takeoff and landing · AFH 6, 9 · ACS PA.IV.C, D", title: "Soft-field takeoff and landing",
      body: `<p>Rain has left deep ruts on a grass strip. Your handbook gives a correction for dry grass. Can you trust that distance today? Check for reliable data on the actual surface, enough usable length and a clear departure path. If you can’t confirm adequate margins, delay or use another runway.</p>
<p><strong>Taking off.</strong> A soft surface resists the wheels. Use the recommended configuration, protect the nosewheel and transfer weight to the wings as soon as practical. Once the wheels lift off, lower the nose enough to accelerate close to the surface. Ground effect reduces induced drag. The airplane may be able to lift off before it has enough speed to climb away. <span class="src">AFH 6</span></p>`,
      viz: { type: "fieldprof", opts: { phase: "to", tech: "soft" } },
      body2: `<p><strong>Climbing.</strong> Use the specified obstacle speed or best angle (V<sub>X</sub>) as applicable. Best rate (V<sub>Y</sub>) gains the most height per minute. Follow the POH for flap settings and acceleration. Don’t plan on a climb the actual surface and conditions cannot support.</p>
<p><strong>Landing.</strong> Use a stable, wind-corrected approach. Aim for a gentle main-wheel touchdown with no drift. Use power as appropriate to manage sink. Keep the nosewheel light, maintain direction and avoid hard braking. If the surface looks unsafe, go around. <span class="src">AFH 6, 9 · ACS PA.IV.C, D</span></p>`,
      kdr: { k: "Ground effect cuts induced drag, so liftoff can come before the airplane has enough speed to climb away.", d: "Compare the soft-field takeoff and landing profiles. Why protect the nosewheel in both?", r: "Dry-grass figures don’t cover deep ruts. Without reliable data and adequate margin, delay or use another strip.", codes: ["PA.IV.C.K1", "PA.IV.C.S8", "PA.IV.D.S9", "PA.IV.C.R1", "PA.IV.C.K2", "PA.IV.C.K3", "PA.IV.C.K5", "PA.IV.D.K1", "PA.IV.D.K3", "PA.IV.D.R1"] } },
    { id: "scn", label: "Flight decisions", title: "How much margin is left?",
      body: `<p>Brief three decisions. Would a gust put you over your crosswind limit? Could you stabilize a high, fast approach in time? When can you accelerate after a short-field takeoff over trees?</p>`,
      viz: { type: "scenario", opts: { set: "fl8" } },
      kdr: { k: "At 60° off the runway, about 87% of the wind blows across it. Include gusts in your check.", d: "Estimate the crosswind in a 20 kt gust from 60° off the runway. Check for about 17 kt.", r: "A long runway can tempt you to salvage a high, fast final. An unstable approach calls for a go-around.", codes: ["PA.IV.B.R1", "PA.IV.B.R2", "PA.IV.M.R9", "PA.IV.N.R1", "PA.IV.F.R1", "PA.IV.F.R5"] } },
  ],
  prep: {
    expect: ["Normal takeoffs and landings in the traffic pattern.", "Crosswind practice when the wind allows.", "Short-field and soft-field demonstrations, then your own tries."],
    chairfly: ["Talk through power, engine indications, acceleration, airspeed and directional control. Have your instructor give you a reason to stop.", "Picture where the projected path meets the runway and where the tires touch.", "Rehearse adding go-around power while controlling pitch and direction, then the configuration changes."],
    mistakes: ["Not enough right rudder on the roll.", "Chasing the airspeed instead of holding an attitude.", "Flaring too high or too late."],
    debrief: ["Were you stable by 500 ft above the airport in visual conditions?", "Did the aim point stay fixed?", "Where did you touch down compared with your point?"],
  },
};

export const reasoning = {
  "normal": {
    question: "You feel the airplane accelerating down the runway, but the airspeed needle hasn’t moved. Why stop while you still have room?",
    why: "Noise, vibration and ground passing by can all increase while the wing still lacks enough airspeed. A missing indication takes away a key check on acceleration and rotation.",
    change: "The airspeed is rising, but the engine won’t develop the expected power. Does a live airspeed needle clear you to continue?",
    answer: "Reject the takeoff while you can stop. Airspeed alone doesn’t tell you whether you have the climb performance you planned for.",
    find: "airspeed alive,takeoff abort,rejected takeoff,rotation,lift nosewheel",
    source: "AFH 6 · C172S 172SIMAUS-03 §4",
  },
  "xwind": {
    question: "Switch from Runway 27 to Runway 09. Why does the headwind become a tailwind while the crosswind stays just as strong?",
    why: "The wind vector stays put. Turning around swaps left and right and reverses the component along the runway. Neither component changes length.",
    change: "Wind from 310° at 15 kt gives a 9.6 kt crosswind on Runway 27. You’ve briefed a 10 kt limit and no tailwind. Would switching to 09 help?",
    answer: "No. You still have 9.6 kt across, now from the left. You also pick up about 11.5 kt of tailwind, outside this exercise’s brief.",
    find: "crosswind limit,wind component,opposite runway,headwind to tailwind",
    source: "PHAK 11 · AFH 6, 9",
  },
  "xwind/2": {
    question: "How can the airplane track the centerline and still have its wheels pointing the wrong way for touchdown?",
    why: "A crab aims the nose into the wind to cancel drift. You can move straight along the centerline with the wheels still pointed into the wind. Before touchdown, lower the upwind wing enough to stop drift and use opposite rudder to align the nose with the runway.",
    change: "Hold Runway 27 and change the wind from 310° to 230° at 15 kt. What changes for touchdown?",
    answer: "The wind is now from the left. Left wing low stops drift and right rudder aligns the nose. The left main normally touches first. Go around if you can’t keep both alignment and track.",
    find: "upwind wheel,side load,crab to slip,crosswind correction,wing low",
    source: "AFH 9 · ACS PA.IV.B",
  },
  "stab": {
    question: "Pick a spot on the runway that stays still in your windshield on final. If that’s your aiming point, why do the wheels touch down beyond it?",
    why: "The marking shows where the original descent path meets the runway. The roundout makes the path flatter, so you travel farther before reaching the surface.",
    change: "Cross the threshold with extra speed. Should you push the airplane down to save the touchdown point?",
    answer: "Extra speed can lengthen the float. Pushing down risks a bounce or a nosewheel arrival. Go around promptly when the landing is in doubt.",
    find: "aim point,touchdown point,round out,flare,landing float,aiming point vs touchdown point,aiming point moves,aiming point stationary",
    source: "AFH 9 · ACS PA.IV.B",
  },
  "stab/2": {
    question: "A pilot says “GUMPS” as a last check before landing. Which parts of that reminder would be different in a Skyhawk and a retractable-gear airplane?",
    why: "This 172S has fixed gear and a fixed-pitch propeller. There’s no gear lever or propeller control to set. GUMPS prompts a check. The airplane’s own checklist gives the actual items, settings and indications.",
    change: "Now switch to a retractable. Could the gear handle be down and the airplane still be unsafe to land?",
    answer: "A selector movement sends a command. Verify the correct indications for down and locked. If the gear position is uncertain, maintain control and use the airplane’s abnormal procedure.",
    find: "GUMPS,undercarriage,gear unsafe,down and locked,landing checks",
    source: "AFH 9, 18 · C172S POH Sec 4, 7",
  },
  "short": {
    question: "You need to clear trees just beyond a short runway. Does climbing the most feet per minute also put you highest when you reach the trees?",
    why: "A high rate of climb measures height per minute. A faster airplane can reach the trees sooner. Check the height gained over the horizontal distance and the procedure that produced the handbook numbers.",
    change: "In a short-field takeoff you’ve cleared the last trees and the climb path ahead is clear. Is there still a reason to hold the obstacle speed?",
    answer: "With the path clear, transition toward best rate. Check the climb, speed and handbook requirements before reconfiguring. Your objective now is height gained per minute.",
    find: "short field,obstacle speed,50 ft,clearing a 50 foot obstacle,climb gradient,VX versus VY",
    source: "AFH 6 · ACS PA.IV.E",
  },
  "soft": {
    question: "The wheels lift off a soft grass runway. What has stopped slowing the airplane down? Why might it still be too early to climb away?",
    why: "The wheels stop plowing through the surface. Induced drag is still low in ground effect, so you can accelerate. You may have enough speed to lift off and still be too slow to climb away.",
    change: "The surface was dry when you planned. It’s now deeply rutted. Does a soft-field technique make the old distance usable?",
    answer: "The ruts change wheel resistance and braking. Check reliable data for the actual surface. Delay or choose another strip if you can’t establish the margins.",
    find: "soft field,ground effect,wheel resistance,nose gear,wet grass",
    source: "AFH 6, 9 · PHAK 11",
  },
};
