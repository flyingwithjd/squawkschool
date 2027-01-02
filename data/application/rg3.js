import rev from "../lessons/rev/rg3.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "rg3-06": ["Yesterday you practiced alone. Today the instructor joins you and the temperature is higher. The runway and wind are the same. What should you expect from a fresh performance check?","A longer takeoff distance","A shorter takeoff distance","More weight takes more acceleration distance. Warmer air at the same pressure reduces density and can also cut performance. Check today’s takeoff and landing distances against the runway available.","14 CFR 91.103 · PHAK 11"],
  "rg3-20": ["A trainer has no approved MEL. A failed item is absent from §91.205’s day list but marked required for day VFR in the airplane’s kinds of operations equipment list. Can §91.213(d) cover this flight?","No, the airplane’s requirement prevents deferral","Yes, if a mechanic deactivates and placards it","The airplane’s list is a separate check under §91.213(d)(2). Deactivation and placarding can’t make a required item optional.","14 CFR 91.213(d)"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "rg3-01": ["The magnetic compass fails in a trainer with a standard airworthiness certificate. Can a free heading gyro alone satisfy the day VFR direction requirement?","A free gyro has no magnetic input. Day VFR requires a magnetic direction indicator or an FAA-approved equivalent. Resolve the discrepancy before departure.","14 CFR 91.205"],
  "rg3-02": ["In Oregon a delay pushes the planned landing to ten minutes after sunset, still in civil twilight. How does a failed tail position light affect departure?","Hold the flight until the light is working. Position lights must be on from sunset to sunrise there, even during the twilight before night begins."],
  "rg3-03": ["A trainer’s only landing light fails. How does changing a personal night VFR trip to a flight for hire affect the landing light requirement?","The for-hire flight requires one working electric landing light. For a personal flight, check the airplane’s equipment requirements, directives and deferral rules before deciding whether it can fly."],
  "rg3-04": ["In day cruise a required anticollision strobe fails. Does the continuation provision cover flying on to a planned fuel stop with no repair or replacement available?","That stop doesn’t qualify. If safe, the provision allows continuation to a location where the strobe can be repaired or replaced. Reassess the route and available services."],
  "rg3-05": ["Your airplane requires 5-, 10- and 15-amp fuses. The only spares aboard are three each of 5 and 10 amps. Does that cover night VFR?","The 15-amp spares are missing. Keep either a complete spare set or three of each required kind where the pilot can reach them in flight."],
  "rg3-06": ["The runway is unchanged, but today’s forecast shows a 4 kt tailwind where you had calm air yesterday. What should you recalculate before local practice?","Recheck takeoff and landing distances against usable runway length. A tailwind increases groundspeed at the same airspeed, which can use more runway for both acceleration and braking.","14 CFR 91.103(b) · PHAK 11"],
  "rg3-07": ["Fog could reach your VFR cross-country destination early. You’ve circled another airport nearby. How would you check whether it’s a usable backup?","Check its forecast, runway availability and landing distance, then confirm you can reach it with fuel to spare. Pick a diversion point while you still have options."],
  "rg3-08": ["A day VFR airplane trip needs 14 gallons to the first landing, including wind and weather. If normal cruise burns 10 gallons per hour, are 18 usable gallons enough?","You’re a gallon short. The 30-minute reserve takes half the hourly cruise burn, or 5 gallons. That brings the minimum to 19 usable gallons before adding a safety margin."],
  "rg3-10": ["A pilot finishes a beer at 10:40 p.m. and is scheduled for crew duties at 6:15 a.m. When does the required wait end?","At 6:40 a.m., eight hours after the last sip. The planned start is 25 minutes too early. Even after the wait, alcohol concentration, impairment and fitness still matter."],
  "rg3-11": ["Eleven hours after drinking, a pilot feels fine but has a measured breath alcohol concentration of 0.04. Can the pilot serve as a crewmember?","The pilot must sit out the flight. The prohibition includes exactly 0.04 on a blood or breath test, even when the eight-hour wait has passed."],
  "rg3-12": ["A passenger on a routine family trip appears intoxicated but says the last drink was nine hours ago. How should the pilot decide?","Decline to carry the passenger. The eight-hour wait applies to crewmembers. On a routine flight, apparent intoxication alone rules out carrying a passenger."],
  "rg3-13": ["Over an outdoor concert crowd, the highest obstacle within 2,000 ft horizontally reaches 1,750 ft MSL. How does cruising at 2,500 ft MSL compare with the minimum?","It’s 250 ft too low. An open-air assembly gets the same protection as a congested area. Add 1,000 ft to the obstacle top for a minimum of 2,750 ft MSL."],
  "rg3-14": ["Over open water in cruise, the nearest point on a ferry is 400 ft to one side and 200 ft below. Is there enough separation?","The straight-line distance is about 447 ft, short of the required 500 ft. The two distances form the legs of a right triangle. Leave extra room around the vessel."],
  "rg3-15": ["A cruise route meets the numerical altitude minimums. After an engine failure the only reachable landing path would endanger a schoolyard. What needs to change?","Plan a higher altitude or a different route that puts a safer landing site within reach. Everywhere along the route, an emergency landing must be possible without undue hazard to people or property below."],
  "rg3-16": ["For a ten-minute local flight, the pilot reviews the current weather and runway data. What determines whether that’s a complete briefing?","The pilot must review all available information concerning that flight. Even a short route can be affected by a new flight restriction, a crane near the pattern or a fuel shortage."],
  "rg3-18": ["A student tests at zero the morning after drinking but still feels queasy and reacts slowly. What should happen to today’s solo?","Postpone it. A hangover can impair judgment and coordination after the alcohol has cleared. Slow reactions could cost precious time spotting traffic or correcting a poor approach."],
  "rg3-21": ["A local VFR lesson includes a full stop and another takeoff at a nearby airport. You know both airports’ runway lengths. Which distance checks remain?","Compare takeoff and landing distances with the usable runways at both airports. Use performance data for the airplane and expected conditions, including the approved flight manual data when required."],
  "rg3-22": ["Before a cross-country, ATC reports a 25-minute arrival delay at the destination. Which NWKRAFT letter covers that news, and what might change?","K covers known traffic delays reported by ATC. Recheck how much fuel the wait could use and whether the later arrival still fits the weather and daylight."],
  "rg3-19": ["An airplane cruises at 2,600 ft MSL over land that’s neither congested nor sparsely populated. As terrain rises to 2,200 ft MSL, how much clearance is missing?","You’re 100 ft short. Subtract terrain elevation from altitude to get 400 ft above the surface. This area requires at least 500 ft, so the floor rises with the ground."],
  "rg3-20": ["A small piston trainer has no approved MEL. An optional radio is placarded inoperative but still powered. What’s missing before the repair can be deferred?","Confirm eligibility under certification requirements, equipment lists, operating rules and directives. Arrange proper deactivation or removal, placarding and required records. An appropriately certificated and rated pilot or maintenance person must find no hazard."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["rg3/eq","mnemo","Day VFR heading reference",["rg3-01"],{"sets":["atomato"],"draft":{"bySet":{"atomato":{"open":[false,false,false,false,false,false,false,false,false,false,true]}}}}],
  ["gl11/inop","sunset-light","Position lights at sunset",["rg3-02"],{"draft":{"end":1185}}],
  ["gl2/koel","koel","Compare personal and for-hire flights",["rg3-03"],{"resume":{"item":"land","flight":"night","hire":true}}],
  ["rg3/eq","mnemo","Anticollision light failure",["rg3-04"],{"sets":["atomato"],"draft":{"bySet":{"atomato":{"open":[false,false,false,false,false,false,false,false,false,true]}}}}],
  ["rg3/eq","mnemo","Spare fuses for night VFR",["rg3-05"],{"sets":["flaps"],"draft":{"bySet":{"flaps":{"open":[true]}}}}],
  ["gl5/perf","perf","Compare calm air with a tailwind",["rg3-06"],{"initial":{"mode":"to","rwy":2500,"wind":-4}}],
  ["rg3/pre","mnemo","Check the backup plan",["rg3-07"],{"draft":{"bySet":{"nwkraft":{"open":[false,false,false,false,true]}}}}],
  ["rg3/fuel","worked","A shortfall in the day reserve",["rg3-08"],{"initial":1}],
  ["rg3/fuel","worked","Fuel reserves at night",["rg3-09","rg3-17"],{"initial":2}],
  ["rg3/alc","worked","Crew duties after drinking",["rg3-10"],{"initial":0}],
  ["gl17/alc","alcohol","Check elapsed time and concentration",["rg3-11"],{"initial":{"state":"limit","hours":11}}],
  ["rg3/alt","safe-altitude","Clearance above the highest obstacle",["rg3-13"],{"draft":{"area":"town","height":3400}}],
  ["rg3/alt","safe-altitude","Measure the distance to a boat",["rg3-14"],{"draft":{"area":"boat","height":200,"across":400}}],
  ["gl9/terrain","experiment","Height and emergency landing options",["rg3-15"],{"initial":{"alt":2100,"wind":-10}}],
  ["rg3/pre","mnemo","Temporary changes and local flights",["rg3-16"],{"draft":{"bySet":{"nwkraft":{"open":[true]}}}}],
  ["gl17/alc","alcohol","Slow reactions the next morning",["rg3-18"],{"initial":{"state":"ill","hours":13}}],
  ["rg3/pre","mnemo","Runway length and distance needed",["rg3-21"],{"draft":{"bySet":{"nwkraft":{"open":[false,false,false,true,false,false,true]}}}}],
  ["rg3/pre","mnemo","Delays reported by ATC",["rg3-22"],{"draft":{"bySet":{"nwkraft":{"open":[false,false,true]}}}}],
  ["rg3/alt","safe-altitude","Measure height above the surface",["rg3-19"],{"draft":{"area":"land","height":2250}}],
  ["gl2/koel","inopflow","Deferring a failed instrument",["rg3-20"]],
];

applyPractice({ comparisons, entries, situations }, rev);
