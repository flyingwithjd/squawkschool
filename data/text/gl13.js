// GL13 lesson text · Flight Instruments. Sources: PHAK Ch 8; 14 CFR 91.121, 91.205; C172S POH Sec 2, 3, 5, 7 (facts only).
const CFI = `<p class="note"><strong>In the airplane:</strong> confirm the details with your CFI and your aircraft's POH.</p>`;
export default {
  sections: [
    { id: "asi", label: "Pitot-static and airspeed · PHAK 8", title: "Pitot-static system and airspeed",
      first: { more: "How to read the arcs and choose a speed", text: `The <strong>airspeed indicator</strong> compares total pressure from the pitot tube with ambient pressure from the static port. The altimeter and vertical speed indicator use only static pressure.</p><p>The needle is in the green at <strong>90 KIAS</strong>. In this 172S the limit is 110 KIAS for 10° of flaps and 85 KIAS for 30°. Which setting would exceed a limit? The small pointer on the rim is a study aid. Use your own airplane’s approved speeds in flight.` },
      body: `<p><strong>What makes the needle move?</strong> A forward-facing [[pitot tube]] senses total pressure. The [[static port]] samples ambient pressure. In a mechanical indicator, pitot pressure acts inside a capsule and static pressure acts outside it. As the pressure difference grows, the capsule expands and the needle shows a higher speed. <span class="src">PHAK 8</span></p>
<h3>What do the colored arcs tell you?</h3>
<ul><li><strong>White</strong> runs from the landing-configuration stall reference ([[VS0]]) to the full-flap limit ([[VFE]]). In this 172S that is 40–85 KIAS. The limit for 10° is 110 KIAS. At 90 KIAS you’re within the limit for 10° but 5 knots too fast for 30°.</li>
<li><strong>Green</strong> runs from a flaps-up stall reference ([[VS1]]) to maximum structural cruising speed ([[VNO]]). Stall references assume specified conditions. A wing can stall in the green in a high-load turn.</li>
<li><strong>Yellow</strong> calls for caution and smooth air. The <strong>red line</strong> marks never-exceed speed ([[VNE]]).</li></ul>
<p>Look up [[maneuvering speed|VA]] for your weight. A single painted line could give you the wrong number. Best-angle and best-rate climb speeds also come from the handbook. <span class="src">C172S POH 2, 4</span></p>
<h3>Which speed are you reading?</h3>
<ul><li><strong>Indicated ([[IAS]])</strong> is what you read. A target in [[KIAS]] goes straight to this dial.</li>
<li><strong>Calibrated ([[CAS]])</strong> corrects for installation and instrument errors. Check the calibration table for the right flap setting and static source. Errors can be several knots at low speed.</li>
<li><strong>True (TAS)</strong> measures speed through the air. At trainer speeds, use pressure altitude and outside temperature to correct CAS for density. For a rough estimate in standard conditions add 2% of CAS per 1,000 ft. Use planned [[TAS]] for the flight plan’s cruising speed.</li>
<li><strong>Groundspeed ([[GS]])</strong> includes the wind. Divide remaining distance by groundspeed to estimate time. <span class="src">PHAK 8 · AIM Appendix 4</span></li></ul>
<div class="btns mt"><a class="btn arrow" href="/lesson/vs1">Explore V-speeds on the dial</a></div>`,
      viz: [{ type:"asi" },{type:"worked",opts:{example:"gl13/asi"}}],
      body2: `<p><strong>Follow one speed through the calculation.</strong> With flaps up and the normal static source, the Nav III 172S handbook converts 90 KIAS to 87 knots calibrated. At 6,000 ft pressure altitude on a standard day, the 2% shortcut gives 87 × 1.12, about 97 kt true. A flight computer using the air temperature of 3 °C gives a closer estimate of 95 kt. Subtract a direct 20 kt headwind and you get about 75 kt over the ground. <span class="src">172SPHAUS Figure 5-1 · PHAK 8</span></p>
<p><strong>What’s the magenta line?</strong> A [[trend vector]] projects where speed will be if the present rate of change continues. On this display the tip shows a six-second projection. If you slow by 1 kt each second from 90 KIAS, the tip points to 84 while the tape still reads 90. <span class="src">PHAK 8-14–8-15</span></p>`,
      kdr: { k: "In this 172S, the limit is 110 KIAS at 10° of flaps and 85 KIAS beyond 10°.", d: "A 172S allows 110 KIAS with 10° of flaps and 85 KIAS at 30°. At 100 KIAS, how far are you from each limit?", r: "A headwind can lower groundspeed while indicated airspeed stays too high for full flaps.", codes: ["PA.I.G.K1h"] } },
    { id: "alt", label: "Altimeter · PHAK 8 · 14 CFR 91.121", title: "Altimeter and altimeter errors",
      first: {more:"Read the hands and check the setting",text:`Your altimeter reads <strong>3,000 ft</strong>. The old setting is 29.94 inHg. The next station reports 29.69. If you keep the hands pointing at 3,000, what happens to your clearance over the hills?</p><p>With <strong>Freeze plane</strong>, you hold true altitude and let the hands move. With <strong>Follow dial</strong>, you change height to keep the indicated altitude fixed. In both cases leave the old setting in place first.`},
      body: `<p>A mechanical [[altimeter]] is an [[aneroid barometer]]. When static pressure falls, sealed wafers expand and the hands indicate a climb. The instrument has no way to know whether you climbed or flew into lower pressure.</p>
<p><strong>Read all three hands.</strong> The long hand makes a turn every 1,000 ft. Each big number adds 100 ft. The short, wide hand shows thousands. The thin pointer with a triangle shows tens of thousands. Look for the setting on the [[barometric scale]]. <span class="src">PHAK 8</span></p>
<p><strong>High pressure to low.</strong> At the same height, lower pressure looks like a climb. With the old, higher setting the dial reads high. Descend to hold the original indication and you end up <strong>lower than indicated</strong>. For example, leaving 29.94 inHg set when local pressure is 29.69 puts the setting 0.25 inHg too high. At roughly 10 ft per hundredth, 3,000 ft indicated means about 2,750 ft true, assuming standard temperatures.</p>
<p><strong>Hot to cold.</strong> Picture flying from warm air into colder air at the same indicated altitude. Cold shrinks the spacing between pressure levels. Above the reporting station, if the air is colder than standard, a given pressure level sits lower. Even with the local setting, true altitude is lower than indicated. In mountains, allow room for substantial altimeter errors and downdrafts. <span class="src">PHAK 8 · AIM 7-3</span></p>`,
      viz: {type:"altimeter"},
      body2: `<h3>Set it, then check it</h3>
<p>Before takeoff, set the current local [[altimeter setting]] and compare with a known elevation where you are. Verify the report and location. If the difference is <strong>75 ft or more</strong> in either direction, question the instrument and refer it for qualified evaluation. <span class="src">AIM 7-2</span></p>
<p>For normal U.S. cruise below 18,000 ft MSL, use a current report from a station along the route within 100 NM. If none exists, use an appropriate available station. An airplane without a radio can use the departure airport elevation or an appropriate setting available before departure. At and above 18,000 ft MSL, set 29.92 inHg. <span class="src">14 CFR 91.121 · AIM 7-2</span></p>
<h3>Five different questions</h3>
<ul><li>What does the dial say? <strong>[[Indicated altitude]].</strong></li>
<li>How far above sea level are we? <strong>[[True altitude]].</strong></li>
<li>How far above the ground below us? <strong>[[Absolute altitude]]</strong>, or AGL.</li>
<li>What would the dial read at 29.92 inHg? <strong>[[Pressure altitude]].</strong></li>
<li>At what altitude in the standard atmosphere would the air be this dense? <strong>[[Density altitude]].</strong> For dry air at the standard temperature for that pressure altitude, the two altitudes match. Warmer air puts density altitude higher, colder air lower. <span class="src">PHAK 8, 11</span></li></ul>`,
      kdr: { k: "At a fixed height, raising the altimeter setting by 0.10 inHg raises the reading about 100 ft.", d: "Choose “Freeze plane” and predict the change as you raise the setting from 29.69 to 29.89 inHg.", r: "Even with the right setting, colder-than-standard air above the station can leave you lower than indicated.", codes: ["PA.I.G.K1h", "PA.VIII.A.K1a"] } },
    { id: "vsi", label: "VSI · PHAK 8", title: "Vertical speed indicator (VSI)",
      body: `<p>The VSI compares two samples of <strong>the same static pressure</strong>. One reaches the diaphragm directly. The other reaches the case around it through a tiny restriction called a <strong>calibrated leak</strong>.</p>
<p>Start a climb. Pressure falls inside the diaphragm first. The higher pressure in the case squeezes it, moving the needle up. Descend and the diaphragm expands instead. Hold altitude and the pressures equalize, bringing the needle back toward zero.</p>
<p>Read the <strong>trend</strong> right away. A steady <strong>rate</strong> normally takes 6–9 seconds to appear. Turbulence or abrupt control movements can extend that lag. An [[instantaneous VSI|IVSI]] uses accelerometers to respond sooner. <span class="src">PHAK 8</span></p>
<p>Suppose you climb at 500 ft/min and start leveling off after ten seconds. Two seconds later, the airplane in this exercise is climbing at only 10 ft/min. The conventional needle still shows about 260 ft/min. Check the attitude and altitude trend before lowering the nose any farther.</p>
<p><strong>Before leaving the ramp and again before takeoff,</strong> look for near zero. A slight, steady offset can serve as your zero reference. Investigate a large or changing error before flight.</p>`,
      viz: [{ type: "vsilag" }, { type: "worked", opts: { example: "gl13/vsi" } }],
      kdr: { k: "A restriction delays pressure changes in the case, so a conventional VSI shows the trend before the rate settles.", d: "Two seconds into leveling off from a steady descent, which is usually closer to zero, the conventional VSI or your actual descent rate?", r: "Chasing a lagging descent indication can turn a good level-off into a climb.", codes: ["PA.I.G.K1h"] } },
    { id: "block", label: "Blockages · PHAK 8 · C172S POH", title: "Pitot-static blockages",
      body: `<p>You’re climbing in clear air when the altimeter stops and the vertical speed indicator returns to zero. Would you trust the airspeed? Trace the static line. Ice, water, dirt or insects can take away <strong>one input shared by three instruments</strong>. <span class="src">PHAK 8</span></p>
<ul><li><strong>Pitot inlet blocked, drain open.</strong> With the static port clear, pressure in the pitot line bleeds away. Airspeed falls toward zero. Altitude and vertical speed still work.</li>
<li><strong>Pitot and drain blocked.</strong> Total pressure is trapped. With a clear static port the indicated speed rises in a climb and falls in a descent. At a fixed altitude you can slow down without moving the needle.</li>
<li><strong>Static blocked, pitot clear.</strong> Trapped pressure freezes the altimeter. The VSI settles at zero. Above the blockage altitude the airspeed indicator subtracts too much pressure and reads <strong>low</strong>. Below it, the reading is <strong>high</strong>.</li></ul>`,
      viz: [{ type: "pitotstatic" }, { type: "experiment", opts: { id: "static" } }],
      body2: `<p><strong>Keep control.</strong> Use reliable outside and instrument cues, familiar pitch and power, and the airplane’s checklist. [[Pitot heat]] can help with ice at the probe. It cannot clear a blocked static port or protect the wing.</p>
<p><strong>Alternate static source.</strong> The round-gauge 172S can use cabin air through a valve below the throttle. If cabin pressure is lower than outside, altitude and airspeed read a little high. In level flight the VSI can briefly show a climb as the pressure drops.</p>
<p>Windows, heat and vents affect cabin pressure. With windows closed, this 172S handbook lists maximum differences of 4 knots and 30 ft over the normal operating range. Use the calibration table for your airplane. <span class="src">C172S POH §§3, 5, 7 · PHAK 8</span></p>
<p><strong>Glass panels</strong> use an air data computer (ADC) to process pressures and temperature. The same blocked line can fool a digital display and a standby gauge connected to it. Check which sources are independent.</p>${CFI}`,
      kdr: { k: "With a clear pitot tube and blocked static port, airspeed reads low above the blockage altitude and high below it.", d: "The static port plugged at 4,500 ft. Predict the airspeed error descending through 4,600 ft, then 4,300 ft.", r: "Two matching altimeters can both be wrong if they share a blocked static port.", codes: ["PA.I.G.K1h", "PA.IX.C.K2c"] } },
    { id: "gyro", label: "Gyroscopes · PHAK 8", title: "How a gyro holds a reference and senses a turn",
      body: `<p>Inside a mechanical [[gyro]], a wheel called the rotor spins rapidly on an axle. What happens when you tilt the instrument case? What if you push on the wheel itself?</p>
<ul><li><strong>Tilt the case.</strong> Pivoting rings called gimbals let the rotor keep its orientation while the airplane moves around it. Mechanical attitude and heading indicators use this tendency, called [[rigidity in space]].</li>
<li><strong>Push on the rim.</strong> Face the wheel and imagine it’s turning clockwise. Push the top edge away from you. The right edge tips away and the left edge tips toward you. This change in the direction of the spin axis is called [[precession]].</li></ul>
<p><strong>Where does the rim tip away?</strong> Start where you pushed and trace a quarter turn (90°) in the direction of spin. From 12 o’clock, that takes you to 3 clockwise or 9 counterclockwise. The tilt begins as you press, before a spoke has time to travel that far.</p>
<p>A mechanical turn coordinator uses precession to sense a turn. In a heading indicator, even a small force from bearing friction can make the gyro drift over time. <span class="src">PHAK 8</span></p>`,
      viz: { type: "gyro" },
      body2: `<p><strong>Why might two gyro instruments become unreliable at once?</strong> Check their power. In many trainers the [[vacuum system]] drives both attitude and heading gyros. As suction falls they can slow down and give believable but false indications. An electric turn coordinator on a working circuit still gives turn information.</p>
<p>This round-gauge 172S has two engine-driven vacuum pumps. A check valve can isolate a failed pump while the other supplies the system. Check warnings as well as the [[suction gauge]]. Its normal green arc is 4.5–5.5 inHg. Verify the equipment and limits for your airplane. <span class="src">PHAK 8 · C172S POH §§2, 7</span></p>${CFI}`,
      kdr: { k: "On a spinning gyro, the tilt appears a quarter turn around the rim from the push, following the spin.", d: "Face the spinning rotor and press the rim away at 12 o’clock. Where will it tilt away for clockwise spin? For counterclockwise spin?", r: "Low suction can slow both attitude and heading gyros while their indications still look convincing.", codes: ["PA.I.G.K1h", "PA.IX.C.K2b"] } },
    { id: "turn", label: "Turn instruments · PHAK 8", title: "Turn coordinator and the ball",
      body: `<p>The <strong>turn coordinator</strong> has two separate parts. Read the miniature airplane for <strong>how fast you’re turning</strong> and the ball for <strong>how well you’re coordinated</strong>.</p>
<p>The tilted gyro responds to roll as you enter. Once bank steadies, it shows <strong>turn rate</strong>. On this two-minute dial, line the low wing up with the lower mark for 3° per second. That’s 90° in 30 seconds. A faster airplane needs more bank for the same rate. The symbol cannot tell you pitch or actual bank angle. The needle on an older [[turn-and-slip indicator]] shows the direction and rate of turn. It doesn’t respond to roll. Both instruments have a ball to show coordination.</p>
<p>The <strong>inclinometer</strong> is a ball in a curved tube. In ordinary turns, coordinate with gentle rudder toward the ball. Think “step on the ball.”</p>
<ul><li><strong>Slip.</strong> The ball is inside the turn, toward the low wing. The airplane is turning too slowly for its bank.</li>
<li><strong>Skid.</strong> The ball moves outside. The airplane is turning too fast for its bank. Forcing the nose around with rudder when overshooting final can set up a spin if the wing stalls. Go around if the approach is unstable. <span class="src">PHAK 8 · AFH 5, 9</span></li></ul>`,
      viz: { type: "turncoord" },
      body2: `<p><strong>On the ground,</strong> the wings stay level. In a normal left taxi turn, expect a left turn indication and the ball moving right. Check for free movement, a full tube and no bubbles. <span class="src">PHAK 8 · IFH 5</span></p>
<p><strong>What would a piece of yarn tell you?</strong> A [[yaw string]] streams along the local airflow. In a glider, a string straight back down the centerline shows air coming straight over the nose. A string off to one side shows a sideslip. A centered ball is the usual goal in a coordinated turn. During an intentional slip, expect the ball off center. <span class="src">PHAK 8-18 · AFH 9</span></p>`,
      kdr: { k: "Once the bank steadies, the miniature airplane shows turn rate. The ball shows coordination.", d: "Sketch a left turn in flight. Mark the ball’s position in a slip, then in a skid.", r: "Excess inside rudder on the turn to final can cause a skid. A stall there can become a spin.", codes: ["PA.I.G.K1h"] } },
    { id: "aihi", label: "Attitude and heading · PHAK 8", title: "Attitude and heading indicators (AI, HI, AHRS)",
      body: `<p>In a <strong>mechanical attitude indicator</strong>, the miniature airplane is fixed to the instrument case. A spinning gyro keeps the horizon bar aligned with the real horizon.</p>
<p><strong>Read bank from the tilt.</strong> Compare the white bar with the gold wings. If the bar slopes up to the right, the airplane is banked right. If it slopes up to the left, the airplane is banked left.</p>
<p><strong>Read pitch from the center dot.</strong> If the gold dot is above the bar, the nose is up. If it’s below, the nose is down. Check the altimeter and vertical speed to see whether you’re climbing or descending.</p>
<p>On this dial the white pointer moves with the horizon. In a right bank it moves left. Read the <strong>amount</strong> of bank on the scale and the <strong>direction</strong> from the tilt of the bar. Pointer designs vary. Some older attitude gyros can tumble beyond their travel limits, sometimes 100°–110° of bank or 60°–70° of pitch. Check the actual instrument. <span class="src">PHAK 8</span></p>
<p><strong>Before flight,</strong> let the instruments stabilize. Investigate unusual gyro noises. In a normal taxi turn the heading should change in the correct direction. For the conventional attitude indicator, more than 5° of tilt during a gentle turn on level pavement is a warning to resolve before flight. <span class="src">IFH 5</span></p>`,
      viz: [{type:"attind",opts:{mode:"ai"}},{type:"compasserr",opts:{mode:"align"}}],
      body2: `<p>The <strong>heading indicator</strong> uses a gyro spinning in a vertical plane. It gives a steady reference through turns. A free gyro has no way to find magnetic north by itself. Bearing friction causes precession, and Earth’s rotation can contribute up to about 15° of apparent drift per hour.</p>
<p>Compare a conventional unslaved indicator with the magnetic compass about <strong>every 15 minutes</strong>. Use straight, level, unaccelerated flight, account for compass deviation and reset as needed. Setting it during a turn can copy a temporary compass error into the gyro. <span class="src">PHAK 8 · IFH 5</span></p>
<p><strong>Set the gyro to magnetic heading.</strong> [[Deviation]] is an error in the compass itself, so take it back out before you set the heading indicator. On a correction card, “For” is the magnetic heading and “Steer” is what the compass reads on that heading. Suppose the card says “For E (090), steer 086” and the settled compass reads 086°. Your magnetic heading is 090°, so set the gyro to <strong>090°</strong>. Copying 086° would build a 4° error into every heading you fly on the gyro. <span class="src">IFH 5, 6 · PHAK 8, 16</span></p>
<p><strong>What keeps an electronic display aligned?</strong> An attitude and heading reference system ([[AHRS]]) combines sensor data for pitch, bank and heading. A [[magnetometer]] senses Earth’s field. A slaved heading indicator uses a magnetic reference to correct drift automatically. Older remote systems can use a [[flux gate]].</p>
<p><strong>Two screens agree. How many sources do you have?</strong> If both screens get their attitude from the same AHRS, one bad sensor can give you two identical wrong readings. They may also share an [[air data computer]] for airspeed and altitude. Find out which standby instruments have independent sensors and power. <span class="src">PHAK 8 · IFH 5</span></p>`,
      kdr: { k: "Check a free heading gyro against the compass in straight, level, unaccelerated flight. Allow for compass deviation.", d: "Sketch the short arc from 355° to 015°. What heading lies midway through that compass swing?", r: "Resetting the gyro during acceleration can turn a temporary compass swing into a lasting heading error.", codes: ["PA.I.G.K1h"] } },
    { id: "compass", label: "Magnetic compass · PHAK 8", title: "Reading a magnetic compass",
      first: { more: "Read the card and separate the errors", text: `Read the float card at the fixed line. Near north, <strong>33</strong> is to the <em>right</em> of N. Which way do the numbers run on the vertical card?</p><p>In the Northern Hemisphere, start a right turn from north. Check the compass against the heading gyro. Repeat from south. The error can change direction even though your turn hasn’t.` },
      body: `<p>The direct-reading magnetic compass needs no aircraft power to show direction. This trainer must have a magnetic direction indicator. <span class="src">14 CFR 91.205(b)</span></p>
<p><strong>Read the fixed index.</strong> Look through the window at the float card opposite the [[lubber line]]. Short ticks mark 5°, long ticks 10°. The numbers omit a zero. Near north you see 3 (030°) on the left and 33 (330°) on the right. On a [[vertical card compass]], read heading at the fixed airplane’s nose.</p>
<ul><li><strong>[[Variation]]</strong> is the angle between true and magnetic north at your location. Find it on charted [[isogonic lines|Isogonic line]].</li>
<li><strong>[[Deviation]]</strong> comes from magnetic influences in the airplane. It can change with heading and electrical equipment. Use the aircraft’s compass correction card.</li>
<li><strong>[[Magnetic dip]]</strong> makes the compass sensitive to tilt. Earth’s field is nearly horizontal at the magnetic equator and nearly vertical near either magnetic pole. <span class="src">PHAK 8</span></li></ul>
<h3>In the Northern Hemisphere</h3>
<p><strong>Starting a turn</strong> from north, the compass lags and may swing the wrong way at first. Starting from south, it leads. <strong>Finishing a turn</strong> by compass, remember [[UNOS]]. Roll out short of north or past south on the indication. The PHAK gives a rough estimate of 15° plus half the latitude. The Instrument Flying Handbook uses a different estimate, about equal to the latitude and adjusted for normal rollout lead. Actual error varies with conditions and the instrument.</p>
<p><strong>Changing speed</strong> on an east or west heading can swing the weighted float. Remember [[ANDS]]. Acceleration suggests north, deceleration suggests south. Let the compass settle before comparing it with the heading gyro. <span class="src">PHAK 8 · IFH 5</span></p>`,
      viz: { type: "compasserr" },
      body2: `<h3>Which number do you steer?</h3>
<p>After accounting for wind, your true heading is 180°. Add 10° west variation for a magnetic heading of <strong>190°</strong>. If the correction card says “For 190, steer 188,” use <strong>188°</strong> on the compass. That already includes the −2° correction. For east variation, subtract instead. With no wind, course and heading coincide. That’s when you can steer the [[compass course|CC]] directly. <span class="src">PHAK 8, 16</span></p>
<p><strong>Going back from compass to gyro.</strong> To set a free heading indicator, read the card in reverse, from “Steer” to “For.” The gyro doesn’t share the compass error, so it should show magnetic heading. Suppose another card says “For 240, steer 243” and the settled compass reads 243°. Set the gyro to <strong>240°</strong>. The compass reads 3° high on this heading, so you subtract 3°. <span class="src">PHAK 8 · IFH 6</span></p>
<p><strong>Check before flight.</strong> With a fluid compass check for leaks, bubbles and free movement. Compare a known direction with the settled reading and correction card. Even a switch can matter. This 172S handbook warns of compass errors up to 25° with the alternator side of the master off. <span class="src">C172S POH §3 · IFH 5</span></p>
<p><strong>What if the card keeps swinging?</strong> First check that you’re straight and level at a steady speed. If the card swings evenly from 355° to 005°, the middle of that short arc is north. Use the average between the swings as your reference. Then convert that average to magnetic heading with the correction card and set the free heading gyro to it. <span class="src">PHAK 8-27 · IFH 5</span></p>
<p><strong>Why does the vertical card swing less?</strong> Its moving magnets induce small electrical currents in a nearby metal cup or disk. Their field opposes the motion. This eddy current damping reduces oscillation, but magnetic errors still matter. <span class="src">PHAK 8</span></p>`,
      kdr: { k: "In the Northern Hemisphere, a magnetic compass lags a turn from north and leads a turn from south.", d: "In the Northern Hemisphere you turn left from north, then try a left turn from south. Which can look like a right turn at first?", r: "Even with wings level, changing speed on an east or west heading can swing the compass.", codes: ["PA.I.G.K1h", "PA.VI.A.K2"] } },
    { id: "oat", label: "OAT and the instrument check · PHAK 8", title: "OAT gauge and the instrument check",
      body: `<p><strong>Why look outside first?</strong> A covered pitot tube and a clear one can give exactly the same reading on the ramp. Some problems show up only when you move.</p>
<ol><li><strong>Preflight.</strong> Remove the cover and inspect the pitot inlet, drain and static openings. Compare the outside air temperature ([[OAT]]) with local conditions.</li>
<li><strong>Parked.</strong> Set local pressure and compare the altimeter with the known elevation where you are. Resolve an error of <strong>75 ft or more</strong>. In still air expect the airspeed needle at rest and VSI near zero. Check the fluid compass and its correction card. Let the gyros stabilize and verify their power source.</li>
<li><strong>Taxi.</strong> In a gentle turn the turn coordinator follows the turn and the ball moves outside. Watch the heading indicator move with the turn. Let the magnetic compass settle before comparing headings again. The attitude indicator should stay nearly level. Investigate abnormal noise or low suction in a vacuum system.</li>
<li><strong>Takeoff roll.</strong> Watch for a timely, normal rise in airspeed. Reject the takeoff if it fails to appear. <span class="src">PHAK 8 · IFH 5 · AIM 7-2 · AFH 6</span></li></ol>
<h3>Why does temperature matter?</h3>
<p>A mechanical gauge uses a coil of bonded metals. As they expand by different amounts, the coil turns the pointer. Other installations use an electronic probe. Read OAT at two altitudes to find the temperature change with height.</p>
<p><strong>Same pressure altitude, warmer air.</strong> The air is less dense, so [[density altitude]] rises. To get the same calibrated airspeed, you must move faster through that air. True airspeed rises too. <span class="src">PHAK 8, 11</span></p>
<p>Watch for icing risk too. Air just above freezing can surround a wing still cold enough to freeze water after descent. A carburetor can cool its own air well below outside temperature. <span class="src">AWH 20 · PHAK 7</span></p>${CFI}`,
      viz: { type: "oatcheck" },
      kdr: { k: "On a calm ramp, a clear pitot tube and a covered one can both give you zero airspeed.", d: "On one takeoff roll airspeed rises from 35 to 45 kt. On another it stays at zero well past the expected first indication. Which calls for a rejected takeoff?", r: "Trying to diagnose missing airspeed during the roll uses up runway you may need to stop.", codes: ["PA.I.G.K1h", "PA.II.A.K3"] } },
    { id: "scn", label: "Flight decisions", title: "Which indication can you trust?",
      body: `<p>Trace the problem to a shared pressure source, then decide which cues will help you fly.</p>`,
      viz: { type: "scenario", opts: { set: "gl13" } },
      kdr: { k: "If airspeed is unreliable, familiar pitch and power settings plus a clear horizon can help you maintain control.", d: "In the climb scenario, which three gauges share one pressure source? Name two independent cues.", r: "Pitot heat can restore a reading while wing ice builds. Leaving icing immediately is essential in this trainer.", codes: ["PA.I.G.R1", "PA.I.G.R2"] } },
  ],
};

