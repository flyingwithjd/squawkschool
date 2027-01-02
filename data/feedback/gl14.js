import rev from "../lessons/rev/gl14.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl14-01": {
    "1:250,000": "An inch on a terminal area chart covers about 3.43 NM. The sectional fits twice that distance into the same inch, so double 250,000 to get 500,000.",
    "1:1,000,000": "One million inches on the ground is about 13.7 NM. The sectional covers half that distance per printed inch, so its scale is 1:500,000.",
    "1:125,000": "At 1:125,000 you’d need about four inches to plot 6.86 NM. Fit that leg into one inch and each inch now represents four times as much ground, or 500,000 inches."
  },
  "gl14-02": {
    "About 6.9 NM": "About 6.9 NM spans a full inch on an original sectional. Your checkpoint sits half that far from the line. Halve 6.86 NM to get about 3.4 NM. On a resized chart, use its scale bar.",
    "About 1.7 NM": "Half an inch would be about 1.7 NM on a terminal area chart. A sectional covers twice the ground per inch, so the same half inch spans about 3.4 NM."
  },
  "gl14-03": {
    "Once a year": "Several editions of a sectional come out in a year. Eight weeks is already a full 56-day cycle. Check the next effective date on the cover before using this copy.",
    "Every 28 days": "Twenty-eight days gets you halfway through a sectional’s eight-week cycle. Use the edition effective for your flight and check NOTAMs for changes between the 56-day updates.",
    "Every six months": "You may see a six-month interval in older books. The FAA moved sectionals to a 56-day schedule, so check for the replacement now."
  },
  "gl14-04": {
    "Treat 4,500 ft MSL as a guaranteed safe altitude": "The figure accounts for known high points and possible charting errors. A new tower could still be missing. Check for changes and plan a safe margin above 4,500 ft MSL.",
    "Add 4,500 ft to local terrain elevation": "Terrain elevation is already part of the figure. Read the 4 as thousands and the 5 as hundreds above sea level. Start planning your clearance from 4,500 ft MSL."
  },
  "gl14-05": {
    "Sectional aeronautical charts": "The FAA still issues sectionals for visual navigation. It retired the World Aeronautical Chart, which fit twice as many miles into each inch as a sectional.",
    "Terminal area charts": "Look for a current terminal area chart when you need more detail near a busy Class B airport. The discontinued World Aeronautical Chart covered much more ground per inch.",
    "Chart Supplements": "You can still look up runway widths, fuel and lighting in the Chart Supplement. The FAA ended publication of its 1:1,000,000 World Aeronautical Chart series."
  },
  "gl14-06": {
    "They run north and south and locate you east or west": "Those are meridians of longitude. To picture a parallel of latitude, start at the equator and move north. Each new parallel circles east and west at a greater north latitude.",
    "They connect points with equal magnetic variation": "Equal magnetic variation defines an isogonic line. Follow a parallel east or west and you keep the same angular distance north or south of the equator. That’s your latitude."
  },
  "gl14-07": {
    "Midpoint variation cancels the difference between true and magnetic": "A meridian gives you true north. The meridians at either end can make slightly different angles with your course because they converge. Use the middle one for a representative angle, then apply variation for magnetic course.",
    "The sectional scale is correct only midway along a leg": "The plotter is measuring direction here. Follow two meridians toward the pole and they draw closer together. Measuring clockwise from one near the middle gives a better estimate of true course for the whole leg."
  },
  "gl14-08": {
    "0800Z": "Subtracting six hours would convert 1400Z to Central Standard Time. This departure starts on the local clock. UTC is six hours ahead, so 1400 local becomes 2000Z.",
    "1900Z": "A 1900Z departure would fit 1400 Central daylight time. Check the word “standard” here. The gap widens to six hours, putting departure at 2000Z.",
    "2100Z": "Seven hours is the Mountain standard time offset. For Central standard time, count six hours ahead from 1400 to get 2000Z."
  },
  "gl14-09": {
    "0900 and 1000": "The eastern airport would need an offset of UTC−5 to show 1000. Its published offset is UTC−6, so its clock reads 0900 just like the western airport’s.",
    "0800 and 0900": "An 0800 reading at the western airport would put it seven hours behind UTC. Use the listed six-hour difference at both ends. Each local clock reads 0900.",
    "0800 and 1000": "Fifteen degrees describes how far Earth turns in an hour. Civil time boundaries can bend. Both airports list UTC−6 today, so subtract six from 1500Z at each one to get 0900."
  },
  "gl14-10": {
    "104° and 152 knots": "Wind from 045° blows southwest. A 104° heading adds to the southward drift. Aim 14° left of east at 076°. Subtract the 28.3 kt headwind from the 116.6 kt eastward component to get about 88 kt.",
    "090° and 80 knots": "Subtracting all 40 kt would fit a direct headwind. This wind also pushes you south at about 28 kt. Aim 14° left to 076° to hold the line. The eastward speed falls to about 88 kt.",
    "045° and 120 knots": "Pointing straight into this wind would take you northeast. You need just enough northward speed to cancel 28.3 kt of drift. Heading 076° leaves 116.6 kt eastward through the air, about 88 kt after the headwind."
  },
  "gl14-11": {
    "164° true": "Trace a turn from 170° to 164° on a compass rose. That’s six degrees left. For a right correction, count six degrees clockwise from 170° to 176° true.",
    "170° true": "The 170° line is the path you want over the ground. Pointing along that line would let the wind push you left. Aim six degrees right at 176° true.",
    "186° true": "Due south is still ten degrees to the right of 170°. A six-degree correction leaves you four degrees short of south at 176° true."
  },
  "gl14-12": {
    "Deviation → wind correction → variation": "Deviation depends on the heading you’ll fly. First find the true heading that counters drift, then apply variation. Now you have a magnetic heading to look up on the compass correction card.",
    "Wind correction → deviation → variation": "The wind correction gets you to true heading. The FOR entry on a compass correction card takes a magnetic heading, so apply variation before checking the card for deviation.",
    "Variation → deviation → wind correction": "A crosswind can change which entry you need on the correction card. Work out the true heading for that wind, convert it to magnetic with variation, then use the card."
  },
  "gl14-13": {
    "262°": "Adding 12° would work for west variation. For east variation, the magnetic starting point is already 12° clockwise from true north. Subtract 12° from 250° to get 238°.",
    "250°": "The nose stays pointed the same way as you change references. Start measuring from magnetic north, 12° farther clockwise, and the same 250° true heading reads 238° magnetic.",
    "232°": "Check the gap between the two headings. From 250° to 232° is an 18° change. East variation calls for just 12° less here, giving 238° magnetic."
  },
  "gl14-14": {
    "27 minutes": "Adding 27 minutes to 18 gives 45 minutes, the night VFR minimum for an airplane. By day, the 30-minute minimum leaves a 12-minute gap in this plan.",
    "2 minutes": "Two extra minutes would give you 20, the rotorcraft reserve. This is a daytime airplane trip. Subtract the 18 minutes already planned from 30 to get 12 more minutes.",
    "42 minutes": "An extra 42 minutes would give you an hour of reserve. You may choose that margin. The daytime airplane minimum is 30 minutes at normal cruise, so you’re 12 minutes short."
  },
  "gl14-15": {
    "75 minutes and 11.25 gallons": "A leg shorter than 100 NM takes less than an hour at 100 kt. The fraction 75 ÷ 100 is 0.75 hour, or 45 minutes. Multiply 9 gal/h by 0.75 for 6.75 gallons before other phases and reserve.",
    "75 minutes and 6.75 gallons": "The 6.75 gallons fit three quarters of an hour at 9 gal/h. That agrees with 75 NM at 100 kt. Convert 0.75 hour to clock time by multiplying by 60, giving 45 minutes.",
    "45 minutes and 11.25 gallons": "Forty-five minutes is less than an hour, so this leg must burn less than 9 gallons. Use 45 ÷ 60 = 0.75 hour. At 9 gal/h the leg takes 6.75 gallons. Plan climb and reserve separately."
  },
  "gl14-16": {
    "Dead reckoning": "Dead reckoning uses your last fix, heading, speed, wind and time to predict where the lake should appear. Matching its shoreline and the town to your chart checks that prediction by pilotage.",
    "Radio navigation": "A bearing from an identified VOR would give you a radio navigation clue. Here the shapes and relative positions of two visible landmarks establish your location. That’s pilotage.",
    "Area navigation": "Area navigation equipment can guide you between waypoints. Even with that equipment on board, comparing the shoreline and town you see with their charted positions is a separate check called pilotage."
  },
  "gl14-17": {
    "Turn toward a similar town off the planned track": "A look-alike town could pull you off a sound course. While the route remains safe, hold your heading and check for the river crossing in two minutes. Ask for help early if the clues disagree.",
    "Circle over the first cluster of buildings until its shape matches": "Circling costs fuel and changes the timing from your last fix. With a clear route and a solid fix, keep the planned heading and time the river crossing. If it’s missing too, protect clearance and seek help promptly."
  },
  "gl14-18": {
    "A single road crossing open pasture": "Once you find the road, how far along it are you? A highway crossing a distinctive river bend gives you a specific spot to match to the chart.",
    "A lone barn beside a straight road": "You may spot several barns beside similar roads on the way. Check how the highway cuts across the river bend and whether you reach that crossing when expected.",
    "A cluster of fields with one tree line": "Field patterns can change with the season. The river’s curve gives you a shape to match, and the highway crossing tells you where on that curve to look."
  },
  "gl14-19": {
    "The top number omits the antenna height": "The upper number already gives the top in feet MSL. The hazard extends sideways too. Nearly invisible guy wires can run from the mast to anchors well away from its base.",
    "The tallest antenna is always unlighted": "Even a clearly lighted mast can have guy wires you can barely see. Allow at least 500 ft above the tallest when crossing the group and observe any higher minimums.",
    "Class G always begins at that height": "An antenna’s height doesn’t set the airspace boundary. The 500 ft recommendation helps keep you above thin support wires that can disappear against the ground."
  },
  "gl14-20": {
    "1620Z": "1620Z is the arrival time on file. With no word from you, routine search procedures normally begin half an hour later, around 1650Z. Close the plan on arrival and call right away if in trouble.",
    "1720Z": "1720Z allows a full hour after the filed arrival time. Routine search action normally starts after 30 minutes, around 1650Z here. Keep Flight Service updated on delays and close the plan promptly when you land."
  },
  "gl14-21": {
    "The controller who clears you": "The tower cleared you to use the runway. Once safely airborne, activate your VFR plan with Flight Service by radio or electronically and confirm it shows active.",
    "The controller who assigns a radar code": "A squawk code helps ATC identify you on radar. You can be receiving flight following with your VFR plan still unopened. Activate it separately with Flight Service."
  },
  "gl14-22": {
    "Usable gallons": "The same usable gallons can keep two different airplanes airborne for very different times. Use the airplane’s fuel consumption to work out endurance, then enter hours and minutes after E/ in Item 19.",
    "Fuel weight in pounds": "Pounds help you check weight and balance. Searchers need to know how long you could stay airborne. Express the fuel aboard as endurance, using hours and minutes in Item 19.",
    "Nautical miles of range": "A headwind can shorten your range without changing how long the fuel lasts at the same power and fuel flow. Report that duration as endurance. On the form, write E/0310 for three hours ten minutes."
  },
  "gl14-23": {
    "Use Form 7233-1, the domestic format": "The trip stays inside the United States, but the form called “International Flight Plan” also covers ordinary domestic VFR trips. Select FAA Form 7233-4 for Ohio to Indiana.",
    "Either 7233-1 or 7233-4 will work for VFR": "Form 7233-1 is limited to Defense Department users and civilians filing coded routes called stereo routes. This ordinary civilian trip uses the ICAO form, 7233-4."
  },
  "gl14-24": {
    "The bearing from you to the station": "From your airplane, the station lies west along the 270° course. Name the radial by looking the other way, from the station out to your airplane. You’re east of it on the 090° radial.",
    "The heading needed to reach the station": "Heading is where you point the nose, which may change with wind. Draw a line east from the station to your position. That’s the 090° radial even while your track back to the station is 270°.",
    "The course selected on the receiver": "You could select 270° to track inbound and still be on the 090° radial. The selector sets a course to compare with your position. The radial names your direction from the station."
  },
  "gl14-25": {
    "Use the database name to confirm which station you’re receiving": "A database can supply the name for a frequency even if the transmitter is off. With no decoder, listen for the correct Morse or recorded VOR voice ID before use. Otherwise choose another navigation source.",
    "Use the signal once you’ve centered the needle with a TO flag": "A needle can center even while a VOR under maintenance transmits without its identifier. Before trusting that course, verify the transmitted Morse or recorded VOR voice ID. Otherwise use another navigation source."
  },
  "gl14-26": {
    "South": "From south of the station, a centered 360° course would take you TO it. Here the flag reads FROM. Trace 360° outward from the station to put the airplane north.",
    "West": "West would give a centered 270° FROM. With the needle centered and FROM showing, read the selected number as the radial. Your 360° line runs north from the station.",
    "East": "An airplane due east could center 090° FROM. Start at the station and follow the selected 360° line outward instead. It leads north, regardless of where the airplane’s nose points."
  },
  "gl14-27": {
    "Turn slightly right to regain the course": "Facing north with 360° selected gives normal sensing. The needle is left because the course is west of you. A right turn widens the gap. Turn slightly left, then correct for drift as you regain the line.",
    "Adjust the OBS to center the needle": "Turning the selector could center the needle by choosing a different radial. Keep 360° selected. Since you’re facing that way, a small turn left toward the needle brings you back to the desired course.",
    "Hold north until the flag changes": "The flag should keep showing FROM as you fly outbound. It can stay there while you drift miles sideways. Facing the selected course, turn slightly left toward the needle and adjust for wind as it centers."
  },
  "gl14-28": {
    "180° FROM or 360° TO": "Check the flags as well as the numbers. The test signal puts you on the north radial. North is 360° FROM the station, so south is 180° TO it.",
    "090° FROM or 270° TO": "This pair would center if you were east of an ordinary VOR. The test facility simulates a position due north instead, giving 360° FROM or 180° TO.",
    "270° FROM or 090° TO": "A centered 090° TO would put the station east of you. On the test signal, picture the station due south. Select 180° TO or the reciprocal, 360° FROM."
  },
  "gl14-29": {
    "±4°": "Four degrees is the limit at a designated ground checkpoint. Over the published airborne checkpoint, compare the indicated bearing with the published one and allow up to six degrees either way.",
    "±2°": "Two degrees of error would pass this check with room to spare. If the published bearing were 090°, readings from 084° through 096° would meet the six-degree limit.",
    "±10°": "Ten degrees can move a conventional VOR needle all the way to the last dot. That display scale would be too generous for this check. The airborne tolerance is ±6°."
  },
  "gl14-30": {
    "5°": "At five degrees per dot you’d need 25° to reach the edge. This VOR scale covers about 10° from center to edge, so each of the five dots represents about 2°.",
    "1°": "One degree of course error moves the needle about half a dot. Picture the 004° radial with 360° selected. Four degrees of error gives two dots of deflection.",
    "10°": "Ten degrees takes the needle from the center all the way to the fifth dot. Divide that span by five to get about 2° per dot."
  },
  "gl14-31": {
    "The OBS is set to the reciprocal": "Selecting the reciprocal can reverse the TO/FROM indication while you still receive the station. Descending behind the ridge can block the signal itself. Use another reliable navigation source.",
    "The new heading changes the radial": "The radial depends on where you are relative to the station. Turning the nose alone leaves it unchanged. Dropping below the ridge can put terrain across the VOR signal path.",
    "The receiver has reached a 40 NM limit": "The 40 NM figure applies to some VOR service volumes. Reception also depends on altitude and terrain. Descending behind the ridge can break line of sight to the station 60 NM away."
  },
  "gl14-32": {
    "0 NM": "Your chart distance is zero directly overhead. The DME measures the straight line from airplane to antenna. That line is now vertical, and its 6,076 ft length is about 1 NM.",
    "6 NM": "Six nautical miles directly overhead would mean over 36,000 ft of vertical separation. Each nautical mile is about 6,076 ft. You’re just one such mile above the antenna.",
    "0.1 NM": "A tenth of a nautical mile would be about 608 ft. You’re ten times that high above the antenna. With no horizontal separation left, that height alone gives a DME reading near 1 NM."
  },
  "gl14-33": {
    "The date of the chart revision": "You can check the chart’s effective date separately. RAIM tests whether the satellite measurements agree well enough to trust the position. Without that check, compare the display with independent landmarks.",
    "The name of the selected fix": "The waypoint name can stay visible even when the receiver can’t check your position. RAIM looks for inconsistent satellite measurements. Verify the fix you selected and cross-check where you actually are.",
    "The intended cruise altitude": "The altitude you plan to fly is a separate decision. RAIM uses extra information to catch suspect satellite data. With that check unavailable, verify your position another way."
  },
  "gl14-34": {
    "Victor Papa Alfa Bravo Charlie": "Spelling the code still gives ATC a database identifier. Use VPABC for GPS entry or a VFR flight plan. On the radio use the charted name of the visual checkpoint, Quarry.",
    "The GPS waypoint east of town": "Several points could be east of town. Quarry gives ATC and other pilots the same charted landmark to look for. Keep the five-letter code for flight planning and receiver entry."
  },
  "gl14-35": {
    "A way to calibrate the GPS altitude": "The lake and highway show where you are on the map. Their positions can reveal a wrong turn or waypoint. They provide no GPS altitude calibration. Use the properly set aircraft altimeter for altitude.",
    "A way to confirm receiver integrity": "A receiver can pass its integrity checks and still guide you to a different waypoint than you intended. Matching the lake and highway to the chart gives you an independent check on position and route."
  },
  "gl14-36": {
    "When a cloud deck is lowering and hides the terrain ahead": "A lowering ceiling can close off the climb and hide rising terrain. Keep control, protect terrain clearance and stay in visual conditions. Ask ATC for help early. Climb for better reception only with safe, legal room.",
    "When the overlying airspace class is still unknown": "A climb could improve radio range and also take you into airspace with entry requirements. Keep flying safely, ask ATC for help now and check airspace, weather, terrain and fuel before deciding to climb."
  },
  "gl14-37": {
    "A Flight Service briefer": "Flight Service can help with weather and flight plans. For headings based on radar, call Approach now. Say you’re unsure of position, describe your conditions and ask for vectors you can follow under VFR.",
    "The nearest airport manager": "An airport manager may know the local landmarks. Approach has the radar picture needed to offer vectors. Give your altitude and conditions and speak up if a heading looks unsafe."
  },
  "gl14-38": {
    "You’re released. Rock your wings and continue.": "Rocking your wings acknowledges the signal. Follow the jet through the slow level turn. For release, look for an abrupt climbing breakaway of at least 90° clear of your path.",
    "Land here. Begin a descent toward the jet.": "For a landing signal, look for the jet to circle the field, lower its gear and pass over the runway in the landing direction. Here, acknowledge by rocking your wings and follow the level turn.",
    "Remain in place. Enter a holding pattern.": "The jet is showing you the heading to follow. Rock your wings, follow the slow level turn and try to reach the interceptor or ATC on 121.5 MHz."
  },
  "gl14-39": {
    "Go to North Field because it is nearest": "North Field saves 6 NM on the chart, but the ridge is in cloud. You have fuel for Valley. Check terrain, airspace and traffic along that clear route before turning.",
    "Keep heading for the closed field while calculating an exact ETA": "Every minute toward the closed field uses fuel. Check the route to Valley, turn when safe and note where and when you turn. Refine the arrival estimate as workload allows."
  },
  "gl14-40": {
    "Heading corrected for wind drift": "The pencil follows the route over the ground. Read the VOR rose in the direction of travel for an approximate magnetic course. You still need to allow for wind to get a heading to steer.",
    "True course before applying variation": "To measure true course you’d use a meridian. The VOR rose uses the station’s magnetic reference, so the pencil gives an approximate magnetic course. Local variation may have changed since the station was aligned."
  },
  "gl14c-01": {
    "A 1:500,000 sectional chart": "Two checkpoints an inch apart on an original sectional are two inches apart on the terminal area chart. That extra space helps you plot a route around the Class B shelves.",
    "A 1:1,000,000 world chart": "The discontinued World Aeronautical Chart squeezed four times as many miles into each inch. A terminal area chart spreads those miles out, giving you room to mark checkpoints near busy airspace.",
    "A 1:500,000 chart with a later date": "The date tells you when to use the chart. The scale tells you how much plotting room you get. A current 1:250,000 terminal area chart doubles the spacing between checkpoints compared with a sectional."
  },
  "gl14c-02": {
    "Blue guarantees the tower is operating": "A part-time tower gets the same blue symbol as a full-time one. Look for a star beside the tower frequency and check the hours, airspace and CTAF for your arrival.",
    "Blue shows the airport has fuel at night": "The blue ink tells you the field has a tower. Look for ticks around the symbol for fuel, then confirm the grade and whether you can get it at night.",
    "Blue means the airport has runway lights": "The airport stays blue after the tower closes for the day. Check the lighting entry next to the field elevation to find out about runway edge lights."
  },
  "gl14c-03": {
    "The publication date of the next sectional": "A closure can start and end before the next chart comes out. Check the airport’s NOTAMs now and compare the closure times with your planned arrival.",
    "The airport’s runway length code": "The length code describes the longest active runway when charted. A crew could close it for work this morning. Check current NOTAMs for the runway number and closure period.",
    "The most recent printed TAC alone": "A terminal area chart shows finer detail but shares the sectional’s 56-day cycle. This morning’s change can reach you through an airport NOTAM while both charts still look current."
  },
  "gl14c-04": {
    "Degrees of latitude along a meridian": "A whole degree of latitude spans about 60 NM. Follow a north–south meridian and use the small one-minute latitude divisions. Each of those covers about one nautical mile.",
    "Minutes of longitude along any parallel": "At the equator a minute of longitude is close to a nautical mile. Toward either pole, meridians converge and those intervals shrink. For distance, count minutes of latitude along a nearby meridian, about 1 NM each.",
    "Degrees on the nearest compass rose": "The compass rose measures angles. To measure a leg, mark both ends on a strip of paper. Lay the strip along a nearby meridian. Each minute of latitude between your marks represents about 1 NM."
  },
  "gl14c-05": {
    "Parallels that circle east to west": "Your finger stays on one parallel as you trace the westbound route. Each north–south line it crosses is a meridian marking a different longitude.",
    "Lines of equal magnetic variation only": "An isogonic line connects places with equal magnetic variation. It might cross your route, but the regular lines you cross as longitude changes are the meridians joining the poles."
  },
  "gl14c-06": {
    "2315Z Monday": "Changing a local clock westbound can make it look earlier. Your log stays on Zulu time. Ten minutes after 2350Z brings you to midnight. The remaining 15 put you at 0015Z Tuesday.",
    "2315Z Tuesday": "2315Z Tuesday would put you almost a day past the checkpoint. Keep both entries in UTC. The 25-minute leg crosses midnight by just 15 minutes, so enter 0015Z Tuesday.",
    "0015Z Monday": "0015Z is the right time of day. On Monday it would be before the 2350Z checkpoint. Advance the date when the first ten minutes take you through midnight. Arrival is 0015Z Tuesday."
  },
  "gl14c-07": {
    "0900 Saturday": "Adding seven hours puts the local clock ahead of UTC. Mountain standard time runs behind it. Count back seven hours from 0200Z Saturday to 1900 Friday.",
    "1900 Saturday": "The clock reading fits. Check the date by adding seven hours back. Starting at 1900 Saturday would give 0200Z Sunday, so this forecast starts Friday evening at 1900 local.",
    "0900 Friday": "Try counting back in two steps. From 0200Z Saturday, two hours take you to midnight. Five more take you to 1900 Friday, still in the evening."
  },
  "gl14c-08": {
    "Compass north is 7° east of magnetic north": "Nearby equipment can pull a compass away from magnetic north. That’s deviation. The chart line shows variation at this location, with magnetic north 7° east of true north.",
    "True north is 7° east of magnetic north": "Start at true north on a chart meridian. The E tells you which way to draw the magnetic north arrow. Place it 7° to the right of that meridian."
  },
  "gl14c-09": {
    "100°": "A 100° magnetic course would fit 10° west variation. Here the magnetic north arrow leans east toward your course line, leaving just 80° between them.",
    "090°": "Due east measures 090° from true north. Magnetic north is already 10° along that clockwise arc, so the same course measures 080° magnetic.",
    "270°": "Turning 090° into 270° reverses direction on the same compass rose. Keep the route pointing east and change only the north reference. Subtract 10° to get 080° magnetic."
  },
  "gl14c-10": {
    "082°": "An 082° reading would take you two degrees below 084°. The card calls for a reading two degrees higher. Follow STEER directly and hold 086° on the compass.",
    "084°": "Read FOR as the magnetic heading you want. Now move across to STEER for what you should see in the compass window. In this airplane that’s 086°.",
    "088°": "The difference between 084° and 086° already accounts for deviation. Adding two more degrees would apply the correction twice. Stop at the printed STEER value of 086°."
  },
  "gl14c-11": {
    "Right of north": "Facing north, your right wing points east. Turning right would help the wind carry you east of course. Turn the nose left into the west wind to balance that push.",
    "Straight north": "Picture a northbound road under the airplane. With the nose straight north, the west wind carries you east of the road. Aim far enough west of north to cancel that drift."
  },
  "gl14c-12": {
    "You have reached your destination": "You could cross that river miles before reaching the airport. It marks the east side of your route. Match a bend or bridge to the chart to check for eastward drift.",
    "You may have drifted west of course": "Westward drift would bring the railway closer. The river lies on the east side, so seeing it underneath suggests eastward drift. Confirm the river’s identity before correcting.",
    "The flight is following the planned line": "On the planned line you’d have the railway on one side and the river on the other. If that’s your river below, you may be east of course. Check against another feature."
  },
  "gl14c-13": {
    "Visual pilotage": "Spotting the starting checkpoint may have taken pilotage. Predicting the next position from speed, direction and 12 minutes of flight is dead reckoning. Use pilotage again to check that prediction.",
    "Radio navigation": "A VOR radial could help check the estimate. Here you combine heading, airspeed and wind to find track and groundspeed, then project 12 minutes ahead. That’s dead reckoning.",
    "Radar navigation": "Radar could show a controller where you are. Dead reckoning predicts where you’ll be. At 90 kt groundspeed, for example, you’d mark a point 18 NM along your expected track after 12 minutes."
  },
  "gl14c-14": {
    "Subtract the same 15 kt from every leg of the trip": "A headwind on this leg could blow across your next one. Check what caused the 15 kt shortfall, then work out groundspeed, time and fuel for each new course.",
    "Keep the old estimates if engine RPM has held steady": "Even at the same RPM, a headwind can cost you miles each hour. If 75 kt holds, 30 NM takes 24 minutes instead of 20. Check what that does to your fuel margin.",
    "Change just the time in the first checkpoint row": "Changing the first row records what happened. Now ask whether the same conditions lie ahead. Start from the actual crossing time and check the wind, timing and fuel for each remaining leg."
  },
  "gl14c-15": {
    "It is exactly 10°": "Five dots times 2° gives 10° at full scale. The needle has no more room to move. A 12° error could look the same, so all you know is at least 10°.",
    "It must be under 10°": "An error of 8° would move the needle four dots. Reaching the fifth at 2° per dot takes 10°. Beyond that, the needle stays against the limit."
  },
  "gl14c-16": {
    "Altitude and vertical speed": "The altimeter and vertical speed indicator help you follow a climb. On the HSI, read heading at the top and check how far the deviation bar has moved from center.",
    "Bank angle and heading": "You can read heading at the top of the HSI. Look at the attitude indicator for bank. The middle section of the HSI’s course arrow moves sideways to show course deviation.",
    "Turn rate and coordination": "For those two clues, look at a turn coordinator and its ball. The HSI puts a course deviation bar on a rotating heading card so you can picture your airplane relative to the course."
  },
  "gl14c-17": {
    "Fly parallel until the needle moves to the center": "A parallel ground track keeps the same sideways gap even if the needle moves as range changes. Aim to converge on the line, then turn to track it as the needle centers.",
    "Twist the OBS to center the needle and hold heading": "Twisting the OBS can put the selected line through your present position. You still need to fly to the intended line. Keep that course selected and turn to intercept it.",
    "Keep the intercept angle through station passage": "The intercept angle brings you toward the line. Keep it too long and you’ll cross to the other side. Start the turn as the needle approaches center, allowing for wind."
  },
  "gl14c-18": {
    "1.0 NM": "The chart gives you the horizontal nautical mile. The 6,076 ft of height adds another nautical mile vertically. DME measures the diagonal of that right triangle, so the range is about 1.4 NM.",
    "2.0 NM": "Two nautical miles would take you 1 NM across and then 1 NM down. The DME signal takes the direct path. The diagonal across that square measures about 1.4 NM.",
    "0.7 NM": "The slant range must be longer than the 1 NM horizontal distance. The 6,076 ft height adds a second 1 NM leg at right angles. The diagonal is the square root of 2, about 1.4 NM."
  },
  "gl14c-20": {
    "With two headings from the compass": "Two compass headings describe ways to point the nose. To mark one fixed spot on a chart, draw a radial from the station and measure the selected distance along it.",
    "With a signal from a satellite pair": "This early RNAV system used ground stations. The VOR radial gave the direction from the station, and the distance you entered picked the waypoint along that line.",
    "With a heading and an altitude": "Many airplanes could fly the same heading and altitude miles apart. The waypoint stays fixed because you measure both its direction and its distance from a known station."
  },
  "gl14c-21": {
    "A magenta flag and a town name alone": "A magenta flag marks a visual checkpoint. It may share a VFR waypoint, but a stand-alone waypoint has a four-point star beside a five-letter identifier beginning with VP.",
    "A blue airport circle and a VP code": "The VP prefix fits. The blue airport circle tells you there’s a control tower. Look for the four-point waypoint star with the VP identifier to find a stand-alone point.",
    "A magenta star above a runway symbol": "A star above an airport symbol marks a beacon. Check the shape and nearby label. A stand-alone VFR waypoint uses a four-point star paired with a five-letter VP identifier."
  },
  "gl14c-22": {
    "Follow me to the nearest suitable airport": "You followed the slow turn. The abrupt climb and turn away now release you. Rock your wings to acknowledge and proceed without chasing the interceptor.",
    "Land immediately at the airport below": "A landing signal includes circling the field, lowering the gear and overflying the runway. Here the interceptor breaks away clear of your path. Rock your wings to acknowledge that you may proceed.",
    "Turn back along your original route": "The 90° turn describes the interceptor’s maneuver. It gives you permission to proceed without prescribing a new heading. Rock your wings and observe any instructions still in effect."
  },
  "gl14c-23": {
    "Wait until reaching the cloud before asking for help": "Storm hazards can extend beyond the cloud, and the controller may need time to check traffic. Say you’re unable to continue on that heading and request a safe change now.",
    "Change heading without advising ATC because the flight is VFR": "ATC instructions still apply under VFR. With room to plan, explain the weather and get a new heading. If an emergency forces an immediate deviation, tell ATC as soon as possible."
  },
  "gl14c-24": {
    "1.5 inches": "Halving the denominator halves the ground covered by each inch. That means you need twice as many inches to connect the same two points. Three inches becomes six on the terminal chart.",
    "3 inches": "The trip covers the same ground. Compare the scale bars. Each inch on the sectional takes two inches on the terminal chart, so three inches of course line becomes six.",
    "12 inches": "A square on the ground would take four times the paper area. You’re measuring one length. The scale changes by a factor of two, so the 3-inch line becomes 6 inches."
  },
  "gl14c-25": {
    "Which of four runways is in use": "The ticks come as a set even at a single-runway airport. They indicate fuel. Check what grade the field offers and whether you can get it when you arrive.",
    "Which repair shop is open all night": "Those marks give you a reason to check on fuel. Repair services and overnight staffing need separate confirmation. Even the fuel pump may be unavailable at your arrival time.",
    "The four lighted runway thresholds": "Look in the airport data line for runway edge lighting. The marks around the symbol show fuel availability. Verify the type, hours and access before counting on a fuel stop."
  },
  "gl14c-26": {
    "Your VFR flight plan receipt": "Your filing receipt can confirm the trip details you sent to Flight Service. Open the navigation log to find the second checkpoint’s planned time and see how the six-minute delay affects fuel.",
    "The aircraft weight and balance record": "The weight and balance record helps you work out loading. For the delay, use the navigation log. Six extra minutes at the same fuel flow cost a tenth of an hour’s fuel.",
    "The pilot’s personal logbook": "A pilot logbook records flight experience. Find the second checkpoint in the navigation log and enter the actual time there. Use the elapsed leg time to update groundspeed and fuel."
  },
  "gl14c-27": {
    "30° left": "Thirty degrees left of 060° would put the arrow at 030°. Follow the increasing numbers clockwise from the nose to find 090° just 30° to the right.",
    "90° right": "The 090° mark sits directly off the right wing when you’re headed north. With 060° under the nose index, only 30° remain between the nose and east.",
    "90° left": "Look off the left wing on the card. Ninety degrees left of 060° gives 330°. The course arrow points to 090°, just 30° clockwise from the nose."
  },
  "gl14c-28": {
    "The course selection changes to 180°": "The 180° at the top is your new heading. The selected course stays north as the card rotates, so its arrowhead ends up beside the tail.",
    "The TO/FROM flag reverses with the heading": "Turning in place changes neither your position relative to the station nor the selected course. The flag keeps its meaning as the northbound arrow swings around toward the tail.",
    "The deviation bar centers as the turn ends": "A turn in place can’t close a sideways gap. The bar still shows the same displacement from the selected line, now drawn with its northbound arrow pointing aft."
  },
  "gl14c-29": {
    "More lateral distance off course": "The narrower scale makes the needle move farther for each mile of error. Turn that around and the same half-scale reading now means fewer miles off course.",
    "The same distance at all scales": "Suppose full scale changes from 5 NM to 1 NM on each side. Halfway to the edge used to mean 2.5 NM. Now it means just 0.5 NM.",
    "A different ground track angle": "You could fly exactly parallel to the course and still see a deflection. The needle shows sideways displacement. Half of the narrower terminal scale represents a smaller gap."
  },
  "gl14c-30": {
    "12 NM west": "A point west of the station has a 090° course back to it. A radial points outward. Trace 090° east from the station for 12 NM to place the waypoint.",
    "9 NM east": "East is the right direction. The 090° entry sets only the direction of the line. Read the distance separately and measure 12 NM out along that line.",
    "9 NM west": "Find 090° on the east side of the station’s compass rose. West would be 270°. The distance entry puts the waypoint 12 NM out on that eastward line."
  },
  "gl14c-31": {
    "VAPBC": "Read the first two letters together. VAPBC starts with VA. The P belongs immediately after V, followed by three more letters, as in VPABC.",
    "VABCP": "Count five letters, then check where the P falls. A VFR waypoint starts with VP. Putting the P at the end loses the prefix that identifies it.",
    "VPC2A": "The prefix and length fit, but the 2 makes this a mix of letters and digits. All five characters must be letters, starting with VP."
  },
  "gl14c-32": {
    "Follow it into the climbing turn": "The abrupt climbing breakaway releases you. Rock your wings and proceed. The signal to follow uses a slow level turn after the interceptor rocks its wings.",
    "Circle the nearest airport": "Circling an airport is part of a different signal the interceptor can use to indicate a landing. This climbing turn away releases you. Rock your wings and proceed.",
    "Descend to the altitude it left": "The climb helps you recognize the breakaway. It assigns you no altitude. Acknowledge the release by rocking your wings and proceed, observing any remaining ATC instructions."
  },
  "gl14m-01": {
    "Wait for the tower to send the landing time": "The tower saw you land but may have no record of your VFR plan. Close it now with Flight Service or through your filing service and verify the closure.",
    "Let it expire at the arrival time you filed": "The filed ETA tells Flight Service when to expect you. Without word from you, search procedures normally start 30 minutes later. Report your arrival and close the plan now."
  },
  "gl14m-02": {
    "Check the tablet’s automatic nearest-airport list": "The tablet uses that same position to decide which airports are nearest. Set the list aside and match the reservoir’s outline and the highway’s course to a current chart.",
    "Compare coordinates on both navigation displays": "The coordinates may match digit for digit because both screens use one receiver. Look outside for a highway bend or crossing near the reservoir and check that relationship on the chart."
  },
  "gl14-41": {
    "“Over Pine Bluff ten minutes ago, planning to turn south at Cedar Flat.”": "Pine Bluff and the time give Center a starting point. Before describing a future turn at Cedar Flat, give the heading you’ve flown since Pine Bluff, zero niner zero.",
    "“Departed for Pine Bluff ten minutes ago, heading zero niner zero now.”": "Departing for Pine Bluff leaves Center guessing whether you ever reached it. Say you were over Pine Bluff ten minutes ago and have flown heading zero niner zero since then.",
    "“Planned ten minutes from Pine Bluff to Cedar Flat, then a turn south.”": "The planned leg time leaves one big question. When were you actually over Pine Bluff? Give Center that crossing time and the heading you held afterward, zero niner zero."
  },
  "gl14-42": {
    "Extend your view but decrease radio range": "Your eyes and your VHF radio both benefit from a clearer line of sight. A safe, permitted climb can lift the radio signal path above a ridge that blocked it lower down.",
    "Narrow your view but increase radio range": "An individual landmark may look smaller from higher up, yet more of the surrounding countryside can come into view. A safe, permitted climb can also extend VHF range.",
    "Narrow your view and decrease radio range": "Imagine a hill hiding both a town and a radio antenna. Gaining altitude can bring both into line of sight. Climb only if safe and permitted, and ask for help promptly."
  },
  "gl14-43": {
    "More miles traveled per gallon": "Miles per gallon help you stretch range on the way to a landing site. While waiting for help you want endurance. Use the airplane’s handbook to get more minutes from each gallon.",
    "More distance traveled per minute": "Faster cruise may burn more fuel each hour. While waiting, use the airplane’s handbook to find a safe endurance setting that gives you more time per gallon. Report fuel remaining in minutes."
  },
  "gl14-44": {
    "102°": "Adding 6° works when going from true to magnetic here. You’re working backward from 096° magnetic. Undo the addition by subtracting 6° to find 090° true.",
    "096°": "Those numbers would match where variation is zero. With 6° west variation, magnetic north sits 6° left of true north. A course of 096° magnetic therefore measures 090° from true north.",
    "084°": "084° true plus 6° west variation would give only 090° magnetic. Check the answer forward. Starting at 090° true and adding 6° gives the required 096° magnetic."
  },
  "gl14-45": {
    "True to magnetic (variation)": "Look to the chart for variation between true and magnetic north. Once you have a magnetic heading, use this airplane’s card to find the compass reading that accounts for deviation.",
    "Course to heading (wind correction)": "The wind and your airspeed help you find the heading to hold course. After converting that heading to magnetic, use the card for the compass deviation correction.",
    "Distance to time": "Distance divided by groundspeed gives time. The correction card answers a steering question. Find the magnetic heading under FOR and read the corresponding compass heading under STEER."
  },
  "gl14p-01": {
    "1 hour 15 minutes": "After the first hour you still have 45 NM to fly. Fifteen minutes at 90 kt covers only 22½ NM. Allow two such intervals, for a total of 1 hour 30 minutes.",
    "1 hour 45 minutes": "One hour covers 90 NM. The remaining 45 NM is exactly half that distance, so budget half an hour more. Another 45 minutes would take you past the destination.",
    "1 hour 50 minutes": "The calculator’s 1.5 means one and a half hours. Convert only the fraction to minutes. Half of 60 is 30, giving 1 hour 30 minutes for 135 NM."
  },
  "gl14p-02": {
    "96 knots": "Four legs of 24 NM cover 96 NM, and four legs of 16 minutes take 64 minutes. Scale back to one hour. At 1.5 NM per minute you cover 90 NM in 60 minutes.",
    "80 knots": "At 80 kt, 24 NM would take 18 minutes. The airplane made it in 16. Divide 24 by 16 for 1½ NM per minute, then multiply by 60 for 90 kt.",
    "150 knots": "Entering 0.16 hour would give 150 kt because that fraction is only 9.6 minutes. Keep the actual 16 minutes in the calculation. The hourly rate is 24 × 60 ÷ 16, or 90 kt."
  },
  "gl14p-03": {
    "10.8 gallons": "At 9 gal/h, 10.8 gallons would last 1.2 hours, or 1 hour 12 minutes. For 20 minutes use 20 ÷ 60, a third of an hour. Add 3 gallons to the first hour’s 9 for 12 gallons.",
    "11 gallons": "With 11 gallons you’d have 2 left after the first hour. At 9 gal/h each 20-minute stretch takes 3 gallons. You need 9 plus 3, or 12 gallons for this leg.",
    "13.5 gallons": "13.5 gallons would cover an hour and a half. The extra 20 minutes here is one third of an hour. Break the whole leg into four 20-minute stretches at 3 gallons each, totaling 12 gallons."
  },
  "gl14p-04": {
    "18 gallons": "18 gallons would leave 6 after the trip, enough for 45 minutes at normal cruise. That meets the night figure. The day minimum here is 12 plus 4 for 30 minutes, or 16 gallons. Extra margin is useful.",
    "12 gallons": "The 12 gallons get you to the first intended landing. The daytime reserve adds 30 minutes at normal cruise. Half an hour at 8 gal/h adds 4 gallons, bringing the minimum to 16. Allow extra for delays.",
    "20 gallons": "20 gallons would leave an hour at normal cruise, a useful personal margin. The daytime minimum calls for half an hour beyond the landing point. That adds 4 gallons to the trip’s 12 for 16 usable gallons."
  },
  "gl14p-05": {
    "12 gallons": "Using 12 gallons would leave a full hour, a useful cushion. The night planning minimum is 45 minutes at normal cruise, or 6 gallons here. The trip can use at most 14 gallons including allowances for wind and weather.",
    "16 gallons": "Using 16 leaves 4 gallons, the daytime half hour. For night keep 45 minutes at normal cruise, or 6 gallons. That leaves at most 14 for the trip including wind and weather. Plan extra margin.",
    "18 gallons": "Using 18 leaves just 2 gallons, or 15 minutes. The night minimum needs three of those intervals at normal cruise. Set aside 6 gallons, leaving at most 14 for the trip. Allow for wind, weather and delays."
  },
  "gl14p-06": {
    "41 minutes": "About 41 minutes fits still air at 110 kt. A direct headwind takes 20 kt off your groundspeed. Use 90 kt for the trip, so 75 ÷ 90 of an hour gives 50 minutes.",
    "38 minutes": "A headwind makes the trip longer than the still-air estimate of 41 minutes. At 110 minus 20, you make 90 kt over the ground. That’s 1½ NM per minute, covering 75 NM in 50 minutes.",
    "56 minutes": "Taking 56 minutes would mean an average of about 80 kt. This headwind leaves 90 kt over the ground. You’ll cover 15 NM every ten minutes, so plan five such intervals, or 50 minutes."
  },
  "gl14p-07": {
    "Fuel on the rotating disk, under the true airspeed": "Fuel calls for a different setting, with gallons per hour above the 60 arrow. With groundspeed there, find each leg’s distance on the outside and read minutes on the rotating disk.",
    "The wind correction angle, under the true course": "Use the wind side of the E6B to solve for wind correction. Here the 60 arrow pairs an hour with the miles you cover, so each distance lines up with a time in minutes.",
    "Distance on the rotating disk, under the groundspeed": "Leave the distances on the outside and follow the scale with the 60 arrow for minutes. At 90 kt, 30 NM takes a third of an hour. You’ll see 20 minutes opposite 30 NM."
  },
  "gl14p-08": {
    "A phone with an offline E6B app": "Phones stay outside the testing area even when the app works offline. A mechanical flight computer handles the same time, speed and distance problems and is normally allowed.",
    "A handwritten conversion table": "A mechanical flight computer can have conversion factors permanently printed on it by the manufacturer. You can use those with testing center approval. Leave the table you wrote at home.",
    "A tablet with saved flight plans": "A tablet carrying saved plans brings personal reference material into the test. A mechanical E6B lets you work the problem from the data provided and is normally acceptable."
  },
  "gl14p-09": {
    "It has a part-time control tower": "Even a tower that opens for only part of the day gets a blue airport symbol, with a star beside the tower frequency. Magenta identifies a field without a control tower.",
    "It is for private use only": "A public airport without a tower can be magenta too. The color tells you about tower status. Look for a private-use marking and check access separately.",
    "It offers fuel and repairs": "Magenta tells you the field has no tower. Look for ticks around the symbol for fuel and check the airport’s current information for the specific services you need."
  },
  "gl14p-10": {
    "1,240 ft": "The first number gives the airport’s elevation, 1,240 ft above sea level. Move past the lighting code to 32 and read it in hundreds of feet, about 3,200 ft.",
    "320 ft": "The 32 after L is a length code in hundreds of feet. Give it two zeros to get about 3,200 ft, then check the usable length for landing.",
    "12,400 ft": "Read 1240 directly as field elevation in feet. Only the runway length after L uses hundreds here. Multiply 32 by 100 and the longest runway comes to about 3,200 ft."
  },
  "gl14p-11": {
    "119.2 is the airport weather frequency": "CT identifies 119.2 as the control tower frequency. The star indicates part-time service. Look for a separate weather listing such as AWOS or ASOS for automated observations.",
    "Pilot-controlled lighting uses 119.2": "The star is attached to the tower frequency, so it tells you the tower operates part-time. Check the Chart Supplement for any pilot-controlled lighting and the frequency to use.",
    "The tower monitors 119.2 continuously": "The star warns you to check when the tower is staffed. Before arrival, verify the operating hours and find the published CTAF for use when the tower closes."
  },
  "gl14p-12": {
    "3,000 ft AGL is included": "The top is included, and the chart uses hundreds of feet above mean sea level. Read 30 as 3,000 ft MSL. Subtract the field elevation only if you need height above the airport.",
    "3,000 ft MSL is excluded": "Look for a minus sign before the 30. That would leave 3,000 ft MSL outside the Class D. Without it, the top altitude is included. Meet the entry requirements before crossing into the airspace.",
    "3,000 ft AGL is excluded": "Check the units and the sign separately. A boxed 30 marks a ceiling of 3,000 ft MSL. Only a minus sign excludes that altitude, so at 3,000 ft MSL here you’re still inside Class D."
  },
  "gl14p-13": {
    "Its top, in feet MSL": "Read the two numbers from the top down. The top of the tower is at 1,549 ft MSL. The 512 in parentheses tells you how far it rises above the ground.",
    "The ground elevation at its base": "Subtract the tower’s 512 ft of height from its top elevation of 1,549 ft MSL. That puts the ground at its base around 1,037 ft MSL.",
    "The quadrant's elevation figure": "A quadrant’s maximum elevation figure stands alone with large and small digits. The parentheses tie 512 to this particular tower and give its height in feet above ground."
  },
  "gl14p-14": {
    "The hours that the tower operates": "Tower status comes from the airport’s color. The open circle raises a runway question. You could find a soft surface or a paved strip under 1,500 ft. Check suitability before planning to land.",
    "The route through the Class C shelf": "Read any Class C boundaries separately. This circle gives no assurance that your airplane can use the strip. Verify surface, usable length and condition against your landing performance.",
    "The published frequency for a mandatory route": "The circle identifies a landmark without assigning a radio frequency. You may be looking at a short or soft strip. Check its length, surface and current condition before relying on it."
  },
  "gl14p-15": {
    "Lights on request only": "Lights available on request are a lighting limitation. Look for a star before L and check the Chart Supplement for details. A dash indicates no runway edge lights.",
    "Part-time lights with published hours": "Limited hours are one reason you might see a star before L. With a dash in that spot, expect no runway edge lights even if you arrive early.",
    "The runway is unpaved": "Runway surface and lighting are separate details. A paved strip could also have a dash in this spot. Plan on no edge lights and verify the surface separately."
  },
  "gl14p-16": {
    "096°": "096° would fit 6° west variation. The left wind correction brings 095° to 088° true. Subtract the 6° east variation to get 082° magnetic. The card adds 2°, giving 084° compass.",
    "098°": "A right wind correction would give 102° true and eventually 098° compass. Here the nose goes left, to 088° true. Subtract 6° for east variation, then add 2° per the card to steer 084°.",
    "080°": "Check the last sign. The 7° left correction and 6° east variation bring 095° down to 082° magnetic. The compass card tells you to add 2°, so steer 084°."
  },
  "gl14p-17": {
    "Magnetic course": "Variation would let you express the course relative to magnetic north. Wind correction tells you where to aim the nose. You started with true north, so you now have true heading.",
    "Compass heading": "You’ve found the true heading that counters drift. Two steps remain before you can read a compass heading. Apply local variation, then use the airplane’s compass correction card.",
    "Groundspeed": "A wind triangle can give you both speed and direction. Adding or subtracting an angle from a true course gives another angle, the true heading. Read groundspeed separately in knots."
  },
  "gl14p-18": {
    "103 knots": "103 kt is close to the speed planned for a 14-minute leg. At the checkpoint, switch to the observed 18 minutes. Divide 24 NM by 0.30 hour for 80 kt. Recheck fuel and timing.",
    "96 knots": "At 96 kt, a quarter hour covers 24 NM. The actual trip took three minutes longer. Convert 18 minutes to 0.30 hour, then divide 24 by 0.30 to find 80 kt.",
    "70 knots": "At 70 kt you’d cover only 21 NM in 18 minutes. The checkpoint is 24 NM away. Every six minutes you covered 8 NM on average. Ten such intervals give 80 NM in an hour."
  },
  "gl14p-19": {
    "The isogonic lines on the sectional": "Both airplanes share the same magnetic variation at the same place. Their compasses may respond differently to nearby equipment. Check the card in the replacement airplane for each magnetic heading.",
    "The winds aloft forecast for the route": "Winds aloft help you point the nose to hold course. Deviation comes from magnetic influences inside the airplane, so use the replacement airplane’s card to update the compass headings.",
    "The airport entry in the Chart Supplement": "The airport entry can help you check runways and services. Compass error can differ between two airplanes parked on that same ramp. Read the card beside the compass you’ll actually use."
  },
  "gl14p-20": {
    "5,500 ft MSL, based on the 174° heading": "Wind puts the nose at 174°. Both altitudes exceed 3,000 ft above the terrain. Use the 182° magnetic course, which calls for even thousands plus 500 ft here. That gives 6,500 ft MSL unless ATC authorizes otherwise.",
    "6,500 ft MSL, based on the 174° heading": "6,500 ft works here. The reason matters if the wind changes. You could change heading and keep the same 182° magnetic course. That course calls for an even thousand plus 500 ft unless ATC authorizes otherwise.",
    "5,500 ft MSL, based on the 182° course": "You have the right reference. The odd-thousand group ends at 179°. At 182° use even thousands plus 500 ft. Over this 2,000 ft terrain, 6,500 ft MSL puts you 4,500 ft above the surface."
  },
  "gl14p-21": {
    "2,300 ft": "Imagine changing the setting from 29.82 to 29.92 while parked. Increasing the setting raises the reading. Add roughly 100 ft to field elevation to get a pressure altitude near 2,500 ft.",
    "2,400 ft": "2,400 ft is the field elevation. For pressure altitude, use the reading at 29.92 inHg. That’s 0.10 higher than the local setting, so the indicated altitude rises about 100 ft to 2,500 ft.",
    "3,400 ft": "An extra 1,000 ft would fit a full inch of pressure difference. Here the standard setting exceeds the local one by a tenth of an inch. Add about 100 ft to 2,400 ft, giving 2,500 ft."
  },
  "gl14p-22": {
    "A backup VFR flight plan on file": "An active VFR flight plan helps searchers. Section 91.103 calls for considering your options if the trip can’t go as planned. Where could you safely stop for fuel if a headwind develops?",
    "A required alternate with two usable runways": "The rule sets no two-runway test for a VFR backup. Consider what you could actually use if the destination closes. Check the route, weather, runway suitability and fuel to get there.",
    "An assigned code for VFR flight following": "A radar code helps ATC identify you for flight following. You still need a workable choice if the flight can’t continue as planned. Consider where you could safely turn back or land."
  },
  "gl14p-23": {
    "Keep the schedule and land before the change": "The FM time estimates when conditions will change. A gust front or wind shear can reach the runway before the rain. Ten minutes offers little margin. Use the clear route to the alternate now.",
    "Use current radar to select a gap at arrival": "A gap on radar can close before arrival. Datalink images can be minutes old, and turbulence can extend beyond the echoes. Give the storms a wide berth and divert while the alternate route is clear.",
    "Hold near the field until the storms clear": "Holding near the destination uses fuel while the storms can move toward you or cut off your exit. Divert early along the clear route and wait out the weather on the ground."
  },
  "fg22-1": {
    "7,400 ft MSL and 135.075": "The 74 gives the longest runway in hundreds of feet. The 135.075 beside AWOS is for weather. On this figure, find 2320 for field elevation in feet MSL and the circled C beside 122.8 for CTAF.",
    "2,320 ft MSL and 135.075": "The field elevation of 2,320 ft MSL fits. The label AWOS-3 identifies 135.075 as the weather broadcast on this chart. For traffic calls, look one line lower for 122.8 beside the circled C.",
    "7,400 ft MSL and 122.8": "The circled C confirms 122.8 on this excerpt. Read back along the same line. The 74 after the lighting symbol means about 7,400 ft of runway. The first number, 2320, is field elevation in feet MSL."
  },
  "fg22-2": {
    "The minimum safe altitude of 6,900 ft AGL": "The blue digits above area 2 describe the quadrant in feet above mean sea level. The maximum elevation figure is 6,900 ft MSL. Plan your own clearance above terrain and obstacles using current information.",
    "The exact elevation of the highest point, 6,900 ft MSL": "Look at the black 5661 beside area 2 for a single spot elevation. The blue 6 and raised 9 cover the whole quadrant. Error allowances and rounding go into that 6,900 ft MSL figure. Plan clearance separately."
  },
  "gl14r-1": {
    "Whether 55 is the airport’s elevation": "The 55 means the longest runway is about 5,500 ft. The star before L flags lighting limitations. Check the Chart Supplement and current notices for the runway lit, how much is lit and when.",
    "Whether the star marks a rotating beacon": "A beacon star sits above the airport symbol. This star sits before L and warns of lighting limits. Verify the runway, lighted length, hours and activation method in the Chart Supplement and current notices.",
    "Whether L means left-hand traffic": "Look for RP to identify right traffic. The star before L warns of runway lighting limits. The longest runway could be dark. Confirm the lighted runway, length and hours in the Chart Supplement and current notices."
  },
  "gl14r-2": {
    "1,105 ft MSL": "Parentheses give the tower’s height above its base. Start at the top, 2,049 ft MSL, and work down 1,105 ft to find the ground at about 944 ft MSL.",
    "2,049 ft MSL": "2,049 ft MSL is the top, the number you need when checking clearance. For the base, subtract the structure’s height in parentheses. The ground is about 944 ft MSL.",
    "3,154 ft MSL": "The top elevation already includes the tower’s height. Adding 1,105 ft counts the tower twice. Subtract it from 2,049 ft MSL for a base near 944 ft MSL."
  },
  "gl14r-3": {
    "Keep the original ETA until you’re established on final": "The old arrival time belongs to a different route. Mark where and when you turned, then check the new distance and groundspeed. An updated estimate helps you check fuel well before final.",
    "Use departure time and only the remaining distance": "The remaining distance starts at the turn, so start the clock there too. For example, turn at 1420 with 30 NM to go at 90 kt groundspeed and you’d expect to arrive at 1440."
  },
  "gl14r-4": {
    "224°": "Adding six degrees would fit west variation. For this diversion, magnetic north is six degrees east of true north. Subtract six from 218° to get 212° magnetic.",
    "218°": "The line on the chart stays put, but your starting reference moves six degrees clockwise. That leaves 212° to measure from magnetic north to the diversion course.",
    "206°": "Check the size of the change. A course of 206° is twelve degrees below 218°. Apply the six degrees of east variation once to get 212° magnetic."
  },
  "gl14r-5": {
    "20 min and 2.8 gal": "22 ÷ 110 gives 0.2 hour. Convert that fraction to minutes by multiplying by 60. It’s 12 minutes, using 0.2 × 8.5 = 1.7 gallons. Budget maneuvering, climb and reserve separately.",
    "8 min and 1.1 gal": "Eight minutes at 110 kt gets you less than 15 NM. The full 22 NM takes one fifth of an hour, or 12 minutes. Allow one fifth of 8.5 gallons, or 1.7, before maneuvering and reserve.",
    "15 min and 2.2 gal": "A quarter hour at 110 kt would carry you 27½ NM. For 22 NM use one fifth of an hour, or 12 minutes. A fifth of 8.5 gallons is 1.7 gallons before maneuvering and reserve."
  },
  "gl14r-6": {
    "Descend to look for road signs before contacting ATC": "A descent could bring you closer to wires and terrain and weaken radio coverage. Maintain safe terrain clearance and use the frequency you already have to ask ATC for position help.",
    "Fly the same heading until reaching reserve fuel": "Your fuel gives you time to sort out the missing checkpoint. Use that time now. Stay clear of hazards and tell ATC your last reliable position, altitude and heading since then."
  },
  "gl14r-7": {
    "12 kt": "12 kt would take two hours to cover 24 NM. Here you did it in 12 minutes. The 60 arrow gives an hourly rate, so five of those legs fit in an hour. Read 120 kt.",
    "1.2 kt": "At 1.2 kt you’d cover just 1.2 NM in an hour. You already covered 24 NM in one fifth of an hour. Multiply 24 by five to place the decimal at 120 kt.",
    "1,200 kt": "1,200 kt means 20 NM every minute. Your checkpoints show 24 ÷ 12, or 2 NM per minute. Multiply by 60 and read the 12 at the arrow as 120 kt."
  },
  "gl14r-8": {
    "26 minutes, with the planned fuel reserve": "About 26 minutes fits the planned 110 kt. At 96 kt, 48 NM takes half an hour. Those extra four minutes use fuel, so update the expected landing reserve while you have options.",
    "34 minutes, then recheck the fuel reserve": "Check the answer by doubling the distance. At 96 kt, 96 NM takes exactly an hour. Half the distance takes 30 minutes. Compare that fuel burn with what’s aboard and the reserve you want on landing."
  },
  "gl14t-01": {
    "18 minutes": "The 18 minutes measure latitude. Count 12′ to 41° north, then another 6′. Along this meridian that’s about 18 NM. At 90 kt you cover 1½ NM per clock minute, so the trip takes 12 minutes.",
    "28 minutes": "28 minutes at 90 kt would cover 42 NM. The coordinates cross a degree boundary. Count 12′ to 41°00′, then 6′ more. That’s about 18 NM, or 12 minutes at 1½ NM per minute."
  },
  "gl14t-02": {
    "019°": "019° would put the wind correction to the right. Go left 8° from 005° instead, crossing north to 357° true. Add 6° west variation and wrap through north again to 003° magnetic.",
    "351°": "The left correction brings the nose to 357° true. To go from true to magnetic, add west variation. Six degrees takes you three degrees past north. Enter 003° and leave deviation for the next step."
  },
  "gl14t-03": {
    "30 minutes": "30 minutes is the daytime planning minimum. Calculate what this airplane would actually have left. The trip uses 8 gallons in an hour, leaving 6. At 2 gallons every 15 minutes, that buys 45 minutes.",
    "75 minutes": "Seventy-five minutes would require 10 gallons on arrival. The hour to destination uses 8 of the 14 gallons, leaving 6. That’s 45 minutes at normal cruise, exactly the night planning minimum with no extra cushion."
  },
  "gl14t-04": {
    "The needle stays centered with TO": "Turning the nose leaves 070° selected. From your frozen position, that course still leads away from the station. The needle stays centered with FROM. Select the reciprocal 250° to see a centered TO.",
    "The needle deflects fully to one side": "A sideways displacement from the selected course would move the needle. Rotating in place keeps you on the 070° radial. With 070° still selected, the needle remains centered and the flag reads FROM."
  },
  "gl14t-05": {
    "The DME uses indicated airspeed in a turn": "DME estimates speed by comparing successive distances to the antenna. In a level arc at constant radius those distances barely change. You can travel 105 kt around the station while closing on it at zero.",
    "DME speed excludes the entire wind correction": "Even in calm air, this level arc keeps the slant range constant. DME sees almost no change in range, so it shows near zero. Its speed estimate works best tracking directly toward or away from a distant station."
  },
  "gl14t-06": {
    "7,000 ft MSL": "7,000 ft is an odd thousand and clears the 3,000 ft height threshold. For this 178° magnetic course the VFR cruising rule also calls for the extra 500 ft. That puts you at 7,500 ft MSL.",
    "8,500 ft MSL": "The heading of 185° accounts for wind. Use the 178° magnetic course to pick the altitude. That’s still in the odd-thousand group. Add 500 ft and 7,500 ft MSL fits, 4,500 ft above this terrain."
  },
  "gl14t-07": {
    "It takes less time with wind from the side": "The wind still blows east. That helped on the first leg. Now you must point west of north to cancel the eastward drift. You make less progress toward the next checkpoint each minute, so allow more time.",
    "It takes the same time over the same distance": "Equal distances take equal time only at the same groundspeed. Turning north trades a tailwind for a crosswind. You lose the push and use some airspeed to hold track. Increase the time and recheck fuel."
  },
  "gl14t-08": {
    "1540Z and 6 gallons": "1540Z gives the right 30-minute leg. Six gallons at 8 gal/h would last 45 minutes. Use the same half hour for both calculations, giving 4 gallons for cruise. Budget arrival and reserve separately.",
    "1555Z and 6 gallons": "A 45-minute trip over 45 NM would mean 60 kt. At 90 kt you cover 1½ NM each minute. Add 30 minutes to 1510Z for 1540Z. Half an hour at 8 gal/h uses 4 gallons before reserves.",
    "1555Z and 4 gallons": "Four gallons at 8 gal/h buys half an hour, exactly the time needed for 45 NM at 90 kt. Add those 30 minutes to the actual bridge time for 1540Z. Allow separately for arrival and reserve."
  },
  "gl14t-09": {
    "4 NM": "Four is the time in minutes, from 2,000 ft divided by 500 ft/min. Now convert 120 kt to 2 NM per minute. Four minutes covers 8 NM. Leave room to level off and stabilize.",
    "10 NM": "At 120 kt you’d cover 10 NM in five minutes, enough to lose 2,500 ft at this rate. You need only four minutes for 2,000 ft, or 8 NM. Plan extra room for a stable arrival."
  }
};

export default applyFeedback(notes, rev);
