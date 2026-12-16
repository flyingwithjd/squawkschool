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
    .replace(/\b(?:hold|holding) outside\b/g, "remain outside")
    .replace(/\b(?:remaining|staying|keeping|stay|keep) clear of (?:the )?(?:traffic )?pattern\b/g, "remain clear of the pattern")
    .replace(/\b(?:whole|entire) runway\b/g, "full runway")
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
  // A target on the display isn't visual contact. Keep an independent
  // negative report such as "on ADS-B but still looking" intact.
  if (/\b(?:not|never) (?:looking|searching)\b/.test(text)) return;
  if (/\b(?:in sight|visual|visible|see|spotted|tally)\b.*\b(?:on|via|using) (?:the |my |our )?(?:screen|display|ads ?b|tcas|scope|box|fish finder)\b/.test(text)) return;
  const report = text.replace(/\bin (?:site|cite)\b|\binsight\b/g, "in sight")
    .replace(/\b(the|that) (?:bonanza|skyhawk|cherokee|cirrus|twin star|pitts|vision jet|mooney|cub)\b/g, "$1 aircraft")
    .replace(/\b(?:the )?(?:airport|field|runway|tower) (?:is )?in sight\b/g, "")
    .replace(/\b(?:report|call|advise) (?:you )?(?:when |once )?(?:(?:(?:the|that) )?(?:traffic|aircraft|him|her|them|it) (?:is )?)?in sight\b/g, "")
    .replace(/\b(?:(?:the|that) )?(?:traffic|aircraft|him|her|them|it) on (?:the |my |our )?(?:screen|display|ads ?b|tcas|scope|fish finder)\b/g, "");
  const negative = /\b(?:negative (?:visual )?contact|no (?:joy|contact|visual(?: contact)?)|looking|searching|not (?:yet )?in sight|(?:negative|no) traffic (?:in sight|observed|spotted|visual)|(?:don t|dont|do not|cannot|unable to|haven t|have not|not) (?:yet )?(?:have|see|spot|acquire|seeing|spotted) (?:the |that )?[a-z]+(?: in sight)?)\b/g;
  const rest = report.replace(negative, " ");
  const searching = rest !== report || /\bnegative\b/.test(report);
  const seen = /\b(?:in sight|(?:have|got|see|spotted|tally|visual on) (?:the |that )?(?:traffic|aircraft|him|her|them|it)|traffic (?:is )?(?:visual|spotted))\b/.test(rest);
  if (seen !== searching) return seen ? "sighted" : "searching";
}

// Classify the spoken clearance rather than allowing any occurrence of
// "landing", "takeoff", etc. to satisfy a readback. A request or a question
// about a clearance is a different speech act from accepting one.
export function conflictingReadback(text) {
  const actions = text.replace(/\b(hold|cross)ing\b/g, "$1")
    .match(/\b(?:cleared (?:for takeoff|to land|for the (?:touch and go|option))|line up and wait|go around|hold short|cross (?:the )?runway)\b/g) || [];
  if (new Set(actions).size > 1) return true;
  return actions.length > 0 && /\b(?:confirm|verify|are we|am i|were we|was i|(?:can|could|may) (?:we|i)|did you say|request(?:ing)? (?:permission|clearance|(?:to be )?cleared)|(?:not|never|no|negative|unable|cannot|cancel(?:led|ed)?) (?:yet |been |to )?(?:cleared|line up|go around|hold(?:ing)?|cross(?:ing)?))\b/.test(text);
}

export function positions(digitText) {
  // Keep distance and sector in one report. “East of the field, twelve
  // miles out” also works. “Ten miles ... departing east” does not.
  const text = digitText.replace(/\b((?:north|south)?(?:east|west)|north|south) (?:of (?:the )?(?:airport|field|airfield|station) )?(\d+) miles?\b/g, "$2 miles $1");
  return [...text.matchAll(/\b(\d+) (?:miles? )?(?:(?:out|off) )?(?:(?:to|on) (?:the |your )?|due |directly )?((?:north|south)?(?:east|west)|north|south)\b/g)];
}

