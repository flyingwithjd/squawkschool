// GL15 lesson text · Night Operations. Sources: AFH (FAA-H-8083-3C) Ch 11; PHAK Ch 17 (vision); AIM 2-1, 4-3-24;
// 14 CFR 1.1, 61.57(b), 61.87(o), 61.109(a)(2), 91.205(c), 91.209; C172S POH Sec 3, 4, 7 (facts only).
const CFI = `<p class="note"><strong>In the airplane:</strong> confirm the details with your CFI and your aircraft's POH.</p>`;
export default {
  sections: [
    { id: "def", label: "What counts as night · 14 CFR 1.1, 61.57, 91.209", title: "What counts as night (three definitions)",
      first: { more: "Three time windows, training and solo requirements", text: `You land at 20:15. Sunset was 19:30 and evening civil twilight ended at 20:00. Can you log night time? Does that landing help you carry a passenger tomorrow night?</p><p><strong>Different clocks.</strong> You can log the portion after 20:00 as night. Even a full stop at 20:15 is too early for night passenger currency. That window opens at 20:30.` },
      body: `<p>Write down the local sunset and twilight times for your airport and date. Check the next morning too. Here’s how to use them in the contiguous US.</p>
<ul><li><strong>Position lights</strong> must be on from <strong>sunset to sunrise</strong>. Alaska has its own visibility and sun-angle rule. <span class="src">14 CFR 91.209(a)</span></li>
<li><strong>Logging [[night]] time and checking night equipment</strong> use the <strong>end of evening [[civil twilight]]</strong> to the <strong>beginning of morning civil twilight</strong>. The center of the sun is 6° below the horizon at those boundaries. Use the Air Almanac times converted to local time. <span class="src">14 CFR 1.1, 91.205(c) · AFH 11</span></li>
<li><strong>[[Passenger currency]]</strong> has a special window from <strong>1 hour after sunset to 1 hour before sunrise</strong>. If any part of an ordinary passenger flight falls inside it, check your record. In the preceding 90 days you need 3 takeoffs and 3 full-stop landings inside that window as sole manipulator of the controls. Match category, class and type if a type rating is required. <span class="src">14 CFR 61.57(b)</span></li></ul>`,
      viz: { type: "nightclock" },
      body2: `<p><strong>Private single-engine airplane training.</strong> Under §61.109(a)(2), log at least 3 hours of night flight training. Include a cross-country flight of <strong>over 100 NM total distance</strong>, 10 takeoffs and 10 full-stop landings, each involving a flight in the traffic pattern. <span class="src">14 CFR 61.109(a)(2)</span></p>
<p>If you reside and train in Alaska, §61.110 allows a restricted certificate prohibiting night flying. Until the required training is completed the restriction remains, and after the 12-calendar-month deadline the certificate is invalid for use until you comply. <span class="src">14 CFR 61.110(a)–(b)</span></p>
<p><strong>Student solo at night.</strong> Add night takeoffs, approaches, landings and go-arounds at the solo airport, and night navigation training nearby. Get the make-and-model night solo endorsement from the instructor who gave the training within the required 90-day period. The usual student limitations and endorsements still apply. <span class="src">14 CFR 61.87(o)</span></p>
<p class="note">Your last three full stops were at a bright airport with a long runway. Tonight’s destination has no surrounding lights. Even if you’re current, consider practicing that approach with an instructor first.</p>`,
      kdr: { k: "The three definitions of night; 61.57(b) currency; night training requirements.", d: "Say which definition a given rule uses and whether you are current to carry passengers.", r: "Confusing currency with proficiency.", codes: ["PA.I.A.K1", "PA.XI.A.R5"] } },
    { id: "vision", label: "Night vision · AFH 11 · PHAK 17", title: "Night vision",
      first: { more: "How rods, cones and lighting affect your scan", text: `You catch a light near the horizon. You turn to look straight at it and it disappears. Did the traffic turn away? Try a glance about <strong>10° to one side</strong>.</p><p>The center of the retina uses cones for detail in brighter light. A slight change of gaze puts a faint image on a region rich in sensitive rods. Keep moving your scan, with stops no longer than 2–3 seconds. Allow about 30 minutes for full dark adaptation.` },
      body: `<p>Your retina has two kinds of light receptors, [[rods and cones|Rods and cones]]. Cones give sharp detail and color in bright light. Rods can detect much fainter objects, with less detail and no color. The very center of the [[fovea|Fovea]] has cones but no rods. <span class="src">AFH 11 · PHAK 17</span></p>
<p>That explains a puzzling change in the same view of traffic.</p>
<ul><li>In daylight, [[photopic vision|Photopic vision]] lets you look directly at the airplane and pick out detail.</li>
<li>At dusk, [[mesopic vision|Mesopic vision]] uses both kinds of receptors. Contrast drops. You may still see the horizon while losing the shape of the airplane.</li>
<li>In very dim light, [[scotopic vision|Scotopic vision]] relies on rods. Looking straight at a faint light puts it in your [[night blind spot|Night blind spot]], roughly the central 5–10° of your view. <span class="src">PHAK 17 · AFH 11</span></li></ul>
<p>This central loss of sensitivity in the dark differs from the blind spot where the optic nerve leaves each eye. A light that disappears may still be coming toward you.</p>`,
      viz: { type: "nightvision" },
      body2: `<h3>Scanning in the dark</h3>
<p>Use [[Off-center viewing]] to check a dim target. Look about 10° above, below or to either side of it. A stationary image can fade even on the rods, so change where you look within 2–3 seconds. Work across the scene in sectors about 30° wide, overlapping the previous view by about 10°. <span class="src">PHAK 17</span></p>
<h3>Protect the scan you’ve built</h3>
<p>[[Dark adaptation]] takes about <strong>30 minutes</strong> for full sensitivity. A bright ramp or landing light can undo much of it in seconds. If safe, protect one eye before a bright exposure. Brief strobe flashes are different from sustained glare, but reflections can still interfere with seeing traffic. <span class="src">AFH 11 · AIM 8-1-6</span></p>
<p>Keep the panel dim enough to see outside and bright enough to read. Red light can make different chart colors look alike. Use just enough white light to read those details. Neutral-density sunglasses during bright daylight help protect your night vision later. <span class="src">AIM 8-1-6 · PHAK 17</span></p>
<p>The PHAK reports a measurable drop in unaided night vision above about <strong>4,000 ft pressure altitude</strong>. Reduced oxygen can affect the rods well before the regulatory oxygen limits. Smoking also reduces the blood’s ability to carry oxygen. <span class="src">PHAK 17 · AFH 11 · AIM 8-1-6</span></p>
<p><strong>What is the screen showing?</strong> An enhanced vision sensor may reveal heat contrast on the actual scene. [[Synthetic vision]] draws stored terrain using position and attitude data. A fresh obstruction can be missing from the database. Protect your dark adaptation, keep looking outside and use real visual references for VFR flight. <span class="src">PHAK 17 · AFH 11</span></p>`,
      kdr: { k: "Rods and cones; night blind spot; off-center viewing; dark adaptation; oxygen and night vision.", d: "Use overlapping sectors, check a faint light off center and protect dark adaptation.", r: "Staring at a light until it fades; losing adaptation to a bright light.", codes: ["PA.XI.A.K1", "PA.XI.A.K5", "PA.XI.A.R3"] } },
    { id: "illus", label: "Night illusions · AFH 11 · PHAK 17", title: "Night illusions",
      first: { more: "False horizons, apparent movement and approach illusions", text: `The runway is in sight, but the ground under you is dark. Are you high, or have you lost the cues you normally use to judge height?</p><p>Use <strong>Compare</strong> to see the same approach with a familiar runway and visible ground lights. Your position stays fixed. Return to the changed view and predict the error you might make if you trusted the picture alone.` },
      body: `<p>Night lights raise three separate questions. Which way is level? Is the light moving? And how high are you above the ground?</p>
<p>A sloping line of town lights can look level. Rolling to match this [[false horizon|False horizon]] can put you in a real bank. Check the attitude indicator. Staring at an isolated point can make a fixed light appear to wander. That’s [[autokinesis|Autokinesis]]. Break the stare, scan other references and keep checking for traffic. <span class="src">AIM 8-1-5 · PHAK 17</span></p>
<p><strong>Is that light coming toward you?</strong> A [[reversible perspective illusion]] can make traffic appear to be going the opposite way. Brightness changes alone can also fool you about distance. Check the position lights and track the traffic against the horizon. Keep scanning. Fixating on a flashing light can contribute to [[flicker vertigo]], with nausea or disorientation. <span class="src">PHAK 17-26–27</span></p>`,
      viz: { type: "approachillusion" },
      body2: `<h3>Separate the impression from the error</h3>
<ul><li>On a [[Black hole approach]], dark terrain or water removes familiar height cues. You can feel high on a normal path and descend too low. A narrow or upsloping runway can lead to the same error.</li>
<li>Unusually <strong>bright runway lights</strong> against a dark background can make the runway seem closer. You may hold off descending and arrive high.</li>
<li>A <strong>wide or downsloping runway</strong> can make you feel low. Trying to restore a familiar sight picture can put you high. <span class="src">AIM 8-1-5 · AFH 11</span></li></ul>
<p>Brief the runway width, slope and lighting from current airport information. Verify the field and alignment before following a string of lights. Roads and moving trains can resemble a runway. Check altitude against distance and use available VASI or PAPI guidance. If the cues disagree and you’re unsure of your position or path, go around. <span class="src">AFH 11 · PHAK 17</span></p>`,
      kdr: { k: "False horizon, autokinesis, black hole and other approach illusions.", d: "Name the illusion and the error it causes; use a VASI or PAPI and the altimeter.", r: "Landing short on a black-hole approach.", codes: ["PA.XI.A.K8", "PA.XI.A.R3", "PA.I.H.K1k"] } },
    { id: "equip", label: "Pilot and airplane equipment · AFH 11 · 14 CFR 91.205(c), 91.209", title: "What do you need after dark?",
      first: { more: "Night equipment, aircraft lights and vision displays", text: `The landing light works. The left position light is dark. You have an excellent flashlight. Can you take off after sunset?</p><p><strong>Keep two lists.</strong> Your kit helps you see and read. The airplane’s lights also help others see you. A flashlight can’t replace that failed position light.` },
      body: `<p><strong>Your kit.</strong> Test a dimmable flashlight and keep it and spare batteries within reach. Use white for preflight. Red can help preserve adaptation but distort chart colors. Use dim white for those details. Set the tablet brightness before taxi. Carry chart coverage beyond the route so you can identify distant towns. <span class="src">AFH 11</span></p>
<p><strong>The airplane.</strong> Add [[night VFR equipment]] to the day list. <strong>FLAPS</strong> covers spare fuses where applicable, an electric landing light for hire, an approved anticollision system, approved position lights and enough power for all installed electrical and radio equipment. Check the airplane’s own required equipment and limitations as well. <span class="src">14 CFR 91.205(b)–(c)</span></p>`,
      viz: [{type:"mnemo", opts:{set:"flaps"}},{type:"vision-systems"}],
      body2: `<h3>Which lights should be on?</h3>
<p>In the lower 48, use position lights from sunset to sunrise. Operate the installed anticollision lights day and night. The pilot in command may turn them off when operating conditions make that safer. For example, if strobes would dazzle another pilot on the ramp, keep them off while that hazard exists. <span class="src">14 CFR 91.209 · AIM 4-3-24</span></p>
<p>The 172S NAV III handbook warns that reflected flashes can cause vertigo. For this version it also recommends the taxi light to enhance visibility in the pattern or en route and preserve the landing lamp. Follow the procedures for the airplane you fly. <span class="src">C172S POH 4, 7</span></p>
<h3>The runway looks clear on the display.</h3>
<p>Try <strong>Three views</strong>. [[Synthetic vision]] draws a terrain database using your aircraft’s calculated position. A temporary obstacle can be missing. An enhanced flight vision system ([[EFVS]]) uses a live sensor image, which also has limits. On a VFR flight, you still need the required flight visibility and cloud clearance. <span class="src">PHAK 17 · 14 CFR 1.1, 91.155</span></p>`,
      kdr: { k: "Personal equipment; 91.205(c) night equipment; 91.209 lights.", d: "Brief the flashlight, charts and the airplane's night equipment.", r: "Discovering an inoperative position light after dark.", codes: ["PA.XI.A.K3", "PA.XI.A.K4", "PA.I.B.K3", "PA.XI.A.R7"] } },
    { id: "poslights", label: "Reading position lights · AFH 11", title: "Reading position lights",
      first: { more: "Wingtip colors, tail lights and closure", text: `Your airplane is flying north. Another airplane is straight ahead. Watch <strong>the other pilot’s left wing</strong> as you turn the traffic from 270° to 180°. Its red light ends up on your right.</p><p>Switch to <strong>Lights only</strong> to hide the outline in the windshield. The colors give you a clue to orientation. Keep checking relative bearing, distance and movement.` },
      body: `<p>Steady [[position lights|Position lights]] are also called [[navigation lights|Navigation lights]]. Picture a typical airplane from its pilot’s seat. Red is on the left, green on the right and a white light faces aft. As you look toward an approaching airplane, left and right reverse in your view. <span class="src">AFH 11</span></p>
<ul><li><strong>Green on your left, red on your right.</strong> You may be looking toward its nose.</li>
<li><strong>Only red.</strong> You see its left side. In this example the airplane at 270° heads toward your left.</li>
<li><strong>Only green.</strong> You see its right side. At 090° in this example it heads toward your right.</li>
<li><strong>White tail light identified.</strong> You see the airplane from behind. A white point by itself could also be a landing light or a light on the ground.</li></ul>`,
      viz: { type: "poslights" },
      body2: `<h3>Watch what changes</h3>
<p>If the other airplane stays at nearly the same bearing and gets closer, act to avoid a collision. A color tells you which light you may be seeing. It can’t tell you alone which airplane has priority. Never wait for a perfect identification to avoid a hazard. <span class="src">AIM 8-1-6 · 14 CFR 91.113</span></p>
<p>For two ordinary powered airplanes converging at about the same altitude away from the pattern, the one on the other’s right has the right-of-way. Head-on or nearly so, both pilots alter course to the right. The pilot overtaking another aircraft must give way and alter course to the right to pass well clear. Keep scanning even when you have priority. <span class="src">14 CFR 91.113(d)–(f)</span></p>`,
      kdr: { k: "Interpreting another aircraft's position lights.", d: "Say which way the other airplane is going and who must give way.", r: "Collision hazard from a misread light picture.", codes: ["PA.XI.A.K7", "PA.XI.A.R1"] } },
    { id: "apt", label: "Airport lighting · AIM 2-1 · AFH 11", title: "Airport lighting at night",
      first: { more: "Beacon patterns, runway colors and pilot-controlled lighting", text: `You see a white flash, then a green one. That helps you find a lighted land airport. Which end of the runway are you looking at?</p><p>Find the green row facing you at the threshold. Look down the runway to its red far end. Confirm the field, runway number and alignment against your plan.` },
      body: `<p>Watch a full [[airport beacon]] cycle. Two quick white pulses can be easy to miss. Expect 24–30 flashes a minute at airports and 30–45 at heliports. <span class="src">AIM 2-1-9</span></p>
<ul><li><strong>White and green</strong> mark a lighted civilian land airport.</li>
<li><strong>White and yellow</strong> mark a lighted water airport.</li>
<li><strong>Two quick whites</strong> between green flashes identify a military airport.</li>
<li><strong>Green, yellow and white</strong> identify a lighted heliport.</li></ul>
<p>A daytime beacon in Class B, C, D or E surface airspace can suggest ground visibility below 3 SM, a ceiling below 1,000 ft, or both. Check the actual weather. A beacon can also run on a timer. <span class="src">AIM 2-1-9</span></p>`,
      viz: { type: "lights", opts: { mode: "beacon" } },
      body2: `<p><strong>Runway ends</strong> show different colors depending on which way you look. On approach, find the green row at the threshold and the red row at the far end. On rollout, ask which row of lights changed color. <span class="src">AIM 2-1-4, 2-1-5</span></p>
<ul><li>On equipped runways, white [[runway centerline lights]] begin alternating with red at 3,000 ft remaining. All red means you’re in the last 1,000 ft.</li>
<li>White [[runway edge lights]] turn yellow on instrument runways for the last 2,000 ft or half the runway, whichever is shorter.</li>
<li>Blue marks taxiway edges. Green lights can trace the centerline. Never cross a lit red [[stop bar]], even with a clearance. Stop and tell ATC. <span class="src">AIM 2-1-10</span></li>
<li>Watch for obstructions marked with red lights, steady or flashing, or flashing white lights that dim after dark. <span class="src">AIM 2-2-1</span></li></ul>
<p><strong>Try [[pilot-controlled lighting]].</strong> Check the Chart Supplement for the frequency and local instructions, then check NOTAMs. On the standard system, key the mic <strong>7 times within 5 seconds</strong> for maximum available intensity. Try 5 for medium or lower, or 3 for lowest, where supported. Use a fresh five-second window for each setting.</p>
<p>Already lit when you arrived? Another pilot’s 15 minutes may be nearly up. Activate the lights again before final to start a fresh interval. <span class="src">AIM 2-1-8 · AFH 11</span></p>`,
      kdr: { k: "Beacons, runway, taxiway and obstruction lights; pilot-controlled lighting.", d: "Identify an airport by its beacon and turn on its lights.", r: "Mistaking a highway for a runway; lights timing out on short final.", codes: ["PA.XI.A.K2"] } },
    { id: "prep", label: "Preparation and preflight · AFH 11", title: "Night flight preparation and preflight",
      first: { more: "Checkpoints, chart colors and the walk-around", text: `Your route home follows the river. Will you still be able to see that bend after dark?</p><p>Before you leave, choose something you expect to see at night. Write down where and when it should appear, then choose an independent way to confirm it.` },
      body: `<p><strong>Watch the trend.</strong> The temperature drops from 12°C to 9°C while the dew point stays at 8°C. The spread has narrowed from 4°C to 1°C. Further cooling could mean fog or low clouds, especially with clear skies, light winds and moist ground. Check reports and forecasts along the route and at your alternatives. A small spread alone cannot tell you if or when fog will form. <span class="src">AFH 11 · PHAK 12</span></p>
<p><strong>Plan your checkpoints.</strong> Try a distinctive lit highway junction, a town’s shape, an airport beacon or a charted lighted obstruction seen from a safe distance. A dark feature can disappear. Distant cities can look close. Cross-check direction, elapsed time and another source of position information.</p>
<p><strong>Test your chart.</strong> Draw the route in black and view it under the cockpit lighting. A red line can wash out in red light. Pack the adjacent chart if the route runs near an edge. If using GPS, verify the waypoints and database before takeoff and cross-check them again in flight. <span class="src">AFH 11</span></p>`,
      viz: { type: "worked", opts: { example: "gl15/prep" } },
      body2: `<h3>Walk around with a white light</h3>
<p>Do the full preflight, including the fuel and oil checks. Sweep the ramp for holes, chocks and ladders. Briefly test all lights using the aircraft checklist. A position light that flickers when its fixture is gently tapped may have a loose connection. Determine the cause and resolve the problem before departure. <span class="src">AFH 11</span></p>
<p>Keep a dimmable flashlight and fresh spare batteries within reach. Plan a panel-light failure exercise and unusual-attitude practice with your instructor in suitable conditions. <span class="src">AFH 11</span></p>`,
      kdr: { k: "Weather factors at night; chart preparation; night preflight.", d: "Plan checkpoints that show up at night; check every light.", r: "Fog forming after dark on a small temperature/dew point spread.", codes: ["PA.XI.A.R6", "PA.XI.A.K5"] } },
    { id: "ground", label: "Start, taxi and run-up · AFH 11 · AIM 4-3-24", title: "Night start, taxi and run-up",
      body: `<p><strong>Start</strong>: organize the cockpit first. Clear the propeller area with special care: turn the beacon on or flash the position lights, but also look methodically. Leave unnecessary electrical equipment off until the engine is running. <span class="src">AFH 11</span></p>
<p><strong>Taxi</strong>: <span class="src">AFH 11 · AIM 4-3-24</span></p>
<ul><li>Turn on the navigation and anticollision lights before you move. Use the taxi light while moving, and consider turning it off when stopped, so you don't blind others.</li>
<li>Taxi slowly and follow the painted lines.</li>
<li>Do the instrument checks while you taxi.</li>
<li>Confirm the airplane's position, taxi route and runway match what you expect from the diagram, signs and markings. If anything conflicts, stop. Wrong-surface takeoffs and incursions are easier at night.</li></ul>
<p><strong>Run-up</strong>: at night you may not notice the airplane creeping forward. Hold the brakes firmly and watch for movement. <span class="src">AFH 11</span></p>${CFI}`,
      viz: { type: "experiment", opts: { id: "taxi" } },
      kdr: { k: "Night start, taxi and run-up; runway incursion avoidance.", d: "Clear the prop, taxi slowly with lights, and verify the runway.", r: "Runway incursion or wrong-surface takeoff in the dark.", codes: ["PA.XI.A.K6", "PA.XI.A.R4", "PA.XI.A.R2"] } },
    { id: "climb", label: "Takeoff, climb and navigation · AFH 11", title: "Night takeoff, climb and navigation",
      body: `<p><strong>Takeoff</strong>: <span class="src">AFH 11</span></p>
<ul><li>Dim the panel lights to the lowest usable level; this also cuts windshield reflections.</li>
<li>Line up on the centerline and check the heading indicator against the runway.</li>
<li>Keep the airplane between and parallel to the edge lights, and check the instruments often.</li></ul>
<p>With nothing visible ahead, inexperienced pilots tend to relax <strong>right rudder</strong> and drift left after liftoff. After liftoff, confirm a positive climb on the attitude indicator, VSI and altimeter at the climb airspeed. Don't turn until you reach a safe maneuvering altitude. Turn the landing light off once the climb is well established (it reflects off haze), unless you're using it to be seen. <span class="src">AFH 11</span></p>
<p><strong>En route</strong>: <span class="src">AFH 11</span></p>
<ul><li>The first sign of reduced visibility is usually that ground lights gradually <strong>disappear</strong>.</li>
<li>A <strong>halo or glow</strong> around ground lights indicates ground fog.</li>
<li>Looking forward through haze, you see much less than looking straight down.</li>
<li>Over water, stars reflected on the surface can hide the horizon.</li></ul>
<p>Avoid VFR night flight if conditions below VFR minimums are expected. <span class="src">AFH 11</span></p>`,
      viz: { type: "experiment", opts: { id: "horizon" } },
      kdr: { k: "Night takeoff and climb; orientation and navigation; inadvertent IMC cues.", d: "Fly the climb on instruments and recognize vanishing ground lights.", r: "Flying into cloud you can't see; drifting left after liftoff.", codes: ["PA.XI.A.K5", "PA.XI.A.R2", "PA.XI.A.R6"] } },
    { id: "land", label: "Approach and landing · AFH 11", title: "Night approach and landing",
      body: `<p><strong>Finding the airport</strong>: <span class="src">AFH 11</span></p>
<ul><li>Fly toward the beacon until you can pick out the runway lights.</li>
<li>Positively identify the threshold and edge lights before you set up the pattern, then keep them in sight.</li>
<li>Set the heading bug to the runway heading as a pattern reference.</li></ul>
<p>Distance, height and speed are hard to judge at night, so lean on the <strong>altimeter and airspeed indicator</strong>. A low, shallow approach is definitely inappropriate. Use the VASI or PAPI when available, and cross-check the altimeter and VSI against your position on base and final.</p>`,
      viz: { type: "lights", opts: { mode: "papi" } },
      body2: `<p>Fly the same speeds and flap settings as by day. Turn the landing light on about halfway down final. <span class="src">AFH 11</span></p>
<p><strong>Round out</strong>: <span class="src">AFH 11</span></p>
<ul><li>With the landing light: begin when its beam reflects on the runway and you can clearly see the tire marks. Inexperienced pilots tend to round out too high.</li>
<li><strong>Without the landing light</strong>: begin when the far-end runway lights appear to rise above the nose. Then feel for the runway with small pitch and power changes.</li></ul>
<p>Blackout (no-light) landings belong in night training as an emergency procedure. When in doubt, go around.</p>${CFI}`,
      kdr: { k: "Night traffic pattern, approach and landing; landing with and without a landing light.", d: "Identify the runway, fly a stabilized approach on the VASI or PAPI, and round out at the right height.", r: "Low, shallow approach; rounding out too high.", codes: ["PA.XI.A.K5", "PA.XI.A.R3", "PA.XI.A.K8"] } },
    { id: "emerg", label: "Night emergencies · AFH 11 · C172S POH 3", title: "Engine or electrical failure in the dark",
      body: `<p><strong>Engine failure at night</strong> (AFH): <span class="src">AFH 11</span></p>
<ul><li>Fly the airplane at best glide, and turn toward an airport or away from congested areas.</li>
<li>Look for the cause (fuel selector, magnetos, primer) and restart if you can.</li>
<li>Declare the emergency. If you're already talking to a facility, stay on that frequency unless told to change.</li>
<li>If you know the terrain is suitable, aim for an <strong>unlighted</strong> part of it. If you can, choose a spot close to public access so rescuers can reach you.</li>
<li>Land into the wind.</li>
<li>Run the before-landing checklist. Check the landing light at altitude, and turn it on in time to light up the terrain.</li>
<li>Touch down at the slowest possible airspeed in a normal landing attitude. If you have no light and no outside reference, hold a level-landing attitude until you touch down.</li>
<li>After landing, turn off all switches and get out quickly.</li></ul>`,
      viz: { type: "emergflow", opts: { set: "night" } },
      body2: `<p><strong>Electrical problems</strong>: the C172S POH says to conserve battery power for the flaps and, at night, for the landing lights during landing. Keep the flashlight within easy reach. A spatial disorientation episode at night is an emergency: trust the attitude indicator. <span class="src">C172S POH 3 · PHAK 17</span></p>
<p>The AFH notes that continued flight into adverse weather and poor judgment cause more serious accidents than engine failures. The best night emergency plan is a conservative go/no-go decision. <span class="src">AFH 11</span></p>${CFI}`,
      kdr: { k: "Night engine failure and electrical failure procedures.", d: "Brief a night engine-out plan and how you'd conserve battery power.", r: "Landing in the dark with no plan; draining the battery.", codes: ["PA.IX.B.K1", "PA.IX.C.K1", "PA.XI.A.R2"] } },
    { id: "scn", label: "Flight decisions", title: "What can you see at night?",
      body: `<p>Separate the cues you can trust from the ones that can fool you after dark.</p>`,
      viz: { type: "scenario", opts: { set: "gl15" } },
      kdr: { k: "Night decisions: electrical failure, dark approaches and invisible weather.", d: "Handle a night failure and avoid night illusions.", r: "Night illusions and weather you can't see.", codes: ["PA.XI.A.R7", "PA.IX.C.R1", "PA.XI.A.R3", "PA.XI.A.R6", "PA.VIII.A.R1"] } },
  ],
};

