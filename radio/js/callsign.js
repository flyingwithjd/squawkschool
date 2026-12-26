// Aviation callsign, ICAO phonetics, random N-number generator, and spoken phrase formatters.
// Follows AIM 4-2-4 (aircraft call signs), 4-2-7 (phonetics), 4-2-8 (frequencies), 4-2-9 (altitudes).

export const PHONETIC = {
  A: "Alfa", B: "Bravo", C: "Charlie", D: "Delta", E: "Echo", F: "Foxtrot",
  G: "Golf", H: "Hotel", I: "India", J: "Juliett", K: "Kilo", L: "Lima",
  M: "Mike", N: "November", O: "Oscar", P: "Papa", Q: "Quebec", R: "Romeo",
  S: "Sierra", T: "Tango", U: "Uniform", V: "Victor", W: "Whiskey", X: "X-ray",
  Y: "Yankee", Z: "Zulu",
};

export const DIGITS_WORD = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Niner",
];

// Spoken TTS spelling for browser speechSynthesis (so TTS actually says "niner" and "alfa")
export const DIGITS_TTS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "niner",
];

// The model controls the preview and flight. Its first radio name is the
// default when switching aircraft. Keep older callsign choices on reload.
export const RADIO_AIRCRAFT = [
  {model:"c172", name:"Cessna 172S", names:["Skyhawk","Cessna"]},
  {model:"sr22", name:"Cirrus SR22", names:["Cirrus"]},
  {model:"pa28", name:"Piper PA-28", names:["Archer","Cherokee","Warrior"]},
  {model:"da42", name:"Diamond DA42", names:["Twin Star"]},
  {model:"sf50", name:"Cirrus Vision Jet", names:["Vision Jet"]},
  {model:"s2c", name:"Pitts S-2C", names:["Pitts"]},
];
export const AIRCRAFT_TYPES = [
  ...RADIO_AIRCRAFT.flatMap(a=>a.names.map(id=>({id,label:id,short:id,dropN:true}))),
  {id:"November",label:"November (N-number only)",short:"November",dropN:false},
];
// A pilot may introduce a Piper or Diamond by make even when the
// selected aircraft uses its model name in the example.
export const radioPrefixes=[...AIRCRAFT_TYPES.map(t=>t.id),"Piper","Diamond"];

export function radioAircraft({model,type}){
  return RADIO_AIRCRAFT.find(a=>a.model===model)
    || RADIO_AIRCRAFT.find(a=>a.names.includes(type)) || RADIO_AIRCRAFT[0];
}

export const RANDOM_TAILS = [
  "N172SP", "N738KT", "N5241G", "N914CA", "N6082E", "N247JR",
  "N831FW", "N495SL", "N316MF", "N758AV", "N642BD", "N198TX",
  "N530WP", "N804CR", "N219LH", "N472DK", "N935PA", "N681VR",
];

// No I or O in FAA N-numbers (14 CFR 47.15)
export const VALID_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

export function sanitizeTail(raw) {
  let s = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!s) return "N172SP";
  if (!s.startsWith("N") && /^\d/.test(s)) s = "N" + s;
  s = s.slice(0, 6);
  // Ensure at least N + 2 chars
  if (s.length < 3) return "N172SP";
  return s;
}

