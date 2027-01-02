// GL13 lesson text · Flight Instruments. Sources: PHAK Ch 8; 14 CFR 91.121, 91.205; C172S POH Sec 2, 3, 5, 7 (facts only).
export default {
  sections: [
    { id: "asi", label: "Airspeed · PHAK 8", title: "Indicated, calibrated and true airspeed",
      body: `<p>The airspeed indicator is the only one of the three <a href="/lesson/gl2/pitot">pitot-static instruments</a> that uses both inputs. Total pressure from the [[pitot tube]] pushes inside a capsule and static pressure pushes on the outside. A bigger difference moves the needle higher. <span class="src">PHAK 8</span></p>
<h3>What do the colored arcs tell you?</h3>
<p>The white arc ends at the flap limit ([[VFE]]), the green arc ends at maximum structural cruising speed ([[VNO]]) and the red line marks never-exceed speed ([[VNE]]). Review <a href="/lesson/vs1/marked">the speeds painted on the dial</a> for the details. [[Maneuvering speed|VA]] changes with weight, so it has no mark and comes from the handbook. <span class="src">C172S POH 2, 4</span></p>
<h3>Four speeds for one airplane</h3>
<ul><li><strong>Indicated ([[IAS]])</strong> is what you read. A target in [[KIAS]] goes straight to this dial.</li>
<li><strong>Calibrated ([[CAS]])</strong> corrects for installation and instrument errors. Use the calibration table for the right flap setting and static source. Errors can be several knots at low speed.</li>
<li><strong>True (TAS)</strong> measures speed through the air. At trainer speeds, use pressure altitude and outside temperature to correct CAS for density. For a rough estimate in standard conditions add 2% of CAS per 1,000 ft. Use planned [[TAS]] for the flight plan’s cruising speed.</li>
<li><strong>Groundspeed ([[GS]])</strong> includes the wind. Divide remaining distance by groundspeed to estimate time. <span class="src">PHAK 8 · AIM Appendix 4</span></li></ul>`,
      viz: [{ type:"asi" },{type:"worked",opts:{example:"gl13/asi"}}],
      body2: `<p><strong>Follow one speed through the calculation.</strong> With flaps up and the normal static source, the Nav III 172S handbook converts 90 KIAS to 87 knots calibrated. At 6,000 ft pressure altitude on a standard day, the 2% shortcut gives 87 × 1.12, about 97 kt true. A flight computer using the air temperature of 3 °C gives a closer estimate of 95 kt. Subtract a direct 20 kt headwind and you get about 75 kt over the ground. <span class="src">172SPHAUS Figure 5-1 · PHAK 8</span></p>
<p><strong>The magenta line</strong> is a [[trend vector]]. It projects where speed will be if the present rate of change continues. On this display the tip shows a six-second projection. If you slow by 1 kt each second from 90 KIAS, the tip points to 84 while the tape still reads 90. <span class="src">PHAK 8-14–8-15</span></p>`,
      kdr: { k: "Indicated speed corrected for instrument error is calibrated speed. Corrected again for air density, it becomes true airspeed.", d: "A 172S allows 110 KIAS with 10° of flaps and 85 KIAS at 30°. At 100 KIAS, how far are you from each limit?", r: "A headwind can lower groundspeed while indicated airspeed stays too high for full flaps.", codes: ["PA.I.G.K1h"] } },
    { id: "alt", label: "Altimeter · PHAK 8 · 14 CFR 91.121", title: "Altimeter and altimeter errors",
      body: `<p>A mechanical [[altimeter]] is an [[aneroid barometer]]. When static pressure falls, sealed wafers expand and the hands indicate a climb. The instrument has no way to know whether you climbed or flew into lower pressure.</p>
<p><strong>Read all three hands.</strong> The long hand makes a turn every 1,000 ft. Each big number adds 100 ft. The short, wide hand shows thousands. The thin pointer with a triangle shows tens of thousands. Look for the setting on the [[barometric scale]]. <span class="src">PHAK 8</span></p>
<p><strong>High pressure to low.</strong> At the same height, lower pressure looks like a climb. With the old, higher setting the dial reads high. Descend to hold the original indication and you end up <strong>lower than indicated</strong>. Leaving 29.94 inHg set when local pressure is 29.69 puts the setting 0.25 inHg too high. At roughly 10 ft per hundredth, 3,000 ft indicated means about 2,750 ft true, assuming standard temperatures. In the exercise, <strong>Follow dial</strong> shows that descent. <strong>Freeze plane</strong> holds your height and lets the hands move.</p>
<p><strong>Hot to cold.</strong> Cold air shrinks the spacing between pressure levels. Above the reporting station, if the air is colder than standard, a given pressure level sits lower. Even with the local setting, true altitude is lower than indicated. Leave extra room in mountains. <span class="src">PHAK 8 · AIM 7-3</span></p>`,
      viz: {type:"altimeter"},
      body2: `<h3>Set it, then check it</h3>
<p>Before takeoff, set the current local [[altimeter setting]] and compare with a known elevation where you are. If the difference is <strong>75 ft or more</strong> in either direction, question the instrument and refer it for qualified evaluation. <span class="src">AIM 7-2</span></p>
<p>For normal U.S. cruise below 18,000 ft MSL, use a current report from a station along the route within 100 NM. If none exists, use an appropriate available station. An airplane without a radio can use the departure airport elevation or an appropriate setting available before departure. At and above 18,000 ft MSL, set 29.92 inHg. <span class="src">14 CFR 91.121 · AIM 7-2</span></p>
<h3>Five kinds of altitude</h3>
<ul><li><strong>[[Indicated altitude]]</strong> is what the dial says.</li>
<li><strong>[[True altitude]]</strong> is your height above sea level.</li>
<li><strong>[[Absolute altitude]]</strong> is your height above the ground below, or AGL.</li>
<li><strong>[[Pressure altitude]]</strong> is what the dial reads when set to 29.92 inHg.</li>
<li><strong>[[Density altitude]]</strong> is the altitude in the standard atmosphere where the air is this dense. For dry air at the standard temperature for that pressure altitude, the two altitudes match. Warmer air puts density altitude higher, colder air lower. <span class="src">PHAK 8, 11</span></li></ul>`,
      kdr: { k: "At a fixed height, raising the altimeter setting by 0.10 inHg raises the reading about 100 ft.", d: "Choose “Freeze plane” and predict the change as you raise the setting from 29.69 to 29.89 inHg.", r: "Even with the right setting, colder-than-standard air above the station can leave you lower than indicated.", codes: ["PA.I.G.K1h", "PA.VIII.A.K1a"] } },
    { id: "vsi", label: "VSI · PHAK 8", title: "Vertical speed indicator (VSI)",
      body: `<p>The VSI compares two samples of <strong>the same static pressure</strong>. One reaches the diaphragm directly. The other reaches the case around it through a tiny restriction called a <strong>calibrated leak</strong>.</p>
<p>Start a climb. Pressure falls inside the diaphragm first. The higher pressure in the case squeezes it, moving the needle up. Descend and the diaphragm expands instead. Hold altitude and the pressures equalize, bringing the needle back toward zero.</p>
<p>Read the <strong>trend</strong> right away. A steady <strong>rate</strong> normally takes 6–9 seconds to appear. Turbulence can extend that lag. An [[instantaneous VSI|IVSI]] uses accelerometers to respond sooner. <span class="src">PHAK 8</span></p>
<p>Suppose you climb at 500 ft/min and start leveling off after ten seconds. Two seconds later, the airplane in this exercise is climbing at only 10 ft/min. The conventional needle still shows about 260 ft/min. Look at attitude and the altitude trend before lowering the nose any farther.</p>
<p><strong>Before leaving the ramp and again before takeoff,</strong> look for near zero. A slight, steady offset can serve as your zero reference. Investigate a large or changing error before flight.</p>`,
      viz: [{ type: "vsilag" }, { type: "worked", opts: { example: "gl13/vsi" } }],
      kdr: { k: "A restriction delays pressure changes in the case, so a conventional VSI shows the trend before the rate settles.", d: "Two seconds into leveling off from a steady descent, which is usually closer to zero, the conventional VSI or your actual descent rate?", r: "Chasing a lagging descent indication can turn a good level-off into a climb.", codes: ["PA.I.G.K1h"] } },
    { id: "block", label: "Blockages · AFH 18 · PHAK 8 · C172S POH 3", title: "Diagnosing pitot-static blockages",
      body: `<p>You met the three basic failures in <a href="/lesson/gl2/pitot">the pitot-static system</a>. In flight nobody tells you which opening is blocked, so work backward from the needles. Start with the altimeter and vertical speed indicator (VSI).</p>
<ul><li><strong>Only airspeed is wrong, and it falls toward zero.</strong> The pitot inlet is blocked and the drain is open, so pressure bleeds away.</li>
<li><strong>Only airspeed is wrong, and it follows altitude.</strong> Pitot and drain are both blocked. The needle rises in a climb, falls in a descent and ignores a speed change in level flight.</li>
<li><strong>All three are wrong.</strong> Static blocked, pitot clear. The altimeter freezes and the VSI settles at zero. Airspeed reads <strong>low</strong> above the blockage altitude and <strong>high</strong> below it. <span class="src">PHAK 8 · IFH 5</span></li></ul>
<h3>Harder cases</h3>
<p><strong>A partly blocked static line.</strong> The needles still move, which makes this easy to miss. In a descent, pressure in the line lags behind the rising outside pressure. The altimeter reads high, the VSI shows too little descent and airspeed reads high, so you seem too high, too fast and descending too slowly. If you then climb, airspeed can drop alarmingly with even a slight pitch up. <span class="src">AFH 18</span></p>
<p><strong>A reading that fixes itself.</strong> Passing back through the altitude where the static port plugged, airspeed and altitude look right for a moment. The port is still blocked, and the errors return on the other side. <span class="src">PHAK 8</span></p>`,
      viz: [{ type: "pitotstatic" }, { type: "experiment", opts: { id: "static" } }],
      body2: `<h3>What to do in the 172S</h3>
<p><strong>Hold a familiar pitch attitude and power setting</strong> and use the outside horizon. Then confirm the diagnosis.</p>
<p><strong>Suspected static blockage.</strong> Pull the alternate static valve on. The Airplane Flying Handbook says to do this while climbing or descending. If the needles jump, the static system was the problem, so leave the valve on for the rest of the flight. The Nav III checklist also has you pull the cabin heat and cabin air knobs on and close the vents. Use the alternate static calibration table. Cabin pressure is usually a little low, so altitude and airspeed read slightly high and the VSI briefly shows a climb. With windows closed, the maximum difference is 4 knots and 30 ft in the round-gauge 172S, and 11 knots and under 50 ft in the Nav III. <span class="src">AFH 18 · C172S POH 3, 5 · IFH 5</span></p>
<p><strong>Suspected pitot ice.</strong> Turn [[pitot heat]] on, then turn back or change altitude to get out of icing conditions. Pitot heat can’t clear the static port or the wing. <span class="src">C172S POH 3 · PHAK 8</span></p>
<p><strong>Glass panels.</strong> An air data computer (ADC) turns the pressures into airspeed, altitude and vertical speed. If a red X replaces airspeed or altitude on the Nav III display, make sure the computer’s circuit breakers are in, reset an open one once, and use the standby gauge. A blockage can give wrong numbers with no warning, and the standby gauges share the same lines. In some designs that combine air data with attitude sensing, a blockage can affect the attitude display too. <span class="src">C172S POH 3, 7 · AFH 18</span></p>
<p>In an airplane with no alternate static source, the PHAK’s fallback is to break the glass of the VSI, the least important of the three instruments. <span class="src">PHAK 8</span></p>`,
      kdr: { k: "With a clear pitot tube and blocked static port, airspeed reads low above the blockage altitude and high below it.", d: "The static port plugged at 6,200 ft. Predict the airspeed error descending through 6,800 ft, then 5,500 ft.", r: "Two matching altimeters can both be wrong if they share a blocked static port.", codes: ["PA.I.G.K1h", "PA.IX.C.K2c"] } },
    { id: "gyro", label: "Gyroscopes · PHAK 8", title: "Gyroscopic rigidity and precession",
      body: `<p>A mechanical [[gyro]] is a rotor spinning on an axle. <a href="/lesson/gl2/gyro">Gyros and standby instruments</a> introduced its two properties.</p>
<ul><li><strong>Tilt the case.</strong> Pivoting rings called gimbals let the rotor keep its orientation while the airplane moves around it. Attitude and heading indicators use this [[rigidity in space]].</li>
<li><strong>Push on the rim.</strong> Face a wheel turning clockwise and push the top edge away from you. The right edge tips away and the left edge tips toward you. This change in the direction of the spin axis is [[precession]].</li></ul>
<p><strong>Find where the rim tips away.</strong> Start where you pushed and trace a quarter turn (90°) in the direction of spin. From 12 o’clock, that takes you to 3 clockwise or 9 counterclockwise. The tilt begins as you press.</p>
<p>A turn coordinator uses precession to sense a turn. In a heading indicator, the small force of bearing friction causes unwanted precession, so the gyro drifts. <span class="src">PHAK 8</span></p>`,
      viz: { type: "gyro" },
      body2: `<p><strong>Two gyro instruments failing together</strong> point to their shared power. In many trainers the [[vacuum system]] drives both attitude and heading gyros. As suction falls they slow down and give believable but false indications. The electric turn coordinator still shows turns.</p>
<p>The round-gauge 172S has two engine-driven vacuum pumps, and a check valve isolates a failed one. When a vacuum warning light comes on, look at the [[suction gauge]]. Its green arc is 4.5–5.5 inHg. Outside that range the system has failed, and you may have to fly with the turn coordinator, the compass and the pitot-static instruments. <span class="src">PHAK 8 · C172S POH 2, 3, 7</span></p>`,
      kdr: { k: "On a spinning gyro, the tilt appears a quarter turn around the rim from the push, following the spin.", d: "Face the spinning rotor and press the rim away at 12 o’clock. Where will it tilt away for clockwise spin? For counterclockwise spin?", r: "Low suction can slow both attitude and heading gyros while their indications still look convincing.", codes: ["PA.I.G.K1h", "PA.IX.C.K2b"] } },
    { id: "turn", label: "Turn instruments · PHAK 8", title: "Turn coordinator and the ball",
      body: `<p>The <strong>turn coordinator</strong> has two separate parts. Read the miniature airplane for <strong>how fast you’re turning</strong> and the ball for <strong>how well you’re coordinated</strong>.</p>
<p>The tilted gyro responds to roll as you enter. Once bank steadies, it shows <strong>turn rate</strong>. On this two-minute dial, line the low wing up with the lower mark for 3° per second. That’s 90° in 30 seconds. A faster airplane needs more bank for the same rate. The symbol cannot tell you pitch or actual bank angle. The needle on an older [[turn-and-slip indicator]] shows the direction and rate of turn. It doesn’t respond to roll. Both instruments have a ball to show coordination.</p>
<p>The <strong>inclinometer</strong> is a ball in a curved tube. In ordinary turns, coordinate with gentle rudder toward the ball. Think “step on the ball.”</p>
<ul><li><strong>Slip.</strong> The ball is inside the turn, toward the low wing. The airplane is turning too slowly for its bank.</li>
<li><strong>Skid.</strong> The ball moves outside. The airplane is turning too fast for its bank. Forcing an overshooting turn to final with rudder can lead to a spin. Go around instead. <span class="src">PHAK 8 · AFH 5, 9</span></li></ul>`,
      viz: { type: "turncoord" },
      body2: `<p><strong>On the ground,</strong> the wings stay level. In a normal left taxi turn, expect a left turn indication and the ball moving right. The tube should be full, with no bubbles, and the ball should move freely. <span class="src">PHAK 8 · IFH 5</span></p>
<p><strong>A piece of yarn works too.</strong> A [[yaw string]] streams along the local airflow. Off to one side, it shows a sideslip. During an intentional slip, expect the ball off center too. <span class="src">PHAK 8-18 · AFH 9</span></p>`,
      kdr: { k: "Once the bank steadies, the miniature airplane shows turn rate. The ball shows coordination.", d: "Sketch a left turn in flight. Mark the ball’s position in a slip, then in a skid.", r: "Excess inside rudder on the turn to final can cause a skid. A stall there can become a spin.", codes: ["PA.I.G.K1h"] } },
    { id: "aihi", label: "Attitude and heading · PHAK 8", title: "Attitude and heading indicators",
      body: `<p>In a <strong>mechanical attitude indicator</strong>, the miniature airplane is fixed to the instrument case. A spinning gyro keeps the horizon bar aligned with the real horizon.</p>
<p><strong>Read bank from the tilt.</strong> Compare the white bar with the gold wings. If the bar slopes up to the right, the airplane is banked right. If it slopes up to the left, the airplane is banked left.</p>
<p><strong>Read pitch from the center dot.</strong> If the gold dot is above the bar, the nose is up. If it’s below, the nose is down. The altimeter and vertical speed tell you whether you’re climbing or descending.</p>
<p>On this dial the white pointer moves with the horizon. In a right bank it moves left. Read the <strong>amount</strong> of bank on the scale and the <strong>direction</strong> from the tilt of the bar. Pointer designs vary. Some older attitude gyros can tumble beyond their travel limits, sometimes 100°–110° of bank or 60°–70° of pitch. <span class="src">PHAK 8</span></p>
<p><strong>Before flight,</strong> let the gyros stabilize and listen for unusual noise. For the conventional attitude indicator, more than 5° of tilt during a gentle turn on level pavement is a warning to resolve before flight. <span class="src">IFH 5</span></p>`,
      viz: [{type:"attind",opts:{mode:"ai"}},{type:"compasserr",opts:{mode:"align"}}],
      body2: `<p>The <strong>heading indicator</strong> uses a gyro spinning in a vertical plane. It gives a steady reference through turns. A free gyro has no way to find magnetic north by itself. Bearing friction causes precession, and Earth’s rotation can contribute up to about 15° of apparent drift per hour.</p>
<p>Compare a conventional unslaved indicator with the magnetic compass about <strong>every 15 minutes</strong>. Do it in straight, level, unaccelerated flight. Setting it during a turn can copy a temporary compass error into the gyro. <span class="src">PHAK 8 · IFH 5</span></p>
<p><strong>Set the gyro to magnetic heading.</strong> [[Deviation]] is an error in the compass itself, so take it back out before you set the heading indicator. On a correction card, “For” is the magnetic heading and “Steer” is what the compass reads on that heading. Suppose the card says “For E (090), steer 086” and the settled compass reads 086°. Your magnetic heading is 090°, so set the gyro to <strong>090°</strong>. <span class="src">IFH 5, 6 · PHAK 8, 16</span></p>
<p><strong>Electronic displays align themselves.</strong> An attitude and heading reference system ([[AHRS]]) combines sensor data for pitch, bank and heading. A [[magnetometer]] senses Earth’s field. A slaved heading indicator uses a magnetic reference to correct drift automatically.</p>
<p><strong>Two screens can share one source.</strong> If both get their attitude from the same AHRS, one bad sensor gives two identical wrong readings. They may also share an [[air data computer]]. When a red X covers attitude or heading on the Nav III 172S, make sure the system’s circuit breakers are in and reset an open one once. Then fly attitude from the standby indicator and heading from the magnetic compass. <span class="src">PHAK 8 · IFH 5 · C172S POH 3</span></p>`,
      kdr: { k: "Check a free heading gyro against the compass in straight, level, unaccelerated flight. Allow for compass deviation.", d: "Sketch the short arc from 355° to 015°. What heading lies midway through that compass swing?", r: "Resetting the gyro during acceleration can turn a temporary compass swing into a lasting heading error.", codes: ["PA.I.G.K1h"] } },
    { id: "compass", label: "Magnetic compass · PHAK 8", title: "Reading a magnetic compass",
      body: `<p>The magnetic compass needs no aircraft power and is required equipment. <span class="src">14 CFR 91.205(b)</span></p>
<p><strong>Read the fixed index.</strong> Read the float card at the [[lubber line]]. Short ticks mark 5°, long ticks 10°. The numbers omit a zero. Near north you see 3 (030°) on the left and 33 (330°) on the right. On a [[vertical card compass]], read heading at the fixed airplane’s nose.</p>
<ul><li><strong>[[Variation]]</strong> is the angle between true and magnetic north at your location. Find it on charted [[isogonic lines|Isogonic line]].</li>
<li><strong>[[Deviation]]</strong> comes from magnetic influences in the airplane. It can change with heading and electrical equipment. Use the aircraft’s compass correction card.</li>
<li><strong>[[Magnetic dip]]</strong> makes the compass sensitive to tilt. Earth’s field is nearly horizontal at the magnetic equator and nearly vertical near either magnetic pole. <span class="src">PHAK 8</span></li></ul>
<h3>In the Northern Hemisphere</h3>
<p><strong>Starting a turn</strong> from north, the compass lags and may swing the wrong way at first. Starting from south, it leads. <strong>Finishing a turn</strong> by compass, remember [[UNOS]]: Undershoot North, Overshoot South. Roll out short of north or past south on the indication. The PHAK gives a rough estimate of 15° plus half the latitude. The Instrument Flying Handbook uses a different estimate, about equal to the latitude and adjusted for normal rollout lead.</p>
<p><strong>Changing speed</strong> on an east or west heading can swing the weighted float. Remember [[ANDS]]: Accelerate North, Decelerate South. Let the compass settle before comparing it with the heading gyro. <span class="src">PHAK 8 · IFH 5</span></p>`,
      viz: { type: "compasserr" },
      body2: `<h3>Which number do you steer?</h3>
<p>After accounting for wind, your true heading is 180°. Add 10° west variation for a magnetic heading of <strong>190°</strong>. If the correction card says “For 190, steer 188,” use <strong>188°</strong> on the compass. That already includes the −2° correction. For east variation, subtract instead. With no wind, course and heading coincide. The [[compass course|CC]] is then also your compass heading. <span class="src">PHAK 8, 16</span></p>
<p><strong>Going back from compass to gyro.</strong> Read the card in reverse, from “Steer” to “For,” because the gyro should show magnetic heading. If a card says “For 240, steer 243” and the settled compass reads 243°, set the gyro to <strong>240°</strong>. <span class="src">PHAK 8 · IFH 6</span></p>
<p><strong>Before flight,</strong> look for leaks, bubbles and free movement. Compare a known direction with the settled reading and correction card. Even a switch can matter. This 172S handbook warns of compass errors up to 25° with the alternator side of the master off. <span class="src">C172S POH §3 · IFH 5</span></p>
<p><strong>Average a swinging card.</strong> Make sure you’re straight and level at a steady speed. If the card swings evenly from 355° to 005°, the middle of that short arc is north. Use that average as your compass reading. <span class="src">PHAK 8-27 · IFH 5</span></p>
<p><strong>The vertical card swings less.</strong> Its moving magnets induce small electrical currents in a nearby metal cup or disk. Their field opposes the motion. This eddy current damping reduces oscillation, but magnetic errors still matter. <span class="src">PHAK 8</span></p>`,
      kdr: { k: "In the Northern Hemisphere, a magnetic compass lags a turn from north and leads a turn from south.", d: "In the Northern Hemisphere you turn left from north, then try a left turn from south. Which can look like a right turn at first?", r: "Even with wings level, changing speed on an east or west heading can swing the compass.", codes: ["PA.I.G.K1h", "PA.VI.A.K2"] } },
    { id: "oat", label: "Instrument check · PHAK 8", title: "Instrument checks and outside air temperature",
      body: `<p><strong>Look outside first.</strong> A covered pitot tube and a clear one can give exactly the same reading on the ramp. Some problems show up only when you move.</p>
<ol><li><strong>Preflight.</strong> Remove the cover and inspect the pitot inlet, drain and static openings. Compare the outside air temperature ([[OAT]]) with local conditions.</li>
<li><strong>Parked.</strong> Set local pressure and compare the altimeter with the known elevation where you are. Resolve an error of <strong>75 ft or more</strong>. In still air expect the airspeed needle at rest and VSI near zero. Let the gyros stabilize.</li>
<li><strong>Taxi.</strong> In a gentle turn the turn coordinator follows the turn and the ball moves outside. Watch the heading indicator move with the turn. Let the magnetic compass settle before comparing headings again. The attitude indicator should stay nearly level.</li>
<li><strong>Takeoff roll.</strong> Watch for a timely, normal rise in airspeed. If it fails to appear, reject the takeoff: throttle to idle and brake hard while holding the centerline. <span class="src">PHAK 8 · IFH 5 · AIM 7-2 · AFH 6</span></li></ol>
<h3>Outside air temperature</h3>
<p>A mechanical gauge uses a coil of bonded metals. As they expand by different amounts, the coil turns the pointer.</p>
<p><strong>Same pressure altitude, warmer air.</strong> The air is less dense, so [[density altitude]] rises. To get the same calibrated airspeed, you must move faster through that air. True airspeed rises too. <span class="src">PHAK 8, 11</span></p>
<p>Watch for icing risk too. Air just above freezing can surround a wing still cold enough to freeze water after descent. A carburetor can cool its own air well below outside temperature. <span class="src">AWH 20 · PHAK 7</span></p>
<p class="note">The examples in this unit come from the 172S handbooks. Where your airplane’s handbook differs, follow it.</p>`,
      viz: { type: "oatcheck" },
      kdr: { k: "On a calm ramp, a clear pitot tube and a covered one can both give you zero airspeed.", d: "On one takeoff roll airspeed rises from 35 to 45 kt. On another it stays at zero well past the expected first indication. Which calls for a rejected takeoff?", r: "Trying to diagnose missing airspeed during the roll uses up runway you may need to stop.", codes: ["PA.I.G.K1h", "PA.II.A.K3"] } },
    { id: "scn", label: "Flight decisions", title: "Instrument failure decisions",
      body: `<p>Trace the problem to a shared pressure source, then decide which cues will help you fly.</p>`,
      viz: { type: "scenario", opts: { set: "gl13" } },
      kdr: { k: "If airspeed is unreliable, familiar pitch and power settings plus a clear horizon can help you maintain control.", d: "In the climb scenario, which three gauges share one pressure source? Name two independent cues.", r: "Pitot heat can restore a reading while wing ice builds. Leaving icing immediately is essential in this trainer.", codes: ["PA.I.G.R1", "PA.I.G.R2"] } },
  ],
};

