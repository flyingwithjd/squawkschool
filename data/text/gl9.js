// GL9 lesson text · Emergency procedures. Sources: AFH (FAA-H-8083-3C) Ch 18; C172S POH Sec 3 (facts only); AIM 6-1 to 6-3; 14 CFR 91.3, 91.207.
const CFI = `<p class="note">Practice with your instructor using the handbook for the airplane you fly. If its procedure differs from this example, follow the airplane’s handbook. <span class="src">AFH 18</span></p>`;
export default {
  sections: [
    { id: "kinds", label: "Emergency situations · AFH 18", title: "Forced, precautionary and ditching landings",
      body: `<p>The engine has started running rough. You can still hold altitude. Would you pass a good landing site to get closer to home? A precautionary landing gives you time to inspect the site and, while power lasts, adjust the approach. The same choice may disappear if you wait. <span class="src">AFH 18</span></p>
<p><strong>Could flight continue?</strong> If continuing is possible but unwise, a planned landing is a [[precautionary landing|Precautionary landing]]. When you can no longer keep flying and must land immediately, it’s a [[forced landing|Forced landing]]. Either can happen at an airport or away from one. Either on water is also a [[ditching|Ditching]]. <span class="src">AFH 18</span></p>
<p><strong>Recognize the trap.</strong> A pilot focused on a restart can forget airspeed. A pilot determined to save the airplane can pass up a reachable field for a distant runway. After a power loss in cruise, fly the airplane, establish the prescribed glide and choose a landing area promptly. Use the checklist as time permits. <span class="src">AFH 18 · C172S POH 3</span></p>`,
      body2: `<p><strong>What if the pilot can’t help?</strong> On some airplanes an [[airframe parachute|Airframe parachute]] can bring the airplane down under a canopy. An equipped airplane with [[Emergency Autoland]] may be able to select an airport, communicate and land. Both depend on the specific installation and its limits. <span class="src">ACS PA.IX.D</span></p>
<p>Our training Skyhawk has neither system. An ordinary autopilot can’t do the job of Emergency Autoland. Before flight, show passengers what is actually installed, how to call for help, how to secure their restraints and how to get out. <span class="src">ACS PA.IX.D</span></p>`,
      viz: [{type:"landing-choice"},{type:"worked",opts:{example:"gl9/kinds"}}],
      kdr: { k: "A precautionary landing is a planned stop when further flight is possible but unwise.", d: "You land on a runway. Does it matter whether the engine still held altitude or had quit completely?", r: "Passing a good field to get closer to home can leave only rough terrain within reach.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.D.K4", "PA.IX.D.K5", "PA.IX.D.R2", "PA.IX.D.R3"] } },
    { id: "safety", label: "Basic safety concepts · AFH 18", title: "Surviving a crash landing",
      body: `<p>Two identical airplanes touch down at the same airspeed. One faces a headwind and the other has a tailwind. Which has more energy to lose against the ground? <span class="src">AFH 18</span></p>
<p><strong>Speed matters at touchdown.</strong> At a given mass, horizontal [[kinetic energy|Kinetic energy]] grows with the square of groundspeed. The tailwind airplane travels faster over the ground. Double the groundspeed and you have four times the energy to dissipate.</p>
<p>In the FAA’s crash example, the airplane slows at a constant 9 g, nine times the acceleration of gravity. From 50 mph it stops in about 9.4 ft. From 100 mph it takes four times that distance, about 38 ft. Actual impact loads vary. Normal braking is much gentler. <span class="src">AFH 18</span></p>
<p>Protect airspeed and control the descent. A headwind helps when the approach, slope and surface permit. Hold the prescribed approach speed until the roundout. Aim to touch down at the lowest controllable speed for the conditions, wings level and sink rate under control. Pulling up early to slow down can leave you stalled above the surface. <span class="src">AFH 18</span></p>`,
      viz: { type: "crashenergy" },
      body2: `<p>From 5,000 ft AGL, a whole valley can look smooth. Pick an area you can reach with room to set up the approach. As you descend, look for wires, slopes and ditches to narrow down where you’ll touch down. <span class="src">AFH 18-4</span></p>
<p><strong>Protect the people.</strong> Tighten belts and shoulder harnesses. The cabin needs to stay intact. Wings and landing gear can take damage as they absorb energy. A clear path to touchdown is valuable even if the field ahead is rough. Striking an obstacle at flying speed can be much worse than reaching it near the end of the slide. <span class="src">AFH 18</span></p>
<p><strong>Plan for the wait.</strong> If help took 48 to 72 hours, what would each person need? Pack accessible water, clothing for the terrain below, shelter, first aid and a way to signal. Include survival equipment in the loading calculation and brief everyone on its location. <span class="src">ACS PA.IX.D</span></p>`,
      kdr: { k: "For the same airplane and load, horizontal impact energy grows with the square of groundspeed.", d: "Predict the energy ratio at 75 mph versus 50 mph. Check with the slider.", r: "Pulling up early to slow down can leave you stalled above the surface.", codes: ["PA.IX.B.K3", "PA.IX.B.K4", "PA.IX.D.R1"] } },
    { id: "terrain", label: "Terrain types · AFH 18", title: "Emergency landing terrain",
      body: `<p>From altitude, choose a general area in reach, then narrow it to a landing site. In a steady glide, a headwind reduces the distance you can cover over the ground. At the edge of that range you have no height left for obstacles, turns or setting up to land.</p>
<p><strong>Try a straight glide.</strong> In still air a 172S glides about <strong>1.5 NM for every 1,000 ft</strong> of height. Its maximum glide chart shows about 18 NM from 12,000 ft. The fields here are 3, 6 and 9 NM ahead and 3,000 ft below you, so in calm air you can cover 3 × 1.5 = 4.5 NM. This model flies that glide at 70 kt through the air, which works out to about 780 ft/min down and just under four minutes aloft. <span class="src">172SIM §3 Fig 3-1</span></p>
<p><strong>Add the wind.</strong> Wind scales your range in proportion to groundspeed. A 20 kt headwind cuts groundspeed from 70 to 50 kt, so the range becomes 4.5 × 50 ÷ 70, about 3.2 NM. That headwind costs you about 1.3 NM. Only the first field is within reach.</p>
<p><strong>How high will you be when you get there?</strong> In calm air each mile costs about 667 ft (1,000 ÷ 1.5). Into this headwind, scale that up by 70 ÷ 50 to about 933 ft per mile. Three miles cost 2,800 ft, leaving just 200 ft over the field. A field that close to the edge leaves no room to set up an approach. Use the glide data for your airplane when planning a flight. <span class="src">AFH 18</span></p>
<p><strong>Leave room to land.</strong> Compare wind, field dimensions, slope and the whole approach. A small clearing can be within reach yet require a dive over trees. An apparently empty road may have wires. Avoid chasing a succession of better-looking fields. <span class="src">AFH 18</span></p>`,
      body2: `<p><strong>Reassess the approach.</strong> Look for people, traffic, poles and obstructions. A pair of poles can reveal a wire you can’t see. If you discover a hazard, adjust the touchdown point or select a safer reachable area while you still have height. Never stretch the glide. <span class="src">AFH 18</span></p>
<p><strong>If only trees are available,</strong> low, dense crowns can reduce the drop through the branches. The FAA describes a controlled, slow, nose-high landing into wind in normal landing configuration. Aim for both wings and the belly to meet the crowns together. Avoid heavy trunks. <span class="src">AFH 18</span></p>
<p><strong>Glassy water or smooth snow</strong> can hide height cues. For ditching, account for wind and swells and use the airplane’s procedure. Tell passengers how to brace and how to get out. Have each person wait until they’re clear of the airplane before inflating their life vest. An inflated vest can trap a person inside. <span class="src">AFH 18 · C172S POH 3</span></p>
<h3>What if you had to spend the night here?</h3>
<p>Pack for the ground you’ll cross. A warm ramp can be a poor guide to a night in the mountains. Bring dry insulating layers, wind and rain protection, and shelter. Over a desert, think about drinking water and how you’d make shade.</p>
<p>Plan for everyone aboard to have water, clothing and shelter for 48–72 hours. Show passengers where the gear is. Could you reach a way to signal for help if the baggage door jammed? <span class="src">ACS PA.IX.D.R1 · FAA CAMI desert survival · FAA surviving the season</span></p>${CFI}`,
      viz: [{type:"experiment",opts:{id:"glide"}},{type:"worked",opts:{example:"gl9/terrain"}}],
      kdr: { k: "A reachable field still needs a clear approach and room to round out and stop.", d: "Sketch a clearing beyond tall trees. Mark the space needed for roundout, touchdown and stopping.", r: "An empty road can hide wires. Look for poles on both sides.", codes: ["PA.IX.B.K3", "PA.IX.D.K3c", "PA.IX.B.R2", "PA.IX.B.R3", "PA.IX.D.K3a", "PA.IX.D.K3b", "PA.IX.D.R1", "PA.IX.B.R1"] } },
    { id: "eft", label: "Engine failure after takeoff · AFH 18", title: "Engine failure after takeoff",
      body: `<p>You lift off and the engine quits. The nose is still up for the climb. With thrust gone, speed can disappear in seconds. <strong>Lower the nose promptly</strong> to establish the glide and protect airspeed. Pick a reachable landing area ahead, with only the small changes in direction needed to avoid hazards. <span class="src">AFH 18</span></p>
<p><strong>Brief both sides of liftoff.</strong> On the takeoff roll, close the throttle and stop under control. For a failure immediately after takeoff, the example Skyhawk 172S handbook calls for 70 KIAS with flaps up or 65 KIAS with flaps down and a landing straight ahead. Check the procedure for your airplane before lining up. <span class="src">C172S POH 3</span></p>
<p>Once you have the glide, each second still costs height. For example, start 400 ft above level ground and descend at 900 ft/min. That’s 15 ft each second. In six seconds you lose 90 ft, leaving just 310 ft. Troubleshooting and radio calls come after control and a place to land, and only if time allows. <span class="src">AFH 18</span></p>`,
      body2: `<p><strong>The turn back</strong> has two separate problems. In still air, a half circle leaves you flying parallel to the runway, well off to one side. Turning and lining up both cost height. In the traditional FAA example, the engine quits at 300 ft [[AGL]]. At a steady 1,000 ft/min down, that height would last just 18 seconds. If four seconds pass before a turn begins, only 14 remain. At 3° per second the heading changes just 42°. The half circle shows what would happen with much more height. The FAA uses this shallow turn to show why it fails: a slow turn takes too long and covers too much ground. Any workable turnback would need a steeper bank. <span class="src">AFH 18</span></p>
<p>Pulling harder to tighten the turn increases load factor and stall speed. An [[accelerated stall|Accelerated stall]] this low can leave no room to recover. If you departed into wind, returning in the opposite direction also means landing with a tailwind. <span class="src">AFH 18</span></p>
<p>The FAA considers a low-altitude [[turnback|Turnback]] an unacceptable risk for student pilots, low-time pilots and pilots who haven’t trained for it. An experienced pilot who wants to know whether a particular airplane can make it learns that with an instructor at a safe altitude. Brief landing areas ahead with your instructor before takeoff. Terrain, wind and aircraft performance all change the options. <span class="src">AFH 18</span></p>${CFI}`,
      viz: [{type:"experiment",opts:{id:"escape"}},{type:"turn-cost"}],
      kdr: { k: "After power loss in a climb, lowering the nose promptly protects airspeed.", d: "Sketch a half circle starting along the runway centerline. In still air, where would you finish?", r: "A low turnback is unsafe for students. A harder pull raises stall speed.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.B.K2c"] } },
    { id: "descent", label: "Emergency descent · AFH 18", title: "Emergency descent",
      body: `<p>You’re at 6,500 ft above mean sea level (MSL). The ridge below is at 5,500 ft MSL. <strong>How much room do you have?</strong> At 2,000 ft/min, the entire 1,000 ft gap would disappear in 30 seconds. You need room to stop the descent well above the terrain. An uncontrolled fire or sudden depressurization may demand a rapid descent. Fly the airplane, use the applicable checklist and check below for traffic, obstacles and landing options.</p>
<p>In a <strong>simulated</strong> emergency descent the handbook describes an initial 30–45° bank to maintain positive loading and help clear the area. Follow the airplane’s procedure for power, propeller, configuration and speed. End the exercise once stabilized. A long idle descent can cool a piston engine excessively. <span class="src">AFH 18</span></p>
<p>Watch the altitude and descent rate against terrain ahead. Cross-check attitude and airspeed. Check the never-exceed speed ([[VNE]]) and any lower limit for the flap setting ([[VFE]]) or extended landing gear ([[VLE]]). Account for turbulence and the applicable maneuvering speed. Begin recovery with room for the airplane to respond. <span class="src">AFH 18</span></p>${CFI}`,
      viz: { type: "worked", opts: { example: "gl9/descent" } },
      kdr: { k: "Stopping a rapid descent takes height. The terrain ahead sets how much you have.", d: "At 2,000 ft/min down, how much of the 1,000 ft above the ridge disappears in 15 seconds?", r: "Even below the airplane’s never-exceed speed, you could exceed the limit for extended flaps.", codes: ["PA.IX.A.K1", "PA.IX.A.K2", "PA.IX.A.K3", "PA.IX.A.K4", "PA.IX.A.R1", "PA.IX.A.R2", "PA.IX.A.R3", "PA.IX.A.R4"] } },
    { id: "fire", label: "Fires · AFH 18 · C172S POH 3", title: "Engine, electrical and cabin fires",
      body: `<p><strong>Keep control.</strong> Use the appropriate fire checklist immediately and land as soon as possible. The location of the smoke helps you choose the checklist. Check which panel you’re studying. Our round-gauge Cessna 172S has conventional dials. The Nav III 172S has electronic flight displays and a standby battery, so the electrical fire procedures differ.</p>
<p><strong>Engine fire in flight.</strong> Thick black smoke can suggest an oil fire, bright orange flames a fuel fire. Act immediately. A cowling can hide a fire that’s still burning. The round-gauge 172S procedure cuts off mixture and fuel, then switches off the pump and master. Cabin heat and air go off except for the overhead vents. Establish 100 KIAS. If fire persists, follow the handbook’s guidance on increasing glide speed within limits. Make a forced landing. Never attempt a restart after an engine fire. <span class="src">172SIM §3 · AFH 18</span></p>
<p><strong>Electrical fire.</strong> You smell scorched insulation behind the panel. In the Nav III example, the standby battery can keep a circuit energized. Its checklist switches off the standby battery first, then the master. Close vents, cabin heat and air, use the extinguisher if available and follow the remaining switch sequence. Leave tripped breakers out. Ventilate only once you’re sure the fire is out. Restore power as directed only if needed to reach the nearest suitable landing area. <span class="src">172SPHBUS §3</span></p>
<p><strong>Cabin fire.</strong> For smoldering fabric in the round-gauge 172S, turn the master off, close vents, cabin air and heat to reduce drafts and use the extinguisher. Once certain the fire is out, ventilate. Land as soon as possible. The FAA adds that if opening the vents makes the smoke worse, close them immediately. <span class="src">172SIM §3 · AFH 18</span></p>`,
      viz: { type: "emergflow", opts: { set: "fire" } },
      body2: `<h3>Can you reach the extinguisher while strapped in?</h3>
<p>During preflight, check its condition and read the label. Locate the release and brief your passenger. What kinds of fire can this unit put out?</p>
<p>Follow the airplane’s checklist and the instructions on the unit. When using a conventional handheld extinguisher on a visible fire, keep the bottle upright and aim at the base of the fire. Tip the bottle sideways and its pickup tube can draw gas instead of agent. Discharge time is short. Watch for the fire to restart. <span class="src">FAA AC 120-80B §12 and Appendix E</span></p>${CFI}`,
      kdr: { k: "In flight, match the fire checklist to the source and plan to land as soon as possible.", d: "Compare burning panel insulation with flames at the cowling. What could keep each fire burning?", r: "Opening vents too soon can feed an electrical or cabin fire in these 172S examples.", codes: ["PA.IX.C.K3", "PA.IX.D.K2"] } },
    { id: "ctrl", label: "Flight control malfunctions · AFH 18", title: "Flap and elevator failures",
      body: `<p>You select flaps on final. The nose looks higher than usual, or the airplane suddenly rolls. Those are different clues.</p>
<p><strong>Both flaps stay up.</strong> Less drag and possibly a higher approach speed can mean more float. Recheck landing performance. The handbook warns that a no-flap landing may need as much as 50% more runway. Allow room for a shallower approach, expect a higher nose attitude and guard against excess speed and a tail strike. <span class="src">AFH 18</span></p>
<p><strong>[[Asymmetric flap extension]].</strong> Suppose only the right flap extends. Extra lift on the right can drop the left wing. Added drag on the right can pull the nose right. Use aileron against the roll and rudder against the yaw. You may need nearly all your roll control. Avoid a crosswind from the deployed side. The handbook calls for higher approach speed, a restrained flare and a safe margin above the flaps-up stall speed through touchdown. <span class="src">AFH 18</span></p>
<p>The handbook calls this emergency “split flaps.” In a lesson on wing design, a [[split flap|Split flap]] describes how one flap is built.</p>`,
      viz: [{ type: "emergflow", opts: { set: "ctrl" } }, { type: "worked", opts: { example: "gl9/ctrl" } }],
      body2: `<h3>Can the elevator still move?</h3>
<p>In the FAA example, one cable moves the elevator up and another moves it down. If the <strong>up cable</strong> breaks, pulling back has no effect. Working nose-up trim can still raise the nose. The pilot can push to lower the nose and ease that pressure to raise it. With the <strong>down cable</strong> broken, the example uses nose-down trim and varying back pressure. <span class="src">AFH 18</span></p>
<p>If the linkage disconnects completely, air loads on a working [[trim tab|Trim tab]] can still move a free elevator. With a <strong>jammed elevator</strong>, the tab cannot move the surface. Only limited pitch changes may be possible through power and configuration. Get help and use the specific procedure. <span class="src">AFH 18</span></p>
<p>In a round-gauge 172S with lost elevator control but working trim, the handbook starts with the airplane trimmed for level flight at about 65 KIAS with flaps at 20°. Leave the trim set and adjust the glide angle with power until the flare. Reducing power in the flare tends to lower the nose, so the procedure then coordinates nose-up trim and power for touchdown. <span class="src">172SIM §3</span></p>
<h3>What if the trim itself fails?</h3>
<p>If the elevator still responds, you may have to keep pressure on the yoke to hold your attitude. A failed electric trim system can leave the manual trim wheel available. A jam may prevent trim movement altogether. Fly the airplane and use the checklist for the installed equipment. The GFC 700 example in the autopilot lesson shows how to disconnect that system. <span class="src">172SPHBUS-04 §3, p. 3-22 · AFH 18</span></p>${CFI}`,
      kdr: { k: "One flap extends. Extra lift can raise that wing while drag pulls the nose toward it.", d: "Sketch the airplane with only the left flap down. Mark the lower wing and direction of yaw.", r: "A crosswind from the extended flap’s side can demand more aileron than you have left.", codes: ["PA.IX.C.K2e", "PA.IX.C.K2f"] } },
    { id: "gear", label: "Landing gear · AFH 18 · C172S POH 3", title: "Landing gear problems",
      body: `<p>The 172S has fixed gear. Even so, one damaged tire can change how the airplane tracks on the runway. More drag on one side can pull you toward that side as the wheel takes weight.</p>
<p><strong>Flat main tire.</strong> In the 172S example, fly a normal approach with 30° of flaps. Touch down on the good main tire first. Keep the flat tire off with aileron as long as possible. Use the brake on the good wheel as needed for directional control. <span class="src">172SIM §3</span></p>
<p><strong>Flat nose tire.</strong> Fly a normal approach with flaps as needed. Land on the mains. Use elevator to hold the nosewheel off as long as possible. Once it touches, the procedure calls for full up elevator as you slow to a stop. <span class="src">172SIM §3</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/gear" } },
      body2: `<p><strong>What if a leg won’t extend?</strong> On a retractable airplane, use the normal and alternate procedures. Request emergency services and choose an airport with rescue facilities if possible. A smooth, hard runway can reduce damage compared with rough grass, though sparks are a fire risk. <span class="src">AFH 18</span></p>
<p>If one main stays up, the airplane can veer sharply toward that side as the wing touches. How long the wing can stay up, the room available either side and the option of retracting all gear matter. Follow that airplane’s handbook. <span class="src">AFH 18</span></p>${CFI}`,
      kdr: { k: "The 172S flat tire checklists keep weight off the damaged tire as long as possible.", d: "The right main is flat. Which tire touches first, and which control keeps the right one up?", r: "As the flat main takes weight, extra drag can pull the airplane toward that side.", codes: ["PA.IX.C.K2e"] } },
    { id: "systems", label: "System malfunctions · AFH 18", title: "Electrical, pitot-static, engine gauges",
      body: `<p><strong>Low voltage and a discharge.</strong> The battery may be carrying the load. Use the correct checklist, conserve power as directed, communicate while able and plan to land promptly. Equipment and battery condition determine what remains available. Changes in current can also affect compass deviation. Check the aircraft’s guidance. <span class="src">AFH 18 · PHAK 8 · POH 3</span></p>
<p><strong>Static blockage.</strong> In a descent, outside pressure rises. If the static port blocks completely, the altimeter freezes at the altitude where the blockage occurred and the vertical speed indicator settles at zero. The airspeed indicator subtracts too little static pressure from pitot pressure, so it reads fast. With a partial blockage the indications can lag. Backup instruments can share the same ports. <span class="src">PHAK 8 · AFH 18</span></p>
<p><strong>Only the airspeed drops to zero?</strong> If the pitot inlet plugs but its drain stays open, air escapes through the drain. Both sides of the airspeed indicator see nearly the same pressure. With a clear static port, the altimeter and vertical speed indicator still work. <span class="src">PHAK 8</span></p>
<p><strong>Which 172S?</strong> For a blocked static source, the round-gauge 172S checklist says to pull the alternate static valve ON and check the corrections in Section 5. With the windows closed, that handbook gives maximum differences of 4 knots and 30 ft in the normal operating range. The Nav III handbook gives 11 knots and 50 ft. The actual error varies. Use your airplane’s calibration table. <span class="src">172SIM §§3, 5 · 172SPHBUS §§3, 5</span></p>
<p><strong>Low oil pressure.</strong> In the training 172S, a normal oil temperature leaves several possible causes, including a faulty indication. It can’t prove the engine has enough oil pressure. Land at the nearest airport to investigate. A total loss of pressure with rising temperature warns that the engine may fail soon. Follow the POH immediately. Reduce power, pick a suitable forced-landing site and use only the power needed to reach it. <span class="src">C172S POH Sec 3 · AFH 18</span></p>`,
      viz: [{ type: "emergflow", opts: { set: "sys" } }, { type: "worked", opts: { example: "gl9/systems" } }],
      body2: CFI + `<h3>Is the display telling the whole story?</h3><p><strong>Look beyond the warning.</strong> A failed system can leave you slow, off course or losing height while you troubleshoot. Cross-check the flight path first. On an oxygen-equipped airplane, an empty supply or failed flow at altitude calls for immediate attention to oxygen and a safe descent as appropriate. Use the installed equipment procedure. <span class="src">PHAK 7, 17 · ACS PA.IX.C</span></p>
<p><strong>Blank screen or bad data?</strong> Keep the airplane under control. In visual conditions use the real horizon and check independent standby instruments. Follow the aircraft’s checklist. Some installations can move essential information to the other display in <strong>reversionary mode</strong>. Two screens can share one failed sensor. Check the source before trusting a value. Stay in visual conditions, seek help early and plan a safe landing. <span class="src">Instrument Flying Handbook 11 · Aircraft flight manual</span></p>`,
      kdr: { k: "A backup instrument can repeat the same error if it shares a blocked pressure source.", d: "With a blocked static port and clear pitot tube, predict both altitude and airspeed errors in descent.", r: "Pulling up to correct a falsely high airspeed reading can bring the wing closer to a stall.", codes: ["PA.IX.C.K2a", "PA.IX.C.K2c", "PA.IX.C.K2d", "PA.I.G.K2", "PA.IX.C.K4", "PA.IX.C.R3"] } },
    { id: "door", label: "Door opening in flight · AFH 18", title: "Door opening in flight",
      body: `<p>A door pops open just after liftoff. <strong>Look outside and check the flight path first.</strong> Noise and airflow can startle you into reaching for the latch or turning back abruptly.</p>
<p>In a typical light trainer the door may settle partly closed. It can still make noise, buffet or produce a small roll or yaw. With normal handling, <strong>stay strapped in and continue the climb.</strong> The FAA’s general advice is to fly a normal pattern, land as soon as practicable and close the door on the ground. <span class="src">AFH 18</span></p>
<p><strong>What does your airplane allow?</strong> In the example 172S, an improperly closed door opening in flight doesn’t by itself require a landing. The handbook describes securing it in stable, trimmed flight. Check your own handbook. No latch deserves your attention during a low climb. <span class="src">172SIM §7</span></p>
<p><strong>What if the controls feel wrong?</strong> Treat a loss of control response, damage or a new obstacle as a separate hazard. Watch the horizon and airspeed, keep flying and get help as the workload allows. Tell passengers to stay secured and leave the door alone. <span class="src">AFH 18</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/door" } },
      kdr: { k: "If a door opens after liftoff, the first checks are flight path, airspeed and control response.", d: "The climb is normal. What would you tell a passenger reaching for the latch?", r: "Looking down at the latch can hide a growing bank close to the ground.", codes: ["PA.IX.C.K5"] } },
    { id: "imc", label: "Inadvertent IMC · AFH 18 · AIM 6-2", title: "Inadvertent flight into IMC",
      body: `<p>It’s getting dark over water. The airport still reports good visibility, but you can no longer tell which way is up by looking outside. For a VFR pilot, losing reliable visual references is an <strong>emergency</strong>. Treat it as inadvertent instrument conditions even if you never entered a cloud.</p>
<p><strong>Fly first.</strong> Trust your instruments. Use a reliable attitude indicator to level the wings. Cross-check pitch, altitude and airspeed, trim and make small corrections. Don’t chase sensations or dive to look for the ground.</p>
<p><strong>Use the autopilot.</strong> Once the airplane is under control, engage the autopilot or wing leveler if you have a working one. It holds the wings level while you talk to ATC and think. Confirm that it’s doing what you selected, and keep monitoring. <span class="src">AFH 18</span></p>
<p><strong>Get help early.</strong> Tell ATC you’re a VFR pilot in difficulty. Declare the emergency. Give your altitude, position if known, instrument experience and equipment. Ask for help reaching visual conditions. For example, “Mayday, Mayday, Mayday, Approach, Skyhawk One Seven Two Sierra Papa, lost the horizon over dark water, no instrument rating, three thousand feet, need help reaching visual conditions.” Speak up if you can’t follow an instruction safely. <span class="src">AFH 18 · AIM 6-2-1, 6-3</span></p>
<h3>How small is a small correction?</h3><p>For a pilot with limited instrument experience, the AFH describes fingertip pressure, pitch changes no larger than the thickness of the miniature airplane’s wing bar on a conventional attitude indicator and, if a turn is needed, the shallowest practical bank up to 10°. Avoid turning while climbing or descending. For a necessary descent with safe terrain clearance it describes at most 500 fpm. <span class="src">AFH 18</span></p>
<p><strong>Why the 172S handbook differs.</strong> The 172S procedures for flight in clouds cover a narrower case. You’re hand flying after losing your primary attitude information. In the round-gauge airplane both vacuum pumps have failed, leaving the turn coordinator. In the Nav III the attitude and heading reference system ([[AHRS]]) has failed, leaving the standby attitude indicator. Each calls for an immediate 180° left turn held for 60 seconds: standard rate in the round-gauge airplane, 15° of bank in the Nav III. If that doesn’t work, each describes a trimmed descent at 500–800 fpm. The FAA’s gentler limits are general guidance. When you’re in the failure case your handbook covers, its procedure takes precedence. <span class="src">172SIM pp. 3-16, 3-17 · 172SPHAUS-04 pp. 3-26, 3-27, 3-28 · 172SPHBUS-04 pp. 3-29, 3-30</span></p><p>Practice with your instructor using a hood that limits your view to the instruments. In visual flight, turn back or divert while you can still see a safe way out.</p><a href="/lesson/fl11/t180">Explore a turn by instruments →</a>`,
      viz: { type: "emergflow", opts: { set: "imc" } },
      kdr: { k: "Losing all outside references is a VFR emergency, even in clear air over dark water.", d: "You feel level but see a bank on the attitude indicator. What would you cross-check?", r: "Descending to find landmarks can put you on a collision course with unseen terrain.", codes: ["PA.VIII.E.K3", "PA.VIII.A.R1", "PA.VIII.A.R2"] } },
    { id: "help", label: "Getting help · AIM 6-1 to 6-3 · 14 CFR 91.3", title: "Mayday, Pan-Pan, 7700",
      first: { more: "Make the call while you still have options", text: `Your engine has stopped. You’ve set up the glide and chosen a landing field. Before reaching for a radio knob, check who’s already listening. <strong>What would you say first?</strong>` },
      body: `<p>If you’re unsure of your position, fuel endurance or weather, ask for help early. Use your current ATC frequency when possible. Try <strong>121.5 MHz</strong> if needed. Fly the airplane throughout the call.</p>
<p><strong>Distress.</strong> Use [[MAYDAY]] for serious or imminent danger requiring immediate assistance. Distress takes priority over all other traffic. Other stations should keep the frequency clear for help.</p>
<p><strong>Urgency.</strong> Use [[PAN-PAN]] when safety is in question but you don’t yet need immediate assistance. Urgency has priority over routine calls. Repeat either signal three times if possible. <span class="src">AIM 6-1, 6-3</span></p>
<p><strong>Keep it useful.</strong> Address the station, identify your aircraft and type and state the problem. Add weather, intentions, help needed, position, heading, altitude, fuel in minutes and people aboard as able. If lost, give your last known position, time and heading since then. A short, clear first call beats waiting for every detail. <span class="src">AIM 6-3-2</span></p>
<p><strong>Check the [[transponder|Transponder]].</strong> In contact with ATC, keep the current code and altitude reporting unless directed otherwise. If you can’t immediately establish contact, squawk <strong>7700</strong> with [[Mode C]] if equipped. The ALT indication in the example means altitude reporting is on. <span class="src">AIM 6-2-2, 6-3-2</span></p>
<p>In an in-flight emergency requiring immediate action, the pilot in command can deviate from Part 91 rules to the extent necessary. Submit a written report of that deviation if requested by the FAA Administrator. <span class="src">14 CFR 91.3</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/help" } },
      body2: `<h3>How rescuers can find you</h3><p><strong>Emergency locator transmitter ([[ELT]]).</strong> Switch it on before a forced landing if it has a cockpit switch. The 172S handbook calls for this especially in remote and mountainous areas. That starts the distress signal before touchdown, in case the impact damages the cockpit switch. After landing, make sure it’s on if you can do so safely. Register a 406 MHz beacon with NOAA. Satellites detect 406 MHz distress signals. They no longer monitor 121.5 or 243 MHz. Rescuers can use 121.5 MHz for homing. If you activate yours by accident, notify the nearest air traffic facility promptly so rescuers know it’s a false alarm. <span class="src">AIM 6-2-4, 6-3-2 · C172S POH 3</span></p>
<p><strong>Testing on the ground.</strong> Follow the manufacturer’s instructions. Use a shielded setting whenever possible. For a digital 406 MHz unit, use only its specified test procedure. For an analog 121.5/243 MHz unit, use the first five minutes after the hour and no more than three audible sweeps. If you must test outside that time window, coordinate with the nearest FAA tower. Substitute a dummy load if the antenna is removable. Never test in flight. <span class="src">AIM 6-2</span></p>
<p>Inspect a required ELT within 12 calendar months of the last inspection. Replace or recharge its battery after <strong>more than one cumulative hour</strong> of transmitter use or when half the specified useful life or life of charge has elapsed. Mark the new expiration date on the transmitter and enter it in the aircraft maintenance record. The 50% rule has an exception for batteries essentially unaffected by storage. <span class="src">14 CFR 91.207(c)–(d)</span></p>`,
      kdr: { k: "In distress, a short Mayday call on your current ATC frequency can get help started.", d: "Practice your first call to Approach after an engine failure six miles west of Butler County.", r: "Waiting for an exact position delays help. If lost, give your last known position, time and heading since then.", codes: ["PA.IX.B.K5", "PA.IX.B.K6", "PA.IX.D.K1"] } },
    { id: "scn", label: "Flight decisions", title: "When something fails",
      body: `<p>Choose the first thing that needs your attention, then make a landing plan as the situation develops.</p>`,
      viz: { type: "scenario", opts: { set: "gl9" } },
      kdr: { k: "With smoke behind the panel, the electrical fire procedure takes priority over a charging check.", d: "Your alternator has failed. You’re diverting to Lake Airport and the radio is fading. What would you tell Approach?", r: "A working radio tells you little about how much battery time remains.", codes: ["PA.IX.B.R1", "PA.IX.B.R6", "PA.IX.C.R1", "PA.III.A.R2", "PA.I.G.R2"] } },
  ],
};

export const reasoning = {
  "door": {
    question: "How can a door that opens only a few inches lead to a loss of control?",
    why: "Wind and vibration can pull your gaze down to the latch. Looking away can hide changes in bank, pitch and speed when there’s very little height to use.",
    change: "The airplane is climbing and responding normally. A passenger wants to unbuckle to reach the door. What would you say?",
    answer: "“Stay buckled and leave the door alone.” Maintain a safe climb and airspeed. Once stable, use the airplane’s procedure. General FAA guidance calls for an orderly return if handling remains normal.",
    find: "cabin door opens, unlatched door, distraction after takeoff, passenger restraint, 172S cabin latch",
    source: "AFH Ch 18 · 172SIM §7",
  },
  "imc": {
    question: "It’s a clear night over dark water. You can’t see where the water ends and the sky begins. How could you start turning without realizing it?",
    why: "Visibility can be good while sky and water merge. Without a horizon a shallow bank can go unnoticed and become a descending turn.",
    change: "The town lights fade and your body says you’re level. A reliable attitude indicator shows a bank. What do you trust?",
    answer: "Use the instrument to level the wings and cross-check pitch and airspeed. Treat the loss of reliable visual references as an emergency. Ask ATC for help as soon as able.",
    find: "VFR into IMC, autopilot in clouds, 180 degree turn in clouds, no visible horizon, dark water, wings level, spatial disorientation",
    source: "AFH Ch 18 · AIM 6-2",
  },
  "help": {
    question: "The engine quits while you’re talking to Approach. You’re flying the glide and you’ve picked a field. Why might you leave both the radio frequency and the transponder code alone?",
    why: "An established contact already connects the aircraft and controller. An unnecessary code or frequency change can disrupt that link.",
    change: "Now you’re in distress, starting on 1200 and unable to establish immediate contact. What changes?",
    answer: "Squawk 7700 with altitude reporting if equipped. Keep trying to get help, using 121.5 MHz if necessary. Stay in control and give the essential details first.",
    find: "7700 or assigned code, Mayday Pan Pan, distress, urgency, 121.5, emergency frequency, transponder",
    source: "AIM 6-3-2",
  },
  "descent": {
    question: "In an emergency descent, you need room to stop descending and return to level flight. Why could an altitude that works over the valley be too low over the next ridge?",
    why: "The altimeter gives altitude above a reference level. It can’t show rising terrain eating into your recovery space. A descent also takes time to arrest.",
    change: "Your indicated altitude is 6,500 ft. Terrain rises from 2,500 to 5,500 ft. What happens to the room below?",
    answer: "Height above terrain shrinks from 4,000 to 1,000 ft. Check terrain along the path and start recovery with a margin for the airplane’s response.",
    find: "emergency descent recovery altitude, terrain clearance, MSL vs AGL, pressure loss",
    source: "AFH Ch 18",
  },
  "fire": {
    lessonStart: true,
    initial: {case:"Panel"},
    question: "You smell burning insulation behind the panel of a G1000 Skyhawk. If you switch off the master, what could still be supplying power?",
    why: "The standby battery can still power the essential bus. That’s why you need the electrical fire checklist for the airplane you’re flying.",
    change: "You smell burning insulation behind the panel of a Nav III 172S with GFC 700. Which electrical sources does its fire checklist isolate first?",
    answer: "The standby battery, then the master. Use that aircraft’s complete electrical fire procedure. Avoid drafts and ventilate only after the fire is out.",
    find: "electrical smoke, standby battery fire, cabin vents, burning insulation, engine fire",
    source: "172SPHBUS-04 §3 p. 3-11 · AFH Ch 18",
  },
  "ctrl": {
    initial: {case:"Uneven flaps"},
    question: "Only the right flap extends. Why might the nose swing right as the left wing drops?",
    why: "A flap changes both lift and drag. The extra lift raises the wing with more flap. The drag pulls the nose toward that wing.",
    change: "Only the left flap extends. Which wing can drop, and which way can the nose swing?",
    answer: "The right wing can drop while the nose swings left. Use aileron against the roll and rudder against the yaw. Protect airspeed and follow the airplane’s procedure.",
    find: "asymmetric flaps, split flaps, roll after flap selection, yaw, flap failure",
    source: "AFH Ch 18",
  },
  "ctrl/2": {
    question: "Why can trim help with one loss of elevator control and fail to help with another?",
    why: "A conventional trim tab changes the air load on the elevator. It can only move the surface if the elevator can pivot.",
    change: "The trim wheel turns but the elevator hinge itself is jammed. Can the tab reposition the surface?",
    answer: "No. The trim tab can’t free a jammed hinge. Power and configuration may have limited pitch effects. Use the specific checklist and seek help.",
    find: "elevator cable, jammed controls, loss of pitch control, broken linkage, flying with trim",
    source: "AFH Ch 18 · C172S POH §3",
  },
  "gear": {
    question: "Why does it matter which main wheel touches first when a tire is flat?",
    why: "A flat tire adds drag on one side as it takes weight. Keeping it off as long as possible delays that pull until a lower speed.",
    change: "The right main tire is flat on the example 172S. Which tire goes down first and which control can keep the flat tire off?",
    answer: "Touch down on the left main first and use aileron to keep the right tire off. For a flat nose tire, elevator keeps weight off instead.",
    find: "landing with a flat tire, landing gear, tire failure, good wheel first, failed extension",
    source: "C172S POH §3 · AFH Ch 18",
  },
  "systems": {
    lessonStart: true,
    initial: {case:"Static source"},
    question: "You’re descending. The line that carries outside air pressure to the instruments is partly blocked. If the gauges are slow to feel the change, can you trust the altitude and airspeed?",
    why: "Outside pressure rises as you descend. Pressure in a restricted line can lag low. That means too much indicated altitude and too large a difference between pitot and static pressure.",
    change: "A partly blocked static line responds slowly in a climb. With a clear pitot inlet, how will altitude and airspeed read?",
    answer: "Static pressure in the line lags high as outside pressure falls. Altitude and indicated airspeed can both read low. Maintain control and use the applicable procedure.",
    find: "high and fast, static source blockage, pressure instruments disagree, alternate static source",
    source: "PHAK Ch 8 · AFH Ch 18",
  },
  "systems/2": {
    lessonStart: true,
    initial: 1,
    question: "Both screens are lit, but neither shows the horizon. What could they both have lost?",
    why: "If just one screen goes dark, the other may still show usable data. Here both screens work, but both lost the same attitude source. Moving that display won’t bring the horizon back. Compare the view outside with an independent standby instrument.",
    change: "A standby airspeed indicator has its own dial but shares a blocked pitot inlet with the primary system. Is it independent for this fault?",
    answer: "No. A second instrument may share the same pressure source. Check the actual system diagram and compare independent attitude and power information.",
    find: "reversionary mode, shared pitot, display failure, redundant instruments, air data computer, both attitude displays red X, shared AHRS, wrong airspeed",
    source: "Instrument Flying Handbook Ch 11 · PHAK Ch 8",
  },
  "kinds": {
    initial: {failure:1,surface:"airport"},
    question: "One pilot lands in a field with the engine still running. Another reaches a paved runway after the engine quits. Which pilot had no choice about coming down?",
    why: "The second pilot had to come down. A forced landing means the airplane can’t keep flying. A precautionary landing means it could, but the pilot judges it unwise. Either can happen on or off an airport.",
    change: "A pilot with ample fuel and power lands early at the same airport because the ceiling ahead is falling. Which kind is that?",
    answer: "Precautionary. Landing early keeps choices open while usable weather, power and fuel remain.",
    find: "forced landing, precautionary landing, ditching, losing power, mental traps",
    source: "AFH 18",
  },
  "kinds/2": {
    initial: 1,
    question: "Why does a passenger need a briefing if the system can land the airplane?",
    why: "A passenger may have to recognize incapacitation, find the right control, follow prompts and leave safely. Each installation has its own procedure.",
    change: "A passenger expects the ordinary autopilot in the training Skyhawk to pick an airport and land. What would you explain?",
    answer: "Our airplane lacks Emergency Autoland. Brief the real controls, how to contact help, how to secure restraints and how to exit.",
    find: "whole airframe parachute, CAPS, emergency autoland, incapacitated pilot, passenger briefing",
    source: "ACS PA.IX.D",
  },
  "safety": {
    initial: {impact:75},
    question: "Two identical airplanes touch down at the same indicated airspeed. One faces a headwind, the other a tailwind. Which one has more energy to lose before it stops?",
    why: "In the same air density, a tailwind increases groundspeed for the same true airspeed. The horizontal energy to lose on the ground grows with groundspeed squared.",
    change: "One airplane touches down at 60 kt groundspeed. Another of equal mass touches down at 90 kt. How much more horizontal energy does it carry?",
    answer: "The speed ratio is 1.5. Square it and you get 2.25 times as much energy. Preserve the required flying speed and consider wind in site selection.",
    find: "kinetic energy, speed squared, impact, stopping distance, deceleration",
    source: "AFH 18",
  },
  "terrain": {
    question: "You can glide as far as the near edge of a field. What else needs to fit between you and a safe stop?",
    why: "The estimate can use every foot of height just to reach the field. You also need a path clear of obstacles and space to set up, touch down and stop.",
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
    why: "At climb pitch, losing thrust costs airspeed very quickly. Changing pitch promptly keeps the wing flying so you can control the landing.",
    change: "The engine fails on the takeoff roll with the wheels still on the ground. What changes?",
    answer: "Close the throttle and stop under control using the airplane’s procedure. Brief the ground and airborne actions separately before departure.",
    find: "engine failure after takeoff, loss of power, climbout, EFATO, lower the nose",
    source: "AFH 18",
  },
  "eft/2": {
    initial: {turnStage:2},
    question: "Why doesn’t reversing heading put you on the runway centerline?",
    why: "A half circle changes direction and shifts the airplane sideways by two radii in still air. You need more maneuvering and enough glide range after the turn.",
    change: "Imagine a 1,500 ft radius turn in still air with ample height. Where is the airplane after half a circle?",
    answer: "It is 3,000 ft to one side, flying parallel to the original track. The example explains geometry only. A low turnback is an unacceptable risk for students.",
    find: "impossible turn, turn back to runway, turnback, accelerated stall, takeoff briefing, turn radius",
    source: "AFH 18",
  },
};