export const reasoning = {
  "asi/2": {
    initial: 2,
    question: "What changes on the tape if you fly the same indicated speed into a 20 kt headwind?",
    why: "At 6,000 ft pressure altitude on a standard day, you hold 90 KIAS in calm air and again into a 20 kt headwind. In this 172S example that converts to 87 knots calibrated and about 95 knots through the air. Each hour, the wind takes 20 NM off your progress. You cover about 75 NM each hour over the ground.",
    change: "At 95 kt true airspeed with a direct 20 kt tailwind, how long will a 115 NM leg take?",
    answer: "About an hour. Now the air carries you along at 20 kt, so 95 kt through the air becomes about 115 kt over the ground. The airspeed indicator still shows 90 kt.",
    find: "same indicated speed,indicated calibrated true ground speed,airspeed calibration,wind and groundspeed,airspeed trend vector",
    source: "PHAK 8 · C172S POH §5",
  },
  "vsi/2": {
    question: "You see zero on the VSI. Which other needles help you tell level flight from a bad static source?",
    why: "The VSI can read zero in level flight or when the pressure in a blocked line stops changing. During a confirmed climb, an altimeter that stays put and an airspeed reading that falls unexpectedly point to their shared static line.",
    change: "The VSI reads zero in a sustained climb. Altitude keeps increasing and airspeed looks right for the pitch and power. Does a completely blocked shared line fit?",
    answer: "A completely blocked line would freeze that altimeter too. Suspect the VSI or its own connection. Maintain control with reliable references and follow the checklist.",
    find: "vertical speed cross check,VSI reads zero,static pressure instruments,altimeter stuck in climb",
    source: "PHAK 8 · IFH 5",
  },
  "block/2": {
    question: "How much confidence should you put in two matching altimeters if they share one static port?",
    why: "A single blocked port can trap the same pressure at both altimeters. If it blocks at 3,000 ft, both can keep showing 3,000 ft as you descend below that altitude.",
    change: "In a simulator the shared port blocked at 3,000 ft. You’re back at 3,000 ft and both altimeters look right. What would a simulated 100 ft climb show?",
    answer: "Both stay at 3,000 ft when a working system would show 3,100 ft. They agree with reality only as you pass the blockage altitude. In flight, use independent cues and your airplane’s checklist.",
    find: "standby altimeter,backup altimeter,matching altimeters,shared static plumbing,shared static source,common mode failure",
    source: "PHAK 8 · IFH 5",
  },
  "oat": {
    question: "The airspeed indicator reads zero on a quiet ramp. Can you rule out a blocked pitot tube?",
    why: "At rest in still air, even a clear inlet produces no ram pressure. Both an open tube and a tube covered before flight could leave the needle at its stop.",
    change: "The airplane accelerates, yet airspeed stays at its stop well past the expected first indication. What should happen next?",
    answer: "Reject the takeoff promptly using the aircraft procedure. Once stopped safely, resolve the fault. A visual preflight check and a dynamic check on the roll catch different problems.",
    find: "airspeed alive,instrument check,pitot cover,zero airspeed,taxi turn,temperature probe,OAT gauge,cold soaked wing",
    source: "PHAK 8 · IFH 5 · AFH 6",
  },
  "aihi/2": {
    question: "The magnetic compass and heading gyro disagree as the airplane accelerates. Which one should you adjust right away?",
    why: "Neither. A temporary compass error during acceleration can disappear at steady speed. Resetting a free heading gyro to a swinging compass can leave a lasting error.",
    change: "What if the disagreement persists when straight, level and at constant speed?",
    answer: "Convert the settled compass reading to magnetic heading with the correction card and set the free gyro to that. If the card says “For 240, steer 243” and the compass reads 243°, set 240°. If disagreement keeps growing, cross-check other independent references and follow the failure procedure.",
    find: "set heading gyro,adjust heading indicator,gyro alignment,compass check,gyro drift,compass swings across north,oscillation error,heading indicator alignment",
    source: "IFH 5 · PHAK 8",
  },
  "compass": {
    initial: {page:"read"},
    question: "On a float compass the numbers are printed on a moving card. You see 33, meaning 330°, to the right of N. Would you turn right from north to fly 330°?",
    why: "A right turn from north takes the nose toward east. The numbers on the near side of the drum decrease to your right. Read the mark under the fixed line after the card settles.",
    change: "In the Northern Hemisphere, how does a magnetic compass respond as you begin a right turn from south?",
    answer: "It leads the turn in the Northern Hemisphere. Starting from north it lags and may initially appear to turn the other way. Compare with a correctly set heading indicator.",
    find: "float compass,whiskey compass,vertical card,magnetic dip,compass reading backward,ANDS,UNOS,turn from north,variation and deviation",
    source: "PHAK 8 · IFH 5",
  },
  "aihi": {
    initial: {bank:20},
    question: "When you bank right, why does the right end of the horizon bar move up?",
    why: "Look at the airplane from behind. Its right wing drops toward the ground. Now put yourself in the seat. You and the panel bank with the airplane, so the horizon looks higher on your right. The instrument shows that same view.",
    change: "Keep the 20° right bank and raise the nose to 10° up. Both gold wingtips are now above the white horizon bar. Have you rolled level?",
    answer: "No. The bar has moved down, but its right end is still higher than its left. That tilt shows the right bank. Roll the bank back to zero and the bar will be parallel to the gold wings, even with the nose up.",
    find: "attitude indicator,artificial horizon,gyro drift,AHRS failure,magnetometer,unslaved heading indicator,bank pointer",
    source: "PHAK 8 · IFH 5",
  },
  "gyro": {
    initial: {mode:"rig"},
    question: "What’s the difference between tilting the case of a spinning gyro and pushing on the wheel itself?",
    why: "The spinning wheel resists tilting. Pivoting rings let the case move around it. Push on the rim instead and you change the direction of the wheel’s axle. Look a quarter turn around the rim in the direction of spin to see where it tips away.",
    change: "Face the wheel and push the 3 o’clock edge away from you. Which edge tips away with clockwise spin? What if you reverse the spin but keep pressing at 3?",
    answer: "With clockwise spin, trace 90° from 3 to 6. The bottom edge tips away. With counterclockwise spin, trace 90° from 3 to 12. Now the top tips away. The push stayed in the same place. Only the direction of spin changed.",
    find: "gyroscope,precession,rigidity in space,loss of suction,gimbal ring,vacuum pump warning,low vacuum",
    source: "PHAK 8 · C172S POH §7",
  },
  "turn": {
    question: "Two airplanes each turn 3° per second, called a standard-rate turn. One is flying faster. Should the pilots expect to see the same bank angle?",
    why: "Both steady turns change heading at 3° per second. At the same weight, a faster airplane needs a greater sideways force for that same rate. In coordinated level flight it needs more bank.",
    change: "Bank stays fixed. You add too much right rudder in a right turn. Which way does the ball move?",
    answer: "Left, to the outside. The turn is too fast for the bank. Ease off the excess right rudder and restore coordination. Avoid trying to save an overshoot by forcing the nose around.",
    find: "rate of turn,turn coordinator,coordinated turn,skid,slip,inclinometer,step on the ball,standard rate,taxi turn",
    source: "PHAK 5, 8 · AFH 3 Fig 3-13",
  },
  "vsi": {
    initial: {seconds:12},
    question: "You’re leveling off after a climb. The altimeter has nearly stopped moving. Why might the vertical speed indicator (VSI) still show a climb?",
    why: "The pressure inside the VSI’s diaphragm changes right away. Air has to pass through a tiny opening for the pressure around it to catch up. Until the pressures match, the needle can still show part of the climb you just finished.",
    change: "You push the nose lower until the VSI reaches zero. What could the altimeter show next?",
    answer: "A descent. You may have pitched below the attitude needed to hold altitude while the pressure was still equalizing. Cross-check the attitude, airspeed and altitude trend.",
    find: "vsi lag,vertical speed indicator,calibrated leak,vertical speed trend,ivsi,level off",
    source: "PHAK 8",
  },
  "block": {
    initial: {fault:"static",position:"climb"},
    question: "Your altimeter freezes and the VSI settles at zero during a climb. What makes the falling airspeed suspect too?",
    why: "All three gauges share static pressure. Above the blockage altitude, the trapped pressure is too high. The airspeed gauge subtracts that high value from total pressure, leaving a smaller difference.",
    change: "Later, you descend through the altitude where the static port plugged. Can a normal airspeed reading at that point prove that the blockage cleared?",
    answer: "No. At the same outside pressure the reading can look right for a moment. Farther below, the gauge reads high and can hide a slow airplane. Maintain control and use the checklist.",
    find: "blocked static line,airspeed reads low,alternate static source,adc,air data computer,frozen static port",
    topics: {
      pitot: {
        task: "Select Level. Compare the airspeed reading with Inlet blocked and with Inlet + drain.",
        question: "If ice blocks the pitot inlet, why does the drain hole matter?",
        why: "With the drain open, the pressure in the pitot line bleeds away. The pressures on the two sides of the diaphragm become nearly equal. The needle falls toward zero even though the airplane is still moving.",
        change: "The pitot inlet and drain are both sealed but the static port is clear. Why does the needle rise during a climb at constant airspeed?",
        answer: "Total pressure is trapped while outside static pressure falls. The diaphragm expands. The indication follows altitude instead of responding normally to a speed change.",
        find: "frozen pitot,pitot freezes,pitot icing,blocked pitot tube,blocked pitot inlet,blocked pitot open drain,airspeed zero",
        source: "PHAK 8",
      },
      pitotdrain: {
        task: "Keep Inlet + drain selected. Try Slow down, then Climb. Compare the needle with the airplane’s actual speed.",
        question: "The pitot inlet and drain both freeze. Can the first reading look right?",
        why: "Total pressure stays trapped. At the same altitude, the static pressure can stay the same too. Select Slow down. The indicated airspeed can stay at 100 knots while the reference speed falls to 75.",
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
    why: "The setting ties the pressure at the airport to a known height there. A change in local pressure shifts that reference. Cold air can also compress the distance between pressure levels above the station. Both can eat into terrain clearance.",
    change: "Choose Freeze plane and make sure the dial is set to 29.94 inHg. If you changed it, press Restore example. At a true altitude of 3,000 ft, the altimeter reads 3,250 ft. If you press Set local to change the setting to 29.69 inHg, what moves?",
    answer: "The hands move down about 250 ft to 3,000 ft. Turning the knob changes what the altimeter reads. It takes a change in your flight path to move the airplane up or down.",
    find: "high to low look out below,barometric setting,kollsman window,cold weather altimeter error,true versus indicated altitude,75 feet,warm to cold,temperature error,cold air",
    source: "AIM 7-2 · AIM 7-3 · PHAK 8",
  },
  "asi": {
    question: "Why can 90 knots be in the green and still be too fast for the flaps?",
    why: "The green arc describes the normal operating range. Extending a flap changes the load on its hinges and tracks. The 172S has a separate limit for that load. At 90 KIAS you’re below the 110 kt limit for 10° but 5 kt over the 85 kt limit beyond 10°.",
    change: "A headwind brings your groundspeed down to 70 kt. The airspeed indicator still shows 90. Can you select full flaps now?",
    answer: "No. Flap loads depend on the airflow past the wing. Check indicated speed against the published limit for the proposed flap setting. The wind changed the speed over the ground.",
    find: "green arc white arc,flap speed limit,above vfe,90 knots flaps,indicated airspeed versus groundspeed,airspeed tape",
    source: "C172S POH 2 · PHAK 8",
  },
};