// Keep the addressed station and aircraft together on a call-up. On a
// readback either end is conventional. An unusual pause is coaching only.
export function callOrderTip(text, spec) {
  if (!text.includes("aircraftid") || text.includes("correction")) return;
  const [before,after]=text.split(/\s*\baircraftid\b\s*/);
  if (spec.facility || spec.ctafClosing || /\b(?:tower|approach|departure|ground)$/.test(before)) {
    if (/\b(?:ramp|fbo|parking|miles?|inbound|request(?:ing)?|taxi|hold(?:ing)?|ready|runway|downwind|base|final|departing|information|thousand)\b/.test(before)) {
      return "Give your callsign right after the station name, then your position and request.";
    }
    return;
  }
  const detail=/\b(?:runway|cleared|hold|cross|via|heading|climb|maintain|extend|report|point|thousand|hundred)\b/;
  if (detail.test(before) && detail.test(after)) return "Keep the readback together. Put your callsign at the beginning or end.";
}

// Only count a code attached to a transponder instruction or an
// unlabelled code readback. A frequency may arrive without a decimal.
function squawkReadback(text,digits,terms,code,frequency) {
  if (/\b(?:not|unable|negative|cannot|never)\b/.test(text)) return false;
  let clean=digits.replace(/\b(?:\d{4}|vfr) correction (?:squawk(?:ing)? )?(?=\d{4}\b|vfr\b)/g, "");
  if (frequency) {
    clean=clean.replace(/\b\d{2,3}\.\d+\b/g,"")
      .replace(/\b(?:departure|frequency|on) 1[12]\d{2,4}\b/g,"")
      .replace(/\b1[12]\d{2,4}(?= squawk(?:ing)? )/g,"");
  }
  const reports=[...clean.matchAll(/\b(?:squawk(?:ing)? (?:code )?(\d+|vfr)|(\d{4}))\b/g)];
  return reports.length>0 && reports.every(([,named,bare]) =>
    (named||bare)===code || named==="vfr" && terms.includes("squawk vfr"));
}