export const reasoning = {
  "prep": {
    question: "Why can a well-chosen daytime checkpoint fail at night?",
    why: "A river, field or rail line may have no lights of its own. Its contrast against the ground can disappear, while lights from towns miles away remain conspicuous.",
    change: "Two towns look alike and the one you expect on the right appears ahead of you instead. Is the brighter one the best choice?",
    answer: "Avoid deciding by brightness. Verify the pattern of lights relative to a charted junction, compare the bearing and expected time, and cross-check a reliable position source. Ask for help early if unsure.",
    find: "night checkpoints,night preflight,red flashlight,black course line,temperature dew point spread",
    source: "AFH 11",
  },
  "equip": {
    question: "Why can a perfectly drawn runway hide a truck?",
    why: "A synthetic display uses an aircraft position and stored terrain to draw the runway. A temporary vehicle can be absent even when the map and the calculated position are accurate.",
    change: "The sensor picture also looks empty. Is that enough evidence to keep descending when your outside references disappear on a VFR flight?",
    answer: "No. Contrast and sensor limits can hide hazards too. Maintain VFR, and if the runway or the approach is in doubt, go around while you still have a safe way out.",
    find: "synthetic vision,SVS,infrared,enhanced flight vision,EFVS,night equipment,FLAPS",
    source: "PHAK 17 · AIM 5-4-22 · 14 CFR 91.155",
  },
  "def": {
    question: "Why can a flight logged entirely as day still require position lights?",
    why: "In the contiguous US the lights rule starts at sunset. There is still civil twilight left, and that time counts as day for logging.",
    change: "Sunset is 19:30 and you intend to be parked by 20:20 with a passenger. You have day currency only. What could a 15-minute delay change?",
    answer: "The delay could put you in the 20:30 passenger window while still flying. Plan enough margin or change the flight so you are certain to stay outside that window unless you have the required recent experience.",
    find: "night passenger currency,loggable night,morning civil twilight,night solo,night currency versus proficiency",
    source: "14 CFR 1.1, 61.57, 91.209",
  },
  "apt": {
    question: "Why key the runway lights before final when somebody else already turned them on?",
    why: "You can see the intensity but you cannot see how much of the previous pilot’s 15-minute interval remains. A fresh activation on the standard system starts a new interval.",
    change: "You keyed seven times on CTAF with no response. Why check the Chart Supplement first?",
    answer: "The lighting frequency may differ from CTAF, and some airports use a different system. Verify the published procedure, check outages and preserve room to go around or divert if you cannot identify a safe landing surface.",
    find: "PCL,runway lights timing out,clicks on CTAF,airport beacon,runway edge lights,RCLS,stop bar",
    source: "AIM 2-1-8 to 2-1-10",
  },
  "poslights": {
    question: "A green light appears left of a red one on traffic straight ahead. Why consider a head-on encounter?",
    why: "Each wing keeps its own color. Facing the other airplane puts its right wing on your left. If you are approaching head-on or nearly so, both pilots turn right. Check bearing and closure as you scan.",
    change: "You see just one white point straight ahead. Can you conclude that you are overtaking?",
    answer: "No. It may be a tail light, a landing light or something on the ground. Keep well clear and cross-check other cues. If you confirm an overtake, give way and alter course right to pass well clear.",
    find: "position lights,red green navigation lights,wingtip colors,white tail light,head on,converging aircraft",
    source: "AFH 11 · 14 CFR 91.113",
  },
  "illus": {
    question: "How could two dark approaches lead to opposite errors?",
    why: "Few ground lights can remove height cues and tempt you below the path. Exceptionally bright runway lights can make the runway seem close and tempt you to stay high. These are tendencies. Check independent evidence before changing the approach.",
    change: "Your home runway is 100 ft wide. Tonight the destination is 60 ft wide. What would happen if you descended until it filled the familiar width in your view?",
    answer: "The unfamiliar runway can look too small even when you are at the right height. Trying to make it look familiar risks a low approach. Verify altitude, distance and available glide guidance. Go around if unsure.",
    find: "runway width illusion,black hole approach,featureless terrain,ground lighting illusion,bright runway lights,night approach",
    source: "AIM 8-1-5 · AFH 11",
  },
  "vision": {
    question: "A light disappears when you look at it and returns when you look just to the left. Did it switch off?",
    why: "The faint image moved between a central region that relies on cones and a region rich in rods. It can fade without any change at the source. Keep scanning and check its bearing against fixed references.",
    change: "You look slightly to one side and stare there for several seconds. Now it fades again. What do you change?",
    answer: "Shift to a different off-center point. Take brief looks from above, below or beside the light. Overlap your scan so you can find it again and still check for other traffic.",
    find: "night vision,off center viewing,night blind spot,fovea,scanning technique,rods cones",
    source: "PHAK 17 · AFH 11",
  },
};
