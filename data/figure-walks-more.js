// Walkthroughs for the expanded figure set. Coordinates are percentages of the image width and height.
const guides = {
  2: [
    ["Read the table", 2, 6, 37, 62, "Each row pairs a bank angle with the load factor needed to hold altitude in a coordinated turn. At 30° the wings carry 1.154 times the airplane’s weight."],
    ["Find a bank angle", 44, 55, 90, 97, "On the graph, pick a bank angle along the bottom. Go straight up from 60° until you reach the red curve."],
    ["Watch the curve steepen", 42, 16, 98, 70, "Past 60° the curve climbs sharply. Ten more degrees of bank, from 70° to 80°, nearly doubles the load factor."],
  ],
  3: [
    ["Start with the thinnest pointer", 35, 8, 66, 98, "The thin pointer shows tens of thousands of feet. On altimeter 2 it sits between 1 and 2, so you are above 10,000 ft."],
    ["Add the thousands", 67, 8, 98, 98, "The short, wide pointer shows thousands. On altimeter 3 it is just short of 0, so read 9,000 ft."],
    ["Finish with the hundreds", 4, 8, 35, 98, "The long pointer shows hundreds. On altimeter 1 it points at 5, adding 500 ft to the 10,500 ft reading."],
  ],
  4: [
    ["Find the white arc", 52, 38, 74, 78, "The white arc is the flap operating range. Its low end is the stall speed in the landing configuration. Its high end is the maximum flap extended speed."],
    ["Follow the green arc", 30, 40, 74, 82, "The green arc is the normal operating range. It begins at the stall speed in a specified configuration, usually clean."],
    ["Respect yellow and red", 25, 38, 50, 72, "The yellow arc is the caution range, for smooth air only. The red line at its end is the never-exceed speed."],
  ],
  5: [
    ["Watch the miniature airplane", 25, 36, 75, 62, "The miniature airplane shows rate of roll and rate of turn. Line a wing up with the lower L or R mark for a standard-rate turn."],
    ["Check the ball", 30, 54, 70, 70, "The ball in the curved tube shows coordination. Keep it centered with rudder pressure on the side the ball has moved toward."],
    ["Read the labels", 30, 10, 70, 78, "“2 MIN.” means a full 360° turn takes two minutes at standard rate. “D.C. ELEC.” tells you this instrument runs on electrical power."],
  ],
  6: [
    ["Read the nose", 36, 12, 64, 34, "Read your heading at the nose of the airplane symbol. Here it points to W, or 270°."],
    ["Use the 90° marks", 20, 40, 78, 56, "The marks at the left and right show headings 90° away. S is on the left and N is on the right."],
    ["Reset for drift", 18, 70, 60, 92, "A vacuum-driven heading indicator drifts over time. Use the knob to realign it with the magnetic compass in straight, unaccelerated flight."],
  ],
  7: [
    ["Find the bank scale", 24, 14, 74, 46, "The wide mark is wings level. Moving outward, the marks show 10°, 20°, 30°, 60° and 90° of bank."],
    ["Read the horizon", 20, 36, 82, 64, "The horizon bar tilts opposite the bank. When the right wing of the miniature airplane is below the horizon, you are banked right."],
    ["Adjust the airplane symbol", 34, 46, 70, 90, "The knob at the bottom moves the miniature airplane up or down to align it with the horizon bar for your seating position."],
  ],
  9: [
    ["Wind from ahead", 22, 8, 78, 46, "Arrows A and B are quartering headwinds. Raise the aileron on the upwind side by turning the yoke toward the wind."],
    ["Wind from behind", 22, 40, 78, 70, "Arrows C and D are quartering tailwinds. Lower the aileron on the upwind side by turning the yoke away from the wind."],
    ["Mind the elevator", 36, 70, 68, 90, "With a tailwind, hold the elevator down. With a strong headwind in a tricycle-gear airplane, keep it neutral."],
  ],
  14: [
    ["Who, where and when", 2, 15, 62, 50, "UA marks a routine report. /OV is the location between Oklahoma City and Tulsa, /TM the UTC time, /FL120 the altitude and /TP the aircraft type."],
    ["Read the cloud layers", 55, 15, 92, 50, "/SK gives sky cover in hundreds of feet MSL. BKN018-TOP055 is a broken layer based at 1,800 ft with tops at 5,500 ft."],
    ["Find the hazards", 40, 42, 99, 78, "/TB reports turbulence and /IC reports icing. Each group ends with the altitude band where the pilot met it."],
  ],
  27: [
    ["Identify the zone", 36, 20, 74, 70, "Colors mark the time zones. The yellow band through the middle of the country is Central time."],
    ["Look up the offset", 1, 76, 32, 98, "Add the hours shown to convert local time to UTC. Daylight time needs one hour less than standard time."],
    ["Read the variation", 50, 5, 90, 65, "The curved lines show magnetic variation. The red agonic line marks zero variation."],
  ],
  28: [
    ["Read the course", 33.8, 0.5, 66.3, 33, "The number under the top index is the selected course. Indicators 1 through 6 are set to 210°. Indicators 7 through 9 are set to 030°."],
    ["Check TO or FROM", 33.8, 33.8, 66.3, 66.3, "A lit FROM flag with a centered needle puts you on the selected radial. A lit TO flag puts you on the reciprocal."],
    ["Place the needle", 67.1, 0.5, 99.6, 33, "Imagine facing the selected course. The needle points toward that course line, so a right needle means you are left of it."],
  ],
  31: [
    ["Read the header", 9, 10, 95, 18, "The first lines give the identifier, distance from town, UTC offset and field elevation. Here 2320 is the elevation in feet."],
    ["Check each runway", 11, 18, 61, 35, "Each runway lists its size and surface, then lighting and traffic notes for each end. “Rgt tfc” marks right traffic."],
    ["Find the frequencies", 11, 69, 50, 83, "Weather and communications come next. CTAF is the common frequency for traffic advisories at this nontowered field."],
  ],
  47: [
    ["On the glide path", 3, 3, 50, 45, "Red over white means you are on the glide path. The far bar is red and the near bar is white."],
    ["Above the glide path", 3, 50, 50, 92, "When both bars are white, you are above the glide path."],
    ["Below the glide path", 52, 50, 99, 92, "When both bars are red, you are below the glide path and closer to obstacles."],
  ],
  50: [
    ["Read the wind cone", 48, 20, 70, 40, "The large end of the cone faces the wind. Here the wind blows from the northwest."],
    ["Read one L marker", 40, 76, 58, 98, "The long leg is the final approach and the short leg is the base leg. The bottom marker serves landing to the north, Runway 36."],
    ["See the pattern side", 8, 4, 94, 60, "Each marker pairs with the runway running from it toward the circle. Here every base leg keeps traffic away from the southeast."],
  ],
  52: [
    ["Compare the runways", 10, 12, 62, 35, "Lincoln has three runways. Watch for right traffic notes and displaced thresholds on individual ends."],
    ["Check declared distances", 10, 34, 62, 46, "TORA, TODA, ASDA and LDA can differ. LDA is the length declared available for landing."],
    ["Note the hours", 10, 57, 80, 66, "Tower hours and airspace depend on the clock. When the tower is closed, the Class C surface area becomes Class E."],
  ],
  58: [
    ["Find the heading you want", 3, 6, 99, 31, "The “For” rows list magnetic headings every 30°."],
    ["Read what to steer", 3, 30, 99, 53, "Directly below, the “Steer” row gives the compass reading that produces that magnetic heading."],
    ["Notice the error change", 3, 53, 99, 98, "The correction changes around the card. Steer less than the magnetic heading in the east and more in the west."],
  ],
  62: [
    ["Follow the course", 10, 4, 92, 42, "The airplanes fly counterclockwise: up the right side into the wind, then left through corners 1, 2, 3 and 4."],
    ["Crab on the crosswind legs", 20, 5, 80, 40, "Between 1 and 2 the wind comes from the right. Point the nose right, away from the field, to hold the track."],
    ["Size each turn", 10, 58, 92, 96, "Because of that crab, some corners need more than 90° of turn and others less. Groundspeed sets how steep the bank is."],
  ],
  66: [
    ["Enter downwind", 8, 30, 50, 96, "The airplane crosses the road at point 1 heading downwind, where groundspeed is highest."],
    ["Cross the road upwind", 40, 35, 62, 70, "At points 3 and 4 you face into the wind. Groundspeed is lowest and the wings pass through level."],
    ["Finish the second half", 50, 50, 92, 92, "From 4 through 5 to 6 the wind moves behind you again and groundspeed builds."],
  ],
  67: [
    ["Start with empty weight", 16, 2, 51, 15, "Begin with 2,110 lb and a moment of 1,652. Oil is already included. All moments here are divided by 100."],
    ["Add each item", 59, 1, 97, 31, "Look up every occupant. The rear seats have two columns, so choose the forward or aft seat position before reading the moment."],
    ["Plot the result", 8, 46, 60, 97, "Find where your weight crosses your sloping moment line, or plot weight against CG. The point must fall inside the heavy outline."],
  ],
  72: [
    ["Find the stall curve", 8, 15, 60, 65, "The dashed curve from A to C is the most lift the wing can make. Beyond it the wing stalls. A is the normal stall speed."],
    ["Locate maneuvering speed", 40, 10, 66, 90, "At C the stall curve meets the upper load limit. The speed below C is maneuvering speed."],
    ["Know the right-hand limits", 62, 10, 99, 86, "The yellow caution range starts at D, maximum structural cruise speed. E marks the never-exceed speed, beyond which lies structural damage."],
  ],
};

