// Aviation Radio Evaluator & Web Speech Recognition Wrapper.
// Understands ICAO phonetics, spoken numbers & altitudes ("three thousand five hundred", "thirty-five hundred"),
// real-world slang ("nineteen one", "point niner", "wilco"), mandatory readbacks (AIM 4-4-7),
// and returns a full item-by-item checklist for crisp retryable feedback.

import {stationHesitation,matchFieldName,matchRadioPhrases,startsRadioPhrase,linksManeuver,WORD_TO_DIGIT,COMPOUND_NUMS} from "./radio-lexicon.js?v=b64da88581";
import {altitudeWords, altitudeCoach} from "./altitude-coach.js?v=b64da88581";
import {requestedPart} from "./clarifications.js?v=b64da88581";
import {departureBearing,departureChecks} from "./departure.js?v=b64da88581";
import {patternHeights,pilotPhrases, pilotMeaning, landingIntent, trafficStatus, namedTraffic, conflictingReadback, positions, callOrderTip, patternEntry} from "./pilot-meaning.js?v=b64da88581";
import { radioPrefixes, RADIO_AIRCRAFT, DIGITS_TTS, PHONETIC, canAbbreviate, speakRunway, spellString } from "./callsign.js?v=b64da88581";

const aircraftNames=[...radioPrefixes.map(t=>t.toLowerCase()),"bonanza"].join("|");
const aircraftPrefix=new RegExp("\\b(?:"+aircraftNames+")\\b");
const joinedPrefix=new RegExp("\\b("+aircraftNames+"|sky hawk|nov)(?=\\d)","gi");
const livePrefix="(?:"+aircraftNames+"|sky hawk|nov|n)";
const idNumber="(?:\\d{1,5}|"+[...Object.keys(WORD_TO_DIGIT),...Object.keys(COMPOUND_NUMS)].join("|")+")";
const idNM=new RegExp("\\b("+livePrefix+"\\s*\\d{1,3})nm\\b","gi");
const idLetters=new RegExp("\\b("+livePrefix+"\\s*"+idNumber+"(?:\\s+"+idNumber+"){0,4})"+
  "\\s+([a-hj-np-z])(?:\\s+([a-hj-np-z]))?\\b(?![-\\s]ray\\b)","gi");
const initialType=new RegExp("(?:^|\\b(?:tower|ground|approach|departure|traffic) )("+aircraftNames+")$");
const finalType=new RegExp("(?:^| )("+aircraftNames+")$");
const aircraftRegistration=new RegExp(aircraftPrefix.source+" \\d+[a-z]{0,2}\\b","g");
// "Holding for November ..." and "giving way to Skyhawk ..." identify
// another aircraft. Only a labeled registration can disambiguate a
// transcribed four or two here. Preserve a literal runway or taxiway.
const reportedAircraft=new RegExp("^(?:the )?"+aircraftPrefix.source+" "+idNumber+"\\b");
const trafficConnector=new RegExp("\\b(?:(?:holding|waiting|looking|watching) 4|(?:giving way|give way|yielding) 2) (?=(?:the )?"+aircraftRegistration.source+")","g");
const aircraftModels=new Map(RADIO_AIRCRAFT.flatMap(a=>a.names.map(name=>[name.toLowerCase(),a.model])));
aircraftModels.set("piper","pa28");
aircraftModels.set("diamond","da42");
function wrongAircraftName(name,callsign) {
  const model=aircraftModels.get(callsign.typeLower);
  // A bare ID is evaluated by the controller's abbreviation state.
  // November carries no type information. Cirrus makes both aircraft.
  if(!name || !model || name==="november" || (name==="cirrus" && model==="sf50"))return false;
  return aircraftModels.get(name)!==model;
}

const PHONETIC_TO_CHAR = {};
for (const [ch, word] of Object.entries(PHONETIC)) {
  PHONETIC_TO_CHAR[word.toLowerCase()] = ch.toLowerCase();
}
// Common ASR spellings of ICAO phonetics
Object.assign(PHONETIC_TO_CHAR, {
  alpha: "a", alfa: "a",
  bravo: "b",
  charlie: "c",
  delta: "d",
  echo: "e",
  foxtrot: "f", "fox trot": "f",
  golf: "g", gulf: "g",
  hotel: "h",
  india: "i",
  juliet: "j", juliett: "j",
  kilo: "k",
  lima: "l",
  mike: "m", mic: "m",
  november: "n",
  oscar: "o",
  papa: "p", poppa: "p",
  quebec: "q",
  romeo: "r",
  sierra: "s",
  tango: "t",
  uniform: "u",
  victor: "v",
  whiskey: "w", whisky: "w",
  xray: "x", "x-ray": "x",
  yankee: "y",
  zulu: "z",
});


