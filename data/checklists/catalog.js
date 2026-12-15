// Index only. Instructions, practice scenarios and illustrations load on demand.
// The normal path has no emergency, short-field or go-around step.
export const phases = [
  ["Departure", ["walk", "bstart", "start", "taxi", "runup", "takeoff"]],
  ["En route", ["climb", "cruise", "descent"]],
  ["Arrival", ["preland", "landing", "afterland", "secure"]]
];
export const alternatives = [
  ["Other procedures", ["shortto", "shortland", "goaround", "handprop"]]
];
export const abnormal = [
  ["Engine failure", ["efroll", "efafter", "efrestart"]],
  ["Unplanned landings", ["efforced", "precaution", "ditching"]],
  ["Fire", ["startfire", "efire", "elfire", "cabinfire", "wingfire"]],
  ["Weather & equipment", ["ice", "static", "flatmain", "flatnose", "highcharge", "lowvolts"]]
];
const entry = (title, hint, lesson, tags = "") => ({ title, hint, lesson, tags });
export const book = {
  walk: entry("Preflight walk-around", "Cabin, tail, right wing, nose, left wing", "gl1/walk",
    "inspection pitot static paperwork documents arow lights tiedowns locks fuel samples sumps drain dipstick oil tire brakes propeller rudder aileron wing flap vent empennage"),
  bstart: entry("Before start", "Passengers, cockpit and fuel", "fw1/start", "briefing seats brakes breakers shutoff"),
  start: entry("Engine start", "Cold or warm, on battery power", "gl1/ground", "ignition mixture prime pump avionics oil pressure"),
  taxi: entry("Taxi", "Clearance, brakes and wind controls", "gl1/wind", "hold short airport diagram steer wind crossing"),
  runup: entry("Before takeoff", "Run-up and departure checks", "gl1/runup", "runup magnetos free correct controls instruments trim briefing CIGARS"),
  takeoff: entry("Normal takeoff", "Power, rotation and climb-out", null, "rotate departure flaps speed"),
  climb: entry("En route climb", "Airspeed, power and mixture", null, "enroute mixture lean"),
  cruise: entry("Cruise", "Power, trim and leaning", null, "mixture fuel navigation"),
  descent: entry("Descent", "Power and arrival setup", null, "altimeter flaps fuel"),
  preland: entry("Before landing", "Cabin, fuel and the GUMPS check", "fl8/stab", "belts gear undercarriage gas prop mixture"),
  landing: entry("Normal landing", "Final, touchdown and rollout", "fl8/stab", "approach flaps flare speed toe brakes"),
  goaround: entry("Go-around", "Balked landing with full flaps", "fl8/stab", "climb goaround"),
  afterland: entry("After landing", "Clear the runway and taxi in", "gl1/runup", "hold short flaps"),
  secure: entry("Shutdown & securing", "Engine, electrical system and tie-down", "fw1/sec", "parking mixture lock postflight"),
  shortto: entry("Short-field takeoff", "Clear an obstacle on departure", null, "shortfield climb performance"),
  shortland: entry("Short-field landing", "Final speed and braking", null, "shortfield performance"),
  handprop: entry("Hand propping", "Instructor-led safety discussion", "gl1/handprop"),
  efroll: entry("Engine failure on takeoff roll", "Stop on the ground", "em1/to", "abort reject"),
  efafter: entry("Engine failure after takeoff", "Immediate loss of power", "em1/to"),
  efrestart: entry("Engine failure in flight", "Glide, field and possible restart", "em1/restart"),
  efforced: entry("Landing without power", "Forced landing", "em1/forced", "emergency engine failure"),
  precaution: entry("Precautionary landing", "Engine power available"),
  ditching: entry("Ditching", "Water landing and evacuation"),
  startfire: entry("Fire during start", "Engine starts or fails to start", "em2/eng"),
  efire: entry("Engine fire in flight", "Isolate fuel and land without power", "em2/eng"),
  elfire: entry("Electrical fire", "Smoke in flight and isolation", "em2/elec"),
  cabinfire: entry("Cabin fire", "Ventilation and landing"),
  wingfire: entry("Wing fire", "Remove electrical sources"),
  ice: entry("Inadvertent icing", "Exit icing conditions", null, "ice weather encounter"),
  static: entry("Blocked static source", "Alternate air and calibration", null, "blockage pitot"),
  flatmain: entry("Flat main tire", "Directional control on rollout"),
  flatnose: entry("Flat nose tire", "Elevator through rollout"),
  highcharge: entry("Excessive charging", "Ammeter and alternator", null, "electrical power supply"),
  lowvolts: entry("Low voltage", "Indication and recurrence", null, "electrical alternator low volts discharge")
};
export const normalPath = phases.flatMap(([, ids]) => ids);
export const emergencies = abnormal.flatMap(([, ids]) => ids);
export const nextPhase = id => ({
  goaround:"climb", shortto:"climb", shortland:"afterland"
})[id] || (normalPath.includes(id) ? normalPath[normalPath.indexOf(id) + 1] ?? null : null);
export const drills = {
  bstart:"bstart", start:"start", runup:"runup", takeoff:"takeoff", climb:"climb", cruise:"cruise",
  descent:"descent", preland:"preland", landing:"landing", afterland:"afterland", secure:"secure", goaround:"goaround",
  efroll:"roll", efafter:"after", efrestart:"restart", efforced:"forced", efire:"efire", elfire:"elfire"
};
export const edition = {
  r: { name:"Round gauges", manual:"172SIM, Rev. 5", url:"https://www.flykentucky.com/wp-content/uploads/2023/10/Cessna-172S-POH.pdf" },
  g: { name:"G1000", manual:"172SPHBUS-04", url:"https://www.mfu-pilotenclub.at/wp-content/uploads/2026/01/dcl-poh.pdf" }
};
export const afh = "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/airplane_handbook";
export const gumpsRef = "https://www.faa.gov/sites/faa.gov/files/2022-01/NovDec2009.pdf#page=24";

// A separate checklist for each mutually exclusive scenario. The first
// entry is the default. A later branch must never inherit checked lines.
export const scenarios = {
  start:[["cold","Cold"],["warm","Warm"]],
  efafter:[["clean","Flaps up"],["extended","Flaps 10°"]],
  efrestart:[["turning","Windmilling"],["stopped","Prop stopped"]],
  ditching:[["powered","Power available"],["glide","No power"]],
  startfire:[["nostart","Fails to start"],["catches","Engine starts"]],
  elfire:[["isolated","Power stays off"],["needed","Power essential"]],
  lowvolts:[["airborne","In flight"],["taxi","Low RPM on taxi"]]
};
