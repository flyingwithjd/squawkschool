// Alternative pilot wording, applied only to the meaning checks. Keep the
// displayed transcript and the numeric/registration parsers independent.
// None of these transforms knows the assigned runway, aircraft or answer.
export function pilotPhrases(text) {
  return text
    .replace(/^(?:(?:uh|um|ah|hey|hello|hi|good (?:morning|afternoon|evening|day)) )+/, "")
    .replace(/\b(?:uh|um|ah) /g, "")
    .replace(/\b(?:say (?:that |your )?(?:last |last transmission )?again|come again|one more time)\b/g, "say again")
    .replace(/\b(?:go|going) (?:a )?round\b/g, "go around")
    .replace(/\b(?:goaround|goingaround)\b/g, "go around")
    .replace(/\b(?:line|lining) up (?:and )?wait(?:ing)?\b/g, "line up and wait")
    .replace(/\bclear(?:ed)? (?:for (?:a |the )?)?takeoff\b/g, "cleared for takeoff")
    .replace(/\bclear(?:ed)? (?:to land|land|for (?:a )?landing)\b/g, "cleared to land")
    .replace(/\bclear(?:ed)? (?:for )?(?:a |the )?(option|touch and go)\b/g, "cleared for the $1")
    .replace(/\b(hold|holding) (?:our |my |present |current |this )+position\b/g, "$1 position")
    .replace(/\b(?:holding in place|stopping here|stopped here|holding right here)\b/g, "holding position")
    .replace(/\b(?:ready to (?:go|depart)|set for departure)\b/g, "ready for departure")
    .replace(/\b(?:can t|cant|can not)\b/g, "cannot")
    .replace(/\b(left|right) hand(?:ed)? (?=closed|traffic|pattern|base|crosswind|downwind)/g, "$1 ")
    .replace(/\b(left|right) (midfield|extended|short) (base|downwind|crosswind)\b/g, "$2 $1 $3")
    .replace(/\b(turn(?:ing)?|turns) (left|right) (?:on ?to|to|for) (?:the )?(downwind|base|crosswind)\b/g, "$1 $2 $3")
    .replace(/\b(left|right) closed\b(?! traffic)/g, "$1 closed traffic")
    .replace(/\b(?:left|right) (?:base|crosswind|downwind|closed traffic|traffic) correction (?=(?:left|right) (?:base|crosswind|downwind|closed traffic|traffic)\b)/g, "")
    .replace(/\b(?:remain(?:ing)?|stay(?:ing)?) in (?:the )?(?:traffic )?pattern\b/g, "remaining in the pattern")
    .replace(/\b(?:extend(?:ing)?|continu(?:e|ing)(?: on)?) (?:the |our |my |this )?(?=(?:(?:right|left) )?downwind\b)/g, "extend ")
    .replace(/\b(?:stay(?:ing)?|remain(?:ing)?) (?:well )?clear of (?=(?:the )?(?:(?:class )?(?:bravo|charlie)|airspace)\b)/g, "remain outside ")
    .replace(/\b(?:overfly|overflying|crossing) (?:the )?(?:middle|center) of (?:the )?field\b/g, "crossing midfield")
    .replace(/\bapron\b/g, "ramp");
}

export function landingIntent(phrases) {
  const text = phrases.split(/\bcorrection\b/).at(-1);
  const intents = [
    ["tng", /\btouch and go\b/],
    ["stopgo", /\bstop and go\b/],
    ["low", /\blow approach\b/],
    ["option", /\boption\b/],
    ["full", /\b(?:full stop|to land|(?:inbound|for) (?:a )?landing|landing (?:here|this time|to a stop)|making a landing)\b/],
  ].filter(([,re]) => re.test(text));
  const denied = /\b(?:not|never|unable|no|negative) (?:a |the |for |to )*(?:land(?:ing)?|full stop|touch and go|stop and go|option|low approach)\b/.test(text);
  if (intents.length > 1 || denied || intents.length && /\bgo around\b/.test(text)) return "conflict";
  return intents[0]?.[0] || null;
}

// AIM 4-2 and Pilot/Controller Glossary. A report about the airport, a
// promise to report later or an instruction to follow is not visual contact.
export function trafficStatus(text) {
  const report = text.replace(/\bin (?:site|cite)\b|\binsight\b/g, "in sight")
    .replace(/\b(the|that) (?:bonanza|skyhawk|cherokee|cirrus|twin star|pitts|vision jet|mooney|cub)\b/g, "$1 aircraft")
    .replace(/\b(?:the )?(?:airport|field|runway|tower) (?:is )?in sight\b/g, "")
    .replace(/\breport (?:when )?(?:(?:(?:the|that) )?(?:traffic|aircraft|him|her|them|it) (?:is )?)?in sight\b/g, "")
    .replace(/\b(?:(?:the|that) )?(?:traffic|aircraft|him|her|them|it) on (?:the |my |our )?(?:screen|display|ads ?b|tcas|scope|fish finder)\b/g, "");
  const negative = /\b(?:negative (?:visual )?contact|no (?:joy|contact|visual(?: contact)?)|looking|searching|not (?:yet )?in sight|(?:negative|no) traffic (?:in sight|observed|spotted|visual)|(?:don t|dont|do not|cannot|unable to|haven t|have not|not) (?:yet )?(?:have|see|spot|acquire|seeing|spotted) (?:the |that )?[a-z]+(?: in sight)?)\b/g;
  const rest = report.replace(negative, " ");
  const searching = rest !== report || /\bnegative\b/.test(report);
  const seen = /\b(?:in sight|(?:have|got|see|spotted|visual on) (?:the |that )?(?:traffic|aircraft|him|her|them|it)|traffic (?:is )?(?:visual|spotted))\b/.test(rest);
  if (seen !== searching) return seen ? "sighted" : "searching";
}

