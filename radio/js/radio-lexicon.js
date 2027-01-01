import {decodeRadioIntents} from "./radio-intent.js?v=557c2abf23";

// A hesitation before a station is not evidence of an airport name.
export const stationHesitation=/^(?:um(?: at)?|uh|ah) (?=ground\b|tower\b)/i;

// Shared speech vocabulary. Choose by airport environment, never by the answer
// key. Each row is a spoken phrase followed by its common dictation variants.
export const WORD_TO_DIGIT = {
  zero: "0", oh: "0", o: "0",
  one: "1", wun: "1", won: "1",
  two: "2", to: "2", too: "2",
  three: "3", tree: "3",
  four: "4", fower: "4", for: "4",
  five: "5", fife: "5",
  six: "6",
  seven: "7",
  eight: "8", ait: "8", ate: "8",
  nine: "9", niner: "9",
};

export const COMPOUND_NUMS = {
  ten: "10", eleven: "11", twelve: "12", thirteen: "13", fourteen: "14",
  fifteen: "15", sixteen: "16", seventeen: "17", eighteen: "18", nineteen: "19",
  twenty: "20", thirty: "30", forty: "40", fifty: "50", sixty: "60",
  seventy: "70", eighty: "80", ninety: "90",
};

const common=[
  ["Skyhawk","sky hawk"],["Foxtrot","fox trot"],["runway","run way","runaway"],
  ["downwind","down wind","down win","down when","down went","town wind","down wend"],
  ["crosswind","cross wind","cross win","cross when"],["midfield","mid field","mid filled"],
  ["upwind","up wind","up win"],["full stop","full stock","fall stop"],
  ["touch and go","touching go","touch n go","touch and goal","touch in go"],
  ["stop and go","stop n go"],["go around","go a round","go round"],
  ["going around","going a round"],["straight in"],["inbound","in bound"],
  ["right downwind","write downwind","wright downwind"],
  ["left crosswind"],["right crosswind"],["left downwind for runway"],["right downwind for runway"],
  ["left downwind","lift downwind"],["right base","right bass","write base","write bass"],
  ["left base","left bass","lift base"],["turning final","turning vinyl","turning finale"],
  ["clear of runway","clear of run way"],["taxiway","taxi way"],["say again"],
  ["student pilot"],["traffic pattern"],["nautical miles"]
];
const field=[
  ["Squawk Field traffic"],["Butler County traffic"],["Twin Star traffic"],["Liberty traffic"],["Liberty Municipal traffic"],
  ["Butler County"],["Twin Star"],
  ["Squawk Field"],["remaining in the pattern"],["departing the pattern"]
];
const tower=[
  ["cleared to land","clear DeLand","cleared DeLand","clear da land","cleared da land",
    "clear the land","cleared the land","clear to land","clear two land","cleared two land",
    "clear 2 land","cleared 2 land","clear too land","cleared too land","clear to lend",
    "cleared to lend","clear to lamb","cleared to lamb","claire to land","claire deland","clear tuh land"],
  ["cleared for takeoff","clear for takeoff","cleared four takeoff","clear four takeoff",
    "clear 4 takeoff","cleared 4 takeoff","clear for take of","cleared for take of"],
  ["cleared for the option","clear for the option","clear for the auction","cleared for the auction"],
  ["cleared touch and go","clear touch and go","cleared touching go"],
  ["line up and wait","line up in weight","lineup and weight","line up in wait","line up and way","line up n wait"],
  ["hold short","whole short","hold shirt","hold shore"],["holding short","holding shirt","holding shore"],
  ["hold position","whole position"],["holding position"],["taxi via","taxi vi uh","taxi by a"],
  ["ready for departure","ready four departure","ready 4 departure"],
  ["flight following","flight falling","flight follow wing"],["radar contact","radar contract"],
  ["traffic in sight","traffic in site","traffic in cite","traffic insight"],
  ["negative contact","negative contract"],["report midfield","report mid field"],
  ["extend downwind","extend down when","extend down win"],["right closed traffic","right close traffic"],
  ["runway heading","run way heading"],["request progressive taxi"],["remain outside"],
  ["Squawk Tower","squat tower","squad tower","squawked tower"],
  ["Squawk Ground","squat ground","squad ground"],["Squawk Approach","squat approach","squad approach"],
  ["Squawk Departure","squat departure","squad departure"],["contact ground"],["contact tower"],
  ["contact departure"],["frequency change approved"],["squawk VFR"]
];

