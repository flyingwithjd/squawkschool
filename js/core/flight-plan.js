import { circuitStops, flightVariants, heading, lessons, planCircuit } from "./circuit.js?v=b94f0f3eeb";
import { briefSteps } from "./lab-brief.js?v=b94f0f3eeb";
import { airfieldSteps } from "./lab-airfield.js?v=b94f0f3eeb";
import { groundSteps } from "./lab-ground.js?v=b94f0f3eeb";
import { patternSteps } from "./lab-pattern.js?v=b94f0f3eeb";

const aim = "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/";
const ground = "https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/03_afh_ch2.pdf";
const briefing = ["FAA · Pilot’s Guide to a Preflight Briefing", "https://www.faa.gov/regulations_policies/advisory_circulars/index.cfm/go/document.information/documentID/1036892"];
const feet = n => n.toLocaleString("en-US") + " ft";
const cloud = n => String(n / 100).padStart(3, "0");

// Every group describes the same fictional field and observation. The local
// zero variation keeps the METAR, runway exercise and radio wind consistent.
function report(plan, pick) {
  const [sm, low, ceiling] = pick([[10,1800,3500], [10,900,1800], [5,1200,3600], [6,1800,3000], [10,2200,5500]]);
  const alt = pick([2978,2992,3003,3012]);
  const cover = pick(["BKN","OVC"]);
  const dew = sm === 5 ? 17 : 12;
  const wind = heading(plan.wind).slice(0,3) + String(plan.kt).padStart(2,"0") + "KT";
  const groups = [
    ["METAR", "Report type", "A routine observation of weather at the airport. A forecast covers what may happen later."],
    ["KSQF", "Station", "Squawk Field, our fictional non-towered airport."],
    ["181853Z", "Observation time", "The 18th of the month at 18:53 UTC, seven minutes before this briefing."],
    [wind, "Wind", `From ${heading(plan.wind)} true at ${plan.kt} knots. At this fictional field magnetic variation is zero, so the magnetic direction is the same.`],
    [`${sm}SM`, "Visibility", `The reported visibility is ${sm} statute miles.`],
    ...(sm === 5 ? [["BR", "Weather", "Mist reduces visibility at the field."]] : []),
    [`SCT${cloud(low)}`, "Scattered clouds", `Bases at ${feet(low)} above ground. Scattered clouds don’t constitute a ceiling.`],
    [cover + cloud(ceiling), cover === "BKN" ? "Broken clouds" : "Overcast", `Bases at ${feet(ceiling)} above ground. The lowest broken or overcast layer here sets the ceiling.`],
    [`18/${dew}`, "Temperature and dew point", `Air temperature 18°C and dew point ${dew}°C.`],
    [`A${alt}`, "Altimeter setting", `${(alt/100).toFixed(2)} inches of mercury. In a U.S. report, place the decimal after the first two digits.`]
  ];
  return {sm, low, ceiling, wind, groups, hold:sm < 6 || ceiling < 3000};
}

