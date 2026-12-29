// A first pass is a short series of linked decisions. Minutes are estimates,
// never a clock or a log of instruction. Timed checks and extra practice
// have their own queues. Editing the path does not renumber teaching pages.
export const PATH = {
  gl1: { minutes: 50, count: 12, blocks: [["c172", 3, "Find your airplane"], ["aero", 3, "Predict what moves"], ["build", 1, "Look inside the airframe"], ["ground", 2, "Spot a discrepancy"], ["papers", 1, "Prepare to depart"], ["*", 2, "Make the call"]] },
  fw1: { minutes: 10, count: 4 },
  fl1: { minutes: 15, count: 4 },
  gl2: { minutes: 65, count: 15, blocks: [["secctl", 3, "Trace the controls"], ["starting", 1, "Get the engine running"], ["oilcool", 2, "Keep it running smoothly"], ["refuel", 2, "Follow the propeller and fuel"], ["gyro", 3, "Cross-check the instruments"], ["icing", 1, "Check the airframe"], ["other", 1, "Know the equipment"], ["*", 2, "Check the limits"]] },
  vs1: { minutes: 15, count: 5 },
  gl3: { minutes: 40, count: 9, blocks: [["newton", 3, "Predict the forces"], ["load", 3, "Follow a turn"], ["plan", 2, "Explore stability"], ["*", 1, "Explain what changed"]] },
  fl2: { minutes: 15, count: 5 },
  fl3: { minutes: 15, count: 6 },
  gl4: { minutes: 35, count: 4, blocks: [["row", 2, "Join the traffic flow"], ["*", 2, "Work the airport"]] },
  ap1: { minutes: 5, count: 1 },
  ap2: { minutes: 10, count: 2 },
  ap3: { minutes: 10, count: 3 },
  ap4: { minutes: 10, count: 2 },
  ap5: { minutes: 5, count: 1 },
  ap6: { minutes: 10, count: 2 },
  ap7: { minutes: 10, count: 2 },
  rc1: { minutes: 15, count: 3 },
  wx1: { minutes: 10, count: 3 },
  wx2: { minutes: 10, count: 3 },
  wx3: { minutes: 15, count: 4 },
  fl4: { minutes: 10, count: 4 },
  fl5: { minutes: 10, count: 3 },
  fl6: { minutes: 15, count: 3 },
  wx4: { minutes: 10, count: 3 },
  gl5: { minutes: 45, count: 12, blocks: [["effects", 4, "Place the load"], ["stallchart", 4, "Read the conditions"], ["*", 4, "Measure the margin"]] },
  gl6: { minutes: 15, count: 3 },
  fl7: { minutes: 10, count: 2 },
  gl7: { minutes: 45, count: 20, blocks: [["local", 5, "Trace the wind"], ["cloud", 5, "Build a cloud"], ["mass", 5, "Forecast visibility"], ["*", 5, "Look for change"]] },
  gl8: { minutes: 50, count: 20, blocks: [["catgame", 5, "Read the reports"], ["pirep", 5, "Build a briefing"], ["outlook", 5, "Trace the hazards"], ["*", 5, "Challenge the plan"]] },
  gl10: { minutes: 45, count: 20, blocks: [["classes", 5, "Identify the service"], ["chart", 5, "Read the shelves"], ["wx", 4, "Compare weather minima"], ["*", 6, "Choose a route"]] },
  gl11: { minutes: 40, count: 9, blocks: [["ad", 3, "Verify the airplane"], ["system", 3, "Know whom to tell"], ["*", 3, "Verify the pilot"]] },
  rg1: { minutes: 15, count: 4 },
  rg2: { minutes: 15, count: 4 },
  rg3: { minutes: 15, count: 3 },
  gl9: { minutes: 45, count: 10, blocks: [["eft", 3, "Protect the flight path"], ["gear", 3, "Sort the symptoms"], ["*", 4, "Ask for help"]] },
  em1: { minutes: 15, count: 5 },
  em2: { minutes: 15, count: 5 },
  fl8: { minutes: 20, count: 6 },
  fl9: { minutes: 10, count: 4 },
  fl10: { minutes: 15, count: 5 },
  gl12: { minutes: 20, count: 5 },
  gl13: { minutes: 40, count: 14, blocks: [["block", 5, "Follow air pressure"], ["aihi", 4, "Find an independent cue"], ["*", 5, "Rebuild the scan"]] },
  fl11: { minutes: 20, count: 6 },
  gl14: { minutes: 70, count: 20, blocks: [["wind", 5, "Sketch the route"], ["fp", 5, "Build a flight log"], ["gps", 5, "Cross-check position"], ["*", 5, "Replan en route"]] },
  gl15: { minutes: 40, count: 20, blocks: [["poslights", 5, "Adapt to darkness"], ["equip", 5, "Check the clocks"], ["climb", 5, "Build a departure plan"], ["*", 5, "Reassess the landing"]] },
  gl17: { minutes: 40, count: 20, blocks: [["ears", 5, "Recognize a symptom"], ["mot", 5, "Test the senses"], ["alc", 5, "Check fitness to fly"], ["*", 5, "Confirm eligibility"]] },
  gl16: { minutes: 35, count: 12, blocks: [["three", 4, "Set a decision point"], ["decide", 4, "Recognize the pressure"], ["*", 4, "Explain a change of plan"]] },
  ad1: { minutes: 10, count: 4 },
  ad2: { minutes: 10, count: 4 },
  mn1: { minutes: 15, count: 8, blocks: [["adm", 4, "Recall the essentials"], ["*", 4, "Verify the sequence"]] },
  gl18: { minutes: 25, count: 12 },
  gl19: { minutes: 25, count: 0 },
};

