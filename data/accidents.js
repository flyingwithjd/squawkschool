// Real NTSB final reports, without names, registrations or airports. Keep
// the probable cause wording separate from our own teaching examples.
// The first two story entries set the scene. The question comes before
// the rest of the report. Each lesson/page in "at" links both ways.
// The practice link selects the relevant diagram in a different example.
const R = (m) => `https://data.ntsb.gov/carol-repgen/api/Aviation/ReportMain/GenerateNewestReport/${m}/pdf`;
export const ACCIDENTS = [
  { id: "fuel", pattern: "Cross-country planning", title: "The gauges read three-quarters", ntsb: "ERA12CA036", url: R(82095), year: 2011, state: "Georgia", type: "Cessna 172F", hurt: "1 serious injury, 1 minor injury",
    story: [
      "The private pilot planned a trip of 2 hours 15 minutes. At an average of 8 gallons per hour, he thought he had 3½ hours of fuel. The gauges read about three-quarters, which he took to mean 20 to 30 gallons.",
      "The oil door on the engine cowling opened during climbout. The pilot landed, taxied back to the ramp and secured it.",
      "He took off again. About 6 miles from the destination, the engine lost all power in a gradual descent. The airplane hit trees in a residential area.",
      "The tanks were intact. Crews recovered just 1½ gallons. The pilot believed the airplane held 42 gallons. Its owner’s manual listed 39 gallons total, 36 usable." ],
    ask: "Back on the ramp, how would you decide whether there’s enough fuel to leave again?",
    cause: "The pilot's inadequate preflight planning, which resulted in a total loss of engine power due to fuel exhaustion.",
    breaks: [
      "At 8 gallons per hour, each 15 minutes costs 2 gallons. The planned trip alone takes 18 gallons at that rate. Even if 20 gallons were usable at the second takeoff, that would leave just 15 minutes.",
      "Check the manual for this airplane’s usable capacity. Verify the actual quantity in each tank visually or with a gauge stick calibrated for it. Compare with the panel gauges and resolve any difference before departure.",
      "Recalculate from what’s left. Allow for taxi, climb, wind and forecast weather. For VFR in an airplane, start with enough to reach the first intended landing point and then fly at normal cruise for at least 30 minutes by day or 45 at night. Build in extra margin." ],
    src: "NTSB ERA12CA036 p. 1 · NTSB Safety Alert 067 · 14 CFR 91.103 and 91.151(a) · PHAK 7-26",
    practice: ["gl2/fuellim/view/1", "On the course 172S, compare Float limit with Full. What changes while the gauge stays still?"],
    at: ["gl2/fuellim", "gl2/fuel", "rg3/fuel", "gl14/calc", "gl14/plan", "rg3/pre"] },
  { id: "carbice", pattern: "Before takeoff", title: "One more trip around the pattern", ntsb: "WPR24LA154", url: R(194273), year: 2024, state: "California", type: "Cessna 172G", hurt: "No injuries",
    story: [
      "After three takeoffs and landings, the pilot taxied back to the hangar, then decided to fly one more pattern. That meant another taxi to the run-up area.",
      "The nearest weather station, 16 NM away, reported about 55 °F with a dew point of 50 °F. During run-up the magneto and carburetor heat checks both gave the expected RPM drop.",
      "The engine lost all power just after liftoff. The pilot judged the airplane too low to turn back and landed in a field ahead. The tail hit a fence.",
      "The NTSB concluded that carburetor ice likely formed during the extended taxi. Investigators later ran the engine at idle. Propeller damage prevented a full run-up." ],
    ask: "What would you check again before takeoff in this airplane, and why?",
    cause: "The pilot’s inadequate use of carburetor heat, which resulted in a total loss of engine power shortly after takeoff due to fuel starvation as a result of carburetor ice.",
    breaks: [
      "Fuel evaporating and air expanding in the carburetor can cool it below freezing on a mild day. Ice can restrict the fuel-air mixture. A normal heat check tells you the system responded at that moment.",
      "For a float carburetor in these conditions, FAA guidance calls for a brief application of heat just before takeoff to clear ice. Follow the airplane’s checklist for heat use and takeoff settings. Stop if power is abnormal.",
      "Brief the landing options ahead before you roll. If power fails low on climbout, lower the nose promptly to protect airspeed. Choose a reachable area ahead or slightly to the side and keep flying the airplane through touchdown." ],
    src: "NTSB WPR24LA154 pp. 1, 3–4 · FAA AC 20-113 p. 4 · PHAK 7-9 to 7-11 · AFH 18-7",
    practice: ["gl2/induct/view/2", "Compare a float carburetor with the fuel-injected 172S. Where does fuel first meet the air in each system?"],
    at: ["gl2/induct", "gl2/engine", "em1/to", "gl9/eft", "em1/restart"] },
  { id: "imc", pattern: "En route weather", title: "Two airplanes, one alternate", ntsb: "CEN22FA058", url: R(104344), year: 2021, state: "Arkansas", type: "Cessna 182L", hurt: "1 fatality",
    story: [
      "Two pilots planned a cross-country flight in separate airplanes. Neither held an instrument rating. They picked an alternate about 35 NM from departure in case the clouds were too low.",
      "The second pilot said that after takeoff he could see the ground below but had no forward visibility.",
      "About 20 minutes into the flight, both airplanes were in IMC, still short of the alternate. The pilots agreed by radio to continue to their destination. The lead pilot expected the clouds to clear.",
      "Tracking data showed the lead airplane descending and starting a shallow right turn. It struck rising terrain at night. Investigators concluded that the pilot likely became disoriented and lost control." ],
    ask: "What does the view straight down tell you about the way ahead? When would you change the plan?",
    cause: "The noninstrument rated pilot’s improper decision to continue visual flight rules flight into instrument meteorological conditions, which resulted in spatial disorientation and a subsequent impact with terrain.",
    breaks: [
      "Seeing lights below tells you little about flight visibility or cloud clearance ahead. Before departure, set personal limits for visibility and ceilings along the whole route. Leave room to turn away.",
      "Decide for your own airplane. Delay if the route is doubtful. Once airborne, turn away, divert or land while you still have a safe visual route. A planned alternate helps only if you can get there safely.",
      "If you lose visual references, fly by reliable instruments. Level the wings, cross-check pitch, airspeed and altitude, and make small corrections. Once in control, the usual way out is a prompt, level 180° turn back toward the air you left, unless you know that way is blocked. Declare an emergency, tell ATC if you lack an instrument rating and ask for help reaching visual conditions." ],
    src: "NTSB CEN22FA058 pp. 1–3, 5 · PHAK chapters 2 and 17 · AFH chapter 18 · AIM 6-1-2 and 6-2-1 · 14 CFR 91.155",
    practice: ["gl9/imc", "Try the night flight. When what you feel disagrees with the instruments, what do you do first?"],
    at: ["gl17/sd", "fl11/t180", "gl16/pit", "gl9/imc", "gl16/decide"] },
  { id: "breakup", pattern: "Preflight weather", title: "Above 2,500 feet", ntsb: "NYC06FA215", url: R(64452), year: 2006, state: "Virginia", type: "Cessna 150G", hurt: "2 fatalities",
    story: [
      "A relative recalled that the pilot had checked the weather and thought conditions looked good above 2,500 feet. The pilot had no instrument rating.",
      "Before departure, AIRMETs warned of IFR conditions and mountain obscuration. Investigators found no record of a briefing through Flight Service or its online service at the time.",
      "The pilot took off under VFR and requested flight following. About seven minutes later he asked about the ceiling. Four minutes after that he asked for a vector and reported being lost in fog.",
      "The pilot could no longer tell the controller his heading and was unsure of the airplane’s attitude. The airplane broke up in flight. Investigators found both wings had failed upward from overload." ],
    ask: "What would you need to know about the climb, the route and the descent before taking off?",
    cause: "The pilot's failure to maintain aircraft control during climb, which resulted in exceeding the design stress limits of the airplane, and an in-flight breakup. Factors associated with the accident were the pilot's continued visual flight rules flight into instrument meteorological conditions, and his spatial disorientation.",
    breaks: [
      "Trace a continuous visual route from takeoff to landing, including terrain clearance and a way out. Good weather above a layer tells you little about how to reach it or get back down.",
      "Check the reports, forecasts and advisories for the places and times you’ll fly. For a cross-country, 14 CFR 91.103 requires a weather review. Today, check the graphical AIRMETs for a flight in the lower 48. You can brief yourself and ask Flight Service for help. Delay or reroute if you can’t identify a safe VFR path.",
      "Ask ATC for help as soon as weather becomes a concern. Flight following can’t keep the airplane upright. If you lose the horizon, rely on the instruments, maintain control and declare an emergency.",
      "Practice recovery with an instructor. In a spiral dive, pulling hard while banked can overload the airplane. The FAA teaches reducing power to idle, relieving the load, rolling wings level and then raising the nose gently. Follow your aircraft’s procedure." ],
    src: "NTSB NYC06FA215 pp. 1–5 · 14 CFR 91.103 and 91.155 · FAA AC 91-92 · AWH (FAA-H-8083-28B) chapter 26 · AIM 6-1-2, 6-2-1 and 7-1 · AFH 5-26 to 5-27 and chapter 18 · PHAK chapter 17",
    practice: ["gl8/adv/view/1", "Your route crosses between two forecast times. How would you check whether the hazard affects you?"],
    at: ["gl8/brief", "gl8/adv", "fl11/ua", "gl17/sd"] },
  { id: "basefinal", pattern: "Approach to landing", title: "A first visit by air", ntsb: "WPR19FA209", url: R(99999), year: 2019, state: "Montana", type: "Cessna 182L", hurt: "2 fatalities",
    story: [
      "The private pilot and a passenger planned to visit a farm and land on a dirt road alongside it. The pilot had visited the farm before but had never flown there.",
      "The farm owner saw the airplane turn left to parallel the road. It turned left again toward the road and continued past it.",
      "The witness saw a sharp turn followed by a descent into the ground. Investigators found no mechanical problem that would have prevented normal operation.",
      "The NTSB found the turn consistent with an accelerated stall. The report gives no measured bank angle or airspeed." ],
    ask: "You’re turning final and you’ve overshot the centerline. What would you do next?",
    cause: "The pilot's exceedance of the airplane's critical angle of attack while maneuvering to land, which resulted in an accelerated aerodynamic stall and subsequent loss of control.",
    breaks: [
      "If you can’t line up with a normal, coordinated turn and a stable approach, go around early. Brief a clear climb path and check climb performance before you commit to an unfamiliar landing site.",
      "Pulling harder in a turn increases the load on the wing. You can reach the critical angle of attack at a higher speed. In the manual’s example for this 182 at 2,800 pounds with flaps up, stall speed rises from 64 mph wings level to 91 mph in a coordinated, level 60° bank.",
      "Extra inside rudder to swing the nose around can put the airplane in a skid. A stall with yaw can develop into a spin, with very little height left for recovery." ],
    src: "NTSB WPR19FA209 pp. 1, 3–5 · PHAK 5-34 to 5-35 · AFH chapters 5 and 9",
    practice: ["gl3/load", "Keep the bank angle fixed and ease the load on the wing. What happens to stall speed?"],
    at: ["gl3/load", "fl10/other", "fl3/spin", "fl4/dec", "fl10/poweroff"] },
  { id: "goaround", pattern: "Solo practice", title: "A hard touchdown", ntsb: "WPR21LA080", url: R(102502), year: 2020, state: "California", type: "Cessna 172N", hurt: "1 serious injury",
    story: [
      "A student pilot made three full-stop landings with an instructor, then two more solo.",
      "On the third solo landing the airplane touched down hard, bounced and began to porpoise, pitching up and down as it contacted the runway.",
      "The student attempted a go-around. Airport video showed a shallow climb, then level flight near midfield. The airplane turned left in a steepening bank, pitched down and struck the ground.",
      "Investigators could not determine why the turn began. They found engine wear but considered a sudden power loss unlikely. They found no evidence of a flight control malfunction before impact." ],
    ask: "Imagine the bounces are getting worse. What will you do, even if the wheels touch again?",
    cause: "The student pilot’s failure to maintain aircraft control during an attempted go-around, which resulted in an exceedance of the airplane’s critical angle of attack, aerodynamic stall, and subsequent impact with terrain.",
    breaks: [
      "Go around immediately after a severe bounce or if porpoising is severe or getting worse. Apply maximum allowable takeoff power, maintain direction and set a safe climb attitude. Continue the go-around if the wheels touch again.",
      "Expect the nose to rise as power comes in. Control pitch and airspeed, stay coordinated and follow the airplane’s flap schedule. Retracting all the flaps at once can cost lift close to the runway.",
      "Rehearse a go-around from the flare with your instructor. Point out the climb path, where you’ll check for traffic and what you’ll need to see before turning." ],
    src: "NTSB WPR21LA080 pp. 1–5 · AFH chapter 9, Go-Arounds and Bounced Landing · ACS PA.IV.N",
    practice: ["fl4/dec/view/2", "Compare Severe and Porpoise. Which wheels touch first as the airplane comes back down?"],
    at: ["fl4/exec", "fl4/after", "fl8/stab", "fl10/poweron", "fl4/dec"] },
  { id: "da", pattern: "Takeoff performance", title: "Two tries on a 5,000-foot runway", ntsb: "DEN90LA006", url: R(17856), year: 1989, state: "New Mexico", type: "Beech A36", hurt: "1 minor injury, 1 uninjured",
    story: [
      "The wind was calm and the density altitude was 8,800 feet. The asphalt runway was 5,000 feet long. The NTSB reported a charted takeoff distance of about 2,000 feet for this airplane.",
      "The pilot reported detonation during run-up and enriched the mixture. She stopped two takeoffs when the airplane failed to reach takeoff speed. On the second try she said she had not advanced the throttle fully.",
      "On the third roll, the pilot lifted the airplane off as the runway end approached. The stall warning sounded. The airplane settled back to the ground and rolled through grass." ],
    ask: "After the second stop, what would have to change before you’d consider another takeoff?",
    cause: "Failure of the pilot to abort the takeoff, when she failed to attain sufficient speed within the appropriate takeoff distance. A factor related to the accident was: high density altitude.",
    breaks: [
      "Stay on the ground until you understand and resolve the abnormal engine indications and poor acceleration. Get maintenance help as needed. A longer runway can’t restore missing power.",
      "Thin air reduces climb performance and means a higher true airspeed for the same indicated liftoff speed. Use the airplane’s charts for today’s weight and conditions. Check the required mixture setting, takeoff distance and climb over obstacles.",
      "Before rolling, choose a visible point by which you expect to be airborne, leaving room to stop. Reject sooner for abnormal power or acceleration. If you reach that point still on the ground, reject the takeoff." ],
    src: "NTSB DEN90LA006 pp. 1–2, 4 · PHAK chapters 7 and 11 · AFH 6-14",
    practice: ["wx4/eff/view/1", "Try a hotter day at the same field. How much runway do you have left now?"],
    at: ["wx4/da", "wx4/eff", "gl5/da", "gl5/perf"] },
];
export const ACC_AT = {}; for (const a of ACCIDENTS) for (const x of a.at) (ACC_AT[x] ||= []).push(a);
