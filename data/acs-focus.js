// Original reading suggestions for active lettered topics in FAA-S-ACS-6C.
// The index covers knowledge and risk management for single-engine land.
// Preserve the FAA's letters, including the gap before oxygen (water rudders).
export const FOCUS = {};
function group(codes, rows) {
  for (const code of codes.split(" ")) {
    const prefix = "PA." + code;
    FOCUS[prefix] = rows.flatMap((row,i) => row ? [{
      code: prefix + String.fromCharCode(97+i), topic:row[0], pages:row.slice(1)
    }] : []);
  }
}
group("I.B.K1", [
  ["Aircraft documents and expiration dates", "rg2/docs", "gl1/papers"],
  ["Inspection intervals and logbooks", "rg2/insp", "gl11/maint"],
  ["Directives and safety bulletins", "gl11/ad"],
  ["Special flight permits", "gl11/ad"],
  ["Who is responsible for airworthiness?", "gl11/pic", "rg2/pic"]
]);
group("I.B.K3", [
  ["Flying with inoperative equipment", "gl11/inop", "gl2/koel"],
  ["Using an approved minimum equipment list", "gl11/inop"],
  ["Kinds of Operations Equipment List (KOEL)", "gl2/koel", "rg3/eq"],
  ["Recording and placarding a defect", "gl11/inop"]
]);
group("I.C.K2", [
  ["Airport reports and pilot observations", "gl8/metar", "gl8/pirep", "gl8/obs"],
  ["Surface charts, ceilings and visibility", "gl8/charts"],
  ["Reading a terminal forecast", "gl8/taf"],
  ["Graphical forecasts", "gl8/gfa"],
  ["Winds and temperatures aloft", "gl8/fb", "gl8/fbcalc"],
  ["Thunderstorm outlooks", "gl8/outlook"],
  ["Weather advisories in flight", "gl8/adv"]
]);
group("I.C.K3", [
  ["Air composition and stability", "gl3/atmo", "gl7/stab"],
  ["Wind, mountain waves and wind shear", "gl7/press", "gl7/local", "gl7/llws"],
  ["How air heats and cools", "gl7/circ", "gl7/stab"],
  ["Moisture and precipitation", "gl7/moist", "gl7/precip"],
  ["Air masses and fronts", "gl7/mass", "gl7/front"],
  ["Cloud formation", "gl7/cloud"],
  ["Turbulence", "gl7/local", "wx3/mech", "gl7/stab"],
  ["Storms and microbursts", "gl7/ts", "gl7/llws"],
  ["Icing and freezing levels", "gl7/ice", "gl7/precip", "gl8/adv"],
  ["Fog and mist", "gl7/fog", "gl8/metar"],
  ["Frost before flight", "gl7/fog", "gl1/walk"],
  ["Haze, smoke and reduced visibility", "gl7/precip"]
]);
group("I.C.R1", [
  ["When to divert or turn back", "gl8/scn", "gl12/how"],
  ["Setting personal weather limits", "gl16/pave", "gl12/what"],
  ["Avoiding icing and turbulence", "gl8/adv", "gl7/precip", "gl7/local"]
]);
group("I.C.R2", [
  ["Limits of cockpit weather displays", "gl8/atcwx"],
  ["Evaluating reports and forecasts", "gl8/metar", "gl8/taf", "gl8/gfa"],
  ["Finding weather updates in flight", "gl8/sources", "gl8/pirep", "gl8/atcwx"]
]);
group("I.D.K1", [["Electronic flight bags", "gl14/gps"]]);
group("I.D.K3", [
  ["Course, speed, time and climb or descent rates", "gl14/plan", "gl14/calc", "gl5/speeds"],
  ["Arrival times and UTC", "gl14/latlong", "gl14/calc"],
  ["Fuel planning and reserves", "rg3/fuel", "gl14/calc", "gl18/what"]
]);
group("I.F.K2", [
  ["Density altitude and aircraft performance", "gl5/da", "wx4/eff"],
  ["How pilot technique changes performance", "gl5/perf", "fl8/short"],
  ["Aircraft configuration and performance", "gl5/stallchart", "gl5/perf"],
  ["Runway and airport conditions", "gl5/runway"],
  ["How loading affects handling", "gl5/shift", "gl5/effects"],
  ["Computing weight and balance", "gl5/calc", "gl5/wbgraph"]
]);
group("I.G.K1", [
  ["Ailerons, elevator and rudder", "gl2/primary", "gl1/axes"],
  ["Flaps and trim", "gl2/secondary", "gl2/secctl"],
  ["Engine and propeller", "gl2/engine", "gl2/prop"],
  ["Landing gear", "gl2/airframe"],
  ["Fuel, oil and hydraulics", "gl2/fuel", "gl2/oilcool", "gl2/other"],
  ["Electrical system", "gl2/elec"],
  ["Avionics and automation", "gl14/gps", "gl2/ap", "gl16/auto"],
  ["Pressure instruments and gyros", "gl2/pitot", "gl2/gyro", "gl13/block"],
  ["Cabin heating and ventilation", "gl2/heat", "gl2/press"],
  ["Ice protection", "gl2/icing"],
  null,
  ["Oxygen equipment", "gl2/oxygen"]
]);
group("I.H.K1", [
  ["Recognizing hypoxia", "gl17/hyp", "gl17/types"],
  ["Hyperventilation", "gl17/hv"],
  ["Ear and sinus pain", "gl17/ears"],
  ["Spatial disorientation", "gl17/sd"],
  ["Motion sickness", "gl17/mot"],
  ["Carbon monoxide poisoning", "gl17/mot", "gl2/heat", "gl17/types"],
  ["Stress", "gl17/stress"],
  ["Fatigue", "gl17/stress", "gl16/hf"],
  ["Food and hydration", "gl17/dehyd"],
  ["Hypothermia", "gl17/dehyd"],
  ["Visual illusions", "gl17/opt", "gl15/illus"],
  ["Flying after scuba diving", "gl17/dcs"]
]);
group("II.A.K3", [
  ["What to inspect before flight", "gl1/walk"],
  ["Why each item matters", "fl1/pre", "gl1/walk"],
  ["Spotting defects on the walkaround", "gl1/walk", "fl1/pre", "gl1/build"],
  ["Preflight responsibilities", "gl1/papers", "rg3/pre"]
]);
group("II.D.K6", [
  ["Planning the taxi route", "ap1/prep", "ap3/hs"],
  ["Ground calls with and without a tower", "ap7/twr", "ap7/ctaf", "fl1/taxi"],
  ["Entering and crossing a runway", "gl4/incursion", "ap3/hold"],
  ["Taxi at night", "gl15/ground"],
  ["Taxi with limited visibility", "ap1/prep", "ap5/rwy"]
]);
group("II.F.K1", [
  ["Why perform the checks?", "fl1/run", "gl1/runup"],
  ["Recognizing an abnormal indication", "gl2/ignition", "fl1/run", "gl1/runup"],
  ["Ready for departure?", "fl1/run", "fl1/scn"]
]);
const conditions = [
  ["Crosswind", "fl8/xwind", "wx1/comp"],
  ["Wind shear", "wx3/shear", "gl7/llws"],
  ["Tailwind", "gl5/runway", "wx1/perf"],
  ["Wake turbulence", "wx3/wake"],
  ["Runway surface and condition", "gl5/runway", "fl8/soft"]
];
group("IV.A.R2 IV.B.R2 IV.C.R2 IV.D.R2 IV.E.R2 IV.F.R2 IV.M.R2", conditions);
group("IV.A.R3 IV.C.R3 IV.E.R3", [
  ["Rejecting a takeoff", "fl8/normal", "em1/to"],
  ["Power loss on departure", "em1/to", "fl8/normal"]
]);
group("IV.B.R3 IV.D.R3 IV.F.R3 IV.M.R3", [
  ["Deciding to go around", "fl4/dec", "fl4/exec"],
  ["Land and hold short", "ap3/lahso", "fl4/after"]
]);
group("V.A.K2", [
  ["Coordination in turns", "fl9/fly", "fl2/turn"],
  ["Overbanking", "fl9/risk"],
  ["Maneuvering speed and weight", "vs1/va", "fl9/forces"],
  ["Load factor and accelerated stalls", "fl9/forces", "gl3/load"],
  ["Turn rate and turn radius", "fl2/turn", "fl9/forces"]
]);
group("VI.A.K4", [
  ["Choosing a route", "gl14/plan", "gl14/xc"],
  ["Choosing a safe cruising altitude", "gl14/xc", "gl10/rules", "rg3/alt"],
  ["Recognizable checkpoints", "gl14/plan"]
]);
group("VI.A.K5", [
  ["Heading and groundspeed", "gl14/wind", "gl14/calc"],
  ["Wind correction", "wx2/wca", "gl14/wind"],
  ["Estimating time, speed and distance", "gl14/calc"],
  ["True airspeed and density altitude", "gl13/asi", "wx4/da"]
]);
// Start with the instrument the student uses to check this maneuver.
for (const [code, instrument, related] of [
  ["VIII.A.K1", "gl13/alt", "gl13/block"],
  ["VIII.B.K1", "gl13/asi", "gl13/block"],
  ["VIII.C.K1", "gl13/vsi", "gl13/block"],
  ["VIII.D.K1", "gl13/turn", "gl13/aihi"]
]) {
  group(code, [
    ["Instrument errors and limitations", instrument, related, "gl13/gyro"],
    ["Reading attitude", "gl13/aihi", "fl11/cp"],
    ["How the instruments work", instrument, "gl1/insts", "gl13/gyro"],
    ["Cross-check and control", "fl11/cp", "fl11/man"]
  ]);
}
group("IX.B.K2", [
  ["Glide distance at best glide speed", "em1/fly", "fl6/emer"],
  ["Best glide versus minimum sink", "fl6/emer", "gl3/drag"],
  ["Wind and gliding range", "fl6/emer", "em1/fly"]
]);
group("IX.C.K2", [
  ["Electrical faults", "em2/chg", "em2/elec"],
  ["Vacuum and gyro failures", "gl2/gyro", "gl13/gyro", "gl2/scn"],
  ["Pitot or static blockage", "gl13/block"],
  ["Loss of a flight display", "gl9/systems", "gl2/gyro"],
  ["Gear and flap problems", "gl9/gear", "gl9/ctrl"],
  ["Trim failure", "gl9/ctrl", "gl2/ap"]
]);
group("IX.D.K3", [
  ["Survival in heat or cold", "gl9/terrain", "gl17/dehyd", "gl9/safety"],
  ["Survival gear for the mountains", "gl9/terrain", "gl9/safety", "gl17/dehyd"],
  ["Overwater survival", "gl9/terrain", "rg3/eq"]
]);
