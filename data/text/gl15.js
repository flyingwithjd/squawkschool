// GL15 lesson text · Night Operations. Sources: AFH (FAA-H-8083-3C) Ch 11; PHAK Ch 17 (vision); AIM 2-1, 4-3-24;
// 14 CFR 1.1, 61.1(b), 61.57(b), 61.87(o), 61.109(a)(2), 91.205(c), 91.209; C172S POH Sec 3, 4, 7 (facts only).
export default {
  sections: [
    { id: "route", label: "Night route planning · PHAK 2, 17 · AFH 11", title: "Planning a night route",
      body: `<p>By day you can spot a ridge, a tower or an open field and adjust. At night, rising terrain and clouds can stay invisible until you’re in them, and a dark patch below could be pasture or forest. So the choices you’d make in flight by day have to be made on the ground. <span class="src">AIM 5-1-2 · AFH 11 · RMH 3</span></p>
<h3>Build the route</h3>
<ol>
<li><strong>Raise your weather limits.</strong> Marginal VFR can be legal at night and still be a poor bet. In the FAA’s risk handbook, one pilot who accepts a 2,500 ft ceiling and 4 miles by day requires 5,000 ft and 8 miles at night. The Airplane Flying Handbook advises night VFR only with unrestricted visibility, favorable winds and no turbulence. Set your own [[night minimums|Personal minimums]] with your instructor. <span class="src">RMH 2 · AFH 11</span></li>
<li><strong>Favor lit, lower ground.</strong> A longer leg past towns and along a busy highway gives you a horizon, checkpoints and help nearby after a forced landing. Avoid long stretches over large bodies of water or empty country. The horizon can vanish there even on a clear night, and over water an engine failure in a single means ditching. <span class="src">AFH 11 · PHAK 2</span></li>
<li><strong>Keep lighted airports close.</strong> An engine failure makes nearby airports your best option. Check the Chart Supplement for lighting and how to switch it on, then check [[NOTAMs|NOTAM]] for outages and closures. Do this for your destination and each backup. <span class="src">PHAK 2 · AFH 11</span></li>
<li><strong>Set a minimum altitude for each leg.</strong> Find the highest terrain and obstacles in a band on both sides of your course, since wind drift is hard to see at night. The [[MEF]] in each quadrant is a starting point, and you add your own clearance. One useful benchmark is the off-route instrument rule: 1,000 ft above the highest obstacle within 4 NM, or 2,000 ft in designated mountainous areas. Then pick a legal cruising altitude at or above that floor. <span class="src">PHAK 2 · PHAK 17 · 14 CFR 91.177</span></li>
<li><strong>Look for towers.</strong> Some exceed 1,000 ft, and a few top 2,000 ft above ground. Their guy wires can reach about 1,500 ft out, so pass at least 2,000 ft to the side. A light may be out before any notice is issued, and new towers may be missing from the chart. <span class="src">AIM 7-6-4</span></li>
<li><strong>Trade height for options.</strong> A 172S glides about 1.5 NM per 1,000 ft in still air. From 4,000 ft above an airport that’s 6 NM at most, before wind, turns and maneuvering. Higher cruise widens that circle, within the limits of clouds, airspace and climb performance. Above 5,000 ft, consider oxygen. <span class="src">C172S POH 3 · AIM 8-1-2</span></li>
</ol>
<p>If you can, fly an unfamiliar route in daylight first. File a flight plan and ask for flight following. <span class="src">PHAK 17 · AC 91-92</span></p>
<h3>The usual mistake</h3>
<p>The trap is easing down a few hundred feet at a time to stay under lowering clouds. You give up the clearance you planned, over ground you can’t see. Compare the forecast cloud bases, converted to feet above sea level, with your minimum altitude before you go. If there’s no room between them, reroute over lower terrain or wait. In flight, if weather won’t let you hold your planned altitude, turn around early and land at an alternate with better weather. On arrival, stay above the highest terrain until a safe landing is assured. <span class="src">PHAK 17 · AC 91-92</span></p>`,
      viz: {"type":"skill","opts":{"id":"night-route"}},
      kdr: {"k":"At night, choose your route and minimum altitude on the ground. Favor lit, lower terrain with lighted airports nearby.","d":"Your highest obstacle is 3,900 ft MSL and you want 1,000 ft above it. What is the lowest westbound VFR cruising altitude that works?","r":"Descending bit by bit under lowering clouds erases your planned clearance. Turn back early.","codes":["PA.XI.A.K5","PA.XI.A.R6","PA.I.D.K1","PA.I.D.K2"]} },




    { id: "def", label: "What counts as night · 14 CFR 1.1, 61.57, 91.209", title: "Night definitions, currency and training",
      body: `<p>Three different clocks govern night flying in the contiguous U.S. Look up sunset, sunrise and twilight for your airport and date.</p>
<ul><li><strong>Position lights</strong> must be on from <strong>sunset to sunrise</strong>. In Alaska the rule applies when a prominent unlighted object can’t be seen from 3 statute miles away or the sun is more than 6° below the horizon. <span class="src">14 CFR 91.209(a)</span></li>
<li><strong>Logging [[night]] time and checking night equipment</strong> use the <strong>end of evening [[civil twilight]]</strong> to the <strong>beginning of morning civil twilight</strong>. The center of the sun is 6° below the horizon at those boundaries. Use the Air Almanac times converted to local time. <span class="src">14 CFR 1.1, 91.205(c) · AFH 11</span></li>
<li><strong>[[Passenger currency]]</strong> has a special window from <strong>1 hour after sunset to 1 hour before sunrise</strong>. To carry passengers in that window, you need 3 takeoffs and 3 full-stop landings inside it within the preceding 90 days, as sole manipulator of the controls. Match the aircraft category and class. If the aircraft requires a type rating, match the type too. <span class="src">14 CFR 61.57(b)</span></li></ul>`,
      viz: [{ type: "nightclock" }, { type: "night-distance" }],
      body2: `<p><strong>Private single-engine airplane training.</strong> Log at least 3 hours of night flight training with an authorized instructor. Include 10 takeoffs and 10 full-stop landings at an airport. Fly the traffic pattern for each landing. The training must include one night cross-country flight of <strong>over 100 NM total distance</strong>. <span class="src">14 CFR 61.109(a)(2)</span></p>
<p><strong>Check both distances.</strong> For this cross-country, at least one landing must be <strong>more than 50 NM</strong> in a straight line from your original departure point. Both tests are strict. A 110 NM trip whose farthest landing is exactly 50 NM out fails, and so does a trip of exactly 100 NM. <span class="src">14 CFR 61.1(b), 61.109(a)(2)(i)</span></p>
<p>Pilots who live and train in Alaska may receive a certificate marked “Night flying prohibited” and must complete the night training within 12 calendar months. <span class="src">14 CFR 61.110</span></p>
<p><strong>Student solo at night.</strong> Add night takeoffs, approaches, landings and go-arounds at the solo airport, and night navigation training nearby. The instructor who gave you that training within the 90 days before the flight must endorse your logbook for night solo in the specific make and model. The 5 SM night visibility minimum in <a href="/lesson/rg1/lim">student pilot limitations</a> also applies. <span class="src">14 CFR 61.87(o), 61.89</span></p>
<p><strong>Current isn’t the same as proficient.</strong> Three full stops at a bright, familiar airport don’t prepare you for a dark, unfamiliar one. Fly that approach with an instructor first.</p>`,
      kdr: { k: "In the lower 48, position lights follow sunset and sunrise. Night logging follows the civil twilight boundaries.", d: "Morning civil twilight begins at 06:00 and sunrise is 06:30. How would you count a 05:45 full stop?", r: "You can log night time, but the night passenger currency window closed at 05:30, one hour before sunrise.", codes: ["PA.I.A.K1", "PA.XI.A.R5"] } },
    { id: "vision", label: "Night vision · AFH 11 · PHAK 17", title: "Night vision",
      body: `<p>In the dark you see with the rods outside the center of your eye. The center of the [[fovea|Fovea]] holds only cones, which need brighter light. This is the [[scotopic vision|Scotopic vision]] introduced in <a href="/lesson/gl17/eyes">vision in flight</a>. <span class="src">AFH 11 · PHAK 17</span></p>
<ul><li>At dusk, [[mesopic vision|Mesopic vision]] mixes [[rods and cones|Rods and cones]]. You may still see the horizon while losing the shape of an airplane, so start using off-center viewing early.</li>
<li>In full darkness, looking straight at a faint light puts it in your [[night blind spot|Night blind spot]], the central 5–10° of your view. Unlike the blind spot at the optic nerve, this one affects both eyes at once, and it hides larger objects the farther away they are. A light that vanishes may still be coming toward you. <span class="src">PHAK 17 · AFH 11</span></li></ul>`,
      viz: { type: "nightvision" },
      body2: `<h3>Scanning in the dark</h3>
<p>[[Off-center viewing]] means looking about 10° above, below or to either side of a dim target. Even there, an image held still fades as the rods stop responding, so shift to another off-center point within 2–3 seconds. Scan in sectors about 30° wide, overlapping each by about 10°. <span class="src">PHAK 17</span></p>
<h3>Protect your night vision</h3>
<p>Full [[dark adaptation]] takes about <strong>30 minutes</strong>. A bright light lasting a second or more undoes much of it. Close one eye before a bright exposure when it’s safe. The brief flashes of anticollision lights don’t impair adaptation. <span class="src">AFH 11 · AIM 8-1-6</span></p>
<p>Keep panel lights as dim as you can while still reading the instruments. Red light distorts chart colors, so use dim white light for charts. Wear neutral gray sunglasses in bright daylight before a night flight. <span class="src">AIM 8-1-6 · PHAK 17</span></p>
<p>Rods are hungry for oxygen. Night vision declines measurably above about <strong>4,000 ft pressure altitude</strong>, and the AIM recommends supplemental oxygen above 5,000 ft at night. Smoking, fatigue and alcohol also degrade it. After time at 12,000 ft, descending may not restore sharp vision for over an hour. <span class="src">PHAK 17 · AIM 8-1-2</span></p>`,
      kdr: { k: "Looking about 10° to one side of a faint light puts its image on a region rich in rods.", d: "Draw a dot for traffic. Mark three places around it where you could pause your gaze during a night scan.", r: "Even off center, staring can make the light fade. Shift your gaze within two or three seconds.", codes: ["PA.XI.A.K1", "PA.XI.A.K5", "PA.XI.A.R3"] } },
    { id: "illus", label: "Night illusions · AFH 11 · PHAK 17", title: "Night illusions",
      body: `<p>At night, scattered lights can mislead you about which way is level, whether something is moving and how high you are.</p>
<ul><li><strong>[[False horizon|False horizon]].</strong> A sloping line of town lights, a shoreline, or ground lights blending with stars can pass for the horizon. Rolling to match it puts you in a real bank. Trust the attitude indicator.</li>
<li><strong>[[Autokinesis|Autokinesis]].</strong> A single light stared at for about 8 to 10 seconds seems to wander. Chasing it can cost you control. Keep your eyes moving. <span class="src">AIM 8-1-5 · PHAK 17</span></li>
<li><strong>[[Reversible perspective illusion]].</strong> Traffic on a parallel course can appear to be moving away when it’s approaching. Read its position lights and its position against the horizon.</li>
<li><strong>[[Flicker vertigo]].</strong> Light flickering 4 to 20 times a second can cause nausea and dizziness. If anticollision lights reflecting off cloud cause trouble, turn them off. <span class="src">PHAK 17-26–27 · AFH 11</span></li></ul>`,
      viz: { type: "approachillusion" },
      body2: `<h3>How the runway can fool you</h3>
<ul><li>On a [[Black hole approach]] over dark terrain or water, you lose the cues used to judge height. The runway seems farther away and you feel high, so you tend to fly low and can land short.</li>
<li>Unusually <strong>bright runway and approach lights</strong> make the runway seem closer, so you tend to fly high. <span class="src">AIM 8-1-5 · AFH 11</span></li></ul>
<p><strong>Both can occur on the same approach.</strong> You can’t predict which will win, so fly your planned altitudes and the glidepath. The width and slope illusions from <a href="/lesson/gl17/opt">optical illusions</a> apply at night too. A city on higher ground beyond the runway also tends to draw you low.</p>
<p>Roads and moving trains can look like a runway. Confirm the airport and alignment before descending, and go around whenever your position or glidepath is in doubt. <span class="src">AFH 11 · PHAK 17</span></p>`,
      kdr: { k: "Dark water removes height cues. A normal approach can feel high enough to tempt you below the glidepath.", d: "Your usual runway is 100 ft wide. Compare a 60 ft and a 150 ft runway on otherwise identical approaches. Which could make you feel too low?", r: "Very bright runway lights can tempt you to stay high. Fly your planned altitudes and the glidepath.", codes: ["PA.XI.A.K8", "PA.XI.A.R3", "PA.I.H.K1k"] } },
    { id: "equip", label: "Pilot and airplane equipment · AFH 11 · 14 CFR 91.205(c), 91.209", title: "Night equipment and aircraft lights",
      body: `<p><strong>Your kit.</strong> Carry at least one reliable flashlight, ideally dimmable with white and red light, plus spare batteries within reach. Use white for preflight and dim white for charts. Dim your tablet before taxi. Organize the cockpit so everything is in reach, and carry the adjacent chart, because city lights are visible from far beyond your route. <span class="src">AFH 11</span></p>
<p><strong>The airplane.</strong> Night VFR adds the [[FLAPS items|Night VFR equipment]] from <a href="/lesson/rg3/eq">required VFR equipment</a>: spare fuses if used, a landing light if flying for hire, anticollision lights, position lights and an adequate power source. The airplane’s own <a href="/lesson/gl2/koel">equipment list</a> can add more. The 172S NAV III list, for example, also requires the cockpit flood light, compass light and switch panel lighting for night VFR. <span class="src">14 CFR 91.205(c) · C172S POH 2</span></p>
<p><strong>A failed light.</strong> Even when a second landing light meets the minimum, the broken one must be repaired or properly deferred through the <a href="/lesson/gl11/inop">inoperative equipment process</a>. Then ask whether you’d accept losing the remaining light on this flight. <span class="src">14 CFR 91.213</span></p>`,
      viz: [{type:"mnemo", opts:{set:"flaps"}},{type:"vision-systems"}],
      body2: `<h3>Using the lights</h3>
<p>Anticollision lights stay on day and night unless the pilot in command decides turning them off is safer. Switch strobes off on the ground when they bother others and in flight when cloud reflects the flashes. The 172S handbook warns that those reflections can cause vertigo. Position lights stay on. <span class="src">14 CFR 91.209 · AIM 4-3-24 · C172S POH 7</span></p>
<p>To be seen, the FAA encourages landing lights on below 10,000 ft, day or night, especially within 10 miles of an airport. The 172S handbook recommends using the taxi light for this in the pattern or en route to extend landing light life. <span class="src">AIM 4-3-24 · C172S POH 4</span></p>
<h3>The runway looks clear on the display.</h3>
<p>[[Synthetic vision]] draws terrain from a stored database and your calculated position, so a temporary obstacle such as a vehicle on the runway can be missing. An enhanced flight vision system ([[EFVS]]) shows a live infrared or radar image, which depends on contrast and conditions. Neither replaces the flight visibility and cloud clearance VFR requires. <span class="src">PHAK 17 · 14 CFR 91.155</span></p>`,
      kdr: { k: "Check your night kit separately from the airplane’s required lights, electrical supply and spare fuses where applicable.", d: "Rebuild FLAPS from memory. Which item depends on flying for hire, and when do spare fuses matter?", r: "Even if one working landing light meets the minimum, a failed second light needs review under §91.213 before takeoff.", codes: ["PA.XI.A.K3", "PA.XI.A.K4", "PA.I.B.K3", "PA.XI.A.R7"] } },
    { id: "poslights", label: "Reading position lights · AFH 11", title: "Reading position lights",
      body: `<p>Steady [[position lights|Position lights]], also called [[navigation lights|Navigation lights]], are red on the left wingtip, green on the right and white facing aft. Picture them from the other pilot’s seat. With traffic straight ahead: <span class="src">AFH 11</span></p>
<ul><li><strong>Green on your left, red on your right.</strong> It’s coming toward you.</li>
<li><strong>Only red.</strong> You see its left side, so it’s crossing toward your left.</li>
<li><strong>Only green.</strong> You see its right side, so it’s crossing toward your right.</li>
<li><strong>White tail light.</strong> You see it from behind. A lone white light could also be a landing light or a light on the ground.</li></ul>`,
      viz: { type: "poslights" },
      body2: `<h3>Who gives way</h3>
<p>Apply the <a href="/lesson/gl4/row">right-of-way rules</a> to what the colors show. Between two airplanes converging at the same altitude:</p>
<ul><li>Red light off your right side: that airplane is on your right, so you give way.</li>
<li>Green light off your left side: you’re on its right, so it should give way. Be ready to act anyway.</li>
<li>Red and green ahead: both turn right. Overtaking a white tail light: you pass on its right. <span class="src">14 CFR 91.113(d)–(f)</span></li></ul>
<p>A light that holds a steady bearing and grows brighter is a collision threat. Maneuver early without waiting for a perfect identification. <span class="src">AIM 8-1-8</span></p>`,
      kdr: { k: "Read the wingtip colors from the other pilot’s seat. Red marks that pilot’s left wing and green the right.", d: "Draw two airplanes nose to nose. Label the colors each pilot sees from left to right.", r: "A steady bearing with decreasing range signals collision risk. Color alone can’t tell you who has priority.", codes: ["PA.XI.A.K7", "PA.XI.A.R1"] } },
    { id: "apt", label: "Airport lighting · AIM 2-1 · AFH 11", title: "Using airport and obstruction lights at night",
      body: `<p>The colors and codes are in <a href="/lesson/ap5/rwy">runway and taxiway lights</a> and <a href="/lesson/ap5/bcn">beacons and pilot-controlled lighting</a>. At night the skill is using them to find the right field and keep the lights on.</p>
<p><strong>Find the field.</strong> Near a city, airport lights blend into the surrounding lights, so know where the airport lies relative to town before you arrive. Watch several cycles of the [[airport beacon]]. White and green is a lighted land airport, and a quick double white marks a military field. A pair of synchronized white flashes, one on each side of the threshold, is a runway end identifier that helps pick the runway out of clutter. <span class="src">AFH 11 · AIM 2-1-3, 2-1-9</span></p>
<p><strong>Keep the lights on.</strong> Before departure, look up the [[pilot-controlled lighting]] frequency in the Chart Supplement, since sectionals don’t show it and it may differ from the common traffic advisory frequency, and review NOTAMs for outages. Key the mic <strong>7 times within 5 seconds</strong> for full intensity. Receivers near other airports on the same frequency may be set to low sensitivity, so key again when close. Always reactivate over the airport or just before final, even if the lights are on, to get a fresh 15 minutes. <span class="src">AIM 2-1-8 · AFH 11</span></p>`,
      viz: [{ type: "lights", opts: { mode: "pcl", inUse:true } }, { type: "obstruction" }],
      body2: `<p><strong>Read the runway.</strong> Runway ends show green toward arriving traffic and red toward the runway. On rollout, yellow [[runway edge lights]] mark the last 2,000 ft or half of an instrument runway, whichever is less. [[Runway centerline lights]] alternate red and white from 3,000 ft remaining and turn all red for the last 1,000 ft. You can ask the tower to adjust intensity, or step pilot-controlled lights down with 5 or 3 clicks where supported. <span class="src">AIM 2-1-4, 2-1-5, 2-1-7, 2-1-8</span></p>
<p><strong>Obstructions change after dark.</strong> Flashing or steady red [[obstruction lights]] mark towers at night. High-intensity white lights flash by day and dim at night. A tower with [[dual lighting]] switches from flashing white by day to red at night, so a landmark can look different on the return leg. Don’t rely on your eyes alone to avoid unlit terrain or even lighted towers. <span class="src">AIM 2-2-3, 5-1-2</span></p>
<p><strong>Wires across a river.</strong> Some towers carrying transmission lines flash three levels of white light in sequence: <strong>middle, top, lower</strong>. That warns of the hanging wire span, or [[catenary]]. The lowest light approximates the bottom of the span. On an ordinary tall tower the levels flash together. <span class="src">AIM 2-2-3</span></p>`,
      kdr: { k: "On standard pilot-controlled lights, seven mic clicks within five seconds request maximum intensity. Check the published lighting frequency.", d: "The standard lighting interval is 15 minutes. After five minutes you make another valid activation. How much time is left now?", r: "Another pilot’s 15 minutes may be nearly up. Reactivating before final starts a fresh interval.", codes: ["PA.XI.A.K2"] } },
    { id: "prep", label: "Preparation and preflight · AFH 11", title: "Night flight preparation and preflight",
      body: `<p><strong>Study the evening weather.</strong> Pay close attention to wind, since drift is harder to see, and to the temperature–dew point spread. A spread shrinking from 4°C to 1°C on a clear, calm evening warns of fog. <span class="src">AFH 11 · PHAK 12</span></p>
<p><strong>Plan the route and fuel.</strong> Night VFR requires a 45-minute fuel reserve. The next page, <a href="/lesson/gl15/route">planning a night route</a>, covers choosing your path, altitude and weather limits. <span class="src">14 CFR 91.151</span></p>
<p><strong>Plan your checkpoints.</strong> Pick lit highway junctions, the shape of a town, airport beacons and lighted towers. Unlit rivers and roads disappear, and distant cities look closer than they are. Note the expected time for each and confirm it with a second source.</p>
<p><strong>Prepare the chart.</strong> Draw course lines in black, which stays visible in dim light. Load GPS waypoints and verify the database before takeoff. <span class="src">AFH 11</span></p>`,
      viz: { type: "worked", opts: { example: "gl15/prep" } },
      body2: `<h3>Walk around with a white light</h3>
<p>Do the full daytime preflight. Sweep the ramp with your flashlight for ladders, chocks and holes. Turn every aircraft light on briefly. Tap each position light, and if it blinks, find the cause before flying. During training, practice flying with the panel lights off and, with an instructor, recovering from unusual attitudes. <span class="src">AFH 11</span></p>`,
      kdr: { k: "As the air cools toward the dew point after dark, fog or low clouds can hide your checkpoints.", d: "The temperature falls from 12°C to 9°C with the dew point steady at 8°C. How much did the spread shrink?", r: "A spread narrowing from 4°C to 1°C raises concern about fog. Check reports and forecasts to assess the risk.", codes: ["PA.XI.A.R6", "PA.XI.A.K5"] } },
    { id: "ground", label: "Start, taxi and run-up · AFH 11 · AIM 4-3-24", title: "Night start, taxi and run-up",
      body: `<p><strong>Before starting,</strong> arrange everything you’ll need within reach. Clear the propeller area carefully. In the 172S the beacon comes on before engine start to warn people nearby, but a light doesn’t replace looking. <span class="src">AFH 11 · C172S POH 4</span></p>
<p><strong>Taxi slowly</strong> and follow painted lines. Turn the taxi light on when moving and off when stopped or yielding, which signals your intent and spares other pilots’ night vision. Do the instrument check while rolling. <span class="src">AFH 11 · AIM 4-3-24</span></p>
<p><strong>At a runway crossing,</strong> the usual <a href="/lesson/ap3/hold">hold short rules</a> apply. Before crossing, verify that the clearance matches the sign. At your discretion, turn on all exterior lights while crossing. If you’re unsure of your position, stop and ask for progressive taxi instructions. <span class="src">AIM 4-3-18, 4-3-24 · AFH 11</span></p>
<p><strong>[[Run-up]].</strong> Hold the brakes firmly and watch a fixed reference beside you. With little visible ahead, the airplane can creep forward unnoticed. <span class="src">AFH 11</span></p>`,
      viz: { type: "experiment", opts: { id: "taxi" } },
      kdr: { k: "Taxi slowly at night, use the taxi light to signal movement and watch a side reference during the run-up.", d: "Sketch the four yellow lines on Bravo. Where should the nose stop if Ground says to hold short?", r: "Stopping the wheels short can leave the nose over the line. Keep the entire airplane behind the solid lines.", codes: ["PA.XI.A.K6", "PA.XI.A.R4", "PA.XI.A.R2"] } },
    { id: "climb", label: "Takeoff, climb and navigation · AFH 11", title: "Night takeoff, climb and navigation",
      body: `<p><strong>Before adding power,</strong> confirm the runway by its signs, markings and heading. Turn the landing light on when cleared for takeoff or when starting the roll at a nontowered field. Line up midway between the edge lights. <span class="src">AFH 11 · AIM 4-3-24</span></p>
<p><strong>With nothing visible ahead</strong>, use the instruments. Rotate at the normal speed (55 KIAS in the 172S) and confirm a positive climb on the attitude indicator, altimeter and vertical speed indicator while holding climb speed. A nose-up attitude alone doesn’t prove you’re climbing. Acceleration can also feel like a steep pitch-up, the <a href="/lesson/gl17/sd">somatogravic illusion</a>, and pushing forward in response flies you toward the ground.</p>
<p>Hold right rudder to stay straight. Without outside references, pilots tend to relax it and drift left. Don’t turn until reaching a safe altitude. Once the climb is established, the AFH suggests turning off the landing light unless you need it for collision avoidance, because its reflection in haze can be disorienting. <span class="src">AFH 11 · C172S POH 4</span></p>`,
      viz: { type: "experiment", opts: { id: "horizon" } },
      body2: `<h3>Look along the route as well as down</h3>
<p>The first sign of worsening weather at night is usually ground lights gradually disappearing. A halo or glow around lights means ground fog. Lights directly below can look clear through a layer that blocks your view ahead, because a shallow sight line passes through more of it. Over water, reflected stars can erase the horizon. <span class="src">AFH 11</span></p>
<p>When lights ahead start to vanish, turn back toward clear conditions or divert while you still have room, and ask ATC for help early. <span class="src">AFH 11 · PHAK 17</span></p>`,
      kdr: { k: "A nose-up attitude alone doesn’t prove a climb. Check airspeed and the trends on the altimeter and VSI.", d: "After a dark takeoff, the attitude indicator shows a nose-up attitude. Name the other indications you would check to confirm a climb.", r: "A hillside row of lights that looks level can hide a real bank. On the attitude indicator, the low wing sits below the horizon bar.", codes: ["PA.XI.A.K5", "PA.XI.A.R2", "PA.XI.A.R6"] } },
    { id: "land", label: "Approach and landing · AFH 11", title: "Night approach and landing",
      body: `<p><strong>Positively identify the runway</strong> early. Fly toward the beacon until you can make out the runway lights. Look for the green threshold, follow the white edges to the red far end, and match the layout to the airport diagram. A parallel taxiway has the same heading but blue edge lights.</p>
<p>Keep the runway lights in sight throughout the pattern. Set the heading bug to the runway heading and allow time for the before-landing checklist. <span class="src">AFH 11</span></p>`,
      viz: [{type:"night-field"}, {type:"lights", opts:{mode:"papi"}}],
      body2: `<p><strong>A stable descent.</strong> Fly the same speeds and flap settings as by day, 60–70 KIAS with full flaps in the 172S. Avoid a long, flat approach. Monitor the altimeter and vertical speed against your position, using about 300 ft per nautical mile on a 3° path. <span class="src">AFH 11 · C172S POH 4 · AIM 2-1-2</span></p>
<p>A PAPI is visible up to 20 miles at night, but it typically provides obstacle clearance only within 10° of the centerline and 3.4 NM of the threshold. Don’t descend on it until aligned with the runway. <span class="src">AIM 2-1-2</span></p>
<p><strong>Landing light.</strong> The 172S checklist turns the landing and taxi lights on before landing. The AFH describes turning it on about halfway down final, since from higher up the beam usually doesn’t reach the ground and can reflect off haze.</p>
<p><strong>Roundout.</strong> Inexperienced pilots tend to round out too high. Continue down until you see tire marks in the landing light, then round out smoothly. Without a landing light, start the roundout when the far-end runway lights appear to rise above the nose, and use power and pitch to feel for the runway. Go around if the approach is unstable. <span class="src">AFH 11 · C172S POH 4</span></p>`,
      kdr: { k: "Runway edges help you check alignment. Once visually aligned with the runway, use the PAPI to check glidepath.", d: "Two strips run parallel. One has blue edges and the other has white edges with green lights across the near end. Which is the runway?", r: "The heading can match on either strip. Blue edge lights warn you that you’ve picked the taxiway.", codes: ["PA.XI.A.K5", "PA.XI.A.R3", "PA.XI.A.K8"] } },
    { id: "emerg", label: "Night emergencies · AFH 11 · C172S POH 3", title: "Night emergencies",
      body: `<h3>Engine failure</h3>
<ol><li><strong>Fly.</strong> Hold control and set best glide, 68 KIAS in the 172S. Turn toward an airport or away from congested areas.</li>
<li><strong>Try a restart.</strong> In the 172S: fuel shutoff in, selector BOTH, fuel pump on, mixture rich, magnetos BOTH. See <a href="/lesson/em1/restart">engine restart</a>.</li>
<li><strong>Call.</strong> Declare the emergency. If you’re already talking to ATC, stay on that frequency.</li>
<li><strong>Choose a site.</strong> If you know the nearby terrain is suitable, plan to land on an unlighted part of it. Consider a spot near public access so rescuers can reach you. Stay oriented to the wind and avoid landing downwind.</li>
<li><strong>Land.</strong> Complete the checklist. Check the landing light at altitude and turn it on in time to light the terrain. Touch down in a normal landing attitude at the slowest possible speed. With no landing light and no outside references, hold a level landing attitude until touchdown. Then turn everything off and get out. <span class="src">AFH 11 · C172S POH 3</span></li></ol>`,
      viz: { type: "emergflow", opts: { set: "night" } },
      body2: `<h3>Electrical failure</h3>
<p>In the 172S NAV III, a LOW VOLTS warning with negative battery current means the battery is carrying the load. The magnetos keep the engine running after the battery is flat. If one reset doesn’t restore charging, the checklist has you turn the alternator side of the master switch off and shed load immediately: avionics bus 1, pitot heat, beacon, landing, taxi, nav and strobe lights. Tune and select the first radio (<code>COM1</code>) before switching off avionics bus 2. Then land as soon as practical. <span class="src">C172S POH 3</span></p>
<p>That turns off your exterior lights, so tell ATC while you still have radios. Save the landing light for landing and delay flaps until landing is assured, because the flap motor draws heavily while running. Keep a flashlight in reach. When the main bus drops below 20 volts, the standby battery powers the essential bus for at least 30 minutes. <span class="src">C172S POH 3 · AFH 11</span></p>
<p class="note">Procedures here follow the AFH and the 172S NAV III handbook. Use the checklist for the airplane you fly.</p>`,
      kdr: { k: "After engine failure at night, control and best glide come first. Choose a reachable site using known terrain and wind.", d: "After power loss at night you see an unlit gap between you and two rows of lights. Name two hazards that could be hidden there.", r: "Lights ahead can be beyond glide range. Darkness closer in can hide water and power lines.", codes: ["PA.IX.B.K1", "PA.IX.C.K1", "PA.XI.A.R2"] } },
    { id: "scn", label: "Flight decisions", title: "Night flight decisions",
      body: `<p>Separate the cues you can trust from the ones that can fool you after dark.</p>`,
      viz: { type: "scenario", opts: { set: "gl15" } },
      kdr: { k: "Town lights fading ahead can warn of cloud before you see it. Preserve a clear way out while still VFR.", d: "You’re in cloud near high terrain at night without an instrument rating. Rehearse a Mayday call. What help do you need?", r: "Searching below for lights can let a bank steepen unnoticed. Rely on working flight instruments and seek help immediately.", codes: ["PA.XI.A.R7", "PA.IX.C.R1", "PA.XI.A.R3", "PA.XI.A.R6", "PA.VIII.A.R1"] } },
  ],
};

