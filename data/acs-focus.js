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
  ["Aircraft documents and expiry dates", "rg2/docs", "gl1/papers"],
  ["Inspection intervals and logbooks", "rg2/insp", "gl11/maint"],
  ["Directives and safety bulletins", "gl11/ad"],
  ["Special flight permits", "gl11/ad", "gl11/inop"],
  ["Who is responsible for airworthiness?", "gl11/pic", "rg2/pic"]
]);
group("I.B.K3", [
  ["Equipment that doesn’t work", "gl11/inop"],
  ["Using a minimum equipment list", "gl11/inop"],
  ["Required equipment for this operation", "gl2/koel", "rg3/eq"],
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
  ["Air, pressure and stability", "gl7/stab", "gl3/atmo"],
  ["Wind, local effects and shear", "gl7/local", "gl7/llws"],
  ["How air heats and cools", "gl7/circ", "gl7/stab"],
  ["Moisture and precipitation", "gl7/moist", "gl7/precip"],
  ["Systems, air masses and fronts", "gl7/front", "gl7/mass"],
  ["Cloud formation", "gl7/cloud"],
  ["Turbulence", "wx3/mech", "gl7/stab"],
  ["Storms and microbursts", "gl7/ts", "gl7/llws"],
  ["Icing and freezing levels", "gl7/precip", "gl2/icing"],
  ["Fog and mist", "gl7/fog"],
  ["Frost before flight", "gl7/fog", "gl1/walk"],
  ["Haze, smoke and reduced visibility", "gl7/precip"]
]);
group("I.C.R1", [
  ["When to turn back or wait", "gl7/scn", "gl8/scn"],
  ["Setting personal weather limits", "gl12/what", "gl16/pave"],
  ["Avoiding icing and turbulence", "gl8/adv", "gl7/precip"]
]);
group("I.C.R2", [
  ["Limits of cockpit weather displays", "gl8/atcwx"],
  ["Evaluating reports and forecasts", "gl8/obs", "gl8/outlook"],
  ["Finding weather updates in flight", "gl8/pirep", "gl8/atcwx"]
]);
group("I.D.K1", [["Electronic flight bags", "gl14/gps"]]);
group("I.D.K3", [
  ["Course, speed and climb or descent time", "gl14/calc", "gl14/plan"],
  ["Arrival times and UTC", "gl14/latlong", "gl14/calc"],
  ["Fuel planning and reserves", "rg3/fuel", "gl18/what", "gl14/calc"]
]);
group("I.F.K2", [
  ["Density altitude and aircraft performance", "gl5/da", "wx4/eff"],
  ["How pilot technique changes performance", "gl5/runway", "fl8/short"],
  ["Choosing a configuration", "gl5/stallchart", "gl5/tochart"],
  ["Runway and airport conditions", "gl5/runway"],
  ["How loading affects handling", "gl5/effects"],
  ["Computing weight and balance", "gl5/calc", "gl5/wbgraph"]
]);
group("I.G.K1", [
  ["Ailerons, elevator and rudder", "gl2/primary", "gl1/axes"],
  ["Flaps and trim", "gl2/secondary", "gl2/secctl"],
  ["Engine and propeller", "gl2/engine", "gl2/prop"],
  ["Landing gear", "gl2/airframe"],
  ["Fuel, oil and hydraulics", "gl2/fuel", "gl2/oilcool", "gl2/other"],
  ["Electrical system", "gl2/elec"],
  ["Avionics and automation", "gl2/airframe", "gl16/auto"],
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
  ["Carbon monoxide", "gl2/heat", "gl17/types"],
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
  ["Signs of damage", "gl1/build", "fl1/pre"],
  ["Preflight responsibilities", "gl1/papers", "rg3/pre"]
]);
group("II.D.K6", [
  ["Planning the taxi route", "ap1/prep", "ap3/hs"],
  ["Ground calls with and without a tower", "fl1/taxi", "ap7/ctaf"],
  ["Entering and crossing a runway", "gl4/incursion", "ap3/hold"],
  ["Taxi at night", "gl15/ground"],
  ["Taxi with limited visibility", "ap1/prep"]
]);
group("II.F.K1", [
  ["Why perform the checks?", "fl1/run", "gl1/runup"],
  ["Recognizing an abnormal indication", "gl1/runup", "fl1/run"],
  ["Ready for departure?", "fl1/run"]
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
  ["Turn rate and turn radius", "fl9/forces", "fl2/turn"]
]);
group("VI.A.K4", [
  ["Choosing a route", "gl14/plan", "gl14/xc"],
  ["Cruising altitudes", "gl14/plan", "rg3/alt"],
  ["Recognizable checkpoints", "gl14/plan"]
]);
group("VI.A.K5", [
  ["Heading and groundspeed", "gl14/wind", "gl14/calc"],
  ["Wind correction", "wx2/wca", "gl14/wind"],
  ["Estimating time, speed and distance", "gl14/calc"],
  ["True airspeed and density altitude", "gl13/asi", "wx4/da"]
]);
group("VIII.A.K1 VIII.B.K1 VIII.C.K1 VIII.D.K1", [
  ["Instrument errors and limitations", "gl13/block", "gl13/gyro"],
  ["Reading attitude", "gl13/aihi", "fl11/cp"],
  ["How the instruments work", "gl1/insts", "gl13/gyro"],
  ["Cross-check and control", "fl11/cp", "fl11/man"]
]);
group("IX.B.K2", [
  ["Glide distance", "em1/fly", "gl9/eft"],
  ["Best glide versus minimum sink", "fl6/emer"],
  ["Wind and gliding range", "fl6/emer", "gl9/eft"]
]);
group("IX.C.K2", [
  ["Electrical faults", "em2/chg", "em2/elec"],
  ["Vacuum and gyro failures", "gl13/gyro", "gl9/systems"],
  ["Pitot or static blockage", "gl13/block"],
  ["Loss of a flight display", "gl9/systems"],
  ["Gear and flap problems", "gl9/gear"],
  ["Trim problems", "gl9/ctrl"]
]);
group("IX.D.K3", [
  ["Survival in heat or cold", "gl9/terrain"],
  ["Mountain terrain", "gl9/terrain"],
  ["Overwater survival", "gl9/terrain"]
]);