const answers = {
  2: {
    "fx02-1": [
      ["Multiply weight by n", 2, 45.7, 37, 54.1, "Find 45° in the blue column. The green column beside it gives 1.414. 2,400 × 1.414 ≈ 3,394 lb."],
    ],
    "fx02-2": [
      ["Read the 70° row", 2, 62.5, 37, 70.9, "The load factor at 70° is 2.923. Multiply the full weight by that number to get 8,769 lb."],
    ],
    "fx02-3": [
      ["Trace from 4 G to the curve", 44, 50, 92, 92, "Go across on the 4 G line to the curve, then straight down. You land midway between 70 and 80.", [88.1, 55.6]],
    ],
    "fx02-4": [
      ["Take the square root of n", 2, 54.1, 37, 62.5, "At 60° the load factor is 2.000. Its square root is about 1.41, so a 50 kt stall becomes about 71 kt."],
    ],
    "fx02-5": [
      ["Compare rows with 3.8", 2, 54, 37, 79, "Scan down the load factor column. 2.923 at 70° is under 3.8. The next value, 5.747 at 80°, is far over."],
    ],
  },
  3: {
    "fx03-1": [
      ["Read all three pointers", 4, 8, 35, 98, "Thin pointer just past 1: 10,000 ft. Short pointer halfway to 1: no added thousands. Long pointer on 5: 500 ft."],
    ],
    "fx03-2": [
      ["Count only passed thousands", 35, 8, 66, 98, "The short pointer is halfway between 4 and 5, so it adds 4,000 ft. With 10,000 ft and 500 ft the total is 14,500 ft."],
    ],
    "fx03-3": [
      ["Just below 10,000 ft", 67, 8, 98, 98, "The thin pointer is slightly left of 1. The short pointer sits between 9 and 0. That is 9,500 ft."],
    ],
    "fx03-4": [
      ["Start at altimeter 3", 67, 8, 98, 98, "Altimeter 3 reads 9,500 ft."],
      ["Finish at altimeter 2", 35, 8, 66, 98, "Altimeter 2 reads 14,500 ft. The 5,000 ft difference divided by 500 ft per minute is 10 minutes."],
    ],
  },
  4: {
    "fx04-1": [
      ["Top of the white arc", 50, 55, 72, 80, "Follow the white arc clockwise until it ends at 100 kt. That is VFE."],
    ],
    "fx04-2": [
      ["Where green meets yellow", 28, 55, 50, 80, "The green arc ends and the yellow arc begins at 165 kt, one tick past 160."],
    ],
    "fx04-3": [
      ["The yellow arc", 26, 42, 48, 72, "Yellow begins at 165 kt and ends at the red line, a little below the 210 kt tick."],
    ],
    "fx04-4": [
      ["Low end of the white arc", 56, 36, 74, 58, "The white arc starts at 55 kt, one tick above the 60 kt mark. The green arc starts at 60."],
    ],
    "fx04-5": [
      ["From the needle to the white arc", 38, 58, 66, 82, "The needle is on 135 kt. The white arc ends at 100 kt, so slow by 35 kt."],
    ],
  },
  5: {
    "fx05-1": [
      ["Use the 2 MIN. label", 28, 52, 74, 75, "Align the wing with the lower mark and the airplane turns 360° in two minutes. That is 3° per second."],
    ],
    "fx05-2": [
      ["Read the power label", 40, 10, 60, 24, "“D.C. ELEC.” at the top of the dial identifies an electrically powered instrument."],
    ],
  },
  6: {
    "fx06-1": [
      ["Three 45° marks to the left", 20, 14, 56, 76, "Start at W. Each orange mark is 45° apart. Count three counterclockwise to the mark between S and 12."],
    ],
    "fx06-2": [
      ["Clockwise past north", 44, 12, 78, 72, "Follow the numbers clockwise from W through 30 and 33 to N, then on to 3. That is 120°."],
    ],
    "fx06-3": [
      ["The adjustment knob", 18, 70, 40, 90, "Push and turn this knob to align the card with the magnetic compass."],
    ],
  },
  7: {
    "fx07-1": [
      ["Which wing is low?", 22, 36, 82, 64, "The right wing of the fixed airplane symbol sits in the brown, below the horizon. You are in a right bank."],
      ["Count the marks", 38, 14, 62, 32, "From the wide zero index, count one short mark for 10° and the next for 20°, where the pointer rests."],
    ],
    "fx07-2": [
      ["Arrow B", 3, 44, 40, 60, "B points to the line between blue and brown. That bar represents the actual horizon."],
    ],
    "fx07-3": [
      ["Count out to 60°", 28, 14, 58, 36, "From the wide index moving left: 10°, 20°, the long 30° mark, then 60°."],
    ],
  },
  8: {
    "fx08-1": [
      ["Trace up, then left", 3, 43.7, 70, 93, "The 100 °F line meets the 3,000 ft diagonal level with 6 on the left scale.", [62.9, 53.7]],
    ],
    "fx08-2": [
      ["Apply the correction", 70, 49, 96, 58, "At 29.5 add 392 ft to reach 5,000 ft pressure altitude."],
      ["Trace up, then left", 3, 43.9, 52.1, 93, "Intersect 60 °F with the 5,000 ft line and read 6,000 ft.", [42.1, 53.9]],
    ],
    "fx08-3": [
      ["Subtract the correction", 70, 77, 96, 86, "30.5 inHg gives −531 ft, so pressure altitude is 8,000 ft."],
      ["Trace up, then left", 3, 28.6, 46.9, 93, "At 50 °F on the 8,000 ft line, read 9,000 ft.", [36.9, 38.6]],
    ],
    "fx08-4": [
      ["Trace up, then left", 3, 49, 70, 93, "Even at 2,000 ft pressure altitude, a 100 °F day pushes density altitude to 5,000 ft.", [62.9, 59]],
    ],
  },
  9: {
    "fx09-1": [
      ["Wind from the front left", 8, 8, 50, 48, "Arrow A strikes the left front. Turn into the wind so the left aileron goes up."],
    ],
    "fx09-2": [
      ["Wind from the rear left", 8, 28, 66, 88, "Arrow C comes from behind the left wing. Lower the left aileron and hold the elevator down."],
    ],
    "fx09-3": [
      ["Tailwind from the right", 50, 28, 95, 88, "D blows from behind the right side. Dive away from it: right aileron down and elevator down."],
    ],
    "fx09-4": [
      ["Northeast is front right", 50, 8, 95, 48, "Picture the nose pointing north. Wind from the northeast arrives along arrow B."],
    ],
  },
  12: {
    "fx12-1": [
      ["KLAX", 2, 35, 68, 51, "BR is mist and 16/15 is a spread of 1 °C."],
    ],
    "fx12-2": [
      ["Convert the ceiling", 25, 50, 55, 66, "Add field elevation to the 700 ft overcast."],
    ],
  },
  14: {
    "fx14-1": [
      ["Find OVC", 70, 15, 92, 50, "OVC072 puts the base at 7,200 ft MSL. TOP089 on the next line is the top of that layer."],
    ],
    "fx14-2": [
      ["Find /TB", 46, 42, 68, 78, "/TB LGT 055-072: light turbulence from 5,500 to 7,200 ft MSL."],
    ],
    "fx14-3": [
      ["Find /IC", 64, 42, 99, 78, "Read intensity, type and altitudes after /IC: light to moderate rime, 7,200 to 8,900 ft."],
    ],
    "fx14-4": [
      ["Temperature and wind", 26, 42, 50, 78, "/TA M7 means minus 7 °C. Split /WV 08021 into 080° and 21 kt."],
    ],
    "fx14-5": [
      ["Read /FL", 30, 15, 46, 50, "/FL120 is 12,000 ft."],
      ["Check what lies above", 2, 42, 30, 78, "TOP089/CLR ABV: above 8,900 ft the sky is clear."],
    ],
  },
  15: {
    "fx15-1": [
      ["The 2200Z change", 8, 25, 62, 34, "FM122200 33015G20KT covers 2300Z."],
    ],
    "fx15-2": [
      ["Lowest broken layer", 8, 25, 62, 34, "BKN015 comes before OVC025 and sets the ceiling."],
    ],
    "fx15-3": [
      ["From 1600Z", 8, 61, 48, 70, "FM051600 18010KT P6SM SKC."],
    ],
    "fx15-4": [
      ["The last group", 44, 67, 92, 77, "BECMG 0606/0608 21015KT P6SM SCT040."],
    ],
  },
  17: {
    "fx17-1": [
      ["MKC at 30,000", 66, 33, 77, 79, "236143 in the MKC row."],
    ],
    "fx17-2": [
      ["AMA at 9,000", 30, 31, 41, 58, "2725+00 gives a 25 kt wind from the west."],
    ],
    "fx17-3": [
      ["Find the sign change", 30, 31, 50, 86, "2332+02 then 2339-04."],
    ],
  },
  20: {
    "fx20-1": [
      ["The western shelf", 18, 29, 32, 39, "Read the bottom figure in hundreds of feet MSL: 20 is 2,000 ft."],
    ],
    "fx20-2": [
      ["Chambers Class D", 25, 29, 37, 38, "[−20] means Class D from the surface up to, but not including, 2,000 ft MSL."],
    ],
    "fx20-3": [
      ["Find the tall towers", 6, 37, 20, 46, "1049 over (1026): the top is 1,026 ft above the ground."],
    ],
  },
  21: {
    "fx21-1": [
      ["Start at Minot", 20, 1, 60, 30, "Find Minot International at the top of the excerpt and follow a line south toward the 48° parallel."],
      ["End at Garrison", 10, 27, 50, 62, "The 48° and 47°30′ parallels are 30 NM apart. This whole leg is a bit longer, about 37 NM."],
    ],
    "fx21-2": [
      ["Leave Mercer County", 5, 62, 50, 92, "Mercer County Regional sits near the bottom left, about 12 NM south of the 47°30′ parallel."],
      ["Arrive at Minot", 15, 1, 60, 32, "Minot is about 16 NM north of the 48° parallel. Add the 30 NM between the parallels and a little for the slant: about 60 NM."],
    ],
    "fx21-3": [
      ["Southeast across the river", 20, 52, 66, 86, "Measure the angle between this line and the 101° meridian, which passes close to Washburn."],
    ],
    "fx21-4": [
      ["Garrison data block", 18, 55, 34, 62, "Read elevation, lighting, runway length, then CTAF."],
    ],
  },
  22: {
    "fx22-1": [
      ["Anchor near Sandpoint", 46, 17, 64, 26, "The anchor sits just offshore, with the S96 data beside it."],
    ],
    "fx22-2": [
      ["Near Harrison", 11, 76, 22, 83, "Subtract the number in parentheses from the bold number."],
    ],
    "fx22-3": [
      ["The VOR box", 21, 57, 37, 64, "The first number on the bottom line is the VHF frequency."],
    ],
    "fg22-2": [
      ["Read the figure above area 2", 20, 42, 38, 53, "The large blue 6 and small raised 9 give a maximum elevation figure of 6,900 ft MSL."],
      ["Subtract field elevation", 17, 51, 36, 59, "COE’s data block starts with 2320. 6,900 − 2,320 = 4,580 ft."],
    ],
  },
  23: {
    "fx23-1": [
      ["Towers near Savannah", 56, 81, 70, 92, "The bold 1548 is the MSL altitude of the highest obstruction in the group."],
    ],
    "fx23-2": [
      ["The Springfield flag", 49, 61, 62, 70, "The flag and the underlined name mark the checkpoint."],
    ],
    "fx23-3": [
      ["Class C core", 58, 78, 72, 87, "41 over SFC: surface to 4,100 ft MSL."],
    ],
  },
  26: {
    "fx26-1": [
      ["Jamestown to Barnes County", 36, 58, 96, 74, "Lay the distance between the airport symbols along the nautical mile scale. It reads about 27 NM."],
    ],
    "fx26-2": [
      ["Carrington to Cooperstown", 4, 20, 92, 36, "The straight line is about 42 NM. At 1.75 NM per minute that is 24 minutes."],
    ],
    "fx26-3": [
      ["Nearly due south", 74, 25, 99, 72, "The 98° meridian runs just east of both fields. Your course converges slightly toward it, about 172°."],
    ],
    "fx26-4": [
      ["Northeast from Jamestown", 34, 24, 90, 72, "Draw the line between the airports and measure its angle from a north–south meridian."],
    ],
    "fx26-5": [
      ["Count the ticks", 76, 18, 99, 34, "Each tick is one minute. Count down from 47°30′ and left from 98°."],
    ],
    "fx26-6": [
      ["Read the printed radial", 50, 44, 72, 60, "The 034° label and its arrow show the outbound radial."],
    ],
    "fx26-7": [
      ["North of Sanborn", 62, 61, 77, 69, "Bold 2149 is the top in MSL. (689) is its height above ground."],
    ],
    "fg26-2": [
      ["Glenfield and the blue hatching", 36, 22, 60, 34, "Follow the diagonal blue hatching past Glenfield. The label below it reads RESTRICTED R-5403 D, E, F."],
    ],
  },
  27: {
    "fx27-1": [
      ["Central daylight time", 1, 76, 32, 98, "Find “Central daylight time … add 5 hours.”"],
    ],
    "fx27-2": [
      ["Eastern standard time", 1, 76, 32, 98, "The first row says add 5 hours to reach UTC. Reverse it to get local time."],
    ],
    "fx27-3": [
      ["Compare the two rows", 1, 76, 32, 98, "Pacific daylight adds 7 and Mountain daylight adds 6. The one-hour difference carries through the flight."],
    ],
    "fx27-4": [
      ["Pacific standard time", 1, 76, 32, 98, "Add 8 hours. Passing 2400 rolls the UTC date forward."],
    ],
  },
  28: {
    "fx28-1": [
      ["210° and TO", 33.8, 33.8, 66.3, 66.3, "The needle is centered with 210° selected and the TO flag lit. You are northeast of the station on the 030° radial."],
    ],
    "fx28-2": [
      ["030° and TO", 33.8, 67.1, 66.3, 99.6, "With 030° selected and TO showing, the station lies to the northeast. You are on the 210° radial."],
    ],
    "fx28-3": [
      ["210° FROM, needle right", 67.1, 0.5, 99.6, 33, "Picture yourself facing 210° past the station. The course is off to your right, which puts you south of the VOR."],
    ],
    "fx28-4": [
      ["210° FROM, needle left", 67.1, 33.8, 99.6, 66.3, "FROM at 210° with the needle left places the aircraft west of the VOR."],
    ],
    "fx28-5": [
      ["210° TO, needle right", 0.5, 0.5, 33, 33, "Facing 210° toward the station with the course on your right, you are east of the VOR."],
    ],
    "fx28-6": [
      ["First view", 67.1, 0.5, 99.6, 33, "210° FROM, needle right: south of the station."],
      ["Same place, reversed OBS", 0.5, 67.1, 33, 99.6, "Turning the OBS 180° swaps FROM for TO and right for left. The position is unchanged."],
    ],
    "fx28-7": [
      ["Needle left, TO", 0.5, 33.8, 33, 66.3, "Flying 210° with 210° set, the needle points the way to the course. Turn left."],
    ],
  },
  31: {
    "fx31-1": [
      ["Look under RWY 01–19", 11, 25, 52, 35, "The RWY 01 line finishes with Rgt tfc."],
    ],
    "fx31-2": [
      ["Lighting remark", 11, 61, 95, 69, "The list of activated lights ends in “—CTAF.”"],
      ["Find the CTAF", 10, 72, 42, 78, "COMMUNICATIONS: CTAF/UNICOM 122.8."],
    ],
    "fx31-3": [
      ["Hours attended", 10, 44, 60, 50, "Attended Mon–Fri 1500–0100Z‡. The ‡ makes the end 0000Z in daylight time."],
      ["Apply the offset", 45, 9, 75, 16, "UTC−8(−7DT): 0000Z − 7 = 1700."],
    ],
    "fx31-4": [
      ["LDA for Runway 23", 11, 34, 62, 46, "Read across the RWY 23 row to the last column, LDA–7400."],
    ],
    "fx31-5": [
      ["Find MALSR", 11, 20, 52, 26, "RWY 05: MALSR (NSTD). NSTD means nonstandard."],
    ],
  },
  34: {
    "fx34-1": [
      ["Read down to the moment scale", 12, 5.9, 76.8, 41, "From 300 lb move right to the rear passenger line, then down to about 22.", [62.8, 13.9]],
    ],
    "fx34-2": [
      ["Read down to the moment scale", 12, 19.6, 43.1, 41, "Locate the 20 gal dot and drop straight down to about 5.7.", [29.1, 27.6]],
    ],
    "fx34-3": [
      ["Read down to the moment scale", 12, 21.2, 50.7, 41, "100 lb on the baggage line is about 9.4.", [36.7, 29.2]],
      ["Plot the point", 12, 57.5, 77.3, 93, "2,100 lb and 89.4 falls inside the normal envelope.", [63.3, 67.5]],
    ],
    "fx34-4": [
      ["Plot the point", 12, 65.2, 59, 93, "The point is left of the dashed line and below 2,000 lb, so both categories apply.", [45, 75.2]],
    ],
    "fx34-5": [
      ["Plot the point", 12, 69, 77.9, 93, "The point falls to the right of the red aft limit line.", [63.9, 79]],
    ],
  },
  35: {
    "fx35-1": [
      ["Warm block, 6,000 ft", 68, 54.4, 99, 59.9, "Read 21.0 under MAN. press and 161 under KTS."],
    ],
    "fx35-2": [
      ["Standard day, 12,000 ft", 37, 70.7, 68, 76.2, "Fuel flow is 10.9 GPH per engine."],
    ],
    "fx35-3": [
      ["Between 6,000 and 8,000", 68, 53.5, 99, 65.5, "Interpolate halfway between 161 and 164 kt."],
    ],
    "fx35-4": [
      ["Standard day, 14,000 ft", 37, 76.2, 68, 81.7, "Use the KTS column: 160."],
    ],
  },
  36: {
    "fx36-1": [
      ["Find the intersection", 5, 57.4, 44.1, 89, "Where the 60° line crosses the 30 kt arc, read 15 left and 26 down.", [30.1, 69.4]],
    ],
    "fx36-2": [
      ["Find the intersection", 5, 32.7, 43.4, 89, "Where the 30° line crosses the 50 kt arc, drop straight down to 25.", [29.4, 44.7]],
    ],
    "fx36-3": [
      ["Find the intersection", 5, 57.4, 35.9, 89, "Rise from 15 on the bottom scale to the line midway between 40° and 50°.", [21.9, 69.4]],
    ],
    "fx36-4": [
      ["Find the intersection", 5, 53.8, 36.7, 89, "Halfway between the 20 and 30 arcs on the 40° line, look left to about 19.", [22.7, 65.8]],
    ],
  },
  37: {
    "fx37-1": [
      ["Temperature and altitude", 8, 52.8, 46, 92, "Go up from 20 °C to the 8,000 ft pressure altitude line, then across to the first reference line."],
      ["Read the ground roll", 66, 52.8, 99.5, 96, "Stop at the obstacle reference line and carry the value straight across. Ground roll is about 1,500 ft.", [81.7, 66.8]],
    ],
    "fx37-2": [
      ["Temperature and altitude", 8, 56, 46, 92, "Go up from 10 °C to the 6,000 ft pressure altitude line, then across to the first reference line."],
      ["Correct for weight", 40, 58, 72, 92, "Follow the guide lines down to 2,800 lb. The value drops to about 1,290 ft.", [45.3, 71.2]],
      ["Clear the obstacle", 78, 45.5, 99.5, 96, "Climb along the guide lines to 50 ft and read about 2,000 ft on the right scale.", [90.7, 57.5]],
    ],
    "fx37-3": [
      ["Temperature and altitude", 8, 55.8, 46, 92, "Go up from 30 °C to the 4,000 ft pressure altitude line, then across to the first reference line."],
      ["Correct for weight", 40, 57.8, 72, 92, "Follow the guide lines down to 2,600 lb. The value drops to about 1,200 ft.", [51.4, 72.9]],
      ["Correct for wind", 68, 57.1, 86, 96, "Follow the headwind lines down to 20 kt. Ground roll is about 870 ft.", [75.8, 79.1]],
      ["Clear the obstacle", 78, 58.2, 99.5, 96, "Climb along the guide lines to 50 ft and read about 1,350 ft on the right scale.", [90.7, 70.2]],
    ],
    "fx37-4": [
      ["Temperature and altitude", 8, 60, 46, 92, "Go up from 0 °C to the sea level line, then across to the first reference line."],
      ["Correct for wind", 68, 53.4, 86, 96, "Follow the dashed tailwind lines up to 10 kt. Ground roll is about 1,630 ft.", [72.7, 64.7]],
      ["Clear the obstacle", 78, 38.2, 99.5, 96, "Climb along the guide lines to 50 ft and read about 2,400 ft on the right scale.", [90.7, 50.2]],
    ],
    "fg37-1": [
      ["Temperature and altitude", 8, 55, 46, 92, "Go up from 20 °C to the 6,000 ft pressure altitude line, then across to the first reference line."],
      ["Read the ground roll", 66, 55, 99.5, 96, "Stop at the obstacle reference line and carry the value straight across. Ground roll is about 1,400 ft.", [81.7, 69]],
    ],
    "fg37-2": [
      ["Temperature and altitude", 8, 60, 46, 92, "Go up from 0 °C to the 2,000 ft pressure altitude line, then across to the first reference line."],
      ["Correct for wind", 68, 55.1, 86, 96, "Follow the headwind lines down to 10 kt. Ground roll is about 980 ft.", [72.7, 77.1]],
      ["Clear the obstacle", 78, 55.3, 99.5, 96, "Climb along the guide lines to 50 ft and read about 1,500 ft on the right scale.", [90.7, 67.3]],
    ],
  },
  38: {
    "fx38-1": [
      ["Table value", 78, 28, 99, 66, "At 7,500 ft and 32 °F the total is 1,255."],
      ["Apply note 2", 1, 74, 72, 86, "Increase by 10% for each 60 °F above standard."],
    ],
    "fx38-2": [
      ["Sea level values", 20, 28, 41, 66, "Ground roll 445, total 1,075."],
      ["Apply note 3", 1, 82, 99, 96, "Add 20% of the total to clear 50 ft to each distance."],
    ],
    "fx38-3": [
      ["2,500 ft roll", 39, 28, 60, 66, "The tabulated ground roll is 470."],
      ["Apply note 1", 1, 68, 60, 80, "Subtract 10% three times over, 30% in all."],
    ],
  },
  40: {
    "fx40-1": [
      ["Temperature and altitude", 8, 58.1, 46, 92, "Go up from 20 °C to the 4,000 ft pressure altitude line, then across to the first reference line."],
      ["Correct for wind", 68, 51.5, 86, 96, "Follow the headwind lines down to 10 kt. Ground roll is about 1,190 ft.", [75.1, 73.5]],
      ["Clear the obstacle", 78, 53.4, 99.5, 96, "Climb along the guide lines to 50 ft and read about 2,000 ft on the right scale.", [93.2, 65.4]],
    ],
    "fx40-2": [
      ["Temperature and altitude", 8, 56.4, 46, 92, "Go up from 10 °C to the 6,000 ft pressure altitude line, then across to the first reference line."],
      ["Read the ground roll", 66, 56.4, 99.5, 96, "Stop at the obstacle reference line and carry the value straight across. Ground roll is about 1,500 ft.", [84.2, 70.4]],
    ],
    "fx40-3": [
      ["Temperature and altitude", 8, 56.8, 46, 92, "Go up from 30 °C to the 4,000 ft pressure altitude line, then across to the first reference line."],
      ["Correct for weight", 40, 58.8, 72, 92, "Follow the guide lines down to 2,600 lb. The value drops to about 1,120 ft.", [54.3, 74.3]],
      ["Correct for wind", 68, 53.5, 86, 96, "Follow the headwind lines down to 10 kt. Ground roll is about 990 ft.", [75.1, 75.5]],
      ["Clear the obstacle", 78, 57.4, 99.5, 96, "Climb along the guide lines to 50 ft and read about 1,600 ft on the right scale.", [93.2, 69.4]],
    ],
    "fx40-4": [
      ["Temperature and altitude", 8, 51.3, 46, 92, "Go up from 20 °C to the 8,000 ft pressure altitude line, then across to the first reference line."],
      ["Correct for weight", 40, 53.3, 72, 92, "Follow the guide lines down to 2,600 lb. The value drops to about 1,520 ft.", [54.3, 70.3]],
      ["Read the ground roll", 66, 56.3, 99.5, 96, "Stop at the obstacle reference line and carry the value straight across. Ground roll is about 1,500 ft.", [84.2, 70.3]],
    ],
    "fx40-5": [
      ["Temperature and altitude", 8, 57.8, 46, 92, "Go up from 0 °C to the 6,000 ft pressure altitude line, then across to the first reference line."],
      ["Correct for weight", 40, 59.8, 72, 92, "Follow the guide lines down to 2,800 lb. The value drops to about 1,220 ft.", [48.2, 73.2]],
      ["Correct for wind", 68, 51.2, 86, 96, "Follow the dashed tailwind lines up to 10 kt. Ground roll is about 1,630 ft.", [75.1, 69.1]],
      ["Read the ground roll", 66, 55.1, 99.5, 96, "Stop at the obstacle reference line and carry the value straight across. Ground roll is about 1,650 ft.", [84.2, 69.1]],
    ],
    "fg40-2": [
      ["Temperature and altitude", 8, 53, 46, 92, "Go up from 10 °C to the 8,000 ft pressure altitude line, then across to the first reference line."],
      ["Clear the obstacle", 78, 43.2, 99.5, 96, "Climb along the guide lines to 50 ft and read about 3,000 ft on the right scale.", [93.2, 55.2]],
    ],
  },
  47: {
    "fx47-1": [
      ["Red over white", 3, 3, 50, 45, "The far lights are red and the near lights are white."],
    ],
    "fx47-2": [
      ["All red", 52, 50, 99, 92, "Both bars are red. You are low."],
    ],
    "fx47-3": [
      ["Start on path", 3, 3, 50, 45, "Red over white: on the glide path."],
      ["Now high", 3, 50, 50, 92, "White over white: above the glide path."],
    ],
  },
  49: {
    "fg49-2": [
      ["The marker for Runway 18", 56, 38, 78, 70, "Trace the short arm of the top marker eastward, then turn right to head south toward the circle."],
    ],
  },
  50: {
    "fx50-1": [
      ["Approach end for Runway 36", 40, 76, 58, 98, "Trace the short leg eastward, then turn left to head north along the long leg."],
    ],
    "fx50-2": [
      ["Runway 18", 40, 4, 58, 25, "Fly east on the short leg, then turn right to head south."],
      ["Runway 27", 76, 35, 95, 52, "Fly south on the short leg, then turn right to head west."],
    ],
    "fx50-3": [
      ["The quiet quadrant", 52, 50, 98, 98, "No base leg extends into this corner. Every pattern stays north or west."],
    ],
    "fx50-4": [
      ["Runway 27 and the wind", 48, 20, 96, 56, "The right-hand L shows a right turn to final. The cone’s wide end points northwest, on the right side of a westbound pilot."],
    ],
  },
  52: {
    "fx52-1": [
      ["Runway 32 row", 11, 36, 61, 43, "Follow RWY 32 to the LDA column: 7816."],
    ],
    "fx52-2": [
      ["Pattern altitudes", 10, 46, 66, 52, "The first number is MSL and the one in parentheses is AGL: 3000(1781)."],
    ],
    "fx52-3": [
      ["Airspace line", 9, 62, 64, 67, "Between 0600Z and 1130Z the surface area is Class E."],
    ],
    "fx52-4": [
      ["Approach sectors", 9, 59, 56, 64, "124.0 covers 180°–359° and 124.8 covers 360°–179°."],
    ],
    "fx52-5": [
      ["Runway 18", 10, 14, 60, 19, "Rgt tfc on the RWY 18 line."],
      ["Runway 35", 10, 31, 60, 36, "Rgt tfc again on the RWY 35 line."],
    ],
    "fx52-6": [
      ["Loup City runways", 10, 81, 45, 90, "The last runway line reads RWY 22: Road."],
    ],
  },
  58: {
    "fx58-1": [
      ["For 120, steer 116", 70, 2, 88, 56, "Read straight down from 120 to 116."],
    ],
    "fx58-2": [
      ["Between two columns", 45, 53, 72, 98, "Both neighbors add 4°. Halfway between 244 and 274 is 259."],
    ],
    "fx58-3": [
      ["Work upward", 17, 53, 31, 98, "Find 181 on the Steer row and look up to S, 180° magnetic."],
    ],
  },
  62: {
    "fx62-1": [
      ["From crab to downwind", 10, 5, 40, 40, "The nose points above the westbound track. Swinging all the way to south takes more than 90°."],
    ],
    "fx62-2": [
      ["Leaving upwind", 70, 5, 92, 30, "At 1, stop turning early so the nose stays crabbed into the wind."],
      ["Entering upwind", 70, 72, 92, 96, "At 4, the crab has already turned the nose partway upwind."],
    ],
    "fx62-3": [
      ["End of the downwind leg", 10, 60, 32, 96, "Coming down the left side with a tailwind, groundspeed peaks. Start turn 3 with the steepest bank."],
    ],
    "fx62-4": [
      ["Wind from the left", 20, 60, 82, 96, "Traveling left to right here, the wind blows from the field side. Angle the nose toward it."],
    ],
  },
  65: {
    "fg65-3": [
      ["Look for white on black", 61, 55, 98, 68, "L has a white 4 on black, meaning 4,000 ft remaining. Subtract the 1,500 ft you rolled."],
    ],
  },
  66: {
    "fx66-1": [
      ["Downwind entry", 8, 30, 28, 56, "Just after crossing the road with a tailwind, roll in to the steepest bank."],
    ],
    "fx66-2": [
      ["Coming off the upwind crossing", 46, 50, 74, 92, "Bank starts shallow at 4 and steepens toward 5."],
    ],
    "fx66-3": [
      ["First midpoint", 24, 6, 44, 26, "At 2 the track is perpendicular to the wind."],
      ["Second midpoint", 60, 74, 80, 94, "At 5 the track is again perpendicular to the wind, calling for the same medium bank."],
    ],
  },
  67: {
    "fx67-1": [
      ["Occupants", 59, 10, 97, 26, "Each 170 lb front occupant adds 145. The 150 lb rear passenger in the forward position adds 167."],
      ["Fuel", 33, 20, 56, 31, "60 gallons weigh 360 lb with a moment of 270. Add 60 for the baggage and sum everything."],
    ],
    "fx67-2": [
      ["Plot 3,200 lb at 76 in", 14, 52, 60, 95, "Go left along 3,200 lb to the 76 in line. The point is outside the forward edge.", [24, 60.5]],
    ],
    "fx67-3": [
      ["Compare the two columns", 73, 5, 97, 28, "On the 180 lb row read 200 under the forward position and 245 under the aft position (printed “Alt”)."],
    ],
    "fx67-4": [
      ["Subtract the burned fuel", 11, 30, 34, 36, "The 30 gal row lists 180 lb and 135. Take both away from the takeoff totals."],
    ],
    "fx67-5": [
      ["Check it on the graph", 14, 60, 60, 95, "At 2,800 lb and 82 in the point sits between the 2,200 and 2,400 moment lines, inside the envelope.", [36.1, 70.7]],
    ],
    "fx67-6": [
      ["Top of the outline", 30, 50, 60, 60, "Follow the flat top of the envelope right to the 3,400 label."],
    ],
  },
  72: {
    "fx72-1": [
      ["Drop down from C", 44, 12, 66, 90, "C sits just right of 120 mph. Follow the grid down to read about 125 mph.", [55.5, 20.3]],
    ],
    "fx72-2": [
      ["Above the curve at 100 mph", 36, 22, 60, 90, "At 100 mph and 3 G you are above the dashed curve, where the wing is stalled.", [46.4, 28.3]],
    ],
    "fx72-3": [
      ["The upper limit", 8, 12, 86, 30, "Trace the flat top of the envelope left to the scale. It reads just under 4, at 3.8 G."],
    ],
    "fx72-4": [
      ["The line at E", 74, 12, 92, 90, "Follow the boundary between yellow and red down to the speed scale, about 196 mph."],
    ],
    "fx72-5": [
      ["Leave the yellow band", 60, 40, 84, 90, "The caution range spans roughly 160 to 196 mph. Slow into the green area."],
    ],
  },
};

const view = ([title,l,t,r,b,text]) => ({ title, text, rect:[l/100,t/100,r/100,b/100] });
export const MORE_GUIDES = Object.fromEntries(Object.entries(guides).map(([n,steps]) => [n, steps.map(view)]));
export const moreAnswers = (n, id) => answers[n]?.[id]?.map(step => {
  const [,l,t,r,b,,point] = step;
  return { ...view(step), aim: point && [(point[0]-l)/(r-l), (point[1]-t)/(b-t)] };
});
export const MORE_ANSWERED = Object.keys(answers);
