// GL2 lesson text
export default {
  sections: [
    { id: "primary", label: "Primary controls · PHAK 6", title: "Primary flight controls and the axes",
      first: { more: "How the linkages work", text: `Turn the yoke right. Look at the trailing edges from behind. Which wing will lift, and why might the nose initially swing the other way?` },
      body: `<p>Trace each input through the cables and linkages on this 172S. A pilot can feel some of the air loads at the controls. Each motion starts around a different axis.</p>
<h3>Roll about the nose-to-tail axis</h3>
<p><strong>Ailerons</strong> move in opposite directions. Turn the [[yoke]] right. The right aileron rises and the right wing makes less lift. The left aileron drops, increasing lift on the left wing. The airplane starts to bank right.</p>
<p>That extra lift on the rising left wing brings extra [[induced drag]]. It pulls the nose left during the roll to the right. This is [[adverse yaw]]. At low airspeed, larger control deflections can make it more pronounced. <span class="src">PHAK 6</span></p>
<h3>Yaw about the vertical axis</h3>
<p>Right pedal moves the [[rudder]] right. The air pushes the tail left and the nose yaws right. Use enough rudder to counter the unwanted yaw as you roll. Adjust as you neutralize the ailerons. In coordinated flight the slip/skid ball stays centered. <span class="src">PHAK 6, 8</span></p>
<h3>Pitch about the wingtip-to-wingtip axis</h3>
<p>Pull back on the yoke. The [[elevator]] trailing edge rises. The air pushes the tail down and the nose pitches up. If the flight path initially stays the same, the wing’s [[angle of attack]] increases.</p>`,
      viz: [{ type: "controls", opts: { mode: "primary" } }, { type: "experiment", opts: { id: "aileron" } }],
      body2: `<h3>Why does one aileron move farther?</h3>
<p>Watch the trailing edges during a control check. Some airplanes use [[differential ailerons]]. The one going up travels farther than the one going down. With [[Frise ailerons]], the nose of the raised aileron sticks out below the wing. Both designs add drag on the descending wing to reduce adverse yaw. You may still need rudder to stay coordinated.</p>
<p>Elsewhere you may see [[flaperons]], which lower together as flaps and move differentially for roll. And in a [[fly-by-wire]] system the pilot’s commands reach the actuators as electrical signals. Always check the correct direction and range of travel for the airplane you’re flying. <span class="src">PHAK 6-2–6-5 · 6-12</span></p>
<p><strong>Is unequal movement a defect?</strong> In a conventional trainer, turn the yoke right. The right aileron’s trailing edge rises and the left descends. Different distances can be intentional. Confirm full, free and correct travel against the aircraft guidance. Reversed, binding or unexpected motion calls for a stop and investigation before flight.</p><details class="worked"><summary>What changes in a powered control system?</summary><p>Cables or rods can move a valve, with hydraulic pressure supplying most of the force. Artificial feel may help the pilot sense the load. Some designs link aileron and rudder inputs. Never infer available control or backup modes from the way another airplane works. <span class="src">PHAK 6 · AFH 2</span></p></details>`,
      kdr: { k: "As a roll starts, extra drag on the rising wing can yaw the nose opposite the roll.", d: "Draw the 172S from behind. For a left roll, mark each aileron’s movement and the direction of adverse yaw.", r: "Reversed ailerons can still move freely. Check direction as well as full travel before flight.", codes: ["PA.I.G.K1a"] } },
    { id: "secondary", label: "Trim and flaps · PHAK 6", title: "How a small tab relieves pressure",
      first: { more: "What trim changes", text: `Once you’re holding the attitude you want, trim helps relieve the pressure on the yoke. Watch the small <strong>trim tab</strong> on the elevator.` },
      body: `<p>Fly the desired attitude and airspeed with the primary controls and power. If you keep having to pull back, hold that pressure and add a little nose-up trim. As the force eases, relax your hand. Check the attitude and speed again. <span class="src">AFH 3</span></p>
<p>The [[trim tab]] sits far behind the elevator hinge. Even a small force out there can produce a useful turning moment. On the 172S the trim wheel mechanically moves the tab. In still air on the ground, look for the tab to move relative to the elevator.</p>
<h3>Why tab up tends to pitch the nose down</h3>
<p>Roll the trim wheel forward in this airplane. The tab points up. In flight, air pushes down on the raised tab, tending to rotate the free elevator down. As the elevator moves down, the tail tends to rise and the nose pitches down.</p>
<p>Roll the wheel aft and the sequence reverses. The tab moves down and the air helps hold the elevator up. This relieves back pressure. If you’re already holding the right attitude, the change you want to feel is <strong>less effort</strong>, with the nose staying where you put it. <span class="src">PHAK 6 · POH 7</span></p>
<h3>Why check trim again after changing flaps?</h3>
<p>[[Flaps]] change the airflow and pitching forces. Hold the attitude as they move and trim again when stable. At the same airspeed and angle of attack, landing flaps usually add lift and drag. The higher maximum lift allows a lower stall speed. The extra drag lets you descend more steeply without speeding up.</p>
<p>This example 172S uses electric single-slot flaps. On a normal approach, the checklist calls for <strong>below 110 KIAS</strong> to select 10° and <strong>below 85 KIAS</strong> to select 20° or 30°. The takeoff range is 0° to 10°. Check the limits and procedures for your airplane. <span class="src">C172S POH 2, 4, 7</span></p>`,
      viz: { type: "controls", opts: { mode: "secondary" } },
      kdr: { k: "Air pushing on the 172S trim tab helps hold the elevator where you need it, easing yoke pressure.", d: "Picture the 172S trim tab angled down. Which way does the free elevator tend to move in flight?", r: "Trimming during a flap change can leave you holding pressure again once the airplane settles. Recheck attitude and speed.", codes: ["PA.I.G.K1b"] } },
    { id: "engine", label: "Powerplant · PHAK 7", title: "Two turns for one power stroke",
      first: { more: "Follow the power stroke", text: `In this drawing, the piston moves down twice. On <strong>intake</strong> the crankshaft pulls it away from the cylinder head and a fresh fuel-air mixture flows in. On <strong>power</strong> expanding gas pushes it the same way and turns the crankshaft. Watch the intake valve on those two strokes.` },
      body: `<p>The 172S uses a Lycoming IO-360-L2A [[reciprocating engine]]. Its four horizontally opposed, air-cooled cylinders use fuel injection. The engine develops 180 hp at 2,700 RPM and drives a two-blade, fixed-pitch propeller. <span class="src">POH 1, 7</span></p>
<p>Each [[cylinder]] completes one [[four-stroke cycle]] in two turns of the [[crankshaft]].</p>
<ol><li>On <strong>intake</strong> the piston moves away from the head, drawing in a fuel-air mixture through the [[intake valve]].</li>
<li>On <strong>compression</strong> the piston returns toward the head and squeezes the trapped mixture. At running speed the [[spark plugs|spark plug]] normally fire a little before the piston reaches the top. The flame takes time to spread.</li>
<li>On <strong>power</strong> expanding gas pushes the piston away from the head. The connecting rod turns that push into torque.</li>
<li>On <strong>exhaust</strong> the returning piston pushes burned gas out through the [[exhaust valve]].</li></ol>
<p>The cutaway simplifies valve timing. Real valves can open early and close late to keep the gases flowing, even overlapping briefly as exhaust gives way to intake. <span class="src">PHAK 7 · FAA Aviation Maintenance Technician Handbook, Powerplant 1</span></p>
<h3>What if a cylinder misses?</h3>
<p>With four cylinders firing in sequence, the crankshaft receives a push every half turn. Lose one and a gap opens up in that rhythm. Roughness tells you something has changed, but it takes more evidence to identify what.</p>
<p>Each of the two [[magnetos]] fires a plug in every cylinder. Losing one plug can leave another spark available in that cylinder. The next exercise lets you isolate each side on the ground. Stay clear of the propeller even with the key out. A broken ground wire can leave a magneto live.</p>
<p>Fuel and air matter too. As you climb, each cylinder can take in less oxygen. If fuel delivery doesn’t decrease in proportion, the mixture gets richer. Follow the POH for fuel grade, leaning and temperature limits. A mixture too lean for a high power setting can promote [[detonation]]. A hot spot can start [[preignition]]. <span class="src">PHAK 7</span></p>
<p>This injected engine has no carburetor to ice up. Its intake can still become obstructed. In a carbureted trainer, [[carburetor ice]] can cause a loss of power even on a warm day. Compare the two in the induction exercise.</p>
<details class="worked"><summary>Can a piston airplane take jet fuel?</summary><p>Only if the installation approves it. Some compression-ignition piston engines, including designs developed by Thielert, use approved jet fuels. A familiar airframe may have been converted. Check the fuel placard, engine and approved supplement before the truck connects.</p><p>Cylinder layout gives another clue to what you’re looking at. In-line cylinders run in a row, opposed banks face each other and a radial has cylinders around the crankshaft. Brake horsepower measures output at the shaft. Thrust horsepower describes useful propulsive work per second, so the propeller and forward speed matter too. <span class="src">PHAK 7</span></p></details>`,
      viz: { type: "engine4" },
      kdr: { k: "Each cylinder delivers one power stroke every two crankshaft turns. A missed stroke breaks the rhythm.", d: "Over two crankshaft turns, count the power strokes from all four cylinders of a healthy 172S.", r: "A magneto can still fire if you move the propeller with the key out. Stay clear of the propeller arc.", codes: ["PA.I.G.K1c"] } },
    { id: "fuel", label: "Fuel system · POH 7", title: "Follow the fuel from wing to cylinder",
      first: { more: "From the wing to the engine", text: `In the 172S, gravity carries fuel from the wing tanks through the selector toward the reservoir. Pumps supply pressure farther along the route.` },
      body: `<p>On this 172S, the two wing tanks hold 56 US gallons in all. Only 53 are usable. Follow the line in three stages. <span class="src">POH 7</span></p>
<ol><li><strong>Gravity.</strong> The tanks sit above the cabin. Fuel runs down through the selector to a reservoir. LEFT draws from the left tank alone. RIGHT draws from the right tank alone. BOTH opens both paths. A separate valve shuts fuel off. On this 172S, use BOTH for takeoff, climb and landing. Reserve single-tank operation in flight for level cruise. The next page shows why the fuel level matters, too.</li>
<li><strong>Pressure.</strong> Fuel passes through the [[auxiliary (electric) pump|auxiliary fuel pump]], shutoff valve and strainer to the [[engine-driven pump|engine-driven fuel pump]]. This pump supplies pressure for normal operation.</li>
<li><strong>Metering.</strong> The fuel/air control unit matches fuel flow to airflow and mixture setting. A distribution valve sends the metered fuel to four nozzles, one at each intake port.</li></ol>
<h3>Follow the air back in</h3>
<p>Tanks must be <strong>vented</strong> so air replaces the fuel you use. The right tank vents into the left. Look under the left wing near the strut for the outside vent. Both filler caps are also vented. If replacement air cannot enter, pressure in the tanks drops and fuel flow can stop. Check the vents on preflight. <span class="src">POH 7</span></p>
<p><strong>A sharp fuel flow drop just before power loss</strong> with adequate fuel can point to an engine-driven pump failure. Fly the airplane and follow the checklist. For this failure, the 172S handbook calls for the auxiliary pump ON immediately. If power returns, end the flight as soon as practical. If it does not, continue the engine failure procedure. <span class="src">POH 3, 4</span></p>`,
      viz: { type: "fuel3d" },
      body2: `<p><strong>How could an engine quit with fuel on board?</strong> Fuel exhaustion means the usable fuel is gone. Fuel starvation means it’s there but can’t reach the engine. A blocked vent system or a selector on an empty tank can do that. So can fuel system icing. Water in the fuel can freeze and restrict flow, even in a fuel-injected airplane. <span class="src">PHAK 7-25–7-28</span></p>
<p>This handbook lists 100LL (blue) and 100 (green) avgas. Sample every drain before flight and after refueling. Water settles below avgas, and a cup of clear liquid can be all water. Follow the full contamination procedure. Resolve any doubt about grade or contamination before engine start. <span class="src">POH 2, 4</span></p>
<p>Some trainers have a manual fuel primer to help with cold starts. After priming, check that it’s locked. An unlocked primer can feed extra fuel and make the engine run rough. <span class="src">PHAK 7-25</span></p>`,
      kdr: { k: "Gravity feeds the 172S reservoir. The engine-driven pump normally supplies pressure for fuel injection.", d: "Follow fuel from the left wing to one cylinder. Where does replacement air enter the tanks?", r: "Even full tanks can starve the engine if blocked vents keep air from replacing the fuel that leaves.", codes: ["PA.I.G.K1e"] } },
    { id: "elec", label: "Electrical · POH 7", title: "How the alternator and battery share the load",
      first: { more: "When the alternator stops contributing", text: `The alternator normally powers the equipment and charges the battery. If the alternator fails, the radio might still work. How can you tell which source is carrying the load?` },
      body: `<p>This 172S uses a 24-volt battery and a 28-volt [[DC|direct current]] system. The battery powers the starter. Once the engine turns the belt-driven [[alternator]] fast enough, its regulated voltage lets it supply equipment and push current back into the battery. <span class="src">PHAK 7 · POH 7</span></p>
<p>A [[bus bar]] distributes power. Radios, pitot heat and [[strobe lights]] add to the demand. [[Circuit breakers|circuit breaker]] protect wiring from excessive current. Resetting one can re-energize a fault. Leave a tripped breaker out in flight unless the approved procedure explicitly calls for a reset or safety of flight absolutely requires it. <span class="src"><a href="https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_120-80B.pdf#page=18" target="_blank" rel="noopener">FAA AC 120-80B § 17 ↗</a> · aircraft POH</span></p>
<p><strong>Why might the battery discharge during a long taxi?</strong> At idle, equipment such as lights and pitot heat can draw more than the charging system supplies. The battery makes up the difference. Many older airplanes use a DC [[generator]], especially limited at low engine speeds. An alternator generally does better at low RPM. It produces AC and converts it to DC for the bus. Compare Low-RPM taxi with Alternator failed in the diagram. <span class="src">PHAK 7-30 · POH 3, 7</span></p>
<h3>Where is the meter connected?</h3>
<p>This [[ammeter]] measures current at the battery. A positive indication means charge. A negative one means discharge. A reading near zero is quite possible with the alternator powering a busy panel and the battery fully charged. A [[loadmeter]] on the alternator side would still show output. <span class="src">PHAK 7</span></p>
<p>Look at the arrows. In the normal example the alternator supplies 12 amps. The loads take 10. That leaves 2 flowing into the battery. Now select <strong>Alternator failed</strong> and turn on the landing light. Where do its 5 amps come from?</p>
<h3>Compare the circumstances</h3>
<ul><li><strong>Taxi at idle.</strong> Heavy loads can briefly exceed available alternator output. Use the ground check in the handbook. Resolve any continuing warning before takeoff.</li>
<li><strong>Discharging in cruise.</strong> The radio might still work on the battery. Use the electrical failure checklist for that panel. Reduce demand as directed, communicate early and follow the landing guidance. Stored power is limited.</li>
<li><strong>High charge or voltage.</strong> If HIGH VOLTS appears in this G1000 172S Nav III, act immediately. The high-voltage checklist starts with <strong>[[MASTER switch]] (ALT only) OFF</strong>. Follow the rest of that checklist. Why might you see LOW VOLTS later? If [[overvoltage]] protection disconnects the alternator, the battery takes over. Use the procedure for your airplane and indication. <span class="src">C172S POH 3, 7 · AFH 18</span></li></ul>
<h3>What keeps working?</h3>
<p>On this piston trainer, magnetos generate their own ignition energy. Mechanical airspeed and altitude instruments still use air pressure. Electronic displays need power. In the Nav III example an armed, charged [[standby battery]] can power selected equipment on the essential bus. The [[avionics master]] controls only some power paths. The primary display can have power with both avionics switches off. Follow your starting checklist and check the standby battery as directed. Find the supported equipment on your own electrical diagram. A working screen gives no guarantee about the rest of the panel or how long it can last. <span class="src">PHAK 7, 8 · POH 7</span></p>`,
      viz: { type: "elecsys", after: "p:nth-of-type(4)" },
      kdr: { k: "A negative reading on this battery ammeter means the battery is supplying current to the airplane.", d: "At idle the alternator supplies 8 amps and the loads draw 10. What should the battery ammeter read?", r: "A radio still working on battery power can hide an alternator failure.", codes: ["PA.I.G.K1f", "PA.I.G.K2", "PA.I.G.R1"] } },
    { id: "pitot", label: "Pitot-static · PHAK 8", title: "Pitot-static system",
      first: { more: "One blockage, three clues", text: `The airspeed indicator compares pitot and static pressure. The altimeter and vertical speed indicator also rely on the static source.` },
      body: `<p>The [[pitot tube]] under the left wing senses total pressure. That includes the surrounding air pressure plus the effect of bringing the moving air to a stop. The [[static port]] on the fuselage samples the surrounding pressure. <span class="src">PHAK 8 · POH 7</span></p>
<p>In the [[airspeed indicator]], total pressure acts inside a diaphragm. Static pressure acts on the outside. More difference means more deflection and a higher speed reading. The [[altimeter]] uses static pressure to show altitude. The [[vertical speed indicator]] (VSI) uses its rate of change.</p>
<h3>Trap one pressure</h3>
<p>Start at 4,500 ft and 100 knots indicated. The top strip shows the reference flight. Amber on a dial readout flags a difference for this exercise. In the airplane you may get no warning.</p>
<ul><li><strong>Inlet blocked, drain open.</strong> Pressure escapes through the drain. The difference across the diaphragm falls toward zero. So does indicated airspeed.</li>
<li><strong>Inlet and drain blocked.</strong> Total pressure is trapped. Slowing down at the same altitude can leave the indication unchanged. A climb lowers static pressure and sends the speed needle up. You could be slowing down while the gauge tells you the opposite.</li>
<li><strong>Static blocked.</strong> The altimeter holds the blockage altitude and the VSI settles at zero. Above that altitude, the trapped pressure outside the airspeed diaphragm is too high. The needle reads low. Below the blockage altitude it reads high. What matters is where you are relative to the blockage altitude, even if you’ve reversed direction. <span class="src">PHAK 8</span></li></ul>`,
      viz: { type: "pitotstatic" },
      body2: `<p><strong>Alternate static.</strong> On this 172S the alternate source admits cabin air. Cabin pressure is usually a little lower. Altitude and airspeed can read high, and the VSI can briefly show a climb. Vent and window settings matter. Use the aircraft checklist and correction tables. [[Pitot heat]] warms the tube. It does not clear a blocked fuselage static port. <span class="src">PHAK 8 · POH 3, 5, 7</span></p>
<p><strong>What about a glass panel?</strong> One air data computer can compare the same two pressures for multiple screens. Trace the sources before treating two matching displays as independent evidence. <span class="src">PHAK 8</span></p>`,
      kdr: { k: "Airspeed, altitude and vertical speed all use static pressure. Only airspeed also needs pitot pressure.", d: "The only static port freezes while the pitot tube stays clear. Will airspeed read high above or below that altitude?", r: "A sealed pitot line can show an increasing airspeed as the airplane slows in a climb.", codes: ["PA.I.G.K1h"] } },
    { id: "gyro", label: "Gyroscopic instruments · PHAK 8", title: "Gyros and standby instruments",
      first: { more: "What drives your instruments?", text: `Two instruments can agree and both be wrong. On this conventional panel, the attitude and heading indicators share a vacuum source.` },
      body: `<p>Picture a spinning wheel mounted in pivoting rings. Tilt the housing. The spinning wheel tends to keep its orientation. That is [[rigidity in space]]. The [[attitude indicator]] can show the airplane moving relative to that reference.</p>
<p>Apply a force that tries to tilt the spinning wheel. The rotor responds a quarter turn around the rim in the direction of rotation. That is [[precession]]. The 90 degrees describe <em>where</em> the response appears. There is no quarter-turn wait. <span class="src">PHAK 5, 8</span></p>
<h3>What if the rotor slows down?</h3>
<p>On this round-gauge 172S, the engine-driven vacuum system draws air through both the attitude and heading instruments. If suction drops, both gyros can gradually lose their reference. Check the suction gauge and cross-check independent indications. Normal suction here is 4.5 to 5.5 inches of mercury. The green range alone cannot prove a gyro is accurate. <span class="src">POH 2, 7 · PHAK 8</span></p>
<p>The [[turn coordinator]] uses an electric gyro. It still provides turn information after a vacuum failure if electrical power remains. It cannot show pitch. Its ball moves independently of the gyro.</p>
<p><strong>Routine drift.</strong> The free heading gyro has no built-in sense of north. Compare the [[heading indicator]] with the [[magnetic compass]] about every 15 minutes in steady, unaccelerated straight-and-level flight. Adjust as needed. Rapid or repeated disagreement deserves investigation. <span class="src">PHAK 8</span></p>`,
      viz: [{ type: "instpanel", opts: { power: true } }, { type: "standby" }],
      body2: `<h3>Could two panels agree and both be wrong?</h3>
<p>Look at the second panel. On this Nav III 172S (172SPHAUS), the three round standby instruments below the audio panel show airspeed, attitude and altitude. A magnetic compass gives you a heading reference. The center attitude gyro uses vacuum. The electronic attitude display uses its own attitude and heading reference system.</p>
<p>The two airspeed indications share the same pitot and static sources. The round altimeter also shares the static source with the air data computer. A second screen can help with a display failure. It cannot clear a blocked port. Identify the sources on your airplane before flight. <span class="src">POH 7 · PHAK 8</span></p>`,
      kdr: { k: "In this round-gauge 172S, low suction can let both the attitude and heading gyros drift.", d: "On a sketch of the six instruments, circle the gyro that still works with electrical power alone.", r: "A working turn coordinator can show a turn while the nose drops. It gives no pitch information.", codes: ["PA.I.G.K1h", "PA.I.G.K1g"] } },
    { id: "limits", label: "Limitations · POH 2", title: "Airplane limitations (POH Section 2)",
      first: { more: "Read the colored arcs", text: `At 100 KIAS you’re above the white arc. Can you select 10° of flaps on this 172S? What about 20°? Select VFE and compare the two settings.` },
      body: `<p><strong>Match the marking to the configuration.</strong> The white arc is the full-flap range, from the maximum-weight landing stall marking ([[VS0]], 40 [[KIAS]]) to 85 KIAS. Section 2 lists a separate [[VFE]] of 110 KIAS at 10°. At 100 KIAS, 10° is within the listed speed limit. Now check the normal landing procedure in Section 4. To select more than 10°, slow <strong>below</strong> 85 KIAS first. <span class="src">C172S POH 2, 4</span></p>`,
      viz: { type: "vspeeds", opts: {} },
      body2: `<p><strong>Read the units.</strong> The green arc runs from 48 KIAS to [[VNO]] at 129 KIAS. The yellow arc above that is for smooth air only. Fly there with caution. The red line at 163 KIAS marks [[VNE]]. The very same limit is 160 [[KCAS]] after correction for position and instrument errors. Use the indicated column with your airspeed indicator. <span class="src">C172S POH 2</span></p>
<p><strong>Maneuvering speed ([[VA]])</strong> changes when the airplane gets lighter. At the same speed the wing can still make about the same maximum lift. Divide that lift by a smaller weight and you get more g. The same pull can now reach the load limit sooner. <span class="src">PHAK 5</span></p>
<p>The 172S table gives 105 KIAS at 2,550 lb, 98 at 2,200 and 90 at 1,900. Avoid full or abrupt movements above today’s VA. Rapid reversals, repeated or combined inputs can cause damage even below it. <span class="src">C172S POH 2 · PHAK 5</span></p>
<p><strong>Flaps and load.</strong> At normal maximum weight the flaps-up limits are +3.8 g and −1.52 g. With flaps down the positive limit falls to +3 g. Compare the categories in the next section.</p>
<p><strong>What about crosswind?</strong> Section 4 of the example Nav III handbook lists a maximum demonstrated crosswind of 15 knots for takeoff or landing. That tells you what was demonstrated in testing. Check the operating limits for your airplane and any lower limits you and your instructor have set. <span class="src">C172S Nav III POH 172SPHAUS-03, p. 4-5</span></p>
<p><strong>Engine limits.</strong> Maximum 2,700 RPM and 245 °F oil temperature. The oil pressure limits are 20 and 115 psi with a green range of 50–90 psi. Name the instrument and the unit when you call out a limit. <span class="src">POH 2</span></p>
<div class="btns mt"><a class="btn arrow" href="/lesson/vs1">Explore V-speeds on the dial</a></div>`,
      kdr: { k: "A lighter airplane needs a lower maneuvering speed because the same lift produces a higher load factor.", d: "Compare the 172S maneuvering speeds at 2,200 and 1,900 lb. How many knots separate them?", r: "Even below maneuvering speed, rapid control reversals or combined full inputs can damage the airplane.", codes: ["PA.I.F.K1", "PA.I.F.R2"] } },
    { id: "scn", label: "Flight decisions", title: "What changed in the airplane?",
      body: `<p>Look for the first clue that a familiar system isn’t working the way you expect.</p>`,
      viz: { type: "scenario", opts: { set: "gl2" } },
      kdr: { k: "Carburetor ice can lower RPM in a fixed-pitch trainer even on a warm, humid day.", d: "Suction is low and the attitude indicator tilts. Name two independent checks for a roll in clear daylight.", r: "One clean sample can miss water elsewhere. The full contamination check includes every required fuel drain.", codes: ["PA.I.G.R1", "PA.I.G.R2", "PA.II.A.R2"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "primary": {
    question: "Why can the nose swing left when you start rolling right?",
    why: "To start the right bank, the left aileron goes down. That wing makes more lift and more induced drag. The drag pulls the nose left while the lift starts the roll to the right. Coordinated right rudder counters that adverse yaw.",
    change: "You reach the bank you wanted and ease off the ailerons. Should you freeze the rudder in its entry position?",
    answer: "No. The drag imbalance changes as you stop rolling. Adjust rudder pressure to keep the turn coordinated. Check the ball and the movement of the nose.",
    find: "wrong way yaw,adverse yaw,coordinating rudder,drag on rising wing,turn entry",
    source: "PHAK 6, 8 · AFH 3",
  },
  "primary/2": {
    question: "What can a full, smooth sweep of the yoke still miss?",
    why: "The linkage can move freely in the wrong direction. With the yoke right on this conventional trainer, look for the right aileron up and the left one down. Watch both wings as you reverse the input.",
    change: "Both directions are correct. One surface moves farther up than the other moves down. Is this always a fault?",
    answer: "Differential ailerons are designed for unequal travel to help reduce adverse yaw. Verify the expected travel for this airplane. Resolve any binding or unexpected motion before flight.",
    find: "reversed ailerons,free and correct,flight control check,rigging error,differential aileron",
    source: "PHAK 6 · AFH 2",
  },
  "secondary": {
    question: "What can a few inches of trim tab do that a pilot’s arm would otherwise have to do?",
    why: "Air pushes on the tab a long way behind the elevator hinge. That small force creates a useful turning moment. With the attitude held steady, the change you feel is less pressure on the yoke.",
    change: "You make the same trim adjustment while parked in still air. Which part moves directly?",
    answer: "The wheel moves the tab relative to the elevator. Without air flowing over the tail, there’s no aerodynamic push from the tab to turn the elevator. Compare Parked and In flight at the same setting.",
    find: "trim tab moves backwards,trim wheel direction,why trim,relieve back pressure,elevator ground check",
    source: "PHAK 6 · AFH 3 · POH 7",
  },
  "secctl": {
    question: "How can a gap in the wing help it keep lifting at a larger angle of attack?",
    why: "A fixed leading-edge slot routes faster air onto the upper surface. That flow helps the slower air close to the wing keep moving, delaying separation. A movable slat can open a similar passage when needed.",
    change: "What if you raise a spoiler on the upper surface instead?",
    answer: "It deliberately disrupts the airflow, reducing lift and adding drag. That can help in a descent. After landing, more of the weight rests on the wheels, which improves braking.",
    find: "slat vs slot,why slotted flaps,leading edge devices,Fowler flap,spoilers on landing,delay separation",
    source: "PHAK 6",
  },
  "engine": {
    question: "On intake and power the piston moves the same way. Who is doing the pushing in each case?",
    why: "On intake the crankshaft pulls the piston away from the head. Pressure in the cylinder falls and a fresh charge enters. On power the expanding gas pushes the piston, which turns the crankshaft through the connecting rod.",
    change: "What if the intake valve stayed open for the whole compression stroke?",
    answer: "As the piston came back toward the head it could push mixture back through the open valve. The charge would build much less pressure and the next power stroke would be weak or missing.",
    find: "four strokes,spark timing,piston down twice,crankshaft power,loss of compression,open valve",
    source: "PHAK 7",
  },
  "ignition": {
    question: "When you select R, which side has the switch just changed?",
    why: "It grounds the left magneto through its P-lead. The right continues firing one plug per cylinder. With just one ignition point per cylinder it takes longer for the flame to spread. A small drop in RPM is expected.",
    change: "What if the left P-lead breaks before you select R?",
    answer: "Both magnetos can keep firing, so you may see no drop. The switch may also be unable to silence the left side on OFF. Resolve the abnormal check before flight and keep clear of the propeller.",
    find: "P-lead,mag drop,which magneto is grounded,hot mag,no RPM drop,magneto check split,rough run up",
    source: "PHAK 7 · POH 4, 7",
  },
  "starting": {
    question: "Why might a battery show a large charge just after a normal start?",
    why: "The starter drew a large current to turn the engine. Once the engine drives the alternator and the starter disconnects, current can flow back into the battery. Check the direction and whether the indication settles.",
    change: "What if the meter shows a sustained heavy discharge instead and the starter warning stays on?",
    answer: "The starter may still be drawing current even though you released the key. Shut down immediately for a stuck starter and have the fault resolved before further operation.",
    find: "starter contactor,starter motor stuck,ammeter after start,discharge,cranking current,duty cycle",
    source: "PHAK 7 · AFH 2 · POH 3, 4",
  },
  "induct/2": {
    question: "Which system sends evaporating fuel past the throttle plate, and why does that matter on a humid descent?",
    why: "Follow the gold line in the float carburetor. The fuel starts evaporating before the plate. That cooling and the pressure drop can let ice form where the opening is already small.",
    change: "A mechanic shows you one nozzle after the throttle, before the intake pipes split. Is that the 172S layout?",
    answer: "That matches the pressure carburetor shown here. The 172S uses a separate nozzle at each intake port. It can still pick up impact ice at the air inlet.",
    find: "pressure carburetor, pressure type carb, float type carburetor, venturi, fuel nozzle location, flow divider, intake ports, port injection, how fuel mixes with air",
    source: "PHAK 7 · C172S POH 7",
  },
  "induct": {
    question: "Why might carburetor ice be hard to catch on descent?",
    why: "With the throttle already partly closed, a little ice takes up a large share of the remaining opening. The pilot already expects low power, so the loss can go unnoticed until the next power change.",
    change: "The propeller governor is holding the selected RPM. Where else might the loss show?",
    answer: "Watch for falling manifold pressure. While the governor can change blade angle, RPM can stay steady even as the flow of air into the engine falls.",
    find: "carb ice in descent,low manifold pressure,constant speed propeller,carburetor heat,carb ice,warm weather icing,carburetor icing in warm weather,fixed pitch rpm loss",
    source: "PHAK 7",
  },
  "mixture": {
    initial: {panel:"g1000",setting:"rec"},
    question: "Does −50 °F on Lean Assist tell you which side of peak you’re on?",
    why: "Both adding and removing fuel from peak can lower EGT by 50 °F. Hold the other conditions steady and compare fuel flow with the value at the first cylinder’s peak. The recommended cruise setting in this example is on the higher fuel flow side.",
    change: "In this 172S at 65% power, the engine runs rough at best economy. Which way do you move from peak?",
    answer: "Enrich toward the recommended 50 °F rich of peak setting. This handbook does not approve leaning beyond the first cylinder’s peak. For persistent roughness, use the appropriate checklist.",
    find: "lean assist,rich of peak,lean of peak,negative EGT difference,which cylinder peaks",
    source: "POH 4",
  },
  "combust": {
    initial: 1,
    question: "What makes an early burn particularly hard on the piston?",
    why: "The hot gas expands while the piston is still coming up. The connecting rod must push against that extra pressure, and the gas heats up further as it is compressed. A hot spot can start the burn before the scheduled spark.",
    change: "The spark fires on time but the last pocket of mixture ignites abruptly. Is that still preignition?",
    answer: "That sequence describes detonation. A normal start is followed by a sudden burn of the remaining mixture. Either fault can overheat the engine, so a high temperature reading alone does not separate them.",
    find: "early ignition,preignition vs detonation,abnormal combustion,pressure spike",
    source: "PHAK 7",
  },
  "oilcool": {
    initial: {situation:"sender"},
    question: "What does normal oil temperature prove when pressure falls?",
    why: "Very little about the immediate supply of oil. The oil already in the engine takes time to heat up. A sender fault is possible, but the example 172SPHBUS-04 checklist still calls for landing at the nearest airport when pressure is low and temperature remains normal.",
    change: "Pressure is now zero and oil temperature is rising. How does that change the plan in this example?",
    answer: "Prepare for imminent engine failure. Maintain control, reduce power immediately, pick a suitable forced landing site and use only the power necessary to reach it. An airport may be out of reach.",
    find: "low oil pressure normal temperature,zero pressure,oil sender,oil pressure warning",
    source: "POH 3, 7",
  },
  "prop": {
    question: "How can two points on one blade move at different speeds?",
    why: "The points turn through the same angle in the same time. The tip travels around a bigger circle. In the same forward flow, the relative wind is steeper near the hub. A steeper blade angle there helps keep a useful angle of attack.",
    change: "You keep the same airspeed and RPM but give every station the same blade angle. Where does angle of attack fall lowest?",
    answer: "Near the hub. The relative wind meets that slower section at the steepest angle. In the Climb comparison it can pass the blade’s chord direction, giving the section a negative angle of attack.",
    find: "propeller twist,root vs tip,propeller angle of attack,blade angle",
    source: "PHAK 5, 7",
  },
  "fuel": {
    question: "Why does a high-wing airplane with gravity feed still need a pump?",
    why: "Height provides enough pressure to get fuel down to the reservoir. The 172S fuel injection system needs more pressure to meter fuel and deliver it to each intake port. That is the engine-driven pump’s job.",
    change: "What happens if replacement air cannot enter the tanks?",
    answer: "Each gallon leaving expands the air already inside. The falling pressure opposes the flow. Even a working pump can lose its supply. The outside vent and the vented caps are worth checking before flight.",
    find: "why fuel pump,gravity feed,fuel tank vents,blocked vent",
    source: "POH 7 · PHAK 7",
  },
  "fuellim": {
    initial: {level:"limit"},
    question: "Both gauges are at their upper stops. Can you plan on 53 usable gallons?",
    why: "Only after verifying what is in each tank. On this installation the float reaches its limit at about 24 indicated. Full means 26.5 usable per wing. The last few gallons can change without moving the gauge.",
    change: "What if one tank is full and the other is at its tab?",
    answer: "The two visual references give 26.5 and 17.5 usable gallons, or 44 in all. Both values already exclude unusable fuel. Check loading, balance and the fuel required for the trip.",
    find: "gauge reads full,fuel at the tabs,unusable fuel,float travel",
    source: "POH 7",
  },
  "fuellim/2": {
    question: "Why can the engine lose its fuel supply while the total in the wings still looks good?",
    why: "Each tank has its own feed. If LEFT is selected and the left supply is gone, fuel in the right wing has no path through the selector. The engine can be starved even with plenty on board.",
    change: "In a slip with BOTH selected, why does one dry wing still matter?",
    answer: "If fuel in the remaining tank moves away from its outlet, there is no supply from the other wing. The 172S limits slips or skids to 30 seconds with one tank dry. Plan to avoid that condition.",
    find: "fuel starvation vs exhaustion,selector on both,tank unporting,one tank dry",
    source: "POH 2, 7 · PHAK 7",
  },
  "refuel": {
    question: "What can a clean-looking sample hide?",
    why: "You cannot see a boundary if the sampler contains only water. And blue avgas mixed with jet fuel can still appear blue. Verify the grade at the source, monitor the fueling and compare the receipt with the order.",
    change: "You see water in one sample. The next sample from that drain looks clean. Are you done?",
    answer: "Water can collect elsewhere. Use the complete procedure for this aircraft and resample all required drains. If contamination persists, stay on the ground and get qualified maintenance help.",
    find: "wrong fuel,blue fuel,jet fuel in avgas,water in sampler,sumping",
    source: "AFH 2 · POH 4",
  },
  "pitot": {
    initial: {fault:"static",position:"return"},
    question: "Why can a blocked static port make airspeed read low even in a descent?",
    why: "Where the blockage happened matters. If you descend from 4,700 to 4,600 ft after the port blocked at 4,500, the trapped pressure is still higher than outside. The diaphragm sees too little pressure difference. The needle reads low.",
    change: "What changes when you continue down through 4,500 ft?",
    answer: "At the blockage altitude, the trapped pressure matches the outside air again. Below it, outside pressure is higher than the trapped value. The diaphragm sees too much difference and the indicated speed reads high.",
    find: "static port iced,blocked static airspeed,descent high or low,pitot drain,pitot icing,pitot heat,open drain hole",
    source: "PHAK 8",
  },
  "gyro": {
    question: "If you lose suction, which instrument can still show a turn?",
    why: "With Vacuum failure selected, the electric turn coordinator shows a right turn even though the attitude indicator looks level. The two vacuum gyros can drift as they slow down. Cross-check the outside horizon when visible and other independent instruments. The turn coordinator cannot show pitch.",
    change: "Now the alternator fails but the battery is still supplying power. Is the turn coordinator already lost?",
    answer: "It can still run from the energized circuit. Check the electrical indications and follow the checklist. If its electrical supply is lost, the turn gyro winds down. The slip and skid ball still moves independently.",
    find: "attitude heading vacuum failure,which gyros,turn and slip,dead gyro",
    source: "PHAK 8 · POH 7",
  },
  "elec": {
    question: "Why can a busy panel have a battery ammeter reading of zero?",
    why: "The meter is in the battery branch. If the alternator delivers exactly what the loads demand, the panel works and almost no current flows through the battery. An alternator loadmeter can still show a substantial load.",
    change: "Now the alternator supplies 8 amps and the loads need 13. What does the battery meter show?",
    answer: "About −5 amps. The battery is making up the difference. This can happen briefly at idle. In cruise a continuing discharge and low voltage require the appropriate abnormal checklist even while the radios work.",
    find: "battery not charging,ammeter at zero,alternator failure,low volts light,loadmeter",
    source: "PHAK 7 · POH 3, 7",
  },
  "airframe": {
    question: "Two airplanes both start to turn right on rollout. Why is the tailwheel airplane more likely to keep turning?",
    why: "The tires resist sideways motion. On the tailwheel airplane the main tires push ahead of the center of gravity, turning the nose farther into the swerve. On the tricycle airplane that force acts behind the center of gravity and tends to oppose the swerve. Both need active steering.",
    change: "Now you’re taxiing slowly in the 172. Which brake helps tighten a left turn?",
    answer: "A little braking on the left main wheel slows that side and turns the nose left. The pedals also steer the nosewheel through a spring. Keep the speed low and follow the airplane procedure.",
    find: "tailwheel ground loop,swerve,conventional gear,tricycle gear",
    source: "PHAK 7 · AFH 2, 14 · POH 7",
  },
  "airframe/2": {
    question: "The 172 rolls over a pavement joint. How can the wheel move up and still point where you steer it?",
    why: "The air/oil strut shortens to absorb the bump. The torque links fold while keeping the fork aligned with the steering collar. A spring-loaded bungee connects the pedals to that collar.",
    change: "The pedals are steady on smooth pavement. Now the nosewheel shakes rapidly left and right. Which part resists that motion?",
    answer: "The shimmy damper resists rapid steering oscillations. Report the shaking and have it checked. The symptom alone doesn’t tell you which part needs attention.",
    find: "nose gear,nosewheel steering,steering bungee,scissors torque links,shimmy damper,oleo strut,shock strut,nosewheel vibration,shaking on rollout,wheel shakes side to side",
    source: "AFH 2 · C172S POH 7",
  },
  "gyro/2": {
    question: "You’re climbing through 4,700 ft. Why do both altimeters still read 4,500?",
    why: "Both instruments sample the same static source. A blockage at 4,500 feet can trap that pressure even as the airplane climbs. Compare both airspeeds too. With the pitot opening clear, both read low above the blockage altitude.",
    change: "Instead, only the air data computer fails. Will the round altimeter stop working too?",
    answer: "With clear lines the mechanical altimeter still senses outside pressure directly. The computer can fail without taking that path away. Trace each instrument back past its face to its source.",
    find: "primary screen dark,glass panel standby cluster,shared static port,reversionary mode,air data computer failure,standby attitude",
    source: "POH 7 · PHAK 8",
  },
  "heat": {
    initial: {cabin:"ventilated"},
    question: "The CO alert clears after you open the vents. Why might the pilot still be in danger?",
    why: "The sensor samples the cabin air. Carbon monoxide already in the bloodstream binds to hemoglobin and can keep impairing judgment even as the air clears. Treat suspected exposure urgently, follow the checklist, use oxygen if available and safe, land as soon as possible and get medical help.",
    change: "What if someone has a headache with the heater on but the detector is quiet?",
    answer: "A silent detector cannot rule out exposure. Shut off cabin heat, ventilate within aircraft limits and take the same urgent steps. You cannot smell CO itself.",
    find: "carbon monoxide symptoms,co alarm cleared,exhaust leak,heater headache,CO LVL HIGH",
    source: "PHAK 17 · AIM 8-1-4 · POH 3, 7",
  },
  "heat/2": {
    question: "How can outside air arrive hot without bringing exhaust into the cabin?",
    why: "Exhaust flows inside a metal wall. Outside air passes along the other side within a shroud. Heat crosses that wall. The two gas streams should stay separate.",
    change: "What changes if the hot exhaust pipe cracks inside the shroud?",
    answer: "Exhaust can enter the stream that feeds the heat valve and defroster. Even a cabin with a separate fresh-air inlet can be contaminated. Use the CO procedure immediately if you suspect exposure.",
    find: "muffler shroud,defroster,carbon monoxide,cabin air heater valve",
    source: "PHAK 7, 17 · POH 3, 7",
  },
  "icing": {
    question: "The airspeed indication looks steady and pitot heat is on. How can the airplane still be getting closer to a stall?",
    why: "The heater protects the probe. Ice on the wing can disturb the flow, reduce maximum lift and raise the speed needed to support the same load. This trainer prohibits flight into known icing. Leave icing immediately if encountered and follow the handbook.",
    change: "You leave visible moisture. Is the wing back to normal?",
    answer: "Some ice can remain and still change handling. Keep using the aircraft’s icing procedure, plan the landing accordingly and avoid further accumulation.",
    find: "pitot heat in icing,stall speed with ice,known icing,anti ice versus deice,effect of frost,wing frost,rough wing",
    source: "POH 2, 3 · PHAK 7 · AC 91-74B",
  },
  "icing/2": {
    question: "How could ice form behind a warm leading edge?",
    why: "In some conditions water stays liquid on the heated strip and refreezes when it reaches colder skin behind it. That ridge can lie beyond the system’s reach. Leave icing and follow the flight manual.",
    change: "A different airplane has pneumatic boots. Should you wait to build a thicker layer before using them?",
    answer: "Follow the flight manual. Unless it directs otherwise, activate them at the first sign of ice. Inflation cracks ice loose and some residual ice can remain.",
    find: "runback ice,pneumatic deicing boots,ice bridging,heated leading edge",
    source: "PHAK 7 · AC 91-74B",
  },
  "icing/3": {
    question: "The air is above freezing and the sunlit wingtip looks clean. What could you miss?",
    why: "Check the shaded root. On a clear night the wing can lose heat to the sky and get colder than the air. Frost on cold metal can still be there when the sunny tip is dry. Compare the airflow over both surfaces at the same angle of attack.",
    change: "You removed the frost, then waited for fuel. What needs another look?",
    answer: "Check the surfaces again before takeoff. A cold wing can pick up fresh frost while you wait. Even a thin rough layer can disturb airflow, reduce maximum lift and add drag.",
    find: "frost on wings,why frost matters,skin temperature,radiation cooling,preflight frost,frost above freezing,airfoil contamination,clean wing check",
    source: "AIM 7-6-15 · AC 91-74B · POH 4",
  },
  "ap": {
    question: "Why can you keep climbing after the selected altitude capture mode appears in white?",
    why: "White ALTS is armed. Green VS still commands the climb. As you approach the target, capture becomes active and pitch adjusts to ease into level flight. Look for green ALT and check that the altitude is actually holding.",
    change: "Now ALT is green and you reduce power. Will the system automatically hold airspeed too?",
    answer: "This 172S has no autothrottle. The autopilot can pitch up to protect altitude as airspeed decays. Monitor speed, control power and be ready to take over.",
    find: "autopilot armed vs active,white ALTS,altitude capture,autopilot disconnect,runaway trim",
    source: "PHAK 6 · POH 3 · Garmin Nav III CRG §6",
  },
  "oxygen": {
    question: "How can a flight that meets the oxygen rule still cost you night vision?",
    why: "The pressure of oxygen falls as the cabin climbs. Night vision can suffer as low as 5,000 ft. A healthy pilot can be affected well below the first legal threshold.",
    change: "You spend 40 minutes at 13,000 ft cabin pressure altitude. What changes if the whole segment is at 14,500 ft?",
    answer: "Required crew use rises from the last 10 minutes to all 40. Above 14,000 ft there’s no waiting period.",
    find: "oxygen time,cannula or mask,do passengers need oxygen,thirty minute rule",
    source: "14 CFR 91.211 · AIM 8-1-2",
  },
  "press": {
    question: "Your airplane stays level but cabin altitude rises. What is losing pressure?",
    why: "The cabin. Air is escaping faster than the supply replaces it. At the same flight altitude, the differential falls while the cabin altitude climbs.",
    change: "The airplane climbs past 28,000 ft with the system working normally. Why can cabin altitude rise now?",
    answer: "The example is already at maximum differential. As outside pressure falls, inside pressure has to fall too. Here the differential stays at the limit.",
    find: "slow leak,pressurization loss,cabin pressure warning,outflow valve",
    source: "PHAK 7 · AC 61-107B",
  },
  "other": {
    question: "Why can the right wheel keep turning when the left toe brake is pressed?",
    why: "Each toe moves its own master cylinder. Left pedal pressure travels through the left line to the left caliper. The nosewheel has a steering linkage but no brake.",
    change: "If both pedals drive their pistons but one hydraulic circuit leaks, what could happen?",
    answer: "The leaking side may build less pressure. The other brake could slow its wheel more and yaw the airplane. Resolve a suspect brake before departure.",
    find: "brakes,disc brakes,toe brakes,hydraulics",
    source: "C172S POH 7 · PHAK 7",
  },
  "other/2": {
    question: "A propeller is turning. Can you tell whether there are pistons under the cowling?",
    why: "No. A turboprop extracts power from hot gas to turn a shaft. Reduction gears match the fast turbine to a slower propeller.",
    change: "What if most of the moving air passes through a large ducted fan and around the hot core?",
    answer: "That bypass stream is a clue to a turbofan. Both designs use a turbine, but their main sources of thrust look different.",
    find: "turbine power,gas turbine,turbofan vs turboprop,bypass ratio",
    source: "PHAK 7",
  },
  "limits": {
    initial: {focus:"va"},
    question: "Why does a fixed marking work for the red line but fail for maneuvering speed?",
    why: "This handbook gives one never-exceed speed. Maneuvering speed falls as the airplane gets lighter because the same lift produces a higher load factor.",
    change: "After unloading, weight drops from 2,550 lb to 2,200 lb. Which speeds change?",
    answer: "VA goes from 105 to 98 KIAS. VNE remains 163 KIAS. Stay smooth even below VA because rapid reversals can still overload the airframe.",
    find: "airspeed limitations,why does maneuvering speed decrease,red line",
    source: "C172S POH 2 · PHAK 5",
  },
  "catlim": {
    initial: {weight:2200},
    question: "At 2,200 lb, why does changing category move the top of the diagram but leave the stall curve in place?",
    why: "The category changes the permitted load. At the same weight, wing and flap setting the simplified wing model reaches its critical angle at the same speed for a given load.",
    change: "With the back empty, weight is 2,200 lb and CG is 41 inches aft of datum. Can you assume utility limits?",
    answer: "No. The aft CG limit for utility is 40.5 inches. Compare the actual loading with the complete envelope before choosing maneuvers.",
    find: "utility category,flight envelope,normal category,load limits",
    source: "C172S POH 2 · PHAK 5",
  },
  "koel": {
    initial: {item:"ai",flight:"day"},
    question: "Why do you need two lists to check this failed instrument?",
    why: "The standby attitude indicator row shows one for IFR and zero for VFR. Section 6 separately lists the installed instrument as required (34-02-R). Resolve that entry before considering a VFR deferral.",
    change: "Try position lights instead. Does day IFR change the zero in the day VFR column?",
    answer: "No. Both day entries are zero. Check the other rules, the actual time of return and the whole inoperative equipment process. Sunset can arrive before the end of civil twilight.",
    find: "day IFR, position lights, KOEL, standby attitude indicator, approved operations, 34-02-R, equipment list",
    source: "C172S POH 2, 6 · 14 CFR 91.205, 91.209, 91.213",
  },
  "koel/2": {
    question: "Why can a failed optional item still keep a flight on the ground?",
    why: "An optional item can share wiring or power with something essential. You still need to know the cause, the legal disposition and whether the defect is hazardous.",
    change: "The item is optional in every column but its circuit smells hot. Does an INOP label resolve the risk?",
    answer: "No. An unresolved electrical hazard defeats the safety determination. Stop and involve maintenance.",
    find: "can I fly with broken equipment,inoperative equipment,deactivation,placarding",
    source: "14 CFR 91.7, 91.213",
  },
};
