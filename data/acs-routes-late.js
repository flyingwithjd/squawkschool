// Optional focused readings for FAA-S-ACS-6C, airplane single-engine land.
// Teaching order, independent of element indexing. Some tasks share a final
// decision set. Each set brings the student back to a different risk.
// Area X and the seaplane-only and multiengine-only tasks do not apply.
export const LATE = {
  // V • Lift and load before technique. Wind then changes the ground track.
  "PA.V.A": ["fl9/forces", "vs1/va", "fl9/fly", "fl9/risk", "fl10/scn"],
  "PA.V.B": ["fl2/turn", "fl6/point", "fl6/rect"],

  // VI • Build a prediction, check it, then decide what to do if it fails.
  "PA.VI.A": ["gl14/charts", "gl14/wind", "gl13/compass", "gl14/calc", "gl14/plan"],
  "PA.VI.B": ["gl14/vor", "gl14/gps", "gl4/radar", "gl10/rules", "gl14/scn"],
  "PA.VI.C": ["gl16/sa", "gl14/lost", "gl8/scn", "gl14/scn"],
  "PA.VI.D": ["gl14/plan", "gl14/lost", "mn1/nav", "gl14/scn"],

  // VII • The index sends slow-flight aerodynamics to the FL7 reflection.
  // GL3 shows the actual lift and induced-drag changes behind the cues.
  "PA.VII.A": ["gl3/lift", "gl3/drag", "fl3/slow", "fl3/scn"],
  "PA.VII.B": ["fl3/stall", "fl10/poweroff", "fl10/other", "fl3/scn"],
  "PA.VII.C": ["gl3/lift", "fl3/stall", "fl10/poweron", "fl10/other", "fl3/scn"],
  "PA.VII.D": ["fl3/stall", "fl3/spin", "fl10/spin", "fl10/scn"],

  // VIII • B–D have identical index entries. Use the GL13 instrument that
  // clarifies the speed target, rate lag or turn cue before trying the panel.
  "PA.VIII.A": ["gl13/alt", "fl11/cp", "fl11/man", "fl11/scn"],
  "PA.VIII.B": ["gl13/asi", "fl11/cp", "fl11/man", "fl11/t180"],
  "PA.VIII.C": ["gl13/vsi", "fl11/cp", "fl11/man", "fl11/t180"],
  "PA.VIII.D": ["gl13/turn", "fl11/cp", "fl11/man", "fl11/t180"],
  "PA.VIII.E": ["fl11/cp", "fl11/ua", "gl9/imc", "fl11/t180"],
  "PA.VIII.F": ["rc1/tech", "gl14/vor", "gl14/gps", "gl4/radar", "fl11/t180"],

  // IX • Only gl9/descent is indexed for A. The marked limits on the dial
  // and the terrain exercise give its speed and clearance decisions context.
  "PA.IX.A": ["vs1/marked", "gl9/descent", "gl9/terrain"],
  "PA.IX.B": ["em1/fly", "fl6/emer", "gl9/terrain", "gl9/help", "em1/forced", "gl9/scn"],
  "PA.IX.C": ["em1/restart", "gl9/systems", "gl9/ctrl", "gl9/door", "gl9/fire", "gl9/scn"],
  "PA.IX.D": ["gl9/kinds", "gl9/fire", "gl9/help", "gl9/terrain", "gl9/safety"],

  "PA.XI.A": ["gl15/vision", "gl15/equip", "gl15/apt", "gl15/ground", "gl15/illus", "gl15/scn"],

  // XII • The only indexed page starts at parking. AP3 shows how to tell
  // when the whole aircraft has cleared the runway on the way to parking.
  "PA.XII.A": ["ap3/hold", "fw1/sec"]
};
