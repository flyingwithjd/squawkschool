// Explicit page order per lesson (page ids). Links use stable page IDs (/lesson/<id>/<page>).
// Questions attach to pages by id (data/qsec.js), so reordering never touches question ids or saved progress (ppg.v1).
// Lessons not listed keep the base + supplement merge order.
export const PAGE_ORDER = {
  gl1: ["parts", "c172", "axes", "aero", "subs", "engine", "build", "insts", "handprop", "walk", "ground", "wind", "runup", "poh", "papers", "cert", "begin", "certs", "scn"],
  gl2: ["primary", "secondary", "secctl", "engine", "ignition", "starting", "induct", "mixture", "combust", "oilcool", "prop", "fuel", "fuellim", "refuel", "elec", "pitot", "gyro", "airframe", "heat", "icing", "ap", "limits", "catlim", "koel", "oxygen", "press", "other", "scn"],
  vs1: ["dial", "marked", "unmarked", "va", "approach", "table"],
  gl3: ["forces", "newton", "lift", "drag", "climb", "vortex", "load", "left", "stab", "plan", "ge", "atmo", "scn"],
  rc1: ["phon", "call", "tech", "lost", "scn"],
  gl4: ["legs", "dir", "entry", "see", "row", "tower", "incursion", "radar", "kinds", "scn"],
  gl5: ["terms", "calc", "wbgraph", "shift", "effects", "da", "perf", "runway", "tochart", "speeds", "cruise", "stallchart", "scn"],
  gl7: ["circ", "press", "local", "stab", "moist", "cloud", "fog", "precip", "mass", "front", "ts", "ice", "llws", "scn"],
  gl8: ["sources", "metar", "codes", "taf", "catgame", "fb", "fbcalc", "pirep", "adv", "gfa", "charts", "outlook", "obs", "atcwx", "brief", "self", "scn"],
  gl10: ["overview", "classes", "eg", "chart", "wx", "rules", "sua", "other", "scn"],
  gl11: ["system", "course", "exp", "pic", "presolo", "maint", "ad", "inop", "priv", "current", "log", "ntsb", "asrs", "scn"],
  gl13: ["asi", "alt", "vsi", "block", "gyro", "turn", "compass", "aihi", "oat", "scn"],
  gl14: ["charts", "latlong", "plotter", "wind", "e6b", "calc", "plan", "xc", "fp", "vor", "fix", "gps", "gpsuse", "lost", "scn"],
  gl15: ["vision", "illus", "poslights", "apt", "def", "equip", "prep", "route", "ground", "climb", "land", "emerg", "scn"],
  gl17: ["hyp", "types", "hv", "ears", "sd", "opt", "eyes", "mot", "stress", "dehyd", "alc", "dcs", "med", "classes", "scn"],
  gl16: ["why", "mins", "risk", "frat", "pave", "three", "decide", "att", "pit", "p5", "hf", "sa", "work", "auto", "scn"],
  rg3: ["eq", "pre", "fuel", "alc", "alt", "ops", "scn"],
  ap7: ["ctaf", "rwy", "entry", "twr", "arrive"],
  fl2: ["att", "turn", "climb", "energy"],
  fl8: ["normal", "stab", "xwind", "faults", "short", "soft", "scn"],
  em1: ["fly", "to", "restart", "forced", "pattern"],
  gl9: ["kinds", "safety", "terrain", "eft", "partial", "descent", "fire", "ctrl", "gear", "systems", "door", "imc", "help", "scn"],
};