export const reasoning = {
  "asi/2": {
    initial: 2,
    question: "What changes on the tape if you fly the same indicated speed into a 20 kt headwind?",
    why: "Nothing on the tape changes. It still reads 90 KIAS. At 6,000 ft pressure altitude on a standard day, that converts to 87 knots calibrated and about 95 knots through the air in this 172S example. Only groundspeed drops, from about 95 to about 75 knots.",
    change: "At 95 kt true airspeed with a direct 20 kt tailwind, how long will a 115 NM leg take?",
    answer: "About an hour. Now the air carries you along at 20 kt, so 95 kt through the air becomes about 115 kt over the ground. The airspeed indicator still shows 90 kt.",
    find: "same indicated speed,indicated calibrated true ground speed,airspeed calibration,wind and groundspeed,airspeed trend vector",
    source: "PHAK 8 · C172S POH §5",
  },
  "vsi/2": {
    question: "You see zero on the VSI. Which other needles help you tell level flight from a bad static source?",
    why: "The altimeter and the airspeed indicator. The VSI can read zero in level flight or when the pressure in a blocked line stops changing. During a confirmed climb, an altimeter that stays put and an airspeed reading that falls unexpectedly point to their shared static line.",
    change: "The VSI reads zero in a sustained climb. Altitude keeps increasing and airspeed looks right for the pitch and power. Where is the fault likely to be?",
    answer: "In the VSI or its own connection. A completely blocked shared line would freeze the altimeter too. Fly with the altimeter and attitude indicator for the rest of the flight.",
    find: "vertical speed cross check,VSI reads zero,static pressure instruments,altimeter stuck in climb",
    source: "PHAK 8 · IFH 5",
  },
  "block/2": {
    question: "How much confidence should you put in two matching altimeters if they share one static port?",
    why: "Very little. A single blocked port traps the same pressure at both altimeters. If it blocks at 3,000 ft, both keep showing 3,000 ft as you descend below that altitude.",
    change: "In a simulator the shared port blocked at 3,000 ft. You’re back at 3,000 ft and both altimeters look right. What would a simulated 100 ft climb show?",
    answer: "Both stay at 3,000 ft when a working system would show 3,100 ft. They agree with reality only as you pass the blockage altitude. In flight, hold pitch and power and open the alternate static source.",
    find: "standby altimeter,backup altimeter,matching altimeters,shared static plumbing,shared static source,common mode failure",
    source: "PHAK 8 · IFH 5",
  },
  "oat": {
    question: "The airspeed indicator reads zero on a quiet ramp. What does that tell you about whether the pitot tube is clear?",
    why: "Nothing. At rest in still air, even a clear inlet produces no ram pressure. An open tube and a covered one both leave the needle at its stop.",
    change: "The airplane accelerates, yet airspeed stays at its stop well past the expected first indication. What should happen next?",
    answer: "Reject the takeoff: bring the throttle to idle and brake firmly while keeping directional control. Once stopped, resolve the fault. The walkaround and the check on the roll catch different problems.",
    find: "airspeed alive,instrument check,pitot cover,zero airspeed,taxi turn,temperature probe,OAT gauge,cold soaked wing",
    source: "PHAK 8 · IFH 5 · AFH 6",
  },
  "aihi/2": {
    question: "The magnetic compass and heading gyro disagree as the airplane accelerates. Which one should you adjust right away?",
    why: "Neither. A temporary compass error during acceleration can disappear at steady speed. Resetting a free heading gyro to a swinging compass can leave a lasting error.",
    change: "What if the disagreement persists when straight, level and at constant speed?",
    answer: "Convert the settled compass reading to magnetic heading with the correction card and set the free gyro to that. If the card says “For 240, steer 243” and the compass reads 243°, set 240°. If the disagreement keeps growing quickly on a vacuum gyro, look at the suction gauge and suspect a failing gyro.",
    find: "set heading gyro,adjust heading indicator,gyro alignment,compass check,gyro drift,compass swings across north,oscillation error,heading indicator alignment",
    source: "IFH 5 · PHAK 8",
  },
  "compass": {
    initial: {page:"read"},
    question: "In the Northern Hemisphere you start a right turn from north. The heading gyro shows 012°, but the compass shows 346°. Why does the compass suggest a left turn?",
    why: "Magnetic dip pulls on the tilted compass card. Earth’s field angles downward here, so when the card tilts in a turn from north, the compass lags and can briefly swing the wrong way. Starting from south, the same effect makes it lead.",
    change: "On a float compass, 33 (330°) sits to the right of N. Which way is the shorter turn from north to 330°?",
    answer: "Left, 30°. The numbers on the near side of the card decrease to your right. A right turn from north takes the nose toward east.",
    find: "float compass,whiskey compass,vertical card,magnetic dip,compass reading backward,ANDS,UNOS,turn from north,variation and deviation",
    source: "PHAK 8 · IFH 5",
  },
  "aihi": {
    lessonStart: true,
    initial: {bank:20},
    question: "When you bank right, why does the right end of the horizon bar move up?",
    why: "The bar stays with the real horizon while you and the panel tilt with the airplane. From behind, the right wing drops. From the seat, the horizon looks higher on your right, and the instrument shows that same view.",
    change: "Keep the 20° right bank and raise the nose to 10° up. Both gold wingtips are now above the white horizon bar. Have you rolled level?",
    answer: "No. The bar has moved down, but its right end is still higher than its left. That tilt shows the right bank. Roll the bank back to zero and the bar will be parallel to the gold wings, even with the nose up.",
    find: "attitude indicator,artificial horizon,gyro drift,AHRS failure,magnetometer,unslaved heading indicator,bank pointer",
    source: "PHAK 8 · IFH 5",
  },
  "gyro": {
    initial: {mode:"rig"},
    question: "This wheel spins clockwise as you face it. If you push the top edge away from you, which edge tips away?",
    why: "The right edge, at 3 o’clock. A push on a spinning gyro takes effect a quarter turn around the rim in the direction of spin. That response is precession. Tilting the case is different: pivoting rings let the case move while the wheel keeps its orientation.",
    change: "Face the wheel and push the 3 o’clock edge away from you. Which edge tips away with clockwise spin? What if you reverse the spin but keep pressing at 3?",
    answer: "With clockwise spin, trace 90° from 3 to 6. The bottom edge tips away. With counterclockwise spin, trace 90° from 3 to 12. Now the top tips away. The push stayed in the same place. Only the direction of spin changed.",
    find: "gyroscope,precession,rigidity in space,loss of suction,gimbal ring,vacuum pump warning,low vacuum",
    source: "PHAK 8 · C172S POH §7",
  },
  "turn": {
    question: "Two airplanes each turn 3° per second, called a standard-rate turn. One is flying faster. How do their bank angles compare?",
    why: "The faster airplane needs more bank. At the same weight, it needs a greater sideways force to change heading at the same 3° per second. In a coordinated level turn, that force comes from extra bank.",
    change: "Bank stays fixed. You add too much right rudder in a right turn. Which way does the ball move?",
    answer: "Left, to the outside. The turn is too fast for the bank. Ease off the excess right rudder and restore coordination. Avoid trying to save an overshoot by forcing the nose around.",
    find: "rate of turn,turn coordinator,coordinated turn,skid,slip,inclinometer,step on the ball,standard rate,taxi turn",
    source: "PHAK 5, 8 · AFH 3 Fig 3-13",
  },
  "vsi": {
    lessonStart: true,
    initial: {seconds:12},
    question: "You’re leveling off after a climb. The altimeter has nearly stopped moving. Why might the vertical speed indicator (VSI) still show a climb?",
    why: "The air inside the instrument case is still catching up. Pressure in the VSI’s diaphragm changes right away, but air reaches the case only through a tiny opening. Until the pressures match, the needle shows part of the climb you just finished.",
    change: "You push the nose lower until the VSI reaches zero. What could the altimeter show next?",
    answer: "A descent. You may have pitched below the attitude needed to hold altitude while the pressure was still equalizing. Cross-check the attitude, airspeed and altitude trend.",
    find: "vsi lag,vertical speed indicator,calibrated leak,vertical speed trend,ivsi,level off",
    source: "PHAK 8",
  },
  "block": {
    lessonStart: true,
    initial: {fault:"static",position:"climb"},
    question: "Your altimeter freezes and the VSI settles at zero during a climb. What makes the falling airspeed suspect too?",
    why: "The airspeed indicator uses the same trapped static pressure. Above the blockage altitude that pressure is too high. The gauge subtracts it from total pressure, leaving a smaller difference and a low reading.",
    change: "Later, you descend through the altitude where the static port plugged, and airspeed looks normal. What will the needle do 500 ft farther down?",
    answer: "It will read high. The reading looked right only because outside pressure matched the trapped pressure for a moment. Farther below, the high reading can hide a slow airplane. Open the alternate static source.",
    find: "blocked static line,airspeed reads low,alternate static source,adc,air data computer,frozen static port,partial static blockage,red x airspeed",
    topics: {
      pitot: {
        task: "Select Level. Compare the airspeed reading with Inlet blocked and with Inlet + drain.",
        question: "If ice blocks the pitot inlet, why does the drain hole matter?",
        why: "The drain decides whether the trapped air can escape. With the drain open, the pressure in the pitot line bleeds away. The pressures on the two sides of the diaphragm become nearly equal. The needle falls toward zero even though the airplane is still moving.",
        change: "The pitot inlet and drain are both sealed but the static port is clear. Why does the needle rise during a climb at constant airspeed?",
        answer: "Total pressure is trapped while outside static pressure falls. The diaphragm expands. The indication follows altitude instead of responding normally to a speed change.",
        find: "frozen pitot,pitot freezes,pitot icing,blocked pitot tube,blocked pitot inlet,blocked pitot open drain,airspeed zero",
        source: "PHAK 8",
      },
      pitotdrain: {
        task: "Keep Inlet + drain selected. Try Slow down, then Climb. Compare the needle with the airplane’s actual speed.",
        question: "The pitot inlet and drain both freeze in level flight. Why does the first reading still look right?",
        why: "Nothing has changed the pressure difference yet. Total pressure stays trapped. At the same altitude, the static pressure can stay the same too. Select Slow down. The indicated airspeed can stay at 100 knots while the reference speed falls to 75.",
        change: "The pitot inlet and drain sealed at 100 kt. You descend below that altitude at the same speed with a clear static port. Why does the needle read lower?",
        answer: "Below the blockage altitude, outside static pressure is higher. It pushes on the airspeed diaphragm from the outside. A smaller pressure difference gives a lower indication.",
        find: "pitot drain blocked,blocked pitot closed drain,pitot and drain blocked,trapped pitot pressure,pitot behaves like altimeter,airspeed indicator acts like altimeter",
        source: "PHAK 8",
      },
    },
    source: "PHAK 8 · C172S POH §§3, 5, 7",
  },
  "alt": {
    question: "You set the altimeter at the airport and it reads the field elevation. A few miles away it shows more height above sea level than you really have. How could that happen?",
    why: "You flew into lower pressure without resetting the altimeter, or the air above the station is colder than standard. A drop in local pressure shifts the reference the setting established. Cold air compresses the distance between pressure levels. Both put you lower than the dial shows.",
    change: "Choose Freeze plane and make sure the dial is set to 29.94 inHg. If you changed it, press Restore example. At a true altitude of 3,000 ft, the altimeter reads 3,250 ft. If you press Set local to change the setting to 29.69 inHg, what moves?",
    answer: "The hands move down about 250 ft to 3,000 ft. Turning the knob changes what the altimeter reads. It takes a change in your flight path to move the airplane up or down.",
    find: "high to low look out below,barometric setting,kollsman window,cold weather altimeter error,true versus indicated altitude,75 feet,warm to cold,temperature error,cold air",
    source: "AIM 7-2 · AIM 7-3 · PHAK 8",
  },
  "asi": {
    question: "Why can 90 knots be in the green and still be too fast for the flaps?",
    why: "The flaps have their own limit, lower than the top of the green arc. Extending a flap loads its hinges and tracks. In this 172S the limit is 110 KIAS for 10° and 85 KIAS for more than 10°, so 90 KIAS is 5 knots too fast for full flaps.",
    change: "A headwind brings your groundspeed down to 70 kt. The airspeed indicator still shows 90. Which number do you compare with the flap limit?",
    answer: "The 90 on the airspeed indicator. Flap loads depend on the airflow past the wing, and the wind changed only your speed over the ground.",
    find: "green arc white arc,flap speed limit,above vfe,90 knots flaps,indicated airspeed versus groundspeed,airspeed tape",
    source: "C172S POH 2 · PHAK 8",
  },
};
