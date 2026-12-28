// Optional focused readings for FAA-S-ACS-6C, airplane single-engine land.
// Teaching order, independent of element indexing. Some tasks share a final
// decision set. Each set brings the student back to a different risk.
// Area X and the seaplane-only and multiengine-only tasks do not apply.
export const LATE = {
  // V • Apply the same wind correction ideas to the airport traffic pattern.
  "PA.V.A": ["fl9/forces", "vs1/va", "fl9/fly", "fl9/risk", "fl10/scn"],
  "PA.V.B": ["fl2/turn", "fl6/point", "fl6/rect", "wx2/pat"],

  // VI • Build a prediction, check it, then decide what to do if it fails.
  "PA.VI.A": ["gl14/charts", "gl5/cruise", "gl14/wind", "gl13/compass", "gl14/calc", "gl14/plan"],
  "PA.VI.B": ["gl14/vor", "gl14/gps", "gl4/radar", "gl10/rules", "gl14/scn"],
  // Keep the two halves of the diversion together. A route over a ridge,
  // gusts and a delay each change which airport the learner can use.
  "PA.VI.C": ["gl16/sa", "gl14/lost", "gl8/scn", "gl14/scn", "gl19/what", "gl19/how"],
  "PA.VI.D": ["gl14/plan", "gl14/lost", "mn1/nav", "gl9/help", "gl14/scn"],

  // VII • Compare pitch with flight path, then add yaw and load.
  "PA.VII.A": ["gl3/lift", "gl3/drag", "fl3/slow", "fl3/scn"],
  "PA.VII.B": ["gl3/lift", "fl3/stall", "fl10/poweroff", "fl10/other", "fl3/scn"],
  "PA.VII.C": ["gl3/lift", "gl3/left", "fl3/stall", "fl10/poweron", "fl10/other", "fl3/scn"],
  "PA.VII.D": ["fl3/stall", "fl10/other", "fl3/spin", "fl10/spin", "fl10/scn"],

  // VIII • Choose the instrument and flight principle that explain the cue
  // in each maneuver. FL11 then shows how to cross-check the indications.
  "PA.VIII.A": ["gl13/alt", "gl13/aihi", "fl11/cp", "fl11/man", "fl11/scn"],
  "PA.VIII.B": ["gl3/climb", "gl13/asi", "fl11/cp", "fl11/man", "fl11/t180"],
  "PA.VIII.C": ["fl2/climb", "gl13/vsi", "fl11/cp", "fl11/man", "fl11/t180"],
  "PA.VIII.D": ["gl13/turn", "fl11/cp", "fl11/man", "fl11/t180"],
  "PA.VIII.E": ["gl17/sd", "fl11/cp", "fl11/ua", "gl9/imc", "fl11/t180"],
  "PA.VIII.F": ["rc1/tech", "gl14/vor", "gl14/gps", "gl4/radar", "gl9/help", "fl11/t180"],

  // IX • Check configuration, speed limits and room to recover. The landing
  // site exercise adds obstacles and terrain to the descent briefing.
  "PA.IX.A": ["vs1/marked", "vs1/va", "gl9/descent", "gl9/terrain"],
  "PA.IX.B": ["em1/fly", "fl6/emer", "gl9/terrain", "gl9/help", "em1/forced", "gl9/scn"],
  "PA.IX.C": ["em1/restart", "gl9/systems", "gl9/ctrl", "gl9/door", "gl9/fire", "gl9/scn"],
  "PA.IX.D": ["gl9/kinds", "gl9/fire", "gl9/help", "gl9/terrain", "gl17/dehyd", "gl9/safety"],

  "PA.XI.A": ["gl15/vision", "gl15/equip", "gl15/apt", "gl15/ground", "gl15/illus", "gl15/scn"],

  // XII • Follow the airplane from runway exit to shutdown and postflight.
  "PA.XII.A": ["ap3/hold", "gl1/runup", "fw1/sec"]
};