// Classify the spoken clearance rather than allowing any occurrence of
// "landing", "takeoff", etc. to satisfy a readback. A request or a question
// about a clearance is a different speech act from accepting one.
export function conflictingReadback(text) {
  const actions = text.replace(/\b(hold|cross)ing\b/g, "$1")
    .match(/\b(?:cleared (?:for takeoff|to land|for the (?:touch and go|option))|line up and wait|go around|hold short|cross (?:the )?runway)\b/g) || [];
  if (new Set(actions).size > 1) return true;
  return actions.length > 0 && /\b(?:confirm|verify|are we|am i|were we|was i|did you say|request(?:ing)? (?:permission|clearance|cleared)|(?:not|never|no|negative|unable|cannot|cancel(?:led|ed)?) (?:yet |been |to )?(?:cleared|line up|go around|hold(?:ing)?|cross(?:ing)?))\b/.test(text);
}

export function positions(digitText) {
  // Keep distance and sector in one report. “East of the field, twelve
  // miles out” also works. “Ten miles ... departing east” does not.
  const text = digitText.replace(/\b((?:north|south)?(?:east|west)|north|south) (?:of (?:the )?(?:airport|field|airfield|station) )?(\d+) miles?\b/g, "$2 miles $1");
  return [...text.matchAll(/\b(\d+) (?:miles? )?(?:(?:out|off) )?(?:(?:to|on) (?:the |your )?|due |directly )?((?:north|south)?(?:east|west)|north|south)\b/g)];
}

// Some labels are shared between scenarios with different example wording.
// Return undefined to leave unmatched topics to the lesson's phrase list.
export function pilotMeaning(text, digits, kw, spec) {
  const terms = kw.any;
  if (terms.includes("extend") && /\b(?:(?:not|unable to|cannot) extend(?:ing)?|turning (?:right |left )?base|(?:we|i) (?:will|ll) call (?:our |my )?base)\b/.test(text)) return false;
  if (spec.atis && terms.includes("class b") && terms.includes("bravo")) {
    // An information letter of Bravo does not request a Bravo clearance.
    const request = text.replace(/\b(?:information|info|atis|with|have|got|copied|received) bravo\b/g, "");
    return /\b(?:class b|bravo)\b/.test(request) && !/\b(?:not|unable|negative|charlie airspace)\b/.test(request);
  }
  const transponder = terms.find(term => /^squawk \d{4}$/.test(term));
  if (transponder) {
    const corrected = digits.replace(/\bsquawk(?:ing)? (?:code )?(?:\d{4}|vfr) correction (?:squawk(?:ing)? )?(?=\d{4}\b|vfr\b)/g, "squawk ");
    const reports = [...corrected.matchAll(/\bsquawk(?:ing)? (?:code )?(\d+|vfr)\b/g)];
    if (reports.length) return reports.every(([,code]) => code === transponder.slice(7) || code === "vfr" && terms.includes("squawk vfr"));
  }
  if (terms.includes("clear") && (terms.includes("vacated") || terms.includes("clear of"))) {
    // “We’re off 30” reports an exit. “We’re taking off 30” does not.
    if (/\b(?:not|negative|never|unable|cannot|still on|taking off|will be|about to|hold(?:ing)? short|cleared (?:for|to)|(?:to|will|ll|when) clear)\b/.test(text)) return false;
    return /\b(?:clear|cleared|vacated|exited)\b/.test(text) ||
      /\boff (?:of )?(?:the )?(?:runway|\d{1,2}[lrc]?)\b/.test(digits);
  }
  if (terms.includes("on foxtrot")) return /\b(?:on|at|via|onto) (?:taxiway )?(?:foxtrot|f)\b/.test(text);
  if (terms.includes("extend downwind")) {
    return /\bextend (?:right )?downwind\b/.test(text) && !/\b(?:turning (?:right |left )?base|left downwind|(?:not|cannot|unable to) extend)\b/.test(text);
  }
  if (kw.stayingInPattern) {
    return /\b(?:in the pattern|closed traffic|pattern work|another (?:lap|circuit)|right (?:traffic|pattern))\b/.test(text) &&
      !/\b(?:left (?:traffic|pattern|closed)|straight out|(?:not|negative|never) (?:remaining|staying|doing|making))\b/.test(text);
  }
  if (terms.includes("taking") && terms.includes("departing")) {
    return /\b(?:taking|departing|entering|rolling|takeoff|on the go)\b/.test(text) &&
      !/\b(?:hold(?:ing)? short|not|negative|never|unable|waiting)\b/.test(text);
  }
  if (terms.includes("ready") && /\b(?:not (?:yet )?ready|unable|negative|need more time)\b/.test(text)) return false;
  if (terms.includes("taxi") && /\b(?:not|unable|cannot|negative) (?:yet )?(?:ready )?(?:(?:to|for) )?taxi(?:ing)?\b/.test(text)) return false;
  if (terms.includes("climbing") && /\b(?:out of|leaving)\b/.test(text)) return true;
  if (terms.includes("one mile")) return /\b(?:1 miles?|a mile|1 nm)\b/.test(digits);
  if (terms.includes("number two") && /\bnumber (?!2\b)\d+\b/.test(digits)) return false;
  if (terms.includes("number two") && /\bsecond (?:in (?:line|sequence)|behind)\b/.test(text)) return true;
  if (terms.includes("full stop") || terms.includes("touch and go") || terms.includes("option")) {
    const intent = landingIntent(text);
    if (intent === "conflict") return false;
    if (intent && terms.includes("full stop")) return intent === "full";
    if (intent && terms.includes("touch and go") && !terms.includes("option")) return intent === "tng";
  }
}
