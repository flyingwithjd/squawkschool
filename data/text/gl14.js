// GL14 lesson text · Navigation. Sources: PHAK Ch 16; AIM 1-1, 5-1-5, 5-1-14, 5-6-13, 6-2-6; Chart Users' Guide; 14 CFR 91.151, 91.153.
export default {
  sections: [
    { id: "charts", label: "Charts · PHAK 16 · Chart Users' Guide", title: "VFR charts: sectional and terminal area",
      first: { more: "Choose the chart and decode the airport", text: `Start with the <strong>scale bar</strong>. The same 10 NM takes twice as much space on a terminal area chart as on a sectional. Try switching between them with an airport selected.</p><p>Then read outward from the airport. Check the frequencies and pattern, scan for towers and read the large and small blue digits for the surrounding high ground.` },
      body: `<p><strong>Start with scale.</strong> For the big picture use a <strong>sectional</strong>. On an original 1:500,000 print, one inch covers about 6.86 NM (8 statute miles). A <strong>VFR Terminal Area Chart</strong> (TAC) shows more detail around Class B. At 1:250,000 one inch covers about 3.43 NM. On a resized chart use its scale bar or latitude marks. <span class="src">PHAK 16 · Chart Users' Guide</span></p>
<p>Use the edition effective on the flight date. Sectionals and TACs follow a 56-day cycle. Check current NOTAMs and the Chart Supplement for changes. Older materials mention the discontinued 1:1,000,000 World Aeronautical Chart (WAC). <span class="src">FAA Charting Notice EVCG 15-02</span></p>`,
      viz: [{ type: "sectional" }, { type: "sectional-find", opts: { set: "navigation" } }],
      body2: `<h3>Read an airport as a whole</h3>
<p><strong>Look for dashed blue.</strong> At an airport with active Class D airspace, a dashed box marked 30 includes 3,000 ft MSL. A minus sign before the 30 puts that altitude just outside Delta. Find out what airspace is above it before choosing your altitude. <span class="src">FAA Aeronautical Chart Users’ Guide</span></p>
<p><strong>Try Coeur d’Alene.</strong> Find the field in the FAA excerpt. Blue denotes a towered airport, magenta a nontowered one. The star above a field marks a beacon. A star after a tower frequency means part-time service. Look for the circled C to identify the CTAF and <strong>RP</strong> for runways with right traffic.</p>
<p>In this <strong>training excerpt</strong>, Coeur d’Alene lists <code>AWOS-3</code> on 135.075 MHz and the circled C beside 122.8 MHz. Use the first to hear the weather and the second for traffic calls. The star before L warns of lighting limitations, <strong>74</strong> means the longest runway is about 7,400 ft and <strong>RP 2</strong> calls for right traffic on Runway 2. The blue 108.8 MHz belongs to the VOR/DME. Verify frequencies and runway details in current publications before flying.</p>
<p><strong>Now find Cedar Flat on the practice chart.</strong> Read <strong>1240 L 32</strong> as field elevation 1,240 ft MSL, runway edge lights from sunset to sunrise and longest runway about 3,200 ft. A dash in that slot means no edge lights. Check which runway is lit, the lighted length and how to activate it. The longest runway and the lighted one can differ. <span class="src">Chart Users' Guide</span></p>
<p>Ticks around the airport indicate fuel. Verify type, hours and availability. An open circle can mark a soft surface. A landmark symbol can also represent a hard runway under 1,500 ft. Confirm surface and condition before counting on a landing.</p>
<h3>Check the whole route</h3>
<p>In a 30′ by 30′ sectional quadrant, the <strong>maximum elevation figure</strong> (MEF) accounts for the highest known terrain or obstruction and allowances for error, rounded up to hundreds of feet. A large 6 and small 9 mean 6,900 ft MSL. Plan your own clearance. Recheck on both sides of a quadrant line.</p>
<p>For a single tower use its top in feet MSL. The number in parentheses is its height above the ground. The tower marked <strong>3888 (216)</strong> east of Coeur d’Alene stands on ground 3,672 ft high. To estimate clearance, subtract 3,888 ft from your altitude in feet MSL. Guy wires can disappear against the terrain. The PHAK recommends staying at least 500 ft above the tallest antenna when passing over a group. <span class="src">Chart Users' Guide · PHAK 16</span></p>`,
      kdr: { k: "A sectional gives a tower’s top elevation in feet MSL and its height above ground in parentheses.", d: "At 4,000 ft MSL directly above the tower marked 3888 (216), how much vertical clearance would you have?", r: "That short tower stands on high ground. Just 112 ft leaves little room for altimeter error or turbulence.", codes: ["PA.I.D.S2", "PA.VI.A.K3"] } },
    { id: "latlong", label: "Latitude, longitude and time · PHAK 16", title: "Latitude, longitude and time",
      body: `<p><strong>Trace a parallel.</strong> [[Parallels]] run east and west. The number on each tells you how far north or south of the equator you are ([[latitude|Latitude]], 0–90°). [[Meridians]] join the poles. Their labels tell you how far east or west of Greenwich you are ([[longitude|Longitude]], 0–180°). Read latitude first.</p>
<p><strong>Use the right ruler.</strong> A degree has 60 minutes (′). Along a meridian, a minute of latitude is about 1 NM. From 39°12′ N to 39°30′ N at the same longitude is about 18 NM. Try 18′ of longitude instead. At the equator that’s about 18 NM eastward. At 60° north it’s only about 9 NM because the meridians converge toward the poles.</p>
<p>To measure a short leg on paper, mark its endpoints on the edge of a scrap of paper. Lay that edge against the latitude marks on a nearby meridian and count the minutes between your marks.</p>
<p><strong>True or magnetic north?</strong> The meridian on your chart points to true north. Measure true course clockwise from it near the leg’s midpoint. To find magnetic course, apply local variation. At each end, converging meridians can give slightly different angles. <span class="src">PHAK 16</span></p>`,
      viz: [{ type: "earth-grid" }, { type: "latlong" }],
      body2: `<p><strong>Check the UTC date.</strong> A Friday evening departure can fall on Saturday in [[UTC]] (Zulu). At 2130 Eastern daylight time, add four hours. You pass midnight, so look for <strong>0130Z Saturday</strong> on the forecast. Use the same clock for each leg, even when you cross a local time zone.</p>
<p>Earth rotates about 15° per hour, but civil time zones follow local boundaries. Check the airport’s actual time offset. To convert U.S. standard time to UTC, add 5 hours for Eastern, 6 for Central, 7 for Mountain and 8 for Pacific. Add one hour less where daylight saving time is in effect. <span class="src">PHAK 16</span></p>`,
      kdr: { k: "Estimate a short leg using latitude marks along a nearby meridian. Each minute spans about 1 NM.", d: "Two places differ by 12′ of longitude. At 60° north each minute of longitude spans about 0.5 NM. Compare that distance with the 12 NM at the equator.", r: "Meridians converge. Counting longitude minutes as nautical miles at 60° north doubles the estimate from about 6 to 12 NM.", codes: ["PA.I.D.K3b"] } },
    { id: "wind", label: "Wind triangle and the heading chain · PHAK 16", title: "Wind triangle and the heading chain",
      body: `<p><strong>How can you point 076° and fly due east?</strong> Your [[course]] is the intended path over the ground. Your [[heading]] is where the nose points. Your [[track]] is the path you actually fly over the ground. Use the same north reference for all three. <span class="src">PHAK 16-9–10</span></p>
<p><strong>See the drift.</strong> Aim east at 120 kt true airspeed. Wind from 045° at 40 kt carries you south as well as slowing your eastward progress. Your track becomes about 107° true. In ten minutes you’re nearly 5 NM right of course.</p>
<p><strong>Correct for wind.</strong> Turn the nose into the wind. Subtract a left [[wind correction angle|WCA]] or add a right one. Here 090° minus about 14° gives 076° true and about 88 kt groundspeed. The [[drift angle]] from heading to track is now 14° right and your track matches the course. <span class="src">PHAK 16-10, 16-14–15</span></p>
<p><strong><a href="/lesson/gl14/wind/view/3">Plot by hand</a>.</strong> For this one-hour plot, use one unit per nautical mile. Draw the course line due east from your starting point E. From E draw the wind arrow <em>toward</em> 225°, 40 units long. From its tip W, swing a 120-unit radius to meet the course ahead at P. The line from W to P points along your true heading. The line from E to P shows how far you travel over the ground in an hour. <span class="src">PHAK 16</span></p>`,
      viz: [{ type: "windtri" }, { type: "mnemo", opts: { set: "tvmdc" } }, { type:"wind-plot" }],
      body2: `<p><strong>The chain starts with wind.</strong> True course corrected for wind gives [[true heading|TH]] (TH). Read [[TVMDC]] in order. Start with True, apply Variation to get Magnetic, then apply Deviation to get Compass. <span class="src">PHAK 16</span></p>
<p><strong>True to magnetic.</strong> Find the nearest dashed magenta [[isogonic line]]. It connects places of equal [[variation|Variation]]. The [[agonic line]] has zero variation. Going from true to magnetic, add west and subtract east. A 076° true heading with 8° west variation gives a [[magnetic heading|MH]] (MH) of 084°.</p>
<p><strong>Magnetic to compass.</strong> Check this airplane’s correction card for [[deviation|Deviation]]. If it says to steer 086° for 084° magnetic, steer 086° on the compass. The card already includes that correction. <span class="src">PHAK 8, 16</span></p>
<p><strong>Use groundspeed for time and fuel.</strong> Divide nautical miles by knots to get estimated time en route (ETE) in hours. Multiply hours by gallons per hour for the fuel you’ll burn on that leg. Allow for wind, forecast weather and all flight phases. For VFR in an airplane plan to reach the first intended landing point with at least another 30 minutes by day or 45 at night at normal cruise. <span class="src">14 CFR 91.151</span></p>`,
      kdr: { k: "To hold course in a crosswind, the nose points upwind of the intended track.", d: "Sketch an eastbound leg with wind from the south. Which side of east should the nose point?", r: "A wind from the south blows north. Pointing north of east would add to the drift instead of canceling it.", codes: ["PA.VI.A.K5a", "PA.VI.A.K5b", "PA.VI.A.K5c", "PA.I.D.K3c"] } },
    { id: "calc", label: "Time, speed, distance and fuel · PHAK 16 · 14 CFR 91.151", title: "Time, speed, distance and fuel",
      first: { more: "Fuel requirements, reserves and unit conversions", text: `Think in nautical miles per minute. You planned to fly 24 NM in 12 minutes. That’s 2 NM a minute, or 120 knots. Taking 16 minutes means you’re covering only 1½ NM a minute. That’s 90 knots. What happened to your fuel margin?` },
      body: `<p><strong>Use groundspeed</strong> because the checkpoints stay fixed to the ground. A stronger headwind can slow you down over the ground while your airspeed and hourly fuel flow stay the same. <span class="src">PHAK 16</span></p>
<ol>
<li><strong>Check the speed.</strong> Cover 24 NM in 16 minutes and you have 24 × 60 ÷ 16 = 90 knots. Use that for the next leg if course, wind and airspeed stay the same.</li>
<li><strong>Estimated time en route (ETE).</strong> Divide the distance left by your groundspeed. You planned on 90 ÷ 120 = 0.75 hour, or 45 minutes. At 90 knots the same 90 NM takes a full hour.</li>
<li><strong>Fuel for the leg.</strong> Multiply hours by the hourly fuel flow. The original plan used 0.75 × 8 = 6 gallons. One hour uses 8 gallons. You can check that in your head. Fifteen extra minutes is a quarter of an hour. A quarter of 8 gallons is 2 gallons.</li></ol>`,
      viz: { type: "e6b" },
      body2: `<h3>Read the flight computer</h3>
<p>The [[E6B]] has a circular slide rule on one side and a wind calculator on the other. Find the 60 arrow on the rotating disk. That’s your minutes scale, even on a model with a separate ring for hours. Set 60 under your hourly rate on the outer scale. Each distance or fuel quantity on the outside now lines up with a time in minutes. To find an unknown speed, match distance with elapsed minutes and look above 60.</p>
<p><strong>Place the decimal.</strong> The 12 on the dial could mean 12 or 120. Estimate first. Try a new leg. At 100 kt, 120 NM should take just over an hour. The exact time is 1.2 hours. Convert the decimal part to minutes. 0.2 × 60 gives 12 minutes, so you’ll need 72 minutes in all. Eighteen minutes is 18 ÷ 60 = 0.30 hours. Typing 0.18 at 8 gal/h would hide almost a gallon. Match units, too. Multiply knots by about 1.151 for statute miles per hour. <span class="src">PHAK 16</span></p>
<h3>How far out should you start down?</h3>
<p>You want to lose 2,000 ft in five minutes. That takes an average descent of <strong>2,000 ÷ 5 = 400 ft/min</strong>. At 90 knots groundspeed, you travel 1½ NM each minute. Five minutes uses 7½ NM.</p>
<p>Now the groundspeed climbs to 120 knots. You need 10 NM for that same descent. Start with a safe level-off point and work back from it. Check terrain and airspace along the way and leave room to level off and get settled. <span class="src">PHAK 16 · ACS PA.I.D.K3a</span></p>
<h3>Plan beyond the destination</h3>
<p>Before a VFR airplane flight, consider wind and forecast weather. Plan to reach the first intended landing point and then fly at normal cruise for at least <strong>30 minutes by day, 45 at night</strong>. For that 72-minute example, set Fuel needed to 120 NM, 100 kt and 8.5 gal/h. The leg uses 1.2 × 8.5 = 10.2 gallons. At that same rate, add 4.25 gallons by day or 6.375 at night. The leg plus the day reserve comes to 14.45 usable gallons. Budget separately for start, taxi, climb, deviations and delays. Use the actual airplane’s performance and leave a cushion. <span class="src">14 CFR 91.151 · PHAK 16</span></p>
<p class="note">For the FAA knowledge test, practice with a mechanical flight computer or an accepted aviation calculator. Clear stored data in the test administrator’s presence before and after the test. Leave your phone, tablet and personal notes outside. Check the testing center’s instructions. <span class="src">FAA Order 8080.6H</span></p>`,
      kdr: { k: "Divide nautical miles by groundspeed in knots to get hours. Multiply those hours by gallons per hour for fuel.", d: "Estimate cruise fuel for 50 NM at 100 kt groundspeed and 9 gal/h. Check with the E6B.", r: "That half hour uses 4.5 gallons. Budget separately for start, taxi, climb, delays and the required reserve.", codes: ["PA.I.D.K3c", "PA.VI.A.K5b", "PA.VI.A.K5c", "PA.I.D.K3a"] } },
    { id: "plan", label: "Pilotage, dead reckoning, planning · PHAK 16", title: "Pilotage and dead reckoning",
      first: { more: "Checkpoints, flight planning and the navigation log", text: `When will the road cross the river under your wing? <strong>Dead reckoning</strong> uses your heading, airspeed and wind to estimate your track and groundspeed. Combine those with the time since your last fix to predict your position. <strong>Pilotage</strong> checks it against visible landmarks. If one small checkpoint is hard to see and your last fix is reliable, maintain the planned heading and check the next landmark while it’s safe. If the picture stops making sense, protect terrain and airspace margins and ask for help early.` },
      body: `<p><strong>Plan the next sighting.</strong> Starting from a known fix, [[dead reckoning|Dead reckoning]] uses heading, speed, wind and elapsed time to predict your next position. [[Pilotage]] checks the prediction against what you can see. <span class="src">PHAK 16</span></p>
<p>Try the log from Riverton to Cedar Flat. Look for the lake’s distinctive outline, then the crossing of the highway and river. Use features on either side as <strong>brackets</strong>. If you see one directly below, check whether you have drifted off course.</p>
<p><strong>How far apart?</strong> Think in minutes. At 90 kt groundspeed, two checkpoints 15 NM apart give you a position check every 10 minutes. A five-minute stretch to an airspace boundary needs an earlier check. Pick an unmistakable landmark before the boundary with time to change course. <span class="src">PHAK 16</span></p>
<p><strong>Missing a checkpoint?</strong> Verify the time, heading and last solid fix. If the route is clear and your other clues still agree, check the next landmark. If the picture stops making sense, protect terrain and airspace margins and seek help early.</p>
<p><strong>Before you fly,</strong> check weather, fuel, alternatives, known traffic delays, airport and runway information, and takeoff and landing performance for the conditions. Review NOTAMs and the Chart Supplement. Check terrain, obstacles and airspace along the route. Choose an appropriate cruising altitude and power setting using the aircraft data. <span class="src">PHAK 11, 16 · 14 CFR 91.103, 91.159</span></p>`,
      viz: [{ type: "navlog" }, { type: "experiment", opts: { id: "fuel" } }, { type: "leg-wind" }],
      body2: `<h3>Update the estimate at each checkpoint</h3>
<p><strong>Read across the log.</strong> For each leg, correct true course (TC) for wind to get true heading (TH). Apply variation for magnetic heading (MH) and the airplane’s compass card for compass heading (CH). Divide distance by groundspeed to find time. Use the planned fuel flow for that leg. <span class="src">PHAK 16</span></p>
<p><strong>Recheck the fuel.</strong> Write down the actual crossing time. Say the last 30 NM took 20 minutes. That’s 90 kt. With 90 NM still ahead at that speed and a fuel flow of 10 gal/h, the next hour uses 10 gallons. If you have 17 usable gallons now, you’ll arrive with 7 gallons, or 42 minutes at that flow. Check the next leg’s wind and heading before using that speed again.</p>
<p><strong>What if you turn?</strong> On a northbound leg, a wind from the north slows you down. Turn east and that wind now blows across your course from the left. You’ll need to point slightly into it to stay on track. Recalculate the groundspeed for this leg before you update the arrival time and fuel estimate.</p>
<p>Compare the fuel you expect on arrival with your planned margin. The fuel exercise sets a personal target of one hour on arrival. Arriving with 7 gallons at 10 gal/h would give you 42 minutes, 18 short of that target. If the estimate is shrinking, consider a closer fuel stop while you still have choices. <span class="src">PHAK 11, 16 · 14 CFR 91.151</span></p>`,
      kdr: { k: "Dead reckoning predicts where you should be and when. Pilotage checks that prediction against visible landmarks.", d: "From the lake you expect a highway bridge over a river in ten minutes. At the expected time you see three roads. How will you confirm the right one?", r: "A highway alone can look right for miles. Check the river crossing against the time you expected it.", codes: ["PA.VI.A.K1", "PA.VI.A.K4a", "PA.VI.A.K4c", "PA.VI.A.S1", "PA.I.D.R2", "PA.VI.A.K6", "PA.VI.A.K7", "PA.VI.D.R3", "PA.I.D.R6", "PA.VI.A.R3"] } },
    { id: "fp", label: "VFR flight plan · AIM 5-1-5, 6-2-6 · 14 CFR 91.153", title: "VFR flight plans",
      body: `<p>You can be <strong>on radar with no active flight plan</strong>, or parked with one still open. Flight following helps ATC give traffic advisories. An active [[VFR]] flight plan tells searchers where and when to look if you disappear.</p>
<ol><li><p><strong>File.</strong> On an ordinary domestic trip, use the ICAO format (FAA Form 7233-4) with Flight Service or a filing app. Include the aircraft ID, call sign if needed, type and equipment, pilot’s name and address, departure place and time, route, cruise altitude and true airspeed, first intended landing point and estimated time en route. File a separate plan for each landing so a later stop doesn’t delay a search.</p><p><strong>How long could you stay airborne?</strong> If you plan to land after 1 hour 20 minutes but have fuel for 3 hours 10 minutes, enter <strong>0120</strong> for total time en route in Item 16 and <strong>E/0310</strong> for endurance in Item 19. Include the people aboard, pilot’s name and contact information and aircraft color in Item 19. <span class="src">AIM Appendix 4</span></p></li>
<li><strong>Activate.</strong> When safely away, open it through Flight Service by radio or electronically and verify the status. If you arranged activation at an assumed departure time, keep that time current.</li>
<li><strong>Update.</strong> Advise Flight Service of route changes or delays. If time en route changes by 30 minutes or more, report your new ETA and original destination.</li>
<li><strong>Close.</strong> Notify Flight Service immediately on arrival, even at a towered field. If you divert, give your original destination and where you landed. If you can’t reach Flight Service, ask ATC to relay the cancellation. Without word from you, search procedures normally start 30 minutes after the ETA on file. <span class="src">14 CFR 91.153 · AIM 5-1-5, 5-1-14, 6-2-6</span></li></ol><p>Filing is recommended for ordinary domestic VFR. Check special airspace, air defense identification zone and border requirements separately.</p>`,
      viz: { type: "worked", opts: { example: "gl14/fp" } },
      kdr: { k: "Flight following won’t open your VFR flight plan. Check with Flight Service that the plan is active.", d: "You’re still bound for Cedar Flat, now via Long Lake to avoid rain. Your ETA slips from 1610Z to 1645Z. Rehearse an update to Flight Service.", r: "The tower can watch you land while your plan stays open. Close it immediately on arrival to prevent a search.", codes: ["PA.I.D.K4", "PA.I.D.K5"] } },
    { id: "vor", label: "VOR · PHAK 16 · AIM 1-1-3, 1-1-4", title: "VOR navigation and radials",
      body: `<p><strong>Where are you?</strong> Picture a wheel with a [[VOR]] at its hub. Each spoke is a [[radial]] named for its magnetic direction <em>from</em> the station. Fly south toward the hub from due north and you’re still on the 360° radial.</p>
<p><strong>Identify the signal.</strong> Check availability, tune the charted frequency (108.00–117.95 MHz) and verify the transmitted Morse identifier, recorded VOR voice ID or a positive receiver decode of the transmitted ID. A database can show the expected name with no usable signal. Reject an unidentified or testing facility. The signal travels line of sight, so terrain can block it. <span class="src">AIM 1-1-3</span></p>
<p><strong>Read the course.</strong> Turn the course selector ([[OBS]]) until the course deviation needle ([[CDI]]) centers with FROM to read your radial. To track back on the same line, select the reciprocal (180° in this case) and look for a centered TO. At a fixed position, turning the nose alone changes neither indication. TO and FROM refer to the selected course, even if you’re flying the opposite way.</p>`,
      viz: [{ type: "vor" }, { type: "experiment", opts: { id: "radial" } }, { type: "bearing-card" }],
      body2: `<p><strong>Intercept the line.</strong> On the 004° radial with 360° selected, you’re 4° east of course. Facing north, the needle is two dots left. With your heading close to the selected course, turn toward the needle to converge, turn onto course as it centers and correct for wind. <strong>Now turn the selector 180° without moving the airplane.</strong> Look at the needle and the TO/FROM flag. With the opposite course selected, the needle switches sides. If you’re still flying the original course, steering toward the needle would take you farther away. That’s [[reverse sensing]]. Check the selected course and the flag before correcting.</p>
<p><strong>Read the course arrow.</strong> A [[horizontal situation indicator|Horizontal situation indicator]] (HSI) puts your heading at the top of a rotating card. If you’re heading 060° and select 090°, the course arrow points 30° right of the nose. The gap between the arrow and its movable center bar shows how far off course you are.</p>
<p><strong>Why did the needle race across?</strong> Picture the spokes getting closer together near the station. Each dot represents 2° on this indicator. The two dots in our example put you about 2.1 NM off course at 30 NM from the station, but only 0.35 NM off at 5 NM. Close to passage, hold your heading through the brief swings in the [[cone of confusion]]. Confirm a steady FROM and check the outbound course. <span class="src">PHAK 16 · IFH 9</span></p>
<p><strong>Reading a [[bearing pointer]].</strong> On a fixed-card [[ADF]], the pointer shows the direction of the identified [[NDB]] relative to the nose. With a 070° magnetic heading and 030° on the pointer, the bearing to the beacon is 100° magnetic. An [[RMI]] with a synchronized heading card shows 100° directly. Keeping the needle on the nose is [[homing]]. In a crosswind, that can bend your ground track. Hold a wind correction to track straight.</p>
<p><strong>Where does the distance come from?</strong> A [[VORTAC]] pairs a VOR with a military TACAN station. A VOR receiver gives you the radial. If you also have [[DME]], the TACAN supplies the distance signal. <a href="/lesson/gl14/gps/view/3">Try flying directly over the station</a> and predict the distance reading. <span class="src">AIM 1-1-6, 1-1-7</span></p>
<details class="worked"><summary>How do you check a VOR receiver for IFR use?</summary><p>To use VOR navigation under IFR, the equipment needs a satisfactory operational check within the preceding 30 days unless it’s maintained, checked and inspected under an approved procedure. With a centered [[VOT]] signal, expect 360° FROM or 180° TO within 4°. Published checkpoints allow ±4° on the ground or ±6° airborne. Two qualifying independent receivers may differ by up to 4° when checking the same station. Record date, place, bearing error and signature. See the rule for methods and additional requirements. <span class="src">14 CFR 91.171 · AIM 1-1-4</span></p></details><details class="worked"><summary>Can you estimate distance without a distance display?</summary><p>In a still-air exercise, with the identified station initially off the wing, a 10° bearing change takes 60 seconds at a constant heading. Read the change on a radio magnetic indicator or time successive centered bearings with a course deviation indicator. For a rough estimate of time to the station, divide the seconds flown by the change in bearing in degrees. The result is in minutes. Here 60 ÷ 10 gives 6 minutes. At 100 knots that’s about 10 NM. Wind and geometry affect the result. Treat it as a rough cross-check. <span class="src">PHAK 16 · AIM 1-1</span></p></details>`,
      kdr: { k: "A VOR radial runs outward from the station. With a centered needle, the FROM course names your radial.", d: "You’ve identified the VOR. The needle is centered with 330° selected and TO showing. Which radial are you on? Reverse the course to check.", r: "You’re on the 150° radial. The TO flag can still show with the nose pointed away.", codes: ["PA.VI.B.K1", "PA.VI.B.S2", "PA.VI.B.S3", "PA.VI.B.S4", "PA.VIII.F.K2"] } },
    { id: "gps", label: "DME, RNAV, GPS · PHAK 16 · AIM 1-1-7, 1-1-17", title: "DME, RNAV and GPS",
      body: `<p><strong>A perfect signal to the wrong place.</strong> You’re crossing a bridge. Old Mill should be 15 NM east. Your [[GPS]] puts the mill on a bearing of 271°. Keep flying a safe path while you check your location, the waypoint identifier, the active leg, the bearing and the distance. A receiver can pass its checks and still be guiding you to the wrong place.</p>
<p><strong>Two screens agree. The river is on the wrong side.</strong> A panel and tablet can share one position source. [[GPS jamming]] can block signals. [[GPS spoofing]] can produce a convincing false position. Fly the airplane, keep clear of terrain and stay in [[visual meteorological conditions|VMC (weather)]] (VMC). Check your position with independent evidence such as landmarks, heading, time or an identified VOR. Advise ATC promptly of unexpected anomalies and ask for assistance early. In a known GPS testing area covered by a NOTAM, report interference to ATC only if you need assistance. <span class="src">AIM 1-1-13, 1-2-4</span></p>
<p><strong>What do you say on the radio?</strong> A VFR waypoint has a five-letter identifier starting with VP. A four-point star marks a stand-alone one. A flag marks a visual checkpoint. Where they coincide, enter the code in the receiver but say the geographic name, such as “Old Mill.” A stand-alone code has no spoken ATC name. Watch for converging traffic. At a mountain pass, a waypoint can mark an entry. Connecting two of those points with a straight line can take you into terrain. <span class="src">AIM 1-1-17</span></p>`,
      body2: `<p><strong>DME measures</strong> [[slant range]] to a ground antenna. At 6,076 ft above it, directly overhead, the receiver shows about 1 NM. Move 1 NM horizontally at that height. The range is now the diagonal of a right triangle with two 1 NM sides, or √(1² + 1²) ≈ 1.4 NM.</p>
<p>Fly a level circle centered on the antenna and your range stays constant. DME estimates speed from the change in range, so it can show zero even at 100 kt over the ground. Use the speed or time estimate when flying directly toward or away from the station, well clear of overhead. <span class="src">PHAK 16 · AIM 1-1-7</span></p>
<p><strong>What defines the route?</strong> [[RNAV]] allows a leg between waypoints away from ground stations. Older VOR/DME RNAV creates a waypoint from a station radial and range. GPS uses satellite signals to locate the airplane. Check the source and lateral scale. The same needle movement can mean less distance near the airport.</p>
<p>One way a GPS receiver checks its own position is <strong>receiver autonomous integrity monitoring</strong> ([[RAIM]]). It compares satellite measurements to see whether they agree. It can’t tell you whether you picked the right airport.</p>
<details class="worked"><summary>What does a GPS integrity check cover?</summary><p>Fault detection normally needs at least five satellites, or four with barometric aiding, and suitable geometry. An unavailable check leaves you without that assurance. [[WAAS]] supplies corrections and integrity information. Neither can verify the route you meant to load. Use the properly set aircraft altimeter for altitude. <span class="src">AIM 1-1-17, 1-1-18</span></p></details>
<p><strong>Try a screen failure on the ground.</strong> Check navigation notices. Load the route on a tablet, then put it away. Find your next fix and frequency using an independent backup. Verify your electronic flight bag (EFB) has current, appropriate data offline. Plan for heat and power loss. Avoid heads-down programming in traffic. <span class="src">AC 91-78A · AIM 1-1-17</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl14/gps" } }, { type: "experiment", opts: { id: "fix" } }, { type: "dme" }],
      kdr: { k: "Check the active GPS leg against your chart. Two nearby waypoints can have almost identical bearings and distances.", d: "The chart puts Old Mill 15 NM away. Your GPS shows 1.5 NM. Compare travel times at 90 kt groundspeed.", r: "One minute instead of ten calls for a waypoint check. Two screens sharing a receiver can repeat the same error.", codes: ["PA.VI.B.K2", "PA.VI.B.R1", "PA.VI.B.R3", "PA.VI.B.R4", "PA.VIII.F.K2", "PA.I.D.R7", "PA.II.B.K3", "PA.VI.B.R2", "PA.VI.B.R5", "PA.I.D.K1a"] } },
    { id: "lost", label: "Lost, intercepts and diversion · PHAK 16 · AIM 5-6-13", title: "Lost procedures, intercepts and diversions",
      first: { more: "Diversions, the five Cs and interception signals", text: `<strong>Lost?</strong> Keep control. Protect terrain clearance, airspace, weather margins and fuel. Give ATC your situation, altitude and last known position promptly. Use your current frequency if in contact or 121.5 MHz for emergency assistance if needed. A climb can improve the view and radio range. First check weather, terrain, traffic and airspace.</p><p>Try <strong>Lost</strong> on the practice chart. Match two landmarks, then cross-check your position with a VOR radial. In <strong>Divert</strong>, compare terrain, weather, fuel and airspace before choosing a route.` },
      body: `<p><strong>Lost?</strong> Stabilize the airplane first. Protect terrain clearance, weather margins, airspace boundaries and fuel. Ask ATC for help promptly, using the current frequency if in contact. Tell them your identification, situation, altitude, last known position and any limitations. Use 121.5 for emergency assistance if necessary. <span class="src">AIM 6-2, 6-3 · PHAK 16</span></p>
<p>Climbing can extend line-of-sight coverage and improve your view <em>if safe and legal</em>. Compare independent clues such as a charted town and a VOR radial or GPS position. Don’t let the search distract you from flying.</p>
<p><strong>What would you say?</strong> “Center, Skyhawk Three One Six Mike Foxtrot, unsure of position, last over Pine Bluff ten minutes ago. Heading zero niner zero since then, four thousand five hundred, VFR, sixty minutes of fuel. Request position assistance.” Tell the controller if weather, terrain, fuel or your qualifications limit what you can do. Declare an emergency if needed. <span class="src">AIM 6-3-2</span></p>
<h3>Choosing a diversion</h3>
<p>A field behind a wall of cloud is a poor option even if it’s closest. Check the route, traffic, runway suitability, airspace, fuel and weather. Pick a safe course, note where and when you turn, then refine the heading, groundspeed, ETA and fuel as workload permits. A line parallel to your route through a nearby VOR rose gives an approximate magnetic course. Starting with a true course instead? Subtract east variation or add west to get magnetic.</p>
<p><strong>Check the time and fuel.</strong> At 120 kt groundspeed you cover 2 NM a minute. A 30 NM diversion takes 15 minutes. That’s a quarter of an hour, so budget a quarter of your hourly burn for the leg. <span class="src">PHAK 16</span></p>`,
      viz: [{ type: "chartread" }, { type: "mnemo", opts: { set: "fivec" } }, { type: "worked", opts: { example:"gl14/lost" } }],
      body2: `<p>Use the [[5 Cs|Five Cs]] as reminders. Climb only if safe, communicate promptly, confess uncertainty, comply with instructions you can safely follow, and conserve fuel. If you cannot comply, say so. Use the POH endurance guidance as conditions allow. <span class="src">PHAK 16 · AIM 6-2-1</span></p>
<h3>Revising the route in flight</h3>
<p>Use <strong>Find it</strong> for symbols, <strong>Divert</strong> for a change of plan and <strong>Lost</strong> to match two landmarks to a VORTAC radial. On a real flight, check a current chart and your aircraft’s POH.</p>
<p><strong>What if your assigned heading leads into cloud?</strong> Tell ATC early that you’re unable and request a change. Get an amended clearance when required unless an emergency or a qualifying collision avoidance resolution advisory allows a deviation. Advise ATC as soon as possible after such a deviation. <span class="src">14 CFR 91.3, 91.123</span></p>
<h3>Intercepted by military aircraft</h3>
<p>Comply with the interceptor’s signals and instructions until positively released. Try to contact the interceptor or appropriate ATC facility on guard (121.5 MHz, or 243.0 if equipped). Give your identity, position and nature of flight. If transponder equipped, squawk 7700 unless ATC directs otherwise. Seek immediate clarification of conflicting instructions.</p>
<p>For a daytime airplane intercept, expect wing rocking from slightly above, ahead and usually to the left. Rock your wings to acknowledge, then follow the slow level turn. An abrupt climbing turn of at least 90° away from you, without crossing your flight path, releases you to proceed. Rock your wings to acknowledge. Review the full AIM signal tables for landing signals, inability to comply, helicopter intercepts and night differences. <span class="src">AIM 5-6-13, 5-6-14</span></p>`,
      kdr: { k: "When you’re unsure of your position, keep control, protect terrain clearance and ask ATC for help early.", d: "You’re Skyhawk 316MF at 4,500 ft with 60 minutes of fuel. You’ve flown 090° for ten minutes since Pine Bluff. Call Center for help finding your position.", r: "A climb might improve reception or put you in cloud. You can call for help without climbing first.", codes: ["PA.VI.D.K1", "PA.VI.D.K2", "PA.I.D.K6", "PA.VI.C.K1", "PA.VI.C.K2", "PA.VI.C.R1", "PA.VI.C.R2", "PA.VI.C.R4", "PA.VI.D.R1", "PA.VI.D.R4"] } },
    { id: "xc", label: "Capstone: plan a cross-country · PHAK 16 · 14 CFR 91.103", title: "Planning a cross-country flight",
      first: { more: "Preflight responsibilities and planning a diversion", text: `You want to fly west of south on a magnetic course of 182°. The crosswind makes you point the nose east of south at 174°. Which number sets your cruising altitude? In straight, level VFR cruise more than 3,000 ft above the surface and below 18,000 ft MSL, use <strong>magnetic course</strong> unless ATC authorizes otherwise. Courses 000°–179° take odd thousands plus 500 ft. Courses 180°–359° take even thousands plus 500 ft.</p><p>Now plan a different flight, 86 NM from Ashford to Bramble Valley. Try two endings. After a delay you’d reach the Bramble Valley fix over the airport at 2053Z, with the descent and landing still ahead and thunderstorms forecast from 2100Z. On the on-time departure you cover the first 18 NM in ten minutes instead of the planned nine. Decide what changes in each case.` },
      body: `<p>A crosswind can point your nose east of south while your track stays west of south. For level VFR cruise more than 3,000 ft above the surface, use <strong>magnetic course</strong> to choose your altitude. Below 18,000 ft MSL, a 182° course calls for even thousands plus 500 ft even if the heading is 174°. Check terrain, airspace, weather and any ATC authorization. <span class="src">14 CFR 91.159</span></p>
<p>The pilot in command must become familiar with all available information about the flight. For this cross-country that includes <strong>weather reports and forecasts, fuel requirements, alternatives if the trip can’t go as planned, known ATC delays, runway lengths, and takeoff and landing distances</strong> under the expected conditions. <span class="src">14 CFR 91.103</span></p>
<p>A neat nav log helps only if you check it in flight. Note your time over two known points. Calculate groundspeed on your E6B or divide the distance in miles by the time in hours. Use nautical miles for knots. If your next leg turns east, a headwind on the northbound leg may become a crosswind. Recalculate groundspeed for each leg using its course, airspeed and expected wind. Recheck fuel, weather and diversion options before the next decision point. <span class="src">PHAK 16</span></p>`,
      viz: { type: "xcplan" },
      body2: `<h3>Checking the plan against current conditions</h3><p>On a real trip, do the same steps with current charts, an official weather briefing, NOTAMs and your airplane's POH, then review the plan with your CFI. Set your <strong>personal minimums</strong> before you look at the forecast. That makes it easier to recognize a reason to wait. <span class="src">PHAK 2 · FAA-S-ACS-6C PA.I.D</span></p>
<p><strong>Could you beat the storm?</strong> After a delay, compare your new arrival time with the forecast. Leave room to land or divert. A [[gust front]] can arrive ahead of the rain. Radar images over a data link show the past. Use them to plan a wide detour. A gap on the screen could already be closed. <span class="src">AIM 7-1 · AWH 22</span></p>
<p>Select a <strong>backup airport</strong> and calculate the fuel to reach it. Practice on the <a href="/lesson/gl14/lost">diversion chart</a>. For search and rescue protection, file a VFR flight plan, activate it and close it promptly after arrival. Request flight following separately. <span class="src">AIM 5-1-5 · PHAK 16</span></p>
<p><strong>Which altitude goes into the takeoff table?</strong> Use pressure altitude. For a quick estimate, start with field elevation. For each 0.10 inHg the local setting is below 29.92, add about 100 ft. Above 29.92, subtract instead. At a 1,800 ft field with 29.72, start your estimate near 2,000 ft. Check the pressure altitude and use the airplane’s chart with the actual temperature. <span class="src">PHAK 11</span></p>
<p><strong>Test your route backward.</strong> At arrival, what runway, exit and backup will you need? Find them in the current Chart Supplement, airport diagram and notices. Trace back through each checkpoint and altitude on the chart, checking terrain, airspace, weather, daylight and fuel. At departure, match weights, performance and equipment to this airplane. Put the first frequencies and a way to navigate after a screen failure within reach. <span class="src">PHAK 16 · 14 CFR 91.103</span></p>`,
      kdr: { k: "After a delay, recheck the forecast for your revised arrival and the fuel to reach your backup airport.", d: "You expect to reach the Bramble Valley fix at 2053Z, with landing still ahead. Thunderstorms are forecast from 2100Z. How much time does that leave?", r: "Seven minutes leaves little time to land. A gust front can reach the runway ahead of the rain.", codes: ["PA.I.D.K1", "PA.I.D.S1", "PA.I.D.R1", "PA.I.C.R1", "PA.I.D.K2", "PA.VI.A.K4b"] } },
    { id: "scn", label: "Flight decisions", title: "Can you still get there?",
      body: `<p>A late checkpoint or a failed screen can change your plan. Decide what information you trust.</p>`,
      viz: { type: "scenario", opts: { set: "gl14" } },
      kdr: { k: "For six minutes at steady speed, divide groundspeed in knots by ten to estimate nautical miles traveled.", d: "The tablet fails six minutes after a fix at 100 kt groundspeed. Where along the course should you look?", r: "That 10 NM estimate depends on holding track and speed. Confirm it with landmarks and seek help early if unsure.", codes: ["PA.VI.C.R3", "PA.I.D.R6", "PA.VI.C.R5", "PA.VI.D.R2", "PA.VI.B.R4", "PA.VI.B.R3"] } },
  ],
};

export const reasoning = {
  "xc": {
    question: "Why can reaching a checkpoint just a few minutes late change a decision miles ahead?",
    why: "A late checkpoint is evidence that something in your plan may be off. Confirm the fix and the time. A steady groundspeed shortfall costs minutes and fuel on every remaining leg. It can put you near the field as a runway closes or weather moves in.",
    change: "You find out you started the timer two minutes early. Does that prove you have a headwind?",
    answer: "No. Correct the start time and recalculate the speed. Check the next fix and fuel remaining before assuming the wind changed. Keep the weather and diversion limits you set before departure.",
    find: "cross country planning,checkpoint time,nav log error,revise eta,go no go,diversion margin",
    source: "PHAK 16 · 14 CFR 91.103, 91.151",
  },
  "lost": {
    initial: {mode:"lost"},
    question: "Why compare two landmarks before committing to a turn?",
    why: "One stretch of road resembles another. A railroad crossing the road and a towered airport in the expected direction narrow the possibilities.",
    change: "A road and rail crossing matches the chart, but your centered VOR course with FROM shows a different radial than the chart predicts. Is the crossing a reliable fix?",
    answer: "Hold off on the assumption. Protect clearance, verify the station ID and radial and ask ATC for assistance early. Use another independent feature.",
    find: "lost procedures,lost,get lost,unsure of position,pilotage,divert in flight,choose a diversion airport,position fix,request vectors",
    source: "PHAK 16 · AIM 6-2-1",
  },
  "lost/2": {
    question: "Do you need to climb before asking for help?",
    why: "You can communicate right away. A climb may help reception but could also put you in cloud or restricted airspace.",
    change: "There’s no room to climb while staying in VMC. Approach is already talking to you. What next?",
    answer: "Keep control, say you’re unsure of position and request help now. Describe your conditions, last known position, altitude and fuel.",
    find: "five Cs,5 Cs,confess,conserve,guard frequency,121.5,unsure of position",
    source: "PHAK 16 · AIM 6-2-1, 6-3",
  },
  "lost/3": {
    question: "Does every turn by an interceptor mean follow?",
    why: "A slow level turn after wing rocking leads you onto the requested heading. An abrupt climbing break away from your flight path can release you.",
    change: "ATC gives you a heading that conflicts with the interceptor’s signal. What do you do while you clarify the instruction?",
    answer: "Seek immediate clarification and comply with the interceptor until positively released. Don’t guess at a conflict.",
    find: "interception signals,intercepted by military aircraft,rock wings,breakaway,7700,guard frequency",
    source: "AIM 5-6-13, 5-6-14",
  },
  "gps": {
    question: "Your chart puts Old Mill 15 NM east of the bridge. Your GPS also points east. Why check the time to the waypoint as well?",
    why: "A distant fix on the same bearing can look right on a small screen. Comparing time and distance can expose the wrong selection before you fly past your checkpoint.",
    change: "You expect 15 NM at 90 kt. The display says one minute. Does that fit?",
    answer: "At 1.5 NM each minute, the trip should take ten minutes. Confirm the waypoint and your position before following the leg.",
    find: "VFR waypoint identifiers,VP code,GPS direct to,flight plan waypoint,receiver autonomous integrity monitoring,RAIM",
    source: "PHAK 16 · AIM 1-1-17",
  },
  "gps/2": {
    question: "You’re over a bridge, but both the tablet and panel map show you 3 NM east of it. How could the two screens agree and both be wrong?",
    why: "Two displays can draw the same position from a single faulty source. Trace where each device gets its coordinates.",
    change: "Your tablet uses its own GPS. What can still undermine the agreement?",
    answer: "Both receivers can be exposed to the same interference. Compare the view, elapsed time and an independent means of navigation. Get help early.",
    find: "GPS outage,jamming,spoofing,lost GPS,tablet failure,EFB backup,WAAS",
    source: "AIM 1-2-4, 1-1-13",
  },
  "gps/3": {
    initial: {leg:"arc"},
    question: "Distance measuring equipment (DME) shows how far you are from a ground antenna. How could its speed readout show zero while you’re flying at 100 kt over the ground?",
    why: "The speed readout uses the change in your distance from the antenna. Fly a level circle centered on the antenna and that distance stays constant. You’re moving across the ground, but you’re getting no closer.",
    change: "You fly directly over a DME antenna, 3,038 ft above it. With about 6,076 ft in a nautical mile, what distance should you expect?",
    answer: "About 0.5 NM. The horizontal component has gone to zero. The vertical one remains.",
    find: "DME groundspeed,slant range,DME arc,time to station,distance measuring equipment",
    source: "PHAK 16 · AIM 1-1-7",
  },
  "vor": {
    question: "Picture a radio station at the center of a wheel. Each spoke is a direction from the station, called a radial. Can turning the airplane’s nose alone put it on a different spoke?",
    why: "A VOR tells you which direction you are from the station. Turn the nose in place and your radial stays the same. Reverse the selected course instead and the same offset shows on the opposite side of this CDI. The TO/FROM flag reverses too.",
    change: "You intercept a VOR course at the same angle and groundspeed on two flights. On which flight will the needle move faster, 5 NM from the station or 30 NM away?",
    answer: "At 5 NM. Each dot covers the same angle, but the spokes are closer together near the station. You cross the gap between them in less time.",
    find: "CDI sensitivity,reverse sensing,intercept a radial,VOR receiver check,TO FROM flag,course deviation indicator,omni bearing selector",
    source: "PHAK 16 · IFH 9 · AIM 1-1-3",
  },
  "vor/2": {
    initial: {to:1},
    question: "The VOR course selector (OBS) is set to 240°. The needle is centered and TO is showing. Which radial are you on?",
    why: "You’re northeast of the station on the 060° radial. A centered TO indication with 240° selected puts the station southwest of you. The radial points back out from the station, 180° the other way.",
    change: "You’re heading west. The course selector reads 240°, the VOR needle is centered and TO shows. Which radial are you on?",
    answer: "Still 060°. Neither turning the airplane in place nor changing the selected course moves the airplane to a different spoke.",
    find: "find VOR radial,reciprocal,station passage,cone of confusion,radio navigation",
    source: "PHAK 16 · IFH 9",
  },
  "vor/3": {
    question: "A beacon lies 30° to the right of your nose. You’re heading 070° magnetic. Why would one instrument point to 030° and another to 100°?",
    why: "The fixed card on this automatic direction finder (ADF) starts at the nose. The radio magnetic indicator (RMI) uses magnetic north. Add 30° right to your heading of 070° and you get the same beacon at 100° magnetic.",
    change: "Heading 350°, the beacon is 30° to the right. What should the synchronized RMI read?",
    answer: "020° magnetic. Add 30° to 350° and subtract 360° as you pass north. The fixed card still reads 030° relative.",
    find: "relative bearing,magnetic bearing to station,automatic direction finder,NDB homing,radio magnetic indicator",
    source: "PHAK 16 · IFH 9 · AIM 1-1-2",
  },
  "fp": {
    initial: 2,
    question: "You’re talking to ATC after takeoff. Later, the tower sees you land. Does either conversation tell you whether Flight Service opened or closed your VFR flight plan?",
    why: "No. For this domestic VFR flight you filed without automatic activation. Confirm the plan is open with Flight Service, update your ETA and close the plan after landing. Even if Tower saw you land at 16:38Z, leaving it open could start a search 30 minutes after the 16:45Z ETA.",
    change: "You stop at an earlier field for fuel. The flight plan is still open. What should you report?",
    answer: "Tell Flight Service where you actually landed and give the original destination so they can match the plan. Confirm it’s closed and file for the next leg.",
    find: "close a flight plan,activate VFR flight plan,flight following,search and rescue,ICAO 7233-4,amend ETA,assumed departure",
    source: "AIM 5-1-5, 5-1-14 and 6-2-6",
  },
  "plan": {
    initial: {leg:1},
    question: "You expect a bridge ten minutes after the lake. Three roads cross your route. What will you look for before deciding you’ve reached your checkpoint?",
    why: "A bend or crossing confirms the positions of two features together. The road, the river and the expected crossing time give you independent checks that a single stretch of pavement can’t.",
    change: "The lake is hard to pick out and the expected bridge time passes with no crossing. Keep going?",
    answer: "The second missing clue weakens the position estimate. Verify the last fix, heading and time, protect the terrain and airspace margins and ask for help early.",
    find: "pilotage vs dead reckoning,visual checkpoints,bracketing,nav log,course line,route planning",
    source: "PHAK 16",
  },
  "plan/2": {
    initial: {independent:true},
    question: "Why can a late checkpoint change the fuel decision even if the engine sounds normal?",
    why: "The engine can burn the expected gallons per hour while covering fewer miles in that hour. Use the actual time and remaining fuel to update the plan.",
    change: "You held the new groundspeed on one leg. Can you assume it will hold after a 90° course change?",
    answer: "Recompute for the new course. The same wind can be a crosswind on one leg and a headwind on the next. Compare the arrival estimate with your fuel target.",
    find: "ETA revision,actual checkpoint time,groundspeed,fuel burn,fuel stop,remaining fuel,diversion",
    source: "PHAK 16 · 14 CFR 91.151",
  },
  "plan/3": {
    question: "At 110 kt true airspeed in a 20 kt wind from the north, you fly 30 NM north to the lake in 20 minutes. Will the next 30 NM take as long if you turn east?",
    why: "The headwind becomes a crosswind. To hold the eastbound track, the airplane needs a 20 kt component toward the north. The eastward component of your 110 kt airspeed is about 108.2 kt. The leg takes 30 ÷ 108.2 × 60, or about 16.6 minutes.",
    change: "You fly 30 NM north, then 30 NM east at constant true airspeed. With wind from the east throughout, which leg takes longer, and why?",
    answer: "The eastbound leg. The crosswind on your way to the lake becomes a headwind. You’ll spend more time and fuel covering the same distance.",
    find: "groundspeed after turning,wind change at checkpoint,headwind to crosswind,turn east,update arrival time",
    source: "PHAK 16",
  },
  "calc": {
    lessonStart: true,
    initial: {mode:"speed",observed:24,elapsed:16,dist:90,gs:90,gph:8},
    question: "Your 24 NM leg took 16 minutes instead of 12. At 8 gallons per hour, how much extra fuel will the next 90 NM take if this groundspeed holds?",
    why: "You planned on 120 kt but made 90 kt. The next 90 NM will take an hour instead of 45 minutes. That extra quarter hour at 8 gallons per hour costs 2 gallons. Check what you’ll have left at landing while you still have options.",
    change: "On a different flight, you have 60 NM left. How much extra fuel will you need at 90 kt instead of 120 kt if you burn 9 gallons per hour?",
    answer: "At 120 kt it takes 30 minutes. At 90 kt it takes 40. Ten extra minutes is one-sixth of an hour. At 9 gallons per hour that’s 1.5 extra gallons, before reserve.",
    find: "E6B,rate arrow,flight computer,ETE,decimal hours,nautical to statute miles,groundspeed,day night VFR fuel reserves,usable gallons",
    source: "PHAK 16 · 14 CFR 91.151",
  },
  "wind": {
    initial: {crab:false},
    question: "A pilot points due east but the ground track is 107°. How can both be true?",
    why: "The nose shows motion through the air. That air is moving too. Wind from the northeast carries the airplane south of the desired eastbound line and slows its progress east.",
    change: "Keep 120 kt true airspeed and change the wind to a direct crosswind from 360° at 40 kt. Can groundspeed still equal 120 kt while tracking east?",
    answer: "No. Part of the airspeed now cancels the sideways wind. The eastward component is about 113 kt even with no headwind component.",
    find: "wind triangle,course vs heading vs track,drift angle,wind correction angle,WCA,crab,ground speed,groundspeed",
    source: "PHAK 16",
  },
  "wind/3": {
    question: "Imagine a balloon drifting from your starting point E to point W in an hour. Why measure your airplane’s travel through the air from W?",
    why: "Both the airplane and the balloon move with the air. At 120 kt true airspeed you also fly 120 NM through that air in one hour. Measure those miles from W to P, your final position. Measure from E to P for the distance over the ground.",
    change: "At 120 kt true airspeed, a wind from 045° at 40 kt calls for 14° of left correction to track east. If the wind switches to 225° at 40 kt, how does the correction change?",
    answer: "The crosswind has the same strength but pushes the other way. Correct about 14° right instead of left. With a tailwind component, your groundspeed rises from about 88 to 145 knots.",
    find: "draw a wind triangle,wind triangle step by step,wind vector,plot true course,E to W,airspeed line,plotting wind,headwind and tailwind,wind from vs wind to,wind triangle step 1,wind triangle step 2,wind triangle step 3,wind triangle step 4",
    source: "PHAK 16-14–15",
  },
  "wind/2": {
    question: "For a 090° magnetic heading, one airplane’s compass card says steer 087°, the other 094°. Why might the two readings differ?",
    why: "Metal and electrical equipment can deflect each compass differently. To fly 090° magnetic, these cards say to steer 087° on compass A and 094° on compass B. Use the card in the airplane you’re flying.",
    change: "You change airports and the variation goes from 8° west to 8° east. What happens to a heading of 076° true?",
    answer: "084° magnetic becomes 068° magnetic. Now check the airplane’s deviation card for that new heading.",
    find: "TVMDC,true to magnetic,compass correction card,magnetic deviation,isogonic line,agonic line,east is least west is best",
    source: "PHAK 8, 16",
  },
  "latlong": {
    question: "Near 60° north, compare 18 minutes of latitude with 18 minutes of longitude. Would the northbound and eastbound legs cover the same distance?",
    why: "One minute of latitude north or south spans about one nautical mile. The lines of longitude that run from pole to pole get closer together as you move north from the equator. At 60° north, 18′ east covers about 9 NM, half the distance of 18′ north.",
    change: "If you keep the longitude span at 18′ and move the leg to the equator, what happens?",
    answer: "The meridians spread farther apart. At the equator the same east–west span covers about 18 NM.",
    find: "plotter,longitude tick marks,meridian convergence,chart ruler,minute of latitude,nautical mile,parallel,latitude and longitude",
    source: "PHAK 16",
  },
  "latlong/2": {
    question: "Two pilots call the same departure “Friday evening” and “Saturday morning.” How could both be right?",
    why: "The local U.S. clock is several hours behind UTC. A 2130 Friday departure on Eastern daylight time becomes 0130Z Saturday. Check the date as well as the hour on the weather product.",
    change: "Instead, you leave at 2130 Friday on Eastern standard time. What date and time is that in UTC?",
    answer: "Add five hours for EST. The UTC departure moves to 0230Z Saturday. Flying west into another time zone won’t change that UTC departure time.",
    find: "time zones,Zulu conversion,UTC offset,daylight saving,local time,midnight date rollover,EDT EST CDT CST MST MDT PST PDT",
    source: "PHAK 16",
  },
  "charts": {
    initial: {tac:true},
    question: "The same route measures two inches on a sectional and four on a terminal area chart. How can you check the distance on each one?",
    why: "At 1:250,000, the same ground takes twice the paper length as at 1:500,000. Check the route against each scale bar. The airplane covers the same distance.",
    change: "One inch on a printed sectional represents about 6.86 NM. Does that still hold if you zoom in on a screenshot?",
    answer: "Use the scale bar that grew with the chart or minutes of latitude. A ruler alone can’t tell how much the screen image grew.",
    find: "sectional scale,TAC,chart scale bar,terminal area chart,map distance,chart currency",
    source: "PHAK 16 · FAA Chart Users' Guide",
  },
  "charts/2": {
    initial: {feature:"Eastbound · obstacle"},
    question: "A chart labels a tower east of Coeur d’Alene 3888 (216). Why does this 216 ft tower matter on a route at 4,000 ft MSL?",
    why: "The tower east of Coeur d’Alene in the excerpt rises from high ground. Its top is at 3,888 ft MSL. A 4,000 ft flight would pass only 112 ft above it with no allowance for errors, turbulence or nearby terrain.",
    change: "A sectional quadrant shows a large blue 6 with a small 6. Does that make 6,600 ft a safe cruising altitude?",
    answer: "That figure describes the quadrant’s high terrain or obstacles with allowances. Evaluate the entire route, choose your own clearance and check current information before selecting an altitude.",
    find: "read a sectional,MEA vs MEF,maximum elevation figure,airport data block,RP,CTAF,obstacles,antenna,chart legend,airport lighting,ground elevation",
    source: "FAA Chart Users' Guide · PHAK 16",
  },
};