const compact=s=>s.toLowerCase().replace(/[\s-]/g,"");
// Approximate sounds from the browser's text. Keep consonant order and
// distinguish short words. Never apply these folds to digits or callsigns.
function soundKey(s) {
  return compact(s).replace(/qu/g,"kw").replace(/ph/g,"f").replace(/ck|c(?=[aou])/g,"k")
    .replace(/aw|au|al(?=k)/g,"o").replace(/ee|ie(?=l)/g,"i").replace(/([flkts])\1+/g,"$1");
}

// Dictation frequently invents spellings for the fictional station name.
// Fold hard C/Q/K sounds within that syllable only, before joining "field".
// The clipped pronunciation needs the second syllable as corroboration.
function squawkSound(name,withField) {
  const key=soundKey(name.toLowerCase().replace(/(?:que|[cq]+)$/,"k"))
    .replace(/^sch/,"sk").replace(/^(s?)[cq]w/,"$1kw")
    .replace(/^sq/,"skw").replace(/([ao])\1+/g,"$1").replace(/o[aw](?=[ktd]|$)/,"o");
  if(/^skw[ao][ktd]$/.test(key))return true;
  return withField && /^(?:skw?[ao][ktd]?|kw[ao][ktd]|rok)$/.test(key);
}

// The recognizer can insert "mid" at either or both ends of a CTAF call.
// Use the address and sign-off independently, including a mic test of just
// the name. Leave position reports and explicitly corrected names alone.
function repairStationName(text) {
  if (/\b(?:not|negative|correction|cancel)[\s,.-]+squawk\b/i.test(text)) return text;
  // An explicit sign-off at a different field contradicts the address.
  const signOff = text.match(/\b([a-z]+)[\s‑–-]+field(?:[\s,.-]+traffic)?[\s,.!?]*$/i);
  if (signOff && !/^(?:mid|midfield)$/i.test(signOff[1]) && !squawkSound(signOff[1],true)) return text;
  return text.replace(/\b(squawk[\s‑–-]+)mid[\s‑–-]*(field)\b(?:\s+field\b)?/gi, (name,prefix,field,index) => {
    const after = text.slice(index + name.length);
    const opening = !text.slice(0,index).trim() && /^[\s,.:;-]+traffic\b/i.test(after);
    const closing = /^(?:[\s,.-]+traffic)?[\s,.!?]*$/i.test(after);
    return opening || closing ? prefix + field : name;
  });
}

export function matchFieldName(text) {
  const repair=(original,name,field)=>{
    const end=soundKey(field).replace(/led$/,"ld");
    if(!squawkSound(name,true) || !/^f[ie]ld?s?$/.test(end))return original;
    return "Squawk Field";
  };
  return text.replace(/^\s*([a-z]{3,10})[\s‑–-]*((?:f|ph)[a-z]{3,6})\b(?=[\s,.:;-]+traffic\b)/i,repair)
    .replace(/\b([a-z]{3,10})[\s‑–-]*((?:f|ph)[a-z]{3,6})\b(?=(?:[\s,.-]+traffic)?[\s,.!?]*$)/i,repair);
}

function index(rows) {
  const exact=new Map(),fuzzy=[];
  for(const row of rows) {
    const phrase=row[0], key=compact(phrase);
    for(const variant of row)exact.set(compact(variant),phrase);
    // Never guess a directional word, a number or a standalone clearance.
    if(key.length>=10 && phrase.includes(" ") && !/\b(left|right|go|short|heading|negative|ground|tower|approach|departure|squawk|sight)\b/i.test(phrase)){
      fuzzy.push({key,phrase,sound:soundKey(key)});
    }
  }
  return {exact,fuzzy,hints:rows.map(row=>row[0])};
}
const controlled=index([...common,...tower]),uncontrolled=index([...common,...field]);
const vocabulary=airport=>airport?.type==="nontowered"?uncontrolled:controlled;

