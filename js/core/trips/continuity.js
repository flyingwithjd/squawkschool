// Same training aircraft, POH extract and performance model as the loading lab.
// The entire exercise is reconstructed from the seed and accepted decisions.
import { payload } from "./dispatch.js?v=ca0d48736e";
import { step, sheet, yes, no, at, calc, angle, gal, zulu, legs, courseOf } from "./brief.js?v=ca0d48736e";

export function capstone(seed, paths={}) {
  // Allow time after the wind decision to finish planning and contact ATC.
  const base = payload(seed,paths,855);
  const q = Object.fromEntries(base.steps.map(s=>[s.key,s]));
  const r = base.route, {home,dest,gate,first,second} = r;
  const course = courseOf(r), east = course < 180;
  const sign = seed%4 < 2 ? 1 : -1;
  const correction = sign*(4+seed%3), heading = course+correction;
  const departure = q.ceiling.where.time - first/2;
  const apron = at("home",departure-9,"Flight planning",41);
  const time = (first+second)/2, burn = time/5;
  const flight = sheet("Plan","VFR • "+home+" to "+dest,[
    ["Takeoff",zulu(departure)],["Usable at takeoff","40 gal"],["Groundspeed","120 kt"],["Burn","12 gal/h"],
    ["Personal landing minimum","12 gal"]
  ],"Use these effective rates through landing, including the allowance for climb and approach. One gallon for start and taxi is already deducted.");
  const log = legs(r,120);
  const briefing = sheet("Weather","Before engine start",[
    [home,"10SM SKC"],[dest,"10SM BKN040"],[dest+" field elevation","600 ft MSL"],
    ["Route trigger","2,800 ft MSL"],["Alternate",r.alt+" • 10SM FEW055"]
  ],"This is a personal cloud-base minimum for this route. The rest of the briefing and regulatory checks are complete. Surface wind can change before takeoff.",["bases",40]);
  const nav = sheet("Heading","Cruise • first leg",[
    ["True course",angle(course)],["Wind correction",Math.abs(correction)+"° "+(sign>0?"right":"left")],
    ["Variation","6° east"],["Groundspeed","120 kt"]
  ],"Your wind triangle already gives the correction for the winds aloft. Work in true degrees for this step.");
  const com = sheet("Radios",home+" • ATIS Delta",[
    ["Call sign","Sparrow 731SQ"],["Ground","121.7"],["Tower","118.3"],["Departure","Runway 9, full length"],
    ["VFR exit",east?"Eastbound":"Westbound"]
  ],"The tower is operating. No radio calls have been made yet. You are ready to taxi from the south ramp.",["radio",121.7]);
  const exit = east?"eastbound":"westbound";
  const steps = [
    {...q.weight,story:"You’re flying Sparrow N731SQ from "+home+" to "+dest+". A fourth traveler wants to join you. Use the current loading sheet after the panel change. "+q.weight.story},
    q.load, q.balance,
    step("forecast","notice","A cloud layer on the route",
      "Compare the departure briefing with the cloud-base trigger you set for "+dest+".",
      "What is the reported cloud base over your destination in MSL?",
      [yes("4,600 ft MSL","The broken layer is 4,000 ft above the reporting airport. Adding 600 ft of field elevation puts it above your trigger. Check again en route."),
       no("4,000 ft MSL","The layer height uses the reporting airport as its reference. Which elevation must you add?"),
       no("3,400 ft MSL","The field is above sea level. Add its elevation when going from height above the field to MSL.")],
      [briefing],at("home",830,"Weather",41),"gl8/metar",13,"cover"),
    q.roll, q.margin, q.wind,
    step("heading","compute","Point the nose into the wind",
      "The surface wind decision is settled. Check the first leg to "+gate+" against the wind aloft.",
      "What true heading should you fly on the first leg?",
      calc(heading,"°",angle(course)+(sign>0?" + ":" − ")+Math.abs(correction)+"° = "+angle(heading)+". This heading offsets drift. Apply variation separately when converting to magnetic."),
      [nav,log],apron,"gl14/wind",16,"fix"),
    step("tripfuel","compute","Plan all the way to "+dest,
      "Before you start the engine, check your expected landing fuel for the original route via "+gate+".",
      "How many usable gallons would remain at "+dest+"? Round to the nearest tenth.",
      calc(Math.round((40-burn)*10)/10,"gal",(first+second)+" NM at 120 kt takes "+time+" minutes. At 12 gal/h that uses "+gal(burn)+". From 40 gal at takeoff you would land with "+gal(40-burn)+".",.049),
      [log,flight],apron,"gl14/plan",16,"fuel"),
    step("groundcall","verify","Your first call on the ramp",
      "The engine is running. Say your request out loud, then compare it with the options.",
      "Which call gives Ground your position, intentions and current information?",
      [yes(home+" Ground, Sparrow Seven Three One Sierra Quebec, south ramp, VFR "+exit+", ready to taxi with Delta.","You identified the facility and aircraft, gave your location, direction, flight rules and ATIS, and stated your request."),
       no(home+" Ground, Sparrow Seven Three One Sierra Quebec, VFR "+exit+", ready to taxi with Delta.","The controller needs your starting position to assign a route."),
       no(home+" Tower, Sparrow One Sierra Quebec, south ramp, VFR "+exit+", ready to taxi with Delta.","Ground is open. Use that frequency for the taxi request and your full identification on initial contact.")],
      [com,flight],at("home",departure-6,"South ramp",41),"rc1/call","4-3","taxi"),
    step("towercall","verify","At the hold line",
      "You taxied as instructed and completed the run-up. Ground handed you to Tower. You are holding short of Runway 9 at Alpha, ready for departure.",
      "Try your call, then choose the transmission that matches your location and authority.",
      [yes(home+" Tower, Sparrow Seven Three One Sierra Quebec, holding short Runway Nine at Alpha, ready for departure.","You gave the full call sign, location and request. You remain clear until authorized. Tower subsequently clears you for takeoff and you read back the runway and clearance."),
       no(home+" Tower, Sparrow Seven Three One Sierra Quebec, lining up Runway Nine at Alpha.","The handoff changes who you talk to. You still need authorization to enter the runway."),
       no(home+" Ground, Sparrow One Sierra Quebec, ready for takeoff.","Ground asked you to contact Tower. Include your location and full call sign on that first call.")],
      [{...com,text:"You are at Alpha at the full-length end of Runway 9.",picture:["radio",118.3]}],
      at("home",departure-1,"Holding short",40),"gl4/tower","4-3","taxi"),
    q.ceiling,q.divert,q.landing
  ];
  return {...base,steps,lesson:base.lesson+" You originally planned to reach "+dest+" at "+zulu(departure+time)+" with "+gal(40-burn)+". Compare that with your actual arrival at "+zulu(base.end.time)+"."};
}
