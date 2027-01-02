// Checkpoint groups and preferred guided questions for tools/build-path.mjs.
export const PACE = {
  gl1: {"blocks": [["aero", "Find your airplane"], ["insts", "Look inside the airplane"], ["ground", "Preflight and start"], ["*", "Taxi, papers and certificates"]]},
  gl2: {"blocks": [["secctl", "Controls"], ["starting", "Start the engine"], ["oilcool", "Air, fuel and cooling"], ["refuel", "Propeller and fuel"], ["gyro", "Electrical and instruments"], ["ap", "Airframe and cabin"], ["koel", "Limits and equipment"], ["*", "Beyond the trainer"]]},
  gl3: {"blocks": [["lift", "Forces and lift"], ["vortex", "Drag and climbs"], ["left", "Turns and tendencies"], ["*", "Stability and the atmosphere"]]},
  gl4: {"blocks": [["entry", "The traffic pattern"], ["tower", "Sharing the sky"], ["*", "Runways and airport data"]]},
  gl5: {"blocks": [["wbgraph", "Weight and balance"], ["da", "Effects of loading and air"], ["tochart", "Takeoff and landing distance"], ["*", "Climb and cruise"]]},
  gl7: {"blocks": [["local", "Pressure and wind"], ["cloud", "Moisture and clouds"], ["front", "Fog, fronts and precipitation"], ["*", "Storms and shear"]]},
  gl8: {"blocks": [["catgame", "Observations and forecasts"], ["adv", "Winds, reports and advisories"], ["outlook", "Weather maps"], ["*", "Build the brief"]]},
  gl10: {"blocks": [["eg", "Airspace classes"], ["wx", "Charts and weather minimums"], ["*", "Rules and special airspace"]]},
  gl11: {"blocks": [["presolo", "The rule book and the pilot in command"], ["inop", "Maintenance and equipment"], ["*", "Privileges and reporting"]]},
  gl9: {"blocks": [["eft", "Emergency landings"], ["gear", "Fires and failures"], ["*", "Getting help"]]},
  gl13: {"blocks": [["block", "Pitot-static instruments"], ["turn", "Gyros"], ["*", "Heading and checks"]]},
  gl14: {"blocks": [["wind", "Charts and wind"], ["xc", "Plan the flight"], ["*", "Radio navigation and getting found"]]},
  gl15: {"blocks": [["apt", "Seeing at night"], ["prep", "Rules and preparation"], ["*", "Flying at night"]]},
  gl17: {"blocks": [["ears", "Oxygen and pressure"], ["mot", "Senses and the cabin"], ["*", "Fitness to fly"]]},
  gl16: {"blocks": [["three", "Assessing risk"], ["pit", "Decisions and traps"], ["*", "Managing the flight"]]},
};
// Core topics that should appear on a first pass. Each needs a comparison in data/application or a cmp in data/lessons/rev.
export const PREFER = [
  "gl2-02", "gl2c-57", "gl2c-11", "gl2-12", "gl10-36", "gl10-37", "gl10-38", "gl10k-01",
  "gl10-22", "rg3-17", "rg3-11", "rg3-13", "gl4-16", "gl4t-05", "gl4x-06", "gl14p-16",
  "gl14-39", "gl15-04", "gl8t-08", "gl9-36", "gl9-44", "rc1-15", "gl11r-07", "rg2-11",
  "wx3k-01", "fl11k-01", "fl6k-01",
];
// Questions moved to another page: id -> previous page.
export const MOVED = {};