// Earlier in-flight checkpoints keep their original question groups.
export const PRIOR_BLOCKS = {
  gl1: [["c172", 3, "Find your airplane"], ["aero", 3, "Predict what moves"], ["ground", 3, "Spot a discrepancy"], ["*", 3, "Make the call"]],
  gl2: [["secctl", 3, "Trace the controls"], ["refuel", 4, "Follow the power and fuel"], ["icing", 4, "Cross-check the indications"], ["*", 4, "Check the equipment and limits"]],
  gl3: [["newton", 3, "Predict the forces"], ["load", 3, "Follow a turn"], ["*", 3, "Explain what changed"]],
};

// A first trip through the guided checks. Include each of the 21 figures
// where the skill is taught. Students can skip ahead or arrive with review
// history. The scheduler still handles those cases, the saved attempt,
// due reviews and later practice. These IDs never override eligibility.
export const FIRST_LOOK = {
  gl1: {
    check1: ["gl1-02", "gl1t-01", "gl1-16"],
    check2: ["gl1-21", "gl1-22", "gl1x-19"],
    check3: ["gl1x-61"],
    check4: ["gl1x-13", "gl1c-15"],
    check5: ["gl1x-69"],
    wrap: ["gl1t-04", "gl1t-05"]
  },
  fw1: { wrap: ["fw1m-01", "fw1-01", "fw1-02", "fw1-14"] },
  fl1: { wrap: ["fl1-01", "fl1-14", "fl1-05", "fl1-10"] },
  gl2: {
    check1: ["gl2-01", "gl2-05", "gl2c-02"],
    check2: ["gl2-10"],
    check3: ["gl2-14", "gl2-13"],
    check4: ["gl2x-01", "gl2-16"],
    check5: ["gl2-19", "gl2-22", "gl2-26"],
    check6: ["gl2c-123"],
    check7: ["gl2c-05"],
    wrap: ["gl2-29", "gl2c-109"]
  },
  vs1: { wrap: ["vs1-09", "vs1-03", "vs1-12", "vs1-19", "vs1-17"] },
  gl3: {
    check1: ["gl3-01", "gl3-04", "gl3x-05"],
    check2: ["gl3-08", "gl3-14", "gl3x-08"],
    check3: ["gl3-18", "gl3-23"],
    wrap: ["gl3-27"]
  },
  fl2: { wrap: ["fl2-04", "fl2-03", "fl2-05", "fl2-06", "fl2-10"] },
  fl3: { wrap: ["fl3-01", "fl3-05", "fl3-07", "fl3-09", "fl3-13", "fl3-14"] },
  gl4: {
    // Spot the traffic first. Come back to right-of-way on base and final.
    check1: ["gl4-13", "gl4-26"],
    wrap: ["gl4-22", "gl4x-13"]
  },
  ap1: { wrap: ["ap1-01"] },
  ap2: { wrap: ["ap2-05", "fg48-1"] },
  ap3: { wrap: ["ap3-01", "ap3-07", "fg64-1"] },
  ap4: { wrap: ["ap4-02", "fg65-1"] },
  ap5: { wrap: ["ap5-01"] },
  ap6: { wrap: ["fg49-2", "ap6-15"] },
  ap7: { wrap: ["ap7-04", "ap7-11"] },
  rc1: { wrap: ["rc1-02", "rc1-13", "rc1-16"] },
  wx1: { wrap: ["fg36-1", "wx1-06", "wx1-09"] },
  wx2: { wrap: ["wx2-01", "wx2-05", "wx2-09"] },
  wx3: { wrap: ["wx3-01", "wx3-06", "wx3-09", "wx3-02"] },
  fl4: { wrap: ["fl4-13", "fw1-12", "fl4-12", "fl4-09"] },
  fl5: { wrap: ["fl5-01", "fl5-03", "fl5-09"] },
  fl6: { wrap: ["fl6-02", "fl6-14", "fl6-09"] },
  wx4: { wrap: ["wx4-04", "wx4-06", "wx4-17"] },
  gl5: {
    check1: ["gl5-02", "fg32-1", "fg34-1", "gl5-15"],
    check2: ["gl5-19", "fg08-2", "gl5x-01", "gl5x-11"],
    wrap: ["fg40-2", "fg37-1", "fg38-2", "gl5p-10"]
  },
  gl6: { wrap: ["gl6-13", "gl6-07", "gl6-01"] },
  fl7: { wrap: ["fl7-01", "fl7-02"] },
  gl7: {
    check1: ["gl7x-01", "gl7-01", "gl7-05", "gl7x-06", "gl7x-07"],
    check2: ["gl7p-03", "gl7-10", "gl7-11", "gl7-12", "gl7-19"],
    check3: ["gl7-15", "gl7-16", "gl7x-13", "gl7x-15", "gl7-17"],
    wrap: ["gl7-23", "gl7-28", "gl7-29", "gl7x-08", "gl2c-91"]
  },
  gl8: {
    check1: ["gl8-05", "fg12-1", "gl8-14", "fg15-2", "gl8p-08"],
    check2: ["fg17-1", "gl8p-04", "gl8x-01", "gl8-01", "gl8-29"],
    check3: ["gl8x-09", "gl8p-13", "gl8-24", "gl8-25", "gl8p-16"],
    wrap: ["gl8x-03", "gl8c-26", "gl8-30", "gl8c-14", "gl8-16"]
  },
  gl10: {
    check1: ["gl10-01", "gl10-05", "gl10-06", "gl10-11", "gl10-10"],
    check2: ["gl10-12", "fg26-1", "fg21-1", "fg23-1", "gl10p-02"],
    check3: ["gl10-17", "gl10-21", "gl10-19", "gl10-23"],
    wrap: ["ap3r-01", "gl10-24", "fg20-3", "gl10-32", "gl10-03", "gl10-15"]
  },
  gl11: {
    check1: ["gl11-07", "gl11-12", "gl11-22"],
    check2: ["gl11-27", "gl11r-10", "gl11-01"],
    wrap: ["gl11-34", "gl11r-01", "gl11r-05"]
  },
  rg1: { wrap: ["gl1-25", "rg1-07", "rg1-12", "rg1-19"] },
  rg2: { wrap: ["rg2-02", "rg2-03", "rg2-07", "rg2-08"] },
  rg3: { wrap: ["gl2c-45", "rg3-20", "rg3-06"] },
  gl9: {
    check1: ["gl9-01", "gl9-05", "gl9-14"],
    check2: ["gl9-18", "gl9-21", "gl9-27"],
    wrap: ["gl2x-10", "gl9-38", "gl9-39", "gl9-42"]
  },
  em1: { wrap: ["fl6-10", "em1-01", "em1-03", "em1-18", "em1-14"] },
  em2: { wrap: ["gl2c-60", "em2-01", "em2-05", "em2-09", "em2-21"] },
  fl8: { wrap: ["fw1-07", "fl8-01", "fl8-03", "fl8-06", "fl8-09", "fl8-11"] },
  fl9: { wrap: ["fl9-01", "fl9-04", "fl9-07", "fl9-02"] },
  fl10: { wrap: ["fl10-01", "fl10-05", "fl10-06", "fl10-07", "fl10-09"] },
  gl12: { wrap: ["gl12-02", "gl12-04", "gl12-07", "gl12-13", "gl12-11"] },
  gl13: {
    check1: ["gl13-01", "gl13-07", "gl13-15", "gl13-18", "gl13-21"],
    check2: ["gl13-24", "gl13-30", "gl13-32", "gl13-34"],
    wrap: ["gl1x-05", "gl13-35", "gl13-36", "gl13-40", "gl13-03"]
  },
  fl11: { wrap: ["fl11-01", "fl11-02", "fl11-04", "fl11-06", "fl11-08", "fl11-07"] },
  gl14: {
    check1: ["fg22-2", "gl14-02", "gl14-06", "gl14-07", "gl14-10"],
    check2: ["gl14p-01", "gl14p-02", "gl14-17", "gl14-20", "gl14-16"],
    check3: ["gl14-24", "gl14-25", "gl14-26", "gl14-34", "gl14-35"],
    wrap: ["fg35-1", "gl14p-20", "gl14r-8", "gl14-36", "gl14p-23"]
  },
  gl15: {
    check1: ["gl15-06", "gl15-07", "gl15-12", "gl15-13", "gl15-21"],
    check2: ["gl15-24", "gl15-01", "gl15-02", "gl15-17", "gl15-26"],
    check3: ["gl15-29", "gl15-30", "gl15-32", "gl15-33", "gl15-34"],
    wrap: ["ap5-11", "gl15-37", "gl15-08", "gl15-39", "gl15-40"]
  },
  gl17: {
    check1: ["gl17-13", "gl17-17", "gl17-19", "gl17-23", "gl17-25"],
    check2: ["gl17-28", "gl17-32", "gl17-46", "gl17-36", "gl17-29"],
    check3: ["gl17-39", "gl17-41", "gl17-07", "gl17-08", "gl17-12"],
    wrap: ["gl2c-98", "gl17-44", "gl17-01", "gl17-05", "gl17-03"]
  },
  gl16: {
    check1: ["gl16-01", "gl16-05", "gl16-10", "gl16-13"],
    check2: ["gl16-17", "gl16-20", "gl16-24", "gl16-28"],
    wrap: ["gl16-31", "gl16-34", "gl16-42", "gl16-41"]
  },
  ad1: { wrap: ["ad1-02", "ad1-04", "ad1-06", "ad1-12"] },
  ad2: { wrap: ["ad2-14", "ad2-08", "ad2-11", "ad2-20"] },
  mn1: {
    check1: ["mn1-13", "mn1-07", "mn1-06", "mn1-08"],
    wrap: ["mn1-25", "mn1-27", "mn1-29", "mn1-31"]
  },
  gl18: { wrap: ["gl18-01", "gl18-02", "gl18-03", "gl18-04", "gl18-05", "gl18-06", "gl18-07", "gl18-08", "gl18-09", "gl18-10", "gl18-11", "gl18-12"] },
};

