// Coaching for the expanded figure questions in data/lessons/figq-more.js, grouped by lesson.
// notes: wrong choice → explanation. situations: [follow-up prompt, model answer].
export const notes = {
  gl3: {
    "fx02-1": {
      "2,770 lb": "That is 2,400 × 1.154, the load factor for a 30° bank. Move down one row to 45°, where n is 1.414. 2,400 × 1.414 ≈ 3,394 lb.",
      "4,800 lb": "Doubling the weight fits a 60° bank, where n is 2.000. At 45° the table gives 1.414, so the load is 2,400 × 1.414 ≈ 3,394 lb.",
    },
    "fx02-2": {
      "6,000 lb": "Twice the weight is the load in a 60° bank. Ten more degrees raises n from 2.000 to 2.923, so 3,000 × 2.923 = 8,769 lb.",
      "5,769 lb": "That is only the extra load above the airplane’s weight. The wings carry the whole load: 3,000 × 2.923 = 8,769 lb.",
    },
    "fx02-3": {
      "65°": "At 65° the curve is only about 2.4 G. Keep going right until the curve crosses the 4 G line, halfway between 70° and 80°.",
      "85°": "At 85° the curve has run off the top of the graph. The table lists 11.473 G there. The 4 G crossing is near 75°.",
    },
    "fx02-4": {
      "100 kt": "Multiplying stall speed by the full load factor of 2 overstates it. Stall speed grows with the square root of load factor: 50 × 1.41 ≈ 71 kt.",
      "60 kt": "A 60° turn adds about 41% to stall speed, twice the increase this answer assumes. 50 × √2 ≈ 71 kt.",
    },
    "fx02-5": {
      "60°": "60° is within limits at 2 G, but it is not the steepest. The next row, 70°, gives 2.923 G, still below 3.8.",
      "80°": "At 80° the table gives 5.747 G, well beyond 3.8. Back up one row to 70°, where the load factor is 2.923.",
    },
  },
  gl13: {
    "fx03-1": {
      "1,500 ft": "That reading skips the thin 10,000 ft pointer, which is just past 1. Add 10,000 ft to the 500 ft on the long pointer.",
      "11,500 ft": "The short pointer is halfway between 0 and 1, so no full thousand has passed. The reading is 10,000 + 500 = 10,500 ft.",
    },
    "fx03-2": {
      "4,500 ft": "That leaves out the thin pointer between 1 and 2, which adds 10,000 ft. The total is 14,500 ft.",
      "15,500 ft": "The short pointer has not reached 5. Count only the thousands it has passed: 10,000 + 4,000 + 500 = 14,500 ft.",
    },
    "fx03-3": {
      "10,500 ft": "The thin pointer is just before 1 and the short pointer is just before 0. Neither has reached 10,000 ft, so read 9,500 ft.",
      "15,500 ft": "The thin pointer just short of 1 has not passed 10,000 ft. Read 9,000 ft on the short pointer and 500 ft on the long one.",
    },
    "fx03-4": {
      "8 minutes": "Eight minutes covers 4,000 ft, the gap between altimeters 1 and 2. From altimeter 3 at 9,500 ft to 14,500 ft is 5,000 ft, or 10 minutes.",
      "12 minutes": "Twelve minutes would cover 6,000 ft. The climb from 9,500 ft to 14,500 ft is 5,000 ft, which takes 10 minutes at 500 ft per minute.",
    },
    "fx04-1": {
      "165 kt": "165 kt is the top of the green arc, the maximum structural cruising speed. The flap limit is the top of the white arc at 100 kt.",
      "60 kt": "60 kt is where the green arc begins. Flaps may be used up to the high end of the white arc, 100 kt.",
    },
    "fx04-2": {
      "208 kt": "About 208 kt is the red line, the never-exceed speed. Maximum structural cruising speed is where green meets yellow, at 165 kt.",
      "100 kt": "100 kt is the top of the white arc, the flap limit. Maximum structural cruising speed is the top of the green arc at 165 kt.",
    },
    "fx04-3": {
      "100 to 165 kt": "That span is in the green arc, the normal operating range. The caution range is the yellow arc from 165 to about 208 kt.",
      "60 to 100 kt": "That is where the white and green arcs overlap. The caution range is the yellow arc, from 165 to about 208 kt.",
    },
    "fx04-4": {
      "60 kt": "60 kt is the low end of the green arc, the stall speed in a specified configuration. The landing configuration stall speed is the low end of the white arc, 55 kt.",
      "100 kt": "100 kt is the high end of the white arc, the flap limit. The stall speed is at the low end, 55 kt.",
    },
    "fx04-5": {
      "75 kt": "That would take you down to 60 kt, the bottom of the green arc. You only need to reach the top of the white arc: 135 − 100 = 35 kt.",
      "30 kt": "30 kt is the margin from 135 kt up to the top of the green arc. To reach the 100 kt flap limit you must lose 35 kt.",
    },
    "fx05-1": {
      "80°": "80° in 40 seconds is 2° per second. The “2 MIN.” label means 360° in 120 seconds, or 3° per second, so 40 × 3 = 120°.",
      "240°": "240° in 40 seconds is 6° per second, twice standard rate. At 3° per second you turn 120°.",
    },
    "fx05-2": {
      "Loss of vacuum pressure": "Vacuum often drives the attitude and heading indicators. This turn coordinator is labeled “D.C. ELEC.”, so it depends on electrical power.",
      "A blocked static port": "The static port feeds the airspeed indicator, altimeter and VSI. This gyro instrument runs on electrical power, as its label shows.",
    },
    "fx06-1": {
      "045°": "045° is 135° to the right of 270°. A left turn decreases heading: 270 − 135 = 135°.",
      "225°": "225° is only a 45° left turn. Continue another 90° to reach 135°, the orange mark at the lower left of the dial.",
    },
    "fx06-2": {
      "240°": "240° is the long way around, turning left. Turning right from 270° through north to 030° is 90 + 30 = 120°.",
      "060°": "060° would take you only to 330°. From 270° it is 90° to north and 30° more to 030°.",
    },
    "fx06-3": {
      "Reset the compass to 270° to match": "The magnetic compass is the reference and has no adjustment knob. Set the heading indicator to match the compass.",
      "Turn 10° right and leave the setting": "Turning does not remove the 10° error. Realign the indicator with the compass using the adjustment knob.",
    },
    "fx07-1": {
      "10° left": "The horizon tilts up to the right, which puts the right wing below it. That is a right bank, and the pointer is on the 20° mark.",
      "30° right": "The pointer is on the second mark from the wide zero index. The marks go 10°, 20°, 30°, so this is 20°.",
    },
    "fx07-2": {
      "The wings of the airplane": "The wings are the fixed miniature airplane at C. B is the horizon bar, which moves with the gyro.",
      "The bank angle index": "Bank is read on the scale at the top near A. B points to the horizon bar across the middle of the dial.",
    },
    "fx07-3": {
      "On the third mark from the zero index": "The third mark, the first long one, is 30°. The next mark after it is 60°.",
      "On the fifth mark from the zero index": "The fifth mark is 90°, level with the horizon. Count 10°, 20°, 30° and then 60° at the fourth mark.",
    },
    "fx58-1": {
      "124°": "That adds 4° instead of subtracting. The card reads Steer 116 under For 120.",
      "120°": "120° ignores the deviation this card records. Steer 116 to make good 120° magnetic.",
    },
    "fx58-2": {
      "251°": "That subtracts the 4° correction. At both 240 and W the card adds 4°, so steer 259°.",
      "255°": "The card shows a 4° deviation on both sides of 255°. Apply it and steer 259°.",
    },
    "fx58-3": {
      "182°": "That applies the correction twice. Work backward from Steer 181 to For S, which is 180°.",
      "179°": "The card pairs a compass reading of 181 with magnetic south. Going from compass to magnetic here subtracts 1°.",
    },
  },
  fl1: {
    "fx09-1": {
      "Left aileron down, right aileron up": "That is the setting for a tailwind from the left. A is a headwind from the left, so raise the left aileron.",
      "Both ailerons neutral": "Neutral ailerons let a gust get under the upwind wing. With wind from A, hold the left aileron up.",
    },
    "fx09-2": {
      "Left aileron up, elevator neutral": "Those are headwind positions. C comes from behind on the left, so lower the left aileron and the elevator.",
      "Left aileron down, elevator up": "The aileron is right, but an up elevator lets a tailwind lift the tail. Hold the elevator down.",
    },
    "fx09-3": {
      "Wind from B": "B is a headwind from the right. That calls for the right aileron up.",
      "Wind from C": "C is a tailwind from the left, so the left aileron goes down. For the right aileron down, the tailwind must come from the right, at D.",
    },
    "fx09-4": {
      "A, left aileron up": "Heading north, the northeast is on your right. That is arrow B, so the right aileron goes up.",
      "D, right aileron down": "D is wind from behind. A northeast wind meets a northbound airplane from ahead, at B.",
    },
  },
  gl8: {
    "fx14-1": {
      "1,800 ft MSL": "1,800 ft is the base of the broken layer, BKN018. The overcast layer is OVC072, based at 7,200 ft MSL.",
      "8,900 ft MSL": "8,900 ft is the top of the overcast, TOP089. Its base is the number right after OVC: 7,200 ft MSL.",
    },
    "fx14-2": {
      "Between 7,200 and 8,900 ft MSL": "That band follows /IC and describes icing. Turbulence follows /TB: LGT 055-072.",
      "Between 1,800 and 5,500 ft MSL": "That is the broken cloud layer. The turbulence group /TB LGT 055-072 covers 5,500 to 7,200 ft.",
    },
    "fx14-3": {
      "Light rime from 5,500 to 7,200 ft": "Light between 5,500 and 7,200 ft describes the turbulence. The icing group is /IC LGT-MOD RIME 072-089.",
      "Moderate clear ice above 8,900 ft": "Above 8,900 ft the sky is clear (CLR ABV). The icing is light to moderate rime inside the upper layer.",
    },
    "fx14-4": {
      "7 °C with wind 080° at 21 kt": "The M in /TA M7 stands for minus, so the temperature is −7 °C.",
      "−17 °C with wind 210° at 8 kt": "/TA M7 is −7 °C. In /WV 08021 the first three digits are direction and the last two are speed: 080° at 21 kt.",
    },
    "fx14-5": {
      "1,200 ft, below the broken layer": "/FL120 is in hundreds of feet, so 12,000 ft. That is above the highest tops at 8,900 ft.",
      "8,000 ft, inside the overcast layer": "/FL120 is 12,000 ft. The overcast tops out at 8,900 ft and the report says CLR ABV, so the pilot was in the clear.",
    },
    "fx12-1": {
      "KMDW": "KMDW also has a 1 °C spread, but it reports rain (RA). Mist is coded BR, found at KLAX.",
      "KJFK": "KJFK reports fog (FG) with a 2 °C spread. KLAX has BR and a 1 °C spread.",
    },
    "fx12-2": {
      "700 ft MSL": "700 ft is the height above the ground. Add the 620 ft elevation to get 1,320 ft MSL.",
      "7,620 ft MSL": "OVC007 is 700 ft, not 7,000. Adding 620 gives 1,320 ft MSL.",
    },
    "fx15-1": {
      "200° at 12 kt, steady": "20012KT holds only until 2200Z. The FM122200 group is in effect at 2300Z.",
      "350° at 12 kt, steady": "35012KT belongs to the following FM group. At 2300Z use 33015G20KT.",
    },
    "fx15-2": {
      "2,500 ft": "2,500 ft is the overcast layer. The ceiling is the lowest broken or overcast layer, BKN015.",
      "3,000 ft": "BKN030 is from the opening period, which ended at 2200Z.",
    },
    "fx15-3": {
      "Wind 140° at 8 kt, broken at 3,000 ft": "Those conditions end at 1600Z, when FM051600 takes over.",
      "Visibility 1½ SM in mist": "The temporary mist applies only from 1300Z to 1600Z. By 1800Z the sky is forecast clear.",
    },
    "fx15-4": {
      "Wind 200° at 13 kt, overcast at 2,000 ft": "That was before the change between 0600Z and 0800Z on the 6th. By 1200Z the new conditions prevail.",
      "Thunderstorms with 2 SM and 800 ft overcast": "The thunderstorm probability covered 0000Z to 0600Z only.",
    },
    "fx17-1": {
      "+43 °C, wind 230° at 61 kt": "The header says TEMPS NEG ABV 24000, so 43 means −43 °C.",
      "−3 °C, wind 236° at 14 kt": "Split the group in pairs: 23 for direction, 61 for speed, 43 for temperature.",
    },
    "fx17-2": {
      "115 kt": "115 kt treats the wind as a headwind. Wind from 270° is directly behind an eastbound flight.",
      "140 kt": "That ignores the wind. Add the 25 kt tailwind to get 165 kt.",
    },
    "fx17-3": {
      "6,000 and 9,000 ft": "Both of those are above freezing, at +7 and +2 °C.",
      "12,000 and 18,000 ft": "Both are already below freezing. The crossing lies between +2 at 9,000 and −4 at 12,000.",
    },
  },
  gl14: {
    "fx28-1": {
      "Indicator 2": "Indicator 2 has 210° set with FROM, which is the 210° radial. With 210° set you need a TO flag to be on the 030° radial.",
      "Indicator 8": "Indicator 8 has 030° set with TO. Flying 030° toward the station puts you on the 210° radial.",
    },
    "fx28-2": {
      "Indicator 9": "Indicator 9 shows 030° FROM, the 030° radial. To be southwest of the station with 030° set, the flag must read TO.",
      "Indicator 5": "Indicator 5 shows 210° TO, which places you on the 030° radial, opposite the one you want.",
    },
    "fx28-3": {
      "West": "West of the station the 210° course would lie to your left, giving a left needle as in indicator 6.",
      "East": "East of the station a 210° course gives a TO flag. Indicator 3 shows FROM, so you are on the southwest side.",
    },
    "fx28-4": {
      "Indicator 3": "Indicator 3’s right needle puts you on the other side of the 210° course, south of the station.",
      "Indicator 4": "Indicator 4 has a left needle but shows TO, which places you north of the station.",
    },
    "fx28-5": {
      "North": "North of the station you would see a left needle with 210° TO, as in indicator 4.",
      "South": "South of the station the flag would read FROM with 210° set. Indicator 1 shows TO.",
    },
    "fx28-6": {
      "They fit opposite sides of the VOR": "Reversing the OBS flips both the flag and the needle. The two indications describe the same place.",
      "Indicator 7 is north of the VOR": "030° TO means the station is to the northeast, so the aircraft is in the southwest half, the same as indicator 3.",
    },
    "fx28-7": {
      "Right; the station is ahead": "When your heading agrees with the OBS, turn toward the needle. Here the needle is left.",
      "Left; the station is behind": "The TO flag and a heading that matches the OBS mean the station is ahead of you.",
    },
    "fx27-1": {
      "1530Z": "1530Z adds 6 hours, the Central standard offset. Daylight time adds 5, giving 1430Z.",
      "0430Z": "That subtracts 5 hours. Going from local time to UTC, add them: 0930 + 5 = 1430Z.",
    },
    "fx27-2": {
      "1700": "1700 subtracts 4 hours, the daylight offset. Eastern standard time is 5 hours behind UTC.",
      "0200": "That adds 5 hours. The table’s offsets are for going to UTC, so subtract when coming back.",
    },
    "fx27-3": {
      "1700": "1700 is the arrival time on the Pacific clock. Utah is an hour ahead, so it is 1800 there.",
      "1600": "That shifts the clock the wrong way. Flying east, local time is later: 1800.",
    },
    "fx27-4": {
      "1200Z on the 10th": "That subtracts 8 hours. Add 8 to Pacific standard time, which carries you past midnight UTC.",
      "0300Z on the 11th": "0300Z uses the 7-hour daylight offset. Standard time adds 8 hours, giving 0400Z.",
    },
    "fx52-1": {
      "8,649 ft": "8,649 ft is the takeoff run available. The LDA for Runway 32 is shorter, 7,816 ft.",
      "8,286 ft": "8,286 ft is the accelerate-stop distance for Runway 32. Read one column farther for LDA–7816.",
    },
    "fx52-2": {
      "2,219 ft MSL": "2,219 ft MSL is the standard pattern, 1,000 ft above the field. Heavy military jets use 3,000 ft MSL.",
      "1,781 ft MSL": "1,781 is the height above the airport, shown in parentheses. The MSL figure is 3,000.",
    },
    "fx52-3": {
      "Class C": "Class C applies from 1130 to 0600Z. At 0800Z the other-times rule applies: Class E.",
      "Class G": "The entry names Class E for the hours when Class C service is off.",
    },
    "fx52-4": {
      "124.8": "124.8 serves aircraft in the 360°–179° sector, east of the field. From the west you are near 270°.",
      "118.5": "118.5 is the tower and CTAF. Approach control for the western sector is 124.0.",
    },
    "fx52-5": {
      "Runways 17 and 36": "Those are the opposite ends. “Rgt tfc” is printed after RWY 18 and RWY 35.",
      "Runways 32 and 35": "Runway 35 is correct, but Runway 32 has no right traffic note. Runway 18 does.",
    },
    "fx52-6": {
      "Trees": "Trees are listed for Runways 34 and 04. The Runway 22 line says “Road.”",
      "A pole": "A pole is noted on Runway 32 at Lincoln. At Loup City, Runway 22 lists a road.",
    },
    "fx26-1": {
      "17 NM": "17 NM would end near Sanborn. The full leg spans a little under the 30 NM mark on the scale.",
      "37 NM": "37 NM overshoots Barnes County by about ten miles. The leg measures about 27 NM.",
    },
    "fx26-2": {
      "18 minutes": "In 18 minutes at 105 kt you cover about 31 NM. This leg is about 42 NM.",
      "32 minutes": "32 minutes would cover 56 NM. About 42 NM at 105 kt takes 24 minutes.",
    },
    "fx26-3": {
      "352°": "352° is the course for the return trip north. Flying from Cooperstown to Barnes County is southbound.",
      "142°": "142° would carry you well east of Barnes County. The route runs just east of due south.",
    },
    "fx26-4": {
      "218°": "218° is the inbound direction back to Jamestown. Cooperstown is northeast, near 038°.",
      "068°": "068° points too far east, toward the right edge below Cooperstown. The measured course is about 038°.",
    },
    "fx26-5": {
      "47°25′N 97°54′W": "Longitude increases westward. The field is about 6 minutes west of the 98° line, so 98°06′W.",
      "47°35′N 98°06′W": "The 47°30′ parallel passes north of the field. Count about 5 minutes south of it to 47°25′N.",
    },
    "fx26-6": {
      "214°": "214° is the course back toward Jamestown. Outbound past Wimbledon the chart prints 034°.",
      "087°": "087° is the airway running east toward Barnes County. The airway by Wimbledon is marked 034°.",
    },
    "fx26-7": {
      "2,811 ft": "That subtracts the 689 ft height above ground. Use the top number, 2,149 ft MSL.",
      "1,588 ft": "1,588 ft is the clearance over the 1,912 ft obstacle to the southwest. The one north of Sanborn reaches 2,149 ft.",
    },
    "fx21-1": {
      "27 NM": "27 NM north of Garrison puts you only about 6 NM past the 48° parallel. Minot is about ten miles farther.",
      "47 NM": "47 NM would put Garrison down near Underwood. The measured leg is about 37 NM.",
    },
    "fx21-2": {
      "20 minutes": "At 2 NM per minute, 20 minutes covers only 40 NM. The route is about 60 NM.",
      "40 minutes": "40 minutes at 120 kt is 80 NM, well past Minot. About 60 NM takes 30 minutes.",
    },
    "fx21-3": {
      "318°": "318° is the reciprocal, from Washburn back to Garrison.",
      "108°": "108° heads mostly east toward Turtle Lake. Washburn is farther south, on a course near 138°.",
    },
    "fx21-4": {
      "1,937 ft": "1,937 is the airport elevation in feet MSL. Runway length is the 37 after *L.",
      "370 ft": "The runway figure is in hundreds of feet, so 37 means 3,700 ft.",
    },
    "fx20-3": {
      "1,049 ft": "1,049 is the elevation of the top above sea level. The height above ground is in parentheses.",
      "23 ft": "23 ft is the ground elevation, the difference between the two numbers.",
    },
    "fx23-1": {
      "966 ft": "966 ft subtracts the height above ground. Use the MSL value, 1,548.",
      "1,534 ft": "1,534 ft is the towers’ own height above ground, not your clearance.",
    },
    "fx23-2": {
      "An airport with a control tower": "Towered airports are shown in blue. A magenta flag marks a visual checkpoint.",
      "A parachute jumping area": "Parachute areas use a small parachute symbol. The flag identifies a reporting point.",
    },
    "fx22-1": {
      "A private land airport": "The anchor symbol marks a water landing area. Private fields show an R in a circle.",
      "An airport with a part-time tower": "Towered airports are blue. Nothing in the entry shows a tower. The anchor marks a seaplane base.",
    },
    "fx22-2": {
      "2,945 ft MSL": "2,945 ft is the top of the obstacle. Subtract its 316 ft height to find the ground.",
      "3,261 ft MSL": "That adds the height. The base is lower than the top: 2,945 − 316 = 2,629 ft.",
    },
    "fx22-3": {
      "122.8": "122.8 is the airport CTAF. The VOR box shows 108.8.",
      "135.075": "135.075 is the AWOS broadcast. Look in the blue VOR-DME box for 108.8.",
    },
  },
  ap5: {
    "fx47-1": {
      "Illustration B": "B has white over red, which a two-bar VASI does not display. On the glide path you see red over white, as in A.",
      "Illustration C": "All white in C means you are above the glide path. Look for red over white in A.",
    },
    "fx47-2": {
      "Increase your descent to regain the glide path": "Descending faster is the fix for all white. All red means you are low, so reduce the descent.",
      "Hold this path, since it is correct": "The correct path shows red over white. Both bars red warns that you are below the glide path.",
    },
    "fx47-3": {
      "You went below the glide path": "Going low turns the lights all red. In C they are all white, so you are high.",
      "You are back on the glide path": "A was on the glide path. The change to all white in C shows you have drifted above it.",
    },
  },
  ap6: {
    "fx50-1": {
      "Right-hand traffic": "Right-hand traffic belongs to Runway 18, shown by the top marker. The bottom marker serves Runway 36 and shows a left turn from base to final.",
      "Straight-in approaches": "The L-shaped markers depict base and final legs. For Runway 36 the turn from base to final is to the left.",
    },
    "fx50-2": {
      "Runways 36 and 9": "Those two use left traffic. The top and right markers show right turns onto final for 18 and 27.",
      "Runways 27 and 36": "Runway 27 is right traffic, but the bottom marker for Runway 36 shows a left turn. Runway 18 is the other right pattern.",
    },
    "fx50-3": {
      "Northwest": "The markers for Runways 36, 18, 9 and 27 all put traffic north or west. The open quadrant is the southeast.",
      "Southwest": "Left traffic for Runway 36 and right traffic for Runway 18 both lie west of the field. The avoided area is southeast.",
    },
    "fx50-4": {
      "Left traffic, right quartering headwind": "The wind is right, but the marker east of the circle shows a right turn from base to final for Runway 27.",
      "Right traffic, left quartering headwind": "Heading west, north is on your right. A northwest wind therefore comes from ahead and to the right.",
    },
  },
  fl6: {
    "fx62-1": {
      "Turn 1": "After turn 1 you roll out crabbed right, short of a full 90° change. Turn 2 starts from that crab and needs more than 90°.",
      "Turn 4": "Entering turn 4 you are already crabbed toward the upwind heading, so less than 90° remains.",
    },
    "fx62-2": {
      "Turns 2 and 3": "Turns 2 and 3 lead into and out of the downwind leg. Both exceed 90°.",
      "Turns 3 and 4": "Turn 4 is under 90°, but turn 3 leaves downwind and continues into a crab, so it exceeds 90°.",
    },
    "fx62-3": {
      "Turn 1": "Turn 1 begins on the upwind leg, where groundspeed is lowest and the bank starts shallow.",
      "Turn 4": "Turn 4 rolls out upwind at low groundspeed, so its bank is shallow. The steepest entry is at turn 3.",
    },
    "fx62-4": {
      "Right of the track, away from the field": "Crabbing right would turn the nose downwind and increase drift. The wind is from the left on this leg.",
      "Straight along the track": "With the nose on the track, the crosswind would push you away from the field. Crab left into the wind.",
    },
    "fx66-1": {
      "Point 2": "At point 2 you are crosswind with a medium bank. The steepest bank is at point 1, where groundspeed is highest.",
      "Point 3": "At point 3 you are heading upwind at the lowest groundspeed, so the bank is shallowest there.",
    },
    "fx66-2": {
      "It should decrease": "Decreasing bank belongs between points 1 and 3. After point 4 groundspeed rises, so the bank must steepen.",
      "It should stay constant": "A constant bank would let the wind distort the half circle. Steepen gradually as groundspeed builds.",
    },
    "fx66-3": {
      "Points 1 and 3": "Point 1 is downwind with the steepest bank and point 3 is upwind with the shallowest.",
      "Points 4 and 6": "Point 4 begins upwind with a shallow bank. Point 6 ends downwind with a steep bank.",
    },
  },
  vs1: {
    "fx72-1": {
      "About 64 mph": "64 mph at A is the normal 1 G stall speed. Maneuvering speed is below C, near 125 mph.",
      "About 160 mph": "160 mph at D is maximum structural cruise speed. Maneuvering speed is where the stall curve meets the load limit at C.",
    },
    "fx72-2": {
      "The wing suffers structural damage": "At 100 mph the stall curve is near 2.4 G, well below the 3.8 G limit. The wing stalls before the load gets that high.",
      "The airplane stays in the normal range": "3 G at 100 mph lies above the dashed stall curve, outside the normal range. The wing cannot make that much lift there.",
    },
    "fx72-3": {
      "2.8 G": "About 2.8 G is where the gust lines meet at the right. The upper boundary of the envelope, C to E, is near 3.8 G.",
      "5.0 G": "5 G is just the top of the chart, inside the structural damage area. The limit line runs along 3.8 G.",
    },
    "fx72-4": {
      "About 160 mph": "160 mph at D begins the caution range. Never-exceed speed is the red line at E, near 196 mph.",
      "About 220 mph": "220 mph is where the white gust lines converge, already inside the damage area. The limit is the line at E.",
    },
    "fx72-5": {
      "Hold 180 mph, inside the normal range": "180 mph is in the yellow caution range. The normal operating range ends near 160 mph.",
      "Slow only to 170 mph": "170 mph is still in the caution range. Get below D, about 160 mph, and slower still in strong turbulence.",
    },
  },
  gl5: {
    "fx67-1": {
      "2,476 at 3,000 lb": "2,476 uses 204 for the rear passenger, the aft seat column. The forward column gives 167, for a total of 2,439.",
      "2,169 at 2,640 lb": "That leaves out the fuel. Sixty gallons add 360 lb and a moment of 270.",
    },
    "fx67-2": {
      "Inside the envelope": "At 3,200 lb the forward limit is near 79 in. A CG of 76 in is to the left of that edge.",
      "Above the maximum weight": "The envelope reaches about 3,400 lb, so 3,200 lb is allowed. The problem is that 76 in is too far forward.",
    },
    "fx67-3": {
      "It increases by 245": "245 is the whole moment in the aft position. Subtract the 200 already counted to get the 45 increase.",
      "It increases by 25": "25 is the change in arm, from 111 to 136 in. The moment change is 245 − 200 = 45.",
    },
    "fx67-4": {
      "Moment 2,677 at 2,920 lb": "Burning fuel removes moment. Subtract 135 from 2,542 to get 2,407.",
      "3,070 lb, moment 2,407": "The moment is right, but that subtracts only 30 lb. The fuel table shows 30 gal weighs 180 lb.",
    },
    "fx67-5": {
      "84.0 in": "84.0 in would need a moment of 2,352 at this weight. 229,600 ÷ 2,800 = 82.0 in.",
      "80.0 in": "80.0 in corresponds to a moment of 2,240. Dividing 229,600 by 2,800 gives 82.0 in.",
    },
    "fx67-6": {
      "3,600 lb": "3,600 lb is only the top of the grid. The heavy outline stops near 3,400 lb.",
      "3,000 lb": "3,000 lb is where the aft limit is widest. The top of the outline is near 3,400 lb.",
    },
    "fx40-1": {
      "1,200 ft": "1,200 ft is the ground roll. Continue up the obstacle guides to 50 ft to find the 2,000 ft total.",
      "2,900 ft": "About 2,900 ft results from using the tailwind guides. A 10 kt headwind shortens the run, giving 2,000 ft.",
    },
    "fx40-2": {
      "2,500 ft": "2,500 ft includes clearing a 50 ft obstacle. Ground roll is read at the obstacle reference line: 1,500 ft.",
      "1,200 ft": "1,200 ft matches the 4,000 ft line. Move up to the 6,000 ft line and read 1,500 ft.",
    },
    "fx40-3": {
      "2,200 ft": "About 2,200 ft skips the weight correction. Following the guides down to 2,600 lb brings the total to 1,600 ft.",
      "1,000 ft": "1,000 ft is the ground roll alone. Add the climb over the obstacle by following the last guides up to 1,600 ft.",
    },
    "fx40-4": {
      "2,000 ft": "2,000 ft is the roll at 2,950 lb. Correcting down to 2,600 lb gives about 1,500 ft.",
      "2,500 ft": "2,500 ft is the total over a 50 ft obstacle. The ground roll is the 1,500 ft read before that panel.",
    },
    "fx40-5": {
      "1,100 ft": "1,100 ft applies a headwind. For a tailwind, follow the steep dashed guides upward to about 1,650 ft.",
      "1,250 ft": "About 1,250 ft is close to the calm-wind roll. The 10 kt tailwind stretches it to roughly 1,650 ft.",
    },
    "fx37-1": {
      "2,250 ft": "About 2,250 ft is the total over a 50 ft obstacle. Ground roll stops at the reference line near 1,500 ft.",
      "1,250 ft": "1,250 ft is too low for 8,000 ft at 20 °C. That intersection lines up with 1,500 ft.",
    },
    "fx37-2": {
      "1,300 ft": "About 1,300 ft is the ground roll. Follow the obstacle guides up to 50 ft for a 2,000 ft total.",
      "2,500 ft": "2,500 ft is well above this trace. From a roll near 1,300 ft the guides lead to 2,000 ft.",
    },
    "fx37-3": {
      "1,900 ft": "About 1,900 ft ignores the wind. A 20 kt headwind cuts the total to roughly 1,350 ft.",
      "900 ft": "About 900 ft is the ground roll. The question asks for the total over 50 ft, near 1,350 ft.",
    },
    "fx37-4": {
      "1,400 ft": "About 1,400 ft treats the wind as a headwind. Use the dashed tailwind guides to reach roughly 2,400 ft.",
      "1,650 ft": "Around 1,650 ft is either the calm total or the tailwind ground roll. With the tailwind and the obstacle it is about 2,400 ft.",
    },
    "fx08-1": {
      "4,500 ft": "That is too low for 100 °F. Follow 100 °F up to the 3,000 ft diagonal and read about 6,000 ft.",
      "7,500 ft": "7,500 ft lies near the 4,000 ft diagonal at this temperature. The 3,000 ft line gives about 6,000 ft.",
    },
    "fx08-2": {
      "5,000 ft": "5,000 ft is the pressure altitude. At 60 °F the air is warmer than standard there, raising density altitude to about 6,000 ft.",
      "7,000 ft": "7,000 ft would fit a warmer day or higher pressure altitude. At 5,000 ft and 60 °F the chart shows 6,000 ft.",
    },
    "fx08-3": {
      "10,200 ft": "Adding the correction instead of subtracting leads above 10,000 ft. At 30.5 subtract 531 ft, then read 9,000 ft.",
      "8,000 ft": "8,000 ft is the pressure altitude. The 50 °F air is warmer than standard, so density altitude is about 9,000 ft.",
    },
    "fx08-4": {
      "3,500 ft": "3,500 ft corresponds to roughly 80 °F on the 2,000 ft line. Continue to 100 °F for 5,000 ft.",
      "6,500 ft": "6,500 ft is above even the 3,000 ft line at 100 °F. Use the 2,000 ft line and read 5,000 ft.",
    },
    "fx34-1": {
      "11": "About 11 is the value on the front seat line. Rear passengers sit farther aft, so 300 lb adds about 22.",
      "14.5": "14.5 is on the fuel line. Use the rear passenger line, which reaches about 22 at 300 lb.",
    },
    "fx34-2": {
      "4.5": "4.5 would fit the front seat line at 120 lb. Twenty gallons is 120 lb on the fuel line, about 5.7.",
      "8.7": "8.7 is near the value for 30 gal. Find the 20 gal dot on the fuel line and read about 5.7.",
    },
    "fx34-3": {
      "About 83.8 at 2,100 lb, inside normal limits": "Adding 3.8 uses the front seat line. The baggage line gives about 9.4 for 100 lb.",
      "About 104 at 2,100 lb, aft of normal limits": "104 would require adding 24. The baggage line shows only about 9.4, keeping you well inside the envelope.",
    },
    "fx34-4": {
      "Normal category alone": "At 1,900 lb the dashed utility limit is near 77. A value of 72 is left of it, inside both envelopes.",
      "Neither, the CG is too far forward": "The forward limit at 1,900 lb is near 66. Your 72 is inside the envelope.",
    },
    "fx34-5": {
      "The CG is forward of the limit": "Too far forward would be left of about 62. At 90 the point is right of the envelope, so the CG is aft.",
      "The loading is in the normal category": "At 1,800 lb the normal envelope ends near 85. A moment of 90 is outside it.",
    },
    "fx35-1": {
      "20.4 inHg and 158 kt": "Those are standard-day values. Use the right-hand block for ISA +20 °C.",
      "19.8 inHg and 155 kt": "Those come from the ISA −20 °C block. The warm day is on the right: 21.0 inHg and 161 kt.",
    },
    "fx35-2": {
      "21.8 gal": "21.8 gal covers one engine. The column is per engine, so double it for 43.6 gal.",
      "46.0 gal": "46.0 gal uses 11.5 gal/h. At 12,000 ft on a standard day the flow is 10.9 gal/h per engine.",
    },
    "fx35-3": {
      "About 159 kt": "About 159 kt fits the standard-day block. An IOAT of 24 °C at that height belongs to the ISA +20 °C block.",
      "About 187 kt": "187 is the interpolated value in mph. The knot values 161 and 164 average about 162 kt.",
    },
    "fx35-4": {
      "276 NM": "276 uses 184, the mph figure. At 160 kt, 1.5 hours covers 240 NM.",
      "160 NM": "160 NM is one hour of travel. Multiply by 1.5 for 240 NM.",
    },
    "fx38-1": {
      "1,255 ft": "1,255 ft is the uncorrected value at 32 °F. Add 10% for the 60 °F increase.",
      "About 1,130 ft": "That subtracts 10%. Hotter air lengthens the landing, so add 10% to 1,255.",
    },
    "fx38-2": {
      "534 ft": "534 ft adds 20% of the ground roll. Note 3 says to add 20% of the total over 50 ft, which is 215 ft.",
      "1,290 ft": "1,290 ft is the corrected total over the obstacle. For ground roll add 215 to 445.",
    },
    "fx38-3": {
      "423 ft": "423 ft removes only 10%. Twelve knots is three increments of 4 kt, so remove 30%.",
      "611 ft": "That adds 30%. A headwind shortens the roll: 470 × 0.7 = 329 ft.",
    },
  },
  gl4: {
    "fx31-1": {
      "Runway 19": "The Runway 19 line lists only PAPI. “Rgt tfc” appears on the Runway 01 line.",
      "Runway 05": "Runway 05 lists an approach light system and PAPI. Look under Runway 01–19 for the right traffic note.",
    },
    "fx31-2": {
      "Key the microphone on 122.05": "122.05 is the Boise Radio outlet. The remarks say to activate the lights on the CTAF, 122.8.",
      "Call on 135.075": "135.075 is the AWOS weather broadcast. Lighting is activated on the CTAF, 122.8.",
    },
    "fx31-3": {
      "1800": "That applies the 7-hour offset to 0100Z and misses the ‡. In daylight time the hours are one hour earlier than shown: 0000Z − 7 = 1700.",
      "0800": "That adds 7 hours to 0100Z. The ‡ moves the end to 0000Z, and local time here is behind UTC, so subtract: 0000Z − 7 = 1700.",
    },
    "fx31-4": {
      "5,400 ft": "5,400 ft applies to Runways 01 and 19. The RWY 23 row shows 7,400 ft.",
      "7,300 ft": "No reduction is listed. All four declared distances for Runway 23 equal the full 7,400 ft.",
    },
    "fx31-5": {
      "Runway 23": "Runway 23 has REIL, runway end identifier lights. MALSR is listed for Runway 05.",
      "Runway 01": "Runway 01 also has REIL. Only the Runway 05 line shows MALSR.",
    },
  },
  wx1: {
    "fx36-1": {
      "26 kt headwind, 15 kt crosswind": "Those are reversed. At 60° off the runway most of the wind is crosswind.",
      "21 kt headwind, 21 kt crosswind": "Equal components occur at 45°. From 270° to 330° is 60°, giving 15 kt headwind and 26 kt crosswind.",
    },
    "fx36-2": {
      "43 kt": "About 43 kt is the headwind component. Drop down from the intersection to read the 25 kt crosswind.",
      "35 kt": "35 kt would come from a 45° angle. Runway 4 and 070° differ by 30°, so the crosswind is 25 kt.",
    },
    "fx36-3": {
      "About 15 kt": "At 45° only about 70% of the wind is crosswind, so the total wind can be near 21 kt.",
      "About 30 kt": "30 kt works at a 30° angle. At 45° it would give about 21 kt of crosswind.",
    },
    "fx36-4": {
      "16 kt": "16 kt is the crosswind component. Read horizontally to the left scale for the 19 kt headwind.",
      "23 kt": "23 kt fits an angle near 20°. Here the angle is 40°, leaving about 19 kt of headwind.",
    },
  },
  gl10: {
    "fx20-1": {
      "1,200 ft MSL": "1,200 ft is the floor in the sector marked 40 over 12. Here the lower number is 20.",
      "4,000 ft MSL": "4,000 ft is the ceiling of the Class C. The floor is the bottom number, 2,000 ft MSL.",
    },
    "fx20-2": {
      "Class C airspace above 2,000 ft MSL": "Class C limits are printed in magenta as a fraction. A blue dashed box shows a Class D ceiling.",
      "Class D airspace starting at 2,000 ft MSL": "The boxed number is the ceiling. This Class D runs from the surface up to, but not including, 2,000 ft MSL.",
    },
    "fx23-3": {
      "Inside, at its 4,500 ft MSL ceiling": "The top number over SFC is 41, meaning 4,100 ft MSL.",
      "Inside, since it has no upper limit": "Class C has a charted ceiling. At Savannah the 41 over SFC sets it at 4,100 ft MSL.",
    },
  },
};

