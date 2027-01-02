import rev from "../lessons/rev/gl13.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl13-01": {
    "Altimeter": "The altimeter’s sealed wafers respond to static pressure alone. Follow the pitot line and you’ll find the airspeed indicator. Its capsule responds to pitot pressure inside and static pressure outside.",
    "Vertical speed indicator": "The VSI does compare two pressures. Both come from the static port, with one delayed by a restriction. The airspeed indicator gets its two pressures from different openings, so either test can move it.",
    "Attitude indicator": "The horizon in a mechanical attitude indicator follows a gyro. Even if suction drives that gyro, neither test line supplies it. Pitot and static lines meet at the airspeed indicator, which measures their pressure difference."
  },
  "gl13-02": {
    "VNE, the never-exceed limit": "Follow the yellow arc from one end to the other. It starts at VNO, where smooth air and caution become essential. The red line at the far end marks VNE.",
    "VFE, the maximum speed with flaps extended": "Look at the white arc for the full-flap limit. Green ends at VNO, the structural cruising limit. You need smooth air and caution to fly any faster.",
    "VA, the design maneuvering speed": "Maneuvering speed changes with weight. Find VA in the handbook for today’s load. The fixed boundary between green and yellow marks maximum structural cruising speed, VNO."
  },
  "gl13-03": {
    "Maximum flap extended speed (VFE)": "The top of the white arc marks the full-flap limit. Check the handbook for other flap settings. Maneuvering speed has no standard color mark and decreases as the airplane gets lighter.",
    "Never exceed speed (VNE)": "The red line marks never-exceed speed. For maneuvering speed, find the entry for your weight in the handbook. Using the heavy airplane’s value after unloading could put you above the lighter airplane’s limit.",
    "Landing configuration stall speed (VS0)": "Actual stall speed varies with weight. The bottom of the white arc gives a published landing-configuration stall reference. Maneuvering speed has no standard mark. Look up the lower value that applies at a lighter weight."
  },
  "gl13-04": {
    "Temperature and density errors": "At trainer speeds, pressure altitude and temperature help you go from calibrated to true airspeed. The earlier step from indicated to calibrated corrects the pressure pickup and instrument errors.",
    "Drift and wind correction errors": "You can calibrate the dial without knowing which way the wind blows. The table corrects for where the airplane samples pressure and how accurately the instrument responds. Wind matters when planning your track."
  },
  "gl13-05": {
    "About 120 knots": "120 kt is the calibrated speed. In thinner air you need more true speed for that reading. At 5,000 ft, estimate 5 × 2% extra, or 12 kt. That puts true airspeed near 132 kt.",
    "About 125 knots": "Five thousand feet gives five steps of 2% each. The increase is a percentage of 120 kt, so each step adds about 2.4 kt. Five steps bring the estimate to 132 kt.",
    "About 144 knots": "144 kt would be a 20% increase. At 5,000 ft the shortcut gives half that increase, 10% of 120 kt. Estimate 132 kt. For more precision use pressure altitude and actual temperature."
  },
  "gl13-06": {
    "Indicated airspeed": "The needle helps you fly the airplane. Item 15 asks how fast you plan to move through the air. For a cruise of 105 knots true, enter N0105 even with the headwind.",
    "Calibrated airspeed": "Calibrated speed accounts for instrument and position errors. At trainer speeds, use pressure altitude and temperature to get true airspeed for Item 15. Apply the headwind when estimating time en route.",
    "Groundspeed": "At 105 knots true, a direct 20-knot headwind leaves 85 knots over the ground. Use 85 for the travel time and N0105 for the planned cruise speed in Item 15."
  },
  "gl13-07": {
    "Above 3,000 ft MSL": "At the original height, falling pressure makes the hands move up. Holding the old indication means you’ve descended. Set 29.87 and expect to see roughly 2,750 ft MSL. Recheck terrain clearance.",
    "At exactly 3,000 ft MSL": "Standard temperature removes one source of error. The pressure window is still 0.25 inHg too high. Resetting it to 29.87 lowers the reading about 250 ft, revealing less clearance than the old indication suggested.",
    "At 3,000 ft above the ground": "Height above ground also depends on the terrain below. Here the old setting makes the dial read about 250 ft high. Set 29.87 and compare the corrected reading, roughly 2,750 ft MSL, with terrain elevations."
  },
  "gl13-08": {
    "It rises about 250 ft": "The size of the change is right. With the airplane held at the same height, the hands follow the setting. Dial the window down 0.25 inHg and the indication falls about 250 ft.",
    "It drops about 25 ft": "Count the hundredths from 29.94 down to 29.69. Each is worth about 10 ft, so those 25 steps lower the indication by about 250 ft.",
    "It rises about 25 ft": "Picture the airplane parked while you turn the knob. A lower setting gives a lower reading. One inch of mercury changes the indication by about 1,000 ft, so a quarter inch down means about 250 ft down."
  },
  "gl13-09": {
    "Higher than indicated": "Higher than indicated fits warmer air. In cold, dense air the pressure levels are closer together. You reach the same indicated altitude at a lower true altitude, with less room above terrain.",
    "Equal to indicated": "The current setting anchors the reading at the station. The scale still assumes standard temperatures above it. In colder air, pressure drops faster with height and the dial overstates your height above the station.",
    "Lower only above 18,000 ft": "The 18,000 ft boundary concerns the U.S. pressure setting. Cold air can compress the pressure levels much lower down, too. Above the station that leaves you lower than indicated, even with the current setting."
  },
  "gl13-10": {
    "The error is acceptable because it is under 100 ft": "The AIM calls for evaluation at 75 ft either way. Your 2,230 ft reading is 90 ft above the known elevation. Verify the report and location, then have the discrepancy checked.",
    "Set the altimeter 90 ft lower and disregard the difference": "Turning the knob could make the hands agree with the field while hiding a 90 ft error. Confirm the local report and elevation. If the difference remains, have the instrument checked before use."
  },
  "gl13-11": {
    "Latest setting from the destination 180 NM ahead": "A fresh report can still come from too far away. At 180 NM the destination is outside the 100 NM limit. Use a current report from a closer station along your route.",
    "Standard pressure from the cruise performance chart": "Setting 29.92 for a performance lookup gives pressure altitude. For cruise at 6,500 ft here, use a current setting from a station along the route within 100 NM."
  },
  "gl13-12": {
    "Density altitude": "You still need temperature to find density altitude. At 29.92 the dial gives pressure altitude, the starting point for that correction. Restore the local setting before departure.",
    "Indicated height above the runway": "Your height above the runway is zero on the pavement. The 29.92 setting uses a standard pressure level as its reference, so you’re reading pressure altitude. Restore the local setting before takeoff.",
    "True height above sea level": "The standard setting gives the same pressure reference for performance charts everywhere. That reading is pressure altitude and can differ from the airport’s elevation above sea level. Restore the local setting before flight."
  },
  "gl13-13": {
    "True altitude": "You’re still 5,500 ft above sea level, so your true altitude hasn’t changed. The ground rises 1,500 ft beneath you. That takes 1,500 ft out of your absolute altitude.",
    "Indicated altitude": "The altimeter senses air pressure. It can miss a ridge rising under you. For absolute altitude, subtract the terrain elevation from 5,500 ft. Over the ridge that leaves 2,500 ft AGL.",
    "Pressure altitude": "Setting 29.92 would tell you pressure altitude without measuring the ground below. For clearance, subtract 3,000 ft from 5,500 ft. The 2,500 ft left is absolute altitude."
  },
  "gl13-14": {
    "Whenever the altimeter reads the field elevation": "A correctly set altimeter can match field elevation on a hot day. Heat still raises density altitude above pressure altitude. They match when the temperature is standard for that pressure level.",
    "Whenever the air contains no moisture": "Heat a sample of dry air at constant pressure and it becomes less dense. Even with no moisture, the two altitudes match only at the standard temperature for that pressure.",
    "Only when the field elevation is sea level": "Every pressure level has a standard temperature. Even at 5,000 ft pressure altitude, a standard temperature of about 5°C gives a dry-air density altitude of 5,000 ft."
  },
  "gl13-15": {
    "1 to 2 seconds": "In the first second or two, look for the trend. Air flows slowly through the calibrated leak. Give a conventional VSI about 6 to 9 seconds to show the steady rate.",
    "20 to 30 seconds": "Turbulence and abrupt pitch changes can prolong the lag. In this smooth climb the pressure difference normally settles in about 6 to 9 seconds. Cross-check attitude and altitude while it builds."
  },
  "gl13-16": {
    "Adjust the altimeter until the VSI reads zero": "The setting knob changes the altimeter’s reference. It leaves the VSI alone. With the airplane parked and this slight offset steady, use the resting needle position as zero.",
    "Treat it as a sign of trapped pitot pressure": "Both sides of the VSI diaphragm get static pressure. The pitot line feeds the airspeed indicator. Treat this small, repeatable resting mark as zero and check it again before takeoff.",
    "Add the offset to any descent you see": "The needle already sits a little into the descent range while parked. Count the movement down from that resting point. Adding the offset would exaggerate the descent."
  },
  "gl13-17": {
    "Static pressure falls in the case before it falls in the diaphragm": "Trace the unrestricted line first. It runs to the diaphragm. The case gets the pressure drop through a tiny opening, so it briefly holds the higher pressure and squeezes the diaphragm.",
    "Total pressure rises as air enters through the pitot inlet": "The pitot tube supplies the airspeed indicator. The VSI senses falling static pressure through two paths. The direct path into the diaphragm responds faster than the restricted path into the case.",
    "The nose pitches up and tilts the gyro inside the case": "A conventional VSI has no pitch gyro. Its needle responds to changing static pressure. As you gain height, pressure drops inside the diaphragm before the surrounding case catches up."
  },
  "gl13-18": {
    "It rises in a climb": "A false rise in a climb fits ice sealing both pitot openings. Here the open drain lets pressure escape. As both sides of the airspeed capsule approach ambient pressure, the indication falls toward zero.",
    "It holds the last speed": "To hold the old reading at a fixed altitude, the pitot line would have to stay sealed. The open drain vents it, so you can still be flying fast when the needle reaches zero.",
    "It rises as the inlet seals": "Ice stops the incoming airflow. With the drain open, pressure inside the capsule falls toward the static pressure around it. That shrinking difference drives the needle down toward zero."
  },
  "gl13-19": {
    "Falls as the static pressure drops": "Static pressure does fall. It presses on the outside of the capsule, so the trapped pressure inside pushes it farther out. The airspeed indication rises even though true airspeed stays constant.",
    "Holds the speed at blockage": "At the same altitude a sealed pitot line can leave the needle at the old speed. Climb and the static pressure around the capsule falls. The increasing difference produces a false rise in indicated airspeed.",
    "Falls to zero as the line drains": "The drain is one of the two sealed openings, so the pitot line holds its old pressure. As the airplane climbs, falling static pressure outside the capsule makes the needle rise."
  },
  "gl13-20": {
    "Altimeter climbing and VSI at zero": "The same blocked line feeds both instruments. The VSI settles at zero, and the altimeter stays at the blockage altitude because falling outside pressure can no longer reach it.",
    "Altimeter at zero and VSI frozen": "The blockage traps the last static pressure, leaving the altimeter at its last reading. The VSI responds to pressure changes, so once its two chambers equalize it reads zero.",
    "Altimeter frozen and VSI climbing": "A climbing indication needs a continuing pressure change. With the static line blocked, both sides of the VSI eventually reach the same pressure. The needle returns to zero while the altimeter stays frozen."
  },
  "gl13-21": {
    "It will read too low": "A low reading would fit a climb above the blockage. Down at 2,000 ft the trapped static pressure is too low. Subtracting too little from pitot pressure makes the airplane appear faster than it is.",
    "It will read the same": "A clear pitot tube supplies only half the comparison. The static side still holds the lower pressure from 3,000 ft, so the difference is too large. The high reading can hide a slow approach."
  },
  "gl13-22": {
    "Lower airspeed and altitude, VSI near zero": "The VSI does settle near zero. Lower cabin pressure looks like greater height to the altimeter and makes the airspeed indicator subtract less from pitot pressure. Both of those readings rise.",
    "Higher airspeed, lower altitude, VSI climbing": "Indicated airspeed does rise. Lower pressure also looks like greater altitude to the altimeter. Watch the timing on the VSI. Its brief climb indication fades as the two pressures equalize.",
    "Lower airspeed, higher altitude, VSI descending": "The altimeter reads high. Subtracting less static pressure from the same pitot pressure also raises indicated airspeed. The VSI senses a brief climb, then returns near zero in level flight."
  },
  "gl13-23": {
    "The attitude and heading reference system": "Pitch, bank and heading come from the attitude and heading reference system. Follow the pressure lines to the air data computer for altitude and airspeed.",
    "The magnetic field sensor": "A magnetometer senses Earth’s field to help establish heading. The air data computer uses static pressure for altitude and compares pitot and static pressures for airspeed.",
    "The satellite navigation receiver": "A satellite receiver can supply groundspeed and geometric altitude. The panel’s indicated airspeed and barometric altitude depend on measured air pressures processed by the air data computer."
  },
  "gl13-24": {
    "Gyroscopic precession": "Precession describes how a gyro changes orientation under a twisting force. Here the rings let the case bank around a rotor that tends to keep its orientation. That tendency is rigidity in space.",
    "Magnetic alignment": "Earth’s magnetic field gives a compass a direction reference. For the artificial horizon, the spinning rotor resists tilting as the airplane banks. That steady reference comes from rigidity in space."
  },
  "gl13-25": {
    "At 12 o’clock": "Getting from 3 to 12 in a quarter turn takes counterclockwise motion. Follow this rotor clockwise instead. Precession puts the tilt away from you at 6 o’clock.",
    "At 9 o’clock": "From 3 to 9 is halfway around the rim. Gyroscopic precession shifts the response only a quarter turn along the spin. Clockwise, that takes you to 6.",
    "At 3 o’clock": "Three o’clock tells you where the push goes in. To find where the spinning rim tilts away, count three clock hours in the direction of spin. You land at 6."
  },
  "gl13-26": {
    "The turn gyro can take over the pitch display": "The little airplane can look like an attitude display, but it senses roll and turn rates. With electrical power it can still reveal a turn after suction fails. Pitch needs a separate reference.",
    "An electrical failure will then spare every gyro": "Losing electrical power can cost you the turn coordinator. The advantage works both ways. The suction gyros have a separate power source, and a suction failure can leave the electric instrument working.",
    "The electric gyro can keep the vacuum pumps running": "The engine drives the vacuum pumps in this trainer. The electric motor spins just the turn gyro, giving you a way to detect a turn even if both suction gyros become unreliable."
  },
  "gl13-27": {
    "Static pressure can stop reaching the altimeter": "Two different systems use air here. The altimeter senses outside static pressure. Suction spins the attitude and heading gyros, whose indications can slowly wander as rotor speed falls.",
    "The magnetic compass can start following the gyro": "The compass senses a magnetic field on its own. Low suction can let the heading gyro drift away from that reference. Compare them in straight, level flight at a steady speed.",
    "The turn ball can stop moving as the rotor slows": "The ball rolls freely in its tube without help from a rotor. Low suction can quietly spoil the attitude and heading indications while the ball still shows normal coordination."
  },
  "gl13-28": {
    "Bank angle and pitch attitude": "The little airplane on an attitude indicator shows pitch and bank. On a turn coordinator the tilted gyro senses how quickly you roll in, then how quickly you turn once bank steadies.",
    "Heading and rate of climb": "You could climb or descend through many headings with that symbol steady. It responds to roll rate on entry and shows the rate of heading change once you hold the bank.",
    "Rate of turn alone in both phases": "A turn-and-slip needle senses turn rate alone. Tilting the gyro in a turn coordinator lets the miniature airplane respond to roll as well. Once the roll stops, read turn rate."
  },
  "gl13-29": {
    "45 seconds": "In 45 seconds at 3° per second you’d turn 135°. For 90°, take a quarter of the two minutes needed for a full circle. That’s 30 seconds.",
    "60 seconds": "One minute is half of a two-minute circle, enough to reverse your heading. A 90° turn covers half of that 180° change, so it takes just 30 seconds at the mark.",
    "90 seconds": "Ninety seconds for 90° would mean only 1° per second. At the standard-rate mark you cover 3° each second, so 90° takes 30 seconds."
  },
  "gl13-30": {
    "Skid. Ease in left rudder.": "A skid in a right turn would put the ball outside, on the left. This ball is inside, showing a slip. With bank fixed, ease in right rudder until it centers.",
    "Slip. Ease in left rudder.": "The slip diagnosis fits. Left rudder would slow the right turn even more for this bank. Think “step on the ball.” Ease in right rudder until the ball centers.",
    "Skid. Ease in right rudder.": "Gentle right rudder will help. Check the diagnosis against the turn direction. The ball is toward the low wing, inside the right turn, so it’s a slip. A skid puts it outside."
  },
  "gl13-31": {
    "Right turn, ball right": "The ball moves right, to the outside of this taxi turn. Check the miniature airplane separately. It should show the direction the nose is turning, left.",
    "Left turn, ball centered": "In a coordinated turn in flight, the bank matches the turn rate and the ball centers. On level pavement the wings stay level. The instrument shows a left turn and the ball moves right.",
    "Right turn, ball left": "Those two indications fit a right taxi turn. Watch where the nose goes first. As it swings left the turn symbol should follow left, with the ball moving outward to the right."
  },
  "gl13-32": {
    "The gyro follows magnetic dip during turns": "Dip can upset the magnetic compass during a turn. A free heading gyro drifts with friction and Earth’s rotation. Check it against the settled compass in straight, level flight at steady speed, allowing for deviation.",
    "The gyro continually corrects for variation": "Variation converts between true and magnetic directions. An unslaved gyro holds the reference you set and can drift as Earth turns and friction acts. Compare it with the settled compass, apply the deviation correction and reset as needed."
  },
  "gl13-33": {
    "Wings level while slowing down": "Wings level removes the bank, but slowing can still swing the compass, especially on east or west headings. Hold a straight, level path and steady speed before copying the settled heading.",
    "In a steady bank at constant airspeed": "Even at steady speed, banking into a turn can tilt the compass card and distort its reading. Roll level and hold heading, altitude and speed steady before setting the gyro.",
    "When the turn passes through east": "Passing through east can reduce compass turning error, but the heading is still changing. Give yourself a fixed reference by flying straight and level at steady speed while you compare."
  },
  "gl13-34": {
    "An air data computer using pitot input": "Pitot and static pressures feed the air data computer for airspeed and altitude. The attitude and heading reference system (AHRS) supplies pitch, bank and heading. It uses a magnetometer to sense Earth’s magnetic field.",
    "A GPS receiver using ground track": "In a crosswind the GPS can show an eastbound track while the nose points north of east. The attitude and heading reference system supplies nose direction, pitch and bank, using a magnetometer for magnetic heading."
  },
  "gl13-35": {
    "A larger right turn than the nose actually makes": "That lead fits a turn starting from south. Starting from north in the Northern Hemisphere, dip can make the compass lag so much that a right turn briefly looks like a left one.",
    "A heading that matches the nose throughout": "As you bank, the compass float tilts. The downward component of Earth’s magnetic field can then turn the card. Starting from north here, the indication may lag the nose or swing briefly the other way."
  },
  "gl13-36": {
    "A turn toward south": "South is the swing to expect when slowing down. On east or west headings in the Northern Hemisphere, remember ANDS. Accelerate North, Decelerate South. The indication should settle back on west at steady speed.",
    "A steady west heading": "The nose can stay on west while inertia tilts the compass float. Magnetic dip then gives a temporary swing toward north as you accelerate here. Let the card settle before checking the heading gyro."
  },
  "gl13-37": {
    "Variation between true and magnetic north": "Over one airport, true north and magnetic north keep the same angle as you turn. The airplane’s magnetic fields turn with you, so the compass deviation can change.",
    "Both variation and deviation": "Keep the chart and the correction card separate. The chart gives one local variation for this airport. The card can give a different deviation correction each time you change heading.",
    "Neither variation nor deviation": "Read two headings on the airplane’s compass correction card. The corrections can differ because the airplane’s magnetic fields turn relative to Earth’s field. That heading-dependent error is deviation."
  },
  "gl13-38": {
    "192°": "West variation brings 180° true to 190° magnetic. A compass reading of 192° would add two more degrees. The card specifies minus two, so steer 188° on this compass.",
    "170°": "170° would be the magnetic heading with 10° east variation. Here magnetic north lies west of true north, increasing the angle to 190°. Apply the card’s −2° once to get 188°.",
    "168°": "The −2° correction comes after converting to magnetic. Going from true to magnetic, add west variation. Start at 180°, add 10° to reach 190° magnetic, then subtract 2° to steer 188°."
  },
  "gl13-39": {
    "About 35° beyond": "Think “undershoot north, overshoot south” for the Northern Hemisphere. Beyond the mark fits south. For north at 40° N, estimate 35° short on the compass and check where it settles.",
    "About 15° short": "Fifteen degrees is just the starting figure. Add half your latitude, 20° here. That puts the estimated indication about 35° short of north at rollout. Check the settled heading.",
    "Exactly on north": "Near north the indication can trail the airplane. Waiting to see north risks turning too far. The handbook estimate here is 15° plus 20°, about 35° short. Recheck once steady."
  },
  "gl13-40": {
    "Magnetic heading and compass deviation": "Use variation for magnetic heading and the airplane’s correction card for deviation. Warming at constant pressure changes air density. Density altitude rises, and at the same calibrated airspeed the trainer moves faster through the air.",
    "Altimeter setting and indicated airspeed": "Get the local setting from a current report and read indicated speed on the dial. Warmer air at the same pressure is less dense, raising both density altitude and true airspeed for a given calibrated speed."
  },
  "gl13c-01": {
    "Only the difference between total and static pressure": "The instrument does the subtraction. The forward opening delivers total pressure to one side of the diaphragm, while the static port supplies ambient pressure to the other.",
    "Only the ambient pressure at the airplane’s altitude": "Ambient pressure reaches the indicator through the static line. Air slows to a stop at the pitot opening, raising the pressure there. The pitot line delivers that total pressure.",
    "Cabin pressure corrected for outside air temperature": "Follow the tube back from the forward opening. It carries the pressure of the stopped airflow, called total pressure. Neither cabin pressure nor a temperature correction is needed to collect it."
  },
  "gl13c-04": {
    "30.12 inHg, the current local setting": "The local 30.12 setting matters below the boundary. At 18,000 ft MSL the pilot changes to 29.92 so flight levels share a common pressure reference.",
    "The reported destination setting": "Two aircraft passing each other could have destinations with different pressures. At and above 18,000 ft MSL in the U.S., both use 29.92 inHg for flight levels.",
    "The nearest station’s field pressure": "Station pressure is what the barometer measures at the field. It varies with field elevation and weather. At 18,000 ft MSL use the common flight-level setting of 29.92 inHg."
  },
  "gl13c-06": {
    "1,005 ft": "Subtract 940 from 1,005 and you get 65 ft high. Another 10 ft would bring the reading to 1,015 ft, exactly the AIM’s 75 ft threshold for evaluation.",
    "890 ft": "At 890 ft the indication is 50 ft low. Check the size of the discrepancy either way. The 1,015 ft reading is 75 ft high and warrants evaluation.",
    "875 ft": "A reading of 875 ft is 65 ft low. The low side reaches the threshold at 865 ft. On the high side it’s 940 plus 75, or 1,015 ft."
  },
  "gl13c-07": {
    "Pitch, bank angle and magnetic heading": "Pitch, bank and heading come from the attitude and heading system. Trace the blocked line to the air data computer. Static pressure helps determine airspeed, altitude and vertical speed.",
    "Fuel quantity, flow and oil temperature": "The engine and fuel indications have their own sensors. Look for the readings that share outside pressure. Altitude depends on it, climb rate tracks its change and airspeed uses it for comparison."
  },
  "gl13c-09": {
    "3.5 inHg": "At 3.5 inHg you’re a full inch below the green arc. A low-vacuum light can still be off. Check the gauge itself for 4.5 to 5.5 inHg and resolve low suction before takeoff.",
    "6.0 inHg": "More suction can also signal trouble. The green arc stops at 5.5 inHg, putting 6.0 above the range. A reading of 5.0 sits in the middle.",
    "4.0 inHg": "The handbook mentions 4.0 inHg in a high-altitude example. At run-up use the marked range, 4.5 to 5.5 inHg. This reading is below it and needs investigation before flight."
  },
  "gl13c-10": {
    "The turn is at standard rate": "A gentle turn and a quicker one can both be coordinated. The centered ball tells you that part. Check the miniature airplane against the rate marks to see how fast you’re turning.",
    "The wings are level": "You can bank and keep the ball centered all the way around a coordinated turn. Look at the horizon or attitude indicator to judge whether the wings are level.",
    "The heading is constant": "Picture a coordinated turn through 90°. The heading changes the whole way while the ball stays centered because there’s no sideways pull to roll it out of the middle."
  },
  "gl13c-11": {
    "A slip with the ball inside": "In a left turn, inside is left. The ball has moved right, outside, as excess rudder forces the nose around. That’s a skid. Restore coordination and go around. Forcing the turn risks a spin if the wing stalls.",
    "A coordinated turn at a faster rate": "A coordinated turn keeps the ball centered. This outside ball shows a skid, with the turn too fast for the bank. A stall here can lead to a spin. Restore coordination and go around.",
    "A slip with the ball outside": "The outside ball identifies a skid. A slip puts the ball toward the low wing. Keep control, ease off the excess left rudder to restore coordination and go around. A skidding stall can lead to a spin."
  },
  "gl13c-12": {
    "The gyro follows changes in the magnetic field": "A magnetic reference helps establish heading. For attitude, a spinning gyro holds the horizon bar nearly level in space. As the right wing drops, the bar appears higher on that side.",
    "The case stays level as the gyro banks": "The case is bolted to the panel, so it banks right with you. The gyro resists that motion. The miniature airplane’s right wing ends up below the horizon bar."
  },
  "gl13c-13": {
    "Airspeed and pressure altitude": "Trace those two readings back to the air data computer and its pressure lines. An AHRS flag calls for checking the affected pitch, bank and heading indications against independent references.",
    "Groundspeed, track and position": "The GPS receiver can tell you where you are and how you’re moving over the ground. AHRS supplies the airplane’s orientation. Check pitch, bank and heading against independent sources."
  },
  "gl13c-14": {
    "The heading indicator needs resetting": "Resetting heading changes the direction shown on a separate instrument. The horizon bar itself tipped 12°, over the 5° taxi check limit. Resolve the unreliable attitude indication before flight.",
    "A tilt under 15° is typical during taxi": "On level pavement the horizon should stay nearly level through a gentle turn. The handbook flags more than 5° of tilt. At 12° this stabilized display is unreliable."
  },
  "gl13c-15": {
    "At the lower edge of the rotating dial": "The bottom of the dial is behind the airplane symbol, 180° from the nose. Follow the fuselage forward and read the moving card at the fixed nose.",
    "At the airplane’s right wingtip": "A mark off the right wing sits a quarter turn from the direction you’re pointing. Read straight ahead at the fixed nose as the card turns underneath."
  },
  "gl13c-16": {
    "Variation from the distance to magnetic north": "Variation is the angle between true and magnetic north at your location. You haven’t moved. Current through nearby wiring can change the local field at the compass, causing deviation.",
    "Acceleration error from magnetic dip": "Acceleration error needs a change in speed. The airplane is parked. Switching on the avionics can change the magnetic field around the compass and shift its reading through deviation."
  },
  "gl13c-17": {
    "Changing deviation as radios are switched on": "Radio current can affect deviation even while parked. Here both errors follow motion. A turn or speed change can tilt the compass card, letting the vertical part of Earth’s field influence its reading.",
    "The angle between true and magnetic north": "Variation stays essentially the same through a short turn at one location. The compass can still swing as the card tilts, because Earth’s magnetic field also pulls vertically. That’s magnetic dip.",
    "Precession of a vacuum-driven gyro": "The magnetic compass can show both errors in an airplane without gyros. Turning or changing speed can tilt its magnet assembly, making it sensitive to the vertical component of Earth’s field."
  },
  "gl13c-18": {
    "Right 30° to 030°": "A 30° right turn from north takes you to 030°, marked 3. The 33 appears on the right because you’re viewing the near side of the float card. Reach 330° by turning left 30°.",
    "Right 33° to 033°": "Read the card number in tens of degrees. The 33 stands for 330°. Picture it on a chart, 30° west of north. The shorter turn is left even though the number appears on the right.",
    "Left 33° to 327°": "Left is the short way. To find the angle, restore the omitted zero first. The heading is 330°, which puts it 360° minus 330°, or 30°, from north."
  },
  "gl13c-19": {
    "The rain freezes in the +2°C air": "At +2°C the rain can stay liquid all the way to the wing. Contact with skin still below freezing after the cold flight can turn those drops to ice.",
    "Lower altitude cools the wing skin": "The descent has brought you into warmer air. The wing takes time to warm up, so its surface can still be below freezing when those first drops hit.",
    "The gauge measures wing temperature": "The probe samples outside air. A reading of +2°C tells you little about how fast a cold wing has warmed. Its skin may still be cold enough to freeze rain."
  },
  "gl13c-20": {
    "The ball indication only": "Picture the sideways push you feel turning right on the ground. The ball moves outward to the left. The miniature airplane should follow the nose to the right, so investigate that indication.",
    "Both indications are reversed": "During taxi the two indications should move opposite ways. The leftward ball fits a right turn. Only the miniature airplane is pointing the wrong way. Resolve that discrepancy before flight."
  },
  "gl13c-21": {
    "Both are accurate because one is digital and one is mechanical": "The two instruments process pressure differently. Trace both lines back to the same iced probe and you can see why the speeds might agree. Use familiar pitch and power, cross-check independent cues and follow the aircraft checklist.",
    "The standby is valid because the computer corrects its pressure": "Trace the standby gauge back to the probe. The computer can’t restore the missing pressure at that inlet. Treat both readings as suspect, maintain control with reliable cues and use the airplane’s checklist.",
    "The primary is valid because its GPS can reconstruct airspeed": "Even a good GPS gives speed over the ground. A headwind can make that much lower than true airspeed. Both indicated speeds depend on the iced probe. Use reliable pitch and power cues and the aircraft checklist."
  },
  "gl13c-22": {
    "Variation for the route": "Variation gets you from true to magnetic heading. You’re already at magnetic. Use the airplane’s correction card for deviation, since even a vertical card turns with a magnet.",
    "Drift from the forecast wind": "Wind correction helps choose where to point the nose to hold a track. Once you know the magnetic heading, check the airplane’s correction card for the deviation on that heading."
  },
  "gl13c-23": {
    "Reset the gyro to the compass during acceleration": "The vertical card reduces swinging, but acceleration can still disturb the magnet. Resetting now could leave a lasting gyro error. Compare again in straight, level flight at steady speed.",
    "Start a turn to eliminate the acceleration effect": "A turn can introduce a second compass error as the magnet tilts. Let the speed stabilize with wings level and heading steady, then compare the compass and gyro."
  },
  "gl13c-24": {
    "At the magnetic equator": "Picture a freely suspended magnet at the magnetic equator. It points nearly horizontally, giving almost zero dip. Near either magnetic pole it would point nearly straight up or down.",
    "Only near the geographic equator": "Geographic latitude uses Earth’s rotation axis. Dip measures how steeply the magnetic field meets the surface. That field is closest to vertical at the magnetic poles.",
    "Along the zero variation line": "Zero variation means true and magnetic north line up on the chart. Dip measures a different angle, the tilt from horizontal. It’s greatest where the field turns vertical near either magnetic pole."
  },
  "gl13m-01": {
    "The second display switched to its backup layout": "A backup layout can help if a screen fails. Here both screens still use one attitude sensor system. A standby indicator with its own sensors lets you check the bank itself.",
    "The flight director commands from that system": "Flight director bars show a command calculated using the same attitude information you’re checking. Compare the displayed bank with an independent standby attitude indicator to get a second measurement."
  },
  "gl13-41": {
    "25 ft high or low": "A 25 ft difference is one third of the AIM threshold. Confirm the elevation of your spot on the airport. With the setting verified, a discrepancy of 75 ft either way warrants evaluation.",
    "150 ft high or low": "Waiting for 150 ft would double the AIM threshold. A reading just 75 ft above or below the known elevation already calls for checking the instrument’s accuracy.",
    "250 ft high or low": "A quarter-inch setting error can account for about 250 ft. Here the setting is correct. The AIM calls for evaluation much sooner, at a difference of 75 ft high or low."
  },
  "gl13t-01": {
    "Lower than the correct indication": "Think of the pressures on opposite sides of the airspeed capsule. Less static pressure outside lets the same pitot pressure expand it farther. The needle moves toward a higher speed.",
    "The correct indication because pitot pressure is unchanged": "The pitot reading supplies only half the comparison. Subtract too little static pressure from that unchanged total and the difference grows. Both airspeed and altitude read high."
  },
  "gl13t-02": {
    "Airspeed alone until the VSI reaches the planned rate": "You can hold the same airspeed in level flight or a climb. Check the climb attitude and a rising altimeter alongside airspeed while the VSI catches up.",
    "The current VSI reading as the final rate of climb": "At two seconds the upward movement tells you the trend. A conventional VSI can take 6 to 9 seconds to show a steady rate. Cross-check pitch, airspeed and altitude before adjusting."
  },
  "gl13t-03": {
    "The bank angles match, but each turn rate is unknown": "The mark gives you the rate directly. Both headings change 3° each second. The faster trainer generally needs more bank to turn that quickly.",
    "The pitch and bank attitudes match at the two marks": "The miniature wings can look identical with different pitch and bank angles. At this mark both trainers turn 90° in 30 seconds. Check the attitude indicators to compare actual attitudes."
  },
  "gl13t-04": {
    "Compare GPS ground track directly with heading in a crosswind": "A pilot crabbing into a crosswind points the nose away from the ground track. To check nose direction independently, compare the magnetic compass in straight, level flight at steady speed, allowing for deviation.",
    "Compare the two displays after selecting a different page on one of them": "A new page can still display the same faulty magnetic input. Let the separate magnetic compass settle during straight, level, unaccelerated flight and use its correction card for the comparison."
  },
  "gl13t-05": {
    "No swing at a constant heading": "A steady nose doesn’t guarantee a steady compass. Slowing on a west heading can tilt the compass float. In the Northern Hemisphere that can look like a brief turn toward south.",
    "Toward north": "North fits speeding up on this heading. Think “accelerate north, decelerate south.” As you slow down, expect a brief swing south. Let it settle before making any heading correction."
  },
  "gl13t-06": {
    "The VSI tests pitot pressure only when the engine is at idle": "The VSI senses changing static pressure at any engine speed. A covered pitot can leave both the VSI and airspeed at zero while parked. Stop and have the cover removed safely before flight.",
    "Correct field elevation proves both pitot and static paths work": "The altimeter uses static pressure alone. A clear pitot and a covered one can both give zero airspeed while parked in still air. Stop, have the cover removed safely and check the openings before flight."
  }
};

export default applyFeedback(notes, rev);
