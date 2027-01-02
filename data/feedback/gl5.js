import rev from "../lessons/rev/gl5.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl5-01": {
    "The loaded airplane’s center of gravity": "Think of balancing a model on your fingertip. Move a passenger aft and your finger has to follow the new CG. The datum stays where the manufacturer put it.",
    "The arm of the passenger you moved": "Measure from the datum to the passenger before and after the move. The starting point stays fixed, but the tape stretches farther aft. That new distance is the passenger’s arm.",
    "The total moment of the airplane": "The passenger weighs just as much in the new seat and now has more leverage. Total moment increases because you measure both seat positions from the same fixed datum."
  },
  "gl5-02": {
    "1,500 lb-in": "The aft bag alone contributes 15 × 100 = 1,500 lb-in. The other bag already contributes 15 × 40 = 600 lb-in. Subtract the smaller moment from the larger one to get a difference of 900 lb-in.",
    "600 lb-in": "The 600 lb-in belongs to the bag at 40 inches. Since both bags weigh 15 lb, multiply by the difference in arms to compare them. The extra 60 inches adds 900 lb-in."
  },
  "gl5-03": {
    "Fixed equipment, full oil and all usable fuel": "Enter the weight of usable fuel separately on your loading sheet. Standard empty weight already covers the fixed equipment, full oil and the fuel you can’t use.",
    "Optional equipment, occupants and reserve fuel": "Installed options take you from standard to basic empty weight. People and usable fuel, including your reserve, come later. The standard figure includes fixed equipment, full oil and unusable fuel."
  },
  "gl5-04": {
    "908 lb for people and bags, plus fuel": "The subtraction works. Now put a gallon of usable avgas aboard. Its 6 lb comes out of the same 908 lb, leaving 902 lb for people, bags and any more fuel.",
    "900 lb for people, baggage and usable fuel": "The 900 lb figure uses the 2,550 lb takeoff limit. On the ramp, 2,558 − 1,650 leaves 908 lb including usable fuel. Check the takeoff weight again after taxi.",
    "900 lb for people and bags, plus fuel": "Start on the ramp. Subtract 1,650 from 2,558 to get 908 lb. Everything you add, including usable fuel, has to fit in that allowance. Full oil is already aboard."
  },
  "gl5-05": {
    "7.5 lb per gallon": "That’s the standard weight for a gallon of oil. For avgas, count 6 lb per US gallon. Ten gallons add 60 lb to the loading sheet.",
    "6.8 lb per gallon": "Jet A weighs about 6.8 lb per US gallon. Using that figure for 10 gallons of avgas would put 68 lb on a worksheet where 60 lb belongs.",
    "8.35 lb per gallon": "A US gallon of water weighs about 8.35 lb. Avgas is lighter. Use 6 lb per gallon for the planning calculation when you lack an actual weight."
  },
  "gl5-06": {
    "Exactly at the takeoff limit": "At 2,558 lb on the ramp, you needed to lose 8 lb to meet the 2,550 lb limit. Burning 4 lb of fuel gets you halfway there. Resolve the remaining 4 lb excess before takeoff.",
    "4 lb under the takeoff limit": "The airplane started 8 lb above the takeoff limit. Using 4 lb closes half that gap, leaving 2,554 lb. That’s still 4 lb too heavy to take off.",
    "8 lb over the takeoff limit": "Eight pounds was the excess on the ramp. Credit the 4 lb actually used. The airplane now weighs 2,554 lb, so it still needs to lose 4 lb before takeoff."
  },
  "gl5-07": {
    "Total weight divided by total moment": "Try canceling the units. Pounds divided by pound-inches leaves you with inverse inches. Put the moment on top and divide by weight to get the CG in inches.",
    "Sum of the arms": "Adding arm lengths would move the calculated CG even if you entered an empty seat. Multiply each arm by the weight there, sum those moments and divide by total weight.",
    "Average of the arms": "A simple average gives a light bag as much influence as a heavy passenger. Give each arm its proper weight by dividing total moment by total pounds."
  },
  "gl5-08": {
    "About 41.0 in": "At 2,550 lb, 41.0 inches marks the forward boundary. To locate this load, multiply the index by 1,000 for 112,800 lb-in. Divide by 2,550 lb for about 44.2 inches.",
    "About 47.3 in": "The aft limit is 47.3 inches. The sample’s moment is smaller than it would be on that line. Divide 112,800 lb-in by 2,550 lb for about 44.2 inches.",
    "About 22.6 in": "Dividing 2,550 by 112.8 gives 22.6, but the units won’t work. First turn the index into 112,800 lb-in. Divide that by 2,550 lb and the pounds cancel, leaving about 44.2 inches."
  },
  "gl5-09": {
    "1,440 lb-in": "Multiplying 30 by 48 skips a step. The arm needs a weight in pounds. Thirty gallons weigh 180 lb, so the fuel adds 180 × 48 = 8,640 lb-in.",
    "3,240 lb-in": "Check the arm implied by that moment. Dividing 3,240 by the fuel’s 180 lb puts the tank just 18 inches from the datum. At 48 inches it adds 8,640 lb-in.",
    "14,400 lb-in": "With an arm of 48 inches, 14,400 lb-in would take 300 lb of fuel, or 50 gallons. You added 30 gallons. Their 180 lb contributes 8,640 lb-in."
  },
  "gl5-10": {
    "35.0 in": "The 35.0-inch forward limit applies through 1,950 lb. At 2,250 lb you’re halfway to 2,550 lb on the sloping boundary. Halfway from 35.0 to 41.0 inches puts the limit at 38.0 inches.",
    "41.0 in": "The forward limit reaches 41.0 inches at 2,550 lb. Move down 300 lb, halfway along the 600 lb sloping segment. Move forward half of the 6-inch change, from 41.0 to 38.0 inches.",
    "47.3 in": "The fixed 47.3-inch limit is the aft boundary. The forward boundary slopes from 35.0 inches at 1,950 lb to 41.0 at 2,550 lb. At the midpoint, 2,250 lb, it’s 38.0 inches."
  },
  "gl5-11": {
    "It increases from 36.5 to 40.5 in": "Those two numbers track the sloping forward boundary. Follow the opposite edge of the normal envelope from 2,100 to 2,500 lb. It stays at 47.3 inches aft of datum.",
    "It stays at 40.5 in": "The utility envelope ends at 40.5 inches aft and stops at 2,200 lb. Both loads here use the normal category, where the aft boundary is 47.3 inches.",
    "It increases to 41.0 in": "Look for 41 inches at the top left of the normal envelope. That’s the forward limit at 2,550 lb. The right edge stays at 47.3 inches throughout the weight range."
  },
  "gl5-12": {
    "The area B limit by 5 lb": "The rear compartment can hold 50 lb, so its 45 lb leaves 5 lb of room there. Add the other 85 lb and the combined 130 lb exceeds the 120 lb limit.",
    "The area A limit by 35 lb": "Area A can hold 120 lb by itself. With 85 lb there, you can put only 35 lb in the rear compartment. Its 45 lb puts you 10 lb over the combined limit.",
    "Neither the individual nor the combined limit": "Both compartments pass their individual checks. Now check them together. Their 130 lb exceeds the combined 120 lb limit by 10 lb, even with the CG inside the envelope."
  },
  "gl5-13": {
    "36.0 in aft of datum": "Trace the forward boundary up to the 2,200 lb row. It has moved aft to 37.5 inches. A CG of 36 is too far forward, while 39 falls inside.",
    "41.0 in aft of datum": "Empty rear seats and baggage areas meet only part of the utility requirements. At 2,200 lb the aft boundary is 40.5 inches. A CG at 41 inches lies outside and 39 is inside."
  },
  "gl5-14": {
    "The CG moves aft toward the fuel station": "Adding fuel would pull the balance point toward the tank. Burning it takes weight away from a point 4 inches behind the CG, so the balance moves forward.",
    "The CG stays fixed because the fuel arm is constant": "The tank stays put, but its influence shrinks as the fuel burns. The CG would stay fixed if the fuel sat at 44 inches. Removing it at 48 inches shifts the CG forward."
  },
  "gl5-15": {
    "12 in aft": "A 12-inch shift would be a tenth of the cargo’s travel. This cargo weighs only 100 ÷ 8,000, or one eightieth of the airplane. Divide the 120-inch move by 80 for a 1.5-inch shift aft.",
    "0.15 in aft": "Check the decimal by working backward. A 0.15-inch shift accounts for just 1,200 lb-in at 8,000 lb. The cargo adds 100 × 120 = 12,000 lb-in, ten times as much. The CG moves 1.5 inches aft.",
    "1.2 in aft": "One percent of the 120-inch move gives 1.2 inches. The cargo is actually 100 ÷ 8,000 = 1.25% of the total weight. That fraction of 120 inches moves the CG 1.5 inches aft."
  },
  "gl5-16": {
    "80.14 in": "The new load makes up 140 of 7,000 lb, or 2%. The CG moves 2% of the 70 inches toward the load. That’s 1.4 inches aft, giving 81.4 inches.",
    "82.0 in": "A CG at 82 inches would need 574,000 lb-in at the new weight. You have 548,800 from the airplane plus 21,000 from the load. Divide 569,800 by 7,000 for 81.4 inches.",
    "78.6 in": "Station 150 is behind the original CG at 80. Adding weight there pulls the CG aft, so its number must grow. The new moment divided by weight gives 569,800 ÷ 7,000 = 81.4 inches."
  },
  "gl5-17": {
    "Add fuel to a tank ahead of the current CG": "Fuel ahead of the CG would help the balance, but every gallon adds weight to an airplane already at its limit. Shift a bag forward instead and recheck the loading.",
    "Move a bag to a station farther aft": "The balance point follows a bag you move. Sliding it farther aft makes the problem worse. Move it to an approved forward station, secure it and check the new CG.",
    "Unload a bag from a station ahead of the CG": "Unloading a bag ahead of the CG shifts the balance aft. Keep the bag aboard and move it to an approved station farther forward to bring the balance point with it."
  },
  "gl5-18": {
    "Correct indicated airspeed for position error": "Position error affects the airspeed indication. For dry air, start with pressure altitude and ask how warm the air is for that height. Warmer than standard puts density altitude higher.",
    "Subtract ground elevation from true altitude": "Subtracting the terrain elevation gives your height above the ground. Density altitude asks where air this dense would occur in the standard atmosphere. Use pressure altitude and actual temperature to find it."
  },
  "gl5-19": {
    "3,500 ft": "A 500 ft correction fits the pressure difference. Check the sign. A setting below 29.92 means lower pressure and a higher pressure altitude. Add 500 ft to get about 4,500 ft.",
    "4,050 ft": "A 50 ft correction would go with 0.05 inHg. Here 29.92 − 29.42 is half an inch. Half of 1,000 ft is 500 ft. Add it to the field elevation for about 4,500 ft.",
    "4,000 ft": "Pressure altitude would match the 4,000 ft elevation at 29.92 inHg. The local setting is 0.50 lower. Using 1,000 ft per inch, that puts pressure altitude about 500 ft higher, at 4,500 ft."
  },
  "gl5-20": {
    "32 °C and 20% relative humidity": "Both hot reports would give the same reading on a dry-air chart. At 80% humidity, more water vapor replaces heavier dry-air molecules, raising density altitude a little more.",
    "12 °C and 80% relative humidity": "The two 80% reports differ by 20 °C. At the same pressure, warmer air is less dense. The 32 °C air also contains more water vapor at the same relative humidity.",
    "12 °C and 20% relative humidity": "Cooler and drier both point toward denser air here. For the highest density altitude, look for the thinnest air. That’s the hot, humid combination of 32 °C and 80%."
  },
  "gl5-21": {
    "15 °C": "Start with 15 °C at sea level. Each thousand feet up costs about 2 °C in the standard atmosphere, so four steps take you down to 7 °C.",
    "About 11 °C": "You’d pass 11 °C at about 2,000 ft. Go up another 2,000 ft and subtract another 4 °C to reach about 7 °C.",
    "About −1 °C": "Reaching −1 °C would take a 16 °C drop, about 8,000 ft of climb in standard air. At 4,000 ft, subtract only 8 °C from 15 °C."
  },
  "gl5-22": {
    "Shorter takeoff roll and lower climb rate": "The climb does suffer. So does acceleration. The engine and propeller produce less thrust in thin air, yet you need more groundspeed for the same liftoff indication. That takes more runway.",
    "Longer takeoff roll and higher climb rate": "The engine still gets less oxygen after liftoff. With less power available beyond what it takes to keep flying, the airplane gains fewer feet per minute after its longer roll.",
    "Shorter takeoff roll and higher climb rate": "Picture trying to reach a higher groundspeed with less thrust. That’s what thin air demands for the same indicated liftoff speed. Expect a longer roll and less power left to climb."
  },
  "gl5-23": {
    "Density altitude and outside air temperature": "Density altitude already includes temperature. Entering it alongside the actual temperature would apply the heat correction twice. Match the pressure altitude row to the outside temperature column.",
    "Field elevation and dewpoint": "Elevation alone misses today’s pressure, and dew point describes moisture. Find pressure altitude using the altimeter setting, then read across to the actual outside temperature.",
    "Pressure altitude and headwind": "Save the headwind component for the note below the table. First find the calm-wind distances where the pressure altitude row meets the outside temperature column."
  },
  "gl5-24": {
    "1,195 ft": "At 1,195 ft the wheels are just leaving the pavement. The airplane reaches 50 ft at the 2,035 ft mark, another 840 ft along the ground track.",
    "2,035 ft": "The 2,035 ft starts at brake release. Move your starting point to liftoff by subtracting the first 1,195 ft. That leaves 840 ft of horizontal travel in the climb.",
    "3,230 ft": "Adding the columns counts the runway roll twice. Think of the total as two parts. The wheels cover 1,195 ft and the climb accounts for the other 840 ft."
  },
  "gl5-25": {
    "2,239 ft": "Adding 10% would give 2,239 ft. The 172S chart calls for a 10% reduction for a 9 kt headwind. Take 10% off 2,035 ft, then round 1,831.5 up to 1,832 ft.",
    "2,035 ft": "The starting distance assumes calm air. All 9 kt are along the runway from ahead, so the chart allows one 10% reduction. That leaves 1,831.5 ft, rounded up to 1,832 ft.",
    "1,628 ft": "A 20% reduction would take two 9 kt increments. You have one. Keep 90% of 2,035 ft and round up to 1,832 ft before adding your planning margin."
  },
  "gl5-26": {
    "Add 60% by using all six 2 kt increments": "Six increments do give 60% on paper. The handbook stops at five, covering up to 10 kt. For 12 kt you need applicable data or a different plan, such as a runway with a headwind.",
    "Use the last listed correction of 50%": "The 50% increase covers a 10 kt tailwind. It leaves the last 2 kt unaccounted for. Find data that covers the measured wind or change the runway or departure time.",
    "Apply the last 10% increment to the corrected distance": "Multiplying the corrected distance by 1.10 changes the arithmetic and still goes past the 10 kt limit of the table. With a 12 kt tailwind, get applicable performance data or change the plan."
  },
  "gl5-27": {
    "15% of total distance": "The total includes the airborne climb to 50 ft. For this 172S, calculate 15% of just the paved ground roll. Add that number of feet to both the roll and the total.",
    "45% of ground roll": "The 45% grass allowance belongs to the landing table. On the takeoff chart, the note gives 15% of paved ground roll. Add that many feet to each takeoff distance.",
    "45% of total distance": "Check both the phase and the column. This airplane uses 45% for landing and 15% for takeoff. Both notes base the allowance on ground roll, so add 15% of that roll to each takeoff figure."
  },
  "gl5-28": {
    "Keep 61 KIAS and allow 35% more distance": "The distance allowance is right. The 61 KIAS target goes with full flaps. For the flaps-up calculation, add 9 KIAS to get 70 KIAS at 50 ft and allow 35% more distance.",
    "Add 9 KIAS and allow 10% more distance": "The extra 9 KIAS brings you to 70 KIAS. The 10% increments belong to the wind note. For flaps up, multiply both the roll and the total distance by 1.35.",
    "Keep 61 KIAS and allow 10% more distance": "Changing the flap setting changes both entries. Read the flaps-up note as a pair. Use 70 KIAS at 50 ft and allow 35% more for both the roll and the total."
  },
  "gl5-29": {
    "More runway and a higher climb rate": "The longer roll is only the first cost. Raising a heavier airplane through each foot takes more energy, so the same engine generally delivers fewer feet of climb per minute.",
    "Less runway and a lower climb rate": "The climb rate drops, and you’ll feel the extra weight on the runway too. More mass accelerates more slowly under the same force, and the wing needs more speed for liftoff.",
    "Less runway and the same climb rate": "Extra weight gives the wing more to support and the engine more mass to accelerate. Liftoff generally takes more runway, and less power remains available to gain altitude."
  },
  "gl5-30": {
    "Published distances include extra runway for obstacles and delays": "A distance to clear 50 ft includes the climb to that height. It gives no allowance for a late rotation or poor acceleration. Check the stated technique and build in a margin.",
    "Chart values apply to every loading and surface in the category": "Look at the fine print above the numbers. A dry, paved runway and maximum braking can give a much shorter stop than wet grass, even with the same pilot and airplane."
  },
  "gl5x-01": {
    "Best rate of climb, Vy": "VY gives you the most feet per minute. The obstacle is a fixed distance away. In still air, VX gives the most height over that distance. Use the published obstacle procedure for your configuration.",
    "Maximum cruise climb": "A cruise climb can improve visibility and cooling while covering more ground. For a nearby obstacle, the goal is the steepest climb in still air, VX. Follow the handbook’s obstacle procedure for the actual takeoff."
  },
  "gl5x-02": {
    "56 and 68 KIAS": "The 56 KIAS target goes with 10° flaps on a short field, and 68 is best glide. With flaps up and maximum power here, 62 KIAS gives best angle and 74 gives best rate.",
    "56 and 74 KIAS": "The 74 KIAS best rate fits. The 56 KIAS obstacle speed assumes 10° flaps. With flaps up at sea level, the best angle comes at 62 KIAS.",
    "62 and 68 KIAS": "Keep 62 KIAS for best angle. The handbook lists 68 KIAS for maximum glide. With power available, 74 KIAS gains the most height per minute at sea level."
  },
  "gl5x-03": {
    "Best available climb rate is zero": "Zero climb marks the absolute ceiling. At the service ceiling this single still has enough excess power to gain 100 ft in a minute at its best rate.",
    "Normal climb first requires leaning": "A handbook may call for leaning while there’s still plenty of climb available. Look at what the airplane can manage at its best climb speed. Service ceiling means only 100 ft/min remains.",
    "Indicated and true airspeed are equal": "Switch your attention from the airspeed indicator to the vertical speed indicator. At service ceiling, even the best sustained climb in this single gives you only 100 ft/min."
  },
  "gl5x-04": {
    "Higher density altitude": "Higher density altitude means thinner air. The trainer has less power available to climb. Reducing weight helps because each foot of altitude takes less energy.",
    "Climbing with additional drag": "Power spent overcoming extra drag can’t also lift the airplane. A lighter load helps in two ways. The wing needs less lift, and each foot gained requires less energy.",
    "Higher temperature": "Heating the air raises density altitude and generally hurts climb. Reducing weight means the same amount of excess power can lift the airplane more feet each minute."
  },
  "gl5x-05": {
    "1.4 gal": "Two different entries happen to be 1.4 gal. The climb from 2,000 to 6,000 ft uses 2.2 − 0.8 = 1.4 gal. Start, taxi and takeoff need another 1.4 gal, for 2.8 gal through top of climb.",
    "3.6 gal": "The 2.2 gal climb figure starts at sea level. Your airport is already at 2,000 ft. Remove the 0.8 gal for that lower segment from 3.6 gal, leaving 2.8 gal including start, taxi and takeoff.",
    "4.4 gal": "Adding both rows counts the climb below your airport twice. Subtract the 2,000 ft entry from the 6,000 ft entry. The climb uses 2.2 − 0.8 = 1.4 gal. Add the 1.4 gal allowance once for 2.8 gal."
  },
  "gl5x-06": {
    "Highest distance per gallon in still air": "Miles per gallon matter on a diversion. If you’re waiting, watch the clock. The setting that burns the fewest gallons per hour in level flight gives the longest endurance.",
    "Maximum rate of climb": "Best rate gets you to altitude quickly. Once level, compare hourly fuel flows. Your fuel lasts longest at the lowest flow that sustains level flight, usually near minimum power.",
    "Maximum recommended cruise power": "High cruise power covers ground quickly but uses up your fuel allowance sooner. For time aloft, divide the gallons budgeted by gallons per hour. Lower hourly burn gives you more hours."
  },
  "gl5x-07": {
    "Fuel flow divided by true airspeed": "That ratio tells you how many gallons a mile costs. Turn it over to find miles per gallon. In still air, divide true airspeed in knots by gallons per hour.",
    "True airspeed multiplied by fuel flow": "Think about one hour of flight. Divide the miles you cover by the gallons you burn. Multiplying would make a thirstier engine look more economical at the same speed.",
    "Fuel remaining divided by fuel flow": "Gallons divided by gallons per hour gives hours of endurance. To find how far one gallon takes you in still air, divide true airspeed by the hourly burn."
  },
  "gl5x-08": {
    "13.2 NM": "In still air, 108 ÷ 8.2 would give 13.2 NM per gallon. The headwind costs 40 NM of ground travel each hour. Divide the remaining 68 NM by 8.2 for about 8.3 NM per gallon.",
    "18.0 NM": "A 40 kt tailwind would give you about 18 NM per gallon. This wind is on the nose. Subtract 40 from 108 and divide 68 by 8.2 to get about 8.3 NM.",
    "4.9 NM": "Dividing 40 by 8.2 gives the miles each gallon loses to the wind. In an hour you still cover 108 − 40 = 68 NM over the ground. That’s about 8.3 NM per gallon."
  },
  "gl5x-09": {
    "122 kt": "Adding 2 kt would give the airplane a second benefit from the fairings. The chart already includes them. Take their approximate 2 kt contribution away to plan on 118 kt.",
    "120 kt": "The 120 kt prediction assumes the airflow benefit of the fairings. Without them, the handbook suggests about 2 kt less speed. Use 118 kt when estimating the time for this leg."
  },
  "gl5x-10": {
    "Yes. Any printed fuel flow is a valid setting": "The table extends above 75% so you can estimate values between rows. This handbook calls for full rich above 75% power, so those lean fuel flows would understate your fuel needs.",
    "Yes. The limit is lifted above 3,000 ft": "The climb table mentions leaning above 3,000 ft. In this cruise table the recommended lean mixture depends on power, even at altitude. Entries above 75% are for interpolation only.",
    "No. Lean cruise is limited to 65% power": "Look between 65% and 75% in the cruise table. The recommended lean mixture still applies through 75% of maximum continuous power. The higher entries help you interpolate."
  },
  "gl5x-11": {
    "48 KIAS": "The flaps-up row starts at 48 KIAS with wings level. Holding altitude at 60° of bank requires twice the lift. Follow the same row across to the 60° pair and read 68 KIAS.",
    "57 KIAS": "The 45° bank column gives 57 KIAS. Continue along the flaps-up row to 60°. The higher load raises stall speed to about 68 KIAS. Check the heading above the first number in the pair.",
    "75 KIAS": "The last pair gives two readings for the same stall. The 75 is under KCAS, corrected for instrument and position error. Step one column left under the same 60° heading to read 68 KIAS."
  },
  "gl5x-12": {
    "53 and 40 KIAS": "The 40 KIAS full-flap reading fits. For flaps up, 53 is in the calibrated column. Move one column left to find the corresponding cockpit indication of about 48 knots.",
    "48 and 48 KIAS": "The two 48s describe different things. Flaps up, 48 is indicated. With full flaps, 48 is calibrated and the instrument shows about 40 knots.",
    "53 and 48 KIAS": "You’ve got a matching pair from the calibrated column. Look at the KIAS column beside it for the same two stalls. The readings are about 48 knots clean and 40 with full flaps."
  },
  "gl5x-13": {
    "As a guarantee that all recoveries take less than 230 ft": "Delayed recognition or a slower response can cost more height. Treat 230 ft as a warning, and plan the demonstration with your instructor so recovery finishes well clear of the ground.",
    "As the minimum height at which to start the demonstration": "The 230 ft describes possible height lost. On a private pilot single-engine stall task, the ACS calls for completion at or above 1,500 ft AGL. Choose a starting altitude with ample room for recovery."
  },
  "gl5x-14": {
    "Shorter for takeoff and longer for landing": "That’s how a downhill run would feel. Going uphill, gravity works against the airplane’s motion. It takes longer to accelerate for liftoff and less distance to stop after touchdown.",
    "Longer for both": "The uphill slope resists motion on both rolls. That hurts while you’re building speed for takeoff and helps when you’re trying to lose speed on landing.",
    "Shorter for both": "Picture pedaling up a hill and then coasting. Getting up to speed takes more effort, but slowing comes easily. On an upslope the takeoff roll lengthens and the landing roll shortens."
  },
  "gl5x-15": {
    "36 knots": "The 36 is tire pressure in psi. Take its square root first. Six times nine gives a possible onset near 54 kt. Braking can still be poor below that speed.",
    "72 knots": "Work backward from 72 kt. Dividing by nine gives eight, the square root of 64 psi. At 36 psi the PHAK estimate is 9 × 6 = 54 kt. Treat it as approximate.",
    "90 knots": "To get 90 kt you’d need 9 × 10, which would mean 100 psi. At 36 psi the square root is six, putting estimated onset near 54 kt."
  },
  "gl5x-16": {
    "10%": "At the same acceleration, the extra 10% in speed takes 10% more time. You’re also moving faster on average. The two factors multiply to give 1.21 times the roll.",
    "5%": "The square root would help you find speed from distance. Here you know the speed change, so square the speed ratio. In calm air, 1.10 squared gives 21% more roll.",
    "50%": "At constant acceleration, a 50% longer roll would take about 22% more speed. This speed rises only 10%. Square 1.10 to get 1.21, or about 21% more roll."
  },
  "gl5x-17": {
    "Use the dry-grass adjustment and add the gradient percentage": "A gradient tells you how much the runway drops over a given distance. It gives no braking correction, and the grass is wet. Get data covering both conditions or change the plan.",
    "Use the paved figures because wet grass offers less rolling resistance": "Even if the wheels roll freely, stopping depends on tire grip. Wet grass can reduce grip and the slope works against braking. Find applicable landing data or choose another option.",
    "Apply the dry-grass note twice for a wet surface": "Doubling a dry-grass penalty can’t tell you how the tires will grip wet grass. It also leaves the downhill slope unaccounted for. Use supported data for both or change the plan."
  },
  "gl5c-01": {
    "0 °C, 30.00 inHg, cooling 2 °C per 1,000 ft": "The cooling rate works. Start the standard day at 15 °C and 29.92 inHg at sea level. After the first 1,000 ft the temperature is about 13 °C.",
    "0 °C, 29.92 inHg, cooling 3 °C per 1,000 ft": "Keep 29.92 inHg as the pressure reference. A standard sea-level day starts 15 °C above freezing and cools about 2 °C per 1,000 ft in the lower atmosphere.",
    "15 °C, 30.00 inHg, cooling 3 °C per 1,000 ft": "The 15 °C starting temperature fits. Pair it with 29.92 inHg. For each 1,000 ft you climb near sea level, standard temperature falls about 3.5 °F, or 2 °C."
  },
  "gl5c-02": {
    "About 1,200 ft": "That puts pressure altitude above the field. Today’s setting is higher than 29.92, so the correction goes down. Subtract 200 ft from 1,000 ft for about 800 ft.",
    "1,000 ft": "Field elevation would work as pressure altitude with a 29.92 setting. Here 30.12 is 0.20 inch higher. The shortcut puts pressure altitude about 200 ft lower, at 800 ft.",
    "About 3,000 ft": "Check the decimal. The difference between 30.12 and 29.92 is two tenths of an inch. Each tenth represents roughly 100 ft. Subtract 200 ft from field elevation for about 800 ft."
  },
  "gl5c-03": {
    "Field elevation and outside air temperature": "Using field elevation again loses the pressure correction you just made. Start at the outside air temperature, go up to the corrected pressure altitude line and read left.",
    "Pressure altitude and dew point": "Dew point gives you a clue about moisture. This chart estimates density for dry air, so pair your pressure altitude with the actual air temperature.",
    "Field elevation and altimeter setting": "Those two values got you to pressure altitude. The chart still needs to know how warm the air is. Use outside temperature to find where to meet the pressure altitude line."
  },
  "gl5c-04": {
    "6,500 ft and 30 °C": "The 6,500 ft figure already reflects the heat. Applying the 30 °C column there would count it twice. Use that column on the 4,000 ft pressure altitude row.",
    "4,000 ft and standard temperature": "At 4,000 ft, standard temperature is about 7 °C. That would describe a much cooler departure and suggest too little runway. Stay on the 4,000 ft row and use 30 °C.",
    "6,500 ft and standard temperature": "Matching air density alone would substitute a different pressure and temperature for today’s conditions. This handbook asks for each separately. Cross the 4,000 ft row with the 30 °C column."
  },
  "gl5c-06": {
    "It narrowed by 5 kt": "Five knots is the gap left at 10,000 ft. Compare it with the original spread of 74 − 62 = 12 kt. The speeds have moved 7 kt closer together.",
    "It widened by 7 kt": "Picture the two marks on the airspeed scale. The lower one rises by 5 kt while the upper one falls by 2 kt. Both move inward, closing the gap by 7 kt.",
    "It widened by 5 kt": "Vx rises by 5 kt toward Vy. Meanwhile Vy falls by 2 kt. The separation shrinks from 12 to 5 kt, a change of 7 kt."
  },
  "gl5c-07": {
    "Maximum excess power, then maximum excess thrust": "Think of a slope and a stopwatch. The most thrust left after overcoming drag gives the steepest slope. The most power left to gain altitude gives the most feet per minute.",
    "Minimum drag, then maximum indicated airspeed": "Drag is only half the comparison. Best angle comes where available thrust exceeds drag by the most. For best rate, look for the largest gap between power available and power required.",
    "Minimum lift, then maximum engine RPM": "Engine RPM alone can’t tell you how much power remains after overcoming drag. The steepest climb needs the greatest excess thrust. The fastest altitude gain needs the greatest excess power."
  },
  "gl5c-08": {
    "Higher, closer to the fastest cruise speed": "Fast cruise saves time getting somewhere, but the higher fuel flow gives you fewer minutes in the air. Best endurance usually comes near minimum power, slower than best range.",
    "Identical, since both minimize fuel per mile": "For endurance, minimize the gallons used each hour. For range, minimize gallons used each mile. A propeller airplane usually does the first at a lower airspeed than the second."
  },
  "gl5c-09": {
    "Elevator back pressure immediately adds engine power": "Back pressure changes pitch without adding engine power. Pulling harder when already slow can bring the wing closer to its critical angle of attack. Go around using the aircraft procedure.",
    "Increasing pitch makes the indicated stall speed fall": "Raising the nose gives you no automatic reduction in stall speed. You can lose airspeed while increasing angle of attack, using up stall margin. Follow the go-around procedure now."
  },
  "gl5c-10": {
    "An increase in headwind component": "A stronger headwind reduces groundspeed at the same indicated speed. Higher density altitude does the opposite with wind unchanged. You touch down faster over the ground and need more distance to stop.",
    "A lower true speed at touchdown": "With the same wind, a lower true airspeed leaves less energy for the brakes to absorb. Higher density altitude raises true airspeed for the same indication, tending to lengthen the landing."
  },
  "gl5c-11": {
    "2,030 ft": "Taking 45% of 1,400 ft also applies the penalty to the airborne part. The note bases the extra distance on the 600 ft roll. Add 270 ft to the 1,400 ft total for 1,670 ft.",
    "1,490 ft": "An extra 90 ft comes from the 15% takeoff correction. On landing, this chart uses 45% of the 600 ft roll. That adds 270 ft, bringing the total to 1,670 ft.",
    "870 ft": "The 870 ft figure is the new ground roll. The 800 ft between crossing 50 ft and touching down still counts. Add it back to get 1,670 ft from 50 ft to a stop."
  },
  "gl5c-12": {
    "Yes. At 70 KIAS there are 440 ft to spare": "The speed increase to 70 KIAS is only part of the note. The extra 35% adds 511 ft to the full-flap distance. That exceeds the apparent 440 ft of spare runway by 71 ft. Change the plan.",
    "Yes. At 61 KIAS there are 440 ft to spare": "The 440 ft difference assumes full flaps at 61 KIAS. With flaps up, use 70 KIAS and 1,460 × 1.35 = 1,971 ft. You’re 71 ft short even before adding a margin. Choose another plan.",
    "No. At 61 KIAS it is 71 ft short": "The distance check catches the 71 ft shortfall. Check the speed change too. With flaps up the chart assumes 61 + 9 = 70 KIAS at 50 ft. The runway is too short for this plan."
  },
  "gl5c-14": {
    "VS0 is calibrated and VS1 is indicated.": "Look for KIAS or KCAS to tell which speed column you’re reading. The subscripts describe the airplane’s setup. VS0 uses landing configuration and VS1 uses the configuration specified in the handbook.",
    "VS0 is the flap extension limit. VS1 is the clean stall speed.": "VFE marks the maximum speed with flaps extended. VS0 is the landing-configuration stall or minimum steady speed. For VS1, look up the specified configuration before assuming the airplane is clean."
  },
  "gl5c-15": {
    "Ground roll from brake release to liftoff": "The ground roll ends when the tires leave the runway. Keep tracing the ground track until the airplane reaches 50 ft. The distance from brake release to that point is the total.",
    "The total plus the ground roll": "The total already starts at brake release and ends when the airplane reaches 50 ft. Adding the roll would send you down the same stretch of pavement twice.",
    "The difference between runway length and ground roll": "Subtracting the roll tells you how much runway remains at liftoff. To see how much distance you need from the start through the climb, read the 50 ft total."
  },
  "gl5c-16": {
    "Increase both distances by 10%": "Wind from ahead helps the wing reach flying speed at a lower groundspeed. The 9 kt headwind component earns one 10% decrease in both the roll and the 50 ft total.",
    "Decrease both distances by 20%": "You’d need all 18 kt straight down the runway to claim 20%. Here 9 kt acts as headwind and nearly 16 kt blows across. Reduce both distances by 10% and assess crosswind separately.",
    "Increase both distances by 20%": "First decide which way the wind acts along the runway. It’s from ahead, so distance decreases. Then use just the 9 kt along the centerline for a 10% reduction in each figure."
  },
  "gl5c-17": {
    "About 265 ft to spare": "The 265 ft was your calm-wind margin. The tailwind adds 20% of 2,035 ft, or 407 ft. That takes away the entire margin and leaves a 142 ft shortfall. Change the plan.",
    "About 62 ft to spare": "A single 10% increase would leave roughly 62 ft. Four knots of tailwind means two increments here. The new requirement of 2,442 ft puts the obstacle 142 ft too close.",
    "About 195 ft short": "Twenty percent of the available 2,300 ft is 460 ft. Apply that percentage to the required 2,035 ft instead. You need 407 ft extra and have only 265 ft, leaving you 142 ft short."
  },
  "gl5c-18": {
    "12 kt": "A 12 kt gust would put all 12 kt across the runway only at a right angle. At 30° you get half, so reaching your 12 kt limit takes a 24 kt gust.",
    "14 kt": "At 30°, half the gust blows across the runway. A 14 kt gust gives 7 kt across. Work backward from your 12 kt limit by doubling it to 24 kt.",
    "18 kt": "An 18 kt gust gives 9 kt across the runway, leaving 3 kt to your limit. At this angle it takes another 6 kt of gust speed to close that gap, bringing you to 24 kt."
  },
  "gl5c-19": {
    "It is the mandatory crosswind limit": "The handbook reports a crosswind in which the airplane showed adequate control during testing. It treats 15 kt as a demonstrated value. Check actual operating limits and your training restrictions separately.",
    "It is a recommended limit for every pilot": "The test pilot demonstrated control at 15 kt. That tells you little about your own proficiency on a gusty day. Compare the crosswind, including gusts, with your personal and applicable training limits."
  },
  "gl5c-20": {
    "The stall reference stays high because the bank has not changed": "That column assumes you’re holding altitude. Easing the load from 2 G to 1 G lowers the stall speed. With the wing still tilted 60°, there’s too little upward lift to stay level.",
    "The stall reference drops and the airplane maintains altitude": "The lower stall reference fits the lighter load. Now look at the lift arrow. At 60° only half points upward, so 1 G of total lift supports only half the weight.",
    "The load factor stays at 2 G until the wings are level": "Bank tilts the lift force. You can change its size before rolling level. Easing to 1 G lowers the stall reference and leaves too little vertical lift to hold altitude."
  },
  "gl5c-23": {
    "61 then 59 KIAS": "The upper block of Figure 5-3 is the rearward CG. With 10° of flap and 60° of bank it gives 59 KIAS. The forward CG requires more lift here and the lower block gives 61 KIAS.",
    "71 then 72 KIAS": "Those are the calibrated values. In each 60° pair, read the first number under KIAS in the 10° flap row. From the upper block to the lower one, that gives 59 then 61 KIAS.",
    "57 KIAS at both limits": "Both FULL rows show 57 KIAS at 60° of bank. Move up one flap row in each block to 10°. Now the indicated speeds differ, 59 at the rearward CG and 61 at the forward CG."
  },
  "gl5c-22": {
    "Leaving the airport vicinity": "Leaving the vicinity would trigger paragraph (a) even under VFR. This lesson stays close, but you’re operating under IFR. Either condition by itself brings the paragraph into play.",
    "Needing a filed alternate": "Even when no alternate needs to be filed, an IFR flight requires this preflight review. Include the alternatives available if you can’t complete the planned flight.",
    "Weather below VFR minimums": "You can operate under IFR on a clear day. Flying under those rules triggers paragraph (a), so review weather, fuel needs, alternatives and known delays advised by ATC."
  },
  "gl5c-24": {
    "A lower airspeed always needs less power to maintain altitude": "That trend holds on the faster side of the curve. Below minimum-power speed, induced drag rises enough as you slow that it takes more power to hold altitude.",
    "The power required stays the same until the wing stalls": "The change starts before the stall. As you slow in level flight, the wing needs a higher angle of attack. Past the power minimum, the extra induced drag pushes power required back up."
  },
  "gl5c-25": {
    "7,500 ft": "You’d need warmer air to make the airplane perform as if it were higher. At standard temperature the dry air already has the expected density for 5,000 ft.",
    "2,500 ft": "A drop below pressure altitude would fit colder than standard air. Here the temperature matches standard for 5,000 ft, leaving no correction to make.",
    "Sea level": "Standard air has a different temperature at each altitude. At 5,000 ft the standard is about 5 °C. With that temperature and pressure, density altitude is 5,000 ft too."
  },
  "gl5c-26": {
    "13 kt from the right and about 7.5 kt headwind": "The wind is closer to straight down the runway than straight across it. At 30° the smaller component is the crosswind, 7.5 kt from the right. About 13 kt helps as a headwind.",
    "7.5 kt from the left and about 13 kt headwind": "Look down the runway in the landing direction. The wind arrives from your right and pushes you left. Name the crosswind for its source. It’s 7.5 kt from the right with about 13 kt of headwind.",
    "13 kt from the left and about 7.5 kt headwind": "Start on the right side of the runway heading and measure 30° from the centerline. That gives half of 15 kt across from the right and about 13 kt along the runway from ahead."
  },
  "gl5c-27": {
    "A filed IFR alternate for every VFR destination": "This VFR trip calls for a practical backup. For example, if the destination closes, which other airport could you reach with the weather and fuel you expect? Paragraph (a) requires reviewing those options.",
    "A second flight plan on file before departure": "Filing two plans wouldn’t tell you whether you can use the backup. Identify workable alternatives before departure, such as a diversion within your fuel range with suitable weather and runways.",
    "An ATC guarantee of landing at the destination": "ATC can advise you of known delays, but a runway can still close. The pilot needs to know what options remain if the flight can’t be completed as planned."
  },
  "gl5c-28": {
    "Runway lengths and average distances from last week’s flights": "Last week’s averages can help you spot a difference from book performance. Along with runway lengths, you need the takeoff and landing data from the approved manual as required by paragraph (b)(1).",
    "Runway lengths and the distances of a similar airplane": "A similar airplane may have different speeds or weight limits. Use the distances in this airplane’s approved manual and check the lengths of the runways you intend to use.",
    "Only the length of the departure runway for a local flight": "Even one trip around the pattern includes a takeoff and a landing. Check the runway lengths at airports you plan to use and both distances in this airplane’s approved manual."
  },
  "gl5m-01": {
    "Increases by 2,200 lb-in": "That’s the bag’s whole moment at station 88. It already contributed 25 × 40 = 1,000 lb-in. The change is the extra 1,200 lb-in from moving farther aft.",
    "Decreases by 1,200 lb-in": "The amount fits a move of 48 inches. Check the direction. Station 88 is farther aft than station 40, so the longer arm adds 1,200 lb-in to total moment.",
    "Decreases by 2,200 lb-in": "The bag stays aboard, so replace its old moment with the new one. Take away 1,000 lb-in and add 2,200 lb-in. The total rises by 1,200 lb-in."
  },
  "gl5m-02": {
    "The 172R chart adjusted for the horsepower difference": "A horsepower ratio leaves out liftoff speed, weight and propeller performance. Start with the chart for the 172S you’ll fly and match its stated conditions to the departure.",
    "The 172R chart with a larger safety margin": "A larger cushion can’t tell you how far off the 172R estimate might be. Calculate the 172S distance from its own applicable manual, then allow a margin for actual performance."
  },
  "gl5p-01": {
    "The baggage compartment has a lower weight limit": "A compartment limit tells you how much you may put there. Where 100 lb plots depends on leverage. The baggage sits farther aft, so the same weight adds more moment.",
    "The baggage line uses a different divisor": "Both lines share the scale along the bottom. The difference comes before any scaling. Multiply 100 lb by the longer baggage arm and you get the larger moment.",
    "The arm is longer at the front seats": "If the front seat had the longer arm, its point would be farther right. Here the baggage has more leverage. At 95 inches, 100 lb adds 9,500 lb-in compared with 3,700 at 37 inches."
  },
  "gl5p-02": {
    "75.2": "The empty airplane and front seats give 62.6 + 12.58, about 75.2. Include the fuel too. Its index is 240 × 48 ÷ 1,000 = 11.52, bringing the total to 86.7.",
    "98.2": "Adding the fuel twice gives about 98.2. Count its 240 × 48 ÷ 1,000 just once. Combine that 11.52 with the empty index of 62.6 and the seats’ 12.58 for 86.7.",
    "77.1": "The 40 is in gallons. Convert to 240 lb before multiplying by the 48-inch arm. Fuel adds 11.52 to the index. Add 62.6 for the airplane and 12.58 for the seats to reach 86.7."
  },
  "gl5p-03": {
    "41.2 in aft of datum": "Check by multiplying back. A CG of 41.2 inches at this weight would give an index near 91.5. Your 86.7 represents 86,700 lb-in. Divide by 2,222 lb for about 39.0 inches.",
    "38.1 in aft of datum": "Try a nearby whole number. At 39 inches, 2,222 lb would give 86,658 lb-in, almost exactly the 86,700 you have. At 38.1 inches you’d fall about 2,000 lb-in short.",
    "25.6 in aft of datum": "Dividing 2,222 by 86.7 turns the ratio upside down. Restore the moment to 86,700 lb-in first. Divide by the total pounds to leave about 39.0 inches."
  },
  "gl5p-04": {
    "Forward of the limit": "At a fixed weight, a forward CG gives a smaller moment and plots farther left. This point has more moment than the right edge allows, putting the CG too far aft.",
    "Within limits, since the weight is allowed": "Weight tells you which horizontal line to check. Along that line you still need to stay inside the CG limits. This point is beyond the aft edge, so revise the loading.",
    "Exactly on the aft limit": "A point touching the right edge would be at the limit. This one lies beyond it. That extra moment puts the CG too far aft. Adjust the load and recheck."
  },
  "gl5p-05": {
    "30 lb": "Thirty measures the volume in gallons. For the pounds scale, multiply each gallon by 6 lb. Start at 180 lb and trace across to the fuel line.",
    "225 lb": "That works out to 7.5 lb per gallon, the standard figure for oil. Avgas weighs about 6 lb per gallon, so enter the graph at 180 lb.",
    "150 lb": "At 6 lb per gallon, 150 lb represents only 25 gallons. The remaining 5 gallons add 30 lb. Enter the graph at 180 lb for all 30 gallons."
  },
  "gl5p-06": {
    "Start from the bottom of the weight scale and go up to any guide": "The weight scale tells you where to stop tracing. Start where you reached the reference line and follow the slope of the nearby guides until you meet your weight.",
    "Restart at the top of the nearest weight curve": "Jumping to the top of a curve loses the conditions from the first panel. Keep your pencil at the entry point and trace parallel to the neighboring guides toward your weight.",
    "Move straight across to the wind panel regardless of weight": "Going straight across would skip the effect of loading on takeoff distance. Follow the weight guides from your current height, then carry the result horizontally to the wind panel."
  },
  "gl5p-07": {
    "1,320 ft": "The extra 120 ft comes from one 10% increment. You’ve already followed the guide for all 4 kt of tailwind, so keep the graph’s 1,200 ft before any separate planning margin.",
    "1,440 ft": "The separate table adds 10% per 2 kt of tailwind to calm-air distances. You already traced the full 4 kt on the graph. The halfway mark between 1,000 and 1,400 ft is 1,200 ft."
  },
  "gl5p-08": {
    "It shrinks as engine output increases": "The warmer air carries less oxygen into each cylinder on each intake stroke. The 172S has less power to accelerate, so the 30 °C takeoff needs more runway.",
    "It stays constant at that pressure altitude": "Stay on the same pressure altitude row and move from the 10 °C column to 30 °C. The warmer air is thinner, raising density altitude and lengthening the takeoff."
  },
  "gl5p-09": {
    "The distance traveled in the climb alone": "At zero height the wheels have just lifted off. That reading is the roll. To isolate the climb, subtract this roll from the total you read at 50 ft.",
    "The full distance from brake release to 50 ft": "This chart still has a climb to account for. Read the roll at zero height, then follow the sloping guides to 50 ft for the total from brake release."
  },
  "gl5p-10": {
    "A reduction for less rolling drag": "Grass can increase rolling resistance and lengthen the takeoff run. That 300 ft difference can disappear. Use applicable dry-grass data, then check the corrected total plus a safety margin against 2,200 ft.",
    "A correction only for the airborne portion": "The wheels encounter grass during the ground roll. Any extra distance before liftoff also delays reaching 50 ft. Apply the handbook’s dry-grass correction and allow a margin. Without applicable data, the paved figure can’t establish clearance."
  },
  "fg08-1": {
    "2,298 ft": "Adding 348 ft would raise pressure altitude. The local setting is above 29.92, so expect a lower value. Figure 8 gives −348 ft at 30.3. Apply that sign to get 1,950 − 348 = 1,602 ft.",
    "1,950 ft": "For pressure altitude to equal the 1,950 ft field elevation, the table would need a zero correction. That happens at 29.92. At 30.30 the correction is −348 ft, giving 1,602 ft.",
    "1,257 ft": "A result of 1,257 ft would require subtracting 693 ft. Match 30.30 with the row labeled 30.3. That row subtracts 348 ft just once, so the pressure altitude is 1,602 ft."
  },
  "fg08-2": {
    "6,000 ft": "At 29.92 inHg, 6,000 ft is the pressure altitude. The air is much warmer than standard there. Go up from 27 °C to the 6,000 ft diagonal and read left to about 8,500 ft density altitude.",
    "7,300 ft": "At 27 °C, a reading near 7,300 ft lines up with the 5,000 ft diagonal. The pressure correction is zero today. Continue up to the 6,000 ft diagonal and read about 8,500 ft on the left.",
    "10,200 ft": "Trace back from 10,200 ft across to 27 °C. That point is above the 6,000 ft pressure altitude line. Move down to that diagonal and read left to about 8.5 thousand feet, or 8,500 ft."
  },
  "fg32-1": {
    "2,809 lb and 2,279, too far aft": "Check both rows around 2,809 lb in Figure 33. The allowed indexes run from 2,254 to 2,381 at 2,800 lb and from 2,265 to 2,389 at 2,810 lb. Your 2,279 fits inside both ranges.",
    "2,545 lb and 2,081, within limits": "Those totals include the people and bags. The 44-gallon row for the main tanks adds 264 lb and 198 to the index. The new totals of 2,809 lb and 2,279 fit the limits in Figure 33.",
    "2,545 lb and 2,081, too far aft": "Include the 44 gallons. Add 264 lb to 2,545 and 198 to 2,081. At 2,809 lb, the new index of 2,279 is within limits and well below both nearby aft limits of 2,381 and 2,389."
  },
  "fg32-2": {
    "Inside the envelope": "Full main and auxiliary tanks bring the weight to 2,793 lb. Add the indexes, 1,554 + 170 + 170 + 198 + 107 = 2,199. Even the 2,790 lb row requires 2,243. The CG is too far forward.",
    "Aft of the limit": "An aft CG would put the index above the maximum. Here 2,199 falls below both nearby minimums, 2,243 at 2,790 lb and 2,254 at 2,800 lb. At 2,793 lb the CG is too far forward."
  },
  "fg34-1": {
    "Normal and utility": "Check the top of the dashed outline first. Utility ends at 2,000 lb. At 2,050 lb you’re already 50 lb above it, while index 85 is comfortably inside the solid normal outline.",
    "Neither of the two": "Use the bottom graph in Figure 34 for the loaded airplane. Go halfway between 2,000 and 2,100 lb, then across to 85. That point sits between the normal boundaries, about 73 and 97, and above the utility envelope."
  },
  "fg34-2": {
    "Inside normal, outside utility": "The weight fits the normal category on its own. At 2,200 lb, follow the line right to the first solid boundary near 82. An index of 75 falls short, so the CG is too far forward.",
    "Inside both normal and utility": "At 2,200 lb you’re already above the utility weight limit of 2,000 lb. Check normal separately. Its forward edge is near 82 at this weight, so 75 puts the CG too far forward.",
    "The CG is too far aft": "Moment increases to the right. At the same weight, a smaller moment means a shorter arm aft of the datum. Index 75 falls left of the normal boundary near 82, so the CG is too far forward."
  },
  "fg34-3": {
    "Add 15 lb with a moment ÷ 1,000 of +0.2": "The 15 lb goes in the weight column as a positive number. The oil sits ahead of the datum, so its arm is negative. Enter −0.2 in the moment index column as Note 2 shows.",
    "Add 12 lb with a moment ÷ 1,000 of −0.2": "Eight quarts is two gallons. Two gallons of avgas would weigh 12 lb. This entry is oil, and Note 2 gives 15 lb with an index of −0.2. The empty weight here excludes it.",
    "Add 12 lb with a moment ÷ 1,000 of +0.2": "Read the separate oil entry under the graph. These eight quarts add 15 lb. Their position ahead of the datum makes the moment negative, so subtract 0.2 from the index."
  },
  "fg35-1": {
    "19.5 in Hg and 157 kt": "The 19.5 inHg and 157 kt pair is for air 20 °C colder than standard. Stay level with 8,000 ft and move to the middle block. Read 20.2 inHg and 161 kt there.",
    "20.8 in Hg and 164 kt": "The right-hand block gives 20.8 inHg and 164 kt on a day 20 °C warmer than standard. At the same altitude in the standard-day block, manifold pressure is 20.2 inHg and true airspeed is 161 kt.",
    "20.4 in Hg and 158 kt": "Those values fit the standard-day row at 6,000 ft. Drop one row to 8,000 ft. Follow it to 20.2 inHg, then across to the knots column for 161 kt. The adjacent 185 is mph."
  },
  "fg35-2": {
    "The mixture must be set richer than peak EGT": "A mixture instruction would tell you how to lean. Note 2 identifies a throttle setting instead. The shaded cells show full throttle, starting at 10,000 ft in the warmest block.",
    "Fuel flow for both engines combined": "The heading still gives fuel flow per engine, including in shaded rows. Note 2 says the shading marks full throttle. At 10,000 ft on the warm day the table shows 11.4 gallons per hour per engine.",
    "An altitude outside the published range": "The chart still provides speeds and fuel flows there. Note 2 marks the rows that use full throttle. The boundary starts lower in warmer air, at 10,000 ft instead of 12,000 ft on a standard day."
  },
  "fg37-1": {
    "68 kt": "Figure 37 lists 68 kt at 2,800 lb. At your landing weight of 2,600 lb, the knots column gives 65 kt at 50 ft.",
    "63 kt": "Reading across from 2,400 lb gives 63 kt. The heavier 2,600 lb airplane uses a slightly higher approach speed. Move one row up to find 65 kt at 50 ft.",
    "75 kt": "Both numbers in the 2,600 lb row describe the same speed at 50 ft. The 75 is in miles per hour. Read one column left under kts for 65 kt."
  },
  "fg37-2": {
    "It stays the same because the runway is dry": "Figure 37 assumes both a dry runway and maximum braking. With gentler braking from the same touchdown speed, the airplane rolls farther.",
    "It shortens because the tires slip less": "Avoiding a skid helps preserve braking effectiveness. The chart already assumes maximum braking. Using only gentle pressure means less deceleration and a longer roll from the same touchdown speed.",
    "It shortens by the headwind correction": "The wind panel accounts for how wind affects groundspeed. The chart separately assumes maximum braking. Keep the same wind and use gentler braking, and the airplane needs more distance to stop."
  },
  "fg38-1": {
    "1,195 ft": "At 5,000 ft, Figure 38 gives 1,195 ft in calm air at standard temperature. Note 1 allows 10% less per 4 kt of headwind. With 8 kt, subtract 20% or 239 ft, leaving 956 ft before a margin.",
    "1,075 ft": "The 1,075 ft total belongs to the sea-level column. Start at 1,195 ft for 5,000 ft. With 8 kt of headwind, double the 10% reduction allowed for 4 kt. That leaves 80% of 1,195 ft, or 956 ft.",
    "1,434 ft": "Adding 20% would give 1,434 ft. A headwind reduces the groundspeed for a given approach airspeed. Apply the chart’s 20% reduction for 8 kt to the 1,195 ft total. That leaves 956 ft."
  },
  "fg38-2": {
    "564 ft": "Adding 20% of the roll gives 564 ft. Note 3 in Figure 38 uses the total distance for both dry grass corrections. Take 20% of 1,135 ft and add those 227 ft to 470 ft for a 697 ft roll.",
    "470 ft": "The 470 ft roll assumes a hard surface. For dry grass, Note 3 adds one fifth of the total over 50 ft. That’s 1,135 ÷ 5 = 227 ft more, bringing the roll to 697 ft.",
    "1,362 ft": "The 1,362 ft result includes the distance in the air. For the ground roll alone, use the same grass allowance of 227 ft, which is 20% of 1,135 ft. Add it to 470 ft to get 697 ft."
  },
  "fg40-1": {
    "About 625 ft more than the required distance": "You do have 625 ft between the predicted liftoff point and the trees. The climb to 50 ft needs another 925 ft after liftoff. That leaves the plan 300 ft short. Change the departure plan.",
    "About 300 ft more than the required distance": "The red trace in Figure 40 already includes the 9 kt headwind. A second reduction would count it twice. The airplane needs 2,300 ft to reach 50 ft. With 2,000 ft available, you’re 300 ft short.",
    "About 625 ft short of the required distance": "The 625 ft is the distance left after the 1,375 ft roll. Follow the last sloping guide to 50 ft. The predicted total is 2,300 ft and the trees are 2,000 ft away. You’re 300 ft short."
  },
  "fg40-2": {
    "66 kt and 72 kt": "The printed example in Figure 40 uses 2,950 lb. For your takeoff, find the 2,400 lb row at the top. The knots columns give 61 at liftoff and 66 at 50 ft.",
    "63 kt and 68 kt": "The 63 and 68 kt pair is one row up, at 2,600 lb. Move down to 2,400 lb and read the first column in each pair. The speeds drop to 61 and 66 kt.",
    "70 kt and 76 kt": "The row is right. Both speeds are in miles per hour. Read the column just to the left of each MPH entry to get 61 kt at liftoff and 66 kt at 50 ft."
  },
  "gl5t-01": {
    "+960 lb-in": "The aft load alone contributes +900 lb-in. The forward load must bring the result below 900. Its 18 lb at −10 inches takes away 180 lb-in, leaving +720 lb-in.",
    "+1,080 lb-in": "You’d get 1,080 if both loads sat aft of the datum. Picture weights on opposite sides of a seesaw. Their moments oppose each other, so combine −180 with +900 to get +720 lb-in."
  },
  "gl5t-02": {
    "2,000 lb at 40.8 in": "The size of the shift works. The tank is 8 inches behind the starting CG, so burning fuel there shifts the balance forward. Subtract 0.8 inch from 40 to get 39.2 inches.",
    "2,000 lb at 39.3 in": "The tank is 8 inches behind the CG. Divide 200 × 8 by the weight left after the burn. Using 2,000 lb gives a shift of 0.8 inch forward, to 39.2 inches.",
    "2,000 lb at 40.7 in": "An aft shift would fit fuel burned ahead of the CG. Here you remove 9,600 lb-in from 88,000. Divide the remaining 78,400 by the new 2,000 lb weight for 39.2 inches."
  },
  "gl5t-03": {
    "41.5": "You could plot 41.5 directly on an axis labeled CG in inches. This axis needs a moment index. Multiply 41.5 by 2,400 lb and divide by 1,000 to get 99.6.",
    "9.96": "The full moment is 2,400 × 41.5 = 99,600 lb-in. Dividing by 1,000 moves the decimal three places left. Stop at 99.6 or you’ll plot only a tenth of the moment."
  },
  "gl5t-04": {
    "60 lb": "Shifting 60 lb through 60 inches changes moment by 3,600 lb-in. That moves this CG 1.5 inches. For just 1 inch, divide 2,400 lb-in by 60 inches to get 40 lb.",
    "24 lb": "Twenty-four pounds is 1% of the airplane’s weight. It would move the CG only 1% of 60 inches, or 0.6 inch. To get a full inch, shift 2,400 ÷ 60 = 40 lb forward."
  },
  "gl5t-05": {
    "The combined compartment load is 10 lb over": "At 90 lb combined, you’re 10 lb under the total limit. Now check the aft compartment on its own. It holds 55 lb, which exceeds its limit by 15 lb.",
    "The envelope already accounts for local limits": "A balance point inside the envelope can hide an overloaded compartment. Check the aft bin separately. Its 55 lb is 15 lb too much. Revise the load and check the CG again."
  },
  "gl5t-06": {
    "Higher density altitude and a longer takeoff roll": "That describes the hotter afternoon. The cooler morning air is denser, so density altitude drops. The engine has more power and the airplane generally needs less runway to reach liftoff.",
    "Unchanged density altitude and takeoff roll": "Pressure altitude holds steady, but temperature still matters. Cooler air lowers density altitude. With the same wind, the airplane can reach its liftoff indication at a lower groundspeed, shortening the roll."
  },
  "gl5t-07": {
    "Change the flap setting to match the new weight": "Changing flaps changes how much lift the wing can produce before it stalls. Keep flaps, power, CG and weight the same. Compare wings level with the coordinated 45° turn at constant altitude.",
    "Use the same bank angle but compare different weights": "Holding bank fixed would show the effect of weight. To see what the extra lift in a level turn costs in stall speed, keep the loading and configuration fixed and change bank."
  },
  "gl5t-08": {
    "The required distance is 2,880 ft before adding a margin": "Adding 1,050 to 1,830 counts the roll twice. The 1,830 ft already runs from brake release to 50 ft. That’s 130 ft beyond the obstacle, so the departure needs a different plan.",
    "The takeoff fits with 650 ft of distance to spare": "You’d have 650 ft beyond liftoff, but the climb needs 1,830 − 1,050 = 780 ft. The obstacle comes 130 ft too soon, even before a safety margin. Change the plan."
  },
  "gl5t-09": {
    "920 ft": "The 920 ft gets you to liftoff on grass. The climb still takes 1,500 − 800 = 700 ft along the ground track. Add that to 920 for a total of 1,620 ft.",
    "1,725 ft": "Taking 15% of the entire 1,500 ft also penalizes the airborne part. The note bases the increase on the 800 ft roll. Add 120 ft to 1,500 for a total of 1,620 ft."
  },
  "gl5t-10": {
    "1,570 ft": "A reading of 1,570 ft is three quarters of the way up the interval. Your weight sits only 50 lb above 2,100. Take one quarter of the 200 ft increase to get 1,470 ft.",
    "1,520 ft": "The midpoint of the two distances goes with 2,200 lb. At 2,150 lb you’re halfway to that midpoint. Add 50 ft to the lower reading of 1,420 ft for about 1,470 ft."
  },
  "gl5t-11": {
    "40.7 in, inside the limits": "The shift is about 1.7 inches. Check its direction. The fuel sits 21 inches behind the original CG, so burning it moves the CG forward to 37.3 inches. That’s outside limits. Revise the loading before flight.",
    "37.4 in, forward of the limit": "Using the takeoff weight to calculate the shift gives 37.4 inches. Use the weight after the burn. Divide the remaining 82,800 lb-in by 2,220 lb to get 37.3 inches. Correct the forward CG before flight.",
    "40.6 in, inside the limits": "Burning fuel behind the CG moves it forward. Subtract both fuel weight and moment. That leaves 2,220 lb and 93,600 − 10,800 = 82,800 lb-in. Dividing gives 37.3 inches, too far forward. Change the loading before departure."
  },
  "gl5t-12": {
    "The airplane could run out of nose-down trim": "The flare calls for nose-up control. With the CG too far forward, even full up elevator may produce too little tail downforce at landing speed to raise the nose enough. Correct the loading before flying.",
    "The ailerons might be unable to level the wings": "Ailerons control roll. A forward CG makes the nose harder to raise, a pitch problem. At flare speed the elevator may run out of authority before the nose comes up enough. Correct the loading before departure."
  },
  "gl5t-13": {
    "4,300 ft": "Subtracting the displacement leaves 4,300 ft of pavement beyond the threshold. Runway safety requirements can reduce the declared distance further. For Runway 17, use the published landing distance available of 4,100 ft.",
    "4,600 ft": "The 4,600 ft ASDA covers accelerating and stopping during a rejected takeoff. For an arrival, find the LDA for the runway end you’ll use. Runway 17 gives you 4,100 ft for landing.",
    "4,800 ft": "The physical length includes pavement before the displaced threshold. Even the pavement beyond it can exceed the declared landing distance. Compare your landing requirement with Runway 17’s published LDA of 4,100 ft."
  },
  "gl5t-14": {
    "160 ft short": "Taking 20% of the available 2,800 ft gives a 560 ft allowance. Your rule uses the corrected landing distance instead. Add 20% of 2,400 ft to get 2,880 ft. Runway 32 is 80 ft short.",
    "400 ft to spare": "The 400 ft is what’s left before your margin. You require 20% of 2,400 ft, or 480 ft extra. That’s 80 ft more than you have. Keep the minimum and change the landing plan.",
    "480 ft to spare": "The 480 ft is the extra runway you require. Add it to 2,400 ft before comparing with the published landing distance available. You need 2,880 ft and have 2,800 ft, an 80 ft shortfall."
  }
};

export default applyFeedback(notes, rev);
