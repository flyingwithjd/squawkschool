// FL8 lesson text · Takeoffs and landings. Sources: AFH FAA-H-8083-3C ch 6, 9; ACS FAA-S-ACS-6C PA.IV; generic POH wording.
export default {
  sections: [
    { id: "faults", label: "Landing faults · AFH 9", title: "Fixing common landing faults",
      body: `<p>Most landing faults come from arriving with the wrong speed or misjudging height. Small errors caught early are fixable. The throttle is your best tool, because power adds lift and slows the sink without raising the angle of attack. Whenever a safe landing is in doubt, go around. <span class="src">AFH 9</span></p>
<h3>In the roundout</h3>
<p><strong>High roundout.</strong> Cause: rounding out too fast or too soon, often from looking too close to the nose. Cue: you’re flying level well above the runway. Fix: with adequate airspeed, hold the pitch attitude until the airplane starts down again, then finish the roundout. Add a little power if needed. Don’t push the nose down. If you’d need to lower it much, go around. <span class="src">AFH 9</span></p>
<p><strong>Late or rapid roundout.</strong> Cause: looking too far ahead, then hauling back. Cue: the ground rushes up and the pull is abrupt, which can cause an [[accelerated stall|Accelerated stall]]. Fix: apply power promptly and positively before the stall. Land normally if plenty of runway remains. Otherwise go around. <span class="src">AFH 9</span></p>
<p><strong>Floating.</strong> Cause: excess speed on final, often from diving at the aiming point. Cue: the airplane skims along past your touchdown point. Fix: raise the nose gradually as speed decays. If you can’t land in the first third of the runway, or you drift sideways, go around. <span class="src">AFH 9</span></p>
<p><strong>Ballooning.</strong> Cause: thinking you’re sinking too fast and pulling up too quickly. Cue: the airplane climbs while speed runs out. Fix: for a slight balloon, add power to cushion the landing, keep straight with rudder and close the throttle after touchdown. In a crosswind, lower the upwind wing further. For a large balloon, go around before the stall. <span class="src">AFH 9</span></p>
<h3>At and after touchdown</h3>
<p><strong>Wheelbarrowing.</strong> Cause: a fast, flat touchdown followed by forward pressure. Cue: weight rides on the nosewheel, braking is weak and the airplane tends to swerve. Fix: smoothly apply back pressure. If runway and conditions permit, go around promptly. <span class="src">AFH 9</span></p>
<p><strong>Hard landing.</strong> Cause: too much sink at touchdown, often from a slow approach or chopping the power. Cue: the airplane settles fast with the nose high. Fix: add power early to slow the sink. The impact can load the gear to three or four times the airplane’s weight, so have a hard landing inspected before flying again. <span class="src">AFH 9 · 14 CFR 91.7</span></p>
<p><strong>Drift or crab at touchdown.</strong> Cause: too little crosswind correction, or none. Cue: the centerline slides sideways or the nose points off the runway heading. Touching down that way puts heavy side loads on the gear. Fix: use the wing-low method from <a href="/lesson/fl8/xwind">crosswind landings</a>. If you’ve already touched down drifting, apply aileron toward the high wing and stop any swerve with rudder. <span class="src">AFH 9</span></p>
<p>Bounces and porpoising are covered with <a href="/lesson/fl4/dec/view/2">go-arounds</a>.</p>`,
      viz: {"type":"skill","opts":{"id":"landing-faults"}},
      kdr: {"k":"Power cushions a slow, sinking airplane. Excess speed causes floating, and forcing the airplane on loads the nosewheel.","d":"Name the cause and the fix for floating, ballooning and wheelbarrowing.","r":"Trying to salvage a poor landing close to the ground can end in a stall or a nosewheel strike.","codes":["PA.IV.B.K1","PA.IV.B.K3","PA.IV.B.R2a","PA.IV.B.R3a"]} },





    { id: "normal", label: "Takeoff · AFH 6 · ACS PA.IV.A", title: "Normal takeoff and climb",
      body: `<p><strong>Brief the departure.</strong> Before you line up, know that the runway is long enough for today’s weight, wind and temperature, with margin to spare. Pick a point along the runway by which you should be airborne, and decide where you could land ahead if the engine failed after liftoff. Look for traffic on final and on the runway, and give a departing heavy airplane’s wingtip vortices time to clear. <span class="src">AFH 6 · AIM 7-4</span></p>
<p><strong>Ground roll.</strong> Confirm the runway number, line up on the centerline and add full power smoothly. Early in the roll, confirm that the engine is making power and the airspeed is rising. In a 172S the engine should run smoothly at about 2,300–2,400 RPM. High power and low speed yaw the nose left, so hold enough right rudder to track straight. <span class="src">C172S POH 4 · AFH 6</span></p>`,
      viz: { type: "fieldprof", opts: { phase: "to", tech: "normal" } },
      body2: `<p><strong>Reject the takeoff</strong> for weak or rough power, abnormal engine readings, no airspeed indication, poor acceleration or loss of directional control. Bring the throttle to idle, keep straight and brake firmly. Act as soon as you see the problem. Waiting uses up the runway you need to stop. <span class="src">AFH 6</span></p>
<p><strong>If the engine fails after liftoff,</strong> lower the nose at once to keep flying speed and glide to the area ahead that you briefed. A turn back to the runway this low usually costs more height than you have. <span class="src">AFH 6, 18</span></p>
<h3>The 172S normal takeoff</h3>
<ol>
<li>Set flaps between up and 10°. The G1000 handbook prefers 10°.</li>
<li>Apply full throttle with the mixture rich. Above 3,000 ft pressure altitude, lean for maximum RPM.</li>
<li>At <strong>55 KIAS</strong>, lift the nosewheel smoothly and let the airplane fly off.</li>
<li>Climb at <strong>70–80 KIAS</strong>, the range on the takeoff checklist. The handbook’s summary table lists 75–85 KIAS, so 75–80 KIAS satisfies both.</li>
<li>Retract the flaps once you’re clear of obstacles, above 60 KIAS and at a safe altitude.</li>
</ol>
<p>Correct for drift in the climb. Follow any published noise abatement procedure, and avoid prolonged low flight over noise-sensitive areas. <a href="/procedures/takeoff">Try the normal takeoff flow →</a> <span class="src">172SIMAUS-03 pp. 4-5, 4-19, 4-31, 4-50</span></p>
<p><strong>On the private pilot test,</strong> hold the manufacturer’s recommended climb speed, or best rate of climb speed ([[VY]]) if none is given, within +10/−5 kt. For a 78 kt target that’s 73–88 kt. <span class="src">ACS PA.IV.A</span></p>
<p class="note">The numbers in this unit come from the 172S handbook. If you fly another airplane, use its numbers.</p>`,
      kdr: { k: "Early in the takeoff roll, confirm engine power and rising airspeed. Reject at once if either is missing.", d: "Airspeed rises on the roll, but the engine won’t make takeoff power. What’s your call?", r: "Waiting for a missing airspeed indication can use up the runway you need to stop.", codes: ["PA.IV.A.K1", "PA.IV.A.K2", "PA.IV.A.S11", "PA.IV.A.R1", "PA.IV.A.R3", "PA.IV.C.R3", "PA.IV.E.R3", "PA.IV.A.R4", "PA.IV.C.R4", "PA.IV.E.R4", "PA.IV.A.R5", "PA.IV.C.R5", "PA.IV.E.R5", "PA.IV.A.R6", "PA.IV.C.R6", "PA.IV.E.R6", "PA.IV.C.R2", "PA.IV.E.R2", "PA.IV.E.R1"] } },
    { id: "xwind", label: "Crosswind · AFH 6, 9", title: "Crosswind takeoffs and landings",
      body: `<p><strong>Read the wind</strong> before you choose a correction. On Runway 27, wind from 310° at 15 kt is 40° off the right side. That puts about 9.6 kt across the runway and 11.5 kt along it (<a href="/lesson/wx1/comp">wind components</a>). The right wing is upwind and will try to rise. Turning around to Runway 09 keeps the same crosswind and adds a tailwind.</p>
<h3>Crosswind takeoff</h3>
<ol>
<li>Start the roll with aileron into the wind. The FAA’s general technique starts with full aileron. The 172S handbook calls for partial deflection.</li>
<li>Steer straight with rudder. As speed builds, the ailerons work better, so ease off some of the input while keeping the upwind wing down.</li>
<li>In a strong crosswind, the 172S handbook says to use the least flap the runway length allows, accelerate slightly faster than normal and lift off cleanly so the airplane doesn’t settle back while drifting.</li>
<li>Once clear of the ground, make a coordinated turn into the wind to track straight out.</li>
</ol>
<p>On the ground the ailerons hold the wing down. In the air a crab cancels the drift. <span class="src">AFH 6 · 172SIMAUS-03 p. 4-31</span></p>
<p><strong>Line up the wheels.</strong> Use the wing-low [[sideslip]] from <a href="/lesson/wx2/crab">tracking final</a>: bank into the wind to stop drift and hold opposite rudder to keep the nose on the centerline. The 172S handbook says this method gives the best control. <span class="src">AFH 9 · 172SIMAUS-03 p. 4-47</span></p>`,
      viz: [{ type: "xwind", opts: { rwy: 270, wind: 310, kt: 15, personal: 10 } }, { type: "slip", opts: { mode: "side" } }],
      body2: `<h3>Crosswind landing</h3>
<ol>
<li>In a strong crosswind, use the least flap the runway length requires.</li>
<li>As you slow in the roundout, the controls lose authority. Add more aileron and rudder to hold the same correction.</li>
<li>Touch down on the upwind main wheel first, then let the other main settle.</li>
<li>Through the rollout, keep increasing aileron into the wind until it’s fully deflected. This is the reverse of the takeoff trend.</li>
</ol>
<p><strong>In gusty wind,</strong> pilots commonly add half the gust spread to the normal approach speed. With 12 kt gusting to 20, the spread is 8 kt, so add 4 kt. <span class="src">AFH 9</span></p>
<p><strong>Go around</strong> if full rudder can’t keep the nose straight or you can’t stop the drift. The 172S was demonstrated in a 15 kt crosswind. That figure isn’t an operating limit, but your own limit, set with your instructor, is the one to respect. <span class="src">AFH 9 · 172SIMAUS-03 p. 4-47</span></p>`,
      kdr: { k: "In a wing-low landing, banking into the wind checks drift. Opposite rudder aligns the nose.", d: "Sketch a sideslip with wind from the right. Which main wheel should touch first?", r: "A crab can keep you over the centerline with the wheels misaligned. Touching down that way risks side loads.", codes: ["PA.IV.A.K3", "PA.IV.B.K3", "PA.IV.B.S8", "PA.IV.B.R2a", "PA.IV.D.K3", "PA.IV.F.K3", "PA.IV.N.K3"] } },
    { id: "stab", label: "Landing · AFH 9 · ACS PA.IV.B", title: "Stabilized approach and normal landing",
      body: `<p><strong>Before you turn base,</strong> finish the before-landing checklist on downwind. In the 172S, secure seats and belts and set the fuel selector to BOTH. The checklist sets the mixture rich. At a high-elevation airport, set it for the conditions there: above 3,000 ft pressure altitude, the handbook says to lean for maximum RPM on a go-around. <a href="/procedures/preland">Check the 172S panel →</a> <span class="src">172SIMAUS-03 pp. 4-22, 4-47</span></p>
<p><strong>GUMPS</strong> is a memory aid: gas, undercarriage, mixture, propeller, seat belts and switches. The 172S has fixed gear and a fixed-pitch propeller. In a retractable, confirm that the gear indications show down and locked.</p>
<p><strong>Fly a stabilized approach.</strong> In the 172S, use 65–75 KIAS with flaps up or 60–70 KIAS with full flaps. By 500 ft above the airport in visual conditions (1,900 ft MSL at a 1,400 ft field), you should be configured, trimmed, on speed and on path, needing only small corrections. If you aren’t, or the approach becomes unstable lower down, go around: add full power and climb away for another try. The <a href="/lesson/fl4/exec">next unit</a> teaches how. <span class="src">C172S POH 4 · AFH 9</span></p>
<p>The spot that stays still in the windshield is your <strong>aiming point</strong>, where the descent path meets the runway. You’ll travel beyond the aiming point as the descent flattens, so aim short of your planned <strong>touchdown point</strong>. <span class="src">AFH 9</span></p>`,
      viz: [{ type: "fieldprof", opts: { phase: "ld", tech: "normal" } }, { type: "mnemo", opts: { set: "gumps" } }],
      body2: `<h3>Roundout, touchdown and rollout</h3>
<ol>
<li><strong>Start the roundout</strong> (flare) 10 to 20 ft above the runway. Keep one hand on the throttle and bring the power smoothly to idle.</li>
<li><strong>Look ahead</strong> at a shallow angle down the runway. Looking too close makes you round out high. Looking too far makes you late.</li>
<li><strong>Raise the nose gradually</strong> with steady back pressure. As speed bleeds off, keep adding pressure so the airplane settles slowly a few inches above the runway. Once the roundout starts, don’t push forward. If you pulled too much, relax or hold the pressure.</li>
<li><strong>Touch down on the main wheels</strong> at or just above stall speed, with the nose aligned and no drift. Try to hold the wheels off as long as you can.</li>
<li><strong>Hold back pressure</strong> after touchdown so the wing helps slow you and the nosewheel stays light. Keep your feet off the brakes.</li>
<li><strong>Lower the nosewheel gently</strong> as speed drops. Steer with rudder, then brake smoothly with light back pressure to keep weight on the mains. If the tires skid, release pressure.</li>
<li><strong>Keep flying</strong> until you’re at taxi speed. Do the after-landing checklist once clear of the runway.</li>
</ol>
<p>If the roundout goes wrong, see <a href="/lesson/fl8/faults">common landing faults</a>. Hot, high conditions and tailwinds raise your groundspeed and lengthen the landing. <span class="src">AFH 9 · C172S POH 4</span></p>
<p><strong>On the private pilot test,</strong> hold the published approach speed, or no more than 1.3 times the landing-configuration stall speed (V<sub>S0</sub>) if none is published, within +10/−5 kt with the gust correction added. Touch down on the specified point or up to 400 ft beyond it. <span class="src">ACS PA.IV.B</span></p>`,
      kdr: { k: "Start the roundout 10 to 20 ft up, bring power to idle and keep adding back pressure until the main wheels touch.", d: "Sketch the aiming point and touchdown point. How would extra speed affect the gap?", r: "A steady aiming point can hide excess speed. An unstable approach calls for a go-around.", codes: ["PA.IV.B.K1", "PA.IV.B.S7", "PA.IV.B.S10", "PA.IV.B.R3a", "PA.IV.B.K2", "PA.IV.D.K2", "PA.IV.F.K2", "PA.IV.M.K2", "PA.IV.B.R4", "PA.IV.D.R4", "PA.IV.F.R4", "PA.IV.M.R4", "PA.IV.B.R5", "PA.IV.D.R5", "PA.IV.M.R5", "PA.IV.D.K1", "PA.IV.F.K1", "PA.IV.D.R2", "PA.IV.F.R2", "PA.IV.M.R2", "PA.IV.D.R6", "PA.IV.F.R6", "PA.IV.M.R6"] } },
    { id: "short", label: "Short field · AFH 6, 9 · ACS PA.IV.E, F", title: "Short-field takeoff and landing",
      body: `<p><strong>Clearing the trees</strong> takes more than the ground roll. The handbook’s takeoff chart gives two numbers: ground roll, which ends at liftoff, and total distance to clear a 50 ft obstacle. Compare the total with the distance from your starting point to the trees, and leave margin. The chart assumes a paved, level, dry runway and the technique below. <span class="src">AFH 6 · C172S POH 5</span></p>
<h3>172S short-field takeoff</h3>
<ol>
<li>Use the full length of the runway and set 10° of flaps.</li>
<li>Hold the brakes, apply full throttle and confirm about 2,300–2,400 RPM and normal engine indications. Above 3,000 ft, lean for maximum RPM.</li>
<li>Release the brakes and hold a slightly tail-low attitude. At 2,550 lb the chart assumes liftoff at 51 KIAS.</li>
<li>Climb at <strong>56 KIAS</strong> until all obstacles are cleared.</li>
<li>Lower the nose to accelerate, retract the flaps slowly above 60 KIAS and climb at best rate ([[VY]]), 74 KIAS at sea level.</li>
</ol>
<p><a href="/procedures/shortto">Check the short-field steps →</a> The 56 KIAS obstacle speed applies with 10° of flaps. If a handbook gives no obstacle speed, use best angle of climb speed ([[VX]]), which gains the most height per distance. On the test, hold that speed within +10/−5 kt until 50 ft above the surface for a simulated obstacle. <span class="src">C172S 172SIMAUS-03 §4, Fig 5-5 · ACS PA.IV.E</span></p>`,
      viz: { type: "fieldprof", opts: { phase: "to", tech: "short" } },
      body2: `<h3>172S short-field landing</h3>
<ol>
<li>Set full flaps and fly <strong>61 KIAS</strong> in smooth air, using power to control the path. Add a little speed in turbulence.</li>
<li>Once past the obstacles, smoothly reduce power to idle and lower the nose to hold 61 KIAS until the flare.</li>
<li>Touch down on the main wheels with minimal float.</li>
<li>Lower the nosewheel promptly and brake heavily. For maximum braking, retract the flaps, hold the yoke full back and brake as hard as you can without skidding.</li>
</ol>
<p><a href="/procedures/shortland">Practice the short-field landing steps →</a> On the test, touch down <strong>on the specified point or within 200 ft beyond it</strong>. <span class="src">172SIMAUS-03 pp. 4-22, 4-46 · ACS PA.IV.F</span></p>
<p><strong>Go around early</strong> if the approach is unstable or you’ll miss the touchdown area. Plan that escape path before you start down. As a student pilot, decline any clearance to land and hold short of an intersecting runway. <span class="src">AFH 9 · AIM 4-3-11</span></p>`,
      kdr: { k: "Ground roll ends at liftoff. The takeoff total includes the climb to the stated height.", d: "You’re climbing at the short-field obstacle speed toward trees beyond the runway. When can you accelerate toward best rate?", r: "The distance to clear 50 ft may fall short for taller trees. Check their height and location.", codes: ["PA.IV.E.K1", "PA.IV.E.S10", "PA.IV.F.S10", "PA.IV.F.R1", "PA.IV.E.K2", "PA.IV.E.K3", "PA.IV.F.R3"] } },
    { id: "soft", label: "Soft field · AFH 6, 9 · ACS PA.IV.C, D", title: "Soft-field takeoff and landing",
      body: `<p><strong>Taking off.</strong> A soft surface drags on the wheels, so move the airplane’s weight onto the wings as early as you can. <a href="/lesson/gl3/ge">Ground effect</a> lets the airplane lift off below a safe climb speed. Stay low until you have that speed. <span class="src">AFH 6</span></p>
<h3>172S soft-field takeoff</h3>
<ol>
<li>Set 10° of flaps before you start. With an aft center of gravity, trim slightly nose down to keep control forces comfortable.</li>
<li>Finish your checks on firm ground, then taxi onto the runway without stopping and add full power smoothly.</li>
<li>Hold back pressure to lighten the nosewheel and raise the nose.</li>
<li>Lift off as soon as practical in a slightly tail-low attitude.</li>
<li>With no obstacles ahead, level off immediately just above the surface and accelerate.</li>
<li>Climb at V<sub>Y</sub>, or at the obstacle speed (V<sub>X</sub>) until clear if something is in the way. Retract the flaps above 60 KIAS once clear of obstacles.</li>
</ol>
<p>The 172S chart adds 15% of the ground roll for dry grass. It gives nothing for wet grass, mud or ruts, so don’t count on those numbers there. <span class="src">172SIMAUS-03 p. 4-31, Fig 5-5 · AFH 6 · ACS PA.IV.C</span></p>`,
      viz: { type: "fieldprof", opts: { phase: "to", tech: "soft" } },
      body2: `<h3>Soft-field landing</h3>
<ol>
<li>Fly a normal, stabilized approach with flaps. The FAA suggests the same speed you’d use for a short field.</li>
<li>Hold the airplane 1 to 2 ft above the surface and let the speed bleed off. The FAA technique carries a little power through the level-off. The 172S handbook wants power at idle as the main wheels touch.</li>
<li>Touch down gently on the mains, nose high, at the lowest practical speed.</li>
<li>Keep the nosewheel off with back pressure for as long as the elevator works, then lower it gently.</li>
<li>Stay off the brakes. The surface slows you, and braking can dig the nosewheel in. Add power if needed to keep rolling clear of the soft area.</li>
</ol>
<p>Go around if the surface looks unsafe. <span class="src">AFH 9 · 172SIMAUS-03 p. 4-46 · ACS PA.IV.D</span></p>`,
      kdr: { k: "Ground effect cuts induced drag, so liftoff can come before the airplane has enough speed to climb away.", d: "Compare the soft-field takeoff and landing profiles. Why protect the nosewheel in both?", r: "Dry-grass figures don’t cover deep ruts. Without reliable data and adequate margin, delay or use another strip.", codes: ["PA.IV.C.K1", "PA.IV.C.S8", "PA.IV.D.S9", "PA.IV.C.R1", "PA.IV.C.K2", "PA.IV.C.K3", "PA.IV.C.K5", "PA.IV.D.K1", "PA.IV.D.K3", "PA.IV.D.R1"] } },
    { id: "scn", label: "Flight decisions", title: "Takeoff and landing decisions",
      body: `<p>Work through three decisions on crosswind, an unstable approach and a short-field climb.</p>`,
      viz: { type: "scenario", opts: { set: "fl8" } },
      kdr: { k: "At 60° off the runway, about 87% of the wind blows across it. Include gusts in your check.", d: "Estimate the crosswind in a 20 kt gust from 60° off the runway. Check for about 17 kt.", r: "A long runway can tempt you to salvage a high, fast final. An unstable approach calls for a go-around.", codes: ["PA.IV.B.R1", "PA.IV.B.R2", "PA.IV.M.R9", "PA.IV.N.R1", "PA.IV.F.R1", "PA.IV.F.R5"] } },
  ],
  prep: { expect: ["Normal takeoffs and landings in the traffic pattern.", "Crosswind practice when the wind allows.", "Short-field and soft-field demonstrations, then your own tries."], chairfly: ["Talk through power, engine indications, acceleration, airspeed and directional control. Have your instructor give you a reason to stop.", "Picture where the projected path meets the runway and where the tires touch.", "Talk through the roundout, touchdown and rollout."], mistakes: ["Not enough right rudder on the roll.", "Chasing the airspeed instead of holding an attitude.", "Flaring too high or too late."], debrief: ["Were you stable by 500 ft above the airport in visual conditions?", "Did the aim point stay fixed?", "Where did you touch down compared with your point?"] },
};

