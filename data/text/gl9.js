// GL9 lesson text · Emergency procedures. Sources: AFH (FAA-H-8083-3C) Ch 18; C172S POH Sec 3 (facts only); AIM 6-1 to 6-3; 14 CFR 91.3, 91.207.
export default {
  sections: [
    { id: "partial", label: "Partial power · C172S POH 3 · AFH 18", title: "Partial power loss",
      body: `<p>An engine can keep running and still give too little power. That’s harder to judge than a clean failure, because the power you have now may be gone in a minute. <span class="src">AFH 18 · ACS PA.IX.C.K1</span></p>
<p><strong>Recognize it.</strong> Listen and look for roughness, vibration, surging, falling RPM, unstable fuel flow, or a climb that won’t come. On a carbureted engine, a gradual RPM drop can be <a href="/lesson/gl2/induct">carburetor ice</a>. The fuel-injected 172S has no carburetor heat. If its air filter clogs, an alternate air door opens by itself at a cost of about 10% power. <span class="src">PHAK 7 · AFH 18 · 172SPHAUS-04 §7</span></p>
<h3>First moves</h3>
<ol>
<li>Lower the nose to hold at least best glide speed (68 KIAS in the 172S). Just after takeoff, head for a landing area ahead as you would after a <a href="/lesson/gl9/eft">complete failure</a>.</li>
<li>Turn toward a landing area.</li>
<li>If time allows, check the basics: fuel quantity, fuel selector on BOTH, shutoff in, mixture adjusted for smooth running, fuel pump on if fuel flow is low or unsteady, and magnetos checked. On a carbureted engine, turn carburetor heat on.</li>
<li>Note whether you can hold altitude. That answer decides where you can go.</li>
</ol>
<p>Keep troubleshooting brief. Control of the airplane comes first. <span class="src">AFH 6, 9, 18</span></p>
<h3>172S rough engine checks</h3>
<ul>
<li><strong>Slight roughness:</strong> suspect fouled spark plugs. Try L and R briefly. If one side loses clear power, lean to the normal cruise setting. If that doesn’t clear it in several minutes, try richer. Still rough? Go to the nearest airport on BOTH.</li>
<li><strong>Sudden roughness or misfiring:</strong> suspect a magneto. Identify it with L and R. Try other power settings and a richer mixture. If BOTH won’t run acceptably, use the good magneto and go to the nearest airport.</li>
<li><strong>Fuel flow drops just before power is lost:</strong> the engine-driven pump may have failed. Turn the auxiliary fuel pump on and land as soon as practical.</li>
<li><strong>Fuel flow fluctuating more than 1 gallon per hour:</strong> suspect fuel vapor, common on hot days. Turn the pump on and adjust the mixture. If needed, select the other tank.</li>
</ul>
<p>For low oil pressure, see <a href="/lesson/gl9/systems">system malfunctions</a>. <span class="src">172SPHAUS-04 pp. 3-31, 3-32 · 172SIM p. 3-20</span></p>
<h3>Decide where to go</h3>
<p><strong>Holding altitude with steady power:</strong> head for the nearest suitable airport and tell ATC. Route yourself near open ground in case the engine quits.</p>
<p><strong>Getting worse, or no airport close:</strong> make a precautionary landing while you still have power to inspect a field and adjust the approach. The 172S procedure uses 65 KIAS with 20° flaps to look the field over.</p>
<p><strong>Unable to hold altitude:</strong> fly it as a forced landing to a site within gliding range. Use whatever power remains to improve the approach, and be ready to lose it. The FAA generally advises shutting the engine and fuel off just before touchdown. <span class="src">AFH 18 · 172SPHAUS-04 pp. 3-8, 3-24</span></p>
<p>The usual mistake is continuing toward home because the engine is still running. Waiting turns a precautionary landing into a forced one. <span class="src">AFH 18</span></p>`,
      viz: {"type":"skill","opts":{"id":"partial-power"}},
      kdr: {"k":"Keep flying speed, head for a landing area, then troubleshoot. Whether you can hold altitude shapes the choice.","d":"Match each symptom to its 172S check: slight roughness, sudden misfire, sudden drop in fuel flow.","r":"Relying on an unreliable engine to cross terrain with no landing options.","codes":["PA.IX.C.K1","PA.IX.C.R1","PA.IX.C.R2","PA.IX.C.R3"]} },





    { id: "kinds", label: "Emergency landings · AFH 18", title: "Forced, precautionary and ditching landings",
      body: `<p><strong>Could flight continue?</strong> That question sorts emergency landings. If continuing is possible but unwise, a planned landing is a [[precautionary landing|Precautionary landing]]. When you can no longer keep flying and must land immediately, it’s a [[forced landing|Forced landing]]. Either can happen at an airport or away from one. Either on water is also a [[ditching|Ditching]]. <span class="src">AFH 18</span></p>
<p><strong>Land early when you have the choice.</strong> With power still available you can inspect the site, adjust the approach and go around. Pilots who wait on a rough engine, worsening weather or low fuel often turn a precautionary landing into a forced one. <span class="src">AFH 18</span></p>
<p><strong>Recognize the trap.</strong> A pilot focused on a restart can forget airspeed. A pilot determined to save the airplane can pass up a reachable field for a distant runway. After a power loss in cruise, pitch for best glide, 68 KIAS in the 172S, and turn toward a landing area. Then try the checklist if time permits. <span class="src">AFH 18 · C172S POH 3</span></p>
<p class="note">This unit uses FAA guidance and the 172S handbook. Where your airplane’s handbook gives a different procedure, follow that handbook.</p>`,
      body2: `<p><strong>What if the pilot can’t help?</strong> Some airplanes carry an [[airframe parachute|Airframe parachute]] that lowers the whole airplane under a canopy. Others have [[Emergency Autoland]], which can select an airport, communicate and land. The 172S has neither, and an ordinary autopilot can’t do that job. <span class="src">ACS PA.IX.D</span></p>
<p>Before flight, show passengers how to use any such system, how to call for help, how to fasten and release their restraints and how to get out. <span class="src">ACS PA.IX.D</span></p>`,
      viz: [{ type: "landing-choice" }, { type: "worked", opts: { example: "gl9/kinds" } }],
      kdr: { k: "A precautionary landing is a planned stop when further flight is possible but unwise.", d: "You land on a runway. Does it matter whether the engine still held altitude or had quit completely?", r: "Passing a good field to get closer to home can leave only rough terrain within reach.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.D.K4", "PA.IX.D.K5", "PA.IX.D.R2", "PA.IX.D.R3"] } },
    { id: "safety", label: "Crash survival · AFH 18", title: "Surviving a crash landing",
      body: `<p><strong>Speed matters at touchdown.</strong> Horizontal [[kinetic energy|Kinetic energy]] grows with the square of groundspeed. Double the groundspeed and you have four times the energy to absorb. That’s why a headwind helps so much.</p>
<p>In the FAA’s example, the airplane stops at a constant 9 g, nine times the acceleration of gravity. From 50 mph that takes about 9.4 ft. From 100 mph it takes about 38 ft. Even a short stopping distance can be survivable if the deceleration is even. <span class="src">AFH 18</span></p>
<p><strong>Control attitude and sink rate.</strong> Hold the approach speed until the roundout, then touch down at the lowest controllable speed, wings level, with a low sink rate. Pulling up early to slow down can stall you above the surface. <span class="src">AFH 18</span></p>`,
      viz: { type: "crashenergy" },
      body2: `<p><strong>Protect the people.</strong> Tighten belts and shoulder harnesses. The goal is an intact cabin. Wings and landing gear are expendable and can absorb energy in brush or crops. Choose a clear path to touchdown even if the ground beyond is rough, because hitting an obstacle at flying speed is far worse than reaching it at the end of the slide. <span class="src">AFH 18</span></p>`,
      kdr: { k: "For the same airplane and load, horizontal impact energy grows with the square of groundspeed.", d: "Predict the energy ratio at 75 mph versus 50 mph. Check with the slider.", r: "Pulling up early to slow down can leave you stalled above the surface.", codes: ["PA.IX.B.K3", "PA.IX.B.K4", "PA.IX.D.R1"] } },
    { id: "terrain", label: "Terrain selection · AFH 18", title: "Emergency landing terrain",
      body: `<p><strong>Know your reach.</strong> A 172S glides about <strong>1.5 NM per 1,000 ft</strong> in still air (<a href="/lesson/fl6/emer">best glide</a>). From 3,000 ft that’s 4.5 NM. A 20 kt headwind cuts groundspeed from 70 to 50 kt and range to 4.5 × 50 ÷ 70, about 3.2 NM. You’d cross a field 3 NM ahead with only 200 ft left, too little to set up an approach. <span class="src">172SIM §3 Fig 3-1 · AFH 18</span></p>
<p><strong>Read the wind</strong> from smoke, dust, wind turbines or the pattern on a lake. Favor landing into it. <span class="src">AFH 9</span></p>
<p><strong>Choose an area, then a spot.</strong> From high up, pick a general area and narrow it down as details appear. Weigh wind, field size and slope, and obstacles on final. Skip a clearing you can reach only by diving over trees. Change your mind once at most. <span class="src">AFH 18</span></p>
<p><strong>Arrive with height to spare.</strong> You’ll practice shaping the glide to the field in <a href="/lesson/em1/pattern">planning the emergency approach</a>. <span class="src">AFH 9, 18</span></p>`,
      body2: `<p><strong>Roads</strong> often have wires alongside or across them. Look for poles, which show where wires run, and for traffic. <span class="src">AFH 18</span></p>
<p><strong>Trees.</strong> Pick low, closely spaced trees with dense crowns. Use full flaps, head into the wind and touch at minimum speed in a nose-high attitude so both wings and the belly meet the crowns together. Keep the fuselage away from heavy trunks. <span class="src">AFH 18</span></p>
<h3>Ditching a 172S</h3>
<ol>
<li>Call Mayday and squawk 7700. Secure or jettison heavy baggage, and secure seats and belts.</li>
<li>In high wind and heavy seas, land into the wind. In light wind and heavy swells, land parallel to the swells.</li>
<li>With power, use 20° to full flaps and descend at 300 ft/min and 55 KIAS. Without power, use 70 KIAS flaps up or 65 KIAS with 10° flaps.</li>
<li>Unlatch the doors and cushion faces with a folded coat. With power, hold that 300 ft/min descent and touch down level without flaring, because height over smooth water is hard to judge.</li>
<li>Activate the ELT, then get out through the doors. If they’re stuck, open a window to flood the cabin and equalize pressure. Inflate each life vest and the raft once clear of the airplane.</li>
</ol>
<p>The handbook wrote this checklist for a ditching with power. Without power, the AIM advises carrying extra speed and breaking the glide early and gradually, so you have time to feel for the surface. The 70 and 65 KIAS speeds above already give you that margin. <span class="src">C172S POH 3 · AIM 6-3-3</span></p>
<p>For a forced landing in snow, use the same configuration as for ditching and expect the same trouble judging height. <a href="/procedures/ditching">Practice the ditching checklist →</a> <span class="src">C172S POH 3 · AFH 18</span></p>
<h3>Survival gear</h3>
<p>Carry water, clothing and shelter for everyone aboard for 48–72 hours, plus first aid and a way to signal. Pack for the terrain below: dry insulating layers and rain and wind protection over mountains, extra water and shade over desert, flotation over water. Stow it where you can reach it and count it in the weight and balance. After landing, stay with the airplane unless you’re sure rescuers won’t find it. <span class="src">ACS PA.IX.D.R1 · AIM 6-3-2 · FAA CAMI desert survival · FAA surviving the season</span></p>`,
      viz: [{ type: "experiment", opts: { id: "glide" } }, { type: "worked", opts: { example: "gl9/terrain" } }],
      kdr: { k: "A reachable field still needs a clear approach and room to round out and stop.", d: "Sketch a clearing beyond tall trees. Mark the space needed for roundout, touchdown and stopping.", r: "An empty road can hide wires. Look for poles on both sides.", codes: ["PA.IX.B.K3", "PA.IX.D.K3c", "PA.IX.B.R2", "PA.IX.B.R3", "PA.IX.D.K3a", "PA.IX.D.K3b", "PA.IX.D.R1", "PA.IX.B.R1"] } },
    { id: "eft", label: "Engine failure after takeoff · AFH 18", title: "Engine failure after takeoff",
      body: `<p><strong>Lower the nose immediately.</strong> At climb attitude without thrust, airspeed disappears in seconds. Pitch for the glide, 70 KIAS flaps up or 65 KIAS flaps down in the 172S, and land ahead, turning only enough to avoid obstacles. <span class="src">AFH 18 · C172S POH 3</span></p>
<p><strong>On the takeoff roll,</strong> close the throttle, brake and stop straight ahead. You’ll rehearse both checklists in <a href="/lesson/em1/to">the engine failure drills</a>. <span class="src">C172S POH 3</span></p>
<p><strong>Height goes fast.</strong> From 400 ft, descending at 900 ft/min, you lose 15 ft every second. Six seconds of hesitation costs 90 ft. Fly the approach first. Secure fuel and ignition or make a call only if time allows. <span class="src">AFH 18 · C172S POH 3</span></p>`,
      body2: `<p><strong>The turn back</strong> has two separate problems. In still air, a half circle leaves you flying parallel to the runway, well off to one side. Turning and lining up both cost height. In the traditional FAA example, the engine quits at 300 ft [[AGL]]. At a steady 1,000 ft/min down, that height would last just 18 seconds. If four seconds pass before a turn begins, only 14 remain. At 3° per second the heading changes just 42°. The half circle shows what would happen with much more height. The FAA uses this shallow turn to show why it fails: a slow turn takes too long and covers too much ground. Any workable turnback would need a steeper bank. <span class="src">AFH 18</span></p>
<p>Pulling harder to tighten the turn increases load factor and stall speed. An [[accelerated stall|Accelerated stall]] this low can leave no room to recover. If you departed into wind, returning in the opposite direction also means landing with a tailwind. <span class="src">AFH 18</span></p>
<p>The FAA considers a low-altitude [[turnback|Turnback]] an unacceptable risk for student pilots, low-time pilots and pilots who haven’t trained for it. An experienced pilot who wants to know whether a particular airplane can make it learns that with an instructor at a safe altitude. Brief landing areas ahead with your instructor before takeoff. <span class="src">AFH 18</span></p>
<p>If the engine keeps running weakly, see <a href="/lesson/gl9/partial">partial power loss</a>.</p>`,
      viz: [{ type: "experiment", opts: { id: "escape" } }, { type: "turn-cost" }],
      kdr: { k: "After power loss in a climb, lowering the nose promptly protects airspeed.", d: "Sketch a half circle starting along the runway centerline. In still air, where would you finish?", r: "A low turnback is unsafe for students. A harder pull raises stall speed.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.B.K2c"] } },
    { id: "descent", label: "Emergency descent · AFH 18", title: "Emergency descent",
      body: `<p>An emergency descent gets you down as fast as the airplane safely allows, for an uncontrollable fire, heavy smoke or a sudden loss of cabin pressure. <span class="src">AFH 18 · ACS PA.IX.A.K1</span></p>
<h3>How to fly it</h3>
<ol>
<li>Clear the area below and announce the descent on the radio if you can.</li>
<li>Roll into a 30–45° bank. The turn keeps positive load on the airplane and lets you look for traffic and a landing area.</li>
<li>Bring the throttle to idle. With a constant-speed propeller, set high RPM so the propeller acts as a brake.</li>
<li>Extend flaps and landing gear to add drag only if the manufacturer recommends it, and only below their extension speeds.</li>
<li>Lower the nose and hold the speed chosen for that procedure, never above the limits below.</li>
<li>Start the recovery early enough to level off smoothly at your target altitude.</li>
</ol>
<p><strong>Stay within limits.</strong> In the 172S those are 163 KIAS never-exceed speed ([[VNE]]), 110 KIAS with 10° flaps and 85 KIAS beyond 10° ([[VFE]]). Above 129 KIAS, fly only in smooth air. In turbulence, stay at or below maneuvering speed. On a retractable, respect the gear-extended limit ([[VLE]]). <span class="src">AFH 18 · C172S POH 2</span></p>
<p><strong>In the 172S,</strong> the handbook has no separate emergency descent checklist. For an engine fire it calls for 100 KIAS, increasing within limits if the fire persists. The FAA’s Airplane Flying Handbook warns that fire can weaken the structure, and a slower descent puts less stress on it. Agree on the configuration and speed for practice with your instructor. <span class="src">C172S POH 3 · AFH 18</span></p>
<p><strong>Leave room below.</strong> At 2,000 ft/min, 1,000 ft lasts 30 seconds, and rising terrain eats that margin. In training, end the descent once it’s stabilized, because a long idle descent overcools the cylinders. On the test, hold the speed within +0/−10 kt and level off within ±100 ft. <span class="src">AFH 18 · ACS PA.IX.A.S5</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/descent" } },
      kdr: { k: "For an emergency descent, bank 30–45°, bring power to idle and descend at the speed chosen for that procedure, within the airplane’s limits.", d: "At 2,000 ft/min down, how much of the 1,000 ft above the ridge disappears in 15 seconds?", r: "Even below the airplane’s never-exceed speed, you could exceed the limit for extended flaps.", codes: ["PA.IX.A.K1", "PA.IX.A.K2", "PA.IX.A.K3", "PA.IX.A.K4", "PA.IX.A.R1", "PA.IX.A.R2", "PA.IX.A.R3", "PA.IX.A.R4"] } },
    { id: "fire", label: "Fires · AFH 18 · C172S POH 3", title: "Engine, electrical and cabin fires",
      body: `<p>Any in-flight fire calls for immediate action and a landing as soon as possible. Where the smoke comes from tells you what to cut off.</p>
<p><strong>Engine fire in flight.</strong> Smoke or flames from the cowling mean an engine fire. Thick black smoke suggests oil, bright orange flames fuel. Starve it: mixture to idle cutoff, fuel shutoff off, auxiliary pump off, master off. Close cabin heat and air. In the 172S, descend at 100 KIAS and go faster, within limits, if the fire keeps burning. Then make a forced landing. Never restart, because a hidden fire can flare up again. <a href="/lesson/em2/eng">Rehearse the steps →</a> <span class="src">172SIM §3 · AFH 18</span></p>
<p><strong>Electrical fire.</strong> The acrid smell of burning insulation is the usual first sign. Remove all electrical power: master off, and on a G1000 172S the standby battery off first. Close the vents to limit drafts, use the extinguisher, then turn off the other electrical switches except ignition. Ventilate only when you’re sure the fire is out. Restore power only if you need it to reach a landing area, bring circuits back in stages and leave any tripped breaker out. <a href="/lesson/em2/elec">Rehearse the steps →</a> <span class="src">172SIM §3 · 172SPHBUS §3 · AFH 18</span></p>
<p><strong>Cabin fire.</strong> In the 172S, turn the master off (standby battery first on a G1000), close vents, cabin air and heat, and use the extinguisher. Once the fire is out, ventilate and land as soon as possible. If opening the vents makes the smoke worse, close them immediately. <span class="src">172SIM §3 · 172SPHBUS §3 · AFH 18</span></p>
<p><strong>Wing fire.</strong> Turn off the landing, taxi, navigation and strobe lights and pitot heat. Sideslip to keep flames away from the fuel tank and cabin, and land as soon as possible. <span class="src">C172S POH 3</span></p>`,
      viz: { type: "emergflow", opts: { set: "fire" } },
      body2: `<h3>Using the fire extinguisher</h3>
<p>The G1000 172S carries a Halon extinguisher on the floor between the front seats, rated for flammable liquid and electrical fires (5B:C). Before flight, confirm the gauge is in the green and the pin is in place.</p>
<ol>
<li>Release the clamp and lift it out.</li>
<li>Hold it upright and pull the pin. Tipped on its side, the pickup tube draws gas and leaves agent behind.</li>
<li>Aim at the base of the fire and sweep side to side.</li>
<li>Ventilate once the fire is out to clear the fumes.</li>
</ol>
<p>It empties in about eight seconds of continuous use, so make it count and watch for a reflash. <span class="src">172SPHBUS-04 p. 7-79 · FAA AC 120-80B §12 and Appendix E</span></p>`,
      kdr: { k: "In flight, match the fire checklist to the source and plan to land as soon as possible.", d: "Compare burning panel insulation with flames at the cowling. What could keep each fire burning?", r: "Opening vents too soon can feed an electrical or cabin fire in these 172S examples.", codes: ["PA.IX.C.K3", "PA.IX.D.K2"] } },
    { id: "ctrl", label: "Control failures · AFH 18", title: "Flap and elevator failures",
      body: `<p><strong>Both flaps stay up.</strong> Expect a higher nose, a flatter approach and more float. A no-flap landing can need as much as 50% more runway. Fly a wider pattern, hold 65–75 KIAS in the 172S and don’t over-flare, which can strike the tail. <span class="src">AFH 18 · C172S POH 4</span></p>
<p><strong>[[Asymmetric flap extension]].</strong> If only the right flap extends, extra lift on the right rolls you left and extra drag yaws the nose right. Counter with right aileron and left rudder. You may need nearly full aileron. Avoid a crosswind from the extended-flap side, approach faster than normal and fly the airplane on with little flare, safely above the flaps-up stall speed. The FAA calls this a “split flap,” unrelated to the [[split flap|Split flap]] design. <span class="src">AFH 18</span></p>`,
      viz: [{ type: "emergflow", opts: { set: "ctrl" } }, { type: "worked", opts: { example: "gl9/ctrl" } }],
      body2: `<h3>Loss of elevator control</h3>
<p><strong>One broken cable.</strong> If the up cable breaks, pulling does nothing. Apply plenty of nose-up trim and hold forward pressure: push more to lower the nose, relax to raise it. For a broken down cable, use nose-down trim and vary back pressure. <span class="src">AFH 18</span></p>
<p><strong>Free or jammed.</strong> If the linkage disconnects and the elevator floats free, the [[trim tab|Trim tab]] can still move it. With a <strong>jammed elevator</strong> the tab can’t help, and only power and flap changes give limited pitch control. <span class="src">AFH 18</span></p>
<p><strong>172S procedure.</strong> Trim for level flight at about 65 KIAS with 20° flaps. Leave the trim alone and control the glide angle with power only. In the flare, reducing power drops the nose, so roll in nose-up trim while adjusting power to reach a level attitude. Close the throttle at touchdown. <span class="src">172SIM §3</span></p>
<p><strong>Trim failure.</strong> If the elevator works but trim doesn’t, hold the pressure yourself. For an electric trim or autopilot failure in a GFC 700 172S, grip the yoke, press and hold the disconnect button, trim by hand, pull the autopilot circuit breaker, then release the button (<a href="/lesson/gl2/ap">autopilot</a>). <span class="src">172SPHBUS-04 §3, p. 3-22 · AFH 18</span></p>`,
      kdr: { k: "One flap extends. Extra lift can raise that wing while drag pulls the nose toward it.", d: "Sketch the airplane with only the left flap down. Mark the lower wing and direction of yaw.", r: "A crosswind from the extended flap’s side can demand more aileron than you have left.", codes: ["PA.IX.C.K2e", "PA.IX.C.K2f"] } },
    { id: "gear", label: "Landing gear · AFH 18 · C172S POH 3", title: "Landing gear problems",
      body: `<p>The 172S has fixed gear. Even so, one damaged tire can change how the airplane tracks on the runway. More drag on one side can pull you toward that side as the wheel takes weight.</p>
<p><strong>Flat main tire.</strong> Fly a normal approach with 30° of flaps. Touch down on the good main tire first. Keep the flat tire off with aileron as long as possible. Use the brake on the good wheel as needed for directional control. <span class="src">172SIM §3</span></p>
<p><strong>Flat nose tire.</strong> Fly a normal approach with flaps as needed. Land on the mains. Use elevator to hold the nosewheel off as long as possible. Once it touches, the procedure calls for full up elevator as you slow to a stop. <span class="src">172SIM §3</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/gear" } },
      body2: `<p><strong>A leg won’t extend.</strong> On a retractable, try the normal and alternate extension procedures. Then pick an airport with crash and rescue services and ask for them to stand by. A smooth, hard runway usually does less damage than rough grass, though sparks can ignite fuel. Burning off fuel lowers landing speed and fire risk. <span class="src">AFH 18</span></p>
<p><strong>One main gear up.</strong> The airplane will veer hard toward that side when the wing touches. Land wings level and hold the unsupported wing up with aileron as long as possible, then use full opposite rudder and braking. On a narrow runway or one lined with obstacles, retracting all the gear may be safer. <span class="src">AFH 18</span></p>`,
      kdr: { k: "The 172S flat tire checklists keep weight off the damaged tire as long as possible.", d: "The right main is flat. Which tire touches first, and which control keeps the right one up?", r: "As the flat main takes weight, extra drag can pull the airplane toward that side.", codes: ["PA.IX.C.K2e"] } },
    { id: "systems", label: "System malfunctions · AFH 18", title: "Electrical, pitot-static and engine malfunctions",
      body: `<p><strong>Alternator failure.</strong> Low voltage and a discharging ammeter mean the battery is carrying the load. Try the one reset the 172S checklist allows. If charging doesn’t return, switch the alternator off, shed nonessential loads, tell ATC and land as soon as practical. Save power for the flaps. In the round-gauge 172S, switching the alternator off can shift the compass by up to 25°. <a href="/lesson/em2/chg">Work the G1000 checklist →</a> <span class="src">AFH 18 · 172SIM §3</span></p>
<p><strong>Static blockage.</strong> Below the altitude where the static port blocked, the altimeter reads high and the airspeed reads fast. The vertical speed indicator settles at zero, or lags if the blockage is partial (<a href="/lesson/gl2/pitot">pitot-static system</a>). Backup instruments often share the same ports. <span class="src">PHAK 8 · AFH 18</span></p>
<p>In the 172S, pull the alternate static source on. On the G1000, also close the vents and pull cabin heat and air on. Readings can shift by up to 4 kt and 30 ft in the round-gauge airplane or 11 kt and 50 ft in the G1000, so use the correction table in Section 5. <span class="src">172SIM §§3, 5 · 172SPHBUS §§3, 5</span></p>
<p><strong>Airspeed alone drops to zero.</strong> The pitot inlet is blocked and its drain is open. Turn on pitot heat and fly by attitude and power. <span class="src">PHAK 8</span></p>
<p><strong>Low oil pressure.</strong> With normal oil temperature, the sender or relief valve may be at fault. Land at the nearest airport. With zero pressure and rising temperature, expect engine failure: reduce power immediately, pick a forced-landing field and use only the power needed to reach it. <span class="src">C172S POH Sec 3 · AFH 18</span></p>
<p>Rough running and misfiring are covered in <a href="/lesson/gl9/partial">partial power loss</a>.</p>`,
      viz: [{ type: "emergflow", opts: { set: "sys" } }, { type: "worked", opts: { example: "gl9/systems" } }],
      body2: `<h3>Display and other failures</h3>
<p><strong>Blank screen or bad data?</strong> Fly by the outside horizon first. If one G1000 screen fails, display backup (reversionary) mode shows the essential instruments on the other. Red X’s over the attitude display on both screens mean the shared source has failed, so use the standby attitude indicator. The 172S checklist has you confirm the related circuit breakers are in, resetting an open one only once. <span class="src">172SPHBUS-04 p. 3-21 · Instrument Flying Handbook 11</span></p>
<p>Keep flying while you troubleshoot. If an oxygen system fails at altitude, descend promptly to an altitude where you don’t need it. <span class="src">PHAK 7, 17 · ACS PA.IX.C</span></p>`,
      kdr: { k: "A backup instrument can repeat the same error if it shares a blocked pressure source.", d: "With a blocked static port and clear pitot tube, predict both altitude and airspeed errors in descent.", r: "Pulling up to correct a falsely high airspeed reading can bring the wing closer to a stall.", codes: ["PA.IX.C.K2a", "PA.IX.C.K2c", "PA.IX.C.K2d", "PA.I.G.K2", "PA.IX.C.K4", "PA.IX.C.R3"] } },
    { id: "door", label: "Open door · AFH 18", title: "Door opening in flight",
      body: `<p><strong>Fly the airplane.</strong> A door that pops open after liftoff is loud and startling, but in a typical light trainer it barely affects handling. It usually settles partly open, with some buffet and a slight roll or yaw. <span class="src">AFH 18</span></p>
<p>Stay buckled, climb to pattern altitude, fly a normal pattern and close the door on the ground. Tell passengers to leave it alone. Most open-door accidents come from the distraction. <span class="src">AFH 18</span></p>
<p><strong>In the 172S,</strong> an open cabin door doesn’t require a landing. Once you’re at a safe altitude, trim for about 75 KIAS, push the door outward slightly, then pull it shut hard and lock it. <span class="src">172SIM §7</span></p>
<p><strong>If the controls feel wrong</strong> or you suspect damage, treat it as a control emergency. Hold a safe attitude and airspeed, head for a landing and call for help. <span class="src">AFH 18</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/door" } },
      kdr: { k: "If a door opens after liftoff, the first checks are flight path, airspeed and control response.", d: "The climb is normal. What would you tell a passenger reaching for the latch?", r: "Looking down at the latch can hide a growing bank close to the ground.", codes: ["PA.IX.C.K5"] } },
    { id: "imc", label: "Inadvertent IMC · AFH 18 · AIM 6-2", title: "Inadvertent flight into instrument conditions",
      body: `<p>For a VFR pilot, losing the outside references needed to control the airplane is an <strong>emergency</strong>. That includes cloud and also a dark night over water where the horizon disappears.</p>
<p><strong>Fly first.</strong> Trust your instruments. Use a reliable attitude indicator to level the wings. Cross-check pitch, altitude and airspeed, trim and make small corrections. Don’t chase sensations or dive to look for the ground.</p>
<p><strong>Use the autopilot.</strong> Once the airplane is under control, engage the autopilot or wing leveler if you have a working one. It holds the wings level while you talk to ATC and think. Confirm that it’s doing what you selected, and keep monitoring. <span class="src">AFH 18</span></p>
<p><strong>Turn back.</strong> Once in control, the usual way out of cloud is a prompt, level 180° turn toward the clear air you left. Stay straight and level for ATC’s guidance if you know the way back is blocked or can’t hold control in a turn. <span class="src">C172S POH 3 · AFH 18</span></p>
<p><strong>Get help early.</strong> Tell ATC you’re a VFR pilot in difficulty. Declare the emergency. Give your altitude, position if known, instrument experience and equipment. Ask for help reaching visual conditions. For example, “Mayday, Mayday, Mayday, Approach, Skyhawk One Seven Two Sierra Papa, lost the horizon over dark water, no instrument rating, three thousand feet, need help reaching visual conditions.” Speak up if you can’t follow an instruction safely. <span class="src">AFH 18 · AIM 6-2-1, 6-3</span></p>
<h3>How small is a small correction?</h3><p>Trim for hands-off level flight and use fingertip pressure. Change pitch by no more than one bar width on the attitude indicator. Turn with the shallowest practical bank, 10° at most. To descend, with safe terrain clearance, reduce power in small steps and stay at or below 500 fpm. Don’t combine turns with climbs or descents. <span class="src">AFH 18</span></p>
<p><strong>Why the 172S handbook differs.</strong> The 172S procedures for flight in clouds cover a narrower case. You’re hand flying after losing your primary attitude information. In the round-gauge airplane both vacuum pumps have failed, leaving the turn coordinator. In the G1000 Nav III the attitude and heading reference system ([[AHRS]]) has failed, leaving the standby attitude indicator. Each calls for an immediate 180° left turn held for 60 seconds: standard rate in the round-gauge airplane, 15° of bank in the Nav III. If that doesn’t work, each describes a trimmed descent at 500–800 fpm. The FAA’s gentler limits are general guidance. When you’re in the failure case your handbook covers, its procedure takes precedence. <span class="src">172SIM pp. 3-16, 3-17 · 172SPHAUS-04 pp. 3-26, 3-27, 3-28 · 172SPHBUS-04 pp. 3-29, 3-30</span></p><p>The best defense is turning back or diverting while you can still see a way out.</p><a href="/lesson/fl11/t180">Explore a turn by instruments →</a>`,
      viz: { type: "emergflow", opts: { set: "imc" } },
      kdr: { k: "Losing all outside references is a VFR emergency, even in clear air over dark water.", d: "You feel level but see a bank on the attitude indicator. What would you cross-check?", r: "Descending to find landmarks can put you on a collision course with unseen terrain.", codes: ["PA.VIII.E.K3", "PA.VIII.A.R1", "PA.VIII.A.R2"] } },
    { id: "help", label: "Getting help · AIM 6-1 to 6-3 · 14 CFR 91.3", title: "Emergency calls, 7700 and ELTs",
      body: `<p>If you’re unsure of your position, fuel endurance or weather, ask for help early. Use your current ATC frequency when possible. Try <strong>121.5 MHz</strong> if needed. Fly the airplane throughout the call.</p>
<p><strong>Distress.</strong> Use [[MAYDAY]] for serious or imminent danger requiring immediate assistance. Distress takes priority over all other traffic. Other stations should keep the frequency clear for help.</p>
<p><strong>Urgency.</strong> Use [[PAN-PAN]] when safety is in question but you don’t yet need immediate assistance. Urgency has priority over routine calls. Repeat either signal three times if possible. <span class="src">AIM 6-1, 6-3</span></p>
<p><strong>Keep it useful.</strong> Address the station, identify your aircraft and type and state the problem. Add weather, intentions, help needed, position, heading, altitude, fuel in minutes and people aboard as able. If lost, give your last known position, time and heading since then. A short, clear first call beats waiting for every detail. <span class="src">AIM 6-3-2</span></p>
<p><strong>Set the [[transponder|Transponder]].</strong> In contact with ATC, keep the current code and altitude reporting unless directed otherwise. If you can’t immediately establish contact, squawk <strong>7700</strong> with [[Mode C]] if equipped. The ALT indication in the example means altitude reporting is on. <span class="src">AIM 6-2-2, 6-3-2</span></p>
<p>In an in-flight emergency requiring immediate action, the pilot in command can deviate from Part 91 rules to the extent necessary. Submit a written report of that deviation if requested by the FAA Administrator. <span class="src">14 CFR 91.3</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/help" } },
      body2: `<h3>How rescuers can find you</h3><p><strong>Emergency locator transmitter ([[ELT]]).</strong> Switch it on before a forced landing if it has a cockpit switch. The 172S handbook calls for this especially in remote and mountainous areas. That starts the distress signal while you’re still in the air, so you aren’t relying on the impact to set it off. After landing, make sure it’s on if you can do so safely. Register a 406 MHz beacon with NOAA. Satellites detect 406 MHz distress signals. They no longer monitor 121.5 or 243 MHz. Rescuers can use 121.5 MHz for homing. A 406 MHz personal locator beacon is a good backup. If you activate yours by accident, notify the nearest air traffic facility promptly so rescuers know it’s a false alarm. <span class="src">AIM 6-2-4, 6-3-2 · C172S POH 3</span></p>
<p><strong>Testing on the ground.</strong> Follow the manufacturer’s instructions. Use a shielded setting whenever possible. For a digital 406 MHz unit, use only its specified test procedure. For an analog 121.5/243 MHz unit, use the first five minutes after the hour and no more than three audible sweeps. If you must test outside that time window, coordinate with the nearest FAA tower. Substitute a dummy load if the antenna is removable. Never test in flight. <span class="src">AIM 6-2</span></p>
<p>Replace or recharge the battery after <strong>more than one cumulative hour</strong> of use or when half its useful life has passed, and have the ELT inspected every 12 calendar months (<a href="/lesson/rg2/insp">required inspections</a>). <span class="src">14 CFR 91.207(c)–(d)</span></p>`,
      kdr: { k: "In distress, a short Mayday call on your current ATC frequency can get help started.", d: "Practice your first call to Approach after an engine failure six miles west of Butler County.", r: "Waiting for an exact position delays help. If lost, give your last known position, time and heading since then.", codes: ["PA.IX.B.K5", "PA.IX.B.K6", "PA.IX.D.K1"] } },
    { id: "scn", label: "Flight decisions", title: "Emergency decisions",
      body: `<p>Choose the first thing that needs your attention, then make a landing plan as the situation develops.</p>`,
      viz: { type: "scenario", opts: { set: "gl9" } },
      kdr: { k: "With smoke behind the panel, the electrical fire procedure takes priority over a charging check.", d: "Your alternator has failed. You’re diverting to Lake Airport and the radio is fading. What would you tell Approach?", r: "A working radio tells you little about how much battery time remains.", codes: ["PA.IX.B.R1", "PA.IX.B.R6", "PA.IX.C.R1", "PA.III.A.R2", "PA.I.G.R2"] } },
  ],
};