export function planFlight(lab) {
  const circuit = planCircuit(lab);
  // Separate sequence so a v1 answer always matches its original scenario.
  let seed = lab.seed ^ 0xa3c76521;
  function pick(list) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return list[Math.floor(seed / 2 ** 32 * list.length)];
  }
  function decision(info, choices) {
    const order = pick([[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]);
    return {...info, options:order.map(i=>choices[i]), correct:order.indexOf(0)};
  }
  const [runway, ...airfield] = circuit.steps.map((step, stop)=>({...step, stop, lessonId:lessons[stop]}));
  const weather = report(circuit, pick);
  const { sm, low, ceiling, hold } = weather;
  const read = decision({
    title:"Read the METAR", panel:"weather",
    question:"You’re planning a local flight under visual flight rules (VFR). What visibility and ceiling does Squawk Field report?",
    explanation:`${sm}SM gives visibility in statute miles. Skip the scattered layer at ${feet(low)}. The first broken or overcast layer sets the ceiling at ${feet(ceiling)} above ground.`,
    lesson:"Reading a METAR", lessonId:"gl8/metar", source:["FAA · Aviation weather reports", aim+"chap7_section_1.html"],
    practice:"Decode more reports and forecasts", viz:{type:"metar"}
  }, [`${sm} SM and ${feet(ceiling)}`, `${sm} SM and ${feet(low)}`, `${sm===10?6:10} SM and ${feet(ceiling)}`]);

  const limits = decision({
    title:"Check your minimums", panel:"weather",
    question:"Your personal minimums for this flight are at least 6 SM visibility and a 3,000 ft ceiling. How does this report affect your plan?",
    explanation:(hold ?
      `${sm < 6 ? `Visibility is only ${sm} SM` : `The ceiling is only ${feet(ceiling)}`}. Stay on the ground and get a new briefing before reconsidering.` :
      `${sm} SM and ${feet(ceiling)} meet both personal limits. That’s only one part of the decision.`) +
      " Check forecasts, advisories, NOTAMs, runway conditions, aircraft performance and your own readiness too.",
    lesson:"Personal minimums", lessonId:"gl16/pave", source:briefing,
    practice:"Practice reading weather categories", viz:{type:"wxgame"}
  }, [hold ? "Delay and reassess when conditions improve" : "Both limits are met. Continue the briefing",
      sm < 6 ? "The ceiling is high enough, so depart" : "Delay because the scattered layer sets the ceiling",
      hold ? "Lower your minimums to fit the report" : "Depart based on this report alone"]);
  runway.context = hold ?
    "Two hours later you’ve briefed again. With 10 SM visibility and a 4,500 ft ceiling, both limits are met. Wind is unchanged." :
    "The rest of your briefing checks out. Squawk Field has zero magnetic variation.";

  const minutes = pick([30,45,60]);
  const burn = 8;
  const trip = burn * minutes / 60;
  const required = 1 + trip + burn;
  const onboard = required + pick([-3,-2,2,3]);
  const fuel = decision({
    title:"Plan your fuel", panel:"fuel",
    question:"How much usable fuel do you need before engine start to cover this plan and your personal reserve?",
    explanation:`Allow 1 gal on the ground, ${trip} gal for the flight and ${burn} gal for the reserve. That’s ${required} gal total. ` +
      (onboard < required ? `You’re ${required-onboard} gal short. Refuel and recheck loading and performance before continuing.` :
       `You have ${onboard-required} gal above plan. Verify loading and performance before continuing.`),
    lesson:"Time and fuel", lessonId:"gl14/calc", source:briefing,
    practice:"Explore usable fuel in the 172S", viz:{type:"fuellim",opts:{usable:onboard}}
  }, [`${required} gal`, `${required-1} gal`, `${trip+1} gal`]);
  const walk = decision({
    title:"Inspect the airplane", panel:"walk",
    context: onboard < required ? "You’ve refueled and rechecked weight, balance and performance." : "Fuel, weight, balance and performance checks are complete.",
    question:`During the walk-around, you find ${pick(["a cut in the tire with cord showing","a bulge in the tire sidewall"])}. What do you do?`,
    explanation:"Keep the airplane parked and report the damage. For the rest of this flight, maintenance has resolved the issue and you’ve completed a fresh preflight and start checklist.",
    lesson:"Preflight inspection", lessonId:"gl1/walk", source:["FAA · Ground operations", ground+"#page=11"],
    practice:"Open the preflight checklist", viz:{type:"checklist", opts:{flow:"walk"}},
    checklist:["bstart","Before starting"]
  }, ["Stop and have maintenance evaluate the tire", "Taxi slowly and check it after run-up", "Fly if the tire pressure is normal"]);

  const clear = pick([true,false]);
  const exit = decision({
    title:"Clear the runway", panel:"exit",
    context: circuit.conflict === "clear" ? "You land and turn onto Alfa." : "After the go-around, you return on a stable approach, land on a clear runway and turn onto Alfa.",
    question:"The taxiway ahead is open. Look at the tail relative to the holding position. Can you report clear of the runway?",
    explanation:"The entire airplane, including the tail, must pass the runway holding position marking. " +
      (clear ? "You’re clear. Make the call and stop out of the way for the after-landing checklist." : "Keep moving until the tail is clear before making the call or stopping for the after-landing checklist."),
    lesson:"Holding positions", lessonId:"ap3/hold", source:["FAA · Runway holding positions", aim+"chap2_section_3.html"],
    practice:"Open the after-landing checklist", viz:{type:"checklist", opts:{flow:"afterland"}}, radio:"clear"
  }, [clear ? "Yes, the whole airplane is beyond the marking" : "No, the tail still needs to cross the marking", "Yes, only the main wheels need to cross", "No, wait for a tower instruction"]);
  const secure = decision({
    title:"Secure the airplane", panel:"secure",
    question:"You’ve parked outside and shut down using the aircraft checklist. Gusts are forecast. What’s left before walking away?",
    explanation:"Follow the securing checklist, including control locks and tie-downs. Inspect the airplane after flight, report discrepancies and record the flight.",
    lesson:"Securing the airplane", lessonId:"fw1/sec", source:["FAA · Postflight and securing", ground+"#page=23"],
    practice:"Open the shutdown and securing checklist", viz:{type:"checklist", opts:{flow:"secure"}}
  }, ["Secure the controls, tie down and inspect the airplane", "Lock the cabin and leave the controls free", "Use only the parking brake"]);
  const plan = {...circuit, weather, minutes, burn, onboard, clear, steps:[read,limits,runway,fuel,walk,...airfield,exit,secure]};
  if (lab.v !== 3) return plan;

  const variant = flightVariants(lab);
  plan.lengthFt = pick([3200,3400,3800]);
  plan.displacedFt = variant(2)===3 ? pick([300,500]) : 0;
  const cases = {};
  for (const build of [briefSteps, groundSteps, airfieldSteps, patternSteps]) {
    Object.assign(cases, build(plan, variant, pick, decision));
  }
  plan.steps = plan.steps.map((_,i)=>({traffic:[], ...cases[i]}));
  circuitStops.forEach((phase,stop)=>plan.steps[phase].stop = stop);
  plan.steps[2].context = runway.context;
  plan.steps[4].note = "You’ve confirmed the fuel quantity for this flight and rechecked loading and performance.";
  plan.conflict = plan.steps[9].conflict;
  plan.steps[10].context = plan.conflict === "clear" ? "You land and turn onto Alfa." :
    "After going around, you return on a stable approach, land on a clear runway and exit onto Alfa.";
  return plan;
}