export function speechHints(airport,callsign) {
  return [...new Set([...vocabulary(airport).hints,...Object.values(airport?.freqs||{}).map(f=>f.label),
    // Bias toward whole intentions without suggesting any runway number.
    "for departure","to follow","for the option","for a full stop","for a touch and go",
    "for right closed traffic","for left closed traffic",callsign?.fullSpoken,callsign?.abbrevSpoken].filter(Boolean))];
}

// Bounded edit distance. A second edit needs supporting evidence from a
// different recognition hypothesis, never just the phrase the lesson wants.
function near(a,b,budget){
  if(Math.abs(a.length-b.length)>budget)return false;
  let i=0;
  while(i<a.length && a[i]===b[i])i++;
  if(i===a.length || i===b.length)return true;
  if(!budget)return false;
  return near(a.slice(i+1),b.slice(i+1),budget-1) ||
    near(a.slice(i),b.slice(i+1),budget-1) || near(a.slice(i+1),b.slice(i),budget-1);
}
// Build the language of valid runway designators independently of the
// assigned runway. Dictation can mix digits, spoken numbers and homophones,
// and can fuse them into a single word. Never use edit distance for values.
function runwayNumbers(){
  const digit=Array.from({length:10},(_,i)=>[String(i)]);
  for(const [word,value] of Object.entries(WORD_TO_DIGIT))digit[value].push(word);
  const forms=new Map();
  for(let n=1;n<=36;n++) {
    const tens=Math.floor(n/10),ones=n%10;
    for(const last of digit[ones]){
      if(!tens)forms.set(last,n);
      for(const first of digit[tens]){
        // Preserve word boundaries where a homophone can also be split
        // into two digits ("too" is 2, "to o" is 20).
        forms.set(first+" "+last,n);
        if(!forms.has(first+last))forms.set(first+last,n);
      }
      if(tens===2 || tens===3)forms.set((tens===2?"twenty":"thirty")+last,n);
    }
  }
  for(const [word,value] of Object.entries(COMPOUND_NUMS))if(+value<=36)forms.set(word,+value);
  return forms;
}
const numbers=runwayNumbers();
const suffixes=[
  ["center",/center$|centre$|senter$|c$/],
  ["right",/wright$|right$|write$|rite$|ride$|r$/],
  ["left",/left$|lift$|lefft$|lef$|l$/],
];

// P1 may spell "for a" as "four eight". Require a completed altitude
// or position on one side and a named maneuver on the other. Never infer
// the altitude, runway or direction from the exercise.
const maneuver=/^(?:teardrop|touch and go|stop and go|full stop|low approach|go around|straight in|(?:left|right) (?:downwind|base|closed traffic)|departure)\b/i;
export function linksManeuver(previous,following){
  return /^(?:hundred|thousand|feet|ft|midfield|inbound|teardrop|\d{3,4})$/i.test(previous) && maneuver.test(following);
}
export function repairManeuverLinks(text){
  return text.replace(/\b(hundred|thousand|feet|ft|midfield|inbound|teardrop|at \d,?\d00)(,?\s+)(for|four|two)(?:\s+(eight|a))?\s+/gi,
    (original,prior,space,word,article,offset,input)=>{
      const following=input.slice(offset+original.length);
      if(!maneuver.test(following))return original;
      if(word.toLowerCase()==="two"){
        if(article || !/^(?:left|right) (?:downwind|base)\b/i.test(following))return original;
        return prior+space+"to ";
      }
      return prior+space+(article?"for a ":"for ");
    });
}

// Speech only. U.S. altitude reports use flight levels above 17,999 ft
// (AIM 4-2-9). "Climbing two four thousand" can be "climbing TO four
// thousand". Require a complete unit on the right and an explicit climb
// or an altitude being passed on the left. Preserve "one two thousand",
// "two thousand four hundred", explicit flight levels and typed numbers.
const smallAltitude="(?:one|two|three|four|five|six|seven|eight|nine|niner)";
const climbingTo=new RegExp("\\b(climbing|descending) two(?= "+smallAltitude+" thousand\\b)","gi");
const passingFor=new RegExp("\\b((?:passing|leaving|through|out of) (?:"+smallAltitude+
  "(?: thousand "+smallAltitude+" hundred| thousand| hundred)|(?:ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen) hundred)) four(?= "+smallAltitude+" thousand\\b)","gi");