// FAA N-number formats. The one- and two-digit registrations are reserved.
export function validTail(raw){
  const id=String(raw||"").toUpperCase().trim().replace(/^N/,"");
  return /^[1-9]\d{0,4}[A-HJ-NP-Z]{0,2}$/.test(id) && id.length<=5 && !/^\d{1,2}$/.test(id);
}
export function randomTail(...exclude) {
  // 50% curated realistic flight-school tails, 50% freshly generated legal N-numbers
  if (Math.random() < 0.5) {
    const pool = RANDOM_TAILS.filter(t=>!exclude.includes(t));
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const d1 = 1 + Math.floor(Math.random() * 9);
  const d2 = Math.floor(Math.random() * 10);
  const d3 = Math.floor(Math.random() * 10);
  const l1 = VALID_LETTERS[Math.floor(Math.random() * VALID_LETTERS.length)];
  const l2 = VALID_LETTERS[Math.floor(Math.random() * VALID_LETTERS.length)];
  const twoLetters = Math.random() < 0.7;
  const candidate = twoLetters
    ? `N${d1}${d2}${d3}${l1}${l2}`
    : `N${d1}${d2}${d3}${Math.floor(Math.random() * 10)}${l1}`;
  return exclude.includes(candidate) ? RANDOM_TAILS.find(t=>!exclude.includes(t)) : candidate;
}

export function spellChar(ch, { tts = false } = {}) {
  const c = ch.toUpperCase();
  if (/\d/.test(c)) return tts ? DIGITS_TTS[+c] : DIGITS_WORD[+c];
  return PHONETIC[c] || c;
}

export function spellString(str, opts = {}) {
  return String(str || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .split("")
    .map((c) => spellChar(c, opts))
    .join(" ");
}

/**
 * Build all forms of a pilot's callsign from tail ("N172SP") + type ("Skyhawk").
 */
export function buildCallsign(tailRaw = "N172SP", typeId = "Skyhawk", airportId) {
  const tail = sanitizeTail(tailRaw);
  // "Twin Star traffic, Twin Star ..." is hard to separate by ear.
  // Use the DA42's make here without changing the saved aircraft or tail.
  const name=typeId==="Twin Star" && airportId==="KSQT"?"Diamond":typeId;
  const type = radioPrefixes.includes(name) ? name : AIRCRAFT_TYPES[0].id;
  const body = tail.startsWith("N") ? tail.slice(1) : tail;
  const shortChars = body.slice(-3); // AIM 4-2-4: last 3 alphanumeric characters

  // The registration's N is spoken as November only without a make/model.
  const fullSpoken = type+" "+spellString(body);
  const fullTts = type+" "+spellString(body, { tts: true });
  const slangSpoken = spellString(shortChars);
  const slangTts = spellString(shortChars, { tts: true });
  const abbrevSpoken = type+" "+slangSpoken;
  const abbrevTts = type+" "+slangTts;

  return {
    tail,             // "N172SP"
    body,             // "172SP"
    shortChars,       // "2SP"
    type,             // "Skyhawk"
    displayFull: type==="November" ? tail : type+" "+body,
    displayShort: type==="November" ? "N"+shortChars : type+" "+shortChars,
    fullSpoken,       // "Skyhawk One Seven Two Sierra Papa"
    fullTts,
    abbrevSpoken,     // "Skyhawk Two Sierra Papa"
    abbrevTts,
    slangSpoken,      // "Two Sierra Papa"
    slangTts,
    // Tokens for evaluator matching
    tailLower: tail.toLowerCase(),
    bodyLower: body.toLowerCase(),
    shortLower: shortChars.toLowerCase(),
    typeLower: type.toLowerCase(),
  };
}

// AIM 4-2-4. Keep the full ID when the three-character suffix would
// save nothing or could be mistaken for another aircraft on frequency.
export function canAbbreviate(callsign, traffic = []) {
  const short = callsign.shortChars;
  if (callsign.body.length <= short.length) return false;
  return !traffic.some(actor => {
    // Traffic labels include the type, e.g. "Skyhawk 509K" or "Express 412".
    const id = (actor.label || actor.call || "").toUpperCase().match(/\bN?(\d+[A-Z]{0,2})$/)?.[1];
    if (!id) return false;
    const other = id.slice(-3);
    // Avoid matching suffixes, a single changed character or a transposition.
    return [...short].filter((ch, i) => ch !== other[i]).length <= 1 ||
      [...short].sort().join("") === [...other].sort().join("");
  });
}

/**
 * Format runway number for speech ("27" -> "two seven", "09" -> "niner" or "zero niner").
 */
export function speakRunway(rwy, { slang = false } = {}) {
  const s = String(rwy).trim().toUpperCase()
    .replace(/(\d)\s*(LEFT|RIGHT|CENTER|CENTRE|[LRC])$/,(_,digit,side)=>digit+side[0]);
  if (s === "9" || s === "09") return slang ? "niner" : "niner";
  return s.split("").map((c) => {
    if (c === "L") return "left";
    if (c === "R") return "right";
    if (c === "C") return "center";
    return spellChar(c, { tts: true });
  }).join(" ");
}

/**
 * Format a VHF frequency for speech:
 * Clean: "one one niner point one"
 * Slang: "nineteen one" or "point niner" (for 121.x ground)
 */
export function speakFreq(freq, { slang = false, groundShort = false } = {}) {
  const f = String(freq).trim();
  const [mhz, khz = "0"] = f.split(".");
  if (slang && groundShort && mhz === "121") {
    return `point ${spellString(khz, { tts: true })}`;
  }
  if (slang && mhz.length === 3 && mhz.startsWith("1")) {
    const lastTwo = mhz.slice(1);
    const slangPrefix = {
      "18": "eighteen", "19": "nineteen", "20": "twenty",
      "21": "twenty-one", "22": "twenty-two", "23": "twenty-three",
      "24": "twenty-four", "25": "twenty-five", "26": "twenty-six",
    }[lastTwo];
    if (slangPrefix) {
      return `${slangPrefix} ${spellString(khz, { tts: true })}`;
    }
  }
  return `${spellString(mhz, { tts: true })} point ${spellString(khz, { tts: true })}`;
}

export function speakTaxiway(twy) {
  return PHONETIC[String(twy).toUpperCase()] || String(twy);
}

export function speakAltimeter(alt) {
  return String(alt).replace(".", "").split("").map((d) => DIGITS_TTS[+d]).join(" ");
}
