// Alternative pilot wording, applied only to the meaning checks. Keep the
// displayed transcript and the numeric/registration parsers independent.
// None of these transforms knows the assigned runway, aircraft or answer.
export function pilotPhrases(text) {
  return text
    .replace(/^(?:(?:uh|um|ah|hey|hello|hi|good (?:morning|afternoon|evening|day)) )+/, "")
    .replace(/\b(?:uh|um|ah) /g, "")
    // The on-device recognizer spells "you'll" without punctuation.
    // Preserve the subject. "We'll call base" reverses the instruction.
    .replace(/\byoull\b/g,"you will")
    .replace(/\b(?:well|ill) (?=(?:call|report) (?:you )?(?:turning )?(?:my |our |the )?(?:own |right |left )?base\b)/g,word=>word==="well "?"we will ":"i will ")
    .replace(/\bsay (?:the |that )?((?:departure )?frequency|heading|altitude|(?:squawk )?code|squawk) again\b/g,"say again $1")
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
    .replace(/\b(?:stay(?:ing)?|remain(?:ing)?) (?:well )?clear of (?=(?:the )?(?:(?:class )?(?:bravo|charlie|delta)|airspace)\b)/g, "remain outside ")
    .replace(/\b(?:overfly|overflying|crossing) (?:the )?(?:middle|center) of (?:the )?field\b/g, "crossing midfield")
    .replace(/\b(?:tear|tier) drop\b/g,"teardrop")
    .replace(/\bapron\b/g, "ramp");
}

// These calls can all contain "midfield" and "downwind". Identify what
// the pilot is doing now, separately from the leg they intend to join.
export function patternEntry(text,phase){
  const midfield=/\bmidfield\b/.test(text);
  const crossing=/\b(?:(?:cross(?:ing)?|over|overfly(?:ing)?|overhead|passing over) (?:the )?(?:field|midfield)|midfield (?:crossing|crosswind)|overhead)\b/.test(text);
  const direct=/\b(?:direct(?:ly)? (?:to )?(?:a )?midfield|midfield (?:entry|direct)|(?:entering|joining) (?:the )?(?:(?:left|right) )?downwind (?:direct(?:ly)? )?at midfield)\b/.test(text);
  const angle=/\b(?:45|forty five|four five)\b/.test(text);
  const tear=/\bteardrop(?:ping)?\b/.test(text);
  if(/\b(?:negative|not|unable|cannot|won t|departing|leaving|straight in|turning base|on final|go around)\b/.test(text))return false;
  switch(phase){
    case "direct": return (direct || crossing && midfield) && !angle && !tear && !/\b(?:above|descending|overfly|overflying)\b/.test(text);
    case "overhead": return (crossing || midfield) && (tear || angle) && !direct &&
      !/\b(?:(?:inbound to|will|plan to|going to) (?:cross|overfly|pass|be over)|approaching|before|descending|on (?:the )?(?:45|forty five))\b/.test(text);
    case "diagonal": return angle && !direct && !crossing &&
      !/\b(?:will enter|will join|plan to|inbound for|descending|already on)\b/.test(text);
    case "established": return !direct && !angle && !crossing && !tear &&
      !/\b(?:joining|entering|to join|to enter|inbound|for (?:the )?(?:(?:left|right) )?downwind)\b/.test(text);
    default:return false;
  }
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
    .replace(trafficNames,"aircraft")
    .replace(/\b(?:the )?(?:airport|field|runway|tower) (?:is )?in sight\b/g, "")
    .replace(/\b(?:report|call|advise) (?:you )?(?:when |once )?(?:(?:(?:the|that) )?(?:traffic|aircraft|him|her|them|it) (?:is )?)?in sight\b/g, "")
    .replace(/\b(?:(?:the|that) )?(?:traffic|aircraft|him|her|them|it) on (?:the |my |our )?(?:screen|display|ads ?b|tcas|scope|fish finder)\b/g, "");
  const negative = /\b(?:negative (?:visual )?contact|no (?:joy|contact|visual(?: contact)?)|looking|searching|not (?:yet )?in sight|(?:negative|no) traffic (?:in sight|observed|spotted|visual)|(?:don t|dont|do not|cannot|unable to|haven t|have not|not) (?:yet )?(?:have|see|spot|acquire|seeing|spotted) (?:the |that )?[a-z]+(?: in sight)?)\b/g;
  // “No longer have him in sight” contains the words of a positive
  // report. Remove the entire negative clause before checking for one.
  const lost=/\b(?:lost (?:(?:visual )?(?:contact|sight)(?: (?:of|with))? )?(?:the |that )?(?:traffic|aircraft|him|her|it|them)|lost (?:sight|visual contact)(?! (?:of|with)\b)|(?:traffic|aircraft) (?:is )?no longer in sight)\b/g;
  const rest = report
    .replace(/\bno longer (?:have|see) (?:the |that )?(?:traffic|aircraft|him|her|it|them)(?: in sight)?\b/g," ")
    .replace(lost," ").replace(negative, " ");
  const searching = rest !== report || /\bnegative\b/.test(report);
  const seen = /\b(?:in sight|(?:have|got|see|spotted|tally|visual on) (?:the |that )?(?:traffic|aircraft|him|her|them|it)|traffic (?:is )?(?:visual|spotted))\b/.test(rest);
  if (seen !== searching) return seen ? "sighted" : "searching";
}