// On the radio "for" and "four" sound identical. A complete verb
// phrase and its object can identify the connector. Never infer it
// after a digit, taxiway, aircraft ID or an unqualified "runway".
function spokenConnector(text){
  if(!/\bfour\b/i.test(text))return text;
  // A leg may introduce a number without the word "runway". The
  // group beginning with "four" must be impossible as a designator.
  // Consume no following number in a callsign or a range report.
  const digit="(?:zero|one|two|three|four|five|six|seven|eight|nine|niner)";
  const pair=digit+"(?: "+digit+")?";
  const leg=new RegExp("\\b(downwind|base|final) four ("+pair+"(?: left| right| center)?)(?= (?:now|and call|and report|changing to|to a full stop|full stop|touch and go)\\b)","gi");
  const limit=new RegExp("\\b(taking|holding short of|hold short of) ("+pair+"(?: left| right| center)?) four\\b","gi");
  const call=text.replace(leg,(raw,leg,n)=>!designator("four "+n.toLowerCase())&&designator(n.toLowerCase())?leg+" for "+n:raw)
    .replace(limit,(raw,before,n,i,s)=>!designator(n.toLowerCase()+" four")&&
      splitRunwayPhrase(n.toLowerCase()+" four",s.slice(i+raw.length))?before+" "+n+" for":raw);
  return call
    .replace(/\b(ready|taxi|rolling|hold short line) four(?= (?:(?:a|an|the) )?(?:(?:(?:north|south)?(?:east|west)|north|south)(?:bound)? )?(?:straight[ -]?out|departure|take ?off|immediate departure|(?:(?:right|left) )?closed traffic|some touch and go(?:es)?|pattern work)\b)/gi,"$1 for")
    .replace(/\b(cleared) four(?= (?:the )?(?:option|landing|touch and go|take ?off|low approach|stop and go)\b)/gi,"$1 for")
    .replace(/\b(ready|time|going back up|back out|back around|taxi(?:ing)? (?:back|out)|go back|in the pattern|stay(?:ing)?(?: here)?|closed traffic) four(?= (?:one more|another|some|a few|a while|a bit|practice|pattern work|today|now)\b)/gi,"$1 for")
    .replace(/\b((?:north|south)?(?:east|west)bound|northbound|southbound|departing to the (?:north|south|east|west)) four(?= (?:pattern work|(?:left |right )?closed traffic)\b)/gi,"$1 for")
    .replace(/\b(ready for departure|in the pattern) four(?= (?:one|two|three|several|a few) (?:more )?(?:laps?|trips?|circuits?)\b)/gi,"$1 for")
    .replace(/\b(done|finished|finishing up|it|last lap|last landing|one more|trip around|laps|right closed|left closed|straight out|(?:north|south)?(?:east|west)bound|northbound|southbound|out to the (?:west|east|north|south)|(?:ramp|hangar|fbo)|put it away) four(?= (?:us|me|the day|today|fuel)\b)/gi,"$1 for")
    .replace(/\b(be heading|head in|land|landing) four(?= (?:parking|fuel|the ramp|the day)\b)/gi,"$1 for");
}

// The worker never receives the scenario. Use only the radio environment
// and the pilot's own words to separate a clipped leg from a runway crossing.
// In a mic test there is no aircraft state, so require an addressed pattern call.
// The pilot word model emits contractions without punctuation. Give a
// negative reply the same spelling as a typed one before interpreting it.
export function restoreNegatives(text){
  return text.replace(/\b(can|won|don|didn|couldn|wouldn|shouldn|haven|hasn|hadn|aren|isn|wasn|weren)t\b/gi,"$1't");
}

export function repairPilotSpeech(text,airborneCTAF){
  // Run the same runway grammar for the visible mic transcript and the
  // grader. In the transcript keep the pilot's spelling of the designator.
  text=spokenConnector(repairRadioWords(restoreNegatives(text),airborneCTAF));
  return /\brunway\b.*(?:4|four|fower)\b/i.test(text)?runwaySpeech(text,[],true):text;
}

