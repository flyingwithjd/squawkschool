import rev from "../lessons/rev/wx4.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "wx4-03": {
    "15 °C, falling 3 °C per 1,000 ft": "A rising parcel of unsaturated air cools about 3 °C per 1,000 ft. For the standard atmosphere around it, start at 15 °C and subtract about 2 °C per 1,000 ft.",
    "0 °C, falling 3 °C per 1,000 ft": "Check the first thousand feet. Standard air goes from 15 °C at sea level to about 13 °C there. That’s a drop of about 2 °C per 1,000 ft.",
    "0 °C, falling 2 °C per 1,000 ft": "Zero Celsius is the freezing point. The standard sea-level temperature is 15 °C. At about 2 °C less per thousand feet, standard air reaches freezing near 7,500 ft."
  },
  "wx4-04": {
    "Local altimeter setting": "The local setting should put the indication near field elevation on the ramp. For pressure altitude, use the standard reference of 29.92 inHg. Read the altitude, then restore and verify the local setting.",
    "Current station pressure": "Station pressure is the pressure measured at the field. The altimeter already senses that air pressure. Set the reference to 29.92 inHg to read pressure altitude, then restore and check the correct local setting."
  },
  "wx4-05": {
    "Water vapor raises the oxygen fraction": "Water vapor displaces some of the oxygen and nitrogen in a liter of air. A water molecule weighs less than a molecule of either gas, so the humid liter weighs less.",
    "Moist air contains fewer molecules per liter": "Compare two liters at the same pressure and temperature, one humid and one dry. Each holds about the same number of molecules. The humid liter weighs less because water molecules are lighter."
  },
  "wx4-06": {
    "Shorter roll, stronger climb": "At high density altitude the engine takes in less oxygen per stroke and the propeller moves less mass of air. With less thrust you accelerate more slowly and have less power left for climbing. Expect a longer roll and weaker climb.",
    "Shorter roll, weaker climb": "The climb suffers, and so does acceleration. In calm air, reaching the usual indicated speed takes more groundspeed in thin air. You need more runway to build that speed with less thrust."
  },
  "wx4-07": {
    "Groundspeed falls as the air gets thinner": "At the old true airspeed, the indicator would read low in thinner air. Holding the target takes more true airspeed. With no wind, that carries you faster over the ground.",
    "Groundspeed stays fixed at the same IAS": "A steady needle tells you the pitot and static pressures differ by the same amount. In thinner air that takes more true airspeed, so the runway comes toward you faster in calm wind."
  },
  "wx4-08": {
    "Density altitude and outside air temperature": "Density altitude already includes the effect of temperature. Using it alongside actual temperature would count the heat twice. Follow the chart headings and pair pressure altitude with outside air temperature.",
    "Field elevation and dew point": "Field elevation stays fixed as pressure changes. Use pressure altitude for the row. For the column, take the actual air temperature in °C. The dew point tells you about moisture.",
    "Density altitude and dew point": "Density altitude already includes temperature, and dew point describes moisture. Follow the pressure altitude row, say 3,000 ft, across to the outside air temperature column. On a 20 °C day that’s the column marked 20 °C."
  },
  "wx4-09": {
    "Count only the ground roll and ignore the obstacle": "Ground roll ends at liftoff. You still need room to climb to 50 ft. The 2,975 ft total leaves only 25 ft of horizontal margin. Recalculate for cooler conditions before committing.",
    "Use a tailwind for more groundspeed": "More groundspeed means less time to climb before you reach the obstacle. A tailwind also lengthens the roll. With just 25 ft to spare on paper, wait for cooler air and recalculate.",
    "Pitch above the recommended attitude right after liftoff": "Pulling up can bleed away the airspeed you need to climb. With just 25 ft of horizontal margin, keep the published technique and look for better performance in cooler air. Run the numbers again."
  },
  "wx4-10": {
    "The fuel needs more air cooling when air density falls": "Leaning changes how much fuel mixes with the air entering each cylinder. At a high field each intake stroke draws in less oxygen, so too much fuel can cost takeoff power.",
    "The engine needs a lean cruise setting at full power": "A setting chosen for cruise economy may leave you short of takeoff power. Thin air can make the mixture too rich. Follow the handbook’s specific high-altitude takeoff procedure.",
    "Leaning compensates for the higher indicated rotation speed": "Thin air raises the true airspeed needed for a given indicated speed. Leaning as the handbook directs helps the engine make takeoff power with less oxygen in each intake stroke."
  },
  "wx4m-01": {
    "600 ft": "You gain 600 ft in a minute, but at 90 kt a nautical mile takes only 40 seconds. That’s two thirds of a minute, enough to gain 400 ft.",
    "900 ft": "At 90 kt you travel 1.5 NM in one minute. One mile takes less than a minute, so you’ll gain less than 600 ft. Divide 600 by 1.5 for 400 ft per NM."
  },
  "wx4-11": {
    "3 °C": "Three degrees is the standard temperature at 6,000 ft. Now compare the thermometer with that reference. At 16 °C, you’re 13 °C above standard.",
    "1 °C": "Sixteen degrees is only 1 °C above standard at sea level. At 6,000 ft standard has fallen another 12 °C. That puts you 13 °C above the local standard.",
    "12 °C": "The 12 °C drop gets you from 15 °C at sea level to 3 °C at 6,000 ft. Measure from that 3 °C up to the actual 16 °C for a 13 °C difference."
  },
  "wx4-12": {
    "5,180 ft": "The 180 ft is the right size. Check the sign by thinking of the altimeter. Reducing the setting from 30.10 to 29.92 lowers the reading to about 4,820 ft.",
    "5,000 ft": "Field elevation stays at 5,000 ft. Pressure altitude would match it at a setting of 29.92. Today’s 30.10 is 0.18 higher, so subtract roughly 180 ft for 4,820 ft.",
    "4,700 ft": "A 300 ft correction would need a 0.30 inHg difference. Compare 30.10 with 29.92 to get 0.18. This shortcut puts pressure altitude 180 ft below the field, near 4,820 ft."
  },
  "wx4-13": {
    "Lower than the pressure altitude": "Colder air would be denser and bring density altitude down. Here standard is about 5 °C, so 25 °C puts you 20 °C above standard. The thinner air raises density altitude.",
    "The same as the pressure altitude": "In dry air those altitudes match near 5 °C here. At 25 °C the difference is about 20 °C. A quick estimate adds 20 × 120 ft to 5,000, giving roughly 7,400 ft."
  },
  "wx4-14": {
    "High field, low pressure, hot and humid": "All four conditions favor thinner air and a higher density altitude. For the lowest density altitude, picture a cold, dry morning at a low field under high pressure.",
    "Low field, low pressure, hot and dry": "The low field and dry air help, but heat spreads the air molecules apart and low pressure leaves fewer in each cubic foot. Cold air and high pressure favor lower density altitude.",
    "High field, high pressure, cold and humid": "High pressure and cold air both help. A lower field generally starts you in denser air, and replacing light water vapor with dry air lowers density altitude a little more."
  },
  "wx4-15": {
    "It falls": "Air density does fall as the pressure drops. To find air that thin in the standard atmosphere you’d have to climb, so the density altitude goes up.",
    "It stays the same": "Even at the same temperature, a drop in pressure leaves fewer molecules in each cubic foot. The airplane now performs as though it were at a higher altitude."
  },
  "wx4-16": {
    "It increases": "More mass would require enough extra volume to offset the drop in density. At the same RPM, blade angle and true airspeed, a similar volume passes through the propeller carrying less mass.",
    "It stays the same": "Each turn sweeps the same circle, but each cubic foot passing through it weighs less. The propeller accelerates less air mass per second, so thrust can fall even at the same RPM."
  },
  "wx4-17": {
    "Lower true airspeed and less engine power": "Less power is part of it. The indicator senses the difference between pitot and static pressure. In thin air it takes more true airspeed to produce the same difference. With no wind that means more groundspeed too.",
    "Higher true airspeed and more engine power": "The higher true airspeed raises the speed you must reach on the runway. A normally aspirated engine draws in less oxygen with each stroke in thin air, so it delivers less power to get you there.",
    "Lower true airspeed and more engine power": "Think about both ends of the takeoff roll. Thinner air cuts engine power from the start. At liftoff, the usual indicated speed takes more true airspeed, and with no wind that means more groundspeed."
  },
  "wx4-18": {
    "A second correction for density altitude": "Your row and column already account for pressure altitude and temperature. A second adjustment for heat would count it twice. Now check the takeoff notes for the headwind and dry grass.",
    "The landing chart’s dry grass allowance": "The example 172S adds 45% of ground roll for landing on dry grass, but only 15% of ground roll for takeoff. Use the takeoff notes for both grass and headwind."
  },
  "wx4-19": {
    "100 ft above": "At 75 kt the ridge is 1.6 minutes away. Multiply by 500 ft/min to get an 800 ft gain. The ridge rises 900 ft above you, leaving you 100 ft below the crest. Turn away while you have room.",
    "300 ft below": "Convert knots to nautical miles per minute first. Divide 75 by 60 to get 1.25 NM per minute. Two miles take 1.6 minutes, so you gain 800 ft. That’s 100 ft short of the crest. Turn away early.",
    "300 ft above": "To clear the ridge by 300 ft you’d need to climb 1,200 ft. At 75 kt, 500 ft/min gives just 400 ft per NM. You’ll gain 800 ft in 2 NM, still 100 ft low. Turn away early."
  },
  "wx4-20": {
    "Lower groundspeed and a shorter landing roll": "A hot, high runway goes by faster at the usual indicated speed. In calm wind the higher true airspeed means more groundspeed, so allow more pavement to slow down.",
    "Higher groundspeed and a shorter landing roll": "The higher groundspeed gives the brakes more work. At the same weight, even 10% more touchdown speed over the ground means about 21% more energy to shed. Plan for a longer roll.",
    "Lower groundspeed and a longer landing roll": "The extra landing roll comes from arriving faster over the pavement. In thin air the same indicated speed takes more true airspeed, and there’s no headwind here to offset it."
  },
  "wx4t-01": {
    "The obstacle now requires less horizontal distance": "Each 100 ft of height now takes more distance. At the same obstacle you’ll be lower. That’s a shallower climb gradient, so check clearance before committing to the departure.",
    "The indicated climb speed has increased": "The indicated speed can stay on target while true airspeed increases and the climb rate falls. The clue is how little height you gain per mile. That’s a decrease in climb gradient."
  }
};

export default applyFeedback(notes, rev);
