// GL15 lesson text · Night Operations. Sources: AFH (FAA-H-8083-3C) Ch 11; PHAK Ch 17 (vision); AIM 2-1, 4-3-24;
// 14 CFR 1.1, 61.1(b), 61.57(b), 61.87(o), 61.109(a)(2), 91.205(c), 91.209; C172S POH Sec 3, 4, 7 (facts only).
const CFI = `<p class="note"><strong>In the airplane:</strong> confirm the details with your CFI and your aircraft's POH.</p>`;
export default {
  sections: [
    { id: "def", label: "What counts as night · 14 CFR 1.1, 61.57, 91.209", title: "What counts as night? Three time windows",
      first: { more: "Three time windows, training and solo requirements", text: `You land at 20:15. Sunset was 19:30 and evening civil twilight ended at 20:00. Can you log night time? Does that landing help you carry a passenger tomorrow night?</p><p>You can log the portion after 20:00 as night. Even a full stop at 20:15 is too early for night passenger currency. That window opens at 20:30.` },
      body: `<p>Write down the local sunset and twilight times for your airport and date. Check the next morning too. Here’s how to use them in the contiguous U.S.</p>
<ul><li><strong>Position lights</strong> must be on from <strong>sunset to sunrise</strong>. In Alaska the rule applies when a prominent unlighted object can’t be seen from 3 statute miles away or the sun is more than 6° below the horizon. <span class="src">14 CFR 91.209(a)</span></li>
<li><strong>Logging [[night]] time and checking night equipment</strong> use the <strong>end of evening [[civil twilight]]</strong> to the <strong>beginning of morning civil twilight</strong>. The center of the sun is 6° below the horizon at those boundaries. Use the Air Almanac times converted to local time. <span class="src">14 CFR 1.1, 91.205(c) · AFH 11</span></li>
<li><strong>[[Passenger currency]]</strong> has a special window from <strong>1 hour after sunset to 1 hour before sunrise</strong>. If any part of an ordinary passenger flight falls inside it, check your record. In the preceding 90 days you need 3 takeoffs and 3 full-stop landings inside that window as sole manipulator of the controls. Match the aircraft category and class. If the aircraft requires a type rating, match the type too. <span class="src">14 CFR 61.57(b)</span></li></ul>`,
      viz: [{ type: "nightclock" }, { type: "night-distance" }],
      body2: `<p><strong>Private single-engine airplane training.</strong> Log at least 3 hours of night flight training with an authorized instructor. Include 10 takeoffs and 10 full-stop landings at an airport. Fly the traffic pattern for each landing. The training must include one night cross-country flight of <strong>over 100 NM total distance</strong>. <span class="src">14 CFR 61.109(a)(2)</span></p>
<p><strong>Check both distances.</strong> For this cross-country, at least one landing must be <strong>more than 50 NM</strong> in a straight line from your original departure point. Compare two night training flights with your instructor. You use pilotage and land at each stop.</p>
<ul><li><strong>Via Pine.</strong> Fly 30 NM from Home to Lake, 30 NM to Pine and 50 NM directly back to Home. That’s 110 NM total, but your farthest landing is only 50 NM from Home.</li><li><strong>Via Ridge.</strong> Fly 55 NM directly to Ridge and 55 NM back. That’s also 110 NM. The landing at Ridge meets the second distance requirement.</li></ul>
<p>Now finish at Bend. From Ridge it’s 45 NM, making the total exactly 100 NM. From Pine it’s 40 NM, also exactly 100 NM in all. Both fall short of the required total. <span class="src">14 CFR 61.1(b), 61.109(a)(2)(i)</span></p>
<p>If you reside and train in Alaska, §61.110 allows a restricted certificate prohibiting night flying. Complete the night training within 12 calendar months after the certificate is issued. If you miss that deadline, the certificate becomes invalid for use until you comply. To have the limitation removed, show an examiner your instructor’s endorsement documenting the training. <span class="src">14 CFR 61.110(a)–(b)</span></p>
<p><strong>Student solo at night.</strong> Add night takeoffs, approaches, landings and go-arounds at the solo airport, and night navigation training nearby. The instructor who gave you that training within the 90 days before the flight must endorse your logbook for night solo in the specific make and model. The usual student limitations and endorsements still apply. <span class="src">14 CFR 61.87(o)</span></p>
<p class="note">Your last three full stops were at a bright airport with a long runway. Tonight’s destination has no surrounding lights. Even if you’re current, consider practicing that approach with an instructor first.</p>`,
      kdr: { k: "In the lower 48, position lights follow sunset and sunrise. Night logging follows the civil twilight boundaries.", d: "Morning civil twilight begins at 06:00 and sunrise is 06:30. How would you count a 05:45 full stop?", r: "You can log night time, but the night passenger currency window closed at 05:30, one hour before sunrise.", codes: ["PA.I.A.K1", "PA.XI.A.R5"] } },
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
<h3>Protect your night vision</h3>
<p>[[Dark adaptation]] takes about <strong>30 minutes</strong> for full sensitivity. A bright ramp or landing light can undo much of it in seconds. If safe, protect one eye before a bright exposure. Brief strobe flashes are different from sustained glare, but reflections can still interfere with seeing traffic. <span class="src">AFH 11 · AIM 8-1-6</span></p>
<p>Keep the panel dim enough to see outside and bright enough to read. Red light can make different chart colors look alike. Use just enough white light to read those details. Neutral-density sunglasses during bright daylight help protect your night vision later. <span class="src">AIM 8-1-6 · PHAK 17</span></p>
<p>The PHAK reports a measurable drop in unaided night vision above about <strong>4,000 ft pressure altitude</strong>. Reduced oxygen can affect the rods well before the regulatory oxygen limits. Smoking also reduces the blood’s ability to carry oxygen. <span class="src">PHAK 17 · AFH 11 · AIM 8-1-6</span></p>
<p><strong>What is the screen showing?</strong> An enhanced vision sensor may reveal heat contrast on the actual scene. [[Synthetic vision]] draws stored terrain using position and attitude data. A fresh obstruction can be missing from the database. Protect your dark adaptation, keep looking outside and use real visual references for VFR flight. <span class="src">PHAK 17 · AFH 11</span></p>`,
      kdr: { k: "Looking about 10° to one side of a faint light puts its image on a region rich in rods.", d: "Draw a dot for traffic. Mark three places around it where you could pause your gaze during a night scan.", r: "Even off center, staring can make the light fade. Shift your gaze within two or three seconds.", codes: ["PA.XI.A.K1", "PA.XI.A.K5", "PA.XI.A.R3"] } },
    { id: "illus", label: "Night illusions · AFH 11 · PHAK 17", title: "Night illusions",
      first: { more: "False horizons, apparent movement and approach illusions", text: `You see the runway, with no lights on the ground between you and the threshold. Are you high, or have you lost the cues you normally use to judge height?</p><p>Use <strong>Compare</strong> to see the same approach with a familiar runway and visible ground lights. Your position stays fixed. Return to the changed view and predict the error you might make if you trusted the picture alone.` },
      body: `<p>Night lights raise three separate questions. Which way is level? Is the light moving? And how high are you above the ground?</p>
<p>A sloping line of town lights can look level. Rolling to match this [[false horizon|False horizon]] can put you in a real bank. Check the attitude indicator. Staring at an isolated point can make a fixed light appear to wander. That’s [[autokinesis|Autokinesis]]. Break the stare, scan other references and keep checking for traffic. <span class="src">AIM 8-1-5 · PHAK 17</span></p>
<p><strong>Is that light coming toward you?</strong> A [[reversible perspective illusion]] can make traffic appear to be going the opposite way. Brightness changes alone can also fool you about distance. Check the position lights and track the traffic against the horizon. Keep scanning. Fixating on a flashing light can contribute to [[flicker vertigo]], with nausea or disorientation. <span class="src">PHAK 17-26–27</span></p>`,
      viz: { type: "approachillusion" },
      body2: `<h3>How the runway can fool you</h3>
<ul><li>On a [[Black hole approach]], dark terrain or water removes familiar height cues. With few lights below to judge by, the runway can seem farther away and you can feel high on a normal path. Correcting for that puts you too low. A narrow or upsloping runway can lead to the same error.</li>
<li>Unusually <strong>bright runway and approach lights</strong> can make the runway seem closer than it is, especially when the surroundings are dark. You may hold off descending and arrive high.</li>
<li>A <strong>wide or downsloping runway</strong> can make you feel low. Trying to restore a familiar sight picture can put you high. <span class="src">AIM 8-1-5 · AFH 11</span></li></ul>
<p><strong>Both illusions can occur on the same dark approach.</strong> Missing ground cues tend to draw you low, and very bright runway lights tend to hold you high. You can’t tell in advance which one will win, so don’t try to correct for either by feel. Fly the altitude and glidepath you planned.</p>
<p>Brief the runway width, slope and lighting from current airport information. Verify the field and alignment before following a string of lights. Roads and moving trains can resemble a runway. Check altitude against distance and use available VASI or PAPI guidance. If the cues disagree and you’re unsure of your position or path, go around. <span class="src">AFH 11 · PHAK 17</span></p>`,
      kdr: { k: "Dark water removes height cues. A normal approach can feel high enough to tempt you below the glidepath.", d: "Your usual runway is 100 ft wide. Compare a 60 ft and a 150 ft runway on otherwise identical approaches. Which could make you feel too low?", r: "A wide runway can tempt you to stay high. Check altitude against distance and available glidepath lights.", codes: ["PA.XI.A.K8", "PA.XI.A.R3", "PA.I.H.K1k"] } },
    { id: "equip", label: "Pilot and airplane equipment · AFH 11 · 14 CFR 91.205(c), 91.209", title: "What do you need after dark?",
      first: { more: "Night equipment, aircraft lights and vision displays", text: `The landing light works. The left position light is dark. You have an excellent flashlight. Can you take off after sunset?</p><p><strong>Keep two lists.</strong> Your kit helps you see and read. The airplane’s lights also help others see you. A flashlight can’t replace that failed position light.` },
      body: `<p><strong>Your kit.</strong> Test a dimmable flashlight and keep it and spare batteries within reach. Use white for preflight. Red can help preserve adaptation but distort chart colors. Use dim white for those details. Set the tablet brightness before taxi. Carry chart coverage beyond the route so you can identify distant towns. <span class="src">AFH 11</span></p>
<p><strong>The airplane.</strong> Add [[night VFR equipment]] to the day list. For a typical U.S. trainer, <strong>FLAPS</strong> stands for Fuse spares, Landing light, Anticollision lights, Position lights and Source of electrical power. If it uses fuses, keep one spare set or three spares of each required kind within reach in flight. If you operate the airplane for hire, you need one electric landing light. Check for approved anticollision and position lights and a source of power adequate for all installed electrical and radio equipment. Check the airplane’s own required equipment and limitations as well. <span class="src">14 CFR 91.205(b)–(c)</span></p>
<p><strong>One light out?</strong> A second working landing light may satisfy the count. The broken one is still installed. Before takeoff, work through the <a href="/lesson/gl11/inop">inoperative equipment decision</a> and consider what you would lose if the remaining light failed. <span class="src">14 CFR 91.213</span></p>`,
      viz: [{type:"mnemo", opts:{set:"flaps"}},{type:"vision-systems"}],
      body2: `<h3>Which lights should be on?</h3>
<p>In the lower 48, use position lights from sunset to sunrise. Operate the installed anticollision lights day and night. The pilot in command may turn them off when operating conditions make that safer. For example, if strobes would dazzle another pilot on the ramp, keep them off while that hazard exists. <span class="src">14 CFR 91.209 · AIM 4-3-24</span></p>
<p>The 172S NAV III handbook warns that reflected flashes can cause vertigo. For this version it also recommends the taxi light to enhance visibility in the pattern or en route and preserve the landing lamp. Follow the procedures for the airplane you fly. <span class="src">C172S POH 4, 7</span></p>
<h3>The runway looks clear on the display.</h3>
<p>Try <strong>Three views</strong>. [[Synthetic vision]] draws a terrain database using your aircraft’s calculated position. A temporary obstacle can be missing. An enhanced flight vision system ([[EFVS]]) uses a live sensor image, which also has limits. On a VFR flight, you still need the required flight visibility and cloud clearance. <span class="src">PHAK 17 · 14 CFR 1.1, 91.155</span></p>`,
      kdr: { k: "Check your night kit separately from the airplane’s required lights, electrical supply and spare fuses where applicable.", d: "Rebuild FLAPS from memory. Which item depends on flying for hire, and when do spare fuses matter?", r: "Even if one working landing light meets the minimum, a failed second light needs review under §91.213 before takeoff.", codes: ["PA.XI.A.K3", "PA.XI.A.K4", "PA.I.B.K3", "PA.XI.A.R7"] } },
    { id: "poslights", label: "Reading position lights · AFH 11", title: "Reading position lights",
      first: { more: "Wingtip colors, tail lights and closure", text: `Your airplane is flying north. Another airplane is straight ahead. Watch <strong>the other pilot’s left wing</strong> as you turn the traffic from 270° to 180°. Its red light ends up on your right.</p><p>Switch to <strong>Lights only</strong> to hide the outline in the windshield. The colors give you a clue to orientation. Keep checking relative bearing, distance and movement.` },
      body: `<p>Steady [[position lights|Position lights]] are also called [[navigation lights|Navigation lights]]. Picture a typical airplane from its pilot’s seat. Red is on the left, green on the right and a white light faces aft. Now imagine flying north with traffic straight ahead. When you face the other airplane nose to nose, its left and right reverse in your view. <span class="src">AFH 11</span></p>
<ul><li><strong>Green on your left, red on your right.</strong> You may be looking toward its nose.</li>
<li><strong>Only red.</strong> You see its left side. Traffic heading 270° crosses toward your left.</li>
<li><strong>Only green.</strong> You see its right side. Traffic heading 090° crosses toward your right.</li>
<li><strong>White tail light identified.</strong> You see the airplane from behind. A white point by itself could also be a landing light or a light on the ground.</li></ul>`,
      viz: { type: "poslights" },
      body2: `<h3>Watch what changes</h3>
<p>If the other airplane stays at nearly the same bearing and gets closer, act to avoid a collision. A color tells you which light you may be seeing. It can’t tell you alone which airplane has priority. Never wait for a perfect identification to avoid a hazard. <span class="src">AIM 8-1-8 · 14 CFR 91.113</span></p>
<p>For two ordinary powered airplanes converging at about the same altitude away from the pattern, the one on the other’s right has the right-of-way. Head-on or nearly so, both pilots alter course to the right. The pilot overtaking another aircraft must give way and alter course to the right to pass well clear. Keep scanning even when you have priority. <span class="src">14 CFR 91.113(d)–(f)</span></p>`,
      kdr: { k: "Read the wingtip colors from the other pilot’s seat. Red marks that pilot’s left wing and green the right.", d: "Draw two airplanes nose to nose. Label the colors each pilot sees from left to right.", r: "A steady bearing with decreasing range signals collision risk. Color alone can’t tell you who has priority.", codes: ["PA.XI.A.K7", "PA.XI.A.R1"] } },
    { id: "apt", label: "Airport lighting · AIM 2-1 · AFH 11", title: "Airport lighting at night",
      first: { more: "Beacon patterns, runway colors and pilot-controlled lighting", text: `You see a white flash, then a green one. That helps you find a lighted land airport. Which end of the runway are you looking at?</p><p>Find the green row facing you at the threshold. Look down the runway to its red far end. Confirm the field, runway number and alignment against your plan.` },
      body: `<p>Watch a full [[airport beacon]] cycle. Two quick white pulses can be easy to miss. Expect 24–30 flashes a minute at airports and 30–45 at heliports. <span class="src">AIM 2-1-9</span></p>
<ul><li><strong>White and green</strong> mark a lighted civilian land airport.</li>
<li><strong>White and yellow</strong> mark a lighted water airport.</li>
<li><strong>Two quick whites</strong> between green flashes identify a military airport.</li>
<li><strong>Green, yellow and white</strong> identify a lighted heliport.</li></ul>
<p>A daytime beacon in Class B, C, D or E surface airspace can suggest ground visibility below 3 SM, a ceiling below 1,000 ft, or both. Check the actual weather. A beacon can also run on a timer. <span class="src">AIM 2-1-9</span></p>`,
      viz: [{ type: "lights", opts: { mode: "pcl", inUse:true } }, { type: "obstruction" }],
      body2: `<p><strong>Runway ends</strong> show different colors depending on which way you look. On approach, find the green row at the threshold and the red row at the far end. On rollout, ask which row of lights changed color. <span class="src">AIM 2-1-4, 2-1-5</span></p>
<ul><li>On equipped runways, white [[runway centerline lights]] begin alternating with red at 3,000 ft remaining. All red means you’re in the last 1,000 ft.</li>
<li>White [[runway edge lights]] turn yellow on instrument runways for the last 2,000 ft or half the runway, whichever is shorter.</li>
<li>Blue marks taxiway edges. Green lights can trace the centerline. Never cross a lit red [[stop bar]], even with a clearance. Stop and tell ATC. <span class="src">AIM 2-1-10</span></li>
</ul>
<p><strong>Same tower, different lights.</strong> High-intensity white [[obstruction lights]] flash by day and dim after dark. A tower with [[dual lighting]] switches from flashing white by day to red at night. Check charted obstructions and notices for light outages. <span class="src">AIM 2-2-3</span></p>
<p><strong>Lights across a river.</strong> Some towers supporting transmission lines use three levels of white lights. The flashes run <strong>middle, top, lower</strong>. They warn of the hanging wire span, or [[catenary]]. The bottom lights mark roughly the low point of the span. Wires may be higher, and some crossings have no lights. Compare a tall tower where the white lights flash together. <span class="src">AIM 2-2-3</span></p>
<p><strong>Try [[pilot-controlled lighting]].</strong> Check the Chart Supplement for the frequency and local instructions, then check NOTAMs. On the standard system, key the mic <strong>7 times within 5 seconds</strong> for maximum available intensity. Try 5 for medium or lower, or 3 for lowest, where supported. Use a fresh five-second window for each setting.</p>
<p>Already lit when you arrived? Another pilot’s 15 minutes may be nearly up. Activate the lights again before final to start a fresh interval. <span class="src">AIM 2-1-8 · AFH 11</span></p>`,
      kdr: { k: "On standard pilot-controlled lights, seven mic clicks within five seconds request maximum intensity. Check the published lighting frequency.", d: "The standard lighting interval is 15 minutes. After five minutes you make another valid activation. How much time is left now?", r: "Another pilot’s 15 minutes may be nearly up. Reactivating before final starts a fresh interval.", codes: ["PA.XI.A.K2"] } },
    { id: "prep", label: "Preparation and preflight · AFH 11", title: "Night flight preparation and preflight",
      first: { more: "Checkpoints, chart colors and the walk-around", text: `Your route home follows the river. Will you still be able to see that bend after dark?</p><p>Before you leave, choose something you expect to see at night. Write down where and when it should appear, then choose an independent way to confirm it.` },
      body: `<p><strong>Watch the trend.</strong> The temperature drops from 12°C to 9°C while the dew point stays at 8°C. The spread has narrowed from 4°C to 1°C. Further cooling could mean fog or low clouds, especially with clear skies, light winds and moist ground. Check reports and forecasts along the route and at your alternatives. A small spread alone cannot tell you if or when fog will form. <span class="src">AFH 11 · PHAK 12</span></p>
<p><strong>Plan your checkpoints.</strong> Try a distinctive lit highway junction, a town’s shape, an airport beacon or a charted lighted obstruction seen from a safe distance. A dark feature can disappear. Distant cities can look close. Cross-check direction, elapsed time and another source of position information.</p>
<p><strong>Test your chart.</strong> Draw the route in black and view it under the cockpit lighting. A red line can wash out in red light. Pack the adjacent chart if the route runs near an edge. If using GPS, verify the waypoints and database before takeoff and cross-check them again in flight. <span class="src">AFH 11</span></p>`,
      viz: { type: "worked", opts: { example: "gl15/prep" } },
      body2: `<h3>Walk around with a white light</h3>
<p>Do the full preflight, including the fuel and oil checks. Sweep the ramp for holes, chocks and ladders. Briefly test all lights using the aircraft checklist. A position light that flickers when its fixture is gently tapped may have a loose connection. Determine the cause and resolve the problem before departure. <span class="src">AFH 11</span></p>
<p>Keep a dimmable flashlight and fresh spare batteries within reach. Plan a panel-light failure exercise and unusual-attitude practice with your instructor in suitable conditions. <span class="src">AFH 11</span></p>`,
      kdr: { k: "As the air cools toward the dew point after dark, fog or low clouds can hide your checkpoints.", d: "The temperature falls from 12°C to 9°C with the dew point steady at 8°C. How much did the spread shrink?", r: "A spread narrowing from 4°C to 1°C raises concern about fog. Check reports and forecasts to assess the risk.", codes: ["PA.XI.A.R6", "PA.XI.A.K5"] } },
    { id: "ground", label: "Start, taxi and run-up · AFH 11 · AIM 4-3-24", title: "Night start, taxi and run-up",
      first: { more: "From clearing the propeller to the run-up", text: `Ground says “Continue taxi via Bravo.” There’s a red Runway 9–27 sign alongside Bravo. The pavement ahead looks empty. Can you cross?</p><p><strong>Stop short.</strong> At this towered airport you need an explicit crossing clearance for this runway. Ask Ground if you’re unsure.` },
      body: `<p><strong>Before starting.</strong> Arrange the cockpit and check the propeller area in every direction. Use the beacon as directed by your checklist to warn people nearby. Look and call clear. A light alone can’t tell you the area is clear. Leave unnecessary electrical loads off until after starting. <span class="src">AFH 11</span></p>
<p><strong>Taxi slowly.</strong> Use the taxi light while moving as appropriate. Consider turning it off while stopped or yielding. Avoid dazzling others. Check the instruments during taxi. Trace the route on the airport diagram and match each turn to the signs and markings. <span class="src">AFH 11 · AIM 4-3-24</span></p>
<p><strong>Find the four yellow lines.</strong> The two solid lines face you as you approach the runway. With the tower open, hold the entire airplane short of the marking until you have explicit clearance to cross. Read back any hold-short instruction with the runway number.</p>
<p>Before crossing, verify the clearance against the sign, read it back and check both directions and final for traffic. Stop and question conflicting cues. Clear the far marking with the whole airplane. If lost on a taxiway, stop clear of runways and ask ATC for progressive taxi instructions. If you may be on a runway, alert ATC immediately. <span class="src">AIM 2-3-5 · 4-3-18</span></p>
<p><strong>[[Run-up]].</strong> Choose a fixed reference beside you. Hold the brakes firmly and watch for movement. With little detail visible ahead, the airplane can creep forward unnoticed. <span class="src">AFH 11</span></p>`,
      viz: { type: "experiment", opts: { id: "taxi" } },
      kdr: { k: "With the tower open, you need explicit clearance to cross each runway on your taxi route.", d: "Sketch the four yellow lines on Bravo. Where should the nose stop if Ground says to hold short?", r: "Stopping the wheels short can leave the nose over the line. Keep the entire airplane behind the solid lines.", codes: ["PA.XI.A.K6", "PA.XI.A.R4", "PA.XI.A.R2"] } },
    { id: "climb", label: "Takeoff, climb and navigation · AFH 11", title: "Night takeoff, climb and navigation",
      first: { more: "Check the surface, climb and visibility ahead", text: `A row of lights rises to the right. Is that the horizon, or a town built on a hillside?</p><p>In the exercise, the gold wings on the attitude indicator stay fixed. As you bank left, the white horizon bar rises above the left gold wing. Select Show horizon. The dashed line shows where the real horizon would be if you could see it. Compare its tilt with the white bar.` },
      body: `<p><strong>Before adding power</strong>, identify the runway by number, lights, markings and heading. A clearance for Runway 27 and a checked heading of 185° disagree. Hold position and resolve it with ATC. Adjust panel lighting so you can read the instruments without obscuring the outside view. <span class="src">AFH 11 · AIM 4-3-18</span></p>
<p><strong>With nothing visible ahead</strong>, acceleration can feel like excessive pitch. Lowering the nose based on that sensation can send the airplane back toward the ground. After liftoff, cross-check attitude, climb airspeed, heading and the trends on the altimeter and VSI. An attitude indicator shows pitch and bank. It cannot confirm a climb on its own.</p>
<p>Keep tracking the runway centerline, correcting for wind and the airplane’s turning tendencies. In the 172, relaxing right rudder too early can let the nose swing left. Keep a safe climb and reach a safe maneuvering altitude before turning. A sloping row of lights can create a [[false horizon]]. <span class="src">AFH 11 · PHAK 17</span></p>`,
      viz: { type: "experiment", opts: { id: "horizon" } },
      body2: `<h3>Look along the route as well as down</h3>
<p>A light directly below may shine through a shallow layer of haze. The same layer can hide the next town as you look through more of it at a shallow angle. Halos around ground lights can warn of fog. Dark clouds may be invisible until lights ahead start disappearing. Over water, stars reflected on the surface can erase the horizon. <span class="src">AFH 11</span></p>
<p>Check the forecast before leaving. If conditions could take you below VFR minimums, change the plan. If visibility deteriorates en route, preserve VFR and terrain clearance. Turn toward known clear conditions or divert while you still have room. Ask ATC for help early. <span class="src">AFH 11 · 14 CFR 91.155</span></p>
<p>A landing light can reflect from haze and do little to light the ground once high enough. After the climb is established, consider glare, the need to be seen and the aircraft’s own procedures. <span class="src">AFH 11 · AIM 4-3-24</span></p>`,
      kdr: { k: "A nose-up attitude alone doesn’t prove a climb. Check airspeed and the trends on the altimeter and VSI.", d: "After a dark takeoff, the attitude indicator shows a nose-up attitude. Name the other indications you would check to confirm a climb.", r: "A hillside row of lights that looks level can hide a real bank. On the attitude indicator, the low wing sits below the horizon bar.", codes: ["PA.XI.A.K5", "PA.XI.A.R2", "PA.XI.A.R6"] } },
    { id: "land", label: "Approach and landing · AFH 11", title: "Night approach and landing",
      first: { more: "Identifying the runway, glidepath and roundout", text: `Two bright rows lead toward town. You can see the beacon. What else do you need before descending?</p><p>Check both ends, the edges and the runway heading against the airport diagram. In <strong>Find the runway</strong>, one view has no runway at all.` },
      body: `<p><strong>Positively identify the runway.</strong> A beacon helps you locate the field. A road or a taxiway can look more inviting than the landing surface. Look for the green threshold lights facing you. Trace the edges to the red far end and check that the layout fits the airport and runway you expect.</p>
<p>Keep the runway lights in sight through the pattern. Set a heading bug to the runway heading as a reminder, allow time for the before-landing checklist and check for other traffic. A heading match alone can put you on a parallel taxiway. <span class="src">AFH 11 · AIM 2-1</span></p>`,
      viz: [{type:"night-field"}, {type:"lights", opts:{mode:"papi"}}],
      body2: `<p><strong>A stable descent.</strong> Darkness takes away clues to height and speed. Use your normal recommended airspeeds and flap settings. Check altitude and vertical speed against your position on base and final. Correct for drift. Once visually aligned with the runway, use an available VASI or PAPI to check the glidepath.</p>
<p><strong>Does the runway look too small?</strong> Two red and two white lights on a four-light PAPI mean you’re on the indicated glidepath. Lowering the nose to make a narrow runway look familiar could put you below it. Check the runway lights for alignment and go around if you’re unsure. <span class="src">AIM 2-1-2, 8-1-5</span></p>
<p><strong>Landing light.</strong> The handbook describes turning it on about halfway down final. Higher up, the beam may fall short or reflect off haze. Follow your airplane’s procedures and consider visibility to traffic.</p>
<p><strong>Roundout.</strong> Beware of starting too high. Reflected light revealing pavement and tire marks can help you judge height. Without a landing light, one cue is the far-end lights appearing to rise above the nose. Practice this emergency technique with your instructor. If you lose the picture or the approach is unstable, go around. <span class="src">AFH 11</span></p>${CFI}`,
      kdr: { k: "Runway edges help you check alignment. Once visually aligned with the runway, use the PAPI to check glidepath.", d: "Two strips run parallel. One has blue edges and the other has white edges with green lights across the near end. Which is the runway?", r: "The heading can match on either strip. Blue edge lights warn you that you’ve picked the taxiway.", codes: ["PA.XI.A.K5", "PA.XI.A.R3", "PA.XI.A.K8"] } },
    { id: "emerg", label: "Night emergencies · AFH 11 · C172S POH 3", title: "Engine or electrical failure in the dark",
      first: { more: "Night glide priorities and electrical failures", text: `The engine stops at night. You see two rows of lights beyond a dark gap. They could mark a runway, but you don’t know its distance or what lies in between. What can you safely assume?</p><p><strong>Protect the glide.</strong> Use known terrain and the airplane’s remaining range to choose a landing site. Look at the same scene again after your choice. What did the darkness hide?` },
      body: `<h3>Engine failure</h3>
<ol><li><strong>Fly.</strong> Maintain control and establish the recommended best glide. Turn toward a reachable airport or away from congested areas. Check wind and avoid a downwind landing if possible.</li>
<li><strong>Protect a landing option.</strong> If you know the ground is suitable, the AFH suggests an unlighted portion of that area. Darkness alone can hide water, trees or wires. Nearby public access may help rescuers.</li>
<li><strong>Use the checklist.</strong> Check for a correctable cause and attempt a restart only if appropriate and time permits. Declare the emergency as workload allows. If already talking to a facility, stay with it unless directed to change.</li>
<li><strong>Prepare for touchdown.</strong> Use the forced landing checklist. Check the landing light aloft and turn it on in time to see obstacles. Keep control through a normal landing attitude at the lowest safe touchdown speed. With no light or outside cues, the AFH describes holding a level landing attitude through contact. Secure the airplane and evacuate promptly. <span class="src">AFH 11</span></li></ol>`,
      viz: { type: "emergflow", opts: { set: "night" } },
      body2: `<h3>When the engine keeps running</h3>
<p>In the <strong>172S NAV III</strong> example, a persistent LOW VOLTS warning and a negative main battery current after the checklist attempt mean the battery is discharging. The magnetos can keep the engine running as lighting and avionics lose power.</p>
<p>Keep a flashlight handy. Use the airplane’s load reduction procedure immediately. Avoid repeated resets and land as soon as practical. The flap motor draws heavily while it runs. This checklist delays extension until a successful landing is assured and reserves the landing light for use as needed. <span class="src">C172S POH 3, 7</span></p>
<p>Before takeoff, consider what happens if cloud hides the last visible horizon. Keep a clear way out. If disoriented, fly by reliable instruments and get help immediately. <span class="src">AFH 11, 18 · PHAK 17</span></p>${CFI}`,
      kdr: { k: "After engine failure at night, control and best glide come first. Choose a reachable site using known terrain and wind.", d: "After power loss at night you see an unlit gap between you and two rows of lights. Name two hazards that could be hidden there.", r: "Lights ahead can be beyond glide range. Darkness closer in can hide water and power lines.", codes: ["PA.IX.B.K1", "PA.IX.C.K1", "PA.XI.A.R2"] } },
    { id: "scn", label: "Flight decisions", title: "What can you see at night?",
      body: `<p>Separate the cues you can trust from the ones that can fool you after dark.</p>`,
      viz: { type: "scenario", opts: { set: "gl15" } },
      kdr: { k: "Town lights fading ahead can warn of cloud before you see it. Preserve a clear way out while still VFR.", d: "You’re Skyhawk 172SP at 6,500 ft near high terrain, in cloud without an instrument rating. Rehearse a Mayday call to Center. What help do you need?", r: "Searching below for lights can let a bank steepen unnoticed. Rely on working flight instruments and seek help immediately.", codes: ["PA.XI.A.R7", "PA.IX.C.R1", "PA.XI.A.R3", "PA.XI.A.R6", "PA.VIII.A.R1"] } },
  ],
};

export const reasoning = {
  "emerg": {
    question: "Why can a dark area be both a useful lead and a dangerous guess?",
    why: "A dark part of known, suitable terrain may avoid buildings. In unfamiliar country the same darkness could be water or trees. Cross-check what you know about the ground against range, wind and obstacles.",
    change: "At night in a Nav III 172S, the engine runs smoothly at cruise power. LOW VOLTS stays on and M BATT reads −18 A. What’s running out?",
    answer: "Stored electrical energy. Use the specific checklist to reduce the load and land as soon as practical. The magnetos can still fire as other equipment loses power.",
    find: "night emergency,forced landing at night,low volts,main battery discharge,load shedding,glide range",
    source: "AFH 11 · C172S POH 3, 7",
  },
  "equip": {
    question: "The left wingtip light is out. You brought a spare flashlight. What could the flashlight do for you, and what would another pilot still be missing?",
    why: "A flashlight is a backup for the pilot. The airplane’s required position lights help other pilots work out which way it’s moving. The equipment check covers both your ability to see and their ability to see you.",
    change: "Your position lights work, but a passenger is dazzled by the strobes reflecting off low cloud. Which lights can the pilot turn off in the interest of safety?",
    answer: "The pilot in command may switch off the anticollision lights when conditions make that safer. Keep the required position lights on.",
    find: "position lights,strobes,anticollision,FLAPS,night VFR equipment",
    source: "14 CFR 91.205(c), 91.209",
  },
  "land": {
    question: "Two parallel rows of lights lead toward the airport. Even with the right heading, how could you be lining up on a taxiway?",
    why: "Parallel surfaces point in the same direction. The color and arrangement of the lights, the thresholds and the airport diagram help you tell the surfaces apart.",
    change: "The beacon is visible, but neither bright strip matches the diagram. Would descending to get a closer look solve the problem?",
    answer: "Stay at a safe altitude and verify the identification clear of terrain and traffic. On final, go around if unsure. Brightness tells you very little about what is below.",
    find: "runway identification,airport beacon,wrong surface,parallel taxiway",
    source: "AFH 11 · AIM 2-1",
  },
  "land/2": {
    initial: {papi:2.7},
    question: "Why can an approach feel too high over dark terrain even as you slip below the glidepath?",
    why: "With landmarks and texture missing, your eyes have little to compare against the runway. Lowering the nose to fix that impression can eat into obstacle clearance.",
    change: "You’re aligned and see three red PAPI lights and one white. The sight picture still feels high. What does the light pattern tell you?",
    answer: "You’re below the indicated path. Cross-check altitude, descent rate, position and airspeed. Correct promptly if you can stay stabilized, otherwise go around.",
    find: "night approach,black hole,PAPI,VASI,roundout,landing light",
    source: "AFH 11 · AIM 2-1-2",
  },
  "ground": {
    question: "At a runway holding position you see two solid and two dashed yellow lines. How do you interpret them when approaching the runway and when exiting it?",
    why: "The solid pair faces an airplane approaching the runway. When exiting you meet the dashed pair first and need to get the whole airplane beyond the marking to be clear.",
    change: "Ground clears you to cross Runway 10. The sign reads 9–27. Now what?",
    answer: "Stay short. State the taxiway and sign you see and resolve the mismatch. A crossing clearance for a different runway does not apply here.",
    find: "night taxi,hold line,progressive taxi,runway crossing,run-up,creeping",
    source: "AIM 2-3-5 · 4-3-18 · AFH 11",
  },
  "climb": {
    question: "After takeoff at night, the town lights slope up to your right. Does that mean your right wing is low?",
    why: "You can see that slope with the wings level if the road climbs a hill. Roll left to make those lights look level and you’ll put the airplane in a left bank. That misleading line of lights is a false horizon.",
    change: "The town lights now look level, but your heading is changing. How can you tell whether you’re turning?",
    answer: "Read the bank on the attitude indicator. Cross-check the turn coordinator and the direction your heading is changing. Check altitude and airspeed as well. For VFR you still need adequate outside references.",
    find: "night departure,positive climb,lights disappearing,night haze,sloping town,false horizon",
    source: "AFH 11 · PHAK 17",
  },
  "prep": {
    initial: 1,
    question: "Why can a well-chosen daytime checkpoint fail at night?",
    why: "A river, field or rail line may have no lights of its own. Its contrast against the ground can disappear, while lights from towns miles away remain conspicuous.",
    change: "Two towns look alike and the one you expect on the right appears ahead of you instead. Is the brighter one the best choice?",
    answer: "Avoid deciding by brightness. Verify the pattern of lights relative to a charted junction, compare the bearing and expected time, and cross-check a reliable position source. Ask for help early if unsure.",
    find: "night checkpoints,night preflight,red flashlight,black course line,temperature dew point spread",
    source: "AFH 11",
  },
  "equip/2": {
    question: "A truck is crossing the runway. Why might the runway still look clear on a synthetic vision display?",
    why: "A synthetic display uses an aircraft position and stored terrain to draw the runway. A temporary vehicle can be absent even when the map and the calculated position are accurate.",
    change: "You switch from the computer-generated runway to the sensor view and still see no truck. On a VFR approach, can you keep descending if you lose sight of the runway outside?",
    answer: "No. Contrast and sensor limits can hide hazards too. Maintain VFR, and if the runway or the approach is in doubt, go around while you still have a safe way out.",
    find: "synthetic vision,SVS,infrared,enhanced flight vision,EFVS,night equipment,FLAPS",
    source: "PHAK 17 · AIM 5-4-22 · 14 CFR 91.155",
  },
  "def": {
    initial: {time:75},
    question: "The sun has set but there’s still light in the sky. Why might you need the airplane’s position lights before you can log any night flying?",
    why: "In the contiguous US the lights rule starts at sunset. There is still civil twilight left, and that time counts as day for logging.",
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
    why: "You can see the intensity but you cannot see how much of the previous pilot’s 15-minute interval remains. A fresh activation on the standard system starts a new interval.",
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
    question: "You’re looking out the windshield at two lights straight ahead. Green is on your left and red is on your right. Which way might the other airplane be flying?",
    why: "Each wing keeps its own color. Facing the other airplane puts its right wing on your left. If you are approaching head-on or nearly so, both pilots turn right. Check bearing and closure as you scan.",
    change: "You see just one white point straight ahead. Can you conclude that you are overtaking?",
    answer: "No. It may be a tail light, a landing light or something on the ground. Keep well clear and cross-check other cues. If you confirm an overtake, give way and alter course right to pass well clear.",
    find: "position lights,red green navigation lights,wingtip colors,white tail light,head on,converging aircraft",
    source: "AFH 11 · 14 CFR 91.113",
  },
  "illus": {
    question: "On one approach there are no lights between you and the runway. On another, the runway lights are unusually bright. How could those cues lead to opposite errors?",
    why: "Few ground lights can remove height cues and tempt you below the path. Exceptionally bright runway lights can make the runway seem close and tempt you to stay high. These are tendencies. Check independent evidence before changing the approach.",
    change: "Your home runway is 100 ft wide. Tonight the destination is 60 ft wide. What would happen if you descended until it filled the familiar width in your view?",
    answer: "The unfamiliar runway can look too small even when you are at the right height. Trying to make it look familiar risks a low approach. Verify altitude, distance and available glide guidance. Go around if unsure.",
    find: "runway width illusion,black hole approach,featureless terrain,ground lighting illusion,bright runway lights,night approach,no ground lights before runway,unlit approach",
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