function repairRadioWords(text,airborneCTAF){
  // This also applies to ground calls such as "clear of runway ...".
  // Whisper can render Summit as “Summet” or “summered”. Only the
  // opening facility name is eligible. Keep all numbers and corrections.
  text=repairStationName(text).replace(/^\s*(?:summet|summert|summered)(?=\s+(?:metro\s+)?(?:ground|tower|departure)\b)/i,"summit");
  // A Diamond registration can come back as “diameter one seven two”.
  // Only repair the make immediately after a station, never any digits.
  text=text.replace(/\b(traffic|tower|ground|approach|departure)(,?\s+)diameter(?=\s+(?:one|two|three|four|five|six|seven|eight|nine|niner|[1-9]\d*)\b)/i,"$1$2diamond");
  // In a position report the final /t/ of "just" can be heard again
  // in "just to beam". Leave "two" intact, even beside a landmark.
  text=text.replace(/\b(just|now|downwind|report|we are|we're|i am|i'm|currently) (?:to|a) beam(?= (?:the )?(?:terminal|numbers|end of|threshold|departure end|approach end|runway|tower|airport|field|hangars?|windsock|ramp)\b)/gi,"$1 abeam");
  // These repairs are restricted to self-contained aviation phrases.
  // Keep each number, side, taxiway, negation and correction untouched.
  text=text.replace(/\b((?:turning|entering|joining|midfield|extend(?:ing)?) (?:the )?(?:left|right)) down (?:in|and)(?= (?:for )?runway\b)/gi,"$1 downwind")
    .replace(/\b(left|right) down (?:in|and)(?= midfield (?:for )?runway\b)/gi,"$1 downwind")
    .replace(/\b((?:to|for|at|from|on|over by|back to) (?:the )?)f b (?:oh|o)(?=$| (?:ramp|parking|with|to|for|please|thanks|skyhawk|cherokee|cessna|archer|piper|cirrus|november|taxi|request|ready|via)\b)/gi,"$1FBO")
    .replace(/\b(?:resumo|resume oh) navigation(?= (?:v f r|vfr) altitudes?\b)/gi,"resume own navigation");
  // “Report cleared to land” still contains a clearance. Only repair
  // an exit acknowledgment followed immediately by the pilot's ID.
  if(/\b(?:right|left) (?:at|on|onto) (?:taxiway )?[a-z]+\b/i.test(text))
    text=text.replace(/\b((?:will|we['’]ll|i['’]ll) report) cleared(?= (?:skyhawk|cherokee|cessna|archer|piper|cirrus|november|warrior|bonanza)\b)/gi,"$1 clear");
  // Collapse a partial first syllable followed by the complete word.
  // Do this before the CTAF-only repairs and preserve any negation.
  text=text.replace(/^\s*enter\s+(?=international (?:ground|tower|approach|departure)\b)/i,"")
    .replace(/\b(remain(?:ing)?|stay(?:ing)?) out outside\b/gi,"$1 outside")
    .replace(/\bcleared (?:to into|in to) (?=(?:the )?(?:class )?(?:bravo|charlie)\b)/gi,"cleared into ");
  // "Add" and "at" can sound alike after a runway designator.
  // Require the actual taxiway name. Keep the original runway, side
  // and intersection for the crossing and hold-short checks.
  if(!airborneCTAF&&!/\b(?:not|no|never|negative|unable|cancel|instead|correction|disregard)\b/i.test(text)){
    text=text.replace(/\b(cross runway (?:zero|one|two|three|four|five|six|seven|eight|nine|niner)(?: (?:zero|one|two|three|four|five|six|seven|eight|nine|niner))?(?: left| right| center)?) add(?= (?:alpha|alfa|bravo|charlie|delta|echo|foxtrot|golf|hotel|juliett?|kilo|lima|mike|november|papa|romeo|sierra|tango|victor|whiskey|yankee|zulu)\b)/gi,"$1 at");
  }
  // P8 can emit both "ten" and its trailing digit in a position report.
  // Require the unit and bearing. Leave digit strings like "one zero zero"
  // and other numeric fields alone, regardless of the expected distance.
  text=text.replace(/\b(ten)\s+zero(?=\s+(?:nautical\s+)?miles?\s+(?:(?:out|off)\s+)?(?:(?:to the|to your|to|due|directly)\s+)?(?:north|south|(?:north|south)?(?:east|west))\b)/gi,
    (match,ten,offset,input)=>/\b(?:hundred|point|decimal|runway|heading|frequency|squawk)\s+$/i.test(input.slice(0,offset)) ? match : ten);
  text=repairManeuverLinks(text).replace(climbingTo,"$1 to").replace(passingFor,"$1 for");
  if(airborneCTAF===false || /\b(?:ground|tower|taxi\w*|hold|holding|short|ramp|parking|via|cleared|crossing runway)\b/i.test(text))return text;
  if(airborneCTAF==null && !/\b(?:field|butler county|twin star|liberty(?: municipal)?) traffic\b/i.test(text))return text;
  // The recognizer sometimes repeats the first syllable of
  // “intentions”. Limit this to a direct CTAF question.
  const report=text.replace(/\bsay in intentions\b/gi,"say intentions")
    .replace(/\b(remain(?:ing)?|stay(?:ing)?)(?: in)?(?: the)? (traffic )?pattern\b/gi,
    (_,verb,traffic)=>verb+" in the "+(traffic||"")+"pattern");
  if(/\b(?:not|no|never|negative|unable|cancel|without)\b/i.test(report))return report;
  if(!airborneCTAF && !/\b(?:turning|in the (?:traffic )?pattern|closed traffic)\b/i.test(report))return report;
  // "Forty-five for left downwind" sometimes arrives as three
  // adjacent numbers. Restrict the connector to the join description.
  const joined=airborneCTAF?report
    .replace(/\b((?:on|joining|to) (?:(?:a|the) )?(?:forty[- ]five|four five|45)) four(?= (?:midfield )?(?:left|right) downwind\b)/gi,"$1 for")
    .replace(/\b(inbound for (?:the )?(?:forty[- ]five|four five|45)) two(?= (?:midfield )?(?:left|right) downwind\b)/gi,"$1 to"):report;
  // Both the side and the runway cue must be present. An earlier runway
  // would make "right" or "left" a possible parallel runway suffix.
  return joined.replace(/\b(left|right)(?:[- ]hand(?:ed)?)? cross(?= (?:for )?runway\b)/i,
    (original,side,offset)=>/\brunway\b/i.test(joined.slice(0,offset))?original:side+" crosswind");
}

