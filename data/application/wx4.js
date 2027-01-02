import rev from "../lessons/rev/wx4.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "wx4-04": ["The altimeter setting is 29.62 inHg at a field 2,000 ft MSL. Using about 1,000 ft per inch of pressure, what pressure altitude should you expect?","2,300 ft",null,"The lower pressure matches a higher standard altitude. Add roughly 300 ft for the 0.30 inch difference. Reset and verify the correct local setting after any ground check.","PHAK 4, 8"],
  "wx4-06": ["A normally aspirated trainer climbs at 400 ft per minute in the hot, thin air. A steady headwind reduces groundspeed from 80 kt to 60 kt at the same climb rate. How much height will you gain per nautical mile now?","400 ft per NM",null,"At 60 kt you travel 1 NM each minute and gain 400 ft. At 80 kt the same gain takes you 1⅓ NM. The headwind improves climb over the ground, but the engine still has to work in thin air.","PHAK 11, 16"],
  "wx4-17": ["At a hot, high airport the runway seems to slip by faster than at sea level. On both approaches the air is calm and indicated airspeed is the same. What change would explain the view?","Higher true airspeed and higher groundspeed","Lower true airspeed and higher groundspeed","At a given indicated speed, true airspeed rises as density falls. In calm air that also raises groundspeed. Use the published indicated speed and check landing distance. Go around if the approach is unstable.","PHAK 11 · AFH 9"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "wx4-04": [{"label":"Pressure altitude (ft)","value":2300}],
  "wx4-06": [{"label":"Climb (ft/NM)","value":400}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "wx4-03": ["The thermometer reads 9 °C at a pressure altitude of 7,000 ft. Roughly how far above or below standard is that?","About 8 °C above standard. Start at 15 °C at sea level and subtract about 2 °C per thousand feet. That puts standard temperature near 1 °C."],
  "wx4-04": ["On the ramp the altimeter reads 3,000 ft at 29.92 inHg and 3,200 ft at the local setting. Which reading goes in the pressure altitude box?","Use 3,000 ft. The 29.92 inHg setting references the standard pressure surface. After a ground check, restore and verify the correct local setting."],
  "wx4-05": ["Two equal volumes of air, one dry and one humid, have the same pressure and temperature. Which weighs more?","The dry sample weighs more. In the humid sample, lighter water molecules take the place of some heavier air molecules, reducing the total mass in the same space."],
  "wx4-06": ["A normally aspirated trainer returns to the same strip after a cold front lowers density altitude. With weight, configuration and wind unchanged, how should takeoff and climb compare?","Expect a shorter roll and stronger climb. Denser air lets the engine take in more oxygen and the propeller move more air mass. Recheck both performance charts for the new conditions."],
  "wx4-07": ["Two identical trainers fly equal distances on final at 65 KIAS in calm air. Which arrival takes less time if one field has much higher density altitude?","The one at higher density altitude. In thinner air the same indication requires greater true airspeed. With no wind, that also means more ground covered per second."],
  "wx4-08": ["At 4,000 ft pressure altitude and 30 °C, a pilot enters the higher density altitude in a 172S takeoff table. How would you fix the lookup?","Use the 4,000 ft pressure altitude row and the 30 °C column. The table already accounts for temperature, so entering density altitude would include the heat twice."],
  "wx4-09": ["The takeoff chart gives 1,660 ft ground roll and 2,880 ft to clear 50 ft. What margin remains with a 50 ft tree 2,900 ft from the start?","Only 20 ft of horizontal margin. The airplane still needs 1,220 ft after liftoff to reach tree height on paper. Choose a longer runway or cooler conditions and recalculate.","C172S POH 5 · PHAK 11 · ACS PA.I.F.R3"],
  "wx4-10": ["A pilot says full rich always gives the most takeoff power. Why might that fail at a mountain strip in a normally aspirated trainer?","Each intake stroke brings in less oxygen at altitude. Excess fuel for that air can reduce power. Check the handbook’s takeoff mixture procedure for the airplane and conditions."],
  "wx4-14": ["A cold, dry coastal strip and a warm, humid mountain airport report the same altimeter setting. Which has lower density altitude, and why?","The coastal strip. Lower elevation gives it higher local air pressure. Cold air packs more mass into each cubic foot, and dry air adds a little more density."],
  "wx4-15": ["An airport’s altimeter setting climbs from 29.62 to 30.02 inHg while temperature and humidity hold steady. Which way does density altitude move?","It falls. Higher pressure packs more air mass into the same volume. To find air that dense in the standard atmosphere, you’d have to go lower."],
  "wx4-16": ["A propeller moves the same number of cubic feet per second in air 10% less dense. If it gives the air the same speed increase, how does thrust change?","Expect about 10% less thrust in the thinner air. The same volume has 10% less mass, so the same change in speed gives the air less momentum each second."],
  "wx4-17": ["A normally aspirated trainer’s indicated liftoff speed stays the same through a heat wave. In calm air, why can the roll lengthen even with correct leaning?","Leaning can’t replace the missing oxygen. The engine still makes less power in thinner air, and the airplane must reach a higher groundspeed to get the same indicated airspeed."],
  "wx4-18": ["A 172S takeoff chart gives 1,440 ft ground roll and 2,480 ft over 50 ft in calm wind. What total includes the dry-grass correction of 15% of ground roll?","Add 216 ft to 2,480 for 2,696 ft. The note uses the ground roll because grass resists the wheels while they’re on the surface. Check wind corrections separately."],
  "wx4-20": ["On a hot, calm day, touchdown groundspeed rises 5% at the same weight. How much more energy must the airplane shed, and what does that mean for rollout?","About 10% more energy. Kinetic energy varies with speed squared, so multiply 1.05 by itself to get 1.1025. Expect a longer roll and check the landing chart for distance."],
  "wx4t-01": ["A steady climb gains 450 ft/min at 90 kt groundspeed. How much height will you gain per nautical mile, and what does that mean for rising terrain?","At 90 kt you cover 1.5 NM each minute. Divide 450 by 1.5 for 300 ft per NM. Terrain rising that fast leaves no gain in clearance."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["wx4/da","densalt","Standard temperature at 7,000 ft",["wx4-03"],{"draft":{"state":{"elev":7000,"alt":29.92,"t":9}}}],
  ["wx4/da","densalt","Field elevation and pressure altitude",["wx4-04"],{"draft":{"state":{"elev":3200,"alt":30.12,"t":9}}}],
  ["wx4/da","air-mile","Humidity at sea level",["wx4-05"],{"draft":{"distance":{"pa":0,"t":15,"rh":95,"sec":10}}}],
  ["wx4/eff","perf","Cooler air on the same runway",["wx4-06"],{"initial":{"mode":"to","pa":4000,"t":10,"rwy":3500}}],
  ["wx4/da","air-mile","Both trainers at 65 KIAS",["wx4-07"],{"draft":{"distance":{"pa":6000,"t":30,"rh":0,"sec":10}}}],
  ["wx4/eff","perf","Which row and column?",["wx4-08"],{"initial":{"mode":"to","pa":4000,"t":30,"open":true}}],
  ["wx4/eff","perf","A 50 ft tree at 2,900 ft",["wx4-09"],{"initial":{"mode":"to","pa":4000,"t":40,"rwy":2900}}],
  ["wx4/eff","experiment","Feet gained per nautical mile",["wx4m-01"],{"initial":{"rate":600}}],
  ["gl3/atmo","lapse","Standard temperature at 6,000 ft",["wx4-11"],{"draft":{"state":{"alt":6000}}}],
  ["wx4/da","densalt","Pressure altitude at a 5,000 ft field",["wx4-12"],{"chart":true,"draft":{"state":{"view":"bars"}}}],
  ["wx4/da","densalt","Density altitude and the 120 ft shortcut",["wx4-13"],{"shortcut":true,"draft":{"state":{"alt":29.92,"t":25}}}],
  ["wx4/da","densalt","Cold air at sea level",["wx4-14"],{"draft":{"state":{"elev":0,"alt":29.92,"t":5}}}],
  ["wx4/da","densalt","Pressure rises at the same field",["wx4-15"],{"draft":{"state":{"elev":3000,"alt":29.62,"t":20}}}],
  ["wx4/eff","perf","Takeoff on a hot afternoon",["wx4-17"],{"initial":{"mode":"to","pa":3000,"t":40,"rwy":3500}}],
  ["wx4/eff","perf","The dry grass adjustment",["wx4-18"],{"initial":{"mode":"to","pa":4000,"t":20,"grass":true,"open":true}}],
  ["wx4/eff","experiment","A ridge 800 feet higher",["wx4-19"]],
  ["wx4/eff","perf","Landing roll in thin air",["wx4-20"],{"initial":{"mode":"ld","pa":6000,"t":30,"rwy":2500}}],
  ["wx4/eff","experiment","Climbing at 90 kt over the ground",["wx4t-01"],{"initial":{"rate":450,"gs":90}}],
];

applyPractice({ comparisons, entries, situations }, rev);