// Earlier concepts revisited in a new context. This is the main practice
// home of an unused item. Its authoring unit, ID and exam stay put.
// Use explicit IDs so future additions don't move without review.
export const REVISIT = {
  fl4: ["fw1-12", "fw1-13"], // Go-around with full landing flaps
  fl8: ["fw1-07", "fw1-08", "fw1-09", "fw1-10", "fw1-11"], // Normal takeoff and landing
  em1: [
    // fl6/emer
    "fl6-10", "fl6-11", "fl6-13", "fl6-18", "fl6-19",
  ],
  em2: [
    // gl2/elec
    "gl2c-60", "gl2c-61", "gl2c-62", "gl2c-63", "gl2c-64", "gl2c-65",
  ],
  gl10: [
    // ap3/lahso
    "ap3r-01", "ap3r-02", "ap3r-03",
    // gl4/radar
    "gl4x-08", "gl4x-10", "gl4c-05", "gl4c-07", "gl4c-08", "gl4c-09", "gl4c-10", "gl4c-15",
  ],
  gl11: [
    // gl4/kinds
    "gl4x-02", "gl4x-04", "gl4c-01", "gl4c-02", "gl4c-03",
  ],
  gl7: [
    // gl2/icing
    "gl2c-91", "gl2c-93", "gl2c-94", "gl2c-95", "gl2c-96", "gl2c-97",
    // gl3/atmo
    "gl3x-04", "gl3c-01", "gl3c-02", "gl3c-03", "gl3c-04",
    // wx3/mech
    "wx3-07", "wx3-08", "wx3-18", "wx3-19",
    // wx3/shear
    "wx3-04", "wx3-05", "wx3-16", "wx3-17",
  ],
  gl9: [
    // gl2/oilcool
    "gl2x-10", "gl2x-11", "gl2c-06", "gl2c-09", "gl2c-11", "gl2c-12", "gl2c-69", "gl2c-70", "gl2c-71", "gl2c-72",
  ],
  rg1: [
    // gl1/cert
    "gl1-25", "gl1-26", "gl1-27", "gl1-28", "gl1-29", "gl1-30",
    // gl1/certs
    "gl1r-01", "gl1r-02", "gl1r-03",
  ],
  rg2: [
    // gl1/papers
    "gl1x-01", "gl1x-02", "gl1x-03", "gl1x-04", "gl1x-10", "gl1x-32", "gl1x-33", "gl1x-34", "gl1x-35", "gl1x-65", "gl1x-66", "gl1x-36", "gl1x-37", "gl1x-38", "gl1x-39",
  ],
  rg3: [
    // gl2/koel
    "gl2c-45", "gl2c-46", "gl2c-106", "gl2c-107", "gl2c-108", "gl2c-109",
  ],
  fl11: [
    // gl2/ap
    "gl2c-05", "gl2c-121",
  ],
  gl13: [
    // gl1/insts
    "gl1x-05", "gl1x-07", "gl1c-04", "gl1c-05", "gl1c-06", "gl1c-16", "gl1c-17",
    // gl2/gyro
    "gl2-27", "gl2-37",
    // gl2/pitot
    "gl2-23", "gl2-24", "gl2-25", "gl2-28",
  ],
  gl14: [
    // gl5/cruise
    "gl5x-06", "gl5x-07", "gl5x-08", "gl5x-09", "gl5x-10", "fg35-1", "fg35-2",
    // wx2/wca
    "wx2-02", "wx2-03", "wx2-04", "wx2-12", "wx2-13",
  ],
  gl15: [
    // ap5/bcn
    "ap5-11", "ap5-12", "ap5-13", "ap5-14", "ap5-15",
    // ap5/rwy
    "ap5-06", "ap5-10", "ap5-20",
  ],
  gl17: [
    // gl2/oxygen
    "gl2c-98", "gl2c-99", "gl2c-100", "gl2c-101", "gl2c-102", "gl2c-103", "gl2c-104", "gl2c-105",
    // gl2/press
    "gl2c-110", "gl2c-111", "gl2c-112", "gl2c-113", "gl2c-114",
  ],
  gl18: [
    // gl2/ap
    "gl2x-16", "gl2c-04", "gl2c-122",
    // gl2/other
    "gl2x-18", "gl2c-18", "gl2c-19", "gl2c-22",
    // gl2/secctl
    "gl2c-73", "gl2c-74", "gl2c-76", "gl2c-77", "gl2c-78", "gl2c-79", "gl2c-80",
  ],
};