// Only allow a digit to stand for a connector when the following words
// form a natural phrase with it. "2 follow" works, "2 full stop" does not.
const continuation={
  for:/^(?:(?:a|an|the) )?(?:(?:(?:north|south)?(?:east|west)|north|south)(?:bound)? )?(?:straight ?out|straight ahead|runway heading|departure|take ?off|landing|full stop|touch and go|stop and go|low approach|option|spacing|pattern work|(?:left |right )?(?:closed traffic|traffic pattern|traffic|pattern))\b/i,
  to:/^(?:follow|join|avoid|land|depart|remain|cross|taxi|parking|make room|(?:the )?(?:(?:north|south)?(?:east|west)|north|south))\b/i
};

// A connector can end an existing number. An explicit "runway" opens
// a number slot before an intention ("runway to full stop"). Keep true
// connectors in "runway three to follow" and "runway two for departure".
export function startsRadioPhrase(word,phrase="",runwayDigits=null) {
  if(word!=="to" && word!=="for")return false;
  if(runwayDigits!==0 && continuation[word].test(phrase))return true;
  const next=phrase.split(" ",1)[0];
  if(/^(?:full|touch|stop|low|approach|option|departure|takeoff|landing|traffic|pattern|closed)$/.test(next)){
    if(runwayDigits===0)return false;
    if(runwayDigits===1 && word==="to" && /^(?:full|touch|stop|low|departure)$/.test(next))return false;
    return true;
  }
  return /^(?:follow|join|avoid|the|a|an|runway|taxi|north|south|east|west|northbound|southbound|eastbound|westbound|land|depart|remain|cross|parking)$/.test(next);
}

// "One for departure" normally means 1 for departure. Recover 14
// only when another transcript explicitly gives the same two sounds
// as digits in the same phrase. Never choose by the lesson's answer.
function corroboratesFour(number,next,support){
  let confirmed=false;
  for(const alt of support){
    const slots=alt.split(" runway ");
    if(slots.length!==2)continue;
    const [a,b,c]=slots[1].split(" ");
    if(b==="for"){
      if(/^\d+$/.test(a))return false;
      continue;
    }
    const value=b===next ? numbers.get(a) : c===next ? numbers.get(a+" "+b) : null;
    if(value!==number)return false;
    confirmed=true;
  }
  return confirmed;
}