// ---------- Speech-recognition repair (v7) ----------
// Browsers' speech engines don't know aviation words: "downwind" comes back as "down when",
// "base" as "bass", "touch and go" as "touching go". We repair common mis-hearings, join split words,
// and allow a small edit distance against an aviation vocabulary. Left/right and leg names are never
// swapped for each other, so a genuinely wrong leg or side still fails.
const MISHEARD = [
  [/\bx\s+ray\b/g,"xray"],
  [/\b(?:squawk|squat|squak|skwak|squock)\s*(?:field|filled|feeld)\b/g, "squawk field"],
  [/\bfox trot\b/g,"foxtrot"],
  [/\b(?:28|two eight|twenty eight)\s*(?:left|right|l|r) correction (?:runway )?((?:28|two eight|twenty eight)\s*(?:left|right|l|r))\b/g,"$1"],
  [/\b(down|town|dawn)\s*(when|win|wind|winds|went|wine|wing|windy|winned)\b/g, "downwind"],
  [/\bdownwinds\b/g, "downwind"],
  [/\b(cross|krauss|craws)\s*(when|win|wind|winds|went|wine|wing)\b/g, "crosswind"],
  // “Run up when …” is a ground report, not the upwind leg.
  [/\b(?:run\s+)?up\s*(?:when|win|winds|went|wine)\b/g, m=>m.startsWith("run")?m:"upwind"],
  [/\b(left|right|turning|on|a|the)\s+(bass|face|vase|bays|baise|basie|based|bates|bayes|place|race)\b/g, "$1 base"],
  [/\b(bass|vase|baise|basie)\b/g, "base"],
  [/\b(finals|finale|vinyl|final's|fine all|find all|phenyl)\b/g, "final"],
  [/\b(touch|touched|touching|tuch|dutch)\s*(and|an|in|n|&)?\s*(go|goes|goal|gold|go's|goat)\b/g, "touch and go"],
  [/\btouch\s+and\s+go\s+(and|in)\s+go\b/g, "touch and go"],
  [/\b(full|fall|fool|fuel|pull|foot|phil)\s*(stop|stopped|stops|stock|top|shop)\b/g, "full stop"],
  [/\b(stop|stopped)\s*(and|an|in|n)\s*(go|goes)\b/g, "stop and go"],
  [/\b(hold|holding|whole|holy)\s+(short|shirt|shore|sure|shorts|shot)\b/g, (m, a) => (/^hold$|^whole$|^holy$/.test(a) ? "hold short" : "holding short")],
  [/\b(write|rite|wright|ride)\s+(base|downwind|crosswind|traffic|closed|turn)\b/g, "right $2"],
  [/\b(lift|laughed|lef)\s+(base|downwind|crosswind|traffic|closed|turn)\b/g, "left $2"],
  [/\brun\s*way(s)?\b|\brunaway\b|\brwy\b/g, "runway"],
  [/\bcentre\b/g, "center"],
  [/\b(\d{1,2})(left|right|center|centre)\b/g, (_,n,side)=>n+" "+(side==="centre"?"center":side)],
  [/\btaxi\s+way\b/g, "taxiway"],
  [/\bmid\s*(field|feel|feeld|filled)\b/g, "midfield"],
  [/\b(squak|squalk|squock|squawks|skwak|squawked|squad|squaw)\s+(field|tower|ground|approach|departure|traffic|regional|atis)\b/g, "squawk $2"],
  [/\b(nina|ninah|nine her|niner's)\b/g, "niner"],
  [/\bthe auction\b/g, "the option"],
  [/\bclear to land\b/g, "cleared to land"],
  [/\bclear(ed)? for take off\b/g, "cleared for takeoff"],
  [/\bin bound\b/g, "inbound"],
  [/\bsky hawk\b/g, "skyhawk"],
  // A timing or position report can contain “at this”. Keep the
  // correction for the information code separate from that phrase.
  [/\bat this\b(?! (?:time|point|moment|altitude|height|position|location|speed|rate|intersection|turn|end|field|airport|gate|ramp|spot)\b)/g, "atis"],
];

const VOCAB = ["downwind", "crosswind", "upwind", "final", "runway", "taxiway", "traffic", "pattern", "midfield",
  "departure", "departing", "arrival", "inbound", "outbound", "holding", "short", "ready", "tower", "ground",
  "approach", "information", "remaining", "closed", "option", "touch", "clear", "cleared", "landing", "squawk",
  "field", "regional", "skyhawk", "cessna", "cherokee", "archer", "warrior", "november", "foxtrot", "charlie",
  "whiskey", "yankee", "uniform", "victor", "sierra", "quebec", "juliet", "hotel", "india", "oscar", "tango",
  "romeo", "bravo", "delta", "alpha", "thousand", "hundred", "entering", "turning", "overflying", "teardrop",
  "crossing", "extending", "number", "sequence", "altimeter", "contact", "frequency", "student", "pilot", "miles",
  "north", "south", "east", "west", "northeast", "northwest", "southeast", "southwest", "niner",
  // common radio words: listed so they are never "corrected" into something else
  "around", "going", "unable", "standby", "standing", "request", "requesting", "following", "follow", "extend", "looking",
  "sight", "wilco", "roger", "affirmative", "negative", "altitude", "descending", "climbing", "leaving", "report", "reporting",
  "straight", "touchdown", "abeam", "numbers", "minutes", "please", "advise", "active", "taxiing", "takeoff", "clearing", "airfield",
  "zero", "three", "seven", "eight", "point", "decimal", "thirty", "twenty", "forty", "fifty", "sixty", "ninety", "eighteen"];

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

const NEVER_FUZZ = new Set(["left", "right", "center", "base", "final", "land", "stop", "go", "hold", "cross", "north", "south", "east", "west", "short", "might",
  // These are ordinary words heard in radio calls. Approximate spelling
  // must not change a plan into a landing, a radio change into a turn,
  // or a report of a power problem into a call to Tower.
  "planning", "intending", "tuning", "returning", "power", "lower", "height", "inactive",
  "doing", "close", "scanning", "round", "repeating", "reported", "followed", "starting",
  "light", "night", "tight", "slight", "handling", "handing", "blocking", "sounding",
  "vector", "leading", "fellow", "closer", "clearer", "looping", "locking", "downward",
  "pilots", "recording", "towed", "learning", "leaning", "debating", "paint", "clean",
  "optional", "weight", "points", "advice", "extent", "advised", "sentence"]);
function fuzzToken(w) {
  // A direction like “southbound” must never be approximated as “outbound”.
  if (/^(?:north|south|(?:north|south)?(?:east|west))bound$/.test(w)) return w;
  if (w.length < 5 || WORD_TO_DIGIT[w] || COMPOUND_NUMS[w] || PHONETIC_TO_CHAR[w] || /^(?:un|non|cancel)/.test(w) || NEVER_FUZZ.has(w) || /\d/.test(w) || VOCAB.includes(w)) return w;
  let best = null, bestD = 9;
  for (const v of VOCAB) {
    if (NEVER_FUZZ.has(v)) continue;
    const d = editDistance(w, v);
    if (d < bestD) { bestD = d; best = v; }
  }
  const tol = w.length >= 8 ? 2 : 1;
  return best && bestD <= tol ? best : w;
}

// Match a reported position independently of the expected sector. Converting
// before keyword matching also prevents "north east" passing as just "north".
const compass = {n:"north",ne:"northeast",e:"east",se:"southeast",s:"south",sw:"southwest",w:"west",nw:"northwest"};
function normalizePosition(text) {
  return text.replace(/\b(north|south)[\s‐‑–-]+(east|west)\b/gi, "$1$2")
    .replace(/\b(north|south|northwest|northeast|southeast|southwest|west|east)[\s‐‑–-]+bound\b/gi,"$1bound")
    .replace(/(\d)(?=nm\b|mi(?:les?)?\b)/gi,"$1 ")
    .replace(/\b(?:nautical[\s-]+miles?|n\s*\.?\s*m\.?|mi\.?|miles?|myles)\b[\s,.-]+(?:(?:out |off )?(?:to the |to your |to |due |directly )?)([ns]\s*\.?\s*[ew]|[nsew]|(?:north|south)?(?:east|west)|north|south)\b/gi,
      (_,dir)=>"miles "+(compass[dir.toLowerCase().replace(/[.\s]/g,"")] || dir.toLowerCase()));
}

export function repairTranscript(text) {
  let s = String(text || "").toLowerCase().replace(/[.,!?;:"()]/g, " ").replace(/-/g, " ").replace(/\s+/g, " ").trim();
  for (const [re, to] of MISHEARD) s = s.replace(re, to);
  s = s.split(" ").map(fuzzToken).join(" ");
  for (const [re, to] of MISHEARD) s = s.replace(re, to);
  return s;
}

export function detectIntent(text) {
  return landingIntent(pilotPhrases(repairTranscript(text)));
}

// Group familiar initials before single letters can be interpreted as a
// tail suffix, taxiway or number. Leave other letters and phonetics intact.
const RADIO_INITIALS = new RegExp(
  "\\b(?:" + ["fbo","vfr","ifr","atis","awos","asos","ctaf","gps","ils","vor"]
    .map(word => [...word].join(" *")).join("|") + ")\\b", "g"
);

// Speech has no commas. A phonetic suffix and the *length* of a
// registration let us separate the pilot's ID from a preceding number.
// No assigned altitude, frequency, heading or runway enters this parser.
function suffixLength(tokens,end) {
  // A pause after "runway three two" is not the two-letter registration
  // ending UH. A typed ID like "172 UH" can still be matched below.
  if(/^(?:um|uh|ah)$/.test(tokens[end]) && /^(?:aircraftid|\d)/.test(tokens[end+1]))return 0;
  const letter=w=>PHONETIC_TO_CHAR[w] || /^[a-z]$/.test(w) && w!=="a";
  if (letter(tokens[end])) return letter(tokens[end+1]) ? 2 : 1;
  return /^(?!at|to|of|on|in|is|up|or|by|us|go|ft|nm|we|my|me|it|do|no|so|be|am)[a-z]{2}$/.test(tokens[end]) ? 2 : 0;
}

function numberBoundaries(tokens, callsign, airfield, words) {
  const breaks=new Set();
  const unit=w=>/^(?:hundred|thousand)$/.test(w);
  const numeric=w=>/^\d+$/.test(w);
  for (let i=0;i<tokens.length;) {
    const start=i, before=tokens[start-1];
    if (!numeric(tokens[i])) {
      // A typed registration such as 172SP may follow a spoken number.
      if (/^\d+[a-z]{1,2}$/.test(tokens[i]) && (numeric(before) || unit(before))) breaks.add(i);
      i++;
      continue;
    }
    while (numeric(tokens[i])) i++;
    const letters=suffixLength(tokens,i);
    const digits=tokens.slice(start,i).join("");
    // “Three Four Five, one left three-sixty” starts with an ID and a
    // count. Only separate the count if a complete maneuver follows.
    if(i-start>1 && tokens[i-1]==="1" && /^(?:left|right)$/.test(tokens[i]) &&
       /^(?:360|3 60|3 6 0|full (?:circle|turn)|orbit)\b/.test(tokens.slice(i+1,i+4).join(" "))){
      breaks.add(i-1);
      continue;
    }
    // “Number two, Four Two Lima” is a sequence and a callsign. Keep
    // the sequence number separate even without a pause in the audio.
    if(before==="number" && tokens[start-2]!=="runway" && /^[1-9]$/.test(tokens[start]) &&
       i>start+1 && digits.length+letters>=4){
      breaks.add(start+1);
      continue;
    }
    if (unit(before)) {
      // "one hundred twenty four" or "twelve thousand fifty" before an ID.
      // A trailing callsign must still match independently, digit for digit.
      const width = callsign?.bodyLower?.match(/^\d+/)?.[0].length || 5-letters;
      if (letters && /^[1-9]\d$/.test(tokens[start]) && digits.length > width) {
        const tens = digits.length-width;
        if (tens===2 || (tens===3 && tokens[start].endsWith("0") && /^[1-9]$/.test(tokens[start+1]))) {
          breaks.add(start+tens-1);
          continue;
        }
      }
      // "three thousand one hundred" vs "three thousand one seven two Sierra Papa"
      if (tokens[i]!=="hundred" && (letters || i===tokens.length && digits.length>3)) breaks.add(start);
      continue;
    }
    // "Three Four Five, four thousand five hundred" can arrive without
    // a pause after an all-numeric tail. Separate the ID only at a real
    // token boundary, before a complete altitude phrase. Do not consult
    // the expected altitude or take digits from the middle of a number.
    if (unit(tokens[i]) && numeric(callsign?.bodyLower) &&
        (!before || aircraftPrefix.test(before) || /^(?:tower|approach|departure|ground|roger|wilco)$/.test(before))) {
      const ids=airfield?[callsign.bodyLower,callsign.shortLower]:[callsign.bodyLower];
      for(const id of ids) {
        if(!digits.startsWith(id) || !/^(?:[1-9]|[1-9]\d)$/.test(digits.slice(id.length)))continue;
        let j=start,n=0;
        while(j<i && n<id.length)n+=tokens[j++].length;
        if(n===id.length){breaks.add(j);break}
      }
    }
    if (i===start+1 || aircraftPrefix.test(before || "")) continue;
    // With the runway already in the readback, the number after the
    // clearance belongs to the sign-off. "Runway 32 left, cleared for
    // takeoff, 22SP" cannot become an invented Runway 2 and "2SP".
    // Preserve the other order, "cleared for takeoff, 32, 2SP".
    if(letters&&/^(?:takeoff|land|wait|option)$/.test(before)&&
       /\b(?:(?:runway|rwy) )?\d{1,2}(?: \d)?(?: ?(?:left|right|center|l|r|c))? (?:clear(?:ed)? (?:for (?:the )?|to )?(?:takeoff|land|option)|line up and wait)$/.test(tokens.slice(Math.max(0,start-10),start).join(" ")))
      continue;
    const registration=callsign?.bodyLower?.match(/^\d+/)?.[0];
    // A numeric-only tail has no phonetic boundary. Only consider a split
    // at sign-off, with a separate numeric report before the registration.
    if (!letters && (!registration || registration!==callsign.bodyLower ||
        digits.length<=3 || tokens[i] && !/^(?:thanks|thank|goodbye)$/.test(tokens[i]))) continue;
    const width=registration?.length || 5-letters;
    const prefix=digits.length-width;
    const abbreviated=digits.length-(3-letters);
    // "Runway three two seven six Yankee" can end in 276Y or 76Y.
    // Prefer a complete ID when it fits. Never split an uncued, wrong ID
    // just because the last three characters happen to match.
    const endsShort=registration && digits.endsWith(registration.slice(-(3-letters))) &&
      !(prefix>0 && digits.endsWith(registration));
    // “Hold short of one zero, Two Kilo Yankee” needs a break after
    // the runway just like “hold short runway one zero, Two Kilo Yankee”.
    const runwayLink=(before==="of" && tokens[start-2]==="short") ||
      (before==="on" && /^(?:land|landing|takeoff|option|final|short)$/.test(tokens[start-2]));
    let split=0;
    if (tokens[start].length>=3) split=tokens[start].length;
    // On a numbered connector the spoken taxiway and the trailing
    // registration can be adjacent. Preserve both digits of "Bravo 16"
    // even if they constitute the beginning of a valid longer tail.
    else if(phoneticLetter(before) && /^(?:at|via|from|intersection)$/.test(tokens[start-2])){
      const pointWidths=(airfield?.taxiways||[]).map(t=>t.label?.toLowerCase()).filter(n=>n?.startsWith(phoneticLetter(before)))
        .map(n=>n.length-1).filter(n=>n>0);
      const sizes=[prefix,abbreviated].filter(n=>n>0&&n<=3);
      split=sizes.find(n=>pointWidths.includes(n)) || (endsShort?abbreviated:prefix);
    }
    else if (before==="level" && tokens[start-2]==="flight") split=3;
    else if (prefix===5 && /^[1-5]\d\d00/.test(digits) && (!before || /^(?:at|maintain|altitude|through|level)$/.test(before))) split=5;
    else if (/^(?:heading|fly|turning|turn|left|right|to)$/.test(before)) split=3;
    else if (/^(?:squawk|squawking|code)$/.test(before)) split=4;
    else if (before===".") {
      if (endsShort && abbreviated>=1 && abbreviated<=3) split=abbreviated;
      else if (prefix>=1 && prefix<=3) split=prefix;
      else if (abbreviated===1) split=1;
    } else if (runwayLink || /^(?:runway|cross|crossing|short|base|final|downwind|crosswind|departing|land|takeoff|option|wait)$/.test(before) || !before && prefix<=2) {
      // “Cleared for takeoff three one six three Tango” could mean 3
      // followed by 163T or 31 followed by 63T. When ATC has shortened
      // the ID, the airport's actual runway ends can resolve the tie.
      // Never look at the assigned runway or split a typed number.
      const exists=n=>airfield?.runways?.some(strip=>strip.ends?.some(end=>+end===n));
      const onlyLongRunway=before && prefix===1 && abbreviated===2 &&
        digits.endsWith(registration) && exists(+digits.slice(0,2)) && !exists(+digits[0]);
      // In “thirty two, Two Sierra Papa” the tens and units together
      // occupy three raw digits (30 + 2). Keep a typed “30” intact.
      const compound=/^(?:twenty|thirty)$/.test(words[start]) && /^[1-9]$/.test(tokens[start+1]) &&
        i>start+2 && (prefix===3 || (abbreviated===3 && !(prefix===2 && digits.endsWith(registration))));
      if (compound) split=3;
      else if (onlyLongRunway) split=2;
      else if (before && endsShort && abbreviated>=1 && abbreviated<=2) split=abbreviated;
      else if (prefix>=1 && prefix<=2) split=prefix;
      // Without a runway cue, the whole number can be the registration.
      // "One eight two Sierra Papa" must never identify Two Sierra Papa.
      else if (before && abbreviated>=1 && abbreviated<=2) split=abbreviated;
    } else if (/^(?:tower|departure|ground|approach|correction)$/.test(before) || !before) {
      if (prefix===3 || prefix===4) split=prefix;
    } else if (prefix===4 && /^\d\d00/.test(digits)) split=4;

    // Never split inside a typed number or drop a digit to force a match.
    for (let j=start;j<i-1 && split>0;j++){
      split-=tokens[j].length;
      if (split===0) breaks.add(j+1);
    }
  }
  return breaks;
}

/**
 * Normalize raw spoken or tapped aviation transcript into lowercase clean text + digit/phonetic forms.
 */
export function normalizeAviationText(raw, callsign, airfield) {
  let s = String(raw || "").toLowerCase();
  // Remove commas inside numbers ("3,000" -> "3000") before stripping punctuation
  s = s.replace(/(\d),(\d{3})\b/g, "$1$2");
  s = s.replace(/(\d)\.(?=\d)/g, "$1 point ");
  s = s.replace(/[.,!?;:"'’()]/g, " ");
  s = s.replace(/-/g, " ");
  // Keep the original wording for display. Only the numeric parser needs the singular unit.
  s = s.replace(/\bthousands\b/g, "thousand")
    .replace(/\bfl\s*(\d{3})\b/g, "flight level $1");
  s = repairTranscript(normalizePosition(s))
    .replace(/\bf *b *(?:oh|zero|0)(?= (?:ramp|parking)\b)/g, "fbo")
    .replace(RADIO_INITIALS, word => word.replaceAll(" ", ""));

  s = s
    .replace(/\bthousand and (?=\w+ hundred\b)/g, "thousand ")
    .replace(/\bnine\s*er\b/g, "niner")
    .replace(/\bfox\s+trot\b/g, "foxtrot")
    .replace(/\bhold\s+shorts?\b/g, "hold short")
    .replace(/\bline\s+up\s+in\s+weight\b/g, "line up and wait")
    .replace(/\bline\s+up\s+and\s+weight\b/g, "line up and wait")
    .replace(/\btouch\s+and\s+goes?\b/g, "touch and go")
    .replace(/\bgo\s+around\b/g, "go around")
    .replace(/\bgoing\s+around\b/g, "go around")
    .replace(/\bmid\s+field\b/g, "midfield")
    .replace(/\bdown\s+wind\b/g, "downwind")
    .replace(/\bcross\s+wind\b/g, "crosswind")
    .replace(/\bup\s+wind\b/g, "upwind")
    .replace(/\bback\s+taxi\w*\b/g, "back taxi")
    .replace(/\bstraight\s+out\b/g, "straight out")
    .replace(/\bstraight\s+in\b/g, "straight in")
    .replace(/\bfull\s+stop\b/g, "full stop")
    .replace(/\bcleared\s+for\s+the\s+option\b/g, "cleared for the option")
    .replace(/\bclear\s+of\b/g, "clear of")
    .replace(/\bsquawk\s+ground\b/g, "squawk ground")
    .replace(/\bsquawk\s+tower\b/g, "squawk tower")
    .replace(/\btake\s+off\b/g, "takeoff")
    .replace(/\bcleared to takeoff\b/g, "cleared for takeoff")
    // "Skyhawk 09K" can be another aircraft. Preserve its abbreviation
    // without changing unlabelled altitude shorthand such as "at 10K".
    .replace(/\b(\d{1,2})\s*k\b/g, (_, n, offset, line) => {
      const prefix=line.slice(0,offset).trimEnd();
      const address=n.length===2&&(finalType.test(prefix)||/\b(?:mooney|skylane)$/.test(prefix)||!offset&&n.startsWith("0"));
      return address||[callsign?.bodyLower,callsign?.shortLower].includes(n+"k") ? n+"k" : String(+n * 1000);
    })
    .replace(/\s+/g, " ")
    .trim();

  return parseNumbers(s.split(" ").filter(Boolean),callsign,raw,airfield);
}

function parseNumbers(words,callsign,raw,airfield) {

  // "To" and "for" may be digits inside a runway number, but never a
  // third digit ("runway three four to follow"). Keep this independent
  // of the assigned runway and leave explicit extra digits intact.
  const runwayLead = /^(?:runway|downwind|crosswind|base|final|cross|crossing|short|rolling|taking|entering|departing)$/;
  const digit = w => WORD_TO_DIGIT[w] ?? w;
  const afterRunway = i => {
    const last = words[i-1], prev = words[i-2];
    if (runwayLead.test(prev)) {
      // Spoken tens can still take a ones digit, e.g. "thirty for".
      return /^\d{2}$/.test(last) || /^(?:1\d|[4-9])$/.test(COMPOUND_NUMS[last] ?? digit(last));
    }
    return runwayLead.test(words[i-3]) && /^(?:\d|20|30)$/.test(COMPOUND_NUMS[prev] ?? digit(prev))
      && /^\d$/.test(digit(last));
  };
  const isPreposition = (w,i) => {
    if (w !== "to" && w !== "for") return false;
    // Preserve the spoken numbers. Connectors in requests, destination
    // phrases and frequency changes are not additional digits.
    const before=words[i-1],nextWord=words[i+1];
    if(w==="for"&&/^(?:checks?|runup|inspection|fuel|maintenance|assistance)$/.test(nextWord))return true;
    if(w==="to"&&/^(?:plan|planning|asking|want|need|like|intend|intending|going|ready|hoping|trying|request|have)$/.test(before)&&
       /^(?:stay|remain|do|make|perform|complete|finish|hold|wait|stop|move|monitor|switch|change|contact|leave|fly|head|exit|join|land|go)$/.test(nextWord))return true;
    const numeric=/^\d+[lrc]?$/.test(COMPOUND_NUMS[nextWord]??digit(nextWord));
    if(numeric){
      if(w==="to"&&/^(?:switch|swap|change|changing|monitor|monitoring|go|going|out|contact|handed|tune|tuning)$/.test(before))return true;
      if(w==="for"&&/^(?:midfield|upwind|inbound|straight|pattern|overhead|rolling)$/.test(before))return true;
      // “Skyhawk … for one four left” is a two-digit parallel
      // designator. A bare “for left” may still mean runway 4L.
      if(w==="for"&&before==="aircraftid"&&
         /^(?:\d{2}[lrc]?|\d{2} (?:left|right|center)|\d \d (?:left|right|center))\b/.test(
           words.slice(i+1,i+4).map(x=>COMPOUND_NUMS[x]??digit(x)).join(" ")))return true;
    }
    // “Cleared for takeoff for two one, northbound for eight one six
    // Charlie Mike.” Neither "for" starts a number. Keep a literal "four".
    if(w==="for" && (/\b(?:north|south|east|west|northeast|northwest|southeast|southwest)bound$/.test(words[i-1]) ||
        words[i-1]==="takeoff" && (/^\d{2}[lrc]?$/.test(COMPOUND_NUMS[words[i+1]] ?? digit(words[i+1])) ||
          /^\d$/.test(digit(words[i+1])) && /^\d$/.test(digit(words[i+2])))))return true;
    // A pilot can describe looking for an aircraft, losing it, or
    // struggling to keep it in sight. Limit these connectors to pairs
    // of non-numeric words. Do not reinterpret a spoken two or four.
    if(w==="to" && /^(?:able|trying|waiting|going|starting|working|struggling|about|hard|difficult|want|like|unable|them|him|it|her)$/.test(words[i-1]) &&
        /^(?:see|say|keep|spot|look|maintain|locate|find|pick|make|come|follow|acquire|identify|confirm|tell|report|stay)$/.test(words[i+1]))return true;
    if(w==="to" && /^(?:over|sight|traffic|off|out|airplane|aircraft|him|her|them|plane|looking|look|see)$/.test(words[i-1]) &&
        /^(?:our|your|my|the) (?:left|right)\b/.test(words.slice(i+1,i+3).join(" ")))return true;
    if(w==="for"&&/^(?:thanks|you|search|searching|look|looking|watch|watching|scan|scanning|waiting|watchful|sight)$/.test(words[i-1]) &&
       /^(?:you|him|her|them|it|pointing|calling|passing|spotting|that|this|your|our|now)$/.test(words[i+1]))return true;
    // A spacing offer is not a runway number. Don't consume a
    // literal "four", an actual runway or any direction that follows.
    if(w==="for"&&/^(?:you|him|her|them)$/.test(words[i+1])&&
       /^(?:extend|extending|downwind|long|room|wait|waiting|holding)$/.test(words[i-1]))return true;
    if(w==="to"&&/^(?:extend|widen)$/.test(words[i+1])&&
       /^(?:going|need|us|me|like|trying|want|willing|plan)$/.test(words[i-1]))return true;
    // “Straight in for three two” names a single runway.
    if(w==="for"&&words[i-2]==="straight"&&words[i-1]==="in")return true;
    // In "request descent to two thousand", only the spoken number
    // contributes a digit. Do not turn the preposition into a leading 2.
    if(w==="to" && /^(?:descent|descend|descending|down|climb|climbing|going)$/.test(words[i-1]) &&
       (/^\d+$/.test(digit(words[i+1]))||Object.hasOwn(COMPOUND_NUMS,words[i+1])))return true;
    // “Teardrop to 45 for left downwind” contains one entry angle.
    // Neither connector is a digit of a reported altitude or callsign.
    const preceding=words.slice(i-2,i).join(" "),following=words.slice(i+1,i+5).join(" ");
    if (/\b(?:45|forty five|four five)$/.test(preceding) &&
        /^(?:(?:the )?(?:midfield )?(?:left |right )?(?:downwind|pattern|traffic)|enter|join|runway)\b/.test(following))return true;
    if (/\b(?:teardrop|tear drop|back|midfield|overhead|inbound|turning)$/.test(preceding) &&
        /^(?:45|forty five|four five)\b/.test(following))return true;
    if (w==="to" && words[i-1]==="outside" && words[i+1]==="get")return true;
    if (w==="for" && /^(?:birds|wildlife|geese|gulls|weather|clouds|traffic)$/.test(words[i+1]))return true;
    if((w==="for"&&/\b(?:holding|waiting|looking|watching)$/.test(preceding)||
        w==="to"&&/\b(?:giving way|give way|yielding)$/.test(preceding))&&
        reportedAircraft.test(following))return true;
    // “Hold short of Hotel for that traffic” and “over to Ground” refer
    // to a reason and a station. Keep “Hotel four” and channel digits.
    if(w==="for"&&/^(?:that|the|this) (?:traffic|airplane|aircraft|plane|cessna|bonanza|skyhawk|cherokee|piper|mooney|diamond|cirrus|jet|helicopter)\b/.test(following))return true;
    if(w==="to"&&/^(?:over|switch|switching|going|back|change|changing)$/.test(words[i-1])&&
       /^(?:(?:the|liberty|summit|squawk) )?(?:ground|tower|departure|approach|ctaf)\b/.test(following))return true;
    // “Clear at Echo for FBO parking” is an exit and a destination.
    // Keep a literal “Echo Four” as the intersection the pilot named.
    if(w==="for" && phoneticLetter(words[i-1]) && /^(?:at|via|on|taxiway)$/.test(words[i-2]) &&
        /^(?:fbo|f b o)\b/.test(following))return true;
    // “Squawk five one four two FOR one nine eight Tango X-ray.”
    // A code has exactly four digits. Preserve a literal FOUR and never
    // use the assigned code or registration to decide where to split.
    if (w==="for") {
      let start=i;
      while(start && /^\d+$/.test(digit(words[start-1])))start--;
      if (/^(?:squawk|squawking|code)$/.test(words[start-1]) &&
          words.slice(start,i).map(digit).join("").length===4) return true;
    }
    // Pilots sometimes put the target first (“for 4,500, passing
    // 1,200”) or speak both altitudes in thousands (“1.2 for 4.5”).
    // Keep both values, including an incorrect one, for the grading step.
    if (w==="for" && /^(?:aircraftid|departure)$/.test(words[i-1]) &&
        words.slice(i+2).some(token=>/^(?:passing|leaving|from|out|through)$/.test(token))) return true;
    if (/^(?:decimal|point)$/.test(words[i-2]) && /^(?:decimal|point)$/.test(words[i+2])) return true;
    // A complete altitude followed by a destination is two separate
    // groups, e.g. "4500 to Butler County", including in typed calls.
    if (/^\d{3,5}$/.test(words[i-1]) && /^(?:butler|twin|squawk|liberty|summit|regional|international|kilo|ksq[a-z])$/.test(words[i+1])) return true;
    if (/^\d{3,5}$/.test(words[i-1]) && /^\d+$/.test(digit(words[i+1]))) return true;
    if (w==="for" && /^(?:ready|clearance|departure|landing|around|departing|mike|foxtrot)$/.test(words[i-1])) return true;
    if (w==="to" && words[i-1]==="good" && words[i+1]==="go") return true;
    // Conversational answers like "ready to go" or "ready for immediate
    // departure" don't contain a spoken runway number.
    if (/^(?:to|for)$/.test(w) && /^(?:ready|able|time|set|prepared|need|back|request|like|us|me)$/.test(words[i-1]) &&
        /^(?:go|take|taxi|immediate|departure|flight|the|another|takeoff|turn|extend|continue|proceed|copy|depart|cancel|withdraw|abort|return|parking|scrub)$/.test(words[i+1]))return true;
    if (w==="for" && /^(?:right|left) (?:closed|traffic|pattern)\b/.test(words.slice(i+1,i+3).join(" "))) return true;
    if (/^(?:progressive|progressives)$/.test(words[i-1]))return true;
    if (w==="to" && /^(?:taxi|taxiing|taxiway|continue|continuing|proceed|via|onward)$/.test(words[i-1])) return true;
    // “Back-taxi on two four to Alpha Two” has a runway and an exit.
    if (w==="to" && /\bback taxi\b/.test(words.slice(0,i).join(" ")) && phoneticLetter(words[i+1]) &&
        /^\d$/.test(digit(words[i+2]))) return true;
    if (w==="to" && phoneticLetter(words[i-1]) && (phoneticLetter(words[i+1]) ||
        /^(?:\d{1,2}[lrc]?|left|right|center|hold)$/.test(COMPOUND_NUMS[words[i+1]] ?? digit(words[i+1])))) return true;
    if (w==="to" && /^(?:unable|cannot|not|never)$/.test(words[i-1])) return true;
    // “Two thousand, to Butler County” ends the altitude. The connector
    // is not another digit, even if no pause survives transcription.
    if(/^(?:hundred|thousand|feet|ft)$/.test(words[i-1]) &&
        /^(?:butler|liberty|summit|squawk|international|twin|ksq[afimrtx])$/.test(words[i+1]))return true;
    if (/^(?:downwind|base|final|crosswind|departing|hundred|thousand|feet|ft|climbing|descending|maintain|ground|tower|over|switching)$/.test(words[i-1]) &&
        /^(?:\d+|\.|point|decimal)$/.test(COMPOUND_NUMS[words[i+1]] ?? digit(words[i+1]))) return true;
    if (w==="to" && /^(?:left|right|turn|turning)$/.test(words[i-1])) return true;
    if (w==="for" && /^(?:left|right)$/.test(words[i+1]) && COMPOUND_NUMS[words[i-2]]) return true;
    if (linksManeuver(words[i-1],words.slice(i+1,i+4).join(" "))) return true;
    if (w === "to" && /^(?:climb|climbing|descend|descending|up|down)$/.test(words[i-1])) return true;
    // With a one-digit runway, use the whole following phrase to tell
    // "one for right closed traffic" from the two-digit value "one four".
    const next = runwayLead.test(words[i-2]) && /^\d$/.test(words[i-1]) ? words.slice(i+1,i+6).join(" ") : words[i+1];
    return afterRunway(i) || startsRadioPhrase(w,next);
  };

  // Convert words to digit tokens
  const digitTokens = words
    .map((w,i) => {
      // An unpaired interjection before a subject or a command is
      // distinct from the zero in "runway oh five" or "one oh five".
      if (w==="oh" && /^(?:we|i|he|she|they|wait|now|standby|there)$/.test(words[i+1]) &&
          (i===0 || /^(?:looking|contact|traffic|sight|aircraftid|him|her|them)$/.test(words[i-1])))return w;
      if(w==="won"&&words[i+1]==="t")return w;
      if (isPreposition(w,i)) return w;
      if (w === "point" || w === "decimal") return ".";
      if (WORD_TO_DIGIT[w] !== undefined) return WORD_TO_DIGIT[w];
      if (COMPOUND_NUMS[w] !== undefined) return COMPOUND_NUMS[w];
      return w;
    });
  const breaks = numberBoundaries(digitTokens,callsign,airfield,words);
  let digitText = digitTokens.map((word,i)=>breaks.has(i)?"| "+word:word).join(" ");

  // Handle spoken tens + ones ("20 7" -> "27", "30 5" -> "35", "8 30 1" -> "831")
  digitText = digitText
    // In "five thousand five hundred twelve miles east" the distance
    // starts a new report, even without a pause after the altitude.
    .replace(/\b(hundred|thousand) (?:and )?(?=\d+(?: \d)? miles?\b)/g, "$1 | ")
    // Group both digits before scaling. Multiplying "zero" first turns
    // "one zero thousand five hundred" into 1,500 instead of 10,500.
    .replace(/\b([1-9]) (\d) (?=thousand\b)/g, "$1$2 ")
    .replace(/\b([2-9])0\s+([1-9])\b/g, "$1$2")
    .replace(/\b(\d)\s+\.\s+(\d)\s+thousand\b/g, (_,t,h)=>t+h+"00")
    // Scale complete number phrases once. An extra digit after "three
    // hundred" must never silently turn 300 into 3,000.
    .replace(/\b(\d{1,2}) (?:thousand(?: (\d) hundred| (\d{3}))?|(hundred))(?: (?:and )?([1-9]\d))?\b/g,
      (phrase,base,h,rest,hundred,tens,offset,full) => {
        if (/^ (?:and )?\d/.test(full.slice(offset+phrase.length))) return "ambiguous-number";
        return String(+base*(hundred ? 100 : 1000) + (h || 0)*100 + Number(rest || 0) + Number(tens || 0));
      })
    .replace(/((?:\d\s*)+\d)\s+(?=\d+ miles?\b)/g, "$1 | ")
    .replace(/(\d)\s+(?=\d)/g, "$1")
    .replace(/(\d)\s*\.\s*(\d)/g, "$1.$2")
    .replace(/\.\s+(\d)/g, ".$1")
    .replace(/ \| /g," ");

  digitText = digitText.replace(/\b\d{1,2}\s*(?:left|right|center|l|r|c) correction (?:runway )?(\d{1,2}\s*(?:left|right|center|l|r|c))\b/g,"$1");

  // Compact phonetic + digit stream for tail matching ("8 3 1 f w" or "831 fw" -> "831fw")
  const compactTokens = digitTokens.map((w,i) => PHONETIC_TO_CHAR[w] || (w==="." ? words[i] : w));
  let compactFlat = compactTokens
    .join(" ")
    .replace(/\b([2-9])0\s+([1-9])\b/g, "$1$2");
  // Collapse adjacent short alphanumeric tokens
  for (let i = 0; i < 3; i++) {
    compactFlat = compactFlat.replace(/\b([a-z0-9]{1,3})\s+(?=[a-z0-9]{1,2}\b)/g, "$1");
  }

  // Mask IDs for numeric readbacks. “One eight zero Sierra Papa”
  // identifies an aircraft and must never double as a heading.
  const tokens=digitText.split(" ");
  const reports=tokens.map((token,i)=>{
    if (!/^\d+$/.test(token)) return token;
    const next=tokens[i+1];
    const suffix=(next!=="november" || callsign?.bodyLower.startsWith(token+"n")) && (PHONETIC_TO_CHAR[next] || /^[a-z]$/.test(next) ||
      /^[a-z]{2}$/.test(next) && next===callsign?.bodyLower.slice(-2));
    const numericID = token === callsign?.bodyLower && i===tokens.length-1 &&
      !/^(?:level|at|maintain|heading|through|altitude)$/.test(tokens[i-1]);
    return aircraftPrefix.test(tokens[i-1] || "") || numericID || suffix && token.length<=4 ? "#" : token;
  }).join(" ");
  return { raw: String(raw || ""), text: words.join(" "), digitText, compactFlat, compactTokens, words, breaks, reports };
}

// "Ground point seven for Two Sierra Papa" has two groups, even with no
// audible pause. Only a literal FOR before a final three-character ID can
// delimit the groups. Never remove an explicit FOUR or split a labeled ID.
function signOff(words,parts){
  const start=words.lastIndexOf("for");
  if(start<1)return;
  // "Looking for the Cherokee" describes traffic, not the caller.
  if(aircraftPrefix.test(words[start-1]) && words[start-2]!=="the")return;
  let end=words.length;
  if(/^(?:thanks|goodbye)$/.test(words[end-1]))end--;
  else if(/^(?:thank you|good day)$/.test(words.slice(-2).join(" ")))end-=2;
  if(end-start<2 || end-start>4)return;
  const id=parts.slice(start+1,end).join("");
  if(!/^\d{3}$|^\d{2}[a-z]$|^\d[a-z]{2}$/.test(id))return;
  // A digit before FOR might start a registration or "two for" (24).
  // Require a complete numeric report, never an aircraft prefix.
  let at=start;
  while(at && /^\d+$/.test(parts[at-1]))at--;
  if(at<start){
    const cue=words[at-1],digits=parts.slice(at,start).join("").length;
    if(!cue || aircraftPrefix.test(cue))return;
    const min=/^(?:point|decimal|number)$/.test(cue)?1:/^(?:heading|fly|turn)$/.test(cue)?3:/^(?:code|squawk|squawking)$/.test(cue)?4:2;
    if(digits<min)return;
  }
  return {id,start,end,labeled:false};
}

// With two aircraft named, a relative position or traffic report
// describes the second aircraft. It can't supply the caller's ID.
function reportedID(lead){
  if(/\bflight following$/.test(lead))return false;
  return /\b(?:following|follow|behind|after|passing|beside|next to|clear of|alongside|with|(?:holding|waiting|watching|looking) (?:for|four|4)|(?:give way|giving way|yielding) (?:to|two|2)|see|spotted|visual on)(?: the)?$/.test(lead);
}

// "Ground, Skyhawk 642BD, correction, 172SP". Keep the type only if the
// corrected registration directly replaces a speaker identification.
// Preserve an earlier readback in full, excluding the abandoned number
// so it cannot become a runway, ATIS or altitude.
// No expected registration, route or clearance is consulted here.
function addressCorrection(norm,prior,start,end,id){
  if(!prior?.labeled || !/^(?:\d+[a-z]{1,2}|[1-9]\d{3,4})$/.test(prior.id))return;
  const {words}=norm;
  // New pilots sometimes restart an ID with "sorry, I mean" or
  // "make that". Limit the restart to the space between two IDs.
  // "Sorry" alone, a heading change or another pilot is not a repair.
  const change=words.slice(prior.end,start).join(" ").match(
    /^(?:(?:uh|um) )?(?:(?:sorry|no|wait|actually) )?(correction|i mean|i meant|make that)(?: (.+))?$/);
  if(!change)return;
  const repeat=change[2]?.split(" ")||[];
  if(repeat.length&&!radioPrefixes.some(t=>t.toLowerCase()===change[2]))return;
  if(change[1]!=="correction"&&!/^\d+[a-z]{1,2}$/.test(id)&&!repeat.length&&!/^n\d/.test(words[start]))return;
  const name=finalType.exec(words.slice(0,prior.start).join(" "))?.[1];
  const joined=/^n\d/.test(words[prior.start]);
  if(!name&&!joined)return;
  const lead=words.slice(0,prior.start-(name?name.split(" ").length:0));
  if(lead.length&&!/^(?:ground|tower|departure|approach)$/.test(lead.at(-1))){
    // "Following the Skyhawk 123AB, correction 172SP" identifies
    // traffic. A change to the runway or to a taxiway isn't an ID.
    const before=lead.join(" ");
    if(reportedID(before)||/\b(?:traffic|other|the|runway|via|short of)$/.test(before))return;
    // "Cleared for takeoff, Skyhawk … correction …, right turnout."
    // Keep *both* sides of the readback. The rest of the evaluator
    // must still check every runway, direction and hold instruction.
    if(end!==words.length){
      const after=words.slice(end).join(" ");
      if(!/\b(?:cleared|line up and wait|taxi via|hold(?:ing)? short|hold position)\b/.test(before)||
         /^(?:is |was |in sight|on (?:base|final|downwind)|passing|traffic|has |ahead)/.test(after))return;
    }
  }
  // A complete four- or five-digit registration can replace a labelled
  // ID. Keep three-digit headings and quantities with units separate.
  const numeric=/^[1-9]\d{3,4}$/.test(id)&&
    !/^(?:thousand|hundred|miles?|feet|ft|knots?|point|decimal)$/.test(words[end]);
  if(!numeric&&!/^\d+[a-z]{1,2}$/.test(id)){
    // With an explicit aircraft prefix even a clipped replacement
    // withdraws the first ID. Bare one/two-digit runway corrections
    // stay outside this check.
    return (repeat.length||/^n\d/.test(words[start])||/^[1-9]\d{2,4}$/.test(id))?{unclear:true}:undefined;
  }
  const prefix=repeat.length?repeat:/^n\d/.test(words[start])?[]:name?name.split(" "):["november"];
  return {prefix:lead.concat(prefix)};
}

// November can finish one ID or introduce the next one. Require a
// complete number and phonetic suffix after it. "14 at" and "14 left"
// are not registrations. Dictation can also produce one token, "316MF".
function startsRegistration(parts,start){
  const tail=parts.slice(start,start+6).join(" ");
  return /^(?:[1-9]\d{2,3}[a-z]{1,2}|[1-9]\d?[a-z]{2}|[1-9](?: ?\d){2,3} ?[a-z]|[1-9](?: ?\d)? [a-z] [a-z])\b/.test(tail)||
    /^[1-9](?: ?\d){3,4}\b(?! (?:feet|ft|hundred|thousand|point|decimal|miles?|knots?))/.test(tail);
}

// "Skyhawk A, November B in sight" identifies A. Reversing the two
// registrations mustn't let B answer A's clearance. Preserve a lone
// sign-off in "we'll follow, Skyhawk B" and a flight following request.
function speakers(ids,words){
  const names=ids.filter(x=>x.labeled&&x.id.length>=3);
  if(names.length<2)return ids;
  return ids.filter(x=>{
    if(!x.labeled)return true;
    const lead=words.slice(Math.max(0,x.start-6),x.start).join(" ")
      .replace(finalType,"").replace(/(?:^| )(?:nov|n)$/,"").trim();
    if(reportedID(lead))return false;
    const after=words.slice(x.end,x.end+4).join(" ");
    return !/^(?:in sight|in view|is on|is passing|is crossing|exiting the runway)\b/.test(after);
  });
}

function matchesCallsign(norm, callsign, allowAbbrev = true, taxiReadback = false, liveID = false) {
  // Match whole registration tokens. A wrong full ID must never count as a valid suffix.
  const parts = norm.compactTokens;
  const ids = [];
  let lastCorrection = -1;
  for (let i=0; i<parts.length; i++) {
    if (!/^n?\d+[a-z]{0,2}$/.test(parts[i])) continue;
    const start=i;
    let id = parts[i].replace(/^n/,"");
    while (i+1<parts.length && !norm.breaks.has(i+1)) {
      // “Skyhawk 9484T, November 316MF in sight” has two IDs.
      // November starts the next registration. A distance, heading
      // or runway after a real N suffix must not cause this split.
      if(liveID&&norm.words[i+1]==="november"&&/(?:[a-z]|^\d{4,5})$/.test(id)&&startsRegistration(parts,i+2))break;
      // “Six Seven Kilo, Bravo to the ramp” has two phonetic letters
      // together. The second one starts the route. Use the destination
      // cue, never the expected taxiway, to mark the break.
      if(taxiReadback && (id===callsign.bodyLower || (allowAbbrev && id===callsign.shortLower)) &&
         phoneticLetter(norm.words[i+1]) &&
         /^(?:to|for) (?:the )?(?:fbo|f b o|ramp|hangars?|parking|terminal|runway)\b/.test(norm.words.slice(i+2).join(" ")))break;
      // The pronoun in "Six Seven Kilo, I am lost" starts a new thought.
      // An actual phonetic India remains part of the identification.
      if(liveID&&norm.words[i+1]==="i"&&/^(?:mean|meant)$/.test(norm.words[i+2]))break;
      if (norm.words[i+1]==="i" && /^(?:am|m|have|ve|see|can|cannot|need|will|ll|would|d|want|do|don|request|did|didn|was|had|could|couldn|missed|heard|copied|think|thought|believe|got|just|still|already|lost|finished|completed|understand|understood|misunderstood|misread|never|won|say|plan|expect|received|read|feel|saw|may|might|should|must|prefer)$/.test(norm.words[i+2])) break;
      if (/^\d+$/.test(parts[i+1]) && /^miles?$/.test(norm.words[i+2])) break;
      // "Cessna one two three, twenty five miles east" has no phonetic
      // suffix to separate the ID from both words of the distance.
      if (/^[2-9]0$/.test(COMPOUND_NUMS[norm.words[i+1]] || "") &&
          /^[1-9]$/.test(parts[i+2]) && /^miles?$/.test(norm.words[i+3])) break;
      // A digit or phonetic letter continues a registration ("one seven
      // to Sierra Papa"). A following request ends it ("172 for taxi").
      if (["for","to"].includes(norm.words[i+1]) && (startsRadioPhrase(norm.words[i+1],norm.words[i+2]) ||
          !/^(?:\d+[a-z]{0,2}|[a-z]{1,2})$/.test(parts[i+2]))) break;
      const next = parts[i+1];
      if (/^[2-9]0$/.test(COMPOUND_NUMS[norm.words[i]] || "") && /^[1-9]$/.test(next)){
        id=id.slice(0,-1)+next;
        i++;
        continue;
      }
      if (/^\d+[a-z]{0,2}$/.test(next) && !/[a-z]$/.test(id) ||
          /^[a-z]$/.test(next) && !/[a-z]{2}$/.test(id) && norm.words[i+1]!=="a" ||
          // AT in “Alfa Tango at the ramp” must not be appended twice.
          // Equally, “816 at the ramp” doesn't identify 816AT.
          /^\d+$/.test(id) && /^[a-z]{2}$/.test(next) && next===callsign.bodyLower.slice(-2) &&
          (!liveID || !parts[i+2] || /^(?:at|with|from|on|holding|request)$/.test(norm.words[i+2]) ||
           suffixLength(norm.words,i+1)===2)) id+=parts[++i];
      else break;
    }
    // A frequency, heading, squawk or distance alone cannot identify a
    // numeric-tail aircraft even when the digits match its last three.
    const before=norm.words[start-1];
    const labeled=parts[start].startsWith("n") || aircraftPrefix.test(before || "") || liveID&&/^(?:n|nov)$/.test(before) ||
      norm.words.slice(Math.max(0,start-2),start).join(" ")===callsign.typeLower;
    // A corrected registration supersedes the earlier one, including
    // “correction, November 12345”. A corrected heading, altitude or
    // runway does not replace the aircraft identification.
    const prior=ids.at(-1);
    const repair=liveID&&addressCorrection(norm,prior,start,i+1,id);
    const correction=repair?prior.end:norm.words.lastIndexOf("correction",i);
    if ((/\d[a-z]{1,2}$/.test(id)||liveID&&labeled||repair) && correction>lastCorrection) {
      ids.length=0;
      lastCorrection=correction;
    }
    // A three-digit sign-off in “birds on the runway, 345” cannot be
    // the runway. Keep the usual guard after an actual runway cue.
    const afterRunway=before==="runway" && !(norm.words[start-2]==="the" && id.length>=3);
    const repeatSignoff=before==="squawk" && id.length===3 &&
      /(?:\bsay again|\brepeat)(?: the)?$/.test(norm.words.slice(0,start-1).join(" "));
    // “Resume own navigation, VFR altitudes, 263” has no assigned
    // altitude. The last digits may be an authorized pilot sign-off.
    const navSignoff=liveID&&allowAbbrev&&id.length===3&&before==="altitude"&&
      norm.words.slice(0,start).join(" ").endsWith("resume own navigation vfr altitude");
    if (/^\d+$/.test(id) && !labeled &&
       (afterRunway || !repeatSignoff && !navSignoff && /^(?:point|decimal|level|squawk|squawking|code|maintain|altitude|at|through)$/.test(before) ||
        before==="heading" && norm.words[start-2]!=="runway" ||
        /^(?:thousand|hundred|miles?|feet|ft)$/.test(norm.words[i+1]))) continue;
    ids.push({id,start,end:i+1,labeled:labeled||!!repair?.prefix,prefix:repair?.prefix});
  }
  const closing=allowAbbrev && signOff(norm.words,parts);
  if(closing)ids.unshift(closing);
  // "Tower 1181, Skyhawk 181" can contain both the full and the short ID
  // for N1181. The explicitly identified aircraft takes precedence.
  const callers=liveID?speakers(ids,norm.words):ids;
  callers.sort((a,b)=>Number(b.labeled)-Number(a.labeled));
  const full=callers.find(match=>match.id===callsign.bodyLower);
  const short=callers.find(match=>match.id===callsign.shortLower);
  if (full && (full.labeled || !short?.labeled)) return {...full,ok:true};
  if (short) return {...short,abbreviated:true,ok:allowAbbrev,earlyAbbrev:!allowAbbrev};
  return {ok:false};
}

// A second, different limit must not disappear behind a correct first one.
function runwayInstruction(text, action, runway) {
  const matches=[...text.matchAll(action)];
  return matches.length>0 && matches.every(match=>{
    const after=text.slice(match.index+match[0].length).trim();
    let value=after.match(/^(?:of )?(?:the )?(?:runway )?(\d{1,2})(?:\s*(left|right|center|l|r|c))?\b/);
    if (!value && !/^(?:of|the|runway|taxiway)\b/.test(after)) {
      value=text.slice(0,match.index).trim().match(/\b(\d{1,2})(?:\s*(left|right|center|l|r|c))?$/);
    }
    return value && String(+value[1])+(value[2]?.[0] || "") === runway.toLowerCase();
  });
}

function declinesRunwayChange(text,{runway,runwayChange}){
  if(!/\b(?:unable|negative|cannot)\b(?=$| (?:aircraftid|request|would|need|prefer|the|to|make|accept|take|runway|change|switch|due|left|right|\d{1,2}[lrc]?)\b)/.test(text) ||
     /\b(?:clear(?:ed)?|landing|go around|will (?:take|accept|change)|not unable|copy|hear|affirmative|takeoff|hold short|option|touch and go)\b/.test(text))return false;
  // “Unable the left, request the right” and “unable 28L, request 28R”
  // describe the same choice. Neither side alone is a landing clearance.
  for(const m of text.matchAll(/\b(?:(\d{1,2})\s*(left|right|center|l|r|c)?|(left|right|center))\b/g)){
    const request=/\b(?:request(?:ing)?|prefer|need|want|stay (?:with|on)) (?:the )?(?:runway )?$/.test(text.slice(0,m.index));
    const expected=(request?runwayChange:runway).toLowerCase();
    if(m[3] ? !expected.endsWith(m[3][0]) : String(+m[1])+(m[2]?.[0]||"")!==expected)return false;
  }
  return true;
}

function matchesRunway(norm, rwy) {
  const r = String(rwy).toLowerCase().trim();
  const m = r.match(/^0?(\d{1,2})([lrc])?$/);
  if (!m) return norm.digitText.includes(r) || norm.text.includes(r);
  const num = m[1];
  const padded = num.padStart(2, "0");
  const side = m[2]; // "l" | "r" | "c" | undefined
  if (!side) {
    const patterns = [new RegExp(`\\b${padded}\\b`), new RegExp(`\\b${num}\\b`)];
    return patterns.some((re) => re.test(norm.digitText) || re.test(norm.text));
  }
  const sideWord = side === "l" ? "left" : side === "r" ? "right" : "center";
  const patterns = [
    new RegExp(`\\b0?${num}\\s*${side}\\b`),
    new RegExp(`\\b0?${num}\\s+${sideWord}\\b`),
  ];
  return patterns.some((re) => re.test(norm.digitText) || re.test(norm.text));
}

// Recognizers can omit "thousand". Offer the standard wording without
// inferring what the pilot actually pronounced or deducting points.
function shortenedHundreds(words,feet) {
  const count=feet/100;
  if(!Number.isInteger(count) || count<10 || count>99)return false;
  const value=w=>WORD_TO_DIGIT[w] ?? COMPOUND_NUMS[w] ?? w;
  return words.some((word,i)=>{
    if(word!=="hundred")return false;
    const first=value(words[i-2]),last=value(words[i-1]);
    return last===String(count) || (first===String(Math.floor(count/10)) && last===String(count%10)) ||
      (first===String(count-count%10) && last===String(count%10));
  });
}

// Distinguish “out of 700 for 3000” from “at 3000”, and keep
// transponder codes, frequencies, headings and registrations out of the
// altitude report. An uncorrected second altitude is ambiguous.
function altitudeReport(norm,climb) {
  const tokens=norm.reports.split(" ");
  const reports=[];
  for (let i=0;i<tokens.length;i++) {
    const token=tokens[i];
    if (token==="ambiguous-number") { reports.push({value:null,index:i}); continue; }
    const shorthand=/^[1-9]\.5$/.test(token);
    if (!shorthand && !/^\d{3,5}$/.test(token)) continue;
    const before=tokens[i-1];
    if (/^(?:squawk|squawking|code|heading|fly|altimeter|runway|frequency)$/.test(before) ||
        /^(?:miles?|nm|knots|kts|degrees)$/.test(tokens[i+1])) continue;
    const lead=tokens.slice(Math.max(0,i-7),i).join(" ");
    if (/^\d{3}$/.test(token) && /\b(?:heading|fly|turning|turn|left|right)(?: to| of)?$/.test(lead)) continue;
    // Supersede an altitude only when its correction is itself about altitude.
    if (tokens.slice((reports.at(-1)?.index ?? -1)+1,i).includes("correction")) reports.length=0;
    if (/\b(?:not|no|negative|never|unable|cannot|can t|cant|don t|dont)(?: (?:to|at|maintain|maintaining|hold|climb|descend|reach|altitude|flight|level))*$/.test(lead)) continue;
    // "At 4500, inbound to overfly midfield at 1500" describes two locations.
    if (reports.length) {
      const between=tokens.slice(reports.at(-1).index+1,i).join(" ");
      if (/\b(?:overfly|overflying|cross|crossing) (?:the )?midfield\b/.test(between)) continue;
      if (climb && before==="from" && Number(token)<reports.at(-1).value) continue;
      // A departure position report uses the altitude passed. A climb
      // instruction instead needs the target, not where the climb starts.
      if (climb && (/\b(?:climb|climbing|up)\b/.test(between) || before==="to" && tokens[reports.at(-1).index-1]==="from")) {
        reports.length=0;
      } else if (!climb && /^(?:for|to)$/.test(before)) continue;
    }
    const flightLevel = before==="level" && tokens[i-2]==="flight";
    if (flightLevel && !/^\d{3}$/.test(token)) continue;
    reports.push({value:Number(token)*(flightLevel ? 100 : shorthand ? 1000 : 1),index:i});
  }
  return reports.some(r=>r.value===null) ? [] : [...new Set(reports.map(r=>r.value))];
}

// This check-in needs both the observed altitude and the target. Keep
// “twelve hundred for forty-five hundred” in spoken order and apply a
// correction to one number at a time. Never infer one from the other.
function climbReport(text){
  if(/\b(?:ambiguous-number|descend|descending|level at|unable|negative|cannot|can t|down to|not|maintaining|squawk(?:ing)? \d+|heading)\b/.test(text))return [];
  const corrected=text.replace(/\b\d{3,5} correction (?=(?:leaving |passing |climbing (?:to )?)?\d{3,5}\b)/g,"");
  const reports=[...corrected.matchAll(/\b(?:\d{3,5}|\d\.\d)\b/g)];
  if(reports.length>2)return [];
  const [a,b]=reports;
  if(!a)return [];
  const feet=m=>m[0].includes(".")?Math.round(Number(m[0])*1000):Number(m[0]);
  if(!b){
    const target=/\b(?:for|climbing(?: to)?|to|up to) $/.test(corrected.slice(0,a.index));
    return target?[null,feet(a)]:[feet(a)];
  }
  const between=corrected.slice(a.index+a[0].length,b.index);
  if(/\b(?:from|out of|passing|leaving|through)\b/.test(between))return [feet(b),feet(a)];
  if(/\b(?:climbing to|for|up to) $/.test(corrected.slice(0,a.index)))return [];
  return [feet(a),feet(b)];
}

function matchesFreq(norm, freq) {
  const [whole, fraction] = String(freq).split(".");
  const tokens = norm.reports.split(" ");
  const forms = [whole+"."+fraction,whole+fraction,whole.slice(1)+"."+fraction,whole.slice(1)+fraction];
  if (whole==="121") forms.push("."+fraction);
  const matches=token=>forms.includes(token) || token.includes(".") && forms.includes(token.replace(/0+$/,""));
  const reports=tokens.filter(token=>matches(token) || /^(?:1[12]\d|13[0-6]|[1-3]\d)?\.\d+$/.test(token));
  const ok=reports.length>0 && reports.every(matches);
  return {ok,usedSlang:ok && !reports[0].startsWith(whole)};
}

// A bare three-digit group can be a heading on a vector readback.
// Isolate it first so "180 up to 3500" isn't read as 180 ft.
function readVector(reports) {
  const text=reports.replace(/\b\d{3} correction (?:heading )?(?=\d{3}\b)/g,"")
    .replace(/\b(\d{3})([1-9]\d00)\b/g,"$1 $2");
  const headings=[];
  const remaining=text.replace(/\b\d{3}\b/g,(number,index)=>{
    const lead=text.slice(0,index).trim();
    if (/\b(?:flight level|altitude|at|out of|passing|through|climb|climbing|maintain|up to|squawk|squawking)$/.test(lead) ||
        /^(?: feet| ft)\b/.test(text.slice(index+3))) return number;
    headings.push({number,index});
    return "#";
  });
  // The order of the words and the order of the intended maneuvers
  // can differ. Look between the two reports for a sequencing word.
  const target=[...text.matchAll(/\b\d{4,5}\b/g)].at(-1);
  const first=headings[0]?.index;
  const altitudeFirst=target?.index<first;
  const between=target && headings.length ? text.slice(Math.min(first,target.index),Math.max(first,target.index)) : "";
  const delayHeading=altitudeFirst
    ? /\b(?:then|before|followed by|prior to)\b/.test(between) || /^(?:aircraftid )?(?:after|once)\b/.test(text)
    : /\b(?:after|once|upon|when|until)\b/.test(between);
  return {headings,remaining,altitudeFirst,delayHeading};
}

const phoneticLetter = word => PHONETIC_TO_CHAR[word] || (/^[a-z]$/.test(word) ? word : null);
// A taxiway hold and a route are separate parts of the readback. Keep
// "at Hotel" attached to "holding short" in both the route and limit
// checks. Never lift Hotel out of "hold short of runway 14L at Hotel".
const taxiwayStop=/\bhold(?:ing)? short (?:(?:of|at) )?(?:the )?(?:taxiway )?(\w+)\b/g;
// “Via Alpha, short of Hotel” names a stop, not a second route leg.
// Separate it only for diagnostics. The hold check below still requires
// the pilot to say hold/holding and name the correct taxiway.
export function clippedTaxiwayStop(text) {
  if (/\bhold(?:ing)?\b/.test(text)) return;
  const stop=text.match(/\bshort (?:(?:of|at) )?(?:the )?(?:taxiway )?([a-z]+)(?= (?:aircraftid|roger|thanks|over)\b|$)/);
  if (stop && phoneticLetter(stop[1])) return stop;
}
function taxiwayHoldText(text) {
  // "Short of Hotel, we'll hold short of Hotel." The first mention
  // isn't an onward route. Keep both if the limits disagree.
  return text.replace(/\bshort (?:of|at) (?:taxiway )?([a-z]+) (?:we (?:ll|will) |i (?:ll|will) )?(?=hold(?:ing)? short (?:of |at )?(?:taxiway )?\1\b)/g,
      (all,word,index)=>phoneticLetter(word)&&!/\bhold(?:ing)? $/.test(text.slice(0,index))?"":all)
    .replace(/\bi (?:m|am|will|ll) (?=hold(?:ing)? short\b)/g,"")
    .replace(/\bat (?:the )?(?:taxiway )?([a-z]+) (?:we (?:are|re|ll|will) )?hold(?:ing)? short(?= (?:aircraftid|roger|thanks|over)\b|$)/g,
    (all,word)=>phoneticLetter(word)?"hold short of "+word:all);
}
// Ground can repeat a traffic hold while the pilot is already on a
// taxiway. "On Alpha" describes the current lane. "Via Alpha" would
// read back an onward route that hasn't been assigned.
function extraTaxiMovement(text,lane) {
  const rest=text.replace(taxiwayStop," ")
    .replace(/\bon (?:the )?(?:taxiway )?(\w+)\b/g,(all,word)=>phoneticLetter(word)===lane.toLowerCase()?"":all)
    .replace(/\b(?:exiting|vacating|clearing|coming off) (?:the )?runway\b/g," ")
    .replace(/\b(?:for|to) a (?=\w)/g," ");
  return /\b(?:runway|via|taxi|taxiing|turn(?:ing)?|continu(?:e|ing)|proceed(?:ing)?|moving|resume|onto|past|beyond|without)\b/.test(rest)||
    taxiRoute(rest).length>0;
}
// Extract the crossing as a unit. “At Foxtrot, cross 28R” and “cross
// 28R at Foxtrot” give the same instruction. “Via Alpha” elsewhere
// belongs to the onward route, even if the destination came first.
function crossingReadback(text) {
  const location="(?:at|on|via) (?:taxiway )?([a-z]+)";
  const clause=new RegExp("\\b(?:"+location+" )?cross(?:ing)? (?:"+location+" )?(?:the )?(?:runway )?(\\d{1,2})\\s*(left|right|center|l|r|c)?\\b");
  const match=text.match(clause);
  if (!match) return;
  const [,before,within,number,side]=match;
  let prefix=text.slice(0,match.index).trim();
  let suffix=text.slice(match.index+match[0].length).trim();
  const following=suffix.match(new RegExp("^"+location+"\\b"));
  let at=before || within || following?.[1];
  if (following && !before && !within) suffix=suffix.slice(following[0].length).trim();
  if (!at) {
    // "Delta, crossing two two center" and "cross two two center Delta"
    // are unambiguous when the intersection directly touches the crossing.
    const first=suffix.split(" ")[0],last=prefix.split(" ").at(-1);
    if(phoneticLetter(last) && !/\b(?:taxi|via)\b/.test(prefix)){
      at=last;
      prefix=prefix.slice(0,-last.length).trim();
    } else if(phoneticLetter(first)){
      at=first;
      suffix=suffix.slice(first.length).trim();
    }
  }
  const route=prefix+" cross "+suffix;
  // The destination can lead a readback. Moving or stopping before
  // crossing is a different instruction unless explicitly ordered by "after".
  const beforeCross=/\b(?:via|taxi|then|before|first|followed by|turn onto|hold(?:ing)? short)\b/.test(prefix) ||
    taxiRoute(prefix).length>0;
  const reversed=(beforeCross && !/\bafter$/.test(prefix)) ||
    /\bafter (?:taxi|turn|taking|contact|hold)\w*\b/.test(suffix) ||
    /\bhold(?:ing)? short\b.*\b(?:then|before) (?:taxi|turn|continue|take|via)\b/.test(suffix);
  return {at:phoneticLetter(at),runway:String(+number)+(side?.[0]||""),route,reversed,
    repeated:!!(before && within) || /\bcross(?:ing)?\b/.test(prefix+" "+suffix)};
}

// The crossing itself was removed by crossingReadback. Any remaining
// runway references on the onward route must agree with the clearance.
function matchesContinuation(text, runway) {
  if (!matchesRunway({digitText:text,text},runway)) return false;
  if (/\b\d{1,2}\s*(?:left|right|center|l|r|c) (?:left|right|center|l|r|c)\b/.test(text)) return false;
  const references=text.matchAll(/\b(runway |and |or )?(\d{1,2})\s*(left|right|center|l|r|c)?\b/g);
  for(const [,explicit,number,side] of references) {
    if((explicit || side) && String(+number)+(side?.[0]||"")!==runway.toLowerCase())return false;
  }
  return true;
}

// Read the complete route, with or without "via". A crossing intersection,
// the end of the aircraft registration and the ATIS letter are separate.
function taxiRoute(text) {
  // A pilot can explicitly replace the route. A correction to a later
  // runway or callsign must not also discard the route already read back.
  text=text.split(/\bcorrection (?=via |taxi via )/).at(-1);
  // In “clear of runway 28R at Foxtrot, taxi via Bravo”, Foxtrot
  // describes the exit. Never discard a route leg just because another
  // “via” follows it, or give credit for an exit without a route.
  const words = text.replace(/\b(?:clear of|vacated|off) (?:the )?(?:runway )?(?:\d{1,2}[lrc]?|[a-z]+(?: [a-z]+)?) (?:left |right |center )?(?:at|on) (?:taxiway )?[a-z]+\b/g," ")
    .replace(/\b(?:information|atis|info) [a-z]+\b/g, " ")
    .replace(/\b(?:zulu|z) ramp\b/g," ramp ")
    .replace(/\b(?:(?:turn|a) )?(?:left|right) (?:on|onto|at) /g, " via ")
    .replace(/\b(?:have a (?:good|nice|great) (?:one|day|evening|night|flight)|thanks a lot)\b/g, " ")
    .replace(/\bi (?:will|ll|am)\b/g, " ")
    .trim().split(/\s+/);
  const route = [];
  let suffix = 0;
  for (let i = 0; i < words.length; i++) {
    const token = words[i];
    if (/^(?:november|n)$/.test(token) && /^\d/.test(WORD_TO_DIGIT[words[i+1]] || words[i+1])) continue;
    if ((suffix || token !== "to" && token !== "for") && /^\d+$/.test(WORD_TO_DIGIT[token] || COMPOUND_NUMS[token] || token)) {
      suffix = 2;
      continue;
    }
    const code = phoneticLetter(token);
    if (code && suffix) {
      suffix--;
      continue;
    }
    suffix = 0;
    if (code) route.push(code);
  }
  return route;
}

// A clipped "Papa" often comes back as "Pop". Require registration digits
// and at most one preceding letter. Never infer a letter from the answer key
// or rewrite standalone words in ATIS and taxi instructions.
function repairClippedPapa(text) {
  return text.replace(/\b([a-z]*?)(?:pop|popp|pap)\b/gi, (word, joined, offset) => {
    if (joined && !PHONETIC_TO_CHAR[joined.toLowerCase()]) return word;
    const before = text.slice(0, offset).toLowerCase().match(/[a-z0-9]+/g) || [];
    let last = before.pop();
    const separate = !joined && (PHONETIC_TO_CHAR[last] || /^[a-z]$/.test(last));
    if (separate) last = before.pop();
    const digit = w => WORD_TO_DIGIT[w] || COMPOUND_NUMS[w] || w;
    if ((last === "to" || last === "for") && !/^\d+$/.test(digit(before.at(-1)))) return word;
    const pattern = joined || separate ? /^n?\d+$/ : /^n?\d+[a-z]?$/;
    if (!pattern.test(digit(last))) return word;
    return joined ? joined + " Papa" : "Papa";
  });
}

export function interpretTransmission(text,spec,ctx) {
  // Preserve the registration suffix before normalizing ranges.
  // “N816NM, 6NM north” contains just one distance.
  if(ctx.liveID)text=text.replace(idNM,"$1 November Mike");
  if(ctx.liveID&&ctx.abbrevAllowed)
    text=text.replace(/(^|,\s*)(\d)nm(?=\s*(?:,|\.?$))/gi,"$1$2 November Mike");
  text = normalizePosition(text);
  // Courtesies can follow a runway, an exit, a frequency or the call sign.
  // Collapse the entire courtesy to one word so the connector can't become
  // a fourth digit. Leave every operational word and other number intact.
  text=text.replace(/\b(?:thanks|thank you) (?:so much )?(for|four) (?:the|your|all the) (?:help|patience|assistance|heads[ -]up)\b/gi,
    (phrase,word)=>ctx.voice||word.toLowerCase()==="for"?"thanks":phrase);
  // Preserve typed or dictated prefixes joined directly to the digits.
  // A compact N-number already has its own token in matchesCallsign.
  if(ctx.liveID)text=text.replace(joinedPrefix,"$1 ")
    // Separate letters from dictation can otherwise read as units or
    // articles, e.g. “N 738 K T” or “November nine one four C A”.
    .replace(idLetters,(phrase,prefix,a,b,offset,raw)=>{
      if(!b&&a.toLowerCase()==="a"&&/^\s+(?:student|local|training|flight|single|twin)\b/i.test(raw.slice(offset+phrase.length)))return phrase;
      return prefix+" "+spellString(a+(b||""));
    });
  // "Say again the taxiing instructions" describes the instructions.
  // Keep a separate "taxiing via ..." as a conflicting movement.
  if(spec.requestRepeat)text=text.replace(/\btaxiing (?=instructions?\b)/gi,"taxi ");
  if(!ctx.voice)return text;
  // A hesitation before a bare "Ground" or "Tower" is still a bare
  // address. Keep the name, if any, from the original transcript.
  text=text.replace(stationHesitation,"");
  if(ctx.airport?.id==="KSQX"){
    text=text.replace(/\b(?:(?:north )?northwest(?:bound)?|northwest north) (?=ramp\b)/gi,"north ");
  }
  // In a downwind position report the decoder may split “abeam” into
  // separate sounds. Require both the leg and the landmark.
  if(spec.ctafClosing)text=text.replace(/\bdownwind (?:to beam|a beam|to be in) the numbers\b/gi,"downwind abeam the numbers");
  // A clipped final T in “lost sight” is often decoded as “lost side”.
  // Limit this repair to an explicit loss of visual contact with traffic.
  text=text.replace(/\blost (?:side|site) of ((?:the |that )?(?:traffic|aircraft|him|her|it|them))\b/gi,"lost sight of $1");
  // “Straight in” often sounds like “straight and” on a clipped radio.
  // Keep this limited to a runway followed by a final report.
  text=text.replace(/\bstraight and (?=runway\b[^.]*\bfinal\b)/gi,"straight in ");
  if(spec.callsign !== false) text=repairClippedPapa(text);
  if(ctx.airport?.id==="KSQF" && spec.ctafClosing)text=matchFieldName(text);
  return matchRadioPhrases(text,ctx);
}

// Editable choices for the pilot. These never enter normalization, grading
// or the acoustic decoder. Keep both numbers audible in the review UI.
export function transcriptEdits(text,spec){
  if(/\b(?:negative|not|unable|never|no|correction|cancel)\b/i.test(text))return [];
  const edits=[];
  const keywords=(spec.keywords||[]).flatMap(k=>k.any||[]);
  if(keywords.some(k=>/^\d+ miles /.test(k))){
    const m=text.match(/\b(two|twelve) miles? (?=(?:north|south|east|west))/i);
    if(m && !/\b(?:one|twenty|thirty) $/i.test(text.slice(0,m.index))){
      edits.push({from:m[0].trim(),to:(m[1].toLowerCase()==="two"?"twelve":"two")+" miles"});
    }
  }
  if(spec.altitude){
    // Spoken digit groups like "three zero five zero" can be 3050 or
    // a missegmented "three thousand five hundred". Never swap silently.
    const m=text.match(/\b(\w+) zero (\w+) zero(?= (?:feet|with|information|inbound|request)|$)/i);
    if(m){
      const a=DIGITS_TTS.indexOf(m[1].toLowerCase()), b=DIGITS_TTS.indexOf(m[2].toLowerCase());
      if(a>0 && b>0)edits.push({from:m[0],to:altitudeWords(a*1000+b*100)});
    }
  }
  if(keywords.includes("direct")){
    const m=text.match(/\bproceed (?:to|two) right\b(?! (?:base|downwind|traffic|turn|crosswind|heading))/i);
    if(m)edits.push({from:m[0],to:"proceed direct"});
  }
  return edits;
}

/**
 * Evaluate a pilot transmission (spoken or typed) against step expectations.
 * Returns { passed, perfect, needsReadback, checklist, missingCritical, missingStandard, polishTips, summary, score }.
 */
export function evaluateTransmission(rawText, spec, ctx) {
  const { callsign, weather, airport, abbrevAllowed } = ctx;
  // A live controller can shorten the ID during a lesson. A handoff
  // resets that permission even if a generic readback allows short IDs.
  const towered=airport?.type==="towered" || !!spec.radarService;
  const ctaf=airport?.type==="nontowered" && !spec.radarService;
  const allowShort=ctaf || (towered ? abbrevAllowed ?? spec.allowAbbrev ?? false : spec.allowAbbrev ?? abbrevAllowed);
  const norm=normalizeAviationText(interpretTransmission(rawText,spec,ctx),callsign,allowShort?airport:null);
  const cs=spec.callsign!==false && matchesCallsign(norm,callsign,allowShort,!!spec.taxiways,ctx.liveID);
  // Keep a boundary where the registration was. Its digits and phonetic
  // suffix must not double as an ATIS code, taxiway, runway or vector.
  const identified=cs && (cs.ok || cs.earlyAbbrev);
  const prefix=identified ? cs.prefix??norm.words.slice(0,cs.start) : [];
  let namedType="",doublePrefix=false;
  // In “we have the Cherokee, Two Sierra Papa” the type names the
  // traffic. In “traffic in sight, Cherokee Two Sierra Papa” it is ours.
  if(identified){
    // Some decoders return “N 816 CM”. Interpret a separate N only
    // immediately before the matched registration, never in the route.
    if(ctx.liveID&&/^(?:n|nov)$/.test(prefix.at(-1)))prefix[prefix.length-1]="november";
    const length=aircraftPrefix.test(prefix.at(-1)||"")?1:/^(?:twin star|vision jet)$/.test(prefix.slice(-2).join(" "))?2:0;
    const prior=prefix.at(-length-1);
    const lookingFor=prior==="for" && /^(?:looking|searching|watching)$/.test(prefix.at(-length-2));
    // In “hold short of November, N816CM” the registration already
    // includes N. A lone “November Six Charlie Mike” is just the ID,
    // even after “hold short of the”, and cannot supply a hold limit.
    const taxiNovember=ctx.taxiReadback && prefix.at(-1)==="november";
    const aircraftName=taxiNovember?!/^n\d/.test(norm.words[cs.start]):
      !/^(?:the|that|a|see|spotted|following|follow|behind|got|have)$/.test(prior);
    if(length && !lookingFor && aircraftName &&
       !(prefix.at(-1)==="star" && /^(?:to|direct|at|for|from|over|of)$/.test(prior))) {
      namedType=prefix.splice(-length).join(" ");
      // Either order of "Skyhawk November" uses two prefixes. Limit
      // this cue to the introduction. "Information November" and a
      // type at the end of a traffic report may belong there.
      if(spec.facility){
        const previous=initialType.exec(prefix.join(" "))?.[1];
        if(previous && (previous==="november")!==(namedType==="november")){
          if(previous!=="november")namedType=previous;
          prefix.splice(-previous.split(" ").length);
          doublePrefix=true;
        }
      }
    }
  }
  const body=identified ? parseNumbers([...prefix,"aircraftid",...norm.words.slice(cs.end)]) : norm;
  const spoken = pilotPhrases(body.text);
  // A request for help is a valid alternative only when this Ground
  // clearance has a scripted, graded route to give one turn at a time.
  // If the pilot also reads a route or crossing, check it in full.
  const progressive=!!(towered && (spec.canProgressive || spec.progressiveInitial) &&
    /\b(?:progressive(?:s|ly)?|step by step (?:taxi |taxiing )?(?:instructions|directions|guidance)|taxi instructions one at a time)\b/.test(spoken));
  // A location is useful to Ground. A taxiway stated as part of a route,
  // even without "via", must still be checked against the instruction.
  const progressDetails=progressive && spoken
    .replace(/\b(?:we|i) (?:d|ll|re|m)\b/g," ")
    .replace(/\b(?:at|on|from|near) (?:taxiway )?[a-z]+\b/g," ")
    .replace(/\b(?:zulu ramp|f b o|hold(?:ing)? short (?:of )?(?:taxiway )?[a-z]+)\b/g," ");
  const helpOnly=progressive && !spec.progressiveInitial && !/\b(?:via|cross|crossing|taxiing|turn(?:ing)? (?:on|onto|left|right))\b/.test(spoken) &&
    !progressDetails.split(" ").some(t=>PHONETIC_TO_CHAR[t] || /^[b-hj-z]$/.test(t));
  const invalidRequest=progressive && (
    (spec.progressiveInitial && /\b(?:cross(?:ing)?|via|hold(?:ing)? short|taxiing onto)\b/.test(spoken)) ||
    /\b(?:negative|not|don t|dont|no|cancel|without|decline|unable to request|cleared|takeoff|rolling|moving|enter(?:ing)?|line up|taking|proceeding|tower|approach|departure frequency)\b/.test(spoken) ||
    !/\b(?:request(?:ing)?|need|please|like|can|could|progressive taxi|progressive instructions|progressives)\b/.test(spoken) ||
    (helpOnly && /\bhold(?:ing)? short\b/.test(spoken) && !spec.holdShort && !spec.holdTaxiway));
  if(helpOnly){
    const namesLimit=/\bhold(?:ing)? short\b/.test(spoken);
    const limit=namesLimit && spec.holdShort;
    const other=limit ? body.digitText.replace(/\bhold(?:ing)? short (?:of )?(?:the )?(?:runway )?\d+(?:\s*(?:left|right|center|l|r|c))?\b/g,"") : body.digitText;
    const namesRunway=/\brunway\b|\b\d+[lrc]?\b/.test(other.replace(/\b1 at a time\b/,""));
    const target=spec.runway || spec.destination;
    spec={callsign:true,allowAbbrev:spec.allowAbbrev,similarCallsigns:spec.similarCallsigns,holdShort:limit,
      holdTaxiway:namesLimit && spec.holdTaxiway,
      ...(namesRunway && target && {runway:target,runwayCritical:true}),
      unexpectedRunway:namesRunway && !target};
  }
  // A refusal changes the rest of the circuit. Never choose that branch
  // for “unable to hear” or an unrelated use of the same word.
  const refusal=(spec.shortApproach || spec.declineShortApproach) &&
    /\b(?:(?:unable|negative)(?=$| (?:aircraftid|request|due|would|sir|thanks|we|i)\b)|(?:unable|cannot|negative) (?:to |on )?(?:make |accept |do |fly )?(?:that |the |a )?short(?: approach)?)\b/.test(spoken) &&
    !/\b(?:cleared|turning (?:right |left )?base|not unable|cannot hear|affirm(?:ative)?|we can|i can|will (?:make|fly) (?:a )?short)\b/.test(spoken);
  // Declining a late runway change is a decision, not a landing
  // clearance. Don't make that decision for “unable to copy” or when
  // the pilot is actually trying to decline the original runway.
  const declineChange=spec.runwayChange && declinesRunwayChange(pilotPhrases(body.digitText),spec);
  const declined=declineChange || (!!spec.shortApproach && refusal);
  if (declined) spec={callsign:true,allowAbbrev:spec.allowAbbrev,keywords:[
    {label:declineChange?"Decline the runway change":"Decline the short approach",any:["unable","negative","cannot"],critical:true}
  ]};
  const vector=spec.heading && readVector(body.reports);
  if (spec.freq && spec.keywords?.some(k=>k.any?.some(s=>/^squawk \d{4}$/.test(s)))) {
    // A frequency followed immediately by a four-digit transponder code.
    // Split by group widths only, never by matching the assigned values.
    body.digitText=body.digitText.replace(/\b(1[12]\d\.\d{1,3})([0-7]{4})\b/g,"$1 $2");
    body.reports=body.digitText;
  }

  const repeat=/\b(?:say again|repeat)\b/.test(spoken);
  const slow=/\b(?:speak|say|read|talk) (?:a (?:bit|little) )?(?:slower|(?:more )?slowly)\b/.test(spoken) ||
    (repeat && /\b(?:slower|slowly)\b/.test(spoken));
  if (!spec.requestRepeat && (repeat || slow)) {
    return {
      passed: false,
      perfect: false,
      sayAgain: true, slow, repeatPart:requestedPart(spoken),
      needsReadback: false,
      checklist: [],
      missingCritical: [],
      missingStandard: [],
      polishTips: ["If you missed one part, name it. Try “say again altitude” or “say again taxi instructions.”"],
      summary: "Requested a repeat.",
      score: null,
    };
  }

  const checklist = [];
  let altitudes = [];
  let omittedDetail=null,needsAtis=false,withoutAtis=false;
  const missingCritical = [];
  const missingStandard = [];
  const polishTips = [];
  const positiveNotes = [];
  let totalWeight = 0;
  let earnedWeight = 0;

  // Offer one correction at a time. Keep coaching independent of grading.
  let retryHint = "", standardHint = "";
  const checkItem = (ok, label, critical = false, hint = "") => {
    const w = critical ? 2 : 1;
    totalWeight += w;
    checklist.push({ label, ok, critical });
    if (ok) {
      earnedWeight += w;
    } else if (critical) {
      missingCritical.push(label);
      retryHint ||= hint;
    } else {
      missingStandard.push(label);
      standardHint ||= hint;
    }
  };

  if(progressive){
    checkItem(!invalidRequest && !spec.unexpectedRunway,"Request progressive taxi",true,
      "Stay stopped. Give Ground your callsign and ask for progressive taxi. Don’t add a clearance you’re unsure of.");
  }
  if(spec.declineLAHSO){
    // A short “unable” is unambiguous in reply to this offer. “Unable
    // to hear” or accepting a restriction as well would change the call.
    const refuse=/\b(?:unable|negative|cannot|can t|decline)(?: (?:to )?(?:accept )?(?:the )?(?:hold short|land and hold short|lahso|laso|restriction))?(?= (?:aircraftid|request|need|we|student|due|runway|would|of|please)|$)/.test(spoken);
    const accept=/\b(?:not unable|cleared|will (?:hold|land)|can hold|accepting|able to hold|holding short|roger|wilco)\b/.test(spoken);
    checkItem(refuse && !accept,"Decline land and hold short",true,
      "Tell Tower you’re unable to accept the restriction. Ask for the full runway.");
    if(refuse && !/\b(?:full (?:length|runway)|entire runway)\b/.test(spoken))
      positiveNotes.push("“Unable” declines the restriction. Add “request full length” to tell Tower what you need.");
  }

  // Distinguish a shorthand position report from an incorrect direction
  // or an incomplete readback of an assigned turn.
  let heardIntent = null;
  const hasPhrase = (p) => {
    // Speech correction uses “minutes” for the unit even in “a minute”.
    const literal=p.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${literal.replace(/\bminute$/,"minutes?")}\\b`);
    return re.test(spoken) || (/\d/.test(p) && re.test(body.digitText)) ||
      !!(spec.progressiveInitial && progressive && re.test(spoken.replace(/\bprogressive (?=taxi\b)/g,"")));
  };
  const scoreKeyword = (kw) => {
    if (kw.intent) {
      heardIntent = landingIntent(spoken);
      if (kw.optional && !heardIntent) return;
      if (heardIntent==="conflict" || heardIntent==="option" || (airport?.type==="towered" && ["low","stopgo"].includes(heardIntent))) {
        checkItem(false,"Clarify your intentions for this exercise (full stop or touch and go)",true);
        return;
      }
      checkItem(Boolean(heardIntent), kw.label, Boolean(kw.critical),
        "Include what you plan to do after touchdown. Choose full stop or touch and go.");
      return;
    }
    // An omitted intention is a coaching item. An explicit opposite
    // intention must not earn credit via the words "in the pattern".
    if (kw.stayingInPattern && /\b(?:(?:not|never|negative) (?:(?:remain(?:ing)?|stay(?:ing)?) )?(?:in the (?:traffic )?pattern|closed traffic)|(?:leaving|departing|exiting) (?:the )?(?:traffic )?pattern)\b/.test(norm.text)) {
      checkItem(false,kw.label,true,"You’re flying another lap. Tell traffic you’re staying in the pattern.");
      return;
    }
    const side = (kw.label.match(/^(?:midfield |entering )?(left|right) (base|downwind|crosswind|closed|traffic)/i) || []).slice(1).map((x) => x.toLowerCase());
    const position=kw.any.find(p=>/^\d+ miles (?:north|south|east|west)/i.test(p));
    if (position) {
      const [distance,,bearing]=position.toLowerCase().split(" ");
      const reports=positions(body.digitText);
      if(!reports.length)omittedDetail="position";
      const ok=reports.length>0 && reports.every(m=>m[1]===distance && m[2]===bearing);
      checkItem(ok,kw.label,Boolean(kw.critical),`Give your distance and direction together. Your position is ${position.replace(/^1 miles /,"1 mile ")} of the field.`);
      if (!ok) polishTips.push(reports.length
        ? "Check the position. I heard "+reports.map(m=>m[1]+(m[1]==="1"?" mile ":" miles ")+m[2]).join(" and ")+"."
        : "Give your distance and direction from the airport together.");
      return;
    }
    let phrases = kw.any;
    const pattern=phrases.find(p=>/^(left|right) (?:closed )?traffic$/.test(p));
    if (pattern) {
      const expected=pattern.split(" ")[0];
      const contrary=expected==="right"?"left":"right";
      const wrongSide=new RegExp("\\b"+contrary+" (?:traffic|closed traffic|pattern)\\b");
      const declined=new RegExp("\\b(?:not|negative|unable to)(?: make)? "+expected+" (?:traffic|closed|pattern)\\b");
      if (wrongSide.test(spoken) || declined.test(spoken)) {
        checkItem(false,kw.label,true,"The pattern in this exercise uses "+expected+" traffic.");
        return;
      }
    }
    if(phrases.includes("cleared into bravo")){
      phrases=[...phrases,"cleared bravo airspace","cleared the bravo airspace","cleared class bravo","cleared into the class bravo"];
      if(/\b(?:negative|not|no|never|unable|cancelled|outside|without)\b/.test(norm.text))phrases=[];
    }
    if(phrases.includes("remain outside") && /\b(?:negative|not|no|never|unable|cannot|inside|without)\b/.test(spoken))phrases=[];
    if(phrases.includes("direct") && /\b(?:negative|not|never|unable|turn (?:left|right))\b/.test(norm.text))phrases=[];
    if (side.length) {
      if(side[1]==="downwind" && spec.ctafClosing && ["overhead","diagonal"].includes(spec.patternEntry) &&
          /\b(?:45|forty five|four five)\b/.test(spoken) && /\b(?:join|joining|into|for|enter|entering|entry)\b/.test(spoken) &&
          !/\b(?:left|right|base|final|crosswind|negative|wrong|opposite)\b/.test(spoken) && hasPhrase("pattern")){
        checkItem(true,"Pattern entry");
        positiveNotes.push("Name the leg too, “"+side[0]+" downwind”, to help traffic find you.");
        return;
      }
      if (side[1]==="downwind" && spec.ctafClosing && !spec.altitude &&
          /\b(?:rolling|taking (?:the )?runway|(?:approaching|turning) (?:right |left )?base from)\b/.test(spoken)) {
        checkItem(false,kw.label,true,"Report the leg you’re on now, before describing the next turn.");
        return;
      }
      const other = side[0] === "left" ? "right" : "left";
      if (side[1]==="downwind" && hasPhrase("downwind") && !spec.altitude &&
          (spec.ctafClosing || ctx.positionReport || /^midfield /i.test(kw.label))) {
        const conflict=hasPhrase(other+" traffic") || hasPhrase(other+" closed traffic");
        if(conflict){
          checkItem(false,kw.label,true,`Check your direction. This pattern uses ${side[0]} traffic.`);
          return;
        }
        if(!/\b(?:left|right) downwind\b/.test(spoken) &&
            !/\b(?:negative|unable|not|never|no|cannot|wrong|opposite|left turn|right turn)\b/.test(spoken)){
          const named=hasPhrase(side[0]+" traffic") || hasPhrase(side[0]+" closed traffic");
          checkItem(true,named?kw.label:"Downwind");
          // After the assignment, a position report can be terse. A
          // clearance readback still needs the assigned pattern side.
          const established=spec.patternEntry==="direct" || (towered && ctx.positionReport && !spec.facility);
          if(!named)(established?positiveNotes:polishTips).push(`Say “${side[0]} downwind” to make it easier for other pilots to find you.`);
          return;
        }
      }
      phrases = kw.any.filter((p) => /\b(left|right)\b/i.test(p));
      if (!phrases.length) phrases = [`${side[0]} ${side[1]}`];
      if (new RegExp(`\\b(?:not|no|never|negative|(?:unable to|cannot|not) (?:join|enter|turn|joining|turning|entering)) (?:the )?${side[0]} ${side[1]}\\b`).test(spoken))phrases=[];
      if (hasPhrase(`${other} ${side[1]}`)) {
        phrases = [];
        polishTips.push(`You said "${other} ${side[1]}", but this pattern is ${side[0]} traffic. Saying the wrong side can send other pilots looking in the wrong place (AC 90-66C).`);
      }
    }
    let hint = kw.hint;
    if (spec.towerCallsBase && !hint && (phrases.includes("base") || phrases.some(s=>s.startsWith("extend")))) {
      hint = "Tower will call the turn. Stay on downwind and confirm who will call base.";
    }
    if (spec.positionNow && !hint) hint = "You’ve reached the reporting point. Give Tower your position now and your callsign.";
    if (!hint && side.length) {
      const leg = side[1]==="closed" ? "closed traffic" : side[1];
      hint = `Include the direction when you say “${side[0]} ${leg}”.`;
    }
    checkItem(pilotMeaning(spoken, body.digitText, kw, spec) ?? phrases.some(hasPhrase), kw.label, Boolean(kw.critical), hint);
  };

  // Display the checklist in the order of a typical call:
  // 1. Who you're calling -> 2. Who you are -> 3. Where you are (Position, Altitude, ATIS)
  // -> 4. What you want / Readback (Intentions/Clearance, Runway, Taxiways, Hold/Cross, Freq)
  // -> 5. CTAF Closing airport name

  // A time-critical CTAF alert can be brief. Omitted context earns one
  // coaching note. Explicit conflicts and tower instructions stay strict.
  const brief = spec.ctafGoAround && spec.ctafClosing && airport?.type==="nontowered" && hasPhrase("go around");
  let coachAirport=false, coachRunway=false;
  if (brief) {
    const otherStation=norm.text.replaceAll(airport.shortName.toLowerCase(),"")
      .replace(/\b(?:left|right)(?: closed)? traffic\b/g,"");
    if (/\b(?:tower|regional|municipal|field|airport|county)\b|^twin star traffic\b|^[a-z]+ traffic\b/.test(otherStation)) {
      checkItem(false,"Check the airport name",true);
    }
    if (/\b(?:(?:not|never|no|negative|unable|cancel|dont|don t|won t|wont) (?:to )?go around|landing|continuing to land|full stop|touch and go)\b/.test(norm.text)) {
      checkItem(false,"Confirm the go-around",true);
    }
  }

  // 1. Facility / Airport name
  // “Butler traffic ... Butler” is a local CTAF usage. Restrict this to
  // the two name slots at this field. Never shorten a destination, a
  // controller's name or a different airport on the same frequency.
  const localName=spec.ctafClosing && airport?.id==="KSQA";
  const localOpening=localName && /^butler traffic /.test(spoken);
  const localClosing=localName && /\bbutler(?: traffic)?$/.test(norm.text);
  if(localOpening || localClosing)positiveNotes.push("You’ll hear “Butler” locally. “Butler County” at both ends helps visiting pilots identify the field.");
  const libertyCTAF=!!(spec.ctafClosing && airport?.towerClosed && airport?.id==="KSQM");
  // A short false start before a complete station and an identified
  // pilot can sound like a stray article or preposition. Only disregard
  // it for the address check. Never supply a missing airport or unit.
  const opening=ctx.liveID&&ctx.voice&&identified?spoken.replace(
    /^(?:a|an|the|at|of|in|is|and|uh|um|ah|hi|hello|hey|okay|well|so) (?=(?:liberty (?:municipal )?|summit (?:metro )?)(?:ground|tower) aircraftid\b)/,""):spoken;
  const address=opening
      .replace(/^(?:morning|afternoon|evening) (?=(?:[a-z]+ ){0,2}(?:ground|tower|approach|departure)\b)/,"")
      .replace(/^[a-z]+(?: [a-z]+)? (?:tower|ground|departure|approach) correction (?=[a-z]+(?: [a-z]+)? (?:tower|ground|departure|approach)\b)/,"")
      .replace(/^liberty municipal (?=traffic\b)/,m=>libertyCTAF?"liberty ":m)
      .replace(/^summit metro (?=(?:tower|ground)\b)/,"summit ")
      .replace(/^liberty municipal (?=(?:tower|ground)\b)/,"liberty ")
      .replace(/^squawk regional (?=tower|ground|departure|approach)/,"squawk ")
      .replace(/^squawk (?=(?:international|municipal) (?:tower|ground|approach))/,"");
  if (spec.facility) {
    const opts = [].concat(spec.facility).map((x) => x.toLowerCase());
    const towered=airport?.type==="towered" || !!spec.radarService;
    // Match the addressed station, not a later request like "ready for departure".
    const ok = spec.ctafClosing && airport
      ? localOpening || address.startsWith(airport.shortName.toLowerCase()+" traffic ")
      : towered ? opts.some(o=>address.startsWith(o+" "))
      : opts.some(o => address.includes(o));
    if (brief && !ok) coachAirport=true;
    else {
      const station=towered && Object.values(airport.freqs || {}).find(f=>f.label?.toLowerCase()===opts[0]);
      const otherField=spec.ctafClosing && !ok && /^(?:[\w-]+ ){1,3}traffic\b/.test(address);
      const reversed=spec.ctafClosing && airport && !ok && identified &&
        address.split("aircraftid")[1]?.includes(airport.shortName.toLowerCase()+" traffic ");
      checkItem(ok, spec.facilityLabel || station?.label || `Facility (${opts[0]})`, towered || Boolean(otherField || reversed || spec.facilityCritical),
        spec.ctafClosing && airport ? `Start with “${airport.shortName} traffic” so pilots know which airport you mean.` :
          `Address ${station?.label || opts[0]} before giving your callsign.`);
      if (!ok && station && airport.id==="KSQR" && /^squawk field (?:tower|ground|approach|departure|traffic)\b/.test(norm.text)) {
        polishTips.push(`Squawk Field is non-towered. You’re at Squawk Regional. Start with “${station.label}”.`);
      }
    }
  } else if (airport?.type==="towered" && airport.freqs && spec.runway && !spec.freq) {
    // Already on frequency, a pilot can leave the station off. An explicit
    // address to another field is different. Ignore destinations and handoffs.
    const station=address.match(/^(?:squawk(?: field)?|liberty|summit|international|butler county|twin star) (?:tower|ground|approach|departure|traffic)\b/)?.[0];
    if (station && !Object.values(airport.freqs).some(f=>f.label?.toLowerCase()===station))
      checkItem(false,"Check the airport name",true,"Check the station name on the radio before transmitting.");
  }

  // 2. Callsign — always required
  if (spec.callsign !== false) {
    // In a broadcast the first aircraft is the caller. Naming our own
    // registration as traffic to follow doesn't identify the sender.
    // A readback to ATC can legitimately end with the pilot's callsign.
    const before=body.digitText.split("aircraftid")[0].split(/\bcorrection\b/).at(-1).trim();
    const wrongType=wrongAircraftName(namedType,callsign);
    const misidentified=wrongType || identified && (spec.ctafClosing || spec.facility) &&
      (before.match(aircraftRegistration) ||
       /\b(?:following|behind|follow|(?:giving way|give way|yielding) (?:to|2)|(?:holding|waiting|looking|watching) (?:for|4))(?: the)?$/.test(before));
    const ambiguous=towered && cs.abbreviated && (spec.similarCallsigns || !canAbbreviate(callsign,ctx.traffic));
    // Live controllers explicitly request a full ID after identification
    // fails. This affects the retry tip only, never the current ID check.
    const shortOK=!ctx.liveID && towered && allowShort && canAbbreviate(callsign,ctx.traffic);
    let heardID=callsign.displayFull;
    if(identified && !ambiguous && !misidentified){
      const id=cs.abbreviated?callsign.shortChars:callsign.body;
      if(namedType==="november" || !namedType && norm.words[cs.start]?.startsWith("n"))heardID="N"+id;
      else if(cs.abbreviated)heardID=cs.labeled?callsign.displayShort:id;
    }
    checkItem(Boolean(identified && !misidentified && !ambiguous), `Callsign (${heardID})`, true,
      ambiguous?`Another aircraft has a similar callsign. Use “${callsign.fullSpoken}” to avoid confusion.`:
      wrongType?`Check the aircraft name. You can use “${callsign.type}” for this aircraft.`+(shortOK?` Here, “${callsign.slangSpoken}” alone also works.`:""):
      misidentified?"Give your callsign immediately after the station, before describing the other aircraft.":
        shortOK?`This controller shortened your callsign. Give “${callsign.abbrevSpoken}” or just “${callsign.slangSpoken}”.`:
        `Identify your aircraft using your full callsign, “${callsign.fullSpoken}”.`);
    if (ctaf && cs.abbreviated && !misidentified) {
      positiveNotes.push("A full callsign like “"+callsign.fullSpoken+"” helps nearby pilots tell similar aircraft apart.");
    } else if (cs.earlyAbbrev && !ambiguous && !misidentified) {
      polishTips.push(`Abbreviating early cost points. Use “${callsign.fullSpoken}” on first contact, including after a handoff. Wait for this controller to shorten it first (AIM 4-2-4).`);
    } else if(doublePrefix && !misidentified){
      polishTips.push(`Use one prefix. With the make or model, drop “November.” The full registration alone starts with “November” (AIM 4-2-4).`);
    } else if (towered && spec.facility && !allowShort && cs.ok && !cs.labeled && !misidentified) {
      polishTips.push(`On first contact, identify the aircraft with “${callsign.fullSpoken}” or the full November registration. Use the full ID again with a new controller.`);
    }
  }

  // Split keywords into Position/Leg (before Runway), General Intentions, and Post-Runway Intentions (Full stop / Touch and go)
  const posKws = [];
  const otherKws = [];
  const afterRwyKws = [];
  for (const kw of spec.keywords || []) {
    if (/^(position|location|midfield|overflying|left downwind|right downwind|left base|right base|left crosswind|right crosswind|final|short final|holding short)/i.test(kw.label)) {
      posKws.push(kw);
    } else if (kw.afterRunway || /^(full stop|touch and go|remaining in)/i.test(kw.label)) {
      afterRwyKws.push(kw);
    } else {
      otherKws.push(kw);
    }
  }

  // 3a. Position / Location
  for (const kw of posKws) {
    scoreKeyword(kw);
  }

  // 3b. Altitude (right after position, matching "10 miles south at 3,000")
  if(spec.climbReport){
    const [passing,assigned]=climbReport(body.reports);
    const {leaving,target}=spec.climbReport;
    checkItem(passing===leaving,"Leaving "+leaving.toLocaleString("en-US")+" ft",true,
      "Give the altitude you’re passing first. You’re leaving "+altitudeWords(leaving)+" feet.");
    checkItem(assigned===target,"Climbing to "+target.toLocaleString("en-US")+" ft",true,
      "Add the assigned altitude after “climbing to.” You’ll level off at "+altitudeWords(target)+" feet.");
  }
  if(spec.crossingFt){
    // The inbound altitude and the intended crossing height are different
    // reports. Validate an explicit plan without requiring a second number.
    const plan=patternHeights(body.reports,airport.tpa).match(/\b(?:overfly|overflying|cross|crossing|fly over|over) (?:the )?(?:field|midfield) (?:at (?:or above )?)?(\d{3,5}|\d\.\d)\b(?! miles?\b)/);
    if(plan){
      const ft=(plan[1].includes(".")?1000:1)*Number(plan[1]);
      checkItem(ft===spec.crossingFt,"Planned crossing altitude",true,
        "You’re still inbound. This crossing is planned at "+altitudeWords(spec.crossingFt)+" feet, above the traffic pattern.");
    }
  }
  if (spec.altitude) {
    altitudes=altitudeReport(vector ? {reports:vector.remaining} : body,spec.climb);
    if(!altitudes.length)omittedDetail="altitude";
    const ok = altitudes.length===1 && altitudes[0]===Number(spec.altitude);
    // A nonstandard grouping can still communicate the right value.
    // Score only the report. Teach the phrasing without deducting points.
    const suggestion = ok && !missingCritical.length && altitudeCoach(rawText, altitudes[0]);
    if (suggestion) positiveNotes.push(suggestion);
    else if(ok && !missingCritical.length && shortenedHundreds(norm.words,spec.altitude)){
      positiveNotes.push("For "+Number(spec.altitude).toLocaleString("en-US")+" ft, say “"+altitudeWords(spec.altitude)+"” (AIM 4-2-9).");
    }
    checkItem(ok, `Altitude (${Number(spec.altitude).toLocaleString()} ft)`, true,
      altitudes.length ? "I heard "+altitudes.map(n=>n.toLocaleString("en-US")).join(" and ")+" feet. Check your altitude and try again." :
      `Include the altitude in feet. For this call, use ${Number(spec.altitude).toLocaleString("en-US")} feet.`);
  }

  // 3c. ATIS letter
  if (spec.atis) {
    const letter = weather.atisCode.toLowerCase();
    // ATIS must be connected to a weather cue. A tail ending in Mike
    // or a taxi clearance via Bravo is not evidence of receiving ATIS.
    const reports=[...spoken.matchAll(/\b(?:information|info|atis|(?:with|have|got|copied|received)(?! a )) (?:the )?(?:information |info |atis |weather )?([a-z]+)\b/g)]
      .map(m=>phoneticLetter(m[1])).filter(Boolean);
    const denied=/\b(?:(?:without|negative|no|not) (?:the )?(?:information|atis|info)|(?:don t|dont|do not|did not|haven t|have not|not) (?:yet )?(?:have|got|copied|received))\b/.test(spoken);
    withoutAtis=!reports.length && denied &&
      /\b(?:negative|without|no|don t have|dont have|do not have|haven t (?:got|copied|received)) (?:the )?atis\b/.test(spoken);
    if(!reports.length && (!denied || withoutAtis))omittedDetail="atis";
    // A yes/no reply only makes sense when ATC has actually supplied
    // the current letter. “Negative” requests time to get it. A wrong
    // letter or a contradictory answer must never become a confirmation.
    let answer=spoken;
    for(const station of spec.answering || []){
      if(answer.startsWith(station+" ")){answer=answer.slice(station.length+1);break}
    }
    answer=answer.replace(/\baircraftid\b/g,"").trim();
    const confirm=spec.verifyAtis && /^(?:affirmative|affirm|yes)(?: we have it| i have it)?$/.test(answer);
    needsAtis=!!spec.verifyAtis && /^(?:(?:negative|no)(?: atis)?|(?:negative )?(?:we |i )?(?:don t|do not|dont) have (?:it|(?:the )?(?:atis|(?:current )?information)))$/.test(answer);
    // A negative reply is valid as a request for the current information.
    // The exchange stays open until the pilot returns with the actual code.
    const hasLetter=needsAtis || (!denied && !/\bnegative\b/.test(spoken) &&
      (confirm || (spec.answering && phoneticLetter(answer)===letter) ||
       (reports.length>0 && reports.every(code=>code===letter))));
    checkItem(hasLetter, `ATIS Information ${weather.atisWord}`, true,
      `Include “with information ${weather.atisWord}” to confirm which ATIS you heard.`);
    if (!hasLetter && /\bwith the numbers\b|\bgot the numbers\b/.test(norm.text)) {
      polishTips.push(
        `Avoid saying "with the numbers" — state the actual ATIS letter ("Information ${weather.atisWord}") so ATC knows you heard the current broadcast.`
      );
    }
  }

  // 4a. Intentions / Clearances / Traffic status
  for (const kw of otherKws) {
    scoreKeyword(kw);
  }

  if(spec.directTo){
    // A brief acknowledgment may omit the destination. An explicit
    // destination, however, must agree with the clearance just issued.
    const dest=spec.directTo.toLowerCase();
    const route=spoken.split(/\bcorrection\b/).at(-1);
    const names=[...route.matchAll(/\bdirect (?:to )?(?:the )?((?:squawk )?(?:international|regional)|liberty(?: municipal)?|summit(?: metro)?|squawk field|butler county|twin star|runway|tower)\b/g)];
    const wrong=names.some(([,name])=>name!==dest && name!==dest.replace(/^squawk /,""));
    if(wrong || /\b(?:not|negative|unable(?: to)?|cancel) (?:proceed )?direct\b/.test(route)){
      checkItem(false,`Direct ${spec.directTo}`,true,"Check the destination in the direct clearance.");
    }else if(!names.length && !missingCritical.length){
      positiveNotes.push(`Repeat “direct ${spec.directTo}” to confirm your destination with Approach.`);
    }
  }

  if (spec.declineShortApproach) {
    checkItem(!!refusal,"Decline the short approach",true,
      "Say “unable” with your callsign. You can request a normal pattern.");
  }

  // Drawing a target doesn't mean the pilot has identified it.
  let contact;
  if(spec.trafficType){
    const target=namedTraffic(spoken,spec.trafficType,spec.ctafClosing);
    if(target!==undefined)checkItem(target,"Traffic ("+spec.trafficType+")",true,
      "You named a different aircraft. Listen again for the "+spec.trafficType+". You can also just say “traffic.”");
  }
  if(spec.patternEntry){
    const [label,hint]={
      direct:["Direct midfield entry","Tell traffic you’re crossing midfield to join downwind. You haven’t reached downwind yet."],
      overhead:["Crossing for the 45°","Report crossing midfield now and your plan to turn back for the 45° entry."],
      diagonal:["On the 45°","Say you’re on the forty-five to join downwind."],
      established:["Established on downwind","Report your current leg. The entry is behind you."]
    }[spec.patternEntry];
    checkItem(patternEntry(spoken,spec.patternEntry),label,true,hint);
    if(["direct","diagonal"].includes(spec.patternEntry)){
      const heard=altitudeReport(body);
      if(heard.length)checkItem(heard.every(ft=>ft===1000),"Pattern altitude",true,"Check the altimeter. You’re level at 1,000 feet here.");
    }
  }
  if(spec.askFinal){
    const ask=/\b(?:how far|how many miles|(?:what(?: s| is)|say|report|confirm|verify|check) (?:your |the )?(?:position|distance)|where (?:are|you)|miles out are you)\b/.test(spoken);
    checkItem(ask && /\b(?:final|inbound|straight in|bonanza|cirrus)\b/.test(spoken) &&
      !/\b(?:turning (?:to )?final|any traffic|traffic in the area|please advise|cleared to land)\b/.test(spoken),
      "Ask the aircraft on final",true,"Ask that pilot directly, “Aircraft on final, how far out are you?”");
  }
  if(spec.lostVisual){
    const noContact=trafficStatus(spoken)==="searching" &&
      /\b(?:lost|negative|unable|cannot|not|don t|no|dont)\b/.test(spoken);
    const unable=/\b(?:unable|cannot) (?:to )?(?:maintain|provide) visual\b/.test(spoken);
    checkItem((noContact || unable) && !/\b(?:will maintain|following|number one|cleared|got (?:him|it) back|airport|runway|field)\b/.test(spoken),
      "Lost visual contact",true,"Tell Tower you’ve lost sight and can no longer maintain visual separation.");
  }
  if(spec.queryTakeoff){
    const waiting=/\b(?:still (?:waiting|holding)|waiting for|holding in position)\b/.test(spoken);
    const question=/\b(?:verify|confirm|check|are we|am i|did you)\b/.test(spoken);
    const subject=/\b(?:takeoff|take off|clearance|cleared for departure)\b/.test(spoken);
    checkItem((question && subject || waiting) && !/\b(?:we are|i am|we re|i m) cleared\b/.test(spoken),
      "Check with Tower",true,"Say you’re still waiting in position or ask Tower to verify your takeoff clearance. Stay stopped.");
  }
  if(spec.sequenceNumber){
    const numbers=[...body.digitText.matchAll(/\b(?:number|sequence) (\d+)\b/g)].map(m=>+m[1]);
    for(const [,order] of spoken.matchAll(/\b(first|second|third|fourth) (?:in line|in sequence|to land)\b/g)){
      numbers.push(["","first","second","third","fourth"].indexOf(order));
    }
    checkItem(numbers.length>0 &&
      numbers.every(n=>n===spec.sequenceNumber),"Number "+spec.sequenceNumber,true,
      "Repeat the sequence number Tower assigned. Count the aircraft on short final as well as the one on base.");
  }
  if(spec.followTraffic){
    const conflict=/\b(?:number (?!2\b)\d+|ahead of|cannot|unable|negative|looking|not|no|lost|don t|cleared for the option)\b/.test(body.digitText);
    checkItem(!conflict,"Following the other aircraft",true,"There’s one aircraft ahead of you. If you can’t maintain visual separation, tell Tower right away.");
    if(!conflict && !/\b(?:follow(?:ing)?|number 2|visual separation|behind|wilco)\b/.test(body.digitText))
      polishTips.push("Add “following traffic” to confirm you’re keeping the other aircraft in sight.");
  }
  if(spec.wakeDelay){
    const delay=/\b(?:not (?:quite |yet )?ready|(?:extra|additional|more|some) (?:time|room|minutes?|spacing)|(?:give|need|request|another|a|one|two|three|couple of|\d+) minutes?|wait(?:ing)?|delay|let (?:it|the wake) (?:clear|settle|dissipate)|hold(?:ing)? (?:short |here )?for)\b/.test(spoken);
    const ready=/\b(?:ready|affirm(?:ative)?|no delay|go now|departing|taking (?:the )?runway)\b/.test(spoken.replace(/\bnot (?:quite |yet )?ready\b/g,""));
    checkItem(delay && !ready,"Wait for more spacing",true,"Tell Tower you want extra time before departure.");
    if(delay && !ready && !/\b(?:wake|turbulence|jet|vortices)\b/.test(spoken))
      polishTips.push("Add “for wake turbulence” to explain why you’re waiting.");
  }
  if(spec.orbit){
    const turn=body.digitText.replace(/\b(?:rejoin(?:ing)? |back (?:on|to) )?(?:the )?right downwind\b/g,"");
    const complete=/\b(?:360|full (?:turn|circle)|orbit|circle)\b/.test(turn);
    const wrong=/\b(?:right|heading|to 360|unable|negative|cannot|not|twice|two circles|2 (?:left|turns)|(?:left|right) downwind)\b/.test(turn);
    checkItem(complete && turn.split(" ").includes(spec.orbit) && !wrong,"One "+spec.orbit+" 360",true,
      "A three-sixty is one full turn. Confirm the direction and the circle, then return to downwind.");
  }
  if (spec.trafficReport) {
    contact=trafficStatus(spoken);
    const unseen=spec.trafficReport==="unseen";
    const sighted=spec.trafficReport==="sighted";
    const valid=unseen?contact==="searching":sighted?contact==="sighted":!!contact;
    checkItem(valid,"Traffic status",true);
    if(valid && /\bno joy\b/.test(spoken)) positiveNotes.push("For traffic you can’t see, the standard call is “negative contact.”");
    if(!valid) polishTips.push(unseen
      ? "In this exercise the reported aircraft is out of view. Report negative contact."
      : sighted ? "You’ve now identified the aircraft outside. Let ATC know the traffic is in sight."
      : "Give one report. Say “traffic in sight” only if you visually identify the aircraft. Otherwise say “negative contact”.");
  }
  // “Two out on final” supplies a distance, never Runway 2. Keep both
  // numbers separate even when the callsign is all digits.
  let reportText=body.digitText;
  // In a delayed departure report only, "need thirty seconds" does
  // not name Runway 30. Any separate runway must still be correct.
  if(spec.departureTime)reportText=reportText.replace(/\b\d+ (?:(?:more|additional) )?(?:minutes?|seconds?|mins?|secs?)\b/g," ");
  // A recognized shorthand range ("ten southeast") is a position, not
  // a readback of Runway 10. An explicit runway is still checked below.
  if(spec.runwayOptional && spec.keywords?.some(k=>k.any?.some(p=>/^\d+ miles (?:north|south|east|west)/i.test(p)))){
    for(const [phrase] of positions(reportText)){
      if(!reportText.includes("runway "+phrase))reportText=reportText.replace(phrase," ");
    }
  }
  if(spec.reportFinal){
    const distances=[];
    reportText=reportText.replace(/\b(\d+) (?:(?:miles?|nm) (?:out )?|out )?(?:on )?(?:a )?(?:short |long )?final\b/g,
      (phrase,n)=>{distances.push(+n);return "final"});
    const conflict=[...reportText.matchAll(/\b(\d+) (?:miles?|nm|out)\b/g)].some(m=>+m[1]!==spec.reportFinal);
    checkItem(distances.length>0 && distances.every(d=>d===spec.reportFinal) && !conflict,
      spec.reportFinal+"-mile final",true,"State the distance and leg together, “"+spec.reportFinal+"-mile final”.");
  }
  // 4b. Runway assignment / readback
  if (spec.runway) {
    let assigned = spec.holdShort ? reportText.replace(/\bhold(?:ing)? short (?:of )?(?:the )?(?:runway )?\d+(?:\s*(?:left|right|center|l|r|c))?\b/g,"") : reportText;
    // An offer may be explicitly declined before requesting the original
    // parallel. Only remove the offered runway from a clear refusal.
    let refusedRequestedRunway=false;
    if(spec.declineParallel){
      assigned=assigned.replace(/\b(?:unable|negative|cannot|can t|can not|won t|will not|not able)(?: to)?(?: accept| take)? (?:the )?(?:runway )?(\d{1,2})\s*(left|right|center|l|r|c)\b/g,
        (all,n,side)=>{
          if(String(+n)+side[0]===spec.declineParallel.toLowerCase())return " ";
          refusedRequestedRunway=true;
          return all;
        });
    }
    // Exclude positions, traffic sequence and registrations from runway calls.
    const reported=ctx.liveID&&spec.runwayOptional?assigned.replace(trafficConnector,""):assigned;
    const runwayText = reported.replace(/\b\d+ (?:miles?|nm)\b/g,"")
      .replace(/\brunway number\b/g,"runway").replace(/\bnumber \d+\b/g,"")
      .replace(aircraftRegistration,"");
    // On a single strip, “runway three zero, right closed traffic” describes a turn.
    const numbered=/[lrc]$/i.test(spec.runway)?assigned:
      assigned.replace(/\b(?:left|right) (?:hand(?:ed)? )?(?:closed(?: traffic)?|traffic|pattern|turn(?: ?out)?|crosswind|downwind|base|45|departure)\b/g,"");
    const runwayReports = brief ? numbered.replace(/\bgo around (?:on |over )?(?=\d{1,2}\b)/g,"runway ") : numbered;
    // In “32 right, left on Sierra” the second side is a taxi turn.
    // Only exempt it during a surface turn with a named taxiway.
    const designators=ctx.surfaceTurn ? runwayReports.replace(/\b(left|right) (?:at|on|onto) (?:taxiway )?(\w+)\b/g,
      (phrase,side,name)=>phoneticLetter(name)?"taxi turn":phrase) : runwayReports;
    const ambiguous=/\b\d{1,2}\s*(?:left|right|center|l|r|c)\s+(?:on the )?(?:left|right|center|l|r|c)\b(?!\s+(?:closed|traffic|turn(?:out)?|departure|pattern|downwind|crosswind|base)\b)/.test(designators);
    // A parallel runway read back without "runway" still names a side.
    // Exclude crossing instructions, which can legitimately name two strips.
    const parallelConflict=/[lrc]$/i.test(spec.runway) && !spec.crossRunway &&
      [...runwayText.matchAll(/\b(\d{1,2})\s*(left|right|center|l|r|c)\b/g)]
        .some(([,n,side])=>String(+n)+side[0]!==spec.runway.toLowerCase());
    const explicit=[...runwayReports.matchAll(/\brunway (\d{1,2})\s*(left|right|center|l|r|c)?\b/g)];
    const ok = !refusedRequestedRunway && !ambiguous && !parallelConflict && matchesRunway({digitText:runwayText,text:runwayText}, spec.runway)
      && !explicit.some(m=>String(+m[1])+(m[2]?.[0]||"")!==spec.runway.toLowerCase());
    // An optional midfield report can omit the runway. A conflicting
    // number or parallel side still needs a new transmission.
    const wrongRunway=parallelConflict || explicit.some(m=>+m[1]!==parseInt(spec.runway,10));
    const omitted = (brief || spec.runwayOptional) && !/\brunway\b|\b(?:go around|on|over) \d+\b|\b\d{1,2}[lrc]?\b/.test(runwayText);
    if (omitted && spec.runwayOptional) {
      if(spec.ctafClosing)positiveNotes.push("Including Runway "+spec.runway+" helps other traffic picture the pattern.");
    }
    else if (omitted) coachRunway=true;
    else checkItem(ok, `Runway ${spec.runway}`, Boolean(spec.runwayCritical || wrongRunway),
      `Say “runway ${speakRunway(spec.runway)}”${/[LRC]$/i.test(spec.runway) ? " including the side" : ""}.`);
  }

  // Dictation can output "one one", "11" or "eleven" for identical audio.
  // Score the runway value and side. Only coach spelling in text input.
  if (!ctx.voice) for (const rwy of new Set([spec.runway,spec.holdShort,spec.crossRunway,spec.destination].filter(Boolean))) {
    const digits = String(rwy).match(/^\d{2}/)?.[0];
    if (!digits) continue;
    const tens=Object.keys(COMPOUND_NUMS).find(k=>COMPOUND_NUMS[k]===(+digits<20?digits:digits[0]+"0"));
    const grouped=+digits>=20 && digits[1]!=="0" ? tens+" "+speakRunway(digits[1]) : tens;
    const tip = 'Say each digit separately in “runway '+speakRunway(rwy)+'”.';
    const side = {L:" left",R:" right",C:" center"}[String(rwy).at(-1)] || "";
    if (grouped && new RegExp("\\b(?:runway|taking|departing|base|downwind|final|cross|hold short) "+grouped+side+"\\b").test(norm.text)) {
      polishTips.push('The transcript shows “'+grouped+'.” '+tip);
    } else if (new RegExp("\\b"+digits+(side ? "(?: ?"+side.trim()+"| ?"+side[1]+")" : "")+"\\b").test(norm.text)) {
      positiveNotes.push(tip);
    }
  }

  // 4b-ii. Post-Runway Intentions (Full stop / Touch and go / Remaining in pattern)
  for (const kw of afterRwyKws) {
    scoreKeyword(kw);
  }
  if (spec.departureDirection) {
    if (departureBearing(spoken).some(d=>d!==spec.departureDirection)) {
      checkItem(false,"Departure direction",true,"The planned departure is to the "+spec.departureDirection+".");
    }
  }
  if (spec.outbound) departureChecks(spoken,spec.outbound,checkItem,positiveNotes,spec.runway || spec.holdShort);
  if(spec.outbound?.direction && !departureBearing(spoken).length)omittedDetail="direction";
  if(spec.practiceApproach && /\b(?:engine out|engine failure|lost (?:the )?engine|mayday)\b/.test(spoken)){
    checkItem(/\b(?:simulated|simulating|practice) (?:an? |the )?engine (?:out|failure)\b/.test(spoken) && !/\bmayday\b/.test(spoken),
      "Practice approach",true,"This is a training maneuver. Say “short approach” or make it clear any engine failure is simulated.");
  }
  if (spec.travel) {
    // “Eight southwest, two thousand, northeastbound” contains both a
    // position and a route. A departure clearance can also have a number
    // next to a bearing, so strip positions only on an actual position call.
    let route=spoken;
    if(spec.keywords?.some(k=>k.any.some(p=>/^\d+ miles (?:north|south|east|west)/.test(p)))){
      route=body.digitText;
      for(const [report] of positions(route))route=route.replace(report," ");
    }
    const directions=departureBearing(route);
    if(!directions.length)omittedDetail="direction";
    checkItem(directions.length>0 && directions.every(d=>d===spec.travel) && !/\b(?:not|negative|from the)\b/.test(spoken),
      "Direction of flight",true,"State your direction of travel, "+spec.travel+"bound.");
  }

  // An intersection is its own identifier. Never count B15 as B16 just
  // because both start with Bravo. The pilot must locate the aircraft on
  // the first call. On the readback, flag a conflicting intersection.
  if(spec.departurePoint){
    const points=[];
    const words=body.digitText.split(" ");
    for(const [i,word] of words.entries()){
      if(word==="correction"){points.length=0;continue}
      const tag=word.match(/^([a-z]+)(\d{1,3})?$/);
      const letter=tag && phoneticLetter(tag[1]);
      if(!letter)continue;
      const number=tag[2] || (/^\d+$/.test(words[i+1]) ? words[i+1] : "");
      if(number || /^(?:at|from|taxiway|intersection|via)$/.test(words[i-1]))points.push(letter.toUpperCase()+number);
    }
    if(spec.readyAt || spec.requirePoint || points.length){
      checkItem(points.length>0 && points.every(point=>point===spec.departurePoint),
        "Intersection "+spec.departurePoint,true,"Name the departure intersection, "+spellString(spec.departurePoint)+".");
    }else positiveNotes.push("Include the intersection, "+spellString(spec.departurePoint)+", to confirm where you’ll enter.");
  }

  // 4c. Taxiway(s)
  if(spec.missedTurn){
    const here=/\b(?:bravo|b) between (?:(?:foxtrot|f) and (?:charlie|c)|(?:charlie|c) and (?:foxtrot|f))\b/.test(spoken) ||
      /\b(?:bravo|b) (?:just |and |at |coming up (?:on|to) |approaching |before |near |(?:holding )?short (?:of )?|prior to |next to |by )+(?:taxiway )?(?:charlie|c)\b/.test(spoken) ||
      /\b(?:approaching|before|near|short of|at) (?:taxiway )?(?:charlie|c) on (?:taxiway )?(?:bravo|b)\b/.test(spoken);
    checkItem(here && !/\b(?:past|passed|missed|beyond|after) (?:taxiway )?(?:charlie|c)\b/.test(spoken),
      "On Bravo before Charlie",true,"Read the signs around you. You’re still on Bravo, just short of Charlie.");
    const help=/\b(?:progressive|directions|taxi instructions|taxi guidance|help|guidance|which way|where (?:do|should) (?:i|we) (?:go|turn))\b/.test(spoken);
    checkItem(help && !/\b(?:negative|no|don t (?:want|need)|not (?:requesting|asking)|decline|cancel)\b/.test(spoken),
      "Ask Ground for help",true,"Try “request progressive taxi” to get directions as you move.");
  }
  if (spec.exitTaxiway || spec.targetExit || spec.intersection) {
    // Only accept a named connector in the position report. The digits
    // in a registration, runway or destination cannot stand in for it.
    const name=spec.exitTaxiway || spec.targetExit || spec.intersection;
    const exit=name.toLowerCase();
    const location=spec.targetExit ? body.digitText :
      body.digitText.replace(/\b(?:taxiing|taxi|heading|going|bound) (?:to|for|via|back)\b.*$/,"");
    const exits=[...location.matchAll(/\b([a-z]+)\s*(\d+)\b/g)]
      .map(([,name,n])=>phoneticLetter(name) ? phoneticLetter(name)+n : null).filter(Boolean);
    const ok=exits.length>0 && exits.every(code=>code===exit) &&
      !/\b(?:not|negative|unable|no)\b/.test(location);
    const kind=spec.intersection?"Intersection":"Exit taxiway";
    if(!spec.exitOptional || exits.length)checkItem(ok,`${kind} ${name}`,true,
      `Give the full taxiway sign, “${PHONETIC[name[0]]} ${DIGITS_TTS[+exit.slice(1)]}”.`);
  }
  // A spoken location can contradict a position report even when a
  // taxiway name is optional. Check a single known exit or holding point.
  if (spec.runway && !spec.exitTaxiway && !spec.holdShort && !spec.crossRunway && !spec.taxiways) {
    // Leave numbered exits and "November" followed by a registration alone.
    const point=body.digitText.match(/\b(?:on|at) (?:taxiway )?([a-z]+)\b(?: correction (?:(?:on|at) )?(?:taxiway )?([a-z]+)\b)?(?! \d)/);
    const letter=point && PHONETIC_TO_CHAR[point[2] || point[1]];
    if (letter && !(letter==="n" && body.digitText.includes("november aircraftid"))) {
      const holding=spec.keywords?.find(k=>k.any?.includes("holding short"));
      const exits=spec.ctafClosing && /\b(?:clear of|vacated)\b/.test(spoken);
      const known=exits ? airport?.holdLines?.map(line=>line.twy?.toLowerCase()) :
        holding?.any.filter(k=>k.startsWith("at ")).map(k=>PHONETIC_TO_CHAR[k.slice(3)]).filter(Boolean);
      if (known?.length && /^[a-z]$/.test(known[0]) && known.every(code=>code===known[0]) && letter!==known[0])
        checkItem(false,"Check the taxiway",true,"Verify the taxiway sign before reporting your position.");
    }
  }
  const crossing=spec.crossRunway && crossingReadback(body.digitText);
  const crossingToTaxiway=spec.crossRunway && spec.holdTaxiway;
  const crossThenHold=!!crossingToTaxiway || spec.holdShort && spec.crossRunway && spec.holdShort!==spec.crossRunway;
  if (spec.taxiways && spec.taxiways.length) {
    const taxiNames=spec.taxiways.map(t=>PHONETIC[t]).join(", ");
    const routeHint=spec.announceTaxi?`Tell traffic which way you’ll taxi. Your route is via ${taxiNames}.`:
      `Listen for ${taxiNames}. Repeat the taxi route in the order given.`;
    const routeText=crossing?.route ?? spoken;
    const clipped=spec.holdTaxiway && clippedTaxiwayStop(routeText);
    const route=taxiRoute(clipped ? routeText.replace(clipped[0]," ") : spec.holdTaxiway ?
      taxiwayHoldText(routeText).replace(taxiwayStop," ") : routeText);
    if (spec.announceTaxi && (!route.length || !/\b(?:fbo|f b o|ramp|parking)\b/.test(spoken))) {
      polishTips.push("Help other pilots locate you. Include where you’re starting and which taxiway you’ll use.");
    }
    if (!spec.announceTaxi || route.length) {
      checkItem(route.join("")===spec.taxiways.join("").toLowerCase(),"Taxi via "+spec.taxiways.join(" → "),Boolean(spec.taxiCritical),routeHint);
    }
  }

  // 4d. Mandatory Hold Short readback (AIM 4-4-7)
  if (spec.holdTaxiway) {
    const holdText=taxiwayHoldText(spoken);
    const limits=[...holdText.matchAll(taxiwayStop)];
    const correct=limits.length>0 && limits.every(m=>phoneticLetter(m[1])===spec.holdTaxiway[0].toLowerCase());
    const extra=spec.holdOn&&(/\d/.test(body.digitText)||extraTaxiMovement(holdText,spec.holdOn));
    // Only an explicit crossing can precede a taxiway hold. The runway,
    // intersection and order are checked independently below.
    const unassigned=crossingToTaxiway ? !crossing || crossing.repeated || crossing.reversed ||
      /\b(?:taxi|via|turn|continue|runway|crossing)\b/.test(crossing.route.replace(/\btaxiway\b/g,"")) :
      /\bcross(?:ing)?\b/.test(spoken);
    const stopName=PHONETIC[spec.holdTaxiway[0].toUpperCase()]||spec.holdTaxiway;
    checkItem(correct && !extra && !unassigned && !/\b(?:not|cannot|unable|negative|line up|entering|takeoff|rolling)\b/.test(spoken),
      "Hold short of "+spec.holdTaxiway,true,clippedTaxiwayStop(holdText)?
        "Include “hold” in your readback. Say “hold short of "+stopName+".”":"Pair “hold short” with the taxiway where you must stop.");
  }
  if (spec.holdShort) {
    const hasHold = /\bhold\s+short\b|\bholding\s+short\b/.test(norm.text);
    // "Holding short at runway 32 left" names the same limit. Keep "at
    // Alpha" separate and never borrow a nearby number for a taxiway.
    const hasRwy = runwayInstruction(body.digitText, /\bhold(?:ing)? short\b(?: at(?= (?:the )?(?:runway |\d{1,2}(?:[lrc])?\b)))?/g,spec.holdShort);
    // Readiness reports can give the actual holding point. An instruction
    // to hold short still needs an explicit hold-short readback.
    const at=spoken.match(/\bat (?:taxiway )?([a-z]+)\b/)?.[1];
    const ready=spec.readyAt && !hasHold && at===spec.readyAt.toLowerCase() &&
      /\bready\b/.test(spoken) && matchesRunway(body,spec.holdShort) && !/\b(?:entering|rolling|taking|not)\b/.test(spoken);
    const clear=!/\benter(?:ing)? (?:the )?runway\b/.test(spoken) &&
      (crossThenHold ? crossing && matchesContinuation(crossing.route,spec.holdShort) : !/\bcross(?:ing)?\b/.test(spoken)) &&
      (!spec.readyAt || !at || !phoneticLetter(at) || at===spec.readyAt.toLowerCase());
    checkItem(clear && (ready || hasHold && hasRwy), `Hold short Runway ${spec.holdShort}`, true,
      `Pair “hold short” with the runway where you’ll stop, runway ${speakRunway(spec.holdShort)}.`);
  }

  // 4e. Runway crossing readback
  if (spec.crossRunway) {
    if(spec.crossOnly && (!crossing || taxiRoute(crossing.route).length ||
        /\b(?:via|taxi|taxiing|then|turn|continue|runway)\b/.test(crossing.route))){
      checkItem(false,"Crossing only",true,"Read back just the cleared crossing and intersection. Wait for the next taxi instruction once clear.");
    }
    const hasRwy=crossing?.runway===spec.crossRunway.toLowerCase() && !crossing.repeated &&
      (crossThenHold || !/\bhold(?:ing)? short\b/.test(spoken)) &&
      !/\b(?:not|cannot|negative|won t|never) (?:be )?cross(?:ing)?\b/.test(spoken);
    checkItem(hasRwy, `Cross Runway ${spec.crossRunway}`, true,
      `Read back “cross” with the runway you were authorized to cross, runway ${speakRunway(spec.crossRunway)}.`);
  }

  if (spec.verifyAt) {
    // The runway can be right while the taxiway is wrong. A call sign
    // ending in Kilo does not establish the aircraft's location.
    const at=spec.verifyAt.toLowerCase();
    const here=[...spoken.matchAll(/\b(?:at|on|holding at|holding on|at taxiway|on taxiway) ([a-z]+)\b/g)]
      .some(m=>phoneticLetter(m[1])===at);
    const moving=/\b(?:will cross|crossing now|proceeding|rolling|taxiing|entering|we re crossing)\b/.test(spoken);
    checkItem(here && !moving,"Stopped at "+PHONETIC[spec.verifyAt],true,
      "Report your actual position from the taxiway sign and ask the controller to verify before moving.");
  }
  if (spec.crossAt) {
    checkItem(crossing?.at===spec.crossAt.toLowerCase(),"Cross at "+PHONETIC[spec.crossAt],true,
      "Give the intersection with the runway crossing, before the onward taxi route.");
  }
  if (spec.destination) {
    const continuation=crossing?.route || "";
    checkItem(matchesContinuation(continuation,spec.destination),"Continue to "+spec.destination,true);
  }
  if (crossing?.reversed && (spec.destination || crossThenHold || spec.taxiways?.length)) {
    checkItem(false,"Order of taxi instructions",true,
      "Cross at the assigned intersection first, then continue on the assigned taxiway.");
  }
  const clarification=spec.queryTakeoff || spec.keywords?.some(kw=>kw.any?.includes("verify"));
  if ((spec.straightOut || spec.keywords?.some(k=>k.any?.includes("runway heading"))) &&
      /\b(?:(?:turn|turning|make|making) (?:a )?(?:left|right)|(?:left|right) (?:turn|traffic|closed|crosswind)|not (?:flying |maintaining )?runway heading)\b/.test(spoken)) {
    checkItem(false,"Departure direction",true,"Check the assigned departure path before reading back a turn.");
  }
  // Crossing one runway and holding short of the next are compatible.
  // Still check for refusals, requests and unrelated conflicting clearances.
  const conflictText=crossThenHold || spec.separateLimits ? spoken.replace(/\b(cross(?:ing)?) (?:the )?runway\b/g,"$1") :
    spec.crossRunway ? spoken.replace(/\bcross(?:ing)?\b(?: (?:the )?runway\b)?/g,"cross runway") : spoken;
  const conflict=!clarification && conflictingReadback(spec.declineLAHSO
    ? conflictText.replace(/\b(?:unable|negative|cannot) (?:to )?hold short\b/g,"unable")
    : conflictText);
  const instructions=spec.declineParallel && /\b(?:request|requesting|would like)\b/.test(spoken) ? norm.text.replace(/\bunable\b/g,"") : brief ? norm.text.replace(/\bunable to land\b/g,"") :
    spec.declineSpacing && ctx.airborneCTAF ? norm.text.replace(/\bunable(?: to extend)?\b/g,"") :
    spec.withdraw ? norm.text.replace(/\b(?:cancel(?:l?ing)?|withdraw(?:ing)?|call off|abort(?:ing)?|scrub(?:bing)?) (?:our |the |my |that )?(?:(?:take ?off|departure)(?: clearance| request)?|flight)\b/g,"") :
    spec.runwayAlert ? norm.text.replace(/\bunable to (?:exit|clear|move)\b/g,"") : norm.text;
  if (conflict || ((spec.holdShort || spec.crossRunway || spec.taxiCritical || spec.runwayCritical) &&
      /\b(?:do not|don t|dont|not cleared|not clear|uncleared|cancel(?:ed|led)?|unable|negative clearance|negative cleared|no clearance|no cleared|never cleared)\b/.test(instructions))) {
    checkItem(false,"Clarify conflicting instructions",true);
  }
  // A readiness report using “takeoff” gets phraseology coaching below.
  // An actual takeoff or runway entry conflicts with the hold or crossing.
  const movement=spec.readyAt ? spoken.replace(/\bready for takeoff\b/,"ready") : spoken;
  const extraMovement=(spec.holdShort || spec.crossRunway) &&
    (/\b(?:takeoff|line up|taking (?:the )?runway|across|enter(?:ing)? (?:the )?runway)\b/.test(movement) ||
     /\benter(?:ing)? \d/.test(body.digitText) || spec.crossRunway && /\bhold(?:ing)? position\b/.test(spoken));
  const acceptsImmediate=spec.declineImmediate && /\b(?:ready|taking off|can take|can accept|good to go)\b/.test(
    spoken.replace(/\bnot (?:quite |yet )?ready\b/g,""));
  if(spec.forbid?.some(hasPhrase) || extraMovement || acceptsImmediate) {
    checkItem(false,"Conflicting instruction",true);
  }
  if(spec.missedCode && /\b(?:squawk(?:ing)? (?:code )?\d+|\d{4})\b/.test(body.digitText)){
    checkItem(false,"Ask for the missing code",true,"The code was unreadable. Ask Ground to repeat it before reading back any digits.");
  }
  if(spec.requestRepeat && /\broger\b/.test(spoken) && /\b(?:say again|repeat)\b/.test(spoken)){
    polishTips.push("“Roger” means you received the whole transmission. If you missed part of it, ask “say again” and name the part you need.");
  }
  if(vector) {
    const {headings,altitudeFirst,delayHeading}=vector;
    const orbit=spec.heading==="360" && /\b(?:orbit|circle|full turn|(?:one|1|a) (?:right|left) 360|(?:make|making) (?:a )?(?:right |left )?360)\b/.test(body.digitText);
    checkItem(!orbit && headings.length>0 && headings.every(h=>h.number===spec.heading),"Heading "+spec.heading,true,
      `Give all three digits of the assigned heading, ${spec.heading}.`);
    if (spec.climb && /\b(?:descend|descending|descent|down to|unable|cannot|negative|not climbing)\b/.test(spoken)) {
      checkItem(false,"Climb instruction",true,"ATC assigned a climb. Check the direction as well as the altitude.");
    }
    if ((altitudeFirst || delayHeading) && !missingCritical.length) {
      const tip="Read back the vector in the order ATC gave it. Give the heading first, then the altitude.";
      if (delayHeading) checkItem(false,"Sequence of instructions",true,"You delayed the heading change until after the climb. "+tip);
      else polishTips.push(tip);
    }
  }
  // 4f. Frequency readback
  if (spec.freq) {
    const corrected=body.reports.replace(/\b\d{2,3}\.\d+ correction (?=\d{2,3}\.\d+)/g,"");
    const fr = matchesFreq({reports:corrected}, spec.freq);
    const conflicting=/\b(?:unable|negative|not switching|cannot|won t)\b/.test(spoken) || Object.entries(airport?.freqs || {}).some(([role,f])=>
      f.freq!==spec.freq && (new RegExp("\\b"+role+" (?=\\d|point)").test(corrected) || corrected.split(" ").includes(f.freq)));
    checkItem(fr.ok && !conflicting, `Frequency ${spec.freq}`, true,
      `Repeat the assigned frequency, ${spec.freq}, before switching stations.`);
    if (fr.ok && fr.usedSlang) {
      positiveNotes.push(`Nice real-world shorthand — ATC knows "${spec.freq}" from that call.`);
    }
  }

  // 5. A missing CTAF closing gets coaching. Naming a different field
  // explicitly can send other pilots looking at the wrong airport.
  if (spec.ctafClosing && airport) {
    const short = airport.shortName.toLowerCase();
    const endsWithApt =
      norm.text.endsWith(short) ||
      norm.text.endsWith(`${short} traffic`) ||
      norm.text.endsWith(`${short} executive`);
    const hasClosing = endsWithApt || localClosing || (libertyCTAF && /\bliberty municipal(?: traffic)?$/.test(norm.text));
    const ctafFreq = airport.freqs?.ctaf?.freq || "122.8";
    const wrongAirport=!hasClosing && /\b(?:squawk (?:regional|international|municipal)|liberty municipal|twin star|butler|\w+ (?:airport|field|county))(?: traffic)?$/.test(norm.text);
    if (brief && !hasClosing && !wrongAirport) coachAirport=true;
    else checkItem(hasClosing, `Closing (${airport.shortName})`, wrongAirport,
      `Finish with “${airport.shortName}” so listeners know which airport you mean.`);
    if (coachAirport || coachRunway) {
      polishTips.push(coachAirport
        ? `When able, name ${airport.shortName} at the start and end${coachRunway?" and include Runway "+spec.runway:""}. Nearby airports can share this frequency.`
        : `When able, include Runway ${spec.runway} so other pilots know where to look.`);
    } else if (!hasClosing && ctx.voice && /\b(?:squat|squawk|scott|rock) traffic$/.test(norm.text)) {
      polishTips.push("I couldn’t confirm the closing airport name. If you said "+airport.shortName+", edit the transcript to correct it.");
    } else if (!hasClosing) {
      polishTips.push(
        `AIM 4-1-9: End CTAF calls with "${airport.shortName}" too — nearby airports often share ${ctafFreq} MHz.`
      );
    }
  }

  // Phraseology coaching
  if (!missingCritical.length && !brief) {
    const orderTip=callOrderTip(spoken,spec);
    if (orderTip) polishTips.push(orderTip);
  }
  if (/\bready for takeoff\b/.test(norm.text)) {
    polishTips.push(
      `Practice saying “ready for departure” to distinguish your request from a takeoff clearance.`
    );
  }
  if (towered && spec.facility && /\bwith you\b/.test(spoken)) {
    positiveNotes.push("On a check-in, you can go straight from your callsign to your report. Pilots also use “with you” to acknowledge staying on the same frequency.");
  }
  if (/\broger\s+wilco\b/.test(norm.text)) {
    polishTips.push(
      `"Wilco" already means "received and will comply" — no need to say "Roger" before it.`
    );
  }
  if (/\bstudent pilot\b/.test(norm.text)) {
    positiveNotes.push("“Student pilot” lets the controller know you may need extra help (AIM 4-2-4).");
  }
  if (ctaf) {
    if (/\bthe active\b|\bactive runway\b/.test(norm.text)) {
      polishTips.push(
        `Skip "the active" — always state the specific runway number (Runway ${airport.activeRunway}) so there's zero confusion on CTAF.`
      );
    }
    if (/\bplease advise\b/.test(norm.text)) {
      polishTips.push(
        `AIM 4-1-9 discourages "any traffic in the area, please advise" — just state your position and intentions clearly.`
      );
    }
  }

  let score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 100;
  // Any phraseology blemish (polishTips) prevents a 100% score!
  if (polishTips.length > 0) {
    score = Math.max(0, Math.min(score, 100 - polishTips.length * 8));
  }
  const needsReadback = missingCritical.length > 0;
  // Strict evaluation: every critical item MUST be present, and 100% requires ZERO omissions & ZERO phraseology blemishes!
  const passed = !needsReadback && missingStandard.length <= 1;
  const perfect = passed && missingStandard.length === 0 && polishTips.length === 0;
  if (!perfect && score >= 100) score = 92;

  let summary = "All expected details received.";
  if (needsReadback) {
    summary = missingCritical.length===1 && missingCritical[0].startsWith("Altitude") && altitudes.length
      ? "I heard "+altitudes.map(n=>n.toLocaleString("en-US")).join(" and ")+" ft. This call needs "+Number(spec.altitude).toLocaleString("en-US")+" ft."
      : `Missing required item${missingCritical.length > 1 ? "s" : ""}: ${missingCritical.join(", ")}.`;
  } else if (!passed) {
    summary = `Include ${missingStandard.join(", ")}.`;
  } else if (missingStandard.length > 0) {
    summary = `Close, but you missed: ${missingStandard.join(", ")}.`;
  } else if (coachAirport || coachRunway) {
    summary = "You announced the go-around and identified yourself.";
  } else if (polishTips.length > 0) {
    summary = `Your message was clear. See the coaching note below.`;
  }

  return {
    passed,
    perfect,
    needsReadback,
    retryHint: passed ? "" : retryHint || standardHint,
    checklist,
    missingCritical,
    missingStandard,
    polishTips: [...polishTips, ...positiveNotes],
    summary,
    score,
    altitudes,
    omittedDetail,needsAtis,withoutAtis,earlyAbbrev:!!cs?.earlyAbbrev,slow,
    intent: heardIntent,
    progressive:progressive && passed,
    pendingProgressive:!!(progressive && spec.progressiveInitial && !invalidRequest && omittedDetail),
    declined,
    contact,
    heard: norm.text,
    // Live-frequency decisions need the same corrected, ID-free words
    // that the evaluator checked. Never treat a tail as a runway or ATIS.
    ...(ctx.includeBody ? {spoken,digits:body.digitText} : {}),
    ...(ctx.liveID ? {labeledID:!!(cs?.labeled||namedType)} : {}),
  };
}

/**
 * Browser speech recognition wrapper (Chrome/Edge/Android: SpeechRecognition; Safari/iOS: webkitSpeechRecognition).
 * Reports `denied` when the mic permission is refused so the app can fall back to Type.
 * onEnd(text) always receives the best transcript we have (final results, else the last interim text),
 * because iOS often delivers the final result only after stop().
 */
export function createSpeechRecognizer() {
  const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SR) {
    return { supported: false, denied: false, start: () => {}, stop: () => {}, isListening: () => false };
  }
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  let rec = null;
  let active = false;
  let hintsSupported=true;
  let stopping=false;
  const api = {
    supported: true,
    denied: false,
    isListening: () => active,
    start({ onInterim, onFinal, onError, onEnd, hints=[] } = {}) {
      stopping=false;
      if (active && rec) {
        try { rec.abort(); } catch (e) {}
      }
      rec = new SR();
      rec.lang = "en-US";
      // iOS Safari's continuous mode is unreliable; a single utterance per press works best there.
      rec.continuous = !isIOS;
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      // Some browsers expose phrases but the selected speech service rejects
      // them. Keep ordinary dictation available in either case.
      let biased=false;
      if(hintsSupported && hints.length && "phrases" in rec && window.SpeechRecognitionPhrase){
        try {
          rec.phrases=hints.map(p=>new window.SpeechRecognitionPhrase(p,1.5));
          biased=true;
        } catch { hintsSupported=false; }
      }
      const session = rec;
      let alternatives = [];
      active = true;

      let finalTranscript = "";
      let lastInterim = "";
      let ended = false;

      rec.onresult = (event) => {
        if (session !== rec) return;
        let interim = "";
        finalTranscript = "";
        // Keep up to four other readings as local evidence for weak sounds.
        // Never choose the transcript with the highest exercise score.
        alternatives = [1,2,3,4].map(n => Array.from(event.results,r=>(r[n] || r[0]).transcript.trim()).join(" "));
        for (let i = 0; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += (finalTranscript ? " " : "") + t.trim();
          } else {
            interim += t;
          }
        }
        lastInterim = (finalTranscript + (interim ? " " + interim : "")).trim();
        if (onInterim) onInterim(lastInterim);
      };

      const retryUnbiased=()=>{
        hintsSupported=false;
        active=false;
        rec=null;
        api.start({onInterim,onFinal,onError,onEnd});
      };
      rec.onerror = (event) => {
        if(session!==rec)return;
        const err = event.error || "speech-error";
        if(err==="phrases-not-supported" && biased && !stopping && !lastInterim)return retryUnbiased();
        if (err === "not-allowed" || err === "service-not-allowed") api.denied = true;
        if (err === "aborted" || err === "no-speech") return;
        if (onError) onError(err);
      };

      rec.onend = () => {
        if (session !== rec) return;
        active = false;
        if (ended) return;
        ended = true;
        const best = (lastInterim || finalTranscript).trim();
        if (onFinal && best) onFinal(best);
        if (onEnd) onEnd(best, [...new Set(alternatives)].filter(t=>t && t!==best));
      };

      try {
        rec.start();
      } catch (e) {
        if(biased && e.name==="NotSupportedError")return retryUnbiased();
        active = false;
        if (onError) onError("start-failed");
      }
    },
    stop() {
      stopping=true;
      if (rec && active) {
        try { rec.stop(); } catch (e) {}
      }
    },
  };
  return api;
}