// A type is optional. If a pilot chooses to identify the traffic, make
// sure it's the same aircraft they heard and saw. Ignore the student's
// own ID and the Twin Star airport name in a CTAF bookend.
const trafficNames=/\b(?:bonanza|skyhawk|cessna|cherokee|piper|archer|warrior|vision jet|cirrus|twin star|diamond|pitts|mooney|cub)\b/g;
const airframe=name=>({cessna:"skyhawk",piper:"cherokee",archer:"cherokee",warrior:"cherokee",diamond:"twin star"})[name] || name;
export function namedTraffic(text,expected,ctaf){
  const report=ctaf?text.replace(/\btwin star(?: traffic\b|$)/g,""):text;
  // A correction to the runway alone doesn't replace the aircraft.
  const types=report.split(/\bcorrection\b/).map(s=>s.match(trafficNames)).filter(Boolean).at(-1);
  if(!types)return;
  return types.every(name=>airframe(name)===airframe(expected.toLowerCase()));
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

// Only use this in an explicit above-field plan. Express relative
// crossing heights in the same units as the published pattern altitude.
export function patternHeights(text,tpa){
  return text.replace(/\b(\d{3,5})(?: (?:ft|feet))? above (?:the )?(?:traffic )?(?:pattern(?: altitude)?|tpa|t p a)\b/g,
    (_,n)=>String(Number(n)+tpa))
    .replace(/\bat (?:the )?(?:traffic )?(?:pattern altitude|tpa|t p a)\b/g,"at "+tpa);
}

export function positions(digitText) {
  // Keep distance and sector in one report. “East of the field, twelve
  // miles out” also works. “Ten miles ... departing east” does not.
  // Keep the decimal with its leading digit. A 1.8 NM position on
  // the 45 must never turn into a claim to be eight miles out.
  const text = digitText.replace(/\b((?:north|south)?(?:east|west)|north|south) (?:of (?:the )?(?:airport|field|airfield|station) )?(\d+(?:\.\d+)?) miles?\b/g, "$2 miles $1");
  // In a local call, “eight southwest, two thousand, northeast” is
  // position, altitude, then direction of flight. Three or more digits
  // require an explicit unit before we treat them as another distance.
  return [...text.matchAll(/\b(\d+(?:\.\d+)?) (?:miles? )?(?:(?:out|off) )?(?:(?:to|on) (?:the |your )?|due |directly )?((?:north|south)?(?:east|west)|north|south)\b/g)]
    .filter(([phrase,digits])=>digits.length<=2 || /\bmiles?\b/.test(phrase));
}

// Keep the addressed station and aircraft together on a call-up. On a
// readback either end is conventional. An unusual pause is coaching only.
export function callOrderTip(text, spec) {
  if (!text.includes("aircraftid") || text.includes("correction")) return;
  const [before,after]=text.split(/\s*\baircraftid\b\s*/);
  // “Low approach” and “ready for departure” are operations. The presence
  // of a station name, not a final word in isolation, identifies a call-up.
  if (spec.facility || spec.ctafClosing || /^(?:(?:squawk|liberty|summit|international) )?(?:tower|approach|departure|ground)$/.test(before.trim())) {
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

// “Report base” leaves the turn with the pilot. “I'll call your base”
// leaves it with Tower. Listen for the subject as well as the leg.
const towerHasBase = /\b(?:you|tower) (?:(?:will |ll )?call|ha(?:ve|s)|ve got|got) (?:our |my |the )?(?:right )?base\b/;
const pilotWillReport = /\b(?:report|call(?: you)?) (?:when )?(?:(?:we|i) (?:are |am )?)?(?:turning |on )?(?:our |my |the )?(?:right )?base\b/;
function reportBaseAck(text) {
  if (towerHasBase.test(text) || /\b(?:left (?:traffic|downwind|base)|negative|unable|cannot|never|not|won t|don t|already|extending|extend|midfield|final)\b/.test(text)) return false;
  // “We'll call you turning base” is prospective. “Turning base” is not.
  if (pilotWillReport.test(text)) return true;
  if (/\b(?:turn|turning|on|reporting|calling|at) (?:our |my |the )?(?:right )?base\b/.test(text)) return false;
  // A reporting instruction by itself can be acknowledged with Wilco.
  return /\b(?:base|wilco)\b/.test(text);
}

// Some labels are shared between scenarios with different example wording.
// Return undefined to leave unmatched topics to the lesson's phrase list.
export function pilotMeaning(text, digits, kw, spec) {
  const terms = kw.any;
  // “Taking two four” still announces runway entry. The runway number
  // and departure plan are checked independently.
  if(spec.ctafClosing && terms.includes("taking runway")){
    if(/\b(?:not|never|negative|unable to) (?:taking|departing|rolling)\b/.test(text))return false;
    if(/\btaking \d{1,2}\b/.test(digits))return true;
  }
  // Include the short “clear two four at Alpha Two” while retaining
  // separate runway, exit and negative-status checks.
  if(spec.ctafClosing && spec.exitTaxiway && terms.includes("clear of")){
    if(/\b(?:not (?:yet )?clear|still on|unable to (?:exit|clear))\b/.test(text))return false;
    if(/\bclear \d{1,2}\b/.test(digits))return true;
  }
  if (terms.includes("continue") && /\b(?:not|cannot|negative|unable|won t) (?:to )?continu(?:e|ing)\b/.test(text)) return false;
  if (terms.includes("this frequency")) {
    if (/\b(?:not|negative|cannot|unable|won t|ground|switch(?:ing)?|changing|leav(?:e|ing) (?:this |the )?frequency)\b/.test(text)) return false;
    // On a combined Tower/Ground frequency, “Bravo to parking, with
    // you” confirms the pilot heard the instruction to stay on Tower.
    if (/\bwith you\b/.test(text)) return true;
  }
  if (terms.includes("hold position") && /\b(?:not|cannot|unable to|negative) hold(?:ing)?\b/.test(text)) return false;
  if (terms.includes("midfield") && /\b(?:(?:not|won t|unable to|cannot) (?:report|call)(?:ing)?|already midfield)\b/.test(text)) return false;
  if (terms.includes("closed traffic") && /\b(?:leave|leaving|exit|exiting|departing) (?:the )?pattern\b/.test(text)) return false;
  if (terms.includes("base") && /\b(?:left base|unable to report|cannot report|not reporting|not turning)\b/.test(text)) return false;
  if (spec.positionNow && (terms.includes("base") || terms.includes("right base") || terms.includes("midfield"))) {
    if (towerHasBase.test(text) || pilotWillReport.test(text) ||
        /\b(?:will|ll|going to|before|until|waiting|next|not yet|almost|call midfield|report midfield)\b/.test(text)) return false;
  }
  if (spec.pilotReportsBase && terms.includes("base")) return reportBaseAck(text);
  if (spec.towerCallsBase && terms.includes("base")) {
    if (/\b(?:negative|not|never|cannot|unable|won t|don t|turning|own base|will turn|ll turn)\b/.test(text)) return false;
    return towerHasBase.test(text) || /\b(?:wait(?:ing)? (?:for )?(?:your |the )?(?:base|call)|on your call|your base call)\b/.test(text);
  }
  if (terms.includes("extend") || terms.includes("extend downwind")) {
    if (/\b(?:(?:turning|(?:we|i) (?:will|ll) (?:turn|call)) (?:our |my |the )?(?:own |right |left )?base)\b/.test(text)) return false;
    if (spec.towerCallsBase && pilotWillReport.test(text.replace(towerHasBase,""))) return false;
    // “You'll call our base” confirms the extension when Tower has
    // specifically retained the turn. It isn't a CTAF spacing report.
    if (spec.towerCallsBase && towerHasBase.test(text)) {
      return !/\b(?:negative(?! contact)|never|not(?! in sight)|cannot|unable|don t|won t|left (?:base|downwind)|on base|own base|turning|will turn|ll turn)\b/.test(text);
    }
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
    const left=spec.keywords.some(k=>k.any.some(word=>/^left (?:crosswind|traffic|closed)/i.test(word)));
    const wrong=new RegExp("\\b"+(left?"right":"left")+" (?:traffic|pattern|closed)\\b");
    return /\b(?:in the pattern|closed traffic|pattern work|another (?:lap|circuit)|(?:left|right) (?:traffic|pattern))\b/.test(text) &&
      !wrong.test(text) && !/\b(?:straight out|(?:not|negative|never) (?:remaining|staying|doing|making))\b/.test(text);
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
