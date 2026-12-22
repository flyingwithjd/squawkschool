// GL9 lesson text · Emergency procedures. Sources: AFH (FAA-H-8083-3C) Ch 18; C172S POH Sec 3 (facts only); AIM 6-1 to 6-3; 14 CFR 91.3, 91.207.
const CFI = `<p class="note">Confirm with your CFI and your aircraft's POH. The manufacturer's procedure always takes precedence over generic guidance. <span class="src">AFH 18</span></p>`;
export default {
  sections: [
    { id: "kinds", label: "Emergency situations · AFH 18", title: "Forced, precautionary and ditching landings",
      body: `<p>The engine has started running rough. You can still hold altitude. Would you pass a good landing site to get closer to home? A precautionary landing gives you time to inspect the site and, while power lasts, adjust the approach. The same choice may disappear if you wait. <span class="src">AFH 18</span></p>
<p><strong>Could flight continue?</strong> If continuing is possible but unwise, a planned landing is a [[precautionary landing|Precautionary landing]]. When you can no longer keep flying and must land immediately, it’s a [[forced landing|Forced landing]]. Either can happen at an airport or away from one. Either on water is also a [[ditching|Ditching]]. <span class="src">AFH 18</span></p>
<p><strong>Recognize the trap.</strong> A pilot focused on a restart can forget airspeed. A pilot determined to save the airplane can pass up a reachable field for a distant runway. After a power loss in cruise, fly the airplane, establish the prescribed glide and choose a landing area promptly. Use the checklist as time permits. <span class="src">AFH 18 · C172S POH 3</span></p>`,
      body2: `<p><strong>What if the pilot can’t help?</strong> On some airplanes an [[airframe parachute|Airframe parachute]] can bring the airplane down under a canopy. An equipped airplane with [[Emergency Autoland]] may be able to select an airport, communicate and land. Both depend on the specific installation and its limits. <span class="src">ACS PA.IX.D</span></p>
<p>Our training Skyhawk has neither system. An ordinary autopilot can’t do the job of Emergency Autoland. Before flight, show passengers what is actually installed, how to call for help, how to secure their restraints and how to get out. <span class="src">ACS PA.IX.D</span></p>`,
      viz: [{type:"landing-choice"},{type:"worked",opts:{example:"gl9/kinds"}}],
      kdr: { k: "Forced vs precautionary landing; psychological hazards.", d: "Accept the emergency early and act while options remain.", r: "Wishful thinking that turns a precautionary landing into a forced one.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.D.K4", "PA.IX.D.K5", "PA.IX.D.R2", "PA.IX.D.R3"] } },
    { id: "safety", label: "Basic safety concepts · AFH 18", title: "Surviving a crash landing",
      body: `<p>Two identical airplanes touch down at the same airspeed. One faces a headwind and the other has a tailwind. Which has more energy to lose against the ground? <span class="src">AFH 18</span></p>
<p><strong>Speed matters twice.</strong> At a given mass, horizontal [[kinetic energy|Kinetic energy]] grows with the square of groundspeed. The tailwind airplane travels faster over the ground. Double the groundspeed and you have four times the energy to dissipate. <span class="src">AFH 18</span></p>
<p>Protect airspeed and control the descent. A headwind helps when the approach, slope and surface permit. Arrive at the lowest controllable speed for the conditions, with the wings level and the sink rate under control. Pulling up early to slow down can leave you stalled above the surface. <span class="src">AFH 18</span></p>`,
      viz: { type: "crashenergy" },
      body2: `<p><strong>Protect the people.</strong> Tighten belts and shoulder harnesses. The cabin needs to stay intact. Wings and landing gear can take damage as they absorb energy. A clear path to touchdown is valuable even if the field ahead is rough. Striking an obstacle at flying speed can be much worse than reaching it near the end of the slide. <span class="src">AFH 18</span></p>
<p><strong>Plan for the wait.</strong> If help took 48 to 72 hours, what would each person need? Pack accessible water, clothing for the terrain below, shelter, first aid and a way to signal. Include survival equipment in the loading calculation and brief everyone on its location. <span class="src">ACS PA.IX.D</span></p>`,
      kdr: { k: "Energy, deceleration, attitude and sink-rate control, terrain selection.", d: "Pick an area, then a spot; touch down at minimum controllable speed, wings level.", r: "Stretching the glide; steep turns near the ground.", codes: ["PA.IX.B.K3", "PA.IX.B.K4", "PA.IX.D.R1"] } },
    { id: "terrain", label: "Terrain types · AFH 18", title: "Emergency landing terrain",
      body: `<p>From altitude, choose a general area in reach, then narrow it to a landing site. In a steady glide, a headwind reduces the distance you can cover over the ground. At the edge of that range you have no height left for obstacles, turns or setting up to land. <span class="src">AFH 18</span></p>
<p><strong>Leave room to land.</strong> Compare wind, field dimensions, slope and the whole approach. A small clearing can be within reach yet require a dive over trees. An apparently empty road may have wires. Avoid chasing a succession of better-looking fields. <span class="src">AFH 18</span></p>`,
      body2: `<p><strong>Reassess the approach.</strong> Look for people, traffic, poles and obstructions. A pair of poles can reveal a wire you can’t see. If you discover a hazard, adjust the touchdown point or select a safer reachable area while you still have height. Never stretch the glide. <span class="src">AFH 18</span></p>
<p><strong>If only trees are available,</strong> low, dense crowns can reduce the drop through the branches. The FAA describes a controlled, slow, nose-high landing into wind in normal landing configuration. Aim for both wings and the belly to meet the crowns together. Avoid heavy trunks. <span class="src">AFH 18</span></p>
<p><strong>Glassy water or smooth snow</strong> can hide height cues. For ditching, account for wind and swells and use the airplane’s procedure. Brief impact and evacuation. Get flotation ready and keep inflatable vests uninflated until clear of the cabin. The airplane may sink. <span class="src">AFH 18 · C172S POH 3</span></p>
<p>Before departure, make sure survival gear is accessible. Would you still have shelter, drinking water and a way to signal if you couldn’t reach the baggage compartment? <span class="src">ACS PA.IX.D</span></p>${CFI}`,
      viz: [{type:"experiment",opts:{id:"glide"}},{type:"worked",opts:{example:"gl9/terrain"}}],
      kdr: { k: "Emergency landing techniques for confined areas, trees, water and snow.", d: "Use the terrain to absorb energy; keep the cabin intact.", r: "Steep approach into a confined spot; power lines along roads.", codes: ["PA.IX.B.K3", "PA.IX.D.K3c", "PA.IX.B.R2", "PA.IX.B.R3", "PA.IX.D.K3a", "PA.IX.D.K3b"] } },
    { id: "eft", label: "Engine failure after takeoff · AFH 18", title: "Engine failure after takeoff",
      body: `<p>You lift off and the engine quits. The nose is still up for the climb. With thrust gone, speed can disappear in seconds. <strong>Lower the nose promptly</strong> to establish the glide and protect airspeed. Pick a reachable landing area ahead, with only the small changes in direction needed to avoid hazards. <span class="src">AFH 18</span></p>
<p><strong>Brief both sides of liftoff.</strong> On the takeoff roll, close the throttle and stop under control. For a failure immediately after takeoff, the example Skyhawk 172S handbook calls for 70 KIAS with flaps up or 65 KIAS with flaps down and a landing straight ahead. Check the procedure for your airplane before lining up. <span class="src">C172S POH 3</span></p>
<p>Once you have the glide, each second still costs height. Troubleshooting and radio calls come after control and a place to land, and only if time allows. <span class="src">AFH 18</span></p>`,
      body2: `<p><strong>The turn back</strong> has two separate problems. Even a perfect half circle leaves you flying parallel to the runway, well off to one side. And the turn itself uses height. In the FAA example, the engine quits at 300 ft [[AGL]]. At a steady 1,000 ft/min down, that height would last just 18 seconds. <span class="src">AFH 18</span></p>
<p>Pulling harder to tighten the turn increases load factor and stall speed. An [[accelerated stall|Accelerated stall]] this low can leave no room to recover. If you departed into wind, returning in the opposite direction also means landing with a tailwind. <span class="src">AFH 18</span></p>
<p>The FAA considers a low-altitude [[turnback|Turnback]] an unacceptable risk for student pilots. Brief landing areas ahead with your instructor before takeoff. Terrain, wind and aircraft performance all change the options. <span class="src">AFH 18</span></p>${CFI}`,
      viz: [{type:"experiment",opts:{id:"escape"}},{type:"turn-cost"}],
      kdr: { k: "Engine failure during and after takeoff; why the turn back fails.", d: "Brief the plan before every takeoff; pitch for glide immediately.", r: "Low-altitude turns, stall and spin.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.B.K2c"] } },
    { id: "descent", label: "Emergency descent · AFH 18", title: "Emergency descent",
      body: `<p>A descent rate of 2,000 ft/min could cost you all the height above a ridge in 30 seconds. The first question is <strong>how much room can I use?</strong> An uncontrolled fire or sudden depressurization may demand a rapid descent. Fly the airplane, use the applicable checklist and check below for traffic, obstacles and landing options.</p>
<p>In a <strong>simulated</strong> emergency descent the handbook describes an initial 30–45° bank to maintain positive loading and help clear the area. Follow the airplane’s procedure for power, propeller, configuration and speed. End the exercise once stabilized. A long idle descent can cool a piston engine excessively. <span class="src">AFH 18</span></p>
<p>Watch the altitude and descent rate against terrain ahead. Cross-check attitude and airspeed. Respect [[VNE]], the applicable [[VFE]] with flaps extended and [[VLE]] with retractable gear down. Account for turbulence and the applicable maneuvering speed. Begin recovery with room for the airplane to respond. <span class="src">AFH 18</span></p>${CFI}`,
      viz: { type: "worked", opts: { example: "gl9/descent" } },
      kdr: { k: "Situations that need an emergency descent; configuration and airspeed limits.", d: "Brief the specific procedure, check below and choose a recovery altitude.", r: "Exceeding V<sub>NE</sub> or V<sub>FE</sub>; recovering too low.", codes: ["PA.IX.A.K1", "PA.IX.A.K2", "PA.IX.A.K3", "PA.IX.A.K4", "PA.IX.A.R1", "PA.IX.A.R2", "PA.IX.A.R3", "PA.IX.A.R4"] } },
    { id: "fire", label: "Fires · AFH 18 · C172S POH 3", title: "Engine, electrical and cabin fires",
      body: `<p><strong>Where is the heat coming from?</strong> Keep control, use the applicable fire checklist immediately and get on the ground as soon as possible. These clues help you choose the procedure. The panel matters.</p>
<p><strong>Engine fire in flight.</strong> Thick black smoke can suggest an oil fire, bright orange flames a fuel fire. Act immediately. A cowling can hide a fire that’s still burning. The round-gauge 172S procedure cuts off mixture and fuel, then switches off the pump and master. Cabin heat and air go off except for the overhead vents. Establish 100 KIAS. If fire persists, follow the handbook’s guidance on increasing glide speed within limits. Make a forced landing. Never attempt a restart after an engine fire. <span class="src">172SIM §3 · AFH 18</span></p>
<p><strong>Electrical fire.</strong> Burning insulation or smoke at the panel suggests a circuit is heating up. A standby battery can still feed that circuit. The Nav III example switches off standby first, then master, closes vents, heat and air, and uses the extinguisher if available. Follow the remaining switch sequence. Leave tripped breakers out. Restore essential power only as directed after the fire is out. <span class="src">172SPHBUS §3</span></p>
<p><strong>Cabin fire.</strong> For smoldering fabric in the round-gauge 172S, turn the master off, close vents, cabin air and heat to reduce drafts and use the extinguisher. Once certain the fire is out, ventilate. Close vents immediately if they make smoke worse. Land as soon as possible. <span class="src">172SIM §3</span></p>`,
      viz: { type: "emergflow", opts: { set: "fire" } },
      body2: `<p class="note">On preflight, find the extinguisher, check its condition and practice reaching its release with the belt fastened. Compare the fire checklists in your airplane. Which ones call for closing the vents?</p>${CFI}`,
      kdr: { k: "Causes and remedies for smoke or fire.", d: "Identify the type of fire, cut off its fuel or power, land.", r: "Opening vents too early; restarting after an engine fire.", codes: ["PA.IX.C.K3", "PA.IX.D.K2"] } },
    { id: "ctrl", label: "Flight control malfunctions · AFH 18", title: "Flap and elevator failures",
      body: `<p>You select flaps on final. The nose looks higher than usual, or the airplane suddenly rolls. Those are different clues.</p>
<p><strong>Both flaps stay up.</strong> Less drag and possibly a higher approach speed can mean more float. Recheck landing performance. The handbook warns that a no-flap landing may need about 50% more runway. Allow room for a shallower approach, expect a higher nose attitude and guard against excess speed and a tail strike. <span class="src">AFH 18</span></p>
<p><strong>[[Asymmetric flap extension]].</strong> Extra lift on the right can drop the left wing. Added drag on the right can pull the nose right. Use aileron against the roll and rudder against the yaw. You may need nearly all your roll control. Avoid a crosswind from the deployed side. The handbook calls for higher approach speed, a restrained flare and a safe margin above the flaps-up stall speed through touchdown. <span class="src">AFH 18</span></p>
<p>The handbook calls this emergency “split flaps.” In a lesson on wing design, a [[split flap|Split flap]] describes how one flap is built.</p>`,
      viz: [{ type: "emergflow", opts: { set: "ctrl" } }, { type: "worked", opts: { example: "gl9/ctrl" } }],
      body2: `<h3>Can the elevator still move?</h3>
<p>In the handbook’s two-cable example, a broken <strong>up cable</strong> means pulling back has no effect. Nose-up trim supplies the missing tendency. The pilot can push to lower the nose and ease that pressure to raise it. With the <strong>down cable</strong> broken, the example uses nose-down trim and varying back pressure. <span class="src">AFH 18</span></p>
<p>If the linkage disconnects completely, air loads on a working [[trim tab|Trim tab]] can still move a free elevator. With a <strong>jammed elevator</strong>, the tab cannot move the surface. Only limited pitch changes may be possible through power and configuration. Get help and use the specific procedure. <span class="src">AFH 18</span></p>
<p>The round-gauge 172S example with working trim starts at about 65 KIAS in level flight with flaps at 20°. Control the glide angle with power. Reducing power in the flare tends to lower the nose, so the procedure then coordinates nose-up trim and power for touchdown. <span class="src">172SIM §3</span></p>${CFI}`,
      kdr: { k: "Flap malfunctions; inoperative or disconnected elevator; trim as a backup.", d: "Recognize uneven flap deployment and distinguish a cable failure from a jam.", r: "Running out of roll control with a crosswind on the deployed side.", codes: ["PA.IX.C.K2e", "PA.IX.C.K2f"] } },
    { id: "gear", label: "Landing gear · AFH 18 · C172S POH 3", title: "Landing gear problems",
      body: `<p>The 172S has fixed gear. Even so, one damaged tire can change how the airplane tracks on the runway. More drag on one side can pull you toward that side as the wheel takes weight.</p>
<p><strong>Flat main tire.</strong> In the 172S example, fly a normal approach with 30° of flaps. Touch down on the good main tire first. Keep the flat tire off with aileron as long as possible. Use the brake on the good wheel as needed for directional control. <span class="src">172SIM §3</span></p>
<p><strong>Flat nose tire.</strong> Fly a normal approach with flaps as needed. Land on the mains. Use elevator to hold the nosewheel off as long as possible. Once it touches, the procedure calls for full up elevator as you slow to a stop. <span class="src">172SIM §3</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/gear" } },
      body2: `<p><strong>What if a leg won’t extend?</strong> On a retractable airplane, use the normal and alternate procedures. Request emergency services and choose an airport with rescue facilities if possible. A smooth, hard runway can reduce damage compared with rough grass, though sparks are a fire risk. <span class="src">AFH 18</span></p>
<p>If one main stays up, the airplane can veer sharply toward that side as the wing touches. How long the wing can stay up, the room available either side and the option of retracting all gear matter. Follow that airplane’s handbook. <span class="src">AFH 18</span></p>${CFI}`,
      kdr: { k: "Landing gear malfunctions and flat tires.", d: "Keep weight off the failed side as long as possible.", r: "Braking hard on a flat tire; landing without rescue support available.", codes: ["PA.IX.C.K2e"] } },
    { id: "systems", label: "System malfunctions · AFH 18", title: "Electrical, pitot-static, engine gauges",
      body: `<p><strong>Low voltage and a discharge.</strong> The battery may be carrying the load. Use the correct checklist, conserve power as directed, communicate while able and plan to land promptly. Equipment and battery condition determine what remains available. Changes in current can also affect compass deviation. Check the aircraft’s guidance. <span class="src">AFH 18 · PHAK 8 · POH 3</span></p>
<p><strong>Static blockage.</strong> In a descent, outside pressure rises. Lower pressure trapped in the static line can leave the altimeter reading high. The airspeed indicator subtracts too little static pressure from pitot pressure, so it reads fast. With a partial blockage the indications can lag. In the 172S, use the alternate static source as directed and check the Section 5 corrections. In the round-gauge example, with windows closed and within the normal operating range, the change can be up to 4 knots and 30 ft. Backup instruments may share the same ports. <span class="src">PHAK 8 · AFH 18</span></p>
<p><strong>Low oil pressure.</strong> In the training 172S, normal oil temperature leaves several possible causes, including a faulty indication. Land at the nearest airport to investigate. A total loss of pressure with rising temperature warns that the engine may fail soon. Follow the POH immediately. Reduce power, pick a suitable forced-landing site and use only the power needed to reach it. <span class="src">C172S POH Sec 3 · AFH 18</span></p>`,
      viz: [{ type: "emergflow", opts: { set: "sys" } }, { type: "worked", opts: { example: "gl9/systems" } }],
      body2: CFI + `<h3>Is the display telling the whole story?</h3><p><strong>Look beyond the warning.</strong> A failed system can leave you slow, off course or losing height while you troubleshoot. Cross-check the flight path first. On an oxygen-equipped airplane, an empty supply or failed flow at altitude calls for immediate attention to oxygen and a safe descent as appropriate. Use the installed equipment procedure. <span class="src">PHAK 7, 17 · ACS PA.IX.C</span></p>
<p><strong>Blank screen or bad data?</strong> Keep the airplane under control. In visual conditions use the real horizon and check independent standby instruments. Follow the aircraft’s checklist. Some installations can move essential information to the other display in <strong>reversionary mode</strong>. Two screens can share one failed sensor. Check the source before trusting a value. Stay in visual conditions, seek help early and plan a safe landing. <span class="src">Instrument Flying Handbook 11 · Aircraft flight manual</span></p>`,
      kdr: { k: "Electrical, pitot-static and engine-indication malfunctions.", d: "Keep control, check independent indications and follow the applicable aircraft checklist.", r: "Running the battery flat; trusting one failed instrument.", codes: ["PA.IX.C.K2a", "PA.IX.C.K2c", "PA.IX.C.K2d", "PA.I.G.K2", "PA.IX.C.K4", "PA.IX.C.R3"] } },
    { id: "door", label: "Door opening in flight · AFH 18", title: "Door opening in flight",
      body: `<p>A door pops open just after liftoff. <strong>Look outside and check the flight path first.</strong> Noise and airflow can startle you into reaching for the latch or turning back abruptly.</p>
<p>In a typical light trainer the door may settle partly closed. It can still make noise, buffet or produce a small roll or yaw. With normal handling, <strong>stay strapped in and continue the climb.</strong> The FAA’s general advice is to fly a normal pattern, land as soon as practicable and close the door on the ground. <span class="src">AFH 18</span></p>
<p><strong>What does your airplane allow?</strong> In the example 172S, an improperly closed door opening in flight doesn’t by itself require a landing. The handbook describes securing it in stable, trimmed flight. Check your own handbook. No latch deserves your attention during a low climb. <span class="src">172SIM §7</span></p>
<p><strong>What if the controls feel wrong?</strong> Treat a loss of control response, damage or a new obstacle as a separate hazard. Watch the horizon and airspeed, keep flying and get help as the workload allows. Tell passengers to stay secured and leave the door alone. <span class="src">AFH 18</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/door" } },
      kdr: { k: "Inadvertent door or window opening.", d: "Fly first. Keep everyone secured and use the aircraft’s door procedure.", r: "Distraction and loss of control.", codes: ["PA.IX.C.K5"] } },
    { id: "imc", label: "Inadvertent IMC · AFH 18 · AIM 6-2", title: "Inadvertent flight into IMC",
      body: `<p>It’s getting dark over water. The airport still reports good visibility, but you can no longer tell which way is up by looking outside. For a VFR pilot, losing reliable visual references is an <strong>emergency</strong>. Treat it as inadvertent instrument conditions even if you never entered a cloud.</p>
<p><strong>Fly first.</strong> Trust your instruments. Use the attitude indicator to level the wings, cross-check pitch and airspeed, trim and make small corrections. Don’t chase sensations or dive to look for the ground.</p>
<p><strong>Get help early.</strong> Tell ATC you’re a VFR pilot in difficulty. Declare the emergency. Give your altitude, position if known, instrument experience and equipment. Ask for help reaching visual conditions. Speak up if you can’t follow an instruction safely. <span class="src">AFH 18 · AIM 6-2-1, 6-3</span></p>
<h3>How small is a small correction?</h3><p>For a pilot with limited instrument experience, the AFH describes fingertip pressure, pitch changes within one bar width and, if a turn is needed, the shallowest practical bank up to 10°. Avoid turning while climbing or descending. For a necessary descent with safe terrain clearance it describes at most 500 fpm. <span class="src">AFH 18</span></p><p>Practice under the hood with your instructor. In visual flight, turn back or divert while you can still see a safe way out.</p><a href="#/lesson/fl11/t180">Explore a turn by instruments →</a>`,
      viz: { type: "emergflow", opts: { set: "imc" } },
      kdr: { k: "Procedures to regain VMC after inadvertent IMC.", d: "Wings level on the attitude indicator; gentle turns; get ATC help.", r: "Spatial disorientation; graveyard spiral.", codes: ["PA.VIII.E.K3", "PA.VIII.A.R1", "PA.VIII.A.R2"] } },
    { id: "help", label: "Getting help · AIM 6-1 to 6-3 · 14 CFR 91.3", title: "Mayday, Pan-Pan, 7700",
      first: { more: "Make the call while you still have options", text: `Your engine has stopped. You’ve set up the glide and chosen a landing field. Before reaching for a radio knob, check who’s already listening. <strong>What would you say first?</strong>` },
      body: `<p>If you’re unsure of your position, fuel endurance or weather, ask for help early. Use your current ATC frequency when possible. Try <strong>121.5 MHz</strong> if needed. Fly the airplane throughout the call.</p>
<p><strong>Distress.</strong> Use [[MAYDAY]] for serious or imminent danger requiring immediate assistance. Distress takes priority over all other traffic. Other stations should keep the frequency clear for help.</p>
<p><strong>Urgency.</strong> Use [[PAN-PAN]] when safety is in question but you don’t yet need immediate assistance. Urgency has priority over routine calls. Repeat either signal three times if possible. <span class="src">AIM 6-1, 6-3</span></p>
<p><strong>Keep it useful.</strong> Address the station, identify your aircraft and type and state the problem. Add weather, intentions, help needed, position, heading, altitude, fuel in minutes and people aboard as able. If lost, give your last known position, time and heading since then. A short, clear first call beats waiting for every detail. <span class="src">AIM 6-3-2</span></p>
<p><strong>Check the [[transponder|Transponder]].</strong> In contact with ATC, keep the current code and altitude reporting unless directed otherwise. If you can’t immediately establish contact, squawk <strong>7700</strong> with [[Mode C]] if equipped. The ALT indication in the example means altitude reporting is on. <span class="src">AIM 6-2-2, 6-3-2</span></p>
<p>In an in-flight emergency requiring immediate action, the pilot in command can deviate from Part 91 rules to the extent necessary. Submit a written report of that deviation if requested by the FAA Administrator. <span class="src">14 CFR 91.3</span></p>`,
      viz: { type: "worked", opts: { example: "gl9/help" } },
      body2: `<h3>How rescuers can find you</h3><p><strong>Emergency locator transmitter ([[ELT]]).</strong> A crash may activate it. Know the installed controls and check for activation when safe. Register a 406 MHz beacon with NOAA. Satellites detect 406 MHz distress signals. They no longer monitor 121.5 or 243 MHz. Rescuers can use 121.5 MHz for homing. Report accidental activation promptly. <span class="src">AIM 6-2</span></p>
<p><strong>Testing on the ground.</strong> Follow the manufacturer’s instructions. Use a shielded setting whenever possible. For a digital 406 MHz unit, use only its specified test procedure. For an analog 121.5/243 MHz unit, use the first five minutes after the hour and no more than three audible sweeps. Coordinate any exception with the nearest FAA tower. No airborne tests. <span class="src">AIM 6-2</span></p>
<p>Inspect a required ELT within 12 calendar months of the last inspection. Replace or recharge its battery after <strong>more than one cumulative hour</strong> of transmitter use or when half the specified useful life or life of charge has elapsed. Check the rule for special battery types. <span class="src">14 CFR 91.207(c)–(d)</span></p>`,
      kdr: { k: "ELTs and ATC services to aircraft in distress.", d: "Declare early; Mayday or Pan-Pan, 121.5, 7700.", r: "Reluctance to declare an emergency.", codes: ["PA.IX.B.K5", "PA.IX.B.K6", "PA.IX.D.K1"] } },
    { id: "scn", label: "Flight decisions", title: "When something fails",
      body: `<p>Choose the first thing that needs your attention, then make a landing plan as the situation develops.</p>`,
      viz: { type: "scenario", opts: { set: "gl9" } },
      kdr: { k: "Engine failure, electrical fire and alternator failure.", d: "Keep control, take the immediate actions, confirm with the checklist and communicate as workload permits.", r: "Fixation, delay and pressing on after a failure.", codes: ["PA.IX.B.R1", "PA.IX.B.R6", "PA.IX.C.R1", "PA.III.A.R2", "PA.I.G.R2"] } },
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
    question: "Why can a VFR pilot lose control in clear air over dark water?",
    why: "Visibility can be good while sky and water merge. Without a horizon a shallow bank can go unnoticed and become a descending turn.",
    change: "The town lights fade and your body says you’re level. A reliable attitude indicator shows a bank. What do you trust?",
    answer: "Use the instrument to level the wings and cross-check pitch and airspeed. Treat the loss of reliable visual references as an emergency. Ask ATC for help as soon as able.",
    find: "VFR into IMC, no visible horizon, dark water, wings level, spatial disorientation",
    source: "AFH Ch 18 · AIM 6-2",
  },
  "help": {
    question: "Why might a pilot in distress keep an assigned transponder code?",
    why: "An established contact already connects the aircraft and controller. An unnecessary code or frequency change can disrupt that link.",
    change: "Now you’re in distress, starting on 1200 and unable to establish immediate contact. What changes?",
    answer: "Squawk 7700 with altitude reporting if equipped. Keep trying to get help, using 121.5 MHz if necessary. Stay in control and give the essential details first.",
    find: "7700 or assigned code, Mayday Pan Pan, distress, urgency, 121.5, emergency frequency, transponder",
    source: "AIM 6-3-2",
  },
  "descent": {
    question: "Why can a safe recovery altitude over the valley be too low over the ridge?",
    why: "The altimeter gives altitude above a reference level. It can’t show rising terrain eating into your recovery space. A descent also takes time to arrest.",
    change: "Your indicated altitude is 6,500 ft. Terrain rises from 2,500 to 5,500 ft. What happens to the room below?",
    answer: "Height above terrain shrinks from 4,000 to 1,000 ft. Check terrain along the path and start recovery with a margin for the airplane’s response.",
    find: "emergency descent recovery altitude, terrain clearance, MSL vs AGL, pressure loss",
    source: "AFH Ch 18",
  },
  "fire": {
    initial: {case:"Panel"},
    question: "Why might switching off the master leave an electrical fire energized?",
    why: "A second battery may still be connected to essential circuits. The power sources and switch sequence depend on the installation.",
    change: "You smell burning insulation. The airplane has the example Nav III panel. Which electrical sources does the checklist isolate first?",
    answer: "The standby battery, then the master. Use that aircraft’s complete electrical fire procedure. Avoid drafts and ventilate only after the fire is out.",
    find: "electrical smoke, standby battery fire, cabin vents, burning insulation, engine fire",
    source: "C172S POH §3 · AFH Ch 18",
  },
  "ctrl": {
    initial: {case:"Uneven flaps"},
    question: "Why can the nose turn one way while a wing drops the other way?",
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
    initial: {case:"Static source"},
    question: "Why would a restricted static line make you appear high and fast in a descent?",
    why: "Outside pressure rises as you descend. Pressure in a restricted line can lag low. That means too much indicated altitude and too large a difference between pitot and static pressure.",
    change: "The same line now lags during a climb. How do the errors change?",
    answer: "Static pressure in the line lags high as outside pressure falls. Altitude and indicated airspeed can both read low. Maintain control and use the applicable procedure.",
    find: "high and fast, static source blockage, pressure instruments disagree, alternate static source",
    source: "PHAK Ch 8 · AFH Ch 18",
  },
  "systems/2": {
    initial: 1,
    question: "Both screens are lit. Why are both artificial horizons missing?",
    why: "If just one screen goes dark, the other may still show usable data. Here both screens work, but both lost the same attitude source. Moving that display won’t bring the horizon back. Compare the view outside with an independent standby instrument.",
    change: "A standby airspeed indicator has its own dial but shares a blocked pitot inlet with the primary system. Is it independent for this fault?",
    answer: "No. A second instrument may share the same pressure source. Check the actual system diagram and compare independent attitude and power information.",
    find: "reversionary mode, shared pitot, display failure, redundant instruments, air data computer, both attitude displays red X, shared AHRS, wrong airspeed",
    source: "Instrument Flying Handbook Ch 11 · PHAK Ch 8",
  },
  "kinds": {
    initial: {failure:1,surface:"airport"},
    question: "Can a landing on a runway still be forced?",
    why: "Yes. The reason for landing decides the urgency. If an engine failure makes continued flight impossible, reaching pavement does not make the landing precautionary.",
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
    question: "Why can the same indicated airspeed give two different impact energies?",
    why: "In the same air density, a tailwind increases groundspeed for the same true airspeed. The horizontal energy to lose on the ground grows with groundspeed squared.",
    change: "One airplane touches down at 60 kt groundspeed. Another of equal mass touches down at 90 kt. How much more horizontal energy does it carry?",
    answer: "The speed ratio is 1.5. Square it and you get 2.25 times as much energy. Preserve the required flying speed and consider wind in site selection.",
    find: "kinetic energy, speed squared, impact, stopping distance, deceleration",
    source: "AFH 18",
  },
  "terrain": {
    question: "Why can a field within best glide range still be unusable?",
    why: "The estimate can use every foot of height just to reach the field. You also need a path clear of obstacles and space to set up, touch down and stop.",
    change: "You have three minutes in a glide at 70 kt true airspeed. A field is 3 NM ahead into a 20 kt headwind. What is left on arrival?",
    answer: "Groundspeed is 50 kt, so three minutes covers 2.5 NM. You would run out of height half a mile short even before allowing for setup.",
    find: "glide distance, headwind, forced landing field, landing site, best glide range",
    source: "AFH 18",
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
    question: "Why lower the nose while already close to the ground?",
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
