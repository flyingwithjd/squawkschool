// Offline recording list for the default school and practice runways.
// Include each station as it operates in the scenario. A different
// runway or an after-hours AWOS can change the recording at one airport.
// Use complete sentence boundaries to keep related instructions together.
import {ATIS_LETTERS, createAirport} from "../radio/data/airports.js";
import {buildAwosBroadcast} from "../radio/data/missions.js";
import {towerAtis} from "../radio/data/regional.js";
import {runwayPlan} from "../radio/data/runways.js";
import {course, practiceCases} from "../radio/data/school.js";

export function weatherCalls() {
  const seen = new Set();
  const calls = new Map();
  for (const meta of [...course, ...practiceCases]) {
    const {airportId,departureRunway,lahso}=meta;
    const config=meta.runways || {crosswindBank:meta.crosswindBank};
    const {crosswindBank}=config;
    const key = JSON.stringify([airportId, config, departureRunway, lahso]);
    if (seen.has(key)) continue;
    seen.add(key);
    const airport = createAirport(airportId, config);
    const plan = runwayPlan(airportId, config);
    const towered = airport.type === "towered";
    const {dir, speed} = airport.defaultWind;
    const base = {
      observedUTC: "1853", windDir: dir, windSpd: speed, temp: 16, dew: 4,
      altimeter: "29.92", atisWord: ATIS_LETTERS[0].word, departureRunway, lahso
    };

    function collect(changes) {
      const weather = {...base, ...changes};
      const msg = towered
        ? plan.scenario(towerAtis(weather, airport.name, crosswindBank)).broadcast
        : buildAwosBroadcast(airport, weather);
      const parts = (msg.tts || msg.text).split(/ (?=Wind |Temperature |Altimeter |Visual approaches )/);
      if (parts.length !== (towered ? 5 : 4)) throw Error("Unexpected weather format for " + airportId);
      for (const text of parts) calls.set(msg.role + "|" + text, {text, role: msg.role});
    }

    // Mirror randomWeather in airports.js. Each group varies independently,
    // so a single sweep per group suffices without generating the product.
    if (towered) for (const {word} of ATIS_LETTERS) collect({atisWord: word});
    for (const windDir of [dir - 10, dir, dir + 10]) {
      for (let windSpd = speed; windSpd < speed + 5; windSpd++) collect({windDir, windSpd});
    }
    for (let temp = 16; temp <= 23; temp++) {
      for (let dew = 4; dew <= 9; dew++) collect({temp, dew});
    }
    for (let n = 2992; n <= 3019; n++) collect({altimeter: (n / 100).toFixed(2)});
  }
  return [...calls.values()];
}