// A designator is one complete number (1–36), optionally followed by
// one side. Test the full number first so "niner" is never "nine R".
function designator(spoken){
  const key=spoken.replaceAll(" ","");
  const plain=numbers.get(spoken) ?? numbers.get(key);
  if(plain)return {number:plain};
  const side=suffixes.find(([,pattern])=>pattern.test(key));
  if(!side)return null;
  const value=key.replace(side[1],"");
  const number=numbers.get(spoken.replace(side[1],"").trim()) ?? numbers.get(value);
  return number ? {number,side:side[0],value} : null;
}

// Speech engines can fuse a connector into the preceding digits, even
// across token boundaries ("one 14", "11 four", "114"). Split only in an
// explicit runway slot, with a complete designator on the left AND a
// matching phrase on the right. Never truncate numbers to fit the lesson.
const connectorEnd=/(?:4|four|fower|for|2|two|too|to)$/;
function splitRunwayPhrase(spoken,tail){
  const ending=spoken.match(connectorEnd)?.[0];
  if(!ending)return null;
  const word=(WORD_TO_DIGIT[ending] ?? ending)==="4" ? "for" : "to";
  const next=tail.replace(/^[\s,‑–-]+/,"").replace(/[\s‑–-]+/g," ");
  if(!continuation[word].test(next))return null;
  const prefix=spoken.slice(0,-ending.length).trim();
  const runway=designator(prefix);
  if(!runway)return null;
  return [runway.number,runway.side,word].filter(Boolean).join(" ");
}

function runwaySpeech(text,support,transcript=false){
  // A runway phrase, a bare readback, or the start of an instruction
  // opens a slot. A callsign, frequency, heading or position does not.
  const slot=/(?:\b(?:runway|cross(?:ing)?|hold(?:ing)? short(?: of)?|continu(?:e|ing)|cleared (?:to land|for takeoff)|correction|downwind|base|final)\b|^)[\s,.:–-]*/gi;
  let result="",cursor=0;
  const single=text.match(/\brunway\b/gi)?.length===1;
  for(const m of text.matchAll(slot)){
    const start=m.index+m[0].length;
    if(start<cursor)continue;
    const explicit=/^runway\b/i.test(m[0]);
    if(transcript&&!explicit)continue;
    const part=text.slice(start).match(/^[a-z0-9]+(?:(?:[\s‑–-]+|,\s+(?=(?:4|four|fower|2|two|too)\b))[a-z0-9]+){0,3}/i)?.[0];
    if(!part)continue;
    // Try the longest local group first, e.g. "one to write", "1 too R",
    // "twelve wright", "12right". Do not consume a following instruction.
    const tokens=[...part.matchAll(/[a-z0-9]+/gi)];
    for(let i=tokens.length;i>0;i--){
      const spoken=tokens.slice(0,i).map(t=>t[0]).join(" ").toLowerCase();
      const key=spoken.replaceAll(" ","");
      // Use the same bounded number grammar with or without a parallel
      // suffix. Do this before the general number/phrase normalizer, so the
      // interpretation shown to the student includes the repaired number.
      const end=start+tokens[i-1].index+tokens[i-1][0].length;
      const runway=designator(spoken);
      if(!runway){
        const split=explicit && splitRunwayPhrase(spoken,text.slice(end));
        if(!split)continue;
        if(transcript){
          if(!/(?:4|four|fower)$/.test(spoken))break;
          result+=text.slice(cursor,end).replace(/[\s‑–-]*(?:4|four|fower)$/i," for");
        }else result+=text.slice(cursor,start)+split;
        cursor=end;
        break;
      }
      // "Two four straight out" can only be Runway 24 here. Never
      // consume the four in a valid runway to match the assigned number.
      if(transcript)break;
      const {number,side,value}=runway;
      if(!side){
        // Without "runway", "final to ..." or "downwind for ..." may just
        // introduce an intention. Never infer a missing runway from these.
        if(!explicit || i>2)continue;
        const last=tokens[i-1][0].toLowerCase();
        const next=tokens[i]?.[0].toLowerCase();
        // A separately formatted digit gives us a boundary ("3 for right
        // closed traffic"). With undivided speech, "three for, right closed
        // traffic" can itself be Runway 34 followed by a pattern direction.
        const following=/^\d /.test(spoken) ? text.slice(end).trimStart().toLowerCase().replace(/[\s‑–-]+/g," ") : next;
        if(startsRadioPhrase(last,following,i-1)){
          if(i!==2 || last!=="for" || /^\d/.test(spoken) || !single ||
              !corroboratesFour(number,next,support))continue;
        }
        // Leave clear speech alone, including "niner" (never "nine R").
        if(!/\b(?:to|for)\b/.test(spoken) && (i>1 || /^\d+$/.test(key) ||
          WORD_TO_DIGIT[key] || COMPOUND_NUMS[key]))break;
        result+=text.slice(cursor,start)+number;
        cursor=end;
        break;
      }
      if(/^(to|for)$/.test(value) && !explicit)continue;
      if(/^\s+(?:traffic|closed|turn|downwind|base|crosswind|pattern)\b/i.test(text.slice(end)))continue;
      result+=text.slice(cursor,start)+number+" "+side;
      cursor=end;
      break;
    }
  }
  return result+text.slice(cursor);
}

