// GL14 lesson text · Navigation. Sources: PHAK Ch 16; AIM 1-1, 5-1-5, 5-1-14, 5-6-13, 6-2-6; Chart Users' Guide; 14 CFR 91.151, 91.153.
export default {
  sections: [
    { id: "gpsuse", label: "Using GPS · PHAK 16 · AIM 1-1-17", title: "Using GPS in flight",
      body: `<p>A GPS receiver knows where you are and where the next waypoint is. Everything else on the screen comes from comparing those two points over time. Buttons differ between units, so learn yours on the ground. <span class="src">PHAK 16-33 · AIM 1-1-17</span></p>
<h3>Reading the numbers</h3>
<ul><li><strong>Desired track</strong> (<code>DTK</code>) is the direction of the active leg.</li>
<li><strong>Track</strong> (<code>TRK</code>) is the direction you’re actually moving over the ground.</li>
<li><strong>Bearing</strong> (<code>BRG</code>) points from your present position straight to the waypoint.</li>
<li><strong>Cross-track</strong> (<code>XTK</code>) is how many miles you are left or right of the leg. Displays differ. On this page L or R names the side you’re on. Some receivers instead show the direction to fly back, such as <code>FLY L</code>, so check yours.</li></ul>
<p>To hold the leg, fly whatever heading makes track equal desired track. That heading already includes your wind correction. If you’re off the leg, matching desired track only keeps you parallel. Turn past the bearing to rejoin the leg, then roll out as cross-track nears zero. Matching track to bearing takes you to the waypoint along a new line. <span class="src">IFH 9 · FAA-H-8083-6 ch 3</span></p>
<h3>Direct-To</h3>
<ol><li>Press the Direct-To key and enter or highlight the waypoint.</li>
<li>Confirm the identifier and name, then activate.</li>
<li>Compare the new bearing and distance with what you expect.</li>
<li>Trace the new line on the chart for terrain, obstacles, weather and airspace.</li></ol>
<p>Direct-To draws a fresh course from your present position, so cross-track resets to zero. The receiver doesn’t check what lies along that line. <span class="src">IFH 9 · FAA-H-8083-6 ch 3</span></p>
<h3>Nearest</h3>
<p>The Nearest function lists nearby airports in order of distance, usually with bearing, runway length and a frequency. Open an entry for more detail, such as fuel. Then highlight your choice and use Direct-To. The first airport on the list is the closest in a straight line, which may not be the best one for the weather, terrain or runway you need. <span class="src">IFH 11 · ACS PA.VI.C.S1</span></p>
<h3>Know your receiver’s limits</h3>
<p><strong>Database.</strong> Look at its effective dates before flight. A current database is required for IFR but not for VFR. With an expired one, airspace on the moving map may be wrong and waypoints may have moved or been renamed. Update it, or disregard the map for critical decisions and verify each waypoint on a current chart. <span class="src">PHAK 16-32 · AIM 1-1-17</span></p>
<p><strong>No integrity monitoring.</strong> VFR panel receivers and handhelds generally lack [[RAIM]]. They can’t warn you when too few satellites are in view or the position is wrong. An antenna inside the cabin makes signal loss more likely. Cross-check regularly with landmarks, dead reckoning or a VOR, and distrust the GPS when they disagree. <span class="src">PHAK 16-32, 16-33 · AIM 1-1-17</span></p>
<h3>Common mistakes</h3>
<p>A mistyped identifier selects the wrong waypoint, and an unexpected distance or bearing gives it away. On panels shared with a VOR, make sure the needle is driven by GPS. Keep your time looking inside short so you can watch for traffic and terrain. <span class="src">IFH 9 · FAA-H-8083-6 ch 3 · AIM 1-1-17</span></p>`,
      viz: {"type":"skill","opts":{"id":"gps-map"}},
      kdr: {"k":"Match track to desired track to hold a GPS leg. Direct-To starts a new leg from your present position.","d":"Desired track 090°, track 090°, bearing 080°, 2 NM right. Describe how you rejoin the leg.","r":"A VFR receiver without RAIM can show a wrong position with no warning.","codes":["PA.VI.B.K2","PA.VI.B.S1","PA.VI.B.S3","PA.VI.B.R1","PA.VI.B.R2","PA.VI.B.R3","PA.VI.C.R5"]} },

    { id: "fix", label: "VOR fixes and intercepts · PHAK 16 · IFH 9", title: "Finding your position and intercepting a radial",
      body: `<p>One radial tells you only that you’re somewhere on a line. A second radial from another station crosses that line at a single point. That crossing is your [[fix|Fix]]. <span class="src">PHAK 16-34</span></p>
<h3>Taking a cross-fix</h3>
<ol><li>Tune and identify the first VOR. Turn the course selector until the needle centers with FROM showing, and note the radial.</li>
<li>Do the same with a second station. With one receiver, take the second reading promptly, because you keep moving.</li>
<li>On the chart, draw each radial outward from its station through the compass rose. You’re where the lines cross.</li>
<li>Confirm the spot with a landmark or with your time and heading since the last fix.</li></ol>
<p>If the needle centered with TO, add or subtract 180° before plotting. A centered 240° TO is the 060° radial. <span class="src">PHAK 16 · AIM 1-1-3</span></p>
<p><strong>Choose radials that cross near 90°.</strong> Every reading carries a little error, and one degree is about 1 NM wide at 60 NM. When radials cross at a shallow angle, that error stretches the fix along the lines. Nearby stations give a tighter fix than distant ones for the same reason. <span class="src">PHAK 16-27</span></p>
<h3>Intercepting a radial</h3>
<p>The intercept angle is the difference between your heading and the course you want to join. It must be larger than the number of degrees you’re off course and no more than 90°. <span class="src">PHAK 16-27</span></p>
<ol><li><strong>Find where you are.</strong> Center the needle with FROM. Say you’re on the 110° radial and want the 090° radial outbound.</li>
<li><strong>Pick an angle.</strong> The Instrument Flying Handbook doubles the difference, keeping it between 20° and 90°. Here 20° doubled is 40°.</li>
<li><strong>Set the course.</strong> Dial 090° for outbound. To fly the same radial inbound, you’d dial 270° and expect TO.</li>
<li><strong>Turn toward the radial.</strong> You’re south of it, so fly 40° left of 090°, a heading of 050°.</li>
<li><strong>Hold that heading</strong> until the needle nears center, then turn onto the course early enough to avoid overshooting.</li>
<li><strong>Track it.</strong> If the needle drifts, turn back toward it and hold a wind correction. Halve the correction if it proves too strong. <span class="src">IFH 9 · PHAK 16</span></li></ol>
<p>To estimate how far you are from the radial, multiply degrees off course by your distance from the station and divide by 60. At 30 NM out and 20° off, that’s 10 NM. Close to the station or at a steep angle the needle moves quickly, so lead the turn sooner. <span class="src">PHAK 16-27</span></p>
<h3>Common mistakes</h3>
<p><strong>Turning the wrong way.</strong> Picture your position on the chart before you turn. The needle shows the correct side only when your heading is near the selected course.</p>
<p><strong>Setting the radial for an inbound leg.</strong> Inbound on the 180° radial means a 360° course with TO. With 180° set, the needle senses backward.</p>
<p><strong>Chasing the needle.</strong> Hold a steady intercept heading and let the needle come to you. <span class="src">IFH 9</span></p>`,
      viz: {"type":"skill","opts":{"id":"vor-fix"}},
      kdr: {"k":"Two crossing radials fix your position. Intercept a course at an angle larger than your offset and no more than 90°.","d":"You’re on the 300° radial and want to fly the 280° radial outbound. Choose a course setting and intercept heading.","r":"Setting the radial number for an inbound leg reverses the needle.","codes":["PA.VI.B.K1","PA.VI.B.S2","PA.VI.B.S3","PA.VI.D.K1","PA.VI.D.S1"]} },

    { id: "e6b", label: "E6B wind side · PHAK 16", title: "Solving wind problems on an E6B",
      body: `<p>The wind side of an [[E6B]] solves the same <a href="/lesson/gl14/wind">wind triangle</a> without drawing it. You need four inputs: true course, true airspeed, and the wind’s direction and speed. Winds aloft forecasts use true north, so keep the course true as well. <span class="src">PHAK 16</span></p>
<p>The clear disk turns under a fixed <strong>true index</strong>. The <strong>grommet</strong> is the pivot at its center. On the sliding grid, curved arcs measure speed and the fanned lines measure degrees left or right of the centerline.</p>
<h3>Step by step</h3>
<p>Take a true course of 090°, true airspeed 110 kt and wind from 140° at 20 kt.</p>
<ol><li><strong>Set the wind direction.</strong> Turn the disk until 140° is under the true index.</li>
<li><strong>Mark the wind dot.</strong> Put the grommet on any convenient arc, such as 100, and pencil a dot 20 kt straight up the centerline, at 120.</li>
<li><strong>Set the course.</strong> Turn the disk until 090° is under the true index. The dot swings with it.</li>
<li><strong>Slide to your airspeed.</strong> Move the grid until the <em>dot</em> rests on the 110 kt arc.</li>
<li><strong>Read both answers.</strong> Groundspeed is under the grommet, about 96 kt. The wind correction angle is the dot’s distance from the centerline, 8° right.</li>
<li><strong>Apply the correction.</strong> Add a right correction or subtract a left one: 090° + 8° = 098° true heading. Then apply variation and deviation.</li></ol>
<p>If the wind holds for the whole trip, keep the same dot and just turn to each new course.</p>
<p class="note">Need true airspeed first? On the slide rule side, set pressure altitude opposite outside air temperature in °C in the airspeed window. Read true airspeed on the outer scale above calibrated airspeed.</p>
<h3>On an electronic calculator</h3>
<p>Open the function that computes heading and groundspeed. Menus vary, and on some models this lives in trip planning while “wind correction” works backward to find the wind. Enter true course, true airspeed, wind direction and wind speed, then read true heading and groundspeed. Confirm that both speeds are in knots and that no value is left over from an earlier leg.</p>
<h3>Sanity-check the result</h3>
<ul><li><strong>Direction:</strong> the heading turns toward the wind. Wind from your right means a heading clockwise of course.</li>
<li><strong>Speed:</strong> wind from ahead gives a groundspeed below true airspeed. Even a direct crosswind costs a little.</li>
<li><strong>Size:</strong> groundspeed can’t differ from true airspeed by more than the wind speed.</li></ul>
<p>The common slips are marking the dot below the grommet, which reverses the wind, and putting the grommet on the airspeed arc. Line spacing also varies between models, so count carefully. <span class="src">PHAK 16</span></p>`,
      viz: {"type":"skill","opts":{"id":"e6b-wind"}},
      kdr: {"k":"Put the wind dot on the true airspeed arc and read groundspeed under the grommet.","d":"Course 270°, wind from 320° at 20 kt, true airspeed 110 kt. Work out the heading and groundspeed.","r":"Marking the wind dot below the grommet reverses both the correction and the groundspeed change.","codes":["PA.I.D.K3a","PA.VI.A.K5a","PA.VI.A.K5b","PA.VI.A.K5d"]} },

    { id: "plotter", label: "Plotter and terrain · PHAK 16", title: "Using a plotter and reading terrain",
      body: `<p>Every heading and fuel figure in your flight log starts with two measurements on the chart: the direction of the course line and its length. A plotter, which combines a protractor and a ruler, gives you both. The same chart also shows the ground you’ll have to clear along the way.</p>
<h3>Measure the true course</h3>
<p>Draw a line from departure to destination and pick a meridian near its midpoint. These steps are for the fixed plotter in the handbook. Follow the directions printed on yours.</p>
<ol><li>Put the hole over the point where your course line crosses the meridian.</li>
<li>Keeping the hole there, turn the plotter until its edge lies along the course line.</li>
<li>Follow the meridian from the hole up to the curved scale whose arrow points in your direction of flight.</li>
<li>Read the degrees where the meridian crosses that scale. The numbers increase counterclockwise.</li></ol>
<p>The usual mistake is reading the wrong scale, which gives a course 180° off. Check the answer against the chart: a line heading southwest must fall between 180° and 270°. Use a meridian for this measurement. The compass rose around a VOR is aligned with magnetic north. <span class="src">PHAK 16</span></p>
<h3>Measure the distance</h3>
<p>Use the side marked for sectionals, 1:500,000. Set zero on your departure point and read the nautical mile scale at the destination, since airspeed and wind are in knots. Reading the statute mile scale by mistake overstates the distance by about 15 percent. <span class="src">PHAK 16</span></p>
<h3>Read a coordinate</h3>
<p>A sectional draws grid lines every 30′. Below 64° N each small tick is 1′, with longer ticks every 5′ and 10′. Farther north in Alaska the small ticks are 5′ apart. In the United States, count north from the line below your point and west from the line to its right.</p>
<ol><li>For latitude, run straight across from the point to a meridian and count the ticks up from the line below.</li>
<li>For longitude, run straight down to a parallel and count the ticks west from the line on the right.</li></ol>
<p>A point 12 ticks north of 46°30′ and 8 ticks west of 101° is at 46°42′ N, 101°08′ W. <span class="src">PHAK 16 · Chart Users’ Guide</span></p>
<h3>Read the terrain</h3>
<ul><li><strong>Contour lines</strong> join points of equal elevation, normally 500 ft apart. Close spacing means a steep slope and wide spacing a gentle one.</li>
<li><strong>Shaded relief</strong> adds shadows as if the light came from the northwest, so ridges and valleys look three-dimensional.</li>
<li><strong>Color tints</strong> show elevation bands, from light green for low ground to dark brown for high ground.</li>
<li><strong>Obstruction symbols</strong> typically mark structures more than 200 ft tall, or more than 299 ft in cities. A taller symbol marks those 1,000 ft or more. Wind turbine lights sit at the hub, sometimes 200 to 300 ft below the blade tips.</li>
<li><strong>Maximum elevation figures</strong> cover each 30′ quadrant. The figure includes allowances, typically 300 ft over natural terrain, and is rounded up to the next 100 ft. It is based on the best available data and isn’t checked by field survey, so add your own margin. <span class="src">Chart Users’ Guide</span></li></ul>
<p class="note">Shorter towers and new construction may be missing from the chart. A mountain pass symbol doesn’t recommend a route, and its elevation isn’t a recommended altitude.</p>`,
      viz: {"type":"skill","opts":{"id":"plotter"}},
      kdr: {"k":"Read true course where the meridian crosses the plotter scale for your direction of flight.","d":"Draw a course line on a sectional, guess its direction, then measure it with a plotter.","r":"Reading the wrong scale turns your course around by 180°.","codes":["PA.VI.A.K5a","PA.VI.A.K5c","PA.VI.A.K3","PA.I.D.K3a"]} },

    { id: "charts", label: "Charts · PHAK 16 · Chart Users' Guide", title: "VFR charts: sectional and terminal area",
      body: `<p><strong>Start with scale.</strong> For the big picture use a <strong>sectional</strong>. On an original 1:500,000 print, one inch covers about 6.86 NM (8 statute miles). A <strong>VFR Terminal Area Chart</strong> (TAC) shows more detail around Class B. At 1:250,000 one inch covers about 3.43 NM. On a resized chart use its scale bar or latitude marks. <span class="src">PHAK 16 · Chart Users' Guide</span></p>
<p>Use the edition effective on the flight date. Sectionals and TACs follow a 56-day cycle. Current NOTAMs and the Chart Supplement cover changes between editions.</p>`,
      viz: [{ type: "sectional" }, { type: "sectional-find", opts: { set: "navigation" } }],
      body2: `<h3>Read an airport as a whole</h3>
<p><strong>Look for dashed blue.</strong> At an airport with active Class D airspace, a dashed box marked 30 includes 3,000 ft MSL. A minus sign before the 30 puts that altitude just outside Delta. <a href="/lesson/gl10/chart">Airspace on a sectional</a> covers the other classes. <span class="src">FAA Aeronautical Chart Users’ Guide</span></p>
<p><strong>Try Coeur d’Alene.</strong> Find the field in the FAA excerpt. Blue denotes a towered airport, magenta a nontowered one. The star above a field marks a beacon. A star after a tower frequency means part-time service. Look for the circled C to identify the CTAF and <strong>RP</strong> for runways with right traffic.</p>
<p>In this <strong>training excerpt</strong>, Coeur d’Alene lists <code>AWOS-3</code> on 135.075 MHz and the circled C beside 122.8 MHz. Use the first to hear the weather and the second for traffic calls. The star before L warns of lighting limitations, <strong>74</strong> means the longest runway is about 7,400 ft and <strong>RP 2</strong> calls for right traffic on Runway 2. The blue 108.8 MHz belongs to the VOR/DME.</p>
<p><strong>Now find Cedar Flat on the practice chart.</strong> Read <strong>1240 L 32</strong> as field elevation 1,240 ft MSL, runway edge lights from sunset to sunrise and longest runway about 3,200 ft. A dash in that slot means no edge lights. The longest runway and the lighted one can differ, so look up which runway is lit and how to turn the lights on. <span class="src">Chart Users' Guide</span></p>
<p>Ticks around the airport indicate fuel. Verify type, hours and availability. An open circle can mark a soft surface. A landmark symbol can also represent a hard runway under 1,500 ft. Confirm surface and condition before counting on a landing.</p>
<h3>Terrain and obstacles</h3>
<p>Contour lines join points of equal elevation. Closely spaced lines mean a steep slope, and widely spaced lines mean gentle terrain. <a href="/lesson/gl14/plotter">Using a plotter and reading terrain</a> covers the other ways a chart shows relief. <span class="src">Chart Users' Guide · PHAK 12</span></p>
<p>In a 30′ by 30′ sectional quadrant, the <strong>maximum elevation figure</strong> (MEF) accounts for the highest known terrain or obstruction and allowances for error, rounded up to hundreds of feet. A large 6 and small 9 mean 6,900 ft MSL. Add your own clearance, and read the figure on both sides of a quadrant line.</p>
<p>For a single tower use its top in feet MSL. The number in parentheses is its height above the ground. The tower marked <strong>3888 (216)</strong> east of Coeur d’Alene stands on ground 3,672 ft high. To estimate clearance, subtract 3,888 ft from your altitude in feet MSL. Guy wires can disappear against the terrain. The PHAK recommends staying at least 500 ft above the tallest antenna when passing over a group. <span class="src">Chart Users' Guide · PHAK 16</span></p>`,
      kdr: { k: "A sectional gives a tower’s top elevation in feet MSL and its height above ground in parentheses.", d: "At 4,000 ft MSL directly above the tower marked 3888 (216), how much vertical clearance would you have?", r: "That short tower stands on high ground. Just 112 ft leaves little room for altimeter error or turbulence.", codes: ["PA.I.D.S2", "PA.VI.A.K3"] } },
    { id: "latlong", label: "Latitude, longitude and time · PHAK 16", title: "Latitude, longitude and time",
      body: `<p><strong>Trace a parallel.</strong> [[Parallels]] run east and west. The number on each tells you how far north or south of the equator you are ([[latitude|Latitude]], 0–90°). [[Meridians]] join the poles. Their labels tell you how far east or west of Greenwich you are ([[longitude|Longitude]], 0–180°). Read latitude first.</p>
<p><strong>Use the right ruler.</strong> A degree has 60 minutes (′). Along a meridian, a minute of latitude is about 1 NM. From 39°12′ N to 39°30′ N at the same longitude is about 18 NM. Try 18′ of longitude instead. At the equator that’s about 18 NM eastward. At 60° north it’s only about 9 NM because the meridians converge toward the poles.</p>
<p>To measure a short leg on paper, mark its endpoints on the edge of a scrap of paper. Lay that edge against the latitude marks on a nearby meridian and count the minutes between your marks. The next page shows how to do this with a <a href="/lesson/gl14/plotter">plotter</a>. <span class="src">PHAK 16</span></p>
<p><strong>True north on the chart.</strong> The meridian on your chart points to true north. Measure true course clockwise from it near the leg’s midpoint. To find magnetic course, apply local variation. At each end, converging meridians can give slightly different angles. <span class="src">PHAK 16</span></p>`,
      viz: [{ type: "earth-grid" }, { type: "latlong" }],
      body2: `<p><strong>Check the UTC date.</strong> A Friday evening departure can fall on Saturday in [[UTC]] (Zulu). At 2130 Eastern daylight time, add four hours. You pass midnight, so look for <strong>0130Z Saturday</strong> on the forecast. Use the same clock for each leg, even when you cross a local time zone.</p>
<p>Earth rotates about 15° per hour, but civil time zones follow local boundaries. Use the airport’s actual time offset. To convert U.S. standard time to UTC, add 5 hours for Eastern, 6 for Central, 7 for Mountain and 8 for Pacific. Add one hour less where daylight saving time is in effect. <span class="src">PHAK 16</span></p>`,
      kdr: { k: "Estimate a short leg using latitude marks along a nearby meridian. Each minute spans about 1 NM.", d: "Two places differ by 12′ of longitude. At 60° north each minute of longitude spans about 0.5 NM. Compare that distance with the 12 NM at the equator.", r: "Meridians converge. Counting longitude minutes as nautical miles at 60° north doubles the estimate from about 6 to 12 NM.", codes: ["PA.I.D.K3b"] } },
    { id: "wind", label: "Wind triangle · PHAK 16", title: "Wind triangle and compass heading",
      body: `<p><strong>How can you point 076° and fly due east?</strong> You already know from <a href="/lesson/wx2/wca">wind correction angle</a> that the nose points into a crosswind. For a cross-country plan you need exact numbers: the [[heading]] that keeps your [[track]] on the [[course]], and the groundspeed that results. <span class="src">PHAK 16-9–10</span></p>
<p><strong>The cost of ignoring wind.</strong> Aim east at 120 kt true airspeed with wind from 045° at 40 kt. Your track becomes about 107° true, and in ten minutes you’re nearly 5 NM right of course.</p>
<p><strong>Solve the triangle.</strong> Subtract a left [[wind correction angle|WCA]] or add a right one. Here 090° minus about 14° gives 076° true and about 88 kt groundspeed. The [[drift angle]] from heading to track is now 14° right. The headwind part of this wind, about 28 kt, does most of the slowing. The crab costs a few knots more. <span class="src">PHAK 16-10, 16-14–15</span></p>
<p><strong><a href="/lesson/gl14/wind/view/3">Plot by hand</a>.</strong> Use one unit per nautical mile for a one-hour plot. Draw the course line due east from starting point E. From E draw the wind arrow <em>toward</em> 225°, 40 units long. From its tip W, swing a 120-unit radius to meet the course ahead at P. W to P is your true heading. E to P is your groundspeed. Most pilots get the same answer on the <a href="/lesson/gl14/e6b">wind side of an E6B</a> or an electronic flight calculator. <span class="src">PHAK 16</span></p>`,
      viz: [{ type: "windtri" }, { type: "mnemo", opts: { set: "tvmdc" } }, { type:"wind-plot" }],
      body2: `<p><strong>The chain starts with wind.</strong> True course corrected for wind gives true heading ([[TH]]). Read [[TVMDC]] in order. Start with True, apply Variation to get Magnetic, then apply Deviation to get Compass. <span class="src">PHAK 16</span></p>
<p><strong>True to magnetic.</strong> Find the nearest dashed magenta [[isogonic line]]. It connects places of equal [[variation|Variation]]. The [[agonic line]] has zero variation. Going from true to magnetic, add west and subtract east. A 076° true heading with 8° west variation gives a magnetic heading ([[MH]]) of 084°.</p>
<p><strong>Magnetic to compass.</strong> Read [[deviation|Deviation]] from this airplane’s correction card. If it says to steer 086° for 084° magnetic, steer 086° on the compass. The card already includes that correction. <span class="src">PHAK 8, 16</span></p>
<p><strong>Use groundspeed for time and fuel.</strong> Nautical miles divided by knots gives estimated time en route (ETE) in hours, and hours times gallons per hour gives fuel. The <a href="/lesson/gl14/calc">time, speed, distance and fuel</a> lesson works through both. A day VFR flight in an airplane must also carry the 30-minute <a href="/lesson/rg3/fuel">fuel reserve</a>. <span class="src">14 CFR 91.151</span></p>`,
      kdr: { k: "To hold course in a crosswind, the nose points upwind of the intended track.", d: "Sketch an eastbound leg with wind from the south. Which side of east should the nose point?", r: "A wind from the south blows north. Pointing north of east would add to the drift instead of canceling it.", codes: ["PA.VI.A.K5a", "PA.VI.A.K5b", "PA.VI.A.K5c", "PA.I.D.K3c"] } },
    { id: "calc", label: "Time, speed, distance and fuel · PHAK 16 · 14 CFR 91.151", title: "Time, speed, distance and fuel",
      body: `<p><strong>Use groundspeed</strong> because the checkpoints stay fixed to the ground. A stronger headwind can slow you down over the ground while your airspeed and hourly fuel flow stay the same. <span class="src">PHAK 16</span></p>
<ol>
<li><strong>Find the speed.</strong> Cover 24 NM in 16 minutes and you have 24 × 60 ÷ 16 = 90 knots. Use that for the next leg if course, wind and airspeed stay the same.</li>
<li><strong>Estimated time en route (ETE).</strong> Divide the distance left by your groundspeed. You planned on 90 ÷ 120 = 0.75 hour, or 45 minutes. At 90 knots the same 90 NM takes a full hour.</li>
<li><strong>Fuel for the leg.</strong> Multiply hours by the hourly fuel flow. The original plan used 0.75 × 8 = 6 gallons. One hour uses 8 gallons. Fifteen extra minutes is a quarter of an hour. A quarter of 8 gallons is 2 gallons.</li></ol>`,
      viz: { type: "e6b" },
      body2: `<h3>Read the flight computer</h3>
<p>The [[E6B]] has a circular slide rule on one side and a wind calculator on the other. Find the 60 arrow on the rotating disk. That’s your minutes scale, even on a model with a separate ring for hours. Set 60 under your hourly rate on the outer scale. Each distance or fuel quantity on the outside now lines up with a time in minutes. To find an unknown speed, match distance with elapsed minutes and look above 60.</p>
<p><strong>Place the decimal.</strong> The 12 on the dial could mean 12 or 120. Estimate first. Try a new leg. At 100 kt, 120 NM should take just over an hour. The exact time is 1.2 hours. Convert the decimal part to minutes. 0.2 × 60 gives 12 minutes, so you’ll need 72 minutes in all. Eighteen minutes is 18 ÷ 60 = 0.30 hours. Typing 0.18 at 8 gal/h would hide almost a gallon. Match units, too. Multiply knots by about 1.151 for statute miles per hour. <span class="src">PHAK 16</span></p>
<h3>Where to start the descent</h3>
<p>You want to lose 2,000 ft in five minutes. That takes an average descent of <strong>2,000 ÷ 5 = 400 ft/min</strong>. At 90 knots groundspeed, you travel 1½ NM each minute. Five minutes uses 7½ NM.</p>
<p>Now the groundspeed climbs to 120 knots. You need 10 NM for that same descent. Start with a safe level-off point and work back from it. Allow for terrain and airspace along the way and leave room to get settled. <span class="src">PHAK 16 · ACS PA.I.D.K3a</span></p>
<h3>Plan beyond the destination</h3>
<p>Add the <a href="/lesson/rg3/fuel">required reserve</a> of <strong>30 minutes by day or 45 at night</strong> at normal cruise. For that 72-minute example, set Fuel needed to 120 NM, 100 kt and 8.5 gal/h. The leg uses 1.2 × 8.5 = 10.2 gallons. At that same rate, add 4.25 gallons by day or 6.375 at night. The leg plus the day reserve comes to 14.45 usable gallons. Budget separately for start, taxi, climb, deviations and delays. <span class="src">14 CFR 91.151 · PHAK 16</span></p>
<p class="note">For the FAA knowledge test, practice with a mechanical flight computer or an accepted aviation calculator. Clear stored data in the test administrator’s presence before and after the test. Leave your phone, tablet and personal notes outside. <span class="src">FAA Order 8080.6H</span></p>`,
      kdr: { k: "Divide nautical miles by groundspeed in knots to get hours. Multiply those hours by gallons per hour for fuel.", d: "Estimate cruise fuel for 50 NM at 100 kt groundspeed and 9 gal/h. Check with the E6B.", r: "That half hour uses 4.5 gallons. Budget separately for start, taxi, climb, delays and the required reserve.", codes: ["PA.I.D.K3c", "PA.VI.A.K5b", "PA.VI.A.K5c", "PA.I.D.K3a"] } },
    { id: "plan", label: "Pilotage, dead reckoning, planning · PHAK 16", title: "Pilotage and dead reckoning",
      body: `<p><strong>Plan the next sighting.</strong> Starting from a known fix, [[dead reckoning|Dead reckoning]] uses heading, speed, wind and elapsed time to predict your next position. [[Pilotage]] confirms the prediction with what you can see. <span class="src">PHAK 16</span></p>
<p>In the log from Riverton to Cedar Flat, the second leg runs 14 NM south from the lake to where the highway crosses the river. At about 120 kt that takes 7 minutes. Use features on either side as <strong>brackets</strong>. One of them directly below suggests you’ve drifted off course.</p>
<p><strong>Spacing.</strong> Think in minutes. At 90 kt groundspeed, checkpoints 15 NM apart give you a position check every 10 minutes. Put an unmistakable landmark before any airspace boundary, with time to change course. On the private pilot test you stay within 3 NM of the route and reach checkpoints within 5 minutes of your estimate. <span class="src">PHAK 16 · ACS PA.VI.A.S5, PA.VI.A.S6</span></p>
<p><strong>Correcting drift.</strong> One degree off course is about 1 NM after 60 NM, so your track error in degrees is roughly 60 × miles off ÷ miles flown. If you’re 2 NM off after 30 NM, that’s 4°. Turning 4° back only parallels the course. Add another 60 × miles off ÷ miles remaining to head straight for the next checkpoint. <span class="src">PHAK 16-27</span></p>
<p><strong>A missing checkpoint.</strong> Confirm the time, heading and last solid fix. If the route is clear and your other clues agree, hold heading and look for the next landmark. If the picture stops making sense, <a href="/lesson/gl14/lost">ask for help early</a>.</p>
<p><strong>Power setting.</strong> Take true airspeed and fuel flow from the handbook’s cruise table for your altitude, temperature and RPM. <a href="/lesson/gl5/cruise">Cruise, range and endurance</a> shows how the choice trades time for fuel. <span class="src">PHAK 11</span></p>`,
      viz: [{ type: "navlog" }, { type: "experiment", opts: { id: "fuel" } }, { type: "leg-wind" }],
      body2: `<h3>Update the estimate at each checkpoint</h3>
<p><strong>Read across the log.</strong> Each leg applies the <a href="/lesson/gl14/wind">heading chain</a>: true course (TC), true heading (TH), magnetic heading (MH), compass heading (CH). Then come groundspeed, time and fuel.</p>
<p><strong>Recheck the fuel.</strong> Write down the actual crossing time. In the fuel exercise’s <strong>30 NM example</strong>, the last 30 NM took 20 minutes, or 90 kt. The 90 NM ahead will take an hour and 10 gallons at 10 gal/h. With 17 usable gallons now, you’ll arrive with 7, or 42 minutes. That’s 18 minutes short of this exercise’s one-hour target, so pick a closer fuel stop while you have choices. <span class="src">PHAK 11, 16 · 14 CFR 91.151</span></p>
<p><strong>What if you turn?</strong> A headwind on a northbound leg becomes a crosswind from the left when you turn east. At 110 kt true airspeed and a 20 kt north wind, groundspeed rises from 90 to about 108 kt and a 30 NM leg drops from 20 to under 17 minutes. Recalculate groundspeed for every new course before updating arrival time and fuel.</p>`,
      kdr: { k: "Dead reckoning predicts where you should be and when. Pilotage checks that prediction against visible landmarks.", d: "From the lake you expect a highway bridge over a river in seven minutes. At the expected time you see three roads. How will you confirm the right one?", r: "A highway alone can look right for miles. Check the river crossing against the time you expected it.", codes: ["PA.VI.A.K1", "PA.VI.A.K4a", "PA.VI.A.K4c", "PA.VI.A.S1", "PA.I.D.R2", "PA.VI.A.K6", "PA.VI.A.K7", "PA.VI.D.R3", "PA.I.D.R6", "PA.VI.A.R3"] } },
    { id: "fp", label: "VFR flight plan · AIM 5-1-5, 6-2-6 · 14 CFR 91.153", title: "VFR flight plans",
      body: `<p>You can be <strong>on radar with no active flight plan</strong>, or parked with one still open. Flight following helps ATC give traffic advisories. An active [[VFR]] flight plan tells searchers where and when to look if you disappear.</p>
<ol><li><p><strong>File.</strong> On an ordinary domestic trip, use the ICAO format (FAA Form 7233-4) with Flight Service or a filing app. Include the aircraft ID, call sign if needed, type and equipment, pilot’s name and address, departure place and time, route, cruise altitude and true airspeed, first intended landing point and estimated time en route. File a separate plan for each landing so a later stop doesn’t delay a search.</p><p><strong>Endurance is total fuel time.</strong> If you plan to land after 1 hour 20 minutes but have fuel for 3 hours 10 minutes, enter <strong>0120</strong> for total time en route in Item 16 and <strong>E/0310</strong> for endurance in Item 19. Include the people aboard, pilot’s name and contact information and aircraft color in Item 19. <span class="src">AIM Appendix 4</span></p></li>
<li><strong>Activate.</strong> When safely away, open it through Flight Service by radio or electronically and verify the status. If you arranged activation at an assumed departure time, keep that time current. An unopened proposal is normally kept for two hours after the proposed departure time. Look up an active Flight Service frequency for your route before you leave.</li>
<li><strong>Update.</strong> Advise Flight Service of route changes or delays. If time en route changes by 30 minutes or more, report your new ETA and original destination.</li>
<li><strong>Close.</strong> Notify Flight Service immediately on arrival, even at a towered field. If you divert, give your original destination and where you landed. If you can’t reach Flight Service, ask ATC to relay the cancellation. Without word from you, search procedures normally start 30 minutes after the ETA on file. <span class="src">14 CFR 91.153 · AIM 5-1-5, 5-1-14, 6-2-6</span></li></ol><p>Filing is recommended for ordinary domestic VFR. Special airspace, air defense identification zones and border crossings have their own requirements.</p>`,
      viz: { type: "worked", opts: { example: "gl14/fp" } },
      kdr: { k: "Flight following won’t open your VFR flight plan. Check with Flight Service that the plan is active.", d: "You’re still bound for Cedar Flat, now via Long Lake to avoid rain. Your ETA slips from 1610Z to 1645Z. Rehearse an update to Flight Service.", r: "The tower can watch you land while your plan stays open. Close it immediately on arrival to prevent a search.", codes: ["PA.I.D.K4", "PA.I.D.K5"] } },
    { id: "vor", label: "VOR · PHAK 16 · AIM 1-1-3, 1-1-4", title: "VOR navigation and radials",
      body: `<p><strong>Where are you?</strong> Picture a wheel with a very high frequency omnidirectional range ([[VOR]]) station at its hub. Each spoke is a [[radial]] named for its magnetic direction <em>from</em> the station. Fly south toward the hub from due north and you’re still on the 360° radial.</p>
<p><strong>Identify the signal.</strong> Tune the charted frequency (108.00–117.95 MHz) and verify the transmitted Morse identifier, recorded VOR voice ID or a positive receiver decode of the transmitted ID. A database can show the expected name with no usable signal. Reject an unidentified or testing facility. The signal travels line of sight, so terrain can block it. A warning flag, often marked NAV or OFF, means the signal is unreliable. <span class="src">AIM 1-1-3 · IFH 9</span></p>
<p><strong>Read the course.</strong> Turn the course selector, or omni bearing selector ([[OBS]]), until the course deviation indicator ([[CDI]]) needle centers with FROM to read your radial. To track back on the same line, select the reciprocal (180° in this case) and look for a centered TO. At a fixed position, turning the nose alone changes neither indication. TO and FROM refer to the selected course, even if you’re flying the opposite way.</p>`,
      viz: [{ type: "vor" }, { type: "experiment", opts: { id: "radial" } }, { type: "bearing-card" }],
      body2: `<p><strong>Intercept the line.</strong> On the 004° radial with 360° selected, you’re 4° east of course. Facing north, the needle is two dots left. With your heading close to the selected course, turn toward the needle. Turn onto course as the needle centers and correct for wind. <a href="/lesson/gl14/fix">The next page</a> covers choosing an intercept angle and fixing your position. <strong>Now turn the selector 180° without moving the airplane.</strong> Look at the needle and the TO/FROM flag. With the opposite course selected, the needle switches sides. If you’re still flying the original course, steering toward the needle would take you farther away. That’s [[reverse sensing]]. Confirm the selected course and the flag before correcting.</p>
<p><strong>Read the course arrow.</strong> A [[horizontal situation indicator|Horizontal situation indicator]] (HSI) puts your heading at the top of a rotating card. If you’re heading 060° and select 090°, the course arrow points 30° right of the nose. The gap between the arrow and its movable center bar shows how far off course you are.</p>
<p><strong>The needle speeds up near the station,</strong> where the spokes get closer together. Each dot represents 2° on this indicator. The two dots in our example put you about 2.1 NM off course at 30 NM from the station, but only 0.35 NM off at 5 NM. Close to passage, hold your heading through the brief swings in the [[cone of confusion]]. Confirm a steady FROM before tracking outbound. <span class="src">PHAK 16 · IFH 9</span></p>
<p><strong>Reading a [[bearing pointer]].</strong> On a fixed-card automatic direction finder ([[ADF]]), the pointer shows the direction of an identified nondirectional beacon ([[NDB]]) relative to the nose. With a 070° magnetic heading and 030° on the pointer, the bearing to the beacon is 100° magnetic. A radio magnetic indicator ([[RMI]]) with a synchronized heading card shows 100° directly. Keeping the needle on the nose is [[homing]]. In a crosswind, that can bend your ground track. Hold a wind correction to track straight.</p>
<p><strong>Distance from the same site.</strong> A [[VORTAC]] pairs a VOR with a military tactical air navigation (TACAN) station. A VOR receiver gives you the radial. Distance measuring equipment ([[DME]]) gets range from the TACAN. <a href="/lesson/gl14/gps/view/3">Try flying directly over the station</a> and predict the distance reading. <span class="src">AIM 1-1-6, 1-1-7</span></p>
<p><strong>VOR accuracy checks.</strong> To use VOR navigation under IFR, the equipment needs a satisfactory operational check within the preceding 30 days unless it’s maintained, checked and inspected under an approved procedure. With a centered VOR test facility ([[VOT]]) signal, expect 360° FROM or 180° TO within 4°. Published checkpoints allow ±4° on the ground or ±6° airborne. Two qualifying independent receivers may differ by up to 4° when checking the same station. Record date, place, bearing error and signature. <span class="src">14 CFR 91.171 · AIM 1-1-4</span></p><details class="worked"><summary>Can you estimate distance without a distance display?</summary><p>In a still-air exercise, with the identified station initially off the wing, a 10° bearing change takes 60 seconds at a constant heading. Read the change on a radio magnetic indicator or time successive centered bearings with a course deviation indicator. For a rough estimate of time to the station, divide the seconds flown by the change in bearing in degrees. The result is in minutes. Here 60 ÷ 10 gives 6 minutes. At 100 knots that’s about 10 NM. Wind and geometry affect the result. Treat it as a rough cross-check. <span class="src">PHAK 16 · AIM 1-1</span></p></details>`,
      kdr: { k: "A VOR radial runs outward from the station. With a centered needle, the FROM course names your radial.", d: "You’ve identified the VOR. The needle is centered with 330° selected and TO showing. Which radial are you on? Reverse the course to check.", r: "You’re on the 150° radial. The TO flag can still show with the nose pointed away.", codes: ["PA.VI.B.K1", "PA.VI.B.S2", "PA.VI.B.S3", "PA.VI.B.S4", "PA.VIII.F.K2"] } },
    { id: "gps", label: "GPS and DME · PHAK 16 · AIM 1-1-7, 1-1-17", title: "GPS, RNAV and DME",
      body: `<p><strong>A perfect signal to the wrong place.</strong> You’re crossing a bridge. Old Mill should be 15 NM east. Compare that with what your [[GPS]] shows: the full waypoint identifier, the active leg, the bearing and the distance. A receiver can pass its own tests and still guide you to the wrong place.</p>
<p><strong>Two screens agree. The river is on the wrong side.</strong> A panel and tablet can share one position source. [[GPS jamming]] can block signals. [[GPS spoofing]] can produce a convincing false position. Fly the airplane, keep clear of terrain and stay in [[visual meteorological conditions|VMC (weather)]] (VMC). Confirm your position with independent evidence such as landmarks, heading, time or an identified VOR. Advise ATC promptly of unexpected anomalies and ask for assistance early. In a known GPS testing area covered by a NOTAM, report interference to ATC only if you need assistance. <span class="src">AIM 1-1-13, 1-2-4</span></p>
<p><strong>VFR waypoints.</strong> A VFR waypoint has a five-letter identifier starting with VP. A four-point star marks a stand-alone one. A flag marks a visual checkpoint. Where they coincide, enter the code in the receiver but say the geographic name, such as “Old Mill.” A stand-alone code has no spoken ATC name. Watch for converging traffic. At a mountain pass, a waypoint can mark an entry. Connecting two of those points with a straight line can take you into terrain. <span class="src">AIM 1-1-17</span></p>`,
      body2: `<p><strong>DME measures</strong> [[slant range]] to a ground antenna. At 6,076 ft above it, directly overhead, the receiver shows about 1 NM. Move 1 NM horizontally at that height. The range is now the diagonal of a right triangle with two 1 NM sides, or √(1² + 1²) ≈ 1.4 NM.</p>
<p>Fly a level circle centered on the antenna and your range stays constant. DME estimates speed from the change in range, so it can show zero even at 100 kt over the ground. Use the speed or time estimate when flying directly toward or away from the station, well clear of overhead. <span class="src">PHAK 16 · AIM 1-1-7</span></p>
<p><strong>Routes between waypoints.</strong> Area navigation ([[RNAV]]) allows a leg between waypoints away from ground stations. Older VOR/DME RNAV creates a waypoint from a station radial and range. GPS uses satellite signals to locate the airplane. Know which source drives the needle and what scale it’s on. The same needle movement can mean less distance near the airport.</p>
<p>One way a GPS receiver checks its own position is <strong>receiver autonomous integrity monitoring</strong> ([[RAIM]]). It compares satellite measurements to see whether they agree. It can’t tell you whether you picked the right airport.</p>
<p>Many VFR receivers lack this check, and their databases may be out of date. <a href="/lesson/gl14/gpsuse">Using GPS in flight</a> covers those limits along with Direct-To and Nearest. Enter user waypoints before takeoff and compare the route with a current sectional. <span class="src">PHAK 16-32, 16-33</span></p>
<details class="worked"><summary>What does a GPS integrity check cover?</summary><p>Fault detection normally needs at least five satellites, or four with barometric aiding, and suitable geometry. An unavailable check leaves you without that assurance. The Wide Area Augmentation System ([[WAAS]]) supplies corrections and integrity information. Neither can verify the route you meant to load. Use the properly set aircraft altimeter for altitude. <span class="src">AIM 1-1-17, 1-1-18</span></p></details>
<p><strong>Try a screen failure on the ground.</strong> Load the route on a tablet, then put it away. Find your next fix and frequency using an independent backup. Verify your electronic flight bag (EFB) has current, appropriate data offline. Plan for heat and power loss. Avoid heads-down programming in traffic. <span class="src">AC 91-78A · AIM 1-1-17</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl14/gps" } }, { type: "experiment", opts: { id: "fix" } }, { type: "dme" }],
      kdr: { k: "Check the active GPS leg against your chart. Two nearby waypoints can have almost identical bearings and distances.", d: "The chart puts Old Mill 15 NM away. Your GPS shows 1.5 NM. Compare travel times at 90 kt groundspeed.", r: "One minute instead of ten calls for a waypoint check. Two screens sharing a receiver can repeat the same error.", codes: ["PA.VI.B.K2", "PA.VI.B.R1", "PA.VI.B.R3", "PA.VI.B.R4", "PA.VIII.F.K2", "PA.I.D.R7", "PA.II.B.K3", "PA.VI.B.R2", "PA.VI.B.R5", "PA.I.D.K1a"] } },
    { id: "lost", label: "Lost, intercepts and diversion · PHAK 16 · AIM 5-6-13", title: "Lost procedures, intercepts and diversions",
      body: `<p><strong>When you’re lost,</strong> stabilize the airplane first. Protect terrain clearance, weather margins, airspace boundaries and fuel. Ask ATC for help promptly, using the current frequency if in contact. Tell them your identification, situation, altitude, last known position and any limitations. If the situation becomes threatening, call on 121.5 and squawk 7700. <span class="src">AIM 6-2, 6-3 · PHAK 16</span></p>
<p>Climbing can extend line-of-sight coverage and improve your view <em>if safe and legal</em>. Compare independent clues such as a charted town and a VOR radial or GPS position. <a href="/lesson/gl14/fix">Radials from two VOR stations</a> cross at your position. Keep flying while you search.</p>
<p><strong>A sample call.</strong> “Center, Skyhawk Three One Six Mike Foxtrot, unsure of position, last over Pine Bluff ten minutes ago. Heading zero niner zero since then, four thousand five hundred, VFR, sixty minutes of fuel. Request position assistance.” Tell the controller if weather, terrain, fuel or your qualifications limit what you can do. Declare an emergency if needed. “Minimum fuel” only tells ATC you can’t accept undue delay. To get priority, declare a fuel emergency and give the minutes remaining. <span class="src">AIM 6-3-2 · AIM 5-5-15</span></p>
<h3>Choosing a diversion</h3>
<p>A field behind a wall of cloud is a poor option even if it’s closest. Weigh the route, traffic, runway, airspace, fuel and weather. Pick a safe course, note where and when you turn, then refine the heading, groundspeed, ETA and fuel as workload permits. A line parallel to your route through a nearby VOR rose gives an approximate magnetic course. From a true course, subtract east variation or add west.</p>
<p><strong>Quick time and fuel.</strong> At 120 kt groundspeed you cover 2 NM a minute. A 30 NM diversion takes 15 minutes. That’s a quarter of an hour, so budget a quarter of your hourly burn for the leg. <span class="src">PHAK 16</span></p>`,
      viz: [{ type: "chartread" }, { type: "mnemo", opts: { set: "fivec" } }, { type: "worked", opts: { example:"gl14/lost" } }],
      body2: `<p>Use the [[5 Cs|Five Cs]] as reminders. Climb only if safe, communicate promptly, confess uncertainty, comply with instructions you can safely follow, and conserve fuel. If you cannot comply, say so. To conserve, slow toward the <a href="/lesson/gl5/cruise">best endurance</a> setting, which gives the most time per gallon. <span class="src">PHAK 16 · AIM 6-2-1</span></p>
<h3>Revising the route in flight</h3>
<p><strong>An assigned heading into cloud.</strong> Tell ATC early that you’re unable and request a change. Get an amended clearance when required unless an emergency or a qualifying collision avoidance resolution advisory allows a deviation. Advise ATC as soon as possible after such a deviation. <span class="src">14 CFR 91.3, 91.123</span></p>
<h3>Intercepted by military aircraft</h3>
<p>Comply with the interceptor’s signals and instructions until positively released. Try to contact the interceptor or appropriate ATC facility on guard (121.5 MHz, or 243.0 if equipped). Give your identity, position and nature of flight. If transponder equipped, squawk 7700 unless ATC directs otherwise. Seek immediate clarification of conflicting instructions.</p>
<p>For a daytime airplane intercept, expect wing rocking from slightly above, ahead and usually to the left. Rock your wings to acknowledge, then follow the slow level turn. An abrupt climbing turn of at least 90° away from you, without crossing your flight path, releases you to proceed. Rock your wings to acknowledge. If the interceptor instead flies <em>across</em> your path while rocking its wings, turn immediately in its direction. The AIM tables also cover landing signals, night signals and how to show you can’t comply. <span class="src">AIM 5-6-13, 5-6-14</span></p>`,
      kdr: { k: "When you’re unsure of your position, keep control, protect terrain clearance and ask ATC for help early.", d: "You’re Skyhawk 316MF at 4,500 ft with 60 minutes of fuel. You’ve flown 090° for ten minutes since Pine Bluff. Call Center for help finding your position.", r: "A climb might improve reception or put you in cloud. You can call for help without climbing first.", codes: ["PA.VI.D.K1", "PA.VI.D.K2", "PA.I.D.K6", "PA.VI.C.K1", "PA.VI.C.K2", "PA.VI.C.R1", "PA.VI.C.R2", "PA.VI.C.R4", "PA.VI.D.R1", "PA.VI.D.R4"] } },
    { id: "xc", label: "Cross-country planning · PHAK 16 · 14 CFR 91.103", title: "Planning a cross-country flight",
      body: `<p>This exercise pulls the unit together in one 86 NM flight from Ashford to Bramble Valley. Each choice feeds the next: altitude sets the wind, wind sets groundspeed, and groundspeed sets time and fuel.</p>
<h3>Choosing an altitude</h3>
<ul><li><strong>Direction.</strong> More than 3,000 ft above the surface, <a href="/lesson/gl10/rules">the cruising altitude rule</a> goes by magnetic course, even when a crosswind puts your heading on the other side of north or south.</li>
<li><strong>Terrain and obstacles.</strong> Start above the highest terrain and towers near the route, with your own margin.</li>
<li><strong>Glide reach.</strong> A 172S glides about 1.5 NM per 1,000 ft in still air. Extra height puts more <a href="/lesson/em1/fly">landing sites within reach</a>.</li>
<li><strong>Wind and clouds.</strong> Compare <a href="/lesson/gl8/fbcalc">groundspeed at each altitude</a> and stay legally clear of clouds and airspace. <span class="src">14 CFR 91.159 · PHAK 16 · C172S POH 3 · ACS PA.I.D.K2</span></li></ul>
<p><strong>Fuel for the whole flight.</strong> Add climb and arrival fuel to the cruise burn. With 30 gallons aboard and 2 for climb, 9 for cruise and 1 for arrival, you land with 18. At 9 gal/h the 4.5-gallon day reserve is part of that 18, leaving 13.5 for delays or a diversion.</p>
<p>In flight, time yourself between two known points and update groundspeed, arrival time and fuel. If the next leg changes direction, <a href="/lesson/gl14/plan">recalculate for the new course</a>.</p>`,
      viz: { type: "xcplan" },
      body2: `<h3>When the plan changes</h3>
<p><strong>Delays.</strong> Compare the new arrival time with the forecast and leave room to land or divert. A [[gust front]] can arrive ahead of the rain, and a gap on <a href="/lesson/gl8/atcwx">datalink radar</a> may already be closed. Set your personal minimums before you look at the forecast. <span class="src">AIM 7-1 · AWH 22 · PHAK 2</span></p>
<p>Pick a <strong>backup airport</strong> with the fuel to reach it, and <a href="/lesson/gl14/fp">file a VFR flight plan</a>. For <a href="/lesson/rg3/pre">required preflight action</a>, that backup is your alternative if the trip can’t be completed. <span class="src">14 CFR 91.103</span></p>
<p><strong>Takeoff numbers.</strong> Enter the table with pressure altitude. Add about 100 ft to field elevation for each 0.10 inHg below 29.92, or subtract above it. A 1,800 ft field at 29.72 is near 2,000 ft. Then apply the actual temperature, as in <a href="/lesson/gl5/perf">takeoff and landing distance</a>. <span class="src">PHAK 11</span></p>
<p><strong>Walk the route backward.</strong> Start with the arrival runway and your backup, then trace each checkpoint back to departure. Have the first frequencies ready and a way to navigate if the screen fails. On a real trip, use current charts, weather and your airplane’s handbook. <span class="src">PHAK 16 · 14 CFR 91.103</span></p>`,
      kdr: { k: "After a delay, recheck the forecast for your revised arrival and the fuel to reach your backup airport.", d: "You expect to reach the Bramble Valley fix at 2053Z, with landing still ahead. Thunderstorms are forecast from 2100Z. How much time does that leave?", r: "Seven minutes leaves little time to land. A gust front can reach the runway ahead of the rain.", codes: ["PA.I.D.K1", "PA.I.D.S1", "PA.I.D.R1", "PA.I.C.R1", "PA.I.D.K2", "PA.VI.A.K4b"] } },
    { id: "scn", label: "Flight decisions", title: "Navigation decisions",
      body: `<p>A late checkpoint or a failed screen can change your plan. Decide what information you trust.</p>`,
      viz: { type: "scenario", opts: { set: "gl14" } },
      kdr: { k: "For six minutes at steady speed, divide groundspeed in knots by ten to estimate nautical miles traveled.", d: "The tablet fails six minutes after a fix at 100 kt groundspeed. Where along the course should you look?", r: "That 10 NM estimate depends on holding track and speed. Confirm it with landmarks and seek help early if unsure.", codes: ["PA.VI.C.R3", "PA.I.D.R6", "PA.VI.C.R5", "PA.VI.D.R2", "PA.VI.B.R4", "PA.VI.B.R3"] } },
  ],
};

export const reasoning = {
  "gpsuse": {
  "question": "You’re 2 NM right of an eastbound GPS leg. Desired track and track both read 090°. What happens to your cross-track distance if you hold this track?",
  "why": "It stays at 2 NM. A track equal to the desired track runs parallel to the leg. To rejoin it, turn left past the 079° bearing, then turn back to a 090° track as cross-track reaches zero.",
  "change": "From that same spot you activate Direct-To for the same waypoint. What do desired track and cross-track show?",
  "answer": "Desired track becomes 079° and cross-track drops to zero. The receiver has drawn a new leg from your present position to the waypoint.",
  "find": "how to use GPS,direct to,direct-to,nearest airport,NRST,cross track,XTK,desired track,DTK,bearing vs track,BRG TRK,GPS database,expired database,no RAIM,handheld GPS",
  "source": "PHAK 16 · AIM 1-1-17 · IFH 9"
},

  "fix": {
  "question": "Two VOR radials cross at 90° over your position. If the second station sat so they crossed at 20°, what would happen to the accuracy of your fix?",
  "why": "The fix would get much less precise. Each radial has a few degrees of possible error. At 90° those errors overlap in a small patch. At 20° the overlap stretches into a long, thin sliver, so you could be many miles along either line.",
  "change": "You’re on the 070° radial and want to intercept the 090° radial outbound. Using the double-the-difference method, what heading do you fly?",
  "answer": "130°. The difference is 20°, so the intercept angle is 40°. The 090° radial lies clockwise from you, so add 40° to 090°.",
  "find": "VOR cross fix,cross-fix,cross radial,two VOR radials,position fix,line of position,intercept a radial,intercept angle,intercept heading,course interception",
  "source": "PHAK 16 · IFH 9"
},

  "e6b": {
  "question": "Your course is 090° and the wind blows from 140°. Before you touch the E6B, which way will you correct, and will groundspeed be above or below true airspeed?",
  "why": "Correct to the right and expect a lower groundspeed. Wind from 140° comes from ahead and to the right of an eastbound course. At 20 kt of wind and 110 kt true airspeed, the E6B gives 8° right, a 098° heading and about 96 kt.",
  "change": "The wind shifts to 230° at the same speed. What changes in your answer?",
  "answer": "The wind is now from behind and to the right. You still correct right, about 7°, but groundspeed rises to about 125 kt.",
  "find": "E6B wind side,wind side,e6b wind,whiz wheel,flight computer wind,grommet,wind dot,true index,electronic flight computer,flight calculator,compute heading and groundspeed,wind correction calculator,find true airspeed",
  "source": "PHAK 16"
},

  "plotter": {
  "question": "The meridian crosses two numbers on this plotter. If you fly the same line home, what course will you read?",
  "why": "You’ll read 240°, the other number on the same line. Each scale serves one direction of flight, and the two readings differ by 180°. Choose the scale whose arrow points the way you’re going.",
  "change": "You measure a leg on the statute mile scale and then divide by your groundspeed in knots. How does that affect your time estimate?",
  "answer": "The estimate comes out about 15 percent too long, because a nautical mile is about 1.15 statute miles. Use the nautical mile scale with knots.",
  "find": "navigation plotter,how to use a plotter,measure true course,protractor,read coordinates on a sectional,contour lines,shaded relief,color tints,terrain on a sectional,topography",
  "source": "PHAK 16 · Chart Users’ Guide"
},

  "xc": {
    question: "Why can reaching a checkpoint just a few minutes late change a decision miles ahead?",
    why: "The same shortfall repeats on every remaining leg. A steady loss of groundspeed costs minutes and fuel all the way in, and can put you at the field as a runway closes or weather moves in. Confirm the fix and the time, then update the plan.",
    change: "You find out you started the timer two minutes early. What does that do to your conclusion about a headwind?",
    answer: "It removes the evidence. Correct the start time and recalculate the speed. Confirm at the next fix before assuming the wind changed.",
    find: "cross country planning,checkpoint time,nav log error,revise eta,go no go,diversion margin",
    source: "PHAK 16 · 14 CFR 91.103, 91.151",
  },
  "lost": {
    lessonStart: true,
    initial: {mode:"lost"},
    question: "You’re over a railroad and highway crossing, with a towered airport about 6 NM northwest. Why use both clues before deciding where you are?",
    why: "One crossing can look like another. The crossing plus an airport at the expected distance and direction narrows the possibilities to one place.",
    change: "A road and rail crossing matches the chart, but your centered VOR course with FROM shows a different radial than the chart predicts. Is the crossing a reliable fix?",
    answer: "Hold off on the assumption. Protect clearance, verify the station ID and radial and ask ATC for assistance early. Use another independent feature.",
    find: "lost procedures,lost,get lost,unsure of position,pilotage,divert in flight,choose a diversion airport,position fix,request vectors",
    source: "PHAK 16 · AIM 6-2-1",
  },
  "lost/2": {
    question: "Low cloud keeps you from climbing while you’re unsure of your position. What do you do about getting help?",
    why: "Ask right away from where you are. A climb may help reception, but it isn’t required and could put you in cloud or restricted airspace.",
    change: "There’s no room to climb while staying in VMC. Approach is already talking to you. What next?",
    answer: "Keep control, say you’re unsure of position and request help now. Describe your conditions, last known position, altitude and fuel.",
    find: "five Cs,5 Cs,confess,conserve,guard frequency,121.5,unsure of position",
    source: "PHAK 16 · AIM 6-2-1, 6-3",
  },
  "lost/3": {
    question: "An interceptor turns away from you. How do you tell whether to follow?",
    why: "Watch how it turns. A slow level turn after wing rocking leads you onto the requested heading. An abrupt climbing break away from your flight path releases you.",
    change: "ATC gives you a heading that conflicts with the interceptor’s signal. What do you do while you clarify the instruction?",
    answer: "Seek immediate clarification and comply with the interceptor until positively released. Don’t guess at a conflict.",
    find: "interception signals,intercepted by military aircraft,rock wings,breakaway,7700,guard frequency",
    source: "AIM 5-6-13, 5-6-14",
  },
  "gps": {
    question: "Your chart puts Old Mill 15 NM east of the bridge. Your GPS also points east. Why check the time to the waypoint as well?",
    why: "The wrong waypoint can lie on the same bearing. At 90 kt, 15 NM should take ten minutes. A much shorter or longer time exposes the mistake before you fly past your checkpoint.",
    change: "You expect 15 NM at 90 kt. The display says one minute. What does that tell you?",
    answer: "The distance is off by a factor of ten. At 1.5 NM each minute, the trip should take ten minutes. Confirm the waypoint and your position before following the leg.",
    find: "VFR waypoint identifiers,VP code,GPS direct to,flight plan waypoint,receiver autonomous integrity monitoring,RAIM",
    source: "PHAK 16 · AIM 1-1-17",
  },
  "gps/2": {
    question: "You’re over a bridge, but both the tablet and panel map show you 3 NM east of it. How could the two screens agree and both be wrong?",
    why: "Both screens can take their position from one faulty source. Trace where each device gets its coordinates.",
    change: "Your tablet uses its own GPS. What can still undermine the agreement?",
    answer: "Both receivers can be exposed to the same interference. Compare the view, elapsed time and an independent means of navigation. Get help early.",
    find: "GPS outage,jamming,spoofing,lost GPS,tablet failure,EFB backup,WAAS",
    source: "AIM 1-2-4, 1-1-13",
  },
  "gps/3": {
    lessonStart: true,
    initial: {leg:"arc"},
    question: "Distance measuring equipment (DME) shows how far you are from a ground antenna. How could its speed readout show zero while you’re flying at 100 kt over the ground?",
    why: "By flying a level circle around the antenna. The speed readout uses the change in distance from the antenna, and on that circle the distance stays constant.",
    change: "You fly directly over a DME antenna, 3,038 ft above it. With about 6,076 ft in a nautical mile, what distance should you expect?",
    answer: "About 0.5 NM. The horizontal component has gone to zero. The vertical one remains.",
    find: "DME groundspeed,slant range,DME arc,time to station,distance measuring equipment",
    source: "PHAK 16 · AIM 1-1-7",
  },
  "vor": {
    question: "You’re on the 004° radial with 360° selected, and the needle is two dots left. If you turn the airplane in place, what happens to the needle?",
    why: "Nothing. A VOR receiver shows your position relative to the selected course, whatever your heading. Reverse the selected course instead and the needle moves to the other side and the TO/FROM flag flips.",
    change: "You intercept a VOR course at the same angle and groundspeed on two flights. On which flight will the needle move faster, 5 NM from the station or 30 NM away?",
    answer: "At 5 NM. Each dot covers the same angle, but the spokes are closer together near the station. You cross the gap between them in less time.",
    find: "CDI sensitivity,reverse sensing,intercept a radial,VOR receiver check,TO FROM flag,course deviation indicator,omni bearing selector",
    source: "PHAK 16 · IFH 9 · AIM 1-1-3",
  },
  "vor/2": {
    lessonStart: true,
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
    why: "They measure from different starting points. The fixed card on this automatic direction finder (ADF) starts at the nose. The radio magnetic indicator (RMI) uses magnetic north. Add 30° right to your heading of 070° and you get the same beacon at 100° magnetic.",
    change: "Heading 350°, the beacon is 30° to the right. What should the synchronized RMI read?",
    answer: "020° magnetic. Add 30° to 350° and subtract 360° as you pass north. The fixed card still reads 030° relative.",
    find: "relative bearing,magnetic bearing to station,automatic direction finder,NDB homing,radio magnetic indicator",
    source: "PHAK 16 · IFH 9 · AIM 1-1-2",
  },
  "fp": {
    initial: 2,
    question: "You’re airborne and talking to ATC. You filed a VFR flight plan without automatic activation. Has the search and rescue clock started?",
    why: "No. The plan is still only a proposal until you activate it with Flight Service or your filing service. Radar contact and flight following don’t open it, and landing at a towered airport doesn’t close it.",
    change: "You stop at an earlier field for fuel. The flight plan is still open. What should you report?",
    answer: "Tell Flight Service where you actually landed and give the original destination so they can match the plan. Confirm it’s closed and file for the next leg.",
    find: "close a flight plan,activate VFR flight plan,flight following,search and rescue,ICAO 7233-4,amend ETA,assumed departure",
    source: "AIM 5-1-5, 5-1-14 and 6-2-6",
  },
  "plan": {
    lessonStart: true,
    initial: {leg:1},
    question: "Your log puts the bridge about seven minutes after the lake. Several roads cross your route. How will you know you’ve reached the right one?",
    why: "Look for the place where the highway crosses the river, and compare the time with your log. A crossing pins down two features at once. The road, the river and the expected time back each other up in a way a single stretch of pavement can’t.",
    change: "The lake was hard to pick out and the expected bridge time passes with no crossing. What now?",
    answer: "The second missing clue weakens the position estimate. Verify the last fix, heading and time, protect the terrain and airspace margins and ask for help early.",
    find: "pilotage vs dead reckoning,visual checkpoints,bracketing,nav log,course line,route planning,off course correction,1 in 60 rule",
    source: "PHAK 16",
  },
  "plan/2": {
    initial: {independent:true},
    question: "Why can a late checkpoint change the fuel decision even if the engine sounds normal?",
    why: "The engine burns fuel by the hour, and a slower groundspeed means more hours. Use the actual time and remaining fuel to update the plan.",
    change: "You held the new groundspeed on one leg. What do you do with that number after a 90° course change?",
    answer: "Recompute for the new course. The same wind can be a crosswind on one leg and a headwind on the next. Compare the arrival estimate with your fuel target.",
    find: "ETA revision,actual checkpoint time,groundspeed,fuel burn,fuel stop,remaining fuel,diversion",
    source: "PHAK 16 · 14 CFR 91.151",
  },
  "plan/3": {
    question: "At 110 kt true airspeed in a 20 kt wind from the north, you fly 30 NM north to the lake in 20 minutes. How long will the next 30 NM take if you turn east?",
    why: "About 16.6 minutes. The headwind becomes a crosswind. The airplane needs a 20 kt component toward the north, which leaves about 108.2 kt eastward. The leg takes 30 ÷ 108.2 × 60 minutes.",
    change: "You fly 30 NM north, then 30 NM east at constant true airspeed. With wind from the east throughout, which leg takes longer, and why?",
    answer: "The eastbound leg. The crosswind on your way to the lake becomes a headwind. You’ll spend more time and fuel covering the same distance.",
    find: "groundspeed after turning,wind change at checkpoint,headwind to crosswind,turn east,update arrival time",
    source: "PHAK 16",
  },
  "calc": {
    lessonStart: true,
    initial: {mode:"speed",observed:24,elapsed:16,dist:90,gs:90,gph:8},
    question: "Your 24 NM leg took 16 minutes instead of 12. At 8 gallons per hour, how much extra fuel will the next 90 NM take if this groundspeed holds?",
    why: "Two extra gallons. You planned on 120 kt but made 90 kt, so the next 90 NM takes an hour instead of 45 minutes. That extra quarter hour at 8 gallons per hour costs 2 gallons.",
    change: "On a different flight, you have 60 NM left. How much extra fuel will you need at 90 kt instead of 120 kt if you burn 9 gallons per hour?",
    answer: "1.5 extra gallons. At 120 kt it takes 30 minutes and at 90 kt it takes 40. Ten extra minutes is one-sixth of an hour at 9 gallons per hour.",
    find: "E6B,rate arrow,flight computer,ETE,decimal hours,nautical to statute miles,groundspeed,day night VFR fuel reserves,usable gallons",
    source: "PHAK 16 · 14 CFR 91.151",
  },
  "wind": {
    initial: {crab:false},
    question: "The airplane’s nose points 076°, but its track over the ground is 090°. How can both be true?",
    why: "The pilot is crabbing into a wind from the northeast. The nose shows motion through the air, and that air is moving southwest. Pointing about 14° left of east cancels the southward drift. The same wind cuts groundspeed from 120 to about 88 knots.",
    change: "Keep 120 kt true airspeed and change the wind to a direct crosswind from 360° at 40 kt. Can groundspeed still equal 120 kt while tracking east?",
    answer: "No. Part of the airspeed now cancels the sideways wind. The eastward component is about 113 kt even with no headwind component.",
    find: "wind triangle,course vs heading vs track,drift angle,wind correction angle,WCA,crab,ground speed,groundspeed",
    source: "PHAK 16",
  },
  "wind/3": {
    question: "Imagine a balloon drifting from your starting point E to point W in an hour. Why measure your airplane’s travel through the air from W?",
    why: "W is where the air itself ends up after an hour. The airplane moves with that air and also flies 120 NM through it. Measure those miles from W to P, your final position. Measure from E to P for the distance over the ground.",
    change: "At 120 kt true airspeed, a wind from 045° at 40 kt calls for 14° of left correction to track east. If the wind switches to 225° at 40 kt, how does the correction change?",
    answer: "The crosswind has the same strength but pushes the other way. Correct about 14° right instead of left. With a tailwind component, your groundspeed rises from about 88 to 145 knots.",
    find: "draw a wind triangle,wind triangle step by step,wind vector,plot true course,E to W,airspeed line,plotting wind,headwind and tailwind,wind from vs wind to,wind triangle step 1,wind triangle step 2,wind triangle step 3,wind triangle step 4",
    source: "PHAK 16-14–15",
  },
  "wind/2": {
    question: "For a 090° magnetic heading, one airplane’s compass card says steer 087°, the other 094°. Why might the two readings differ?",
    why: "Each airplane has its own deviation. Metal and electrical equipment deflect each compass differently. To fly 090° magnetic, these cards say to steer 087° on compass A and 094° on compass B.",
    change: "You change airports and the variation goes from 8° west to 8° east. What happens to a heading of 076° true?",
    answer: "084° magnetic becomes 068° magnetic. Now check the airplane’s deviation card for that new heading.",
    find: "TVMDC,true to magnetic,compass correction card,magnetic deviation,isogonic line,agonic line,east is least west is best",
    source: "PHAK 8, 16",
  },
  "latlong": {
    question: "Near 60° north, how do 18 minutes of latitude and 18 minutes of longitude compare in distance?",
    why: "The 18 minutes of latitude cover about 18 NM and the 18 minutes of longitude only about 9 NM. One minute of latitude is about one nautical mile anywhere. The meridians that run from pole to pole get closer together away from the equator.",
    change: "If you keep the longitude span at 18′ and move the leg to the equator, what happens?",
    answer: "The meridians spread farther apart. At the equator the same east–west span covers about 18 NM.",
    find: "longitude tick marks,meridian convergence,chart ruler,minute of latitude,nautical mile,parallel,latitude and longitude",
    source: "PHAK 16",
  },
  "latlong/2": {
    question: "Two pilots call the same departure “Friday evening” and “Saturday morning.” How could both be right?",
    why: "One is using local time and the other UTC. A 2130 Friday departure on Eastern daylight time becomes 0130Z Saturday, so match the date as well as the hour on the weather product.",
    change: "Instead, you leave at 2130 Friday on Eastern standard time. What date and time is that in UTC?",
    answer: "Add five hours for EST. The UTC departure moves to 0230Z Saturday. Flying west into another time zone won’t change that UTC departure time.",
    find: "time zones,Zulu conversion,UTC offset,daylight saving,local time,midnight date rollover,EDT EST CDT CST MST MDT PST PDT",
    source: "PHAK 16",
  },
  "charts": {
    initial: {tac:true},
    question: "The same route measures two inches on a sectional and four on a terminal area chart. How can you check the distance on each one?",
    why: "Measure the route against the scale bar printed on each chart. At 1:250,000, the same ground takes twice the paper length as at 1:500,000, so both measurements give the same distance.",
    change: "One inch on a printed sectional represents about 6.86 NM. Does that still hold if you zoom in on a screenshot?",
    answer: "Use the scale bar that grew with the chart or minutes of latitude. A ruler alone can’t tell how much the screen image grew.",
    find: "sectional scale,TAC,chart scale bar,terminal area chart,map distance,chart currency",
    source: "PHAK 16 · FAA Chart Users' Guide",
  },
  "charts/2": {
    initial: {feature:"Eastbound · obstacle"},
    question: "A chart labels a tower east of Coeur d’Alene 3888 (216). Why does this 216 ft tower matter on a route at 4,000 ft MSL?",
    why: "Its top is only 112 ft below you. The 216 in parentheses is the tower’s height above ground. The first number, 3,888 ft MSL, includes the high ground underneath, leaving no room for errors or turbulence.",
    change: "A sectional quadrant shows a large blue 6 with a small 6. Does that make 6,600 ft a safe cruising altitude?",
    answer: "That figure describes the quadrant’s high terrain or obstacles with allowances. Evaluate the entire route, choose your own clearance and check current information before selecting an altitude.",
    find: "read a sectional,MEA vs MEF,maximum elevation figure,airport data block,RP,CTAF,obstacles,antenna,chart legend,airport lighting,ground elevation",
    source: "FAA Chart Users' Guide · PHAK 16",
  },
};