export const reasoning = {
  "faults": {
  "question": "You pull back too quickly in the roundout and the airplane balloons upward. What happens to your airspeed, and why is that dangerous?",
  "why": "Airspeed drops quickly. The airplane is gaining height just as it nears a stall, so it may soon fall back from higher up. Cushion a slight balloon with power and go around from a large one.",
  "change": "The same balloon happens in a gusty crosswind. What changes about your crosswind correction?",
  "answer": "You need more of it. At the lower airspeed the wind has a greater effect, so lower the upwind wing further and hold opposite rudder. If the airplane drifts or you’re unsure, go around.",
  "find": "landing faults, ballooning, floating on landing, high flare, late flare, wheelbarrowing, hard landing, side load, faulty landing",
  "source": "AFH 9"
},





  "normal": {
    question: "Partway down the runway the engine sounds strong and you’re accelerating, but the airspeed needle hasn’t moved. What do you do, and why?",
    why: "Reject the takeoff. Without airspeed you can’t confirm that the wing has enough speed to fly or know when to raise the nose. Noise and passing scenery don’t measure airspeed, and every second you wait uses stopping distance.",
    change: "The airspeed is rising normally on the takeoff roll, but the engine won’t develop the expected power. What do you do?",
    answer: "Reject the takeoff while you have room to stop. A live airspeed needle doesn’t tell you whether the engine can deliver the climb performance you planned for.",
    find: "airspeed alive,takeoff abort,rejected takeoff,rotation,lift nosewheel",
    source: "AFH 6 · C172S 172SIMAUS-03 §4",
  },
  "xwind": {
    question: "You’re lined up on Runway 27 with wind from 310° at 15 kt. Which way do you turn the yoke as you start the takeoff roll, and how does that input change as you speed up?",
    why: "Turn the yoke right, into the wind. The wind is coming from the right and tends to lift the right wing. As you accelerate, the ailerons become more effective, so you need less input to hold that wing down.",
    change: "Wind from 310° at 15 kt gives a 9.6 kt crosswind on Runway 27. You’ve set a 10 kt limit and won’t accept a tailwind. What happens if you switch to Runway 09?",
    answer: "You gain nothing. The crosswind is still 9.6 kt, now from the left, and the 11.5 kt headwind becomes a tailwind.",
    find: "crosswind limit,wind component,opposite runway,headwind to tailwind",
    source: "PHAK 11 · AFH 6, 9",
  },
  "xwind/2": {
    question: "On final for Runway 27 with wind from the right, which wing do you lower and which rudder do you press for touchdown?",
    why: "Lower the right wing and press left rudder. The bank stops the leftward drift, and opposite rudder keeps the nose and wheels aligned with the runway. The right main wheel touches first.",
    change: "Hold Runway 27 and change the wind from 310° to 230° at 15 kt. What changes for touchdown?",
    answer: "The wind is now from the left. Left wing low stops drift and right rudder aligns the nose. The left main normally touches first. Go around if you can’t keep both alignment and track.",
    find: "upwind wheel,side load,crab to slip,crosswind correction,wing low",
    source: "AFH 9 · ACS PA.IV.B",
  },
  "stab": {
    question: "Pick a spot on the runway that stays still in your windshield on final. If that’s your aiming point, why do the wheels touch down beyond it?",
    why: "The roundout flattens the descent path. The aiming point is where the straight path would meet the runway. Raising the nose bends that path toward level, so the airplane carries on past it before the wheels touch.",
    change: "You cross the threshold 10 kt fast on a normal approach. What happens in the roundout, and what should you do if you’ll float past your touchdown area?",
    answer: "The extra speed takes longer to bleed off, so the airplane floats farther. Don’t push it onto the runway, which risks a bounce or a nosewheel-first touchdown. Go around.",
    find: "aim point,touchdown point,round out,roundout,flare,landing float,landing roll,rollout,aiming point vs touchdown point,aiming point moves,aiming point stationary",
    source: "AFH 9 · ACS PA.IV.B",
  },
  "stab/2": {
    question: "A pilot says “GUMPS” as a last check before landing. Which parts of that reminder would be different in a Skyhawk and a retractable-gear airplane?",
    why: "Undercarriage and propeller. The 172S has fixed gear and a fixed-pitch propeller, so there’s no gear lever or propeller control to set. The airplane’s own checklist gives the actual items.",
    change: "Now switch to a retractable. Could the gear handle be down and the airplane still be unsafe to land?",
    answer: "A selector movement sends a command. Verify the correct indications for down and locked. If the gear position is uncertain, maintain control and use the airplane’s abnormal procedure.",
    find: "GUMPS,undercarriage,gear unsafe,down and locked,landing checks",
    source: "AFH 9, 18 · C172S POH Sec 4, 7",
  },
  "short": {
    question: "Trees stand just beyond a short runway. Why climb at the slower obstacle speed when a faster speed gains more height each minute?",
    why: "The slower speed gains more height per foot of ground covered. At the faster best-rate speed you reach the trees sooner, before you’ve climbed as high.",
    change: "On a short-field takeoff in a 172S you’ve just cleared the last trees at 56 KIAS. What do you do next?",
    answer: "Lower the nose to accelerate, retract the flaps slowly above 60 KIAS and climb at best rate. With the path clear, height per minute matters more than height per distance.",
    find: "short field,obstacle speed,50 ft,clearing a 50 foot obstacle,climb gradient,VX versus VY",
    source: "AFH 6 · ACS PA.IV.E",
  },
  "soft": {
    question: "The wheels have just left a soft grass runway. Why lower the nose and stay close to the ground before climbing?",
    why: "The airplane is flying too slowly to climb safely. Ground effect reduces induced drag near the surface, so it can lift off early. Staying low lets it accelerate to a safe climb speed before that drag returns.",
    change: "You planned a takeoff from dry grass, and overnight rain has left deep ruts. How does that change your plan?",
    answer: "Delay or use another runway. The 172S chart only corrects for dry grass, and soft-field technique can’t make up for unknown performance in mud and ruts.",
    find: "soft field,ground effect,wheel resistance,nose gear,wet grass",
    source: "AFH 6, 9 · PHAK 11",
  },
};