export const reasoning = {
  "partial": {
  "question": "Your engine is fading and you’re slowly sinking. The airstrip 7 NM away looks just reachable on the power you have. What are you betting on if you pass up the field?",
  "why": "That the engine keeps running the whole way. The airstrip is beyond your 4.5 NM glide, so if the engine quits en route you’ll come down in the trees. The field is in reach either way.",
  "change": "Suppose instead the engine runs a little rough but holds altitude easily. Where do you go?",
  "answer": "To the nearest suitable airport, here the airstrip. Run the rough engine checks and tell ATC. If the route crosses ground with nowhere to land, consider the field instead.",
  "find": "partial power loss, partial engine failure, rough engine, engine running rough, misfire, fouled spark plugs, fuel vapor, loss of power",
  "source": "AFH 18 · 172SPHAUS-04 §3"
},





  "door": {
    question: "How can a door that opens only a few inches lead to a loss of control?",
    why: "By distracting the pilot. The noise pulls your eyes to the latch, and an unnoticed bank or pitch change close to the ground can become a loss of control.",
    change: "The airplane is climbing and responding normally. A passenger wants to unbuckle to reach the door. What would you say?",
    answer: "“Stay buckled and leave the door alone.” Keep climbing normally and deal with the door once you’re at a safe altitude or back on the ground.",
    find: "cabin door opens, unlatched door, distraction after takeoff, passenger restraint, 172S cabin latch",
    source: "AFH Ch 18 · 172SIM §7",
  },
  "imc": {
    question: "You’re in cloud and feel level, but the attitude indicator shows a right bank. What do you believe, and what do you do?",
    why: "Believe the attitude indicator and roll the wings level. Your inner ear can’t sense a gradual bank, so a turn can feel like straight flight. Left alone, it tightens into a descending spiral.",
    change: "The town lights fade and your body says you’re level. A reliable attitude indicator shows a bank. Once the wings are level, what do you do next?",
    answer: "Trim and engage the autopilot if you have one. If you flew into cloud and the way back isn’t blocked, start a shallow 180° turn toward the lights you left. Declare an emergency with ATC. Say you’re a VFR pilot without visual references and ask for help getting back to visual conditions.",
    find: "VFR into IMC, autopilot in clouds, 180 degree turn in clouds, no visible horizon, dark water, wings level, spatial disorientation",
    source: "AFH Ch 18 · AIM 6-2",
  },
  "help": {
    question: "The engine quits while you’re talking to Approach. You’re flying the glide and you’ve picked a field. Why might you leave both the radio frequency and the transponder code alone?",
    why: "The controller already has you identified. Changing frequency or code wastes time and can break that link. Declare the emergency on the frequency you’re using.",
    change: "Now you’re in distress, starting on 1200 and unable to establish immediate contact. What changes?",
    answer: "Squawk 7700 with altitude reporting if equipped. Keep trying to get help, using 121.5 MHz if necessary. Stay in control and give the essential details first.",
    find: "7700 or assigned code, Mayday Pan Pan, distress, urgency, 121.5, emergency frequency, transponder",
    source: "AIM 6-3-2",
  },
  "descent": {
    lessonStart: true,
    initial: 1,
    question: "You’re at 6,500 ft MSL descending at 2,000 ft/min. How long until you reach a ridge at 5,500 ft MSL?",
    why: "30 seconds. You have only 1,000 ft above the ridge, compared with 4,000 ft over a 2,500 ft valley. The altimeter doesn’t show terrain, so pick your recovery altitude from the highest ground ahead.",
    change: "You’re practicing an emergency descent in a 172S with 30° of flaps. Which speed limit applies?",
    answer: "85 KIAS, the limit for flaps beyond 10°. The 163 KIAS never-exceed speed doesn’t protect extended flaps.",
    find: "emergency descent recovery altitude, terrain clearance, MSL vs AGL, pressure loss",
    source: "AFH Ch 18",
  },
  "fire": {
    lessonStart: true,
    initial: {"case":"Panel"},
    question: "You smell burning insulation behind the panel of a G1000 Skyhawk. If you switch off the master, what could still be supplying power?",
    why: "The standby battery. It can keep the essential bus powered with the master off, so the G1000 checklist turns the standby battery off first and then the master.",
    change: "You smell burning insulation behind the panel of a Nav III 172S with GFC 700. Which electrical sources does its fire checklist isolate first?",
    answer: "The standby battery, then the master. Use that aircraft’s complete electrical fire procedure. Avoid drafts and ventilate only after the fire is out.",
    find: "electrical smoke, standby battery fire, cabin vents, burning insulation, engine fire",
    source: "172SPHBUS-04 §3 p. 3-11 · AFH Ch 18",
  },
  "ctrl": {
    lessonStart: true,
    initial: {"case":"Uneven flaps"},
    question: "Only the right flap extends. Why might the nose swing right as the left wing drops?",
    why: "The extended right flap adds both lift and drag. The extra lift raises the right wing, dropping the left. The extra drag pulls the right wing back, yawing the nose right.",
    change: "Only the left flap extends. Which wing can drop, and which way can the nose swing?",
    answer: "The right wing drops and the nose yaws left. Counter with left aileron and right rudder, and keep extra speed.",
    find: "asymmetric flaps, split flaps, roll after flap selection, yaw, flap failure",
    source: "AFH Ch 18",
  },
  "ctrl/2": {
    question: "Why can trim help with one loss of elevator control and fail to help with another?",
    why: "Trim works only if the elevator can still pivot. The tab pushes on the elevator’s trailing edge. That moves a free elevator but does nothing for a jammed one.",
    change: "The trim wheel turns but the elevator hinge itself is jammed. What can you still use to change pitch?",
    answer: "Power and flap changes. They give limited pitch control when the tab can’t move the jammed surface.",
    find: "elevator cable, jammed controls, loss of pitch control, broken linkage, flying with trim",
    source: "AFH Ch 18 · C172S POH §3",
  },
  "gear": {
    question: "The left main tire on your 172S is flat. Which wheel should touch first, and why?",
    why: "The right main. A flat tire drags and pulls the airplane toward its side. Holding it off with aileron delays that pull until you’re slower.",
    change: "The right main tire is flat on the example 172S. Which tire goes down first and which control can keep the flat tire off?",
    answer: "Touch down on the left main first and use aileron to keep the right tire off. For a flat nose tire, elevator keeps weight off instead.",
    find: "landing with a flat tire, landing gear, tire failure, good wheel first, failed extension",
    source: "C172S POH §3 · AFH Ch 18",
  },
  "systems": {
    lessonStart: true,
    initial: {"case":"Static source"},
    question: "You’re descending with a partly blocked static line. How will the altimeter and airspeed indicator read?",
    why: "Both read high. Outside pressure rises as you descend, but pressure in the restricted line lags behind. The altimeter takes that low pressure for extra height, and the airspeed indicator sees too large a difference from pitot pressure.",
    change: "A partly blocked static line responds slowly in a climb. With a clear pitot inlet, how will altitude and airspeed read?",
    answer: "Both read low. Pressure in the line lags high as outside pressure falls. Pull the alternate static source on.",
    find: "high and fast, static source blockage, pressure instruments disagree, alternate static source",
    source: "PHAK Ch 8 · AFH Ch 18",
  },
  "systems/2": {
    lessonStart: true,
    initial: 1,
    question: "Both screens are lit, but neither shows the horizon. What could they both have lost?",
    why: "Their shared attitude source. Both screens still work, so moving the image won’t help. Fly by the outside horizon and the standby attitude indicator.",
    change: "A standby airspeed indicator has its own dial but shares a blocked pitot inlet with the primary system. Is it independent for this fault?",
    answer: "No. A second instrument may share the same pressure source. Check the actual system diagram and compare independent attitude and power information.",
    find: "reversionary mode, shared pitot, display failure, redundant instruments, air data computer, both attitude displays red X, shared AHRS, wrong airspeed",
    source: "Instrument Flying Handbook Ch 11 · PHAK Ch 8",
  },
  "kinds": {
    initial: {"failure":1,"surface":"airport"},
    question: "The engine is running rough but still holds altitude, and the pilot lands in a farm field. What kind of landing is that?",
    why: "A precautionary landing. The airplane could keep flying, but the pilot judged that unwise. If the engine had quit, the same field would be the site of a forced landing. Landing early keeps power available to inspect the site and adjust the approach.",
    change: "A pilot with ample fuel and power lands early at the same airport because the ceiling ahead is falling. Which kind is that?",
    answer: "Precautionary. Landing early keeps choices open while usable weather, power and fuel remain.",
    find: "forced landing, precautionary landing, ditching, losing power, mental traps",
    source: "AFH 18",
  },
  "kinds/2": {
    initial: 1,
    question: "Why does a passenger need a briefing on an airframe parachute before takeoff?",
    why: "The passenger may be the one who has to use it. They need to know when to pull the handle, how to brace and how to get out afterward. Each installation has its own limits and procedure.",
    change: "A passenger expects the ordinary autopilot in the training Skyhawk to pick an airport and land. What would you explain?",
    answer: "Our airplane lacks Emergency Autoland. Brief the real controls, how to contact help, how to secure restraints and how to exit.",
    find: "whole airframe parachute, CAPS, emergency autoland, incapacitated pilot, passenger briefing",
    source: "ACS PA.IX.D",
  },
  "safety": {
    initial: {"impact":75},
    question: "Two identical airplanes touch down at the same indicated airspeed. One faces a headwind, the other a tailwind. Which one has more energy to lose before it stops?",
    why: "The tailwind airplane. At the same airspeed it crosses the ground faster, and the energy it must absorb grows with the square of groundspeed.",
    change: "One airplane touches down at 60 kt groundspeed. Another of equal mass touches down at 90 kt. How much more horizontal energy does it carry?",
    answer: "2.25 times as much. The speed ratio is 1.5, and 1.5 squared is 2.25.",
    find: "kinetic energy, speed squared, impact, stopping distance, deceleration",
    source: "AFH 18",
  },
  "terrain": {
    question: "From 3,000 ft you can glide 4.5 NM in calm air. How much does a 20 kt headwind take away?",
    why: "About 1.3 NM. The headwind cuts groundspeed from 70 to 50 kt while the time aloft stays the same, so range drops from 4.5 NM to about 3.2 NM. Only the field 3 NM ahead is still in reach, and you’d arrive with just 200 ft.",
    change: "Your 172S is 2,400 ft above the terrain. In still air it glides about 1.5 NM per 1,000 ft. Can you count on a field 3.5 NM ahead?",
    answer: "No. 2.4 × 1.5 gives about 3.6 NM in a straight glide to the ground. That leaves almost nothing for turns, obstacles or an approach, and any headwind would put the field out of reach. Choose a closer site.",
    find: "glide distance, 1.5 NM per 1000 ft, headwind, forced landing field, landing site, best glide range",
    source: "AFH 18 · 172SIM §3",
  },
  "terrain/2": {
    question: "Why check both sides of an apparently empty road?",
    why: "The pole on the far side can be your first warning of a span across the approach. The wire itself can blend into the ground.",
    change: "The only clearing lies behind a stand of tall trees. You could reach it only by diving over the trees. What else must you consider?",
    answer: "Vertical clearance, roundout room and stopping distance matter. Look for an alternative approach or site in reach while you have height.",
    find: "wire strike, power lines, obstacles, tree landing, ditching, glassy water, field selection",
    source: "AFH 18",
  },
  "eft": {
    question: "You’ve just lifted off. The engine stops while the nose is still up for the climb. Why might lowering the nose be the most urgent thing you do?",
    why: "Airspeed decays within seconds at climb attitude once thrust is gone. Lowering the nose keeps the wing flying so you can steer to a landing area ahead.",
    change: "The engine fails on the takeoff roll with the wheels still on the ground. What changes?",
    answer: "Close the throttle and stop under control using the airplane’s procedure. Brief the ground and airborne actions separately before departure.",
    find: "engine failure after takeoff, loss of power, climbout, EFATO, lower the nose",
    source: "AFH 18",
  },
  "eft/2": {
    initial: {"turnStage":2},
    question: "Why doesn’t reversing heading put you on the runway centerline?",
    why: "A half circle changes direction and shifts the airplane sideways by two radii in still air. You need more maneuvering and enough glide range after the turn.",
    change: "Imagine a 1,500 ft radius turn in still air with ample height. Where is the airplane after half a circle?",
    answer: "It is 3,000 ft to one side, flying parallel to the original track. The example explains geometry only. A low turnback is an unacceptable risk for students.",
    find: "impossible turn, turn back to runway, turnback, accelerated stall, takeoff briefing, turn radius",
    source: "AFH 18",
  },
};
