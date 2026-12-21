// One short, optional study route for each knowledge area in 14 CFR 61.105(b).
// Page keys keep deep links, practice and written-test sampling on the same
// source. These are editorial selections, not official exam allocations.
const skill = (id, title, task, ...steps) => ({id, title, task, steps});
export const SKILLS = [
  skill("rules", "Pilot and aircraft rules", "Can you legally make this flight today?",
    ["rg1/solo", "Check your endorsement"], ["gl11/current", "Check recent experience"], ["rg2/insp", "Check the airplane’s records"]),
  skill("reports", "Reporting accidents", "Who needs to know about an event, and how soon?",
    ["gl11/ntsb", "Separate notification from a written report"], ["gl11/asrs", "Understand voluntary safety reports"]),
  skill("references", "Using FAA guidance", "Where would you look up a procedure?",
    ["gl11/system", "Compare rules and guidance"], ["ap7/ctaf", "Apply airport guidance without a tower"], ["ap3/hs", "Find an airport hot spot"]),
  skill("navigation", "Charts and navigation", "Can you tell where you are and when you’ll arrive?",
    ["gl14/charts", "Read the chart"], ["gl14/calc", "Estimate progress from checkpoints"], ["gl14/vor", "Cross-check with a radial"]),
  skill("radio", "Radio calls", "When should you speak, and what will the other pilot hear?",
    ["rc1/tech", "Find space on frequency"], ["rc1/call", "Make a first call"], ["rc1/lost", "Respond to a radio problem"]),
  skill("weather", "Weather and briefings", "What could change along the route while you’re airborne?",
    ["gl8/brief", "Choose a briefing"], ["gl8/adv", "Compare two forecast times"], ["wx3/shear", "Recognize wind shear"]),
  skill("traffic", "Traffic and wake", "Where is the aircraft you can’t see, and what can it leave behind?",
    ["gl4/see", "Scan for traffic"], ["wx3/wake", "Locate a wake hazard"], ["gl4/incursion", "Check runway clearance"]),
  skill("altitude", "Density altitude", "What changes when the airfield gets hotter?",
    ["gl5/da", "Estimate density altitude"], ["wx4/eff", "Predict the change in climb"], ["gl5/tochart", "Read a takeoff chart"]),
  skill("balance", "Weight and balance", "What happens if you move the same bag farther aft?",
    ["gl5/calc", "Work out the center of gravity"], ["gl5/wbgraph", "Check the envelope"], ["gl5/shift", "Move the bag"]),
  skill("systems", "How airplanes fly", "Can you relate what the airplane does to the control you moved?",
    ["gl1/axes", "Move a control"], ["gl3/lift", "Explain the change in lift"], ["gl2/combust", "Compare engine symptoms"]),
  skill("stalls", "Stalls and spins", "Which clues tell you the wing is approaching a stall?",
    ["fl3/stall", "Read the warning signs"], ["fl9/risk", "Stall warning or spiral dive?"], ["fl10/spin", "Understand spin entry and recovery"]),
  skill("decisions", "Personal limits", "What would make you change your mind about going?",
    ["ad1/fit", "Check your fitness"], ["gl16/why", "Choose a stopping point"], ["gl16/att", "Spot a hazardous attitude"]),
  skill("trip", "Planning a flight", "How much margin will you have at the destination?",
    ["gl5/runway", "Check available runway"], ["rg3/fuel", "Check the fuel reserve"], ["gl14/xc", "Plan a trip with alternatives"]),
];

// One place to use the idea immediately, even before a review is due.
export const APPLICATIONS = {
  rules: ["lesson/rg2/insp/example/1", "Check an inspection date"],
  reports: ["lesson/gl11/ntsb/example/1", "Compare two reporting deadlines"],
  references: ["figures/65", "Interpret an airport sign"],
  navigation: ["figures/22", "Read terrain on a sectional"],
  radio: ["lesson/rc1/tech/example/1", "Find space between two calls"],
  weather: ["figures/15", "Find a change in a forecast"],
  traffic: ["lesson/gl4/incursion/example/1", "Check where the tail is"],
  altitude: ["figures/8", "Read the density altitude chart"],
  balance: ["lesson/gl5/shift/example/1", "Try moving a bag"],
  systems: ["lesson/em2/chg/example/1", "Trace power to the radio"],
  stalls: ["lesson/fl9/risk/example/1", "Stall warning or spiral dive?"],
  decisions: ["lesson/gl16/why/example/1", "Decide when to turn back"],
  trip: ["figures/37", "Check a landing distance"],
};
