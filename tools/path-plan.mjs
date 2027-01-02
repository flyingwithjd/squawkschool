// Checkpoint groups and preferred guided questions for tools/build-path.mjs.
export const PACE = {
  gl1: {"blocks": [["c172", "Find your airplane", 3], ["aero", "Predict what moves", 3], ["build", "Look inside the airframe", 1], ["ground", "Spot a discrepancy", 2], ["poh", "Prepare to depart", 1], ["*", "Make the call", 2]]},
  fw1: {"count": 4},
  fl1: {"count": 4},
  gl2: {"blocks": [["secctl", "Trace the controls", 3], ["starting", "Get the engine running", 1], ["oilcool", "Keep it running smoothly", 2], ["refuel", "Follow the propeller and fuel", 2], ["gyro", "Cross-check the instruments", 3], ["icing", "Check the airframe", 1], ["koel", "Know the limits", 1], ["*", "Beyond the trainer", 2]]},
  vs1: {"count": 5},
  gl3: {"blocks": [["lift", "Predict the forces", 3], ["load", "Follow a turn", 3], ["plan", "Explore stability", 2], ["*", "Explain what changed", 1]]},
  fl2: {"count": 5},
  fl3: {"count": 6},
  gl4: {"blocks": [["row", "Join the traffic flow", 3], ["*", "Work the airport", 3]]},
  ap1: {"count": 1},
  ap2: {"count": 2},
  ap3: {"count": 3},
  ap4: {"count": 2},
  ap5: {"count": 1},
  ap6: {"count": 2},
  ap7: {"count": 3},
  rc1: {"count": 3},
  wx1: {"count": 3},
  wx2: {"count": 3},
  wx3: {"count": 4},
  fl4: {"count": 4},
  fl5: {"count": 3},
  fl6: {"count": 3},
  wx4: {"count": 3},
  gl5: {"blocks": [["effects", "Place the load", 4], ["tochart", "Measure the margin", 4], ["*", "Plan the climb and cruise", 4]]},
  gl6: {"count": 3, "minutes": 15},
  fl7: {"count": 2, "minutes": 10},
  gl7: {"blocks": [["local", "Trace the wind", 5], ["cloud", "Build a cloud", 5], ["mass", "Forecast visibility", 5], ["*", "Look for change", 5]]},
  gl8: {"blocks": [["catgame", "Read the reports", 5], ["pirep", "Build a briefing", 5], ["outlook", "Trace the hazards", 5], ["*", "Challenge the plan", 5]]},
  gl10: {"blocks": [["classes", "Identify the service", 3], ["chart", "Read the shelves", 3], ["wx", "Compare weather minima", 4], ["*", "Choose a route", 6]]},
  gl11: {"blocks": [["presolo", "Know the rules", 3], ["inop", "Verify the airplane", 3], ["*", "Verify the pilot", 3]]},
  rg1: {"count": 4},
  rg2: {"count": 4},
  rg3: {"count": 3},
  gl9: {"blocks": [["partial", "Protect the flight path", 3], ["gear", "Sort the symptoms", 3], ["*", "Ask for help", 4]]},
  em1: {"count": 5},
  em2: {"count": 5},
  fl8: {"count": 6},
  fl9: {"count": 4},
  fl10: {"count": 5},
  gl12: {"count": 5, "minutes": 20},
  gl13: {"blocks": [["block", "Follow air pressure", 5], ["aihi", "Find an independent cue", 4], ["*", "Rebuild the scan", 5]]},
  fl11: {"count": 6},
  gl14: {"blocks": [["e6b", "Sketch the route", 5], ["fp", "Build a flight log", 5], ["gpsuse", "Cross-check position", 5], ["*", "Replan en route", 5]]},
  gl15: {"blocks": [["poslights", "Adapt to darkness", 5], ["equip", "Check the clocks", 5], ["climb", "Build a departure plan", 5], ["*", "Reassess the landing", 5]]},
  gl17: {"blocks": [["ears", "Recognize a symptom", 5], ["mot", "Test the senses", 5], ["alc", "Check fitness to fly", 5], ["*", "Confirm eligibility", 5]]},
  gl16: {"blocks": [["three", "Set a decision point", 4], ["pit", "Recognize the pressure", 4], ["*", "Explain a change of plan", 4]]},
  ad1: {"count": 4},
  ad2: {"count": 4},
  mn1: {"blocks": [["adm", "Recall the essentials", 4], ["*", "Verify the sequence", 4]]},
  gl18: {"count": 12, "minutes": 25},
  gl19: {"count": 0, "minutes": 25},
};
// Core topics that should appear on a first pass. Each needs a comparison in data/application or a cmp in data/revisions.
export const PREFER = [
  "gl16n-01", "gl16n-06", "fl2n-01", "gl14n-31", "ap7n-01", "gl15n-01", "gl17n-01", "fl8n-01",
  "em1n-01", "gl9n-01", "gl14n-03", "gl14n-06", "gl14n-09", "gl11n-01", "gl11n-07", "rg3n-01",
  "gl14n-21", "gl1n-01", "gl7n-01", "gl8n-01", "gl8n-06", "gl5v-01", "gl5c-09", "ap5-18",
  "ap5m-01", "ap7t-02", "wx2-19", "wx3-09", "wx3v-01", "gl18-13", "gl17-22", "gl17c-21",
  "em1-16", "gl14c-30", "rg1v-01", "gl1x-20", "gl2-15", "gl8-20", "gl7v-01", "gl8c-11",
  "gl8x-15", "gl7-21", "gl2-02", "gl2c-57", "gl2c-11", "gl2-12", "gl10-36", "gl10-37",
  "gl10-38", "gl10v-01", "gl10-22", "rg3-17", "rg3-11", "rg3-13", "gl4-16", "gl4t-05",
  "gl4x-06", "gl14p-16", "gl14-39", "gl15-04", "gl8t-08", "gl9-36", "gl9-44", "rc1-15",
  "gl11r-07", "rg2-11", "wx3v-01", "fl11v-01", "fl6v-01",
];
// Questions moved to another page: id -> previous page.
export const MOVED = {
 "gl14c-30": "gl14/gps",
 "gl7-30": "gl7/ts",
 "gl7t-11": "gl7/ts"
};
// Guided questions from the previous edition, kept in their old order where they still fit.
export const PRIOR = ["gl1-02", "gl1t-01", "gl1-16", "gl1-21", "gl1-22", "gl1x-19", "gl1x-61", "gl1x-13", "gl1c-15", "gl1x-69", "gl1t-04", "gl1t-05", "fw1m-01", "fw1-01", "fw1-02", "fw1-14", "fl1-01", "fl1-14", "fl1-05", "fl1-10", "gl2-01", "gl2-05", "gl2c-02", "gl2-10", "gl2-14", "gl2-13", "gl2x-01", "gl2-16", "gl2-19", "gl2-22", "gl2-26", "gl2c-123", "gl2c-05", "gl2-29", "gl2c-109", "vs1-09", "vs1-03", "vs1-12", "vs1-19", "vs1-17", "gl3-01", "gl3-04", "gl3x-05", "gl3-08", "gl3-14", "gl3x-08", "gl3-18", "gl3-23", "gl3-27", "fl2-04", "fl2-03", "fl2-05", "fl2-06", "fl2-10", "fl3-01", "fl3-05", "fl3-07", "fl3-09", "fl3-13", "fl3-14", "gl4-13", "gl4-26", "gl4-22", "gl4x-13", "ap1-01", "ap2-05", "fg48-1", "ap3-01", "ap3-07", "fg64-1", "ap4-02", "fg65-1", "ap5-01", "fg49-2", "ap6-15", "ap7-04", "ap7-11", "rc1-02", "rc1-13", "rc1-16", "fg36-1", "wx1-06", "wx1-09", "wx2-01", "wx2-05", "wx2-09", "wx3-01", "wx3-06", "wx3-09", "wx3-02", "fl4-13", "fw1-12", "fl4-12", "fl4-09", "fl5-01", "fl5-03", "fl5-09", "fl6-02", "fl6-14", "fl6-09", "wx4-04", "wx4-06", "wx4-17", "gl5-02", "fg32-1", "fg34-1", "gl5-15", "gl5-19", "fg08-2", "gl5x-01", "gl5x-11", "fg40-2", "fg37-1", "fg38-2", "gl5p-10", "gl6-13", "gl6-07", "gl6-01", "fl7-01", "fl7-02", "gl7x-01", "gl7-01", "gl7-05", "gl7x-06", "gl7x-07", "gl7p-03", "gl7-10", "gl7-11", "gl7-12", "gl7-19", "gl7-15", "gl7-16", "gl7x-13", "gl7x-15", "gl7-17", "gl7-23", "gl7-28", "gl7-29", "gl7x-08", "gl2c-91", "gl8-05", "fg12-1", "gl8-14", "fg15-2", "gl8p-08", "gl8p-04", "gl8x-01", "gl8-01", "gl8-29", "gl8x-09", "gl8p-13", "gl8-24", "gl8-25", "gl8p-16", "gl8x-03", "gl8c-26", "gl8-30", "gl8c-14", "gl8-16", "gl10-01", "gl10-05", "gl10-06", "gl10-11", "gl10-10", "gl10-12", "fg26-1", "fg21-1", "fg23-1", "gl10p-02", "gl10-17", "gl10-21", "gl10-19", "gl10-23", "ap3r-01", "gl10-24", "fg20-3", "gl10-32", "gl10-03", "gl10-15", "gl11-07", "gl11-12", "gl11-22", "gl11-27", "gl11r-10", "gl11-01", "gl11-34", "gl11r-01", "gl11r-05", "gl1-25", "rg1-07", "rg1-12", "rg1-19", "rg2-02", "rg2-03", "rg2-07", "rg2-08", "gl2c-45", "rg3-20", "rg3-06", "gl9-01", "gl9-05", "gl9-14", "gl9-18", "gl9-21", "gl9-27", "gl2x-10", "gl9-38", "gl9-39", "gl9-42", "fl6-10", "em1-01", "em1-03", "em1-18", "em1-14", "gl2c-60", "em2-01", "em2-05", "em2-09", "em2-21", "fw1-07", "fl8-01", "fl8-03", "fl8-06", "fl8-09", "fl8-11", "fl9-01", "fl9-04", "fl9-07", "fl9-02", "fl10-01", "fl10-05", "fl10-06", "fl10-07", "fl10-09", "gl12-02", "gl12-04", "gl12-07", "gl12-13", "gl12-11", "gl13-01", "gl13-07", "gl13-15", "gl13-18", "gl13-21", "gl13-24", "gl13-30", "gl13-32", "gl13-34", "gl1x-05", "gl13-35", "gl13-36", "gl13-40", "gl13-03", "fl11-01", "fl11-02", "fl11-04", "fl11-06", "fl11-08", "fl11-07", "fg22-2", "gl14-02", "gl14-06", "gl14-07", "gl14-10", "gl14p-01", "gl14p-02", "gl14-17", "gl14-20", "gl14-16", "gl14-24", "gl14-25", "gl14-26", "gl14-34", "gl14-35", "fg35-1", "gl14p-20", "gl14r-8", "gl14-36", "gl14p-23", "gl15-06", "gl15-07", "gl15-12", "gl15-13", "gl15-21", "gl15-24", "gl15-01", "gl15-02", "gl15-17", "gl15-26", "gl15-29", "gl15-30", "gl15-32", "gl15-33", "gl15-34", "ap5-11", "gl15-37", "gl15-08", "gl15-39", "gl15-40", "gl17-13", "gl17-17", "gl17-19", "gl17-23", "gl17-25", "gl17-28", "gl17-32", "gl17-46", "gl17-36", "gl17-29", "gl17-39", "gl17-41", "gl17-07", "gl17-08", "gl17-12", "gl2c-98", "gl17-44", "gl17-01", "gl17-05", "gl17-03", "gl16-01", "gl16-05", "gl16-10", "gl16-13", "gl16-17", "gl16-20", "gl16-24", "gl16-28", "gl16-31", "gl16-34", "gl16-42", "gl16-41", "ad1-02", "ad1-04", "ad1-06", "ad1-12", "ad2-14", "ad2-08", "ad2-11", "ad2-20", "mn1-13", "mn1-07", "mn1-06", "mn1-08", "mn1-25", "mn1-27", "mn1-29", "mn1-31", "gl18-01", "gl18-02", "gl18-03", "gl18-04", "gl18-05", "gl18-06", "gl18-07", "gl18-08", "gl18-09", "gl18-10", "gl18-11", "gl18-12"];
// Practice home overrides for REVISIT. Listing an id under its own unit brings it back.
export const REHOME = {
 "gl2": [
  "gl2c-11"
 ]
};
