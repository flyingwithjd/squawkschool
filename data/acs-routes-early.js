// FAA-S-ACS-6C, Areas I–IV, single-engine land. Each route is a focused
// pass through a task. The full element index remains in acspages.js.
export const EARLY = {
  // I. Preflight preparation
  // Compare the passenger window with the time that counts as logged night.
  "PA.I.A": ["gl1/cert", "gl11/priv", "gl17/med", "gl11/current", "gl15/def", "gl11/scn"],
  "PA.I.B": ["gl1/papers", "rg2/insp", "gl11/maint", "gl11/ad", "gl2/koel", "gl11/inop"],
  "PA.I.C": ["gl8/brief", "gl8/metar", "gl8/taf", "gl8/gfa", "gl8/adv", "gl8/scn"],
  "PA.I.D": ["gl14/charts", "gl14/xc", "gl14/wind", "gl14/calc", "gl14/plan", "gl14/fp"],
  "PA.I.E": ["gl10/chart", "gl10/classes", "gl10/eg", "gl10/wx", "gl10/sua", "gl10/other"],
  "PA.I.F": ["gl5/terms", "gl5/calc", "gl5/effects", "gl5/da", "gl5/perf", "gl5/scn"],
  // Trace the fuel, induction and instrument sources before diagnosing
  // the three problems in the systems exercise.
  "PA.I.G": ["gl1/subs", "gl2/fuel", "gl2/induct", "gl2/elec", "gl2/gyro", "gl2/scn"],
  "PA.I.H": ["ad1/fit", "gl17/alc", "gl17/hyp", "gl17/sd", "gl16/p5", "gl17/scn"],

  // II. Preflight procedures
  "PA.II.A": ["ad1/pave", "rg3/pre", "gl1/papers", "fl1/pre", "gl1/walk", "gl1/scn"],
  "PA.II.B": ["fl1/crm", "fw1/start", "gl14/gps", "gl16/auto", "gl16/sa"],
  "PA.II.C": ["fw1/start", "gl1/ground", "gl2/elec", "gl2/starting", "gl2/oilcool"],
  "PA.II.D": ["ap1/prep", "ap7/twr", "fl1/taxi", "ap4/learn", "ap3/hold", "gl4/incursion"],
  // Work from the ignition circuit to the two handbook limits. Include wake
  // in the departure briefing before trying the run-up and taxi scenarios.
  "PA.II.F": ["gl1/runup", "gl2/ignition", "mn1/chk", "wx3/wake", "fl1/run", "fl1/scn"],

  // III. Airport operations
  "PA.III.A": ["rc1/tech", "gl4/radar", "ap5/rwy", "rc1/lost", "ap6/gun", "rc1/scn"],
  "PA.III.B": ["gl4/kinds", "gl4/legs", "gl4/dir", "gl4/entry", "gl4/row", "gl4/scn"],

  // IV. Takeoffs, landings and go-arounds
  "PA.IV.A": ["wx4/da", "wx1/comp", "vs1/unmarked", "fl8/normal", "fl8/xwind", "em1/to"],
  "PA.IV.B": ["vs1/approach", "ap5/papi", "fl8/stab", "wx2/crab", "fl8/xwind", "fl8/scn"],
  // Check whether the surface matches the chart before studying technique.
  "PA.IV.C": ["gl5/runway", "fl8/normal", "gl3/left", "gl3/ge", "fl8/soft", "gl5/scn"],
  "PA.IV.D": ["gl5/runway", "vs1/approach", "fl8/stab", "fl8/xwind", "fl8/soft"],
  // Compare liftoff with obstacle clearance, then change the wind at the trees.
  "PA.IV.E": ["fl8/normal", "gl5/tochart", "vs1/unmarked", "fl8/short", "gl6/how", "fl8/scn"],
  // The 1,900 ft example distinguishes pavement, total distance and ground roll.
  // Ground effect explains why excess speed can use up the touchdown area.
  "PA.IV.F": ["gl5/perf", "gl3/ge", "fl8/stab", "fl8/xwind", "fl8/short", "fl8/scn"],
  "PA.IV.M": ["fl5/what", "fl5/risk", "fl5/fwd", "fl8/stab"],
  "PA.IV.N": ["fl8/stab", "fl4/dec", "fl4/exec", "fl4/after", "fl4/scn"]
};
