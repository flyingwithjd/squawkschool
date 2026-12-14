// Squawk School learning path. The IDs keep existing bookmarks and progress stable.
// Stage checks sample the ground units in each mission. Flight briefings are for discussion.
export const MISSIONS = [
  { stage: 1, title: "Meet your airplane", units: ["gl1", "fw1", "fl1"] },
  { stage: 1, title: "Follow a control", units: ["gl2", "vs1"] },
  { stage: 1, title: "Predict the motion", units: ["gl3", "fl2", "fl3"] },
  { stage: 1, title: "Find your way to the runway", units: ["gl4", "ap1", "ap2", "ap3", "ap4", "ap5", "ap6", "ap7", "rc1"] },
  { stage: 1, title: "Read the wind and traffic", units: ["wx1", "wx2", "wx3", "fl4", "fl5", "fl6"] },
  { stage: 1, title: "Can this flight depart?", units: ["wx4", "gl5", "gl6", "fl7"] },
  { stage: 2, title: "Read the sky", units: ["gl7"] },
  { stage: 2, title: "Build a weather brief", units: ["gl8"] },
  { stage: 2, title: "Trace the airspace", units: ["gl10"] },
  { stage: 2, title: "Who can fly this airplane today?", units: ["gl11", "rg1", "rg2", "rg3"] },
  { stage: 2, title: "Handle a surprise", units: ["gl9", "em1", "em2"] },
  { stage: 2, title: "Brief a local flight", units: ["fl8", "fl9", "fl10", "gl12"] },
  { stage: 3, title: "Which indication can you trust?", units: ["gl13", "fl11"] },
  { stage: 3, title: "Plan the trip", units: ["gl14"] },
  { stage: 3, title: "What changes after sunset?", units: ["gl15"] },
  { stage: 3, title: "Check the pilot", units: ["gl17"] },
  { stage: 3, title: "Make the difficult call", units: ["gl16", "ad1", "ad2"] },
  { stage: 3, title: "Divert and defend your plan", units: ["mn1", "gl18"] },
  { stage: 4, title: "Bring it all together", units: ["gl19"] },
];
export const STAGES = [
  { id: "s1", n: 1, title: "Stage 1", sub: "The airplane, aerodynamics, airports, weight and performance", ground: ["gl1", "gl2", "gl3", "gl4", "gl5", "gl6"], flight: ["fl1", "fl2", "fl3", "fl4", "fl5", "fl6", "fl7"] },
  { id: "s2", n: 2, title: "Stage 2", sub: "Weather, airspace, pilot responsibilities and emergencies. Prepare for your instructor’s pre-solo review.", ground: ["gl7", "gl8", "gl9", "gl10", "gl11", "gl12"], flight: ["fl8", "fl9", "fl10"] },
  { id: "s3", n: 3, title: "Stage 3", sub: "Instruments, navigation, night, decision making and aeromedical factors", ground: ["gl13", "gl14", "gl15", "gl16", "gl17", "gl18"], flight: ["fl11"] },
  { id: "s4", n: 4, title: "Course review", sub: "Revisit decisions and choose what to work on next", ground: ["gl19"], flight: [] },
];
export const MODULES = [
  { id: "airport", title: "Airport", sub: "Runways, markings, signs, lights and the pattern", units: ["ap1", "ap2", "ap3", "ap4", "ap5", "ap6", "ap7"], partOf: "gl4" },
  { id: "wind", title: "Wind", sub: "Components, drift, shear, wake and density altitude", units: ["wx1", "wx2", "wx3", "wx4"], partOf: "gl4" },
  { id: "radio", title: "Radio", sub: "Phonetics, CTAF calls and a fill-in drill", units: ["rc1"], partOf: "gl4" },
  { id: "regs", title: "Regulations", sub: "Student limits, airworthiness, preflight rules", units: ["rg1", "rg2", "rg3"], partOf: "gl11" },
  { id: "emerg", title: "Emergencies", sub: "Engine failure, fire, electrical, chair-flying", units: ["em1", "em2"], partOf: "gl9" },
  { id: "adm", title: "Decisions", sub: "PAVE, IMSAFE, DECIDE, 3P and scenario drills", units: ["ad1", "ad2"], partOf: "gl16" },
  { id: "flows", title: "Flows", sub: "Checklists, flows and the order things happen", units: ["fw1"], partOf: "gl1" },
  { id: "vspeeds", title: "V-speeds", sub: "Every V-speed on the airspeed indicator, and the ones not on it", units: ["vs1"], partOf: "gl2" },
  { id: "mnemo", title: "Mnemonics", sub: "Memory aids and the reasoning behind them", units: ["mn1"] },
];
// Optional timed checks draw across the missions in each stage.
// Follow mission order. The flight briefings have their own guided practice.
function stageSet(n, id, covers) {
  const flight = new Set(STAGES.find(row => row.n === n).flight);
  const pool = MISSIONS.filter(m => m.stage === n).flatMap(m => m.units).filter(key => !flight.has(key));
  return { id, title: "Stage " + n + " Check", covers, pool, n:40, minutes:60, pass:0.8 };
}
const s1 = stageSet(1, "gl6", "Airplanes, airports and performance");
const s2 = stageSet(2, "gl12", "Weather, airspace, rules and emergencies");
const s3 = stageSet(3, "gl18", "Navigation, night flying and decisions");
export const STAGE_CHECK = {
  s1, s2, s3,
  s4: { id:"gl19", title:"Mixed course review", covers:"All three stages and six mixed scenarios",
    pool:[...s1.pool,...s2.pool,...s3.pool,"gl19"], n:60, minutes:120, pass:0.8 }
};
// Subjects for the Course page filters. A lesson can sit under more than one subject.
export const SUBJECTS = [
  { id: "aircraft", title: "Aircraft", lessons: ["gl1", "gl2", "vs1", "fw1", "gl5", "gl13", "wx4"] },
  { id: "aero", title: "Aerodynamics", lessons: ["gl3", "gl5", "wx3"] },
  { id: "weather", title: "Weather", lessons: ["gl7", "gl8", "wx1", "wx2", "wx3", "wx4"] },
  { id: "nav", title: "Navigation", lessons: ["gl14", "gl10"] },
  { id: "regs", title: "Regulations", lessons: ["gl11", "rg1", "rg2", "rg3", "gl10", "mn1"] },
  { id: "airport", title: "Airport/Radio", lessons: ["gl4", "ap1", "ap2", "ap3", "ap4", "ap5", "ap6", "ap7", "rc1", "gl15"] },
  { id: "emerg", title: "Emergencies", lessons: ["gl9", "em1", "em2"] },
  { id: "human", title: "Pilot & safety", lessons: ["gl16", "ad1", "ad2", "gl17", "gl15", "mn1"] },
  { id: "flight", title: "Flight lessons", lessons: ["fl1", "fl2", "fl3", "fl4", "fl5", "fl6", "fl7", "fl8", "fl9", "fl10", "fl11", "fw1"] },
];