export const reasoning = {
  "route": {
  "question": "Your direct night route crosses dark hills with no airports in between. What would a longer route along the lit valley buy you?",
  "why": "More places to land and a visible horizon. Lighted airports along the valley stay within gliding distance for much more of the trip, and town lights help you stay oriented. Lower terrain also allows a lower safe altitude.",
  "change": "Tonight the cloud base sits just above the lowest altitude that safely clears the hills. What are your options?",
  "answer": "Reroute over lower terrain where a safe altitude fits under the clouds, or postpone. Squeezing between cloud and high ground at night gives up the clearance you planned.",
  "find": "night route planning,minimum night altitude,night cross-country route,night personal minimums,route over dark terrain",
  "source": "PHAK 2 · PHAK 17 · AFH 11"
},




  "emerg": {
    question: "Your engine quits at night. Two rows of lights lie beyond a dark gap. What could that darkness hide, and when is a dark area a good choice?",
    why: "It could hide water, trees or wires. A dark area is a good choice only when you already know the terrain there is suitable, because unlit ground is less likely to hold buildings.",
    change: "At night in a Nav III 172S, the engine runs smoothly at cruise power. LOW VOLTS stays on and M BATT reads −18 A. What’s running out?",
    answer: "Stored battery energy. Turn the alternator off, shed electrical load and land as soon as practical. The magnetos keep the engine running after the battery is flat.",
    find: "night emergency,forced landing at night,low volts,main battery discharge,load shedding,glide range",
    source: "AFH 11 · C172S POH 3, 7",
  },
  "equip": {
    question: "Before a night flight the steady red light on the left wingtip is out, but the beacon still flashes. Which required system has failed, and why can’t the beacon cover for it?",
    why: "The position light system has failed. Position lights and anticollision lights are separate requirements. The steady red light shows other pilots your left side, and a flashing beacon can’t convey that.",
    change: "Your position lights work, but a passenger is dazzled by the strobes reflecting off low cloud. Which lights can the pilot turn off in the interest of safety?",
    answer: "The pilot in command may switch off the anticollision lights when conditions make that safer. Keep the required position lights on.",
    find: "position lights,strobes,anticollision,FLAPS,night VFR equipment",
    source: "14 CFR 91.205(c), 91.209",
  },
  "land": {
    question: "Two lit strips lie ahead, A and B. Which one is the runway, and what tells you?",
    why: "A is the runway. It has green threshold lights at the near end, white edge lights changing to yellow, and red lights at the far end. B is a curving road with headlights and taillights.",
    change: "The beacon is visible, but neither bright strip matches the diagram. Would descending to get a closer look solve the problem?",
    answer: "Stay at a safe altitude and verify the identification clear of terrain and traffic. On final, go around if unsure. Brightness tells you very little about what is below.",
    find: "runway identification,airport beacon,wrong surface,parallel taxiway",
    source: "AFH 11 · AIM 2-1",
  },
  "land/2": {
    initial: {papi:2.7},
    question: "Why can an approach feel too high over dark terrain even as you slip below the glidepath?",
    why: "Dark terrain hides the cues you use to judge height, so a normal or even low path can feel high. Lowering the nose to fix that impression takes you further below the glidepath.",
    change: "You’re aligned and see three red PAPI lights and one white. The sight picture still feels high. What does the light pattern tell you?",
    answer: "You’re below the indicated path. Cross-check altitude, descent rate, position and airspeed. Correct promptly if you can stay stabilized, otherwise go around.",
    find: "night approach,black hole,PAPI,VASI,roundout,landing light",
    source: "AFH 11 · AIM 2-1-2",
  },
  "ground": {
    question: "You’re holding short of Runway 9 at night and Ground clears you to cross. What do you do before and during the crossing?",
    why: "Read back the clearance, confirm it matches the sign, and look both ways and along final. Turn on your exterior lights, cross, and continue until the whole airplane is past the far hold line.",
    change: "Ground clears you to cross Runway 10. The sign reads 9–27. Now what?",
    answer: "Stay short. State the taxiway and sign you see and resolve the mismatch. A crossing clearance for a different runway does not apply here.",
    find: "night taxi,hold line,progressive taxi,runway crossing,run-up,creeping",
    source: "AIM 2-3-5 · 4-3-18 · AFH 11",
  },
  "climb": {
    question: "After a night takeoff, the town lights slope up to your right while the attitude indicator shows wings level. What happens if you bank to level those lights?",
    why: "You enter a real left bank. The lights follow a hillside and form a false horizon. Matching them tilts the airplane, and only the instruments show it.",
    change: "The town lights now look level, but your heading is changing. How can you tell whether you’re turning?",
    answer: "Read the bank on the attitude indicator. Cross-check the turn coordinator and the direction your heading is changing. Check altitude and airspeed as well. For VFR you still need adequate outside references.",
    find: "night departure,positive climb,lights disappearing,night haze,sloping town,false horizon",
    source: "AFH 11 · PHAK 17",
  },
  "prep": {
    lessonStart: true,
    initial: 1,
    question: "Your daytime route uses a river bend and a lit highway junction as checkpoints. Which will serve you at night, and why?",
    why: "The lit junction. An unlit river loses its contrast with the banks after dark, while the junction’s lights keep a recognizable shape.",
    change: "Two towns look alike and the one you expect on the right appears ahead of you instead. Is the brighter one the best choice?",
    answer: "Avoid deciding by brightness. Verify the pattern of lights relative to a charted junction, compare the bearing and expected time, and cross-check a reliable position source. Ask for help early if unsure.",
    find: "night checkpoints,night preflight,red flashlight,black course line,temperature dew point spread",
    source: "AFH 11",
  },
  "equip/2": {
    question: "A truck is crossing the runway. Why might the runway still look clear on a synthetic vision display?",
    why: "Synthetic vision draws from a stored database. The database holds terrain and the runway but has no record of a truck that just drove on.",
    change: "Haze hides the runway outside, but the synthetic view looks clear. What should a VFR pilot do?",
    answer: "Break off the approach and stay in visual conditions. A synthetic image doesn’t provide the flight visibility VFR requires and can omit obstacles.",
    find: "synthetic vision,SVS,infrared,enhanced flight vision,EFVS,night equipment,FLAPS",
    source: "PHAK 17 · AIM 5-4-22 · 14 CFR 91.155",
  },
  "def": {
    lessonStart: true,
    initial: {time:75},
    question: "It’s 19:45. The sun set at 19:30 and civil twilight ends at 20:00. Why must your position lights be on when you can’t yet log night time?",
    why: "The two rules use different clocks. Position lights are required from sunset, while loggable night begins at the end of evening civil twilight. These 30 minutes count as day.",
    change: "Sunset is 19:30 and you intend to be parked by 20:20 with a passenger. You have day currency only. What could a 15-minute delay change?",
    answer: "The delay could put you in the 20:30 passenger window while still flying. Plan enough margin or change the flight so you are certain to stay outside that window unless you have the required recent experience.",
    find: "night passenger currency,loggable night,morning civil twilight,night solo,night currency versus proficiency",
    source: "14 CFR 1.1, 61.57, 91.209",
  },
  "def/2": {
    question: "You land at Lake, 30 NM from Home, then at Pine, exactly 50 NM from Home. The night training flight totals 110 NM including the return. Why doesn’t it qualify for the private airplane night cross-country?",
    why: "The total clears 100 NM. You also need a landing more than 50 NM in a straight line from your original departure point. Even after you stop at Lake, measure from Home.",
    change: "On a night training flight you fly 55 NM from Home to Ridge, overfly Ridge and land back at Home. Does it meet both cross-country distance requirements?",
    answer: "No. The trip covers 110 NM, but your only landing is at Home. To count for this night cross-country, the flight needs a landing beyond the 50 NM ring.",
    find: "night cross-country,night training,50 NM,100 NM,straight-line distance,original point of departure",
    source: "14 CFR 61.1(b), 61.109(a)(2)(i)",
  },
  "apt": {
    question: "Why key the runway lights before final when somebody else already turned them on?",
    why: "To restart the 15-minute timer. You can’t see how much of the previous pilot’s interval is left, and a fresh activation on a standard system gives you the full 15 minutes.",
    change: "You keyed seven times on CTAF with no response. Why check the Chart Supplement first?",
    answer: "The lighting frequency may differ from CTAF, and some airports use a different system. Verify the published procedure, check outages and preserve room to go around or divert if you cannot identify a safe landing surface.",
    find: "PCL,runway lights timing out,clicks on CTAF,airport beacon,runway edge lights,RCLS,stop bar",
    source: "AIM 2-1-8 to 2-1-10",
  },
  "apt/2": {
    question: "Towers on opposite banks of a river flash white lights in sequence, middle, top, then bottom. What hazard could cross the dark gap?",
    why: "Power lines. Here the white lights flash middle, top, then lower on the supports. Trace the wires and compare their height at the bank with their height over the river. The low lights only approximate the low point of the span.",
    change: "You saw a white flash on a different tower this afternoon. Now you see red lights there. Could it be the same tower?",
    answer: "Yes. A dual system flashes white by day and uses flashing and steady red lights at night. A high-intensity white system can instead keep flashing white at reduced intensity. Check the position against the chart.",
    find: "catenary,catenary lighting,wire span,wires across a river,power lines over a river,overhead transmission lines,middle top bottom,middle top lower,flashing white lights on towers,obstruction lighting sequence,wire strike,dual lighting,white obstruction lights",
    source: "AIM 2-2-3",
  },
  "poslights": {
    lessonStart: true,
    initial: {heading:180},
    question: "You’re flying north and see two lights straight ahead, green on your left and red on your right. Which way is the other airplane flying?",
    why: "Toward you, roughly south. Green marks its right wing, which appears on your left when you face each other. If you’re head-on or nearly so, both pilots turn right.",
    change: "You see a single white light straight ahead. What could it be, and how do you respond?",
    answer: "It could be a tail light, a landing light or a light on the ground. Watch its bearing and brightness and stay well clear. If you confirm you’re overtaking, give way and pass on the right.",
    find: "position lights,red green navigation lights,wingtip colors,white tail light,head on,converging aircraft",
    source: "AFH 11 · 14 CFR 91.113",
  },
  "illus": {
    question: "You’re on final with no lights between you and the runway. If you trust the picture alone, where are you likely to end up?",
    why: "Too low. Without ground cues you tend to feel higher than you are and descend below the glidepath. This is the black hole illusion.",
    change: "On another dark approach the runway and approach lights are unusually bright. How does that change the likely error?",
    answer: "It tends to reverse it. Very bright lights make the runway seem closer, so pilots fly high. Since both effects can be present, rely on planned altitudes and glidepath guidance.",
    find: "runway width illusion,black hole approach,featureless terrain,ground lighting illusion,bright runway lights,night approach,no ground lights before runway,unlit approach",
    source: "AIM 8-1-5 · AFH 11",
  },
  "vision": {
    question: "A faint light disappears when you look straight at it and returns when you look just to its left. Why?",
    why: "Looking aside moves the image off the cone-only center of your retina and onto light-sensitive rods. The light itself never changed.",
    change: "You look slightly to one side and stare there for several seconds. Now it fades again. What do you change?",
    answer: "Shift to a different off-center point. Take brief looks from above, below or beside the light. Overlap your scan so you can find it again and still check for other traffic.",
    find: "night vision,off center viewing,night blind spot,fovea,scanning technique,rods cones",
    source: "PHAK 17 · AFH 11",
  },
};