// Earlier teaching pages for previously answered items.
// Keys are stable question IDs. Never grant access to a whole new page.
export const PREVIOUS_PAGES = {
  "ap2-01": "ap2/disp",
  "gl1x-25": "gl1/ground",
  "gl2c-02": "gl2/secctl",
  "gl2c-04": "gl2/other",
  "gl2x-16": "gl2/other",
  "gl2c-122": "gl2/other",
  "gl2x-14": "gl2/refuel",
  "gl2x-15": "gl2/refuel",
  "gl2c-27": "gl2/refuel",
  "gl2c-28": "gl2/refuel",
  "gl5c-12": "gl5/runway",
  "gl19-15": "gl16/att",
  "rg1-14": "rg1/lim",
  "fl5-06": "fl5/what",
  "fl7-05": "gl3/lift",
  "fl7-09": "fl2/climb",
  "fl7-11": "gl5/perf",
  "fl7-12": "gl2/secondary",
  "fw1-07": "fw1/start",
  "fw1-08": "fw1/start",
  "fw1-09": "fw1/start",
  "fw1-10": "fw1/start",
  "fw1-11": "fw1/start",
  "fw1-12": "fw1/sec",
  "fw1-13": "fw1/start",
  "gl10-04": "gl10/wx",
  "gl10-09": "gl10/overview",
  "gl10-35": "gl10/other",
  "gl10c-02": "gl10/eg",
  "gl10c-03": "gl10/wx",
  "gl11c-09": "gl11/inop",
  "gl11c-10": "gl11/inop",
  "gl14p-16": "gl14/plan",
  "gl14p-17": "gl14/plan",
  "gl14p-19": "gl14/plan",
  "gl14r-1": "gl14/lost",
  "gl14r-2": "gl14/lost",
  "gl14r-7": "gl14/xc",
  "gl16c-17": "gl16/why",
  "gl17c-22": "gl17/hyp",
  "gl17c-23": "gl17/hyp",
  "gl18-04": "gl13/compass",
  "gl1c-07": "gl1/walk",
  "gl2-15": "gl2/engine",
  "gl2-30": "gl2/catlim",
  "gl2c-41": "gl2/catlim",
  "gl2c-66": "gl2/prop",
  "gl3-15": "gl3/drag",
  "gl5-08": "gl5/terms",
  "gl5-09": "gl5/terms",
  "gl5-11": "gl5/terms",
  "gl5-12": "gl5/shift",
  "gl5-14": "gl5/terms",
  "gl5c-14": "gl5/speeds",
  "gl5c-18": "gl5/speeds",
  "gl9c-12": "gl9/fire",
  "gl9c-13": "gl9/kinds",
  "rc1-09": "rc1/lost",
  "rc1-10": "rc1/lost"
};
