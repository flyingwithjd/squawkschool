import rev from "../lessons/rev/rg3.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "rg3-01": {
    "Gyroscopic heading indicator": "A conventional heading gyro can drift. Think of the compass you use to reset it. That compass is a magnetic direction indicator, the instrument named in the day VFR list.",
    "Gyroscopic rate-of-turn indicator": "Fly straight east or straight west and you’ll see zero turn rate either way. The day VFR list calls for a magnetic direction indicator so you can tell which way you’re pointing."
  },
  "rg3-02": {
    "Fly at night because another exterior light still works": "The landing light helps you see the runway. The red left position light helps other pilots tell which way you’re headed. Get the required position lights working before the night flight.",
    "Fly the night leg only if no passengers are carried": "Even on a solo flight, other pilots need to see your position lights. Night VFR requires them regardless of who’s aboard. Delay until the left light works again."
  },
  "rg3-03": {
    "Carrying a nonpaying passenger": "Taking a friend along for free on a personal trip doesn’t by itself trigger the landing light rule. Night VFR for hire requires one electric landing light. Check the airplane’s requirements too.",
    "Landing at a nontowered field": "Tower service doesn’t enter this rule. For a night VFR flight operated for hire, you need one electric landing light even if the destination has a tower."
  },
  "rg3-04": {
    "To home base even if no repair is available": "Home base works only if you can get the light repaired or replaced there and the flight can continue safely. Look for a suitable stop with the service you need.",
    "To the nearest runway regardless of services": "The nearest runway may have no repair facilities. If continued flight is safe, this provision allows you to reach a place where someone can repair or replace the failed light."
  },
  "rg3-05": {
    "3 fuses": "Three spares would cover just one kind under this option. Count three for each of the five kinds. All 15 need to be within the pilot’s reach in flight.",
    "5 fuses": "Five gives you one of each kind. This question uses the other option, three of each required kind. Count five groups of three."
  },
  "rg3-06": {
    "Use the takeoff distance from your last flight there": "A different runway can change the headwind or slope, and the airplane may weigh more today. Check current takeoff and landing distances against the usable length of the shorter runway, even for pattern work.",
    "Check only the pattern direction for the new runway": "Pattern direction tells you which way to turn. Before that first takeoff, check whether you can both depart and land with room to spare. The runway and performance checks apply to every flight."
  },
  "rg3-07": {
    "An IFR alternate on every VFR flight plan": "You need alternatives for this VFR trip. If weather closes a pass, could you return or land elsewhere? Check fuel and weather for those options. You don’t have to file an IFR alternate.",
    "A guarantee from ATC that the route is open": "ATC can tell you about known traffic delays. You still need a plan for changes such as a destination runway closure. One option is another airport you can reach with suitable weather and fuel."
  },
  "rg3-08": {
    "45 minutes": "Forty-five minutes is the night airplane minimum. By day, add at least 30 minutes at normal cruise beyond your first intended landing. Keeping the extra 15 minutes gives you more margin.",
    "20 minutes": "Twenty minutes is the rotorcraft figure. For a day VFR airplane trip, budget at least another half hour at normal cruise beyond the fuel needed to reach your first landing point.",
    "60 minutes": "An hour gives you twice the required daytime reserve. For an airplane, add at least 30 minutes at normal cruise to the trip fuel. Choose a larger margin for delays or a diversion."
  },
  "rg3-09": {
    "30 minutes": "Thirty minutes covers the daytime airplane minimum. Add another quarter hour at night. At 8 gallons per hour that’s 2 extra gallons, bringing the minimum reserve to 6 gallons.",
    "60 minutes": "An hour at 8 gallons per hour gives you 8 gallons in reserve. The night minimum is three quarters of an hour at normal cruise, or 6 gallons at that rate.",
    "20 minutes": "The 20-minute reserve belongs to rotorcraft. At night in an airplane, plan enough to reach the first intended landing with wind and forecast weather considered, plus at least 45 minutes at normal cruise."
  },
  "rg3-10": {
    "0 minutes": "Two hours pass before midnight and another five and a half by 0530Z. That leaves 30 minutes of the required eight hours. Reassess fitness for duty after the wait.",
    "450 minutes": "You counted the 450 minutes that have passed. Eight hours is 480 minutes, so subtract 450 from 480 to find the 30 minutes still left at 0530Z.",
    "270 minutes": "A 12-hour wait would end at 1000Z, 270 minutes after the planned start. The eight-hour legal interval ends at 0600Z. A pilot may need longer to be fit for duty."
  },
  "rg3-11": {
    "Above 0.04 only": "Try the exact boundary. A reading of 0.04 already rules out crew duties. Even a lower reading leaves the 8-hour wait and the separate restriction on being under the influence.",
    "0.08 or greater": "At 0.06 you’d be below 0.08 and already over the aviation limit. A blood or breath alcohol concentration of 0.04 or greater rules out acting as a crewmember.",
    "Above 0.08 only": "Both the number and the boundary matter. The prohibition starts at 0.04 itself, half of 0.08. It applies even if 8 hours have passed since the last drink."
  },
  "rg3-12": {
    "Seat the passenger in the back beside the friend": "A friend in the back seat might help keep the passenger calm. The rule turns on apparent intoxication. This is a routine flight, so you must decline to carry that passenger.",
    "Wait until the passenger promises to stay seated": "A promise to stay seated leaves the signs of intoxication unchanged. You can make this decision without a test result. Unless there’s an emergency, decline to carry someone who appears intoxicated."
  },
  "rg3-13": {
    "3,150 ft MSL": "Adding 500 feet gives 3,150. Over a congested area you need 1,000 feet above that obstacle, giving 3,650 ft MSL. Plan extra height as needed for a safe emergency landing.",
    "4,650 ft MSL": "The 2,000 feet is a horizontal search radius. Add 1,000 feet vertically to the highest obstacle in that circle. Here 2,650 + 1,000 gives 3,650 ft MSL. Also allow room for an emergency landing without undue hazard below."
  },
  "rg3-14": {
    "1,000 ft": "Over a congested area, 1,000 ft is the vertical clearance above the highest obstacle within 2,000 ft horizontally. Here you need 500 ft of straight-line separation, even from a vehicle off to one side.",
    "200 ft": "Even 300 ft above and 300 ft beside a boat gives only about 424 ft in a straight line. You need at least 500 ft from the boat. Plan extra room.",
    "2,000 ft": "Over a congested area, you check for obstacles within a 2,000 ft radius. Here, picture 500 ft in every direction around each person, vessel, vehicle or structure. Plan well clear of that distance."
  },
  "rg3-15": {
    "At least 3,000 ft AGL for a restart attempt": "More altitude can buy time to troubleshoot, but a restart may never happen. Pick a height that lets you land after a power loss without undue hazard to anyone or anything on the surface.",
    "An altitude guaranteeing constant radio contact": "A clear radio signal can get help coming. It can’t extend your glide. Keep enough height for an emergency landing without undue hazard to people or property below.",
    "An altitude keeping a runway within gliding distance": "A runway makes a useful option. A suitable off-airport site can count too. The test is whether you can land after an engine failure without undue hazard to people or property below."
  },
  "rg3-16": {
    "Review runway lengths and departure weather alone": "Knowing the runway length tells you what’s available. You still need to know what today’s takeoff and landing require. Even a short local flight calls for all available information concerning that flight.",
    "Review the items that changed since the last flight": "A restriction that hasn’t changed can still affect today’s practice area. Review all available information for this flight, including runway lengths and performance for today’s weight and weather."
  },
  "rg3-17": {
    "16 gallons": "Sixteen gallons gets you to the first planned landing with no reserve. For night VFR, add 45 minutes at normal cruise. Three quarters of 8 gallons is 6, bringing the takeoff minimum to 22 usable gallons.",
    "20 gallons": "Twenty gallons leaves 4 beyond the trip fuel. That buys 30 minutes at 8 gallons per hour, the daytime minimum. Another 15 minutes takes 2 more gallons. Start the night flight with at least 22 usable gallons.",
    "24 gallons": "With 24 gallons, you’d have a full hour beyond the trip fuel. The night minimum adds 45 minutes at normal cruise, or 6 gallons. That’s 16 + 6 = 22 usable gallons at takeoff. Budget start and taxi separately."
  },
  "rg3-18": {
    "Fly because the eight-hour interval has passed": "Eight hours is one test. Alcohol can still impair performance afterward, and the rule also bars flying under the influence or at 0.04 or higher. Trouble concentrating is reason enough to postpone.",
    "Limit the trip to a familiar local route": "Even on a familiar route, a runway change can demand quick decisions. The headache and trouble concentrating point to impaired performance. Stay on the ground until fully fit to fly.",
    "Fly only as long as a passenger watches for traffic": "A passenger may spot traffic. You still have to judge the conflict and fly the airplane. With concentration already affected, stay on the ground even though ten hours have passed."
  },
  "rg3-21": {
    "Planned en route delays and cruise level wind forecasts": "You may never level off in cruise. Even for one lap around the pattern, compare the available runway length with the distances you need to take off and land under today’s conditions.",
    "Alternate destinations and en route checkpoint times": "A checkpoint time can help on a cross-country. Even with no route to plot, you need runway lengths at the airports you plan to use and the airplane’s takeoff and landing distance data."
  },
  "rg3-22": {
    "Known icing on the departure route": "Keep icing in your weather review under W. For K, ask what traffic delays ATC has advised you about. A delay can change how much fuel you need.",
    "Known temporary airspace restrictions": "Look under N for NOTAMs that announce temporary flight restrictions. K reminds you to account for known traffic delays ATC has told you about, such as a wait for departure."
  },
  "rg3-19": {
    "1,000 ft above the surface": "The 1,000 ft clearance belongs over a congested area or an open-air assembly. Here the minimum is 500 ft above the surface, with enough height for an emergency landing without undue hazard below.",
    "200 ft above the surface": "Even with no one directly underneath, 200 ft leaves you 300 ft below this floor. Outside the open-water and sparse-area exceptions, allow at least 500 ft above the surface here and preserve a safe landing option.",
    "1,500 ft above the surface": "Extra height may improve your glide options. The numerical floor over this terrain is 500 ft above the surface. Climb higher if needed to keep an engine failure from endangering people or property below."
  },
  "rg3-20": {
    "Placard it and get the owner’s agreement to repair it at the next annual": "A repair promise leaves today’s failure unresolved. Verify the item can be inoperative on this flight. Arrange proper removal or deactivation, placarding and required records. A qualified pilot or maintenance person must also determine there’s no hazard.",
    "Check for a current annual and record the failure in the dispatch log": "A dispatch entry tells you what failed. Check certification rules, aircraft equipment lists, operating rules and directives to see if it’s required. Even an eligible item needs proper removal or deactivation, placarding, required records and a qualified hazard assessment."
  }
};

export default applyFeedback(notes, rev);