// Some labels are shared between scenarios with different example wording.
// Return undefined to leave unmatched topics to the lesson's phrase list.
export function pilotMeaning(text, digits, kw, spec) {
  const terms = kw.any;
  if (terms.includes("continue") && /\b(?:not|cannot|negative|unable|won t) (?:to )?continu(?:e|ing)\b/.test(text)) return false;
  if (terms.includes("this frequency")) {
    if (/\b(?:not|negative|cannot|unable|won t|ground)\b/.test(text)) return false;
    if (/\bstick(?:ing)? with you\b/.test(text)) return true;
  }
  if (terms.includes("hold position") && /\b(?:not|cannot|unable to|negative) hold(?:ing)?\b/.test(text)) return false;
  if (terms.includes("midfield") && /\b(?:(?:not|won t|unable to|cannot) (?:report|call)(?:ing)?|already midfield)\b/.test(text)) return false;
  if (terms.includes("closed traffic") && /\b(?:leave|leaving|exit|exiting|departing) (?:the )?pattern\b/.test(text)) return false;
  if (terms.includes("base") && /\b(?:left base|unable to report|cannot report|not reporting|not turning)\b/.test(text)) return false;
  if (terms.includes("extend") || terms.includes("extend downwind")) {
    if (/\b(?:(?:turning|(?:we|i) (?:will|ll) (?:turn|call)) (?:our |my |the )?(?:own |right |left )?base)\b/.test(text)) return false;
    if (/\bkeep (?:it )?going\b/.test(text) && /\byou (?:will |ll )?call (?:our |my |the )?base\b/.test(text)) return true;
  }
  if (terms.includes("number two") && /\b(?:number (?!2\b)\d+|wrong (?:airplane|aircraft|traffic))\b/.test(digits)) return false;
  if (terms.includes("extend") || terms.includes("follow") || terms.includes("outside")) {
    if (/\b(?:not|never|unable to|cannot|don t|won t) (?:be )?(?:extend|follow|stay|remain|hold)(?:ing)?\b/.test(text)) return false;
    if (terms.includes("follow") && /\b(?:number (?:2|two)|second in sequence|behind (?:the |that )?(?:aircraft|traffic))\b/.test(digits)) return true;
  }
  if (terms.includes("full length") && /\b(?:(?:unable|cannot|not) (?:to (?:take|accept) )?(?:the )?full (?:length|runway)|(?:request|requesting|can take|accept) (?:the |an )?intersection)\b/.test(text)) return false;
  if (spec.atis && terms.includes("class b") && terms.includes("bravo")) {
    // An information letter of Bravo does not request a Bravo clearance.
    const request = text.replace(/\b(?:information|info|atis|with|have|got|copied|received) bravo\b/g, "");
    return /\b(?:class b|bravo)\b/.test(request) && !/\b(?:not|unable|negative|charlie airspace)\b/.test(request);
  }
  const transponder = terms.find(term => /^squawk \d{4}$/.test(term));
  if (transponder) return squawkReadback(text,digits,terms,transponder.slice(7),spec.freq);
  if (terms.includes("clear") && (terms.includes("vacated") || terms.includes("clear of"))) {
    // “We’re off 30” reports an exit. “We’re taking off 30” does not.
    if (/\b(?:not|negative|never|unable|cannot|still on|taking off|will be|about to|hold(?:ing)? short|cleared (?:for|to)|(?:to|will|ll|when) clear)\b/.test(text)) return false;
    return /\b(?:clear|cleared|vacated|exited)\b/.test(text) ||
      /\boff (?:of )?(?:the )?(?:runway|\d{1,2}[lrc]?)\b/.test(digits);
  }
  if (spec.runway && (terms.includes("on foxtrot") || terms.includes("foxtrot"))) {
    // A requested taxi route cannot supply the current runway exit.
    const exit=text.replace(/\b(?:taxi|request(?:ing)?)\b[^,]*?(?=\b(?:clear|vacated|exited|off)\b|$)/g," ");
    return /\b(?:on|at|via|onto) (?:taxiway )?(?:foxtrot|f)\b/.test(exit);
  }
  if (terms.length===1 && ["bravo","foxtrot"].includes(terms[0]) && spec.keywords.some(k=>k.any?.includes("progressive"))) {
    const location=text.split(/\b(?:taxi to|directions to|progressive to|via)\b/)[0];
    return location.split(" ").includes(terms[0]);
  }
  if (terms.includes("parking") && /\bramp\b/.test(text)) return true;
  if (terms.includes("taxi") && spec.keywords.some(k=>k.any?.includes("vacated")) &&
      /\b(?:for|to|request(?:ing)?) (?:the )?(?:parking|ramp|fbo)\b/.test(text)) return true;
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
  if (terms.includes("one mile")) return /\b(?:1 miles?|a mile|aircraftid mile|1 nm)(?: on| on a)? (?:short )?final\b|\bfinal (?:at )?(?:1 miles?|a mile|1 nm)\b/.test(digits);
  if (terms.includes("number two") && /\bsecond (?:in (?:line|sequence)|behind)\b/.test(text)) return true;
  if (terms.includes("full stop") || terms.includes("touch and go") || terms.includes("option")) {
    const intent = landingIntent(text);
    if (intent === "conflict") return false;
    if (terms.some(t=>t.startsWith("cleared")) && /\b(?:request(?:ing)?|can we|could we|may we) (?:a |the |do a |get a |for a )?touch and go\b/.test(text)) return false;
    if (intent && terms.includes("full stop")) return intent === "full";
    if (intent && terms.includes("touch and go") && !terms.includes("option")) return intent === "tng";
  }
}