const protectedWord=/^(?:no|not|never|negative|unable|cancel|cancelled|canceled|without|don|do|left|right|center|north|east|south|west|zero|one|two|three|four|five|six|seven|eight|nine|niner)$/i;
export function matchRadioPhrases(raw,{airport,alternatives=[],airborneCTAF}={}) {
  const {exact,fuzzy}=vocabulary(airport);
  // Only repair the station name in an addressed call. Preserve the role
  // spoken by the pilot and never turn "Squawk Field Tower" into "Squawk Tower".
  if(airport?.type==="towered"){
    raw=raw.replace(/^\s*([a-z]{3,10})[\s-]*(tower|ground|approach|departure)\b/i,
      (original,name,role)=>{
        const station=airport.freqs?.[role.toLowerCase()]?.label;
        return station?.startsWith("Squawk ") && squawkSound(name,false) ? station : original;
      });
  }
  const words=[...raw.matchAll(/[a-z0-9]+/gi)];
  const support=alternatives.map(s=>" "+s.toLowerCase().replace(/[^a-z0-9]+/g," ")+" ");
  let result="",cursor=0;
  for(let i=0;i<words.length;i++) {
    const start=words[i].index;
    let candidate;
    for(let j=Math.min(i+5,words.length);j>i;j--){
      const last=words[j-1],end=last.index+last[0].length;
      const span=raw.slice(start,end);
      if(/[^a-z0-9\s-]/i.test(span))continue;
      const key=compact(span);
      const phrase=exact.get(key);
      if(phrase){
        candidate={phrase,span,j,end};
        break;
      }
      if(j-i>=2 && words.slice(i,j).every(w=>w[0].length>1) && key.length>=9 && !/\d/.test(key) &&
          !words.slice(i,j).some(w=>protectedWord.test(w[0]))) {
        const sound=soundKey(key);
        const hits=fuzzy.filter(p=>sound===p.sound || (p.key.slice(0,3)===key.slice(0,3) &&
          near(key,p.key,support.some(s=>s.includes(" "+p.phrase.toLowerCase()+" "))?2:1)));
        if(hits.length===1)candidate={phrase:hits[0].phrase,span,j,end};
      }
    }
    if(!candidate)continue;
    const {phrase,span,end,j}=candidate;
    result+=raw.slice(cursor,start)+(span.toLowerCase()===phrase.toLowerCase()?span:phrase);
    cursor=end;
    i=j-1;
  }
  // Sequence numbers have their own cue, often immediately before
  // "runway". Do not let "number to" turn into a runway assignment.
  const repaired=(result+raw.slice(cursor)).replace(/\bnumber\s+(to|for)\b/gi,
    (_,word)=>"number "+WORD_TO_DIGIT[word.toLowerCase()]);
  const pattern=airport?.type==="towered"?false:airborneCTAF;
  return runwaySpeech(repairRadioWords(decodeRadioIntents(repaired,support),pattern),support);
}