export const situations = {
  gl3: {
    "fx02-3": ["Why does adding 10° of bank matter much more at 70° than at 20°?", "Load factor grows slowly at shallow banks and very quickly at steep ones. From 20° to 30° it barely changes, but from 70° to 80° it nearly doubles."],
    "fx02-5": ["Your airplane’s limit is 4.4 G. Using the Figure 2 table, what is the steepest listed bank you could hold in level flight?", "70°, at 2.923 G. The next listed bank, 80°, requires 5.747 G, which exceeds 4.4 G."],
  },
  gl13: {
    "fx03-1": ["On an altimeter the thin pointer is between 1 and 2, the short pointer is between 2 and 3, and the long pointer is on 4. What is the altitude?", "12,400 ft. Add 10,000 ft from the thin pointer, 2,000 ft from the short pointer and 400 ft from the long one."],
    "fx03-2": ["The short pointer on an altimeter looks close to 7 and the long pointer is on 9. Is the altitude 6,900 or 7,900 ft?", "6,900 ft. The short pointer has not reached 7 yet. It will get there when the long pointer reaches 0."],
    "fx03-3": ["Which pointer should you check first to avoid a 10,000 ft error when reading a three-pointer altimeter?", "Check the thin 10,000 ft pointer first, then the short thousands pointer, and finish with the long hundreds pointer."],
    "fx04-1": ["You are indicating 110 kt and the white arc ends at 85 kt. What must happen before you extend full flaps?", "Slow to 85 kt or less. The top of the white arc is the maximum flap extended speed."],
    "fx04-2": ["What does the boundary between the green and yellow arcs tell you in rough air?", "It is the maximum structural cruising speed. Stay at or below it in turbulence, because the yellow arc is meant for smooth air only."],
    "fx04-3": ["In a descent the needle enters the yellow arc and you start to feel bumps. What should you do?", "Slow down into the green arc. The yellow caution range is intended only for smooth air, and even then with caution."],
    "fx04-4": ["Which end of which arc shows the stalling speed in the landing configuration?", "The low end of the white arc. That speed is VSO, measured with flaps and gear in the landing position."],
    "fx04-5": ["Your white arc tops out at 85 kt and you are flying at 105 kt. How much speed must you lose to extend full flaps?", "At least 20 kt. The top of the white arc marks the maximum flap extended speed."],
    "fx05-2": ["Why is the turn coordinator in many airplanes powered differently from the attitude indicator?", "Separate power sources keep one gyro instrument working if the other source fails. A vacuum failure then leaves the electric turn coordinator available."],
    "fx06-1": ["From a heading of 200° you turn left 90°. What is the new heading?", "110°. Left turns decrease the heading, so subtract 90 from 200."],
    "fx06-3": ["Why wait for straight, unaccelerated flight before resetting the heading indicator?", "The magnetic compass is only reliable then. Turns and speed changes cause compass errors that you would copy into the heading indicator."],
    "fx07-1": ["On an attitude indicator the horizon bar is high on the left and the left wing of the miniature airplane is below it. Which way are you banked?", "To the left. The wing of the miniature airplane that sits below the horizon bar is the low wing."],
    "fx07-2": ["What is the relationship of the miniature airplane to the horizon bar meant to match?", "It matches the relationship of the real airplane to the actual horizon, showing both pitch and bank."],
    "fx07-3": ["Which bank angles are marked on a typical attitude indicator from wings level outward?", "Conventional scales are usually marked at 10°, 20°, 30°, 60° and 90°. Many newer displays add a 45° mark."],
    "fx58-1": ["What error does a compass correction card account for?", "Deviation, the error caused by magnetic fields inside the airplane itself."],
    "fx58-2": ["A card says for 030 steer 028 and for 060 steer 058. What do you steer for 045°?", "043°. Both neighboring entries subtract 2°, so apply the same correction between them."],
    "fx58-3": ["If a card says for 090 steer 093, and your compass shows 093, what is your magnetic heading?", "090°. Read the card in reverse, from the steer value back to the magnetic heading."],
  },
  fl1: {
    "fx09-1": ["While taxiing with a quartering headwind from the right, which way do you turn the yoke?", "To the right, into the wind. That raises the right aileron and helps keep the upwind wing down."],
    "fx09-2": ["Why do you hold the elevator down when taxiing with a strong tailwind?", "Wind from behind striking a lowered elevator pushes the tail down, which helps keep the airplane from being upset."],
    "fx09-3": ["What short memory aid covers aileron use for quartering winds while taxiing?", "Turn into a headwind and dive away from a tailwind. The upwind aileron is up for a headwind and down for a tailwind."],
    "fx09-4": ["You are taxiing east and the wind is from the northwest. Is it a headwind or tailwind, and from which side?", "A quartering tailwind from the left. Lower the left aileron and hold the elevator down."],
  },
  gl8: {
    "fx14-1": ["A PIREP reads /SK OVC045-TOP070. How thick is that cloud layer?", "2,500 ft thick. The base is 4,500 ft MSL and the top is 7,000 ft MSL."],
    "fx14-2": ["What does /TB MOD 080-100 in a PIREP tell you?", "The pilot met moderate turbulence between 8,000 and 10,000 ft MSL."],
    "fx14-3": ["A PIREP includes /IC LGT CLR 060. What should you expect near 6,000 ft MSL?", "Light clear icing. LGT is the intensity, CLR is the type and 060 is the altitude in hundreds of feet."],
    "fx14-4": ["How would a PIREP encode a temperature of −12 °C and wind from 270° at 35 kt?", "/TA M12 and /WV 27035. M marks a negative temperature, and the wind group joins three digits of direction with two of speed."],
    "fx14-5": ["A PIREP shows /FL085/SK BKN060-TOP080. Was that aircraft above or below the clouds?", "Above them. The aircraft was at 8,500 ft and the broken layer topped out at 8,000 ft MSL."],
    "fx12-1": ["What does a temperature–dew point spread of 1 °C with mist suggest about the next few hours after sunset?", "Fog or low clouds are likely to form as the air cools to its dew point."],
    "fx15-1": ["In a TAF, how long do the conditions in an FM group last?", "From the stated time until the next FM or change group, or until the end of the forecast."],
    "fx15-3": ["What does P6SM mean in a TAF?", "Forecast visibility greater than 6 statute miles."],
    "fx15-4": ["Is a SCT040 layer in a TAF considered a ceiling?", "No. Only broken, overcast or obscured layers count as a ceiling."],
    "fx17-3": ["Winds aloft show +4 °C at 6,000 ft and −2 °C at 9,000 ft. About where is the freezing level?", "About 8,000 ft. The temperature drops 2 °C per 1,000 ft, so it reaches zero 2,000 ft above 6,000."],
  },
  gl14: {
    "fx28-1": ["Your OBS is set to 090°, the needle is centered and the flag shows TO. Which radial are you on?", "The 270° radial. Flying east toward the station means you are west of it."],
    "fx28-2": ["You are on the 180° radial and set 360° on the OBS. What will the needle and flag show?", "The needle centers with a TO flag, because a course of 360° takes you to the station."],
    "fx28-3": ["With 360° set, a FROM flag and the needle deflected right, are you east or west of the station?", "West. You are north of the station, and facing north the course is to your right, so you are on its west side."],
    "fx28-4": ["Does turning the airplane to a new heading change what a VOR indicator shows?", "No. A conventional VOR indicator depends only on your position and the OBS setting, whatever your heading."],
    "fx28-5": ["With 090° set and a TO flag, the needle is deflected left. Are you northwest or southwest of the station?", "Southwest. You are west of the station, and facing east the course is to your left, so you are south of it."],
    "fx28-6": ["Your indicator shows 270° FROM with the needle right. What will it show if you select 090°?", "A TO flag with the needle left. Selecting the reciprocal reverses both indications."],
    "fx28-7": ["Flying heading 120° with 300° on the OBS, the needle is right. Which side of you is the course really on?", "Your left. When you fly opposite the selected course, the needle senses in reverse."],
    "fx27-3": ["You depart at 1000 Mountain standard time and land 2 hours later in the Central zone. What is the local arrival time?", "1300 Central standard time. It is 1200 on the Mountain clock, and Central time is one hour later."],
    "fx27-4": ["At 1900 Eastern standard time on the 3rd, what is the UTC time and date?", "0000Z on the 4th. Adding 5 hours reaches 2400, the start of the next UTC day."],
    "fx52-3": ["Where can you confirm the part-time hours of a Class C or D surface area?", "In the Chart Supplement, on the AIRSPACE line of the airport’s entry."],
    "fx52-4": ["An approach sector is listed as 360°–179°. Which side of the airport does it serve?", "The east side, covering bearings clockwise from north through east to just before south."],
    "fx52-5": ["At a towered airport, must you fly the charted right traffic even if the tower assigns something else?", "No. At a towered airport you follow the tower’s clearances and instructions for the direction of traffic."],
    "fx52-6": ["Why check the runway lines of a Chart Supplement before using an unfamiliar small airport?", "They list surface, condition and nearby obstacles such as trees, roads or poles that affect your approach and departure."],
    "fx26-3": ["Why measure a true course against a meridian near the middle of the route?", "Meridians converge toward the pole on a sectional, so the middle one gives the average true course for the leg."],
    "fx21-3": ["What is the reciprocal of a 138° true course?", "318°. Add 180° to any course below 180° to get its reciprocal."],
    "fx21-4": ["In an airport data block reading 1814 *L 50 122.8, what does the 50 tell you?", "The longest runway is about 5,000 ft. Sectional charts give runway length in hundreds of feet."],
    "fx23-2": ["How would you use a charted VFR checkpoint when calling approach control?", "Give your position relative to it, such as “over Springfield,” so the controller can find you quickly."],
    "fx22-1": ["Which chart symbol identifies a seaplane base?", "An anchor, printed in magenta for an airport without a control tower."],
    "fx22-3": ["After tuning a VOR, what should you do before relying on it?", "Identify it by its Morse code or recorded voice identifier and confirm no warning flag is showing."],
  },
  ap5: {
    "fx47-1": ["What color combination on a two-bar VASI means you are on the glide path?", "Red on the far bar over white on the near bar. Remember “red over white, you’re all right.”"],
    "fx47-2": ["Why is an all-red VASI indication especially serious at night?", "It means you are below the glide path, where obstacle clearance is not assured and terrain may be hard to see."],
    "fx47-3": ["The VASI shows white over white. What change brings you back to the glide path?", "Increase your rate of descent or reduce power until the far bar turns red and the near bar stays white."],
  },
  ap6: {
    "fx50-1": ["On a segmented circle, which part of an L-shaped marker represents the base leg?", "The short leg represents base and the long leg represents final. Follow short to long to find the turn direction."],
    "fx50-2": ["If one end of a runway uses left traffic, what does the opposite end usually use to keep traffic over the same ground?", "Right traffic. Reversing the turn direction keeps both patterns on the same side of the runway."],
    "fx50-3": ["Why might an airport publish right traffic for one runway?", "To keep the pattern away from something on the other side, such as a town, rising terrain or another airport’s traffic."],
    "fx50-4": ["You land on Runway 36 with wind from the northwest. Which side does the crosswind come from?", "From the left. Facing north, west is on your left side."],
  },
  fl6: {
    "fx62-1": ["On a rectangular course, why is the turn from the crosswind leg to downwind more than 90°?", "On the crosswind leg the nose is crabbed into the wind, away from the downwind direction. The turn must remove that crab and then cover 90°."],
    "fx62-2": ["Leaving the upwind leg of a rectangular course, do you turn more or less than 90°?", "Less than 90°. You roll out early to hold a crab into the wind on the crosswind leg."],
    "fx62-3": ["How should bank change during the turn from downwind to crosswind on a rectangular course?", "Start with the steepest bank and gradually shallow it as groundspeed decreases through the turn."],
    "fx62-4": ["On a crosswind leg the wind is from your right. Which way do you crab?", "To the right, into the wind, just enough to stop the drift over the ground."],
    "fx66-1": ["During S-turns across a road, where in the maneuver is groundspeed greatest?", "Where the airplane is flying directly downwind, which is also where the bank is steepest."],
    "fx66-2": ["In an S-turn, what happens to the bank angle as the airplane turns from downwind to upwind?", "It decreases steadily, from the steepest bank when downwind to the shallowest when upwind."],
    "fx66-3": ["What should the wings be doing at the moment you cross the road in an S-turn?", "Passing through level as you reverse the direction of turn, with the track perpendicular to the road."],
  },
  vs1: {
    "fx72-1": ["What does the intersection of the stall curve and the positive limit load factor represent on a V-g diagram?", "Maneuvering speed. Below it the wing stalls before the limit load factor is exceeded."],
    "fx72-2": ["Why does flying at or below maneuvering speed help protect the airframe?", "The wing reaches its critical angle of attack and stalls before the load can go beyond the limit load factor."],
    "fx72-3": ["What lies above the positive limit load factor line on a V-g diagram?", "The structural damage region. Loads there can permanently deform or break the airframe."],
    "fx72-4": ["Which marking on the airspeed indicator corresponds to the right edge of the V-g envelope?", "The red radial line, which marks the never-exceed speed."],
    "fx72-5": ["Under what conditions is flight in the caution range of the V-g diagram acceptable?", "Only in smooth air, and then with caution, avoiding abrupt control inputs."],
  },
  gl5: {
    "fx67-2": ["Your CG is forward of the limit but the weight is fine. What kind of change fixes it?", "Move weight aft, for example by shifting baggage or passengers toward the rear, then recompute the CG."],
    "fx40-2": ["On a multi-panel takeoff graph, why do you go straight across the weight panel at maximum weight?", "The reference line already represents maximum weight. The sloping guides only reduce the distance for lighter weights."],
    "fx40-3": ["Why must you carry each value horizontally to the next reference line on a performance graph?", "Each set of guide lines is calibrated from its own reference line. Starting anywhere else applies the wrong correction."],
    "fx40-4": ["How does reducing takeoff weight affect the distances on a takeoff graph?", "Both ground roll and the distance over an obstacle decrease, because a lighter airplane accelerates faster and lifts off at a lower speed."],
    "fx37-1": ["What braking does a typical landing distance chart assume?", "Maximum braking on a paved, level, dry runway. Gentler braking or a poor surface lengthens the roll."],
    "fx37-2": ["What is included in the landing distance over a 50 ft obstacle?", "The airborne distance from 50 ft above the surface to touchdown plus the ground roll to a stop."],
    "fx37-3": ["On a landing graph, which way do the headwind guide lines slope, and why?", "Downward. A headwind lowers groundspeed at touchdown, so the airplane needs less distance."],
    "fx37-4": ["How can you tell the tailwind guides from the headwind guides on a landing graph?", "Tailwind guides slope upward toward longer distances and are often dashed. Headwind guides slope downward."],
    "fx34-4": ["Can an airplane loaded within the utility envelope also be within the normal envelope on a chart like this?", "Yes. On this kind of chart the utility envelope sits inside the normal one, with a lower weight limit and a more forward aft limit."],
    "fx34-5": ["If the loaded point falls to the right of a CG moment envelope, what has happened?", "There is too much moment for the weight, so the CG is behind the aft limit. Move weight forward or remove weight from the rear."],
    "fx38-3": ["A chart reduces landing distance 10% for each 5 kt of headwind. What factor applies with a 10 kt headwind?", "Multiply by 0.8. Two increments of 10% make a 20% reduction."],
  },
  gl4: {
    "fx31-1": ["In a Chart Supplement entry, how can you tell that a runway has a right-hand pattern?", "The abbreviation “Rgt tfc” follows that runway end. Without it, expect standard left traffic."],
    "fx31-2": ["Where do you look to learn which frequency controls pilot-activated lighting at an airport?", "In the Chart Supplement entry for that airport, usually in the airport remarks under ACTIVATE."],
    "fx31-5": ["What is the difference between REIL and an approach lighting system?", "REIL is a pair of flashing lights marking the runway end. An approach lighting system extends out from the threshold along the approach path."],
  },
  wx1: {
  },
  gl10: {
    "fx20-1": ["Beneath this 40/20 shelf on Figure 20, can you fly at 1,500 ft MSL without talking to ATC?", "No. You are below Class C, but this shelf sits over the Chambers Class D, so you must establish two-way radio communication before entering. Under a shelf with no Class D below it, contact is optional."],
    "fx20-2": ["Another Class D ceiling box shows 25 with no minus sign. How high does that airspace reach?", "From the surface up to and including 2,500 ft MSL. Only a minus sign stops the Class D just below the boxed altitude."],
    "fx23-3": ["Above the ceiling of Class C airspace, is a transponder with altitude reporting still required?", "Yes. Within the lateral limits above Class C, up to 10,000 ft MSL, an altitude-reporting transponder and ADS-B Out are required."],
  },
};
