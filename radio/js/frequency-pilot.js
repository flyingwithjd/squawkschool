// Interpret the pilot's words against *this* aircraft, channel, clearance
// and position. No branching on a typed substring of the registration.
import {ownReport,positionMismatch,reportsAtHold,reportsClear,namesExitRunway} from "./frequency-position.js?v=b64da88581";
import {evaluateTransmission,normalizeAviationText} from "./evaluator.js?v=b64da88581";
import {trafficStatus,namedTraffic,landingIntent,conflictingReadback} from "./pilot-meaning.js?v=b64da88581";
import {inboundRange} from "./frequency-arrivals.js?v=b64da88581";
import {PHONETIC,radioPrefixes,validTail} from "./callsign.js?v=b64da88581";
import {departureBearing,straightThen} from "./departure.js?v=b64da88581";

const concern=(hint,reply)=>({issue:true,hint,reply});
const result=(act,more={})=>({act,...more});
// A short answer can complete a verified check-in only for the same
// pilot, holding point and uninterrupted conversation with Tower.
export function departureCheck(w){
  const d=w.departureCheck;
  if(!d||!w.free||w.need!=="departure"||w.station!=="tower"||w.own.phase!=="hold"||
     !w.com?.onChannel||!w.contact||w.pending||d.visit!==w.com.visit||d.leg!==w.legs||
     d.rw!==w.field.rw||d.field!==w.field.id||d.entry!==w.field.ops?.entry||d.tail!==w.cs.body)return;
  const last=w.air.lastOwn;
  if(last?.station==="tower"&&last.instruction==="tower."+d.ask&&last!==w.air.missed)return d;
}
function confirmsReady(words){
  const answer=words.replace(/^(?:(?:liberty|summit(?: metro)?) )?tower /,"").replace(/ (?:thanks|thank you|please|now)$/,"");
  if(/^(?:we (?:are|re) |i (?:am|m) )?(?:all set|good to go)$/.test(answer))return true;
  if(!/^(?:affirm(?:ative)?|yes|yep|yeah)\b/.test(answer))return false;
  const detail=answer.replace(/^\w+ ?/,"");
  return !detail||/^(?:we are|i am|(?:(?:request|for) )?(?:(?:right |left )?closed traffic|straight out|pattern work|touch and go))$/.test(detail)||
    /^(?:(?:we|i) (?:ll|will) be )?(?:north|south|east|west|(?:north|south)(?:east|west))bound$/.test(detail);
}
// An intersection is already checked by positionMismatch. It isn't a
// second runway in “24 at Alpha Four, for one lap”.
function multipleDepartureRunways(digits){
  const reported=digits.replace(/\bnumber \d+\b/g," ")
    .replace(/\b(?:at|on|via) (?:taxiway )?(?:alpha|alfa|a) ?\d+\b/g," ");
  return new Set(reported.match(/\b\d{1,3}(?=[lrc]?\b)/g)).size>1;
}
// A pilot can say "on final three two right" without the word runway.
// Check an explicit position at the end of a readback as well as the
// initial runway. Leave traffic reports and distances to their own checks.
function contraryPosition(digits,rw){
  const report=digits.match(/\b(?:downwind|base|final) (?:(?:for|on) )?(?:runway )?(\d{1,2})(?: ?(left|right|center|[lrc]))?(?: aircraftid)?(?: thanks| thank you| good day| over)?$/);
  if(!report||!+report[1]||+report[1]>36)return false;
  if(/\b(?:traffic|aircraft|following|follow|ahead|behind|visual|in sight|see|spotted|looking for|watching|waiting for|give way)\b/.test(digits.replace(/\b(?:flight following|(?:right|left) (?:closed )?traffic|closed traffic)\b/g," ")))return false;
  return +report[1]!==parseInt(rw,10)||!!report[2]&&report[2][0]!==rw.at(-1).toLowerCase();
}
// A second bare side changes the assignment. “And right turnout”
// names a maneuver instead and is checked against the actual clearance.
function unclearParallel(digits){
  if(/\b(?:left or (?:the )?right|right or (?:the )?left)\b/.test(digits))return true;
  const rest=digits.matchAll(/\b\d{1,2} ?(?:left|right|center|[lrc]) (correction|or|and|then|wait|i mean|make that|sorry|negative|no) (?:on )?(?:the )?(?:runway )?(?:left|right|center|[lrc])\b/g);
  for(const m of rest){
    if((m[1]==="and"||m[1]==="then")&&/^ (?:turn|turnout|closed|traffic|departure|pattern|downwind|crosswind|base|on|onto)\b/.test(digits.slice(m.index+m[0].length)))continue;
    return true;
  }
  return false;
}
// A pilot may refer back to “the left” after giving a position. A
// matching shorthand never establishes the initial position on its own.
// In the air, “traffic on the left” is a bearing, not a runway report.
function otherParallel(digits,rw,departing){
  const references=departing?
    /\b(?:short(?: of)?|from|at|depart(?:ing)?(?: on)?|using|runway|for|(?:ready|departure|takeoff|go|now|waiting|we are|we re|aircraftid) on|^on) (?:the )?(left|right|center)\b/g:
    /\b(?:for|runway) (?:the )?(left|right|center)\b/g;
  for(const m of digits.matchAll(references)){
    if(m[1][0]===rw.at(-1).toLowerCase())continue;
    if(/^ (?:hand )?(?:turn(?: ?out)?|closed|traffic|pattern|downwind|crosswind|base|departure)\b/.test(digits.slice(m.index+m[0].length)))continue;
    return true;
  }
  return false;
}
// The number parser can hear “for two” as 42. Only set aside an
// explicit count followed by a pattern maneuver, in a request, never
// a clearance readback. Keep the original words in the radio log.
function patternRequest(w,text){
  if(!w.field.ops||!w.free&&w.field.tower)return text;
  const holding=w.own.phase==="hold"&&["departure","direction"].includes(w.need);
  const back=w.free&&["clear","exitGround","clearTower","parkWithTower","parkingChoice"].includes(w.need)&&/\btaxi(?:ing)? back\b/i.test(text);
  if(!holding&&!back||/\b(?:heading|squawk|contact|cross(?:ing)?|cleared|line up)\b/i.test(text))return text;
  // At a non-towered exit "Alpha for another lap" is not the
  // intersection Alpha Four. An actual "four" stays a route number.
  if(back&&!w.field.tower)text=text.replace(/\b(taxi(?:ing)? back(?: via (?:alpha|alfa))?) for (?:another|one more) (?:departure|take[ -]?off|lap|circuit)\b/gi,"$1 for departure");
  return text.replace(/\b(for|request(?:ing)?|making|doing|flying) (?:a|another|one|two|three|four|five|six|seven|eight|nine|niner|[1-9]) (?:more )?(laps?|circuits?|touch[ -]and[ -]go(?:es|s)?)\b/gi,
    (phrase,lead,maneuver,index)=>{
      const before=text.slice(0,index).trim();
      if(/\b(?:rwy|runway|taxiway|short(?: of)?|on|at|to)$/i.test(before))return phrase;
      if(back)return /\btaxi(?:ing)? back\b/i.test(before)&&/^for$/i.test(lead)?(w.field.tower?"for another departure":"for departure"):phrase;
      return lead+(/^touch/i.test(maneuver)?" touch and go":" pattern work");
    });
}
// “Ready when you are” reports present readiness. “We'll call when
// ready” and “ready in a minute” leave the departure slot available.
function readyLater(words,digits){
  const timing=words.replace(/\bready (?:for (?:an? |the )?(?:immediate )?(?:departure|takeoff)|to takeoff)\b/g,"ready");
  return /\b(?:almost|nearly|about|getting) ready\b/.test(words)||
    /\b(?:not|aren ?t|ain ?t|isn ?t)(?: (?:quite|yet|fully|really)){0,2} ready\b/.test(words)||
    /\b(?:will|ll|well|ill|should|going to|about to|expect to) be ready\b/.test(words)||
    /\b(?:(?:when|once|until)(?: i (?:am|m)| we (?:are|re))?|(?:will|ll) (?:call|report|advise)) ready\b/.test(words)||
    /\bready (?:very soon|soon|shortly|momentarily|in a (?:few|bit|couple))\b/.test(timing)||
    /\bready (?:after|once|when|as soon as) (?:\w+ ){0,5}(?:checks?|checklist|run ?up)\b/.test(timing)||
    /\bready (?:\w+ ){0,3}in (?:about |approximately |just )?\d+\b/.test(digits)||
    /\b(?:in|need|give (?:me|us)) (?:\w+ ){0,4}(?:moments?|minutes?|sec(?:ond)?s?)\b/.test(words);
}
const FLYING=["downwind","base","final"];
// An occupied runway or “negative contact” can explain a go-around.
// Keep any actual runway number for coaching.
function withoutGoReason(digits){
  return digits.replace(/\b(going|have|need) 2 go around\b/,"$1 to go around")
    // A runway status can precede the maneuver. Keep the full designator
    // so a wrong side still earns the ordinary go-around coaching.
    .replace(/\b(?:(?:due (?:to|2)|because of) )?(?:the )?runway(?: (\d{1,2}(?: ?(?:left|right|center|[lrc]))?))? (?:(?:(?:is|s) )?(?:still )?(?:blocked|occupied|not (?:yet )?clear)|isn t (?:yet )?clear|has traffic)\b/g,
      (_,rw)=>rw?"runway "+rw:" ")
    .replace(/\b(?:(?:due (?:to|2)|because of) (?:an? )?(?:aircraft|plane|traffic)|(?:still )?traffic) (?:is )?(?:still )?on (?:the )?runway\b/g," ")
    .replace(/\b(?:(?:unable|cannot|can t) (?:to )?(?:land|continue (?:the )?approach)|no joy|negative contact|(?:blocked|occupied) runway)\b/g," ");
}
// On a blocked CTAF final a pilot may start climbing before giving an ID.
// Accept an exact spoken control command only during this conflict.
// An addressee or an unrecognized tail must never be discarded.
function urgentCtafGo(w,text,identity){
  if(!w.runwayConflict||w.field.tower||w.station!=="ctaf"||w.own.phase!=="final"||
     identity.missingCritical?.length!==1||!identity.missingCritical[0].startsWith("Callsign")||
     /[?？]/.test(text))return false;
  if(/^go[\s‐‑-]+around(?:,?\s+now)?[.!]*$/i.test(text.trim()))return true;
  if(!/\b(?:going[ -]+around|(?:making|executing|initiating) a go[ -]?around)\b/i.test(text))return false;
  const field=w.field.short.toLowerCase();
  let line=identity.digits||"";
  if(line.startsWith(field+" traffic "))line=line.slice((field+" traffic ").length);
  if(line.endsWith(" "+field))line=line.slice(0,-field.length-1);
  // Only consume an explicit reference to the active runway. Other
  // numbers, extra commands, negations and conditionals remain unmatched.
  line=line.replace(/\brunway (\d{1,2})\b/,(match,n)=>String(+n)===w.field.rw?"runway":match);
  line=withoutGoReason(line).replace(/ +/g," ").trim();
  line=line.replace(/^(?:on )?(?:short )?final /,"").replace(/^runway /,"")
    .replace(/^(?:we (?:are|re)|i (?:am|m)) /,"");
  return /^(?:(?:making|executing|initiating) a )?go around(?: now)?(?: (?:runway|(?:for|due (?:to|2)|because of) traffic))?$/.test(line);
}
// A report about another pilot or a possible future maneuver must not
// start a climb. Match the pilot's own present-tense report, including
// position and sequence calls such as “short final, number two, going around”.
function ownGoAround(f,digits,text){
  const statement=withoutGoReason(digits);
  if(text.includes("?")||/\b(?:if|unless|in case|as (?:needed|required|necessary)|might|maybe|possibly|should|would|could|may|when|next time|next (?:lap|pass)|later|not|never|no|cannot|can t|won t|don t|do not|negative|unable|cancel|confirm|verify|or (?:continue|land|landing|what))\b/.test(statement))return false;
  const [before,after]=statement.split(/\bgo around\b/);
  if(after===undefined||/\b(?:is (?:that|this|it)|are (?:we|you)|do (?:we|you|i)|am i|did (?:we|you|i))\b/.test(after))return false;
  if(/\brequest(?:ing)?\b(?! (?:instructions|(?:left |right )?(?:closed )?traffic)\b)/.test(after))return false;
  // “Go around Mooney” addresses another airplane. Twin Star at the
  // end of a CTAF call is the field name, not an aircraft.
  const subject=after.trim().replace(/^(?:(?:now|please|the) )+/,"").match(/^(?:twin star|vision jet|\w+)/)?.[0]||"";
  if(/^(?:aircraft|plane|helicopter|traffic|november|you|them)$/.test(subject)||namedTraffic(subject,"",!f.tower)===false)return false;
  const report=before.replace(new RegExp("\\b"+f.short.toLowerCase()+"(?: metro)? (?:traffic|tower)\\b(?: good (?:morning|afternoon|evening|day)\\b)?")," ")
    .replace(/\b(?:aircraftid|tower|roger|affirmative|uh|um|now|student pilot|we (?:are|re|will|ll)|i (?:am|m|will|ll)|(?:we|i) (?:have|need) to)\b/g," ")
    .replace(/\b(?:number \d+|traffic in sight|lost sight|unstable(?: approach)?|full stop)\b/g," ")
    .replace(/\b(?:on (?:a )?|turning )?(?:short |long |midfield |left |right |\d+ miles? )?(?:final|downwind|base)\b/g," ")
    .replace(/\b(?:on |over |for )?(?:runway )?\d{1,2}(?: ?(?:left|right|center|[lrc]))?\b/g," ")
    .replace(/\b(?:going to|(?:making|executing|initiating|starting) (?:a|the))\b/," ");
  return !report.trim();
}
const has=(words,re)=>re.test(words);
const planWords={full:"full stop",tng:"touch and go",stopgo:"stop and go",low:"low approach",option:"the option"};
export const intention=plan=>planWords[plan]||planWords.full;
export const directions={north:0,northeast:45,east:90,southeast:135,south:180,southwest:225,west:270,northwest:315};
export function turnSide(w,direction){
  const deg=directions[direction];
  if(deg==null)return null;
  const angle=(deg-w.frame.hdg+540)%360-180;
  return Math.abs(angle)<19?null:angle>0?"right":"left";
}
export function clearedWords(plan){
  return plan==="option"?"cleared for the option":plan==="full"?"cleared to land":"cleared "+intention(plan);
}

const alphabet=new Map(Object.entries(PHONETIC).map(([letter,word])=>[word.toLowerCase().replace("-",""),letter]));
// The evaluator masks the matching registration with “aircraftid”.
// Check for a second, different ID immediately next to it. This can
// happen at either end of a call when "correction" is lost.
const idLabel=new RegExp("\\b(?:n ?|(?:nov|"+radioPrefixes.join("|").toLowerCase()+") )(?=[1-9])");
const registration=new RegExp(idLabel.source+"(\\d{1,5}(?:[a-z]{1,2}|(?: [a-z]\\b){0,2}))\\b","g");
const brokenID=new RegExp("\\baircraftid (?:"+radioPrefixes.join("|").toLowerCase()+") [a-z] \\d{2,4}$");
const checkIn=/^(?:(?:(?:at|on) )?(?:the )?(?:north |fbo )?ramp|request(?:ing)?|taxi|ready|holding short|clear of|with|radio check|midfield|inbound|\d+ miles?|(?:leaving|passing|climbing) \d+)\b/;
const describesTraffic=/^(?:is|was|just|has|still|passing|turning|exiting|taxiing|crossing|rolling|lining|departing|landing|on (?:short |left |right |the )?(?:final|base|downwind|approach|runway))\b/;
// The recognizer may insert a short word between two introductions.
// A relative position or report about somebody else is still legitimate.
const referencesTraffic=/^(?:after|before|past|beside|alongside|behind|following|follow|ahead|exiting|crossing|over|with|via|for|to|watching|passing|trailing|trail|see|saw|observing|waiting|yielding|holding|visual|traffic|near|avoid|avoiding|negative)$/;
function conflictingID(digits,w){
  const {cs}=w,ground=w.station==="ground";
  if(!digits.includes("aircraftid")||!/\d/.test(digits))return false;
  const runwayReadback=w.station==="tower"&&["takeoff","lineup","land"].includes(w.need);
  const singleSpeaker=runwayReadback||ground&&w.need==="ramp";
  const report=digits.replace(/\b(?:flight following|(?:(?:right|left) (?:closed )?|closed )traffic)\b/g," ");
  if(/\b(?:aircraft|following|follow|behind|ahead|in sight|visual|spotted)\b/.test(report)||
     /\b(?:i|we) (?:have|ve got)\b.*\d.*\bsight\b/.test(report)||
     /\bsee\b.*\d/.test(report))return false;
  if(/\btraffic\b/.test(report)&&!(ground&&/\baircraftid .+ at (?:the )?(?:north|south|fbo|ramp)\b/.test(report)))return false;
  // A student declaration can separate the two introductions. Ignore
  // it only for this conflict check, after grading the actual ID.
  const compact=normalizeAviationText(digits,cs).compactTokens.join(" ")
    .replace(/\b(?:(?:i (?:m|am)|we (?:re|are)) (?:a )?)?student pilot\b/g,"")
    .replace(/\b(?:uh|ah|um)\b/g,"").replace(/ +/g," ").trim()
    // “Direction” can occur in place of a noisy “correction”. Treat
    // adjacent IDs as ambiguous. Never guess which one they meant.
    .replace(/\baircraftid (?:directions?|correct(?:ed)?|and) /g,"aircraftid ")
    .replace(/ (?:directions?|correct(?:ed)?|and) aircraftid\b/g," aircraftid");
  const mine=id=>id===cs.bodyLower||w.air.short&&id===cs.shortLower;
  // A second address can be recognizable even when the next words
  // aren't. A ramp request and a runway readback have one speaker.
  // Keep explicit reports about another aircraft out of this rule.
  const second=(body,rest)=>{
    if(describesTraffic.test(rest))return false;
    if(!rest||checkIn.test(rest))return true;
    return singleSpeaker&&/\d[a-z]/.test(body);
  };
  if(brokenID.test(compact))return true;
  // A repeated number may omit the aircraft type. Require digits and
  // letters outside runway-number format. A word after two adjacent
  // registrations doesn't resolve which aircraft read back a clearance.
  const bare=compact.match(/\baircraftid (\d{3,4}(?:[a-z]{1,2}|(?: [a-z]\b){1,2})|\d{2} ?[a-z] ?[a-z])\b/);
  if(bare){
    const body=bare[1].replaceAll(" ","");
    const rest=compact.slice(bare.index+bare[0].length).trim();
    if(!mine(body)&&(!rest||(ground||runwayReadback)&&second(body,rest)))return true;
  }
  // A number-only registration may have lost its second introduction.
  // Only challenge an adjacent, unexplained group in a single-pilot
  // exchange. Preserve quantities, assigned codes and frequency reads.
  if(singleSpeaker||ground&&w.need==="taxiRead"){
    const after=compact.match(/\baircraftid ([1-9]\d{3,4})\b(.*)$/);
    if(after&&!mine(after[1])){
      const rest=after[2].trim();
      if(!rest||/^(?:thanks|thank you|please|good (?:morning|afternoon|day|night)|over|out)$/.test(rest)||
          checkIn.test(rest)&&!describesTraffic.test(rest))return true;
    }
    const before=compact.match(/\b([1-9]\d{3,4}) aircraftid\b/);
    if(before&&!mine(before[1])){
      const prefix=compact.slice(0,before.index).trim(),lead=prefix.split(" ").at(-1);
      const stationCall=ground&&w.need==="ramp"&&/^(?:(?:liberty|summit|summit metro) )?ground$/.test(prefix);
      const pastRunway=/\brunway \d{1,2} (?:left|right|center)$/.test(prefix);
      if(stationCall||pastRunway||!numberCue.test(lead)&&!referencesTraffic.test(lead))return true;
    }
  }
  const prior=compact.match(/\b(\d{3}(?: ?\d)?(?:[a-z]{1,2}|(?: [a-z]\b){1,2})|\d{2} ?[a-z] ?[a-z]) aircraftid\b/);
  if(prior&&!mine(prior[1].replaceAll(" ",""))){
    const prefix=compact.slice(0,prior.index).trim();
    if(!/\b(?:heading|maintain|altitude|at|above|below|through|squawk|code|point|decimal|runway|via|on)$/.test(prefix))return true;
  }
  for(const match of compact.matchAll(registration)){
    const before=compact.slice(0,match.index);
    let after=compact.slice(match.index+match[0].length).trim(),body=match[1].replaceAll(" ","");
    // A mixed transcript may leave two suffix letters together.
    const pair=after.match(/^([a-z]{2})\b/)?.[1];
    if(pair&&validTail(body+pair)&&!checkIn.test(after)&&!/^(?:at|on) [a-z] \d/.test(after)){
      body+=pair;after=after.slice(2).trim();
    }
    // I and O can be a transcription error. A second labeled number
    // is still unclear even if it is not a valid U.S. registration.
    if(mine(body))continue;
    // A new make or model followed by the start of an ID can be a
    // clipped correction. Do not accept a runway clearance on that basis.
    const gap=before.match(/\baircraftid ([a-z]+) $/)?.[1];
    const direct=before.endsWith("aircraftid ")||gap===cs.bodyLower.at(-1)||singleSpeaker&&gap?.length===1;
    // Several noisy words can fall between two different introductions.
    // A second aircraft type with its own number needs clarification,
    // except when a pilot is reporting position or giving way to traffic.
    const bridge=before.match(/\baircraftid ((?:[a-z]+ )+)$/)?.[1]?.trim()||
      after.match(/^([a-z]+(?: [a-z]+)*) aircraftid\b/)?.[1];
    if(singleSpeaker&&bridge&&body.length>=4&&!describesTraffic.test(after)&&
       !bridge.split(" ").some(t=>referencesTraffic.test(t))&&
       !/\b(?:of|by|from|about|type|model|next|giving|looking|along)\b/.test(bridge))return true;
    if(direct&&singleSpeaker&&!describesTraffic.test(after)&&
       (!/^n(?: ?\d|ov )/.test(match[0])||/^\d{3,5}$/.test(body)))return true;
    if(!validTail(body)&&!/^[1-9]\d{2,3}[a-z]{1,2}$/.test(body))continue;
    // Dictation may split "Kilo, eight seven two Delta Kilo" into a
    // taxiway designator and the student's abbreviated ID. An explicit
    // second introduction on the other side of that split still counts.
    if(runwayReadback&&/^(?:at|on) [a-z] \d{1,2} aircraftid\b/.test(after))return true;
    const adjacent=direct||gap&&singleSpeaker&&/^\d{3,4}[a-z]{1,2}$/.test(body)&&!referencesTraffic.test(gap);
    if(/^aircraftid\b/.test(after)||adjacent&&second(body,after))return true;
  }
  return false;
}
// A partially heard second address can end in just a few digits. The
// number must be unexplained. A heading, altitude, code, taxiway, position
// report or second mention of the assigned runway is not a second pilot.
const numberCue=/^(?:at|on|to|for|by|via|leaving|passing|through|above|below|climb|climbing|descend|descending|maintain|maintaining|heading|fly|flying|turn|turning|left|right|runway|altitude|frequency|point|decimal|squawk|squawking|code|number|exit|taxiway|departure|approach|tower|ground)$/;
function extraAddress(w,digits){
  const ramp=w.station==="ground"&&w.need==="ramp";
  const clearance=w.station==="tower"&&["takeoff","land","lineup"].includes(w.need);
  if(!digits||!ramp&&!clearance)return false;
  const [before,after,...more]=digits.split(/\baircraftid\b/);
  if(!after||more.length||!/\d/.test(after))return false;
  if(/\b(?:following|follow|behind|in sight|visual|give way|holding for|waiting for|traffic is)\b/.test(after))return false;
  if(clearance&&!/\brunway \d|\b\d{1,2} ?(?:left|right|center|[lrc])\b/.test(before))return false;
  const tail=normalizeAviationText(after,w.cs).compactTokens.join(" ")
    .replace(/\b(?:uh|um|ah)\b/g," ").replace(/ +/g," ").trim()
    .replace(/ (?:thanks|thank you|good (?:day|night)|over|out)$/,"");
  const mine=id=>id===w.cs.bodyLower||w.air.short&&id===w.cs.shortLower;
  if(mine(tail.replaceAll(" ","").replace(/^n(?=\d)/,"")))return false;
  if(ramp){
    // An entire second registration after an unrecognized correction.
    // A heading or taxiway can have digits, but not two ID letters.
    const second=tail.match(/^([a-z]+) (\d{3} ?[a-z] ?[a-z])\b/);
    if(second&&!referencesTraffic.test(second[1])&&!mine(second[2].replaceAll(" ",""))&&
        !describesTraffic.test(tail.slice(second[0].length).trim()))return true;
    // A clipped registration repeated immediately before a taxi request.
    // Don't treat an unsolicited transponder code as identification.
    const repeated=tail.match(/^(\d{3,5})(?: [a-z]{2,}(?: [a-z]{2,})? [a-z])? (?=(?:at|on) (?:the )?(?:north|south|fbo|ramp)\b)/);
    return !!repeated&&!mine(repeated[1])&&w.cs.bodyLower.startsWith(repeated[1].slice(0,2));
  }
  const number=tail.match(/^(\d{2,5})$/);
  if(number)return !mine(number[1])&&(number[1].length>2||+number[1]!==parseInt(w.field.rw,10));
  // A sequence made up entirely of digits and phonetic letters after a
  // complete clearance and ID can also contain an echo or clipped word.
  // Avoid treating the runway designator or a frequency as an address.
  if(/^(?:\d+|[a-z])(?: (?:\d+|[a-z]))* [a-z]$/.test(tail)&&
     tail.replace(/\D/g,"").length>=3)return true;
  // A second reading can lose its phonetic ending. Only consider an
  // isolated number sharing the pilot's prefix, never a labeled value.
  const clipped=tail.match(/^(?:([a-z]+) )?(\d{3,5})(?: [a-z]+)?$/);
  if(clipped&&w.cs.bodyLower.startsWith(clipped[2].slice(0,2))&&!mine(clipped[2])&&
     !numberCue.test(clipped[1])&&!/\b(?:miles?|feet|knots|degrees|hundred|thousand)$/.test(tail))return true;
  // A name ending in two letters can lose the first of them in noise.
  // Require new digits immediately after the ID and the same last letter.
  const repeat=tail.match(/^(\d{2,4}) [a-z]{2,} ([a-z])$/);
  if(repeat&&/^\d+[a-z]{2}$/.test(w.cs.bodyLower)&&w.cs.bodyLower.endsWith(repeat[2])&&
      !w.cs.bodyLower.startsWith(repeat[1]))return true;
  // An unmatched word can separate a call sign and a second registration.
  // Keep ordinary runway sides ("32 L") and taxiway positions intact.
  const label=tail.match(/^(?:([a-z]{2,}) |n [a-z]{2,} )?(\d{2,5}(?: ?[a-z]){1,2})$/);
  if(!label||numberCue.test(label[1]))return false;
  const id=label[2].replaceAll(" ","");
  return !mine(id)&&!/^\d{1,2}[lrc]$/.test(id)&&(validTail(id)||/^\d{5}[a-z]{1,2}$/.test(id));
}
export function identificationConflict(w,digits){
  if(digits&&conflictingID(digits,w))
    return concern("Two different registrations were heard. Use “"+w.cs.fullSpoken+"” or say “correction” before the correct ID.","sayFull");
  // “... Skyhawk 172SP, seven zero” may be part of a second
  // registration or another runway. Clarify instead of guessing.
  if(extraAddress(w,digits))
    return concern("There were extra numbers after the call sign. Repeat your call with one aircraft ID.","sayFull");
}
// The registration in a question belongs to the other aircraft. A
// three-character abbreviation may start with zero or end in two letters.
const trafficLetters=new Map([...alphabet,["alpha","A"],["juliet","J"],["whisky","W"]]);
function trafficTail(digits){
  const parts=digits.replace(/\bx[ -]ray\b/g,"xray").split(" ");
  for(let i=0;i<parts.length;i++){
    const match=/^n?(\d{1,5})([a-z]{0,2})$/.exec(parts[i]);
    if(!match||/^(?:runway|heading|radial|squawk|altitude|frequency|point|decimal)$/.test(parts[i-1]))continue;
    let letters=match[2].toUpperCase();
    let next=i+1;
    while(letters.length<2&&next<parts.length){
      const word=parts[next];
      const letter=trafficLetters.get(word)||(/^[a-hj-np-z]$/.test(word)?word.toUpperCase():"");
      if(!letter)break;
      letters+=letter;
      next++;
    }
    if(!letters&&/^(?:miles?|feet|ft|knots?|degrees|point|hundred|thousand)$/.test(parts[next]))continue;
    const id=match[1]+letters;
    if(id.length>=3&&id.length<=5)return id;
  }
  return null;
}
// Only the pilot called by type, suffix or position may answer. A pilot
// addressed on final may have rolled onto the runway during the call.
export function positionQuery(words,digits,field){
  const withoutField=words.replaceAll(field.short.toLowerCase()+" traffic","")
    .replace(new RegExp("\\b"+field.short.toLowerCase()+"$"),"").trim();
  const type=namedTraffic(withoutField,"",false)===false;
  const tail=trafficTail(digits);
  const phase=withoutField.match(/\b(final|base|downwind|crosswind|holding short|on (?:the )?runway)\b/)?.[1];
  const leg=phase==="holding short"?"hold":phase?.startsWith("on ")?"runway":phase;
  return {type,tail,leg,called:withoutField};
}
export function addressedTraffic(query,planes,runway){
  if(query.recipient!==undefined)return planes.get(query.recipient)||null;
  const {type,tail,leg,called}=query;
  const matches=[...planes.values()].filter(p=>
    (!type || namedTraffic(called,p.actor.short,false)===true) &&
    (!tail || p.actor.tail===tail || tail.length===3&&p.actor.tail.endsWith(tail)) &&
    (type||tail||(leg==="runway"?p.id===runway:p.phase===leg)));
  return matches.length===1?matches[0]:null;
}

// A runway expectation is airport information. “Which runway did you
// clear us to cross?” is a request to verify the actual instruction.
function asksRunwayInUse(identity,w,voice){
  const {spoken,digits}=identity;
  if(!spoken||!/\b(?:runway|parallel|active)\b/.test(spoken))return false;
  const arrival=w.station==="tower"&&w.need==="inbound";
  let body=(arrival?digits:spoken).replace(/\b(?:aircraftid|please|uh|um|ah)\b/g," ").replace(/ +/g," ").trim()
    .replace(/^(?:(?:liberty|summit(?: metro)?|squawk) )?(?:tower|ground|departure) /,"")
    .replace(/^good (?:morning|afternoon|evening) /,"");
  // A position and information letter can precede the question.
  // Never strip a route, clearance, runway designator or hold point.
  if(w.station==="ground"&&w.need==="ramp")
    body=body.replace(w.northRamp?/^(?:at|on) (?:the )?north ramp /:/^(?:at|on) (?:the )?(?:(?:fbo|f b o)(?: ramp)?|ramp) /,"");
  if(arrival)body=body
    .replace(/^\d{1,2} miles? (?:north|south|east|west|(?:north|south)(?:east|west)) (?:(?:at )?\d{3,5} (?:feet )?)?/,"")
    .replace(/^inbound (?:for )?(?:(?:full stop|touch and go|the option|stop and go|low approach) )?/,"");
  const request=body.replace(/^(?:with )?(?:information )?(?:bravo|foxtrot|hotel|india|oscar) /,"")
    .replace(/^(?:can|could|would) you /,"")
    .replace(/^(?:say|advise|confirm|verify|request(?:ing)?|tell (?:me|us))(?: us| me)? /,"")
    .replace(/ (?:right now|at the moment|today)$/,"");
  const asking=/^(?:what|which) /.test(request);
  let query=request.replace(/^(?:what|which)(?: is| s)? /,"").replace(/^(?:the |current |our |my )+/,"");
  // Right after “runway” a microphone transcript may turn “for”
  // or “to” into digits. Limit this to a complete question.
  if(voice&&asking){
    query=query.replace(/^runway 4 (departures?|arrivals?|takeoff|landing)$/,"runway for $1")
      .replace(/^runway 2 expect\b/,"runway to expect");
  }
  if(query==="active")return asking||/\b(?:say|advise|request|confirm|verify)\b/.test(body);
  if(/^(?:landing|departure|arrival|departing|takeoff) runway$/.test(query))return asking||request!==body;
  if(/^(?:active runway|runway(?: is)? (?:in use|(?:the )?active))(?: for (?:arrivals?|departures?|landing|takeoff))?$/.test(query))return true;
  if(/^runway (?:(?:are (?:you|we|they)|(?:you|we|they) (?:are|re)) (?:using(?: for (?:departures?|arrivals?|takeoff|landing))?|landing(?: on| (?:and|or) departing)?|departing(?: from)?)|for (?:departures?|arrivals?|takeoff|landing)|do you have in use)$/.test(query))return true;
  if(/^landing (?:and|or) departing (?:which|what) runway$/.test(query))return true;

  // An unresolved assignment takes precedence over an expectation.
  if(w.air.lastOwn)return false;
  if(query==="expected runway")return asking||request!==body;
  if(!asking)return false;
  if(query==="runway"||/^(?:should|can|could) (?:we|i) expect for (?:a |the )?runway$/.test(query))return true;
  const plan=query.replace(/ for (?:departures?|arrivals?|takeoff|landing)$/,"");
  return /^(?:(?:departure|landing|arrival) )?(?:runway|parallel) (?:(?:(?:can|could|should|will|would|do) (?:we|i)|(?:we|i) (?:should|can|could)) (?:expect|plan(?: on| for)?)|to expect|(?:are we|am i) (?:expecting|planning on)|will it be)$/.test(plan);
}

// The mic sometimes hears “was that November … you cleared” as
// “with that November … cleared”. Check the address on either side
// of a clearance. The identified speaker may already be masked.
const clearanceAddress=new RegExp(
  "\\b(?:with that|that (?:(?:taxi|takeoff|landing) )?(?:clearance )?(?:for|four|4)|did you mean) "+
  "(?:(?:(?:"+radioPrefixes.join("|").toLowerCase()+") )?aircraftid\\b|"+idLabel.source+")"
);

// Confirmation questions can contain every word of a valid readback.
// Resolve the question against the *outstanding* call before a route,
// heading or runway parser gets a chance to act on those words.
function checkingInstruction(s,text,voice,parallel,digits){
  // Spoken calls have no question mark. Identify questions in either
  // word order, even “is it three two left” without the word runway.
  const runway=/\b(?:runway|active|parallel)\b/.test(s)||/\b\d{1,2} ?(?:left|right|[lr])\b/.test(digits);
  const clearance=/\b(?:cleared|clearance|cross(?:ing)?|hold(?:ing)? short|line up|taxi via)\b/.test(s);
  if(voice&&(clearance||/\btaxi\b/.test(s))&&clearanceAddress.test(digits)&&
     !/\b(?:in sight|in view|following|giving way|behind|on (?:short )?final)\b/.test(s))return true;
  if(runway&&/\b(?:what|which)(?: is| s)? (?:(?:my|our|the|current|expected|active|landing|departing|departure|arrival|takeoff) )*(?:runway|parallel|active)\b/.test(s))return true;
  if(runway||clearance){
    if(/\b(?:is it|was it|(?:could|would|will) (?:it|that|this) be|(?:should|can|could|will|would|do) (?:i|we) (?:expect|plan on|plan for)|are we expecting|am i expecting)\b/.test(s))return true;
    if(/\b(?:say|advise|check|tell (?:me|us)) (?:the |my |our )?(?:expected|landing|departure|arrival|active) runway\b/.test(s))return true;
  }
  if(parallel){
    // The controller just gave both a number and a side. A pilot may
    // only be checking the one word they missed. The mic doesn't
    // supply punctuation, so also recognize a standalone either/or.
    if(/\b(?:which|what) (?:side|parallel)\b/.test(s)||
       /\b(?:verify|confirm|clarify|was that|is that|did you (?:say|want (?:me|us) on)) (?:the )?(?:left|right|side)\b/.test(s))return true;
    const only=s.replace(/\b(?:aircraftid|please|uh|um|ah)\b/g," ").replace(/ +/g," ").trim()
      .replace(/^(?:(?:liberty|summit(?: metro)?|squawk) )?(?:tower|ground|departure) /,"");
    if(/^(?:the )?(?:left or (?:the )?right|right or (?:the )?left)$/.test(only))return true;
  }
  if(/\b(?:are you (?:sure|certain)|just to (?:confirm|be clear)|do i understand correctly|is that (?:right|correct))\b/.test(s))return true;
  if(clearance&&/\b(?:runway (?:is )?in use|active runway)\b/.test(s))return true;
  if(/\b(?:verify|confirm|clarify)(?: (?:please|that|again|aircraftid))*$/.test(s))return true;
  if(/\b(?:was that|did you say|verify|confirm) (?:runway )?(?:\d{1,2}[lr]?|zero|one|two|three|four|five|six|seven|eight|niner?)\b/.test(s))return true;
  // Typed questions often put the callsign after the question mark.
  if(!voice&&text.includes("?")&&/\b(?:cleared (?:for|to)|hold(?:ing)? short|cross(?:ing)?|line up and wait|taxi via)\b/.test(s)&&
    !/\b(?:how|what|where|when|which|who|delay|sequence|number|ready|wind|progressive|say again)\b/.test(s))return true;
  if(/\b(?:was|is) (?:that|this|the (?:last )?call|that (?:last )?(?:call|transmission)) (?:meant )?for (?:us|me|(?:\w+ )?aircraftid)\b/.test(s))return true;
  if(/\b(?:what number|departure sequence|in line|how long|how many|how much longer|our place|are we next|are we number)\b/.test(s))return false;
  return /\b(?:confirm(?:ing)?|verify|double check|just checking|are we|am i|were we|was i|was that|is that|did (?:you|we|i)|do (?:we|i) have|have (?:we|i) been|are you (?:saying|clearing)|can you clarify|(?:what|which) taxiway)\b/.test(s)&&
    /\b(?:cleared|clearance|instructions?|runway|taxi(?:way| route)?|holding short|hold short|cross(?:ing)?|line up|takeoff|land(?:ing)?|touch and go|option|climb|descend|heading|altitude|maintain|frequency|handoff|turn|squawk)\b/.test(s);
}
// A question about authority is not a readback. Restrict casual
// questions to the relevant leg so e.g. “can we go” at the ramp never
// turns into a departure, or a landing request into a change of plan.
function asksPermission(w,spoken){
  if(!spoken||w.station!=="tower"||w.incursion)return false;
  const body=spoken.replace(/\b(?:aircraftid|please|uh|um)\b/g," ").replace(/\s+/g," ").trim()
    .replace(/^(?:(?:liberty|summit(?: metro)?) )?tower /,"");
  if(["downwind","base","final","straightIn"].includes(w.own.phase))
    return /^(?:(?:can|may|could) (?:i|we) land|(?:are we|am i) (?:good|okay|ok|clear|cleared) to land)(?: now| yet)?$/.test(body);
  if(["hold","lined"].includes(w.own.phase)&&["lineup","takeoff","hold","listen"].includes(w.need))
    return /^(?:(?:can|may|could) (?:i|we) |(?:are we|am i) (?:good|okay|ok|clear|cleared) to )(?:go|roll|take ?off)(?: now| yet)?$/.test(body);
  return false;
}
function confirmInstruction(w,spoken){
  const {need,station,own,air}=w;
  if(w.pending)return concern("Listen for the pending call before asking for confirmation.");
  if(station==="tower"){
    // A query about landing is different from asking to hear a sequence
    // again. Answer "negative" before a landing clearance exists. Once
    // one has been issued, repeat it even if the readback is outstanding.
    if(!w.accepted&&["follow","continue","traffic","extend","listen"].includes(need)&&
       ["downwind","base","final","straightIn"].includes(own.phase)&&!w.incursion&&
       (asksPermission(w,spoken)||/\b(?:cleared (?:to )?land|landing clearance|clearance to land)\b/.test(spoken))&&
       !/\b(?:other|traffic|they|he|she|who|missed|said|going around|go around|cancel|instead|emergency|mayday)\b/.test(spoken))
      return result("checkLanding");
    if(need==="lineup"&&w.slot==="own"&&air.lastOwn&&air.lastOwn!==air.missed&&
       (asksPermission(w,spoken)||/\b(?:cleared (?:for )?take ?off|take ?off clearance)\b/.test(spoken)))
      return result("checkDeparture",{lineUpOnly:true});
    if(need==="takeoff"||need==="lineup"||need==="hold"||own.phase==="lined")return result("checkDeparture");
    if(need==="listen"&&own.phase==="hold"||need==="sequenceQuery")return result("confirmHold");
    if(need==="listen"&&w.exitCrossing?.waiting)return result("exitWaiting");
    if(w.accepted&&need==="listen"&&["downwind","base","final","straightIn"].includes(own.phase))return result("checkLanding");
  }
  if(station==="ground"&&need==="listen"&&w.surfaceRoute?.waiting)return result("confirmLimit");
  if(air.lastOwn?.station===station&&need!=="tune"&&need!=="listen")
    return result("repeat",{slow:false});
  return concern("There’s no current instruction to confirm. Check your position and listen for your callsign.");
}

// "Not cleared to land" would ordinarily conflict with a readback.
// Match the entire acknowledgment only after a real delayed clearance.
// A runway attached to “continuing” must match the full designator.
// This acknowledgment never accepts a pending landing clearance.
function delayedLandingReply(w,spoken,digits,raw){
  if(w.pending||w.station!=="tower"||w.accepted||w.need==="land"||
     !["downwind","base","final"].includes(w.own.phase)||
     w.need!=="continue"&&w.lastReply!=="tower.negativeLand")return false;
  if(/[?？]/.test(raw))return false;
  let reply=spoken;
  if(digits&&/\d/.test(digits)){
    const continuation=/\b(continuing|continue)(?: (?:for|on|to))? (?:runway )?(\d{1,2}) ?(left|right|center|[lrc])?\b/;
    const runway=digits.match(continuation);
    if(!runway||String(+runway[2])+(runway[3]?.[0].toUpperCase()||"")!==w.field.rw)return false;
    reply=digits.replace(continuation,"$1");
  }
  const answer=reply.replace(/\baircraftid\b/,"").trim().replace(/ +/g," ")
    .replace(/^(?:(?:roger|understand|copy|continuing|wilco|we understand|we copy|we ll continue|we will continue) )+/,"")
    .replace(/ (?:roger|continuing|we ll continue|we will continue|will continue|continue)$/,"");
  return /^(?:landing clearance (?:has |is |was )?not (?:been )?issued|no (?:landing clearance|clearance to land)|(?:we are |we re )?not cleared to land)(?: yet)?$/.test(answer);
}
export function readPilot(w,text,voice=false,interpret){
  const f=w.field,airport=w.airport,need=w.need,cs=w.cs,phase=w.own.phase;
  const tower=!!f.tower,ground=w.station==="ground",traffic=!tower;
  const ctx={airport,callsign:cs,weather:w.weather,abbrevAllowed:w.air.short,voice,includeBody:true,liveID:tower&&!!f.ops,
    surfaceTurn:!!f.ops&&(ground&&["first","last","limit","taxiBack"].includes(need)||["exit","exitOnly"].includes(need)),
    taxiReadback:ground&&need==="taxiRead",airborneCTAF:traffic&&w.own.p.ft>10};
  text=patternRequest(w,text);
  if(traffic&&w.free&&phase==="ramp"&&need==="ramp"){
    // “Taxiing to two four” gives the target explicitly. Do not infer
    // numbers from the weather, the active strip or a parking position.
    text=text.replace(/\b(taxi(?:ing)?(?: from (?:the )?(?:ramp|f ?b ?o|parking|hangar|apron|tie ?downs?))? to) (?=(?:\d{1,2}|(?:(?:zero|one|two|three|twenty|thirty)[ -])?(?:zero|one|two|three|four|five|six|seven|eight|nine|niner|ten|eleven|twelve|twenty|thirty))\b(?![ -]+(?:miles?|minutes?|thousand|hundred|feet|o[ '’]?clock|knots?|degrees?)\b))/gi,"$1 runway ");
    text=text.replace(/\b(?:on|using) (?:taxiway )?(?=(?:alfa|alpha|bravo|charlie|delta|echo|foxtrot|golf|hotel|india|juliett?|kilo|lima|mike|november|oscar|papa|quebec|romeo|sierra|tango|uniform|victor|whiskey|x[ -]?ray|yankee|zulu)\b)/gi,"via ");
  }
  // On CTAF, “taking one two for a straight-out departure” can omit
  // “runway”. Mark only the spoken number slot. Never supply its value
  // or take words from the next clause, a taxiway or a distance report.
  if(traffic&&phase==="hold"&&need==="departure"){
    text=text.replace(/\b(taking(?: off)?|departing|rolling) (?=(?:(?:\d{1,3}|zero|one|two|three|four|five|six|seven|eight|nine|niner|ten|eleven|twelve|twenty|thirty)[, -]+){1,3}(?:for )?(?:(?:a|the) )?(?:straight[ -]?out|straight ahead|runway heading)\b)/gi,"$1 runway ");
  }
  // Only the second clause is a request. A question about the original
  // clearance ("can we land?") must still go through confirmation.
  if(w.free&&f.ops&&w.station==="tower"&&["follow","land"].includes(need)){
    const change=/\b(?:(?:can|could|may) (?:we|i) (?:actually )?(?:get (?:cleared for )?|make (?:that|this) |change (?:that|this) to |do |have )?|(?:we|i)(?:['’]d| d| would) (?:actually )?like (?:to (?:make (?:that|this) |change (?:that|this) to |do |get |have ))?|request(?:ing)? )(?=(?:a |the )?(?:full[ -]stop|touch[ -]and[ -]go)\b)/i;
    const second=change.exec(text);
    if(second&&/\b(?:cleared|follow(?:ing)?|behind)\b/i.test(text.slice(0,second.index))){
      const original=text.slice(0,second.index);
      if(original.includes("?"))return concern("Confirm the first instruction before requesting a change.");
      text=original+"request "+text.slice(second.index+second[0].length).replace(/\?\s*$/,"");
    }
  }
  // Only linking words in an explicit request. Otherwise "like to work
  // the pattern" can become a second runway 2 after a valid hold report.
  // "two", "four", all designators and any readback remain untouched.
  if(w.free&&f.ops&&w.station==="tower"&&phase==="hold"&&["departure","direction"].includes(need)){
    text=text.replace(/\b(?:like|want|looking|hoping|plan) to (?=(?:work|fly|stay|remain|do|make|practice|head|go|depart|leave|exit|join|pick up)\b)/gi,"request ")
      .replace(/\blooking for (?=(?:vfr )?(?:advisories|traffic advisories|radar advisories|flight following)\b)/gi,"request ")
      .replace(/\b(?:all set|good|set) to go\b/gi,m=>m.toLowerCase().startsWith("good")?"good for departure":"set for departure");
  }
  // In “traffic in sight for three two left”, “for” can otherwise
  // join the number as 432 and hide the pilot's conflicting runway.
  // Preserve literal “four” and ranges such as “for five miles”.
  if(ctx.liveID&&phase==="downwind"&&w.station==="tower"&&(need==="traffic"||w.lead))
    text=text.replace(/\bfor (?=(?:(?:three|thirty)[ -]two|(?:two|twenty)[ -]three|one[ -]four|fourteen|(?:zero )?five|(?:14|32|23|0?5)[lrc]?)\b(?! (?:miles?|nm|minutes?|seconds?|o['’ ]?clock)\b))/gi,"for Runway ");
  // A sequence question can follow a ready call or a hold readback.
  // Keep “are we cleared” and every runway number intact.
  if(ctx.liveID&&w.station==="tower"&&(need==="departure"&&/\bready\b/i.test(text)||
      w.free&&need==="hold"&&/\bhold(?:ing)? short\b/i.test(text)))
    text=text.replace(/\b(?:what number (?:are we|am i)(?: (?:for (?:departure|take ?off)|in (?:the )?(?:line|sequence)))?|(?:are we|am i) (?:still )?next)\b/gi,"what is our departure number");
  const grade=spec=>evaluateTransmission(text,{callsign:true,requestRepeat:true,...spec},ctx);
  // An identity pass cannot decide whether two different runway limits
  // conflict. The live Ground parser checks the next crossing by location.
  const identity=grade({separateLimits:need==="taxiRead"&&!!w.surfaceRoute?.issued?.cross});
  const runwayInfo=ctx.liveID&&interpret&&asksRunwayInUse(identity,w,voice);
  const question=ctx.liveID&&interpret&&!runwayInfo&&(checkingInstruction(identity.spoken||"",text,voice,f.parallel,identity.digits)||asksPermission(w,identity.spoken));
  const ambiguous=identity.missingCritical?.length===1&&identity.missingCritical[0]==="Clarify conflicting instructions";
  const delayed=ctx.liveID&&interpret&&delayedLandingReply(w,identity.spoken||"",identity.digits,text);
  if(!identity.passed&&!(ambiguous&&(question||delayed))){
    if(urgentCtafGo(w,text,identity))
      return result("go",{tip:"Say “going around” with your call sign when able."});
    if(ambiguous&&(!ctx.liveID||identity.labeledID&&!identity.earlyAbbrev))return concern("Give one unambiguous instruction, or ask the controller to confirm.");
    return concern(identity.retryHint||"Include your aircraft identification.",tower?"sayFull":null);
  }
  const spoken=identity.spoken;
  if(!spoken)return concern("Try that call again with your aircraft identification.");
  // “Number two following, Skyhawk Eight Tango X-ray” puts the type
  // directly before the registration. “Following the Skyhawk” names
  // traffic. Keep the latter independent even for two similar airplanes.
  const addressed=spoken.replace(/\b(following|follow|behind) (\w+(?: (?:star|jet))?) aircraftid\b/g,
    (all,verb,type)=>type===cs.typeLower?verb+" aircraftid":all);
  // A corrected parallel runway replaces only its designator. Keep
  // the leg, position and intent that preceded it. Other corrections
  // continue to restart the call as before.
  const parallel=/[LR]$/i.test(f.rw);
  const corrected=parallel&&addressed.includes("correction")&&!identity.digits.includes("correction")?
    addressed.replace(/\b(?:three two|one four|two three|(?:zero )?five|\d{1,2}) ?(?:left|right|center|[lrc]) correction (?:runway )?(?=(?:three two|one four|two three|(?:zero )?five|\d{1,2}) ?(?:left|right|center|[lrc])\b)/g,""):addressed;
  const current=corrected.split(/\bcorrection\b/).at(-1);
  const digits=identity.digits.split(/\bcorrection\b/).at(-1).trim();
  const mixedID=ctx.liveID&&!w.pending&&identificationConflict(w,digits);
  // Never join the two halves of a taxi instruction across the ID.
  // “Cross 32 right, November” can omit “at”, but the taxiway and
  // the runway side must still belong to the crossing readback.
  if(ctx.taxiReadback){
    if(mixedID)return mixedID;
    const readback=digits.replace(/\b(?:uh|um|ah|please) /g,"");
    // A final ID in “didn't copy the crossing, November …” cannot
    // split an instruction. A runway or taxiway after it still can.
    // A request can end in "directions to the runway" or "I missed
    // the taxiways". The ID closes that request. Never remove it from
    // a route, hold or crossing and never join words across it.
    const question=/\b(?:unfamiliar|familiar|directions|guidance|help|missed|repeat|say again|(?:didn t|did not|couldn t|could not) (?:hear|copy|get|catch))\b/.test(readback)&&
      !/\b(?:hold|holding|cross|crossing|via|onto|turn|turning|enter|entering|cleared|taxiing)\b/.test(readback);
    const instructions=readback.replace(question?
      /\b(crossing|hold short|stepped on|taxi ?ways?|runway) aircraftid$/:
      /\b(crossing|hold short|stepped on) aircraftid$/,"$1");
    const splitInstruction=/\b(?:hold(?:ing)? short(?: of)?|turn(?:ing)? (?:left|right)|cross(?:ing)?|at|on|onto|via|taxi ?ways?|twy|runway|rwy)(?: the)? aircraftid\b/.test(instructions);
    const afterRunway=readback.match(/\b\d{1,2}(?: ?(?:left|right|[lr]))? aircraftid (\w+)\b/)?.[1];
    if(splitInstruction&&w.surfaceRoute?.issued?.hold==="N"&&
        /\bhold(?:ing)? short(?: of| at)? aircraftid$/.test(instructions)&&/\bnovember\b/i.test(text))
      return concern("November can sound like the start of a callsign. Put your ID first, then say “hold short of Taxiway November.”");
    if(splitInstruction||afterRunway&&(/^(?:\d+[lr]?|left|right|[a-z])$/.test(afterRunway)||alphabet.has(afterRunway)))
      return concern("Keep each taxiway or hold point with its instruction. Put your callsign before or after the readback.");
  }
  const content=current.replace(/\baircraftid\b/g," ").replace(/ +/g," ").trim();
  // After vacating at a CTAF field, “just cleared 12 on Alpha” is
  // a past action. Keep "cleared to land" and other clearances intact.
  const body=traffic&&need==="clear"&&!/\b(?:not|never|haven t|didn t|unable)\b/.test(content)?
    content.replace(/\b(?:just|we have|we ve|have|i ve) cleared (?=(?:runway )?(?:one two|three zero|two four|six|\d{1,2}) (?:on|at|via|onto)\b)/,"clear of "):content;
  // In “32 left, right turnout”, left names a runway, not a turn.
  // Keep the complete words for taxi routes, and always grade the
  // unmodified runway against the original pilot transmission.
  const words=parallel&&need!=="taxiRead"&&!(ground&&w.northRamp)?body.replace(/\b(three two|one four|two three|five|32|14|23|5) (?:left|right)\b/g,"$1"):body;
  const verified=(spec,data,reply)=>{
    const checked=grade(spec);
    if(!checked.passed){
      // On an unambiguous Free flight check-in, the controller can
      // understand a fully identified aircraft even if the pilot omitted
      // the facility. This is only a coaching note. A named wrong unit,
      // partial tail, or incomplete position never gets this exception.
      if(ctx.liveID&&w.free&&tower&&(w.station==="tower"||ground)&&w.com?.onChannel&&!w.contact&&spec.facility&&
         checked.missingCritical?.length===1&&checked.missingCritical[0]===spec.facility[0]&&
         identity.labeledID&&!identity.earlyAbbrev&&/^aircraftid /.test(spoken)&&
         (data?.act==="groundStart"&&data.atRamp||data?.act==="depart"&&phase==="hold"||
          data?.act==="inbound"||data?.act==="report")&&
         !/\b(?:ground|tower|approach|clearance|center|traffic in the area|unicom|liberty|summit|metro|twin star|butler|airport|radio check|frequency|calling)\b/.test(words)){
        const rest=grade({...spec,facility:undefined});
        if(rest.passed&&!rest.needsAtis)
          return {...data,tip:"Open your first call with “"+spec.facility[0]+"” so the controller knows who you’re calling."};
      }
      // In progressive taxi, separate an incorrect taxiway from a
      // correctly repeated hold limit. Preserve all other safety prompts.
      if(ctx.liveID&&ground&&reply==="repeatHold"&&checked.missingCritical?.length===1&&
         checked.missingCritical[0].startsWith("Taxi via "))reply="repeatRoute";
      const wrong=checked.missingCritical?.some(label=>label.startsWith("Runway")) && /\b(?:runway )?\d{1,2}\b/.test(digits);
      const reporting=ctx.liveID&&w.com&&w.station==="tower"&&
        ["report","base","final","markBase","markFinal"].includes(need)&&
        checked.missingCritical?.some(label=>label.startsWith("Runway"));
      return concern(checked.retryHint||checked.summary||"Check the instruction and try again.",
        wrong&&tower&&!ground?"wrongRunway":reporting?"readRunway":reply);
    }
    if(checked.needsAtis)return result("getWeather");
    return data;
  };
  const runway={runway:f.rw,runwayCritical:true},optional={...runway,runwayOptional:true};
  const facility=w.station==="departure"?{facility:[airport.freqs.departure.label,"departure"]}:tower?{facility:[f.short+(ground?" Ground":" Tower"),w.station]}:
    {facility:[f.short+" traffic"],facilityCritical:true,ctafClosing:true};
  // A correct identification in direct response to “say full call sign”
  // need not repeat the facility. The full-ID requirement still applies.
  const answeringID=ctx.liveID&&need==="departure"&&w.lastReply==="tower.sayFull";
  const initial=(w.contact||answeringID)&&tower?{}:facility;
  const deny=(message,reply)=>concern(message,tower?reply:null);
  // “Make this a full stop instead of a touch and go” states *one*
  // new intent. Two unqualified choices still need clarification.
  // “Back on crosswind after the touch and go” describes the last
  // landing. A separate request for the next lap still counts.
  const intentions=need==="crosswind"&&w.touches>0?
    words.replace(/\bafter (?:the|our|that|my) touch and go\b/g," "):words;
  const plan=landingIntent(intentions.split(/\binstead of\b/)[0]);
  const sight=trafficStatus(words);
  // Correcting just the runway side does not cancel a go-around.
  const goSpeech=f.ops&&parallel&&/\bcorrection (?:runway )?(?:left|right|center)\b/.test(identity.digits)?identity.digits:digits;
  const mentionsGo=(FLYING.includes(phase)||phase==="around")&&has(f.ops?goSpeech:words,/\bgo around\b/);
  const go=mentionsGo&&(f.ops?ownGoAround(f,goSpeech,text):
    !has(words,/\b(?:no|not|negative|don t|never|won t|unable|should|can we|shall we|if)\b/));
  // Live parallel runways. A full corrected designator is already
  // normalized by the evaluator. Never silently keep the first side
  // on "32 left, correction, right" or "32 left or right".
  if(parallel&&!go&&!question&&unclearParallel(identity.digits))
    return concern("Say one runway number and side together. If you correct it, repeat both the number and the side.",w.station==="tower"?"wrongRunway":null);
  if(ctx.liveID&&!go&&!question&&w.station==="tower"&&["takeoff","lineup","land"].includes(need)&&
     /\b(?:cleared|line up and wait)\b/.test(digits)&&contraryPosition(digits,f.rw))
    return concern("Your position and clearance name different runways. Confirm Runway "+f.rw+" with Tower.","wrongRunway");
  // A single “right” in “three two right turnout” could describe
  // either the runway or the turn. Never credit it as both.
  if(parallel&&!go&&!question&&w.station==="tower"&&
     /\b\d{1,2} (?:left|right) (?:turn ?out|turn(?! (?:left|right))|(?:hand )?(?:downwind|base|crosswind)|closed traffic|traffic(?! (?:in sight|on|at|turning|passing)))\b/.test(digits))
    return concern("Say the runway number and side, then give the turn or pattern direction separately.","wrongRunway");
  // Before a controller shortens the ID, use a make/model or November
  // plus the entire registration. Never delay a genuine go-around.
  if(ctx.liveID&&!w.air.short&&(identity.earlyAbbrev||!identity.labeledID)&&!go){
    const controller=ground?"Ground":w.station==="departure"?"Departure":"Tower";
    const alternative=cs.type==="November"?"":" or your full November registration";
    const until=cs.body.length>3?" until "+controller+" shortens it":"";
    return concern("Use “"+cs.fullSpoken+"”"+alternative+until+".","sayFull");
  }
  if(delayed)return result(need==="continue"?"continue":"noLandingClearance");
  const repeat=has(words,/\b(?:say again|repeat|speak (?:more )?slowly|say (?:it )?slower)\b/);
  const wind=has(words,/\b(?:wind(?:s)? check|check (?:the )?wind|(?:request|say|what(?: s| are)?) (?:the |current )*winds?)\b/);
  const more=has(words,/\b(?:not (?:quite )?ready|need (?:a |another |some |a little )?(?:minutes?|moments?|more time|time)|give (?:me|us) (?:a |another )?(?:minutes?|moments?)|unable(?: (?:to )?(?:depart|go|take off|accept))?$|stand ?by)\b/);
  const direction=departureBearing(words);
  const localLaps=/\b(?:for|four|do|doing|make|making|fly|flying|request|requesting) (?:a few|a couple(?: of)?|some) (?:more )?(?:laps|circuits)\b/;
  const pattern=has(words,/\b(?:closed (?:traffic|pattern)|(?:stay(?:ing)? (?:in )?|remain(?:ing)? in )(?:the )?(?:(?:left|right) (?:hand )?)?(?:(?:traffic )?(?:pattern|circuit)|traffic)|pattern work|(?:left|right) traffic|local pattern|touch and go(?:es)?)\b/)||
    w.free&&["ramp","departure"].includes(need)&&localLaps.test(words);
  const straight=has(words,/\b(?:straight (?:out|ahead)|on (?:runway )?heading|runway heading|straightout)\b/);
  const staged=traffic&&w.free&&straight&&direction.length===1&&straightThen(words,f.short)===direction[0];
  const leaving=direction[0]||(straight?"straight":null);
  const depart=pattern?"closed":leaving;
  const follow=w.lead;
  const wrongSide=new RegExp("\\b"+(f.side==="right"?"left":"right")+" (?:closed |hand )?(?:traffic|downwind|base|pattern|crosswind)\\b").test(words);
  const conflict=has(words,/\b(?:not|negative|never|no|unable|cannot|don t|wont|won t|do not|cancel|can t)\b/);
  const unsafe=has(words,/\b(?:cleared|line up|entering (?:the )?runway|cross(?:ing)? (?:the )?runway)\b/);
  const ask=has(words,/\b(?:request(?:ing)?|like|can (?:we|i)|could (?:we|i)|need|change|instead|make (?:that|this)|this time|switch|amend)\b/);
  const onFinal=has(words,/\bfinal\b/);
  // A direction inside a readiness report describes a plan. Strip only
  // that clause. An actual entry, roll, "departing now", or a second
  // "departing runway ..." still triggers the runway safety checks.
  // A pilot can include the direction in the initial taxi request, well
  // before reaching the hold line. Preserve a second movement phrase.
  const taxiPlan=interpret&&ground&&phase==="ramp"&&["ramp","spot","atis","groundPlan"].includes(need)&&
    (need==="groundPlan"||/\b(?:taxi|progressive)\b/.test(words));
  const planning=taxiPlan||interpret&&phase==="hold"&&(need==="departure"||need==="direction")&&
    (w.station==="tower"&&/\bready (?:for (?:departure|takeoff)|to go)\b/.test(words)||
     traffic&&/\bholding short\b/.test(words)&&/\b(?:will be|going to be|gonna be) departing\b/.test(words));
  const motion=planning&&!conflict&&!/\b(?:now|already|immediately|on (?:the )?runway)\b/.test(words)
    ? words.replace(/\bdeparting (?:(?:to|toward|towards) (?:the )?)?(?:(?:north|south)(?: ?(?:east|west))?|east|west)(?: ?bound)?\b/," ")
    : words;
  // “Taking zero six” is meaningful only at the departure end. The
  // ordinary CTAF checks still require this pilot, runway and a plan.
  const takingNumber=traffic&&interpret&&phase==="hold"&&need==="departure"&&
    /(?:^|\baircraftid )(?:(?:we (?:are|re)|i (?:am|m)|is) )?(?:now )?taking (?:the )?\d{1,2}(?: for | straight | departing | (?:to|staying|remaining|leaving|westbound|eastbound|northbound|southbound)\b)/.test(digits)&&
    !/\b(?:after|once|when|if|waiting|behind|ready|request|confirm|verify|will be|going to be)\b/.test(motion);
  const rolling=takingNumber||has(motion,/\b(?:departing|taking (?:the )?runway|rolling|on the roll|taking off|lining up)\b/);
  const stated=plan&&Object.hasOwn(planWords,plan);
  const towerDeparture=ctx.liveID&&w.station==="tower"&&["hold","lined"].includes(phase);
  const readiness=towerDeparture?words.replace(/\bready (?:to (?:copy|taxi)|for (?:taxi|instructions))\b/g,""):words;
  const split=towerDeparture&&phase==="hold"&&w.free&&need==="departure";
  const check=split&&departureCheck(w);
  const affirmative=check?.ask==="checkReady"&&confirmsReady(words);
  const ready=affirmative||has(readiness,/\b(?:ready|set for departure|run ?up complete)\b/);
  const headingRead=has(words,/\b(?:right|left) (?:turn ?out|turn)\b/);
  if(tower&&!["switch","exit","parkHandoff","toDeparture","fromRadar","radarCode"].includes(need)){
    if(ctx.liveID&&w.com&&w.station!=="departure"&&
       (f.metro?/^liberty (?:tower|ground)\b/:/^summit(?: metro)? (?:tower|ground)\b/).test(spoken))
      return concern("Check the airport. You’re on "+f.short+(ground?" Ground.":" Tower."),"readField");
    if(split&&has(words,f.metro?/\bliberty tower\b/:/\bsummit(?: metro)? tower\b/))
      return concern("Check the airport. You’re on "+f.short+" Tower.");
    const called=split?words:spoken;
    const named=called.match(/^(?:(?:liberty|summit(?: metro)?|squawk) )?(ground|tower|approach|departure)\b/);
    if(named&&named[1]!==w.station&&(named[1]!=="departure"||/^(?:liberty|summit(?: metro)?|squawk) departure\b/.test(called)))
      return concern("Check the active frequency. You’re on "+(ground?"Ground.":w.station==="departure"?"Departure.":"Tower."),
        ctx.liveID&&w.com?"readStation":undefined);
  }
  if(question){
    if(rolling||/\b(?:going around|taking the runway|now crossing|already crossing)\b/.test(spoken))
      return concern("Ask for confirmation separately from a report of movement.");
    return confirmInstruction(w,spoken);
  }
  // In “Mooney on final, are you going around?” both the leg and
  // the maneuver belong to the other pilot, not the transmitting one.
  if(traffic&&w.traffic?.readQuestion){
    const reply=w.traffic.readQuestion(w,{words,digits,facility,verified,unsafe,rolling,deny,optional});
    if(reply)return reply;
  }
  if(go){
    if(has(words,/\b(?:cleared to land|touch and go|hold short|line up|cleared for takeoff)\b/))return deny("Make the go-around unmistakable. Say “going around” with your ID.","goConfirm");
    if(!f.ops)return verified(optional,result("go"));
    // A runway discrepancy is a coaching point, never a reason to
    // continue the approach or change to a different runway.
    const reported=grade({runway:f.rw,runwayOptional:true});
    if(reported.missingCritical.some(label=>label!=="Runway "+f.rw))return deny(reported.retryHint,"goConfirm");
    const named=/\b(?:runway|\d{1,2}[lrc]?)\b/.test(withoutGoReason(goSpeech));
    if(named&&reported.checklist.some(item=>item.label==="Runway "+f.rw&&!item.ok)||parallel&&unclearParallel(identity.digits))
      return result("go",{tip:"You’re going around from Runway "+f.rw+". "+(parallel?"Say the runway number and side together.":"Check the runway number.")});
    if(wrongSide)return result("go",{tip:"Rejoin "+f.side+" traffic for Runway "+f.rw+"."});
    return result("go");
  }
  if(f.ops&&mentionsGo)return deny("To report your own go-around, say “going around” and your callsign.","goConfirm");
  const repeatCall=tower&&repeat&&result("repeat",{slow:has(words,/\bslow(?:ly|er)?\b/)});
  // “Say again, one turn at a time” changes how Ground gives the
  // route. Let the live taxi parser hear the whole request first.
  if(repeatCall&&!(interpret&&ground&&w.northRamp&&(need==="taxiRead"||w.surfaceRoute?.moving)))return repeatCall;
  if(mixedID)return mixedID;
  // A pilot who also reported a position and landing plan should
  // receive the normal entry instruction, with the runway in it.
  // Keep all position, altitude and ATIS checks. This grants no
  // authority to enter the pattern until the pilot responds.
  const arrivalRequest=runwayInfo&&need==="inbound"&&stated&&/\b\d+ miles?\b/.test(digits)&&
    /\binbound (?:for )?(?:full stop|touch and go|the option|stop and go|low approach)\b/.test(words);
  if(runwayInfo&&!arrivalRequest&&!w.pending&&need!=="tune")return verified(initial,{act:"service",line:"active"});
  if(tower && wind)return result("wind");
  // On CTAF ask the specific pilot. An answer reports the runway
  // they are actually using and never assigns one to the student.
  const askPilotRunway=traffic&&interpret&&/\b(?:which|what) runway (?:are you|you (?:are|re)) (?:using|landing)(?: on)?\b/.test(words);
  if(askPilotRunway||traffic&&has(words,/\b(?:how far|where (?:are you|is|are)|say (?:your )?(?:position|distance)|what(?: s| is) your (?:position|distance)|report (?:your )?position|are you clear|confirm (?:you re |you are )?clear)\b/)){
    const query=positionQuery(words,digits,f);
    if(!query.type&&!query.tail&&!query.leg||unsafe||rolling||/\bany (?:aircraft|traffic)\b/.test(words)||
       askPilotRunway&&/\b(?:all (?:aircraft|traffic)|clearance|takeoff|hold short|taxi via)\b/.test(words))
      return concern("Address one aircraft by type, call sign or position. Keep the runway clear while you listen.");
    const station=words.includes(f.short.toLowerCase()+" traffic");
    const direct=!station && (query.type||query.tail) && !/\b(?:tower|butler county|twin star|liberty|summit|\w+ traffic)\b/.test(words);
    // "Mooney seven seven X-ray" is a tail, never a runway.
    // "Aircraft on the runway" addresses a pilot by location. It
    // doesn't assert a runway number. Still verify any number supplied.
    const generic=/\b(?:on|of) (?:the )?runway\b/.test(words)&&!/\brunway \d/.test(digits);
    const checkRunway=!generic&&(!query.tail||/\brunway\b/.test(words))&&
      (!askPilotRunway||/\brunway \d/.test(digits));
    return verified({...direct?{}:facility,...checkRunway?optional:{}},result("query",{...query,direct}));
  }
  if(need==="tune")return concern("Switch to the assigned frequency before calling the next station.");
  if(traffic&&has(words,/\b(?:any |all )?traffic (?:in (?:the )?area )?(?:please )?advise\b/))
    return concern("Give your position and plan on "+f.short+" traffic. Listen for other pilots instead of asking everyone to check in.");
  if(traffic && has(words,/\b(?:cleared|clearance|tower|ground control)\b/))
    return concern("Self-announce your position and intentions on CTAF. Nobody here issues clearances.");
  const mismatch=positionMismatch(w,words,digits);
  if(mismatch)return deny(mismatch,"position");
  if(parallel&&towerDeparture&&otherParallel(digits,f.rw,true))
    return deny("Check your position. You’re at Runway "+f.rw+". Give the number and side together.","wrongRunway");
  // A taxiway or frequency readback can also include a runway. At a
  // single hold point every runway mentioned must agree, even before
  // a correct “hold short”. Summit crossing routes have separate limits.
  if(parallel&&(need==="hold"||ground&&!w.northRamp&&
      ["first","second","last","yieldGround","bayHold","surfaceHold","switch","groundHold"].includes(need))&&
      /\b(?:runway \d{1,2}|\d{1,2} ?(?:left|right|center|[lrc]))\b/.test(digits)){
    if(need==="first"&&/\b\d{1,2} (?:left|right) (?:turn )?(?:on|onto)\b/.test(digits))
      return concern("Give the turn onto "+f.taxiway+" separately from the runway side.");
    const wrong=verified({...runway,departureTime:need==="hold"},null);
    if(wrong)return wrong;
  }
  const atHold=phase==="hold"&&reportsAtHold(f,words,digits);
  const notAtHold=split&&/\b(?:approaching|on (?:the )?runway|lined up|(?:will|ll|going to|once|when|about to) (?:be )?hold(?:ing)? short)\b/.test(words);
  // The pilot can give a complete position while volunteering a wait.
  // A delay alone, a future location or a time estimate is not a fix.
  function waitReport(answer){
    if(!split||!["more","queueNotReady"].includes(answer.act)||!/\bholding short\b/.test(words))return answer;
    if(notAtHold||unsafe||rolling||wrongSide||pattern&&leaving||new Set(direction).size>1||straight&&direction.length||
       /\b(?:not|never|unable|cancel|cannot|don t|won t|can t)\b/.test(words.replace(/\bnot (?:quite )?ready\b/g,"")))return answer;
    if(multipleDepartureRunways(digits.replace(/\b\d+ (?:(?:more|additional) )?(?:minutes?|seconds?|mins?|secs?)\b/g," ")))return answer;
    if(!grade({...initial,holdShort:f.rw,departurePoint:f.ops.entry,departureTime:true}).passed)return answer;
    return {...answer,position:true,depart:depart||check?.depart||null};
  }
  // A handoff never authorizes runway entry. The pilot is still
  // talking to Ground, which can stop them and then reissue the
  // frequency (and any squawk) after a complete hold-short readback.
  if(ground&&phase==="hold"&&!w.pending&&(need==="switch"||need==="groundHold")){
    if(unsafe||rolling||has(words,/\b(?:cross(?:ing)?|enter(?:ing)?|taxi(?:ing)? onto|lining up|on the roll)\b/))
      return deny("Stay behind the hold line. Read back the hold to Ground before switching to Tower.","short");
    if(need==="groundHold"){
      if(conflict||ask||depart||has(words,/\b(?:takeoff|past|beyond|through|taxi|tower|squawk|point)\b/))
        return deny("Read back “hold short” and the full runway designation to Ground.","repeatHold");
      return verified({holdShort:f.rw,departurePoint:f.ops?.entry},result("groundHold"),"repeatHold");
    }
    if(wrongSide||pattern||direction.length||headingRead)
      return concern("Confirm the handoff with Ground. Give your departure plan to Tower.");
  }
  // Resolve verification before the flight-specific takeoff
  // readbacks. Asking for confirmation never starts a takeoff roll.
  if(w.station==="tower"&&["hold","lined"].includes(phase)){
    const checking=has(words,/\b(?:confirm|check(?:ing)?|verify|are we|am i|did you|still waiting|waiting for)\b/)&&
      has(words,/\b(?:position|takeoff|clearance|line up|depart|runway|cleared)\b/);
    if(checking&&!rolling&&!(towerDeparture&&/\b(?:number|sequence|delay|next|how long|ahead|what(?: s| is)? (?:our |my )?position)\b/.test(words)))
      return result("checkDeparture");
    // Resolve a future readiness report before a request for flight
    // following or a reply to “able immediate?” can accept a departure.
    if(!ready&&readiness!==words&&["immediate","direction"].includes(need))
      return deny("Tell Tower if you’re ready to depart or need more time.");
    // A readiness reply while waiting still has to satisfy the active
    // hold instruction. It does not withdraw the departure request.
    const queueReply=(need==="sequenceReady"||w.free&&phase==="hold"&&
      (need==="hold"||need==="listen"&&w.waiting&&!w.standby))&&
      /\b(?:ready when (?:you call|called|you are)|not (?:quite )?ready)\b/.test(readiness);
    if(towerDeparture&&!w.pending&&need!=="inPosition"&&!(need==="hold"&&w.standby)&&
        ready&&readyLater(readiness,digits)&&!queueReply&&
        !(need==="sequenceReady"&&/^(?:(?:yes|affirmative) )?(?:we|i) (?:ll|will) be ready$/.test(readiness))){
      if(unsafe||rolling)return deny("Tell Tower you need more time separately from a clearance readback.");
      return waitReport(verified({...initial,...optional,departureTime:true},need==="immediate"?result("immediate",{can:false}):result("more")));
    }
  }
  // A takeoff readback can be handled by the vector or delayed-turn
  // parser before the normal runway checks. A heading assigned for the
  // initial climb is compatible with an eventual outbound direction.
  const multipleBearings=new Set(direction).size>1;
  const straightPlan=has(words,/\b(?:straight (?:out|ahead)|straightout)\b/);
  if(towerDeparture&&need==="takeoff"&&(multipleBearings||pattern&&direction.length||
      straightPlan&&(pattern||direction.length)))
    return deny("I heard conflicting departure plans. Read back the clearance or ask Tower to confirm it.");
  // A live flight can add context-specific exchanges after the normal
  // address, station, go-around and repeat checks. Preview stays pure.
  if(interpret){
    const answer=interpret(w,{words,taxiWords:body,digits,voice,grade,verified,facility,initial,optional,runway,repeatCall,
      phase,need,plan,stated,pattern,depart,direction,straight,staged,leaving,wrongSide,
      conflict,unsafe,ask,rolling,ready,atHold,more,ground,traffic,tower,deny});
    if(answer)return waitReport(answer);
  }
  if(tower && ground && has(words,/\bprogressive(?:s|ly)?\b|\bstep by step\b/)&&
    ["ramp","foxtrot","mike","clear"].includes(phase)&&need!=="switch"&&
    !(f.ops&&phase==="clear"&&need!=="park")){
    if(unsafe||conflict||has(words,/\b(?:taxi via|crossing|taking the runway|hold short)\b/))return concern("Stay stopped and ask Ground for progressive taxi without guessing the route.");
    if(need!=="ramp")return result("progressive");
  }
  if(tower && !ground&&["hold","lined"].includes(phase)){
    if(more&&!unsafe&&!rolling&&need!=="inPosition")return waitReport(result("more"));
  }
  if(wrongSide)return deny("Check the circuit direction. This runway uses "+f.side+" traffic.",phase==="hold"&&tower?"askRight":null);
  if(conflictingReadback(words)||plan==="conflict"&& !repeat)return deny("Give one unambiguous intention. Say “correction” before replacing a mistake.");
  // A departure bearing and a request to stay local are both meaningful.
  // Ask which plan to use without selecting either or starting a takeoff.
  if(towerDeparture&&phase==="hold"&&pattern&&leaving&&["departure","direction"].includes(need)&&
     !unsafe&&!rolling&&!conflict&&!multipleBearings&&!(straight&&direction.length)){
    if(split&&!notAtHold&&(atHold||check?.position)){
      if(multipleDepartureRunways(digits))return deny("Confirm one runway for departure.","wrongRunway");
      const spec={...initial,...(check?.position?optional:runway),departurePoint:f.ops.entry};
      return verified(spec,result("departureCheck",{ask:"askLocal",choice:leaving,
        position:true,ready:ready||!!check?.ready,depart:null}),"askLocal");
    }
    return deny("Are you staying in the pattern or leaving the area? Give Tower one plan.","askLocal");
  }
  if(phase==="hold" && (pattern&&leaving || multipleBearings || straight&&direction.length&&!staged || headingRead&&need!=="takeoff"&& !direction.length))
    return deny("State one plan, either closed traffic or your direction of departure.","direction");
  if(w.station==="tower"&&phase==="hold"&&!["takeoff","lineup"].includes(need)&&(unsafe||rolling))
    return deny("That sounded like runway entry. Stay behind the hold line and tell Tower you’re ready for departure.","negativeTakeoff");
  if(tower&&!w.takingOff&&["hold","entering","lined"].includes(phase)&&need!=="takeoff"&&need!=="lineup"&&
      (unsafe||rolling))return concern("Only a separate takeoff clearance authorizes the takeoff roll.",
        phase==="lined"?"waitInPosition":null);
  if(FLYING.includes(phase)){
    if(need==="follow" && (/\bnumber (?!2\b)\d+\b/.test(digits)||/\b(?:first|third|fourth) (?:in |for |behind)\b/.test(words)))
      return concern("Tower put you number two. Follow the named aircraft or report that you lost sight.","followCheck");
    const lost=has(words,/\b(?:lost|no longer|unable to follow)\b/);
    const extending=has(words,/\bextend(?:ing)?\b/);
    if(phase==="downwind" && tower && (need==="traffic" || need!=="report"&&!!follow&&(sight||lost)) && !unsafe){
      if(follow&&namedTraffic(words,follow.actor.short,false)===false)return concern("That’s a different airplane. Identify the traffic Tower called, or report negative contact.","confirm");
      if(lost||sight==="searching")return result("search",{lost});
      const ack=has(words,/\b(?:follow(?:ing)?|number (?:two|2)|behind)\b/);
      if(sight==="sighted"&&(need==="traffic"||need==="follow"&&!ack||!w.following&&need==="listen"&&w.extending)){
        if(ctx.liveID&&parallel){
          if(otherParallel(digits,f.rw,false))return deny("Check the runway for the traffic Tower called. Report negative contact if you don’t see it.","wrongRunway");
          if(/\b\d{3,} ?(?:left|right|center|[lrc])\b/.test(digits))
            return deny("Say the runway number and side together for the traffic Tower pointed out.","wrongRunway");
          // A clock bearing gives the direction to the aircraft. Only
          // verify the runway when one was actually reported.
          if(/\brunway\b|\b\d{1,2}[lrc]?\b/.test(digits.replace(/\b\d+ (?:o )?clock\b/g," ")))
            return verified(optional,result("visual"));
        }
        return result("visual");
      }
      if(need==="follow"&&ack)return verified(optional,result("follow"));
      if(!extending && !ask)return concern("Report “traffic in sight” only if you actually see it. “Negative contact” is fine.","confirm");
    }
    if(tower&&need==="report"&&sight==="sighted"&&w.ahead&&namedTraffic(words,w.ahead.actor.short,false)===false)
      return concern("That’s a different airplane. Report your own position first.");
    if(phase==="final"&&plan==="low"&&w.finishPlan!=="low"&&!unsafe&&!w.canChoose)
      return concern("Request a low approach before starting final. If you can’t continue safely, go around.");
    if(tower&&w.plan==="option"&&w.accepted&&stated&&plan!=="option"&&!unsafe&&!conflict)
      return verified(optional,result("chooseOption",{plan}));
    if(tower&&(need==="land"||w.accepted)&&has(words,/\b(?:verify|confirm|check(?:ing)?|are we|am i|did you)\b/)&&has(words,/\b(?:land|landing|clearance|cleared|option|touch and go)\b/))
      return result(w.accepted?"checkLanding":"repeat");
    if(phase==="downwind" && tower && has(words,/\bshort approach\b/)&&!unsafe&&!conflict && !w.short)
      return verified(need==="report"?{...initial,...runway}:optional,result("short",{plan:stated?plan:null}));
    if(phase==="downwind" && extending && !conflict && need!=="extend" && (ask||!tower&&need!=="report")&&!unsafe)
      return verified(traffic?{...facility,...optional}:optional,result("extendRequest"));
    if(tower&&stated&&!unsafe && (ask||need==="intend") && !["report","traffic","follow","extend","oneFinal","threeFinal","continueOne"].includes(need)){
      return verified(optional,result("plan",{plan}));
    }
    if(tower&&need!=="land"&&has(words,/\b(?:cleared|landing clearance|confirm (?:we re )?cleared)\b/))
      return deny("Wait for an explicit clearance. “Continue” alone doesn’t authorize a landing.","negativeLand");
    if(!tower && phase==="downwind"&&need!=="report"&&stated&&!unsafe && !extending)
      return verified({...facility,...runway},result("plan",{plan}));
  }
  if(ground && ["limit","first","second","last","yieldGround"].includes(need) &&
     (unsafe||conflict||rolling||ask||has(words,/\b(?:cross(?:ing)?|takeoff|past|beyond|through|enter(?:ing)?|line up)\b/)))
    return concern("Read back the assigned hold limit. If you need help, ask Ground for progressive taxi.","repeatHold");
  const route=keys=>({taxiways:keys,taxiCritical:true});
  const lane=f.ops?.via||"B",entry=f.ops?.entry||"M",off=f.ops?.off||"F";
  const readsExit=()=>has(words,new RegExp("\\b(?:"+f.exit.toLowerCase()+"|"+off.toLowerCase()+")\\b"));
  const circuitSide=leg=>new RegExp("\\b"+f.side+" "+leg+"\\b").test(words);
  const closedWords=circuitSide("(?:closed )?(?:traffic|pattern)");
  switch(need){
    case "inbound":{
      const {sector,overhead}=w.entry;
      if(unsafe||conflict||rolling||has(words,/\b(?:direct midfield|on final|crossing now|established|on (?:the )?(?:45|forty five))\b/))
        return deny("Report where you are now and what you plan to do when you reach the field.","position");
      if(!stated || traffic&&plan==="option")
        return deny("Say how you intend to land. For example, “inbound full stop.”","intent");
      if(traffic&&overhead&&!has(words,/\b(?:overfly(?:ing)?|cross (?:over|above|midfield|the field)|over (?:the field|midfield)|overhead|teardrop)\b/))
        return concern("You’re on the far side. Include the plan to cross above midfield.");
      if(traffic && !overhead && has(words,/\b(?:straight in|teardrop|overhead|overfly(?:ing)?|cross midfield)\b/))
        return concern("You’re approaching from the pattern side. Plan a 45° entry to "+f.side+" downwind.");
      const position={label:"Position",any:[inboundRange(w)+" miles "+sector],critical:true};
      return verified({...initial,...arrivalRequest?{}:optional,altitude:2500,keywords:[position],crossingFt:overhead?1500:undefined},
        result("inbound",{plan,atis:tower&&grade({atis:true}).passed}),"position");
    }
    case "entryWeather":
      return verified({atis:true,verifyAtis:!w.gettingWeather,answering:[f.short.toLowerCase()+" "+w.station,w.station]},result("entryWeather"),"check"+w.info);
    case "entryInstruction":{
      const straightIn=has(words,/\bstraight in\b/);
      const down=circuitSide("(?:hand )?downwind");
      const intends=has(words,/\b(?:report|reporting|call|will advise|advise)\b/);
      const target=w.entry.straight?straightIn&&!down:
        down&&!straightIn&&/\bmidfield\b/.test(words)&&!onFinal;
      if(unsafe||conflict||!intends||!target||/\b(?:cleared|base|cancel)\b/.test(words))
        return concern("Read back the assigned entry and reporting point. You still need a landing clearance.");
      return verified({...runway,reportFinal:w.entry.straight?3:undefined},result("entryInstruction"));
    }
    case "threeFinal":case "oneFinal":{
      const distance=need==="threeFinal"?3:1;
      if(unsafe||conflict||/\b(?:will|going to|report|call|advise|inbound for|downwind|base)\b/.test(words))
        return concern("Make a position report now. Include "+distance+" mile final, the runway and your ID.");
      return verified({...optional,reportFinal:distance},result("threeFinal",{plan:stated?plan:null}));
    }
    case "continueOne":
      if(unsafe||conflict||!/\b(?:report|call|advise)\b/.test(words))
        return concern("Acknowledge the one-mile reporting point. Tower hasn’t cleared you to land.");
      return verified({...optional,reportFinal:1},result("continueOne"));
    case "giveSpace":
      if(unsafe||conflict||!/\b(?:stay(?:ing)? (?:clear|outside)|remain(?:ing)? (?:clear|outside)|giv(?:e|ing) way|waiting (?:for|outside)|yield(?:ing)?|delay(?:ing)? (?:the )?entry)\b/.test(words))
        return concern("Tell traffic you’re staying outside to give the other aircraft room.");
      return verified({...facility,...optional},result("giveSpace"));
    case "overhead":case "on45":{
      if(unsafe||conflict||plan==="option")return concern("Self-announce the entry you’re flying.");
      const over=need==="overhead";
      const leg=f.side+" downwind";
      return verified({...facility,...runway,altitude:over?1500:undefined,
        patternEntry:over?"overhead":"diagonal",keywords:[{label:leg,any:[leg],critical:true}]},
        result(need,{plan:stated?plan:null}));
    }
    case "ramp":{
      if(ctx.liveID&&w.com&&ground&&!unsafe&&!rolling&&!conflict&&!/\b(?:taxi|run ?up|progressive|departure)\b/.test(words)&&
        /\b(?:at|on|from) (?:the )?(?:north |fbo |f b o )?(?:ramp|parking|apron|tie ?downs?|fbo|f b o)\b/.test(words))
        return deny("Say what you need, such as “request taxi for departure.”","readRequest");
      if(!has(words,/\b(?:taxi(?:ing)?|taxiing|progressive|ready to roll)\b/) || unsafe || rolling)
        return deny("Give your location on the ramp and ask to taxi for departure.","again");
      const ramp=has(words,/\b(?:fbo|f b o|ramp|parking|tie ?down|apron|hangar)\b/);
      if(!ramp)return deny("Say where you are on the field. You’re on the FBO ramp.","position");
      const progressive=has(words,/\bprogressive|step by step\b/);
      if(traffic)return verified({...facility,...runway,taxiways:["A"],announceTaxi:true},result("via"));
      const start=verified({...initial,...optional},result("taxiRequest",{progressive,atis:grade({atis:true}).passed}));
      return start;
    }
    case "atis":
      return verified({atis:true,verifyAtis:!w.gettingWeather,answering:[f.short.toLowerCase()+" "+w.station,w.station]},result("atis"),"code"+w.info);
    case "via":case "proceed":
      if(unsafe||conflict||has(words,/\b(?:cross|hold short)\b/))return deny("Read the assigned route and runway only. Remain short of the runway.","again");
      return verified({...runway,...route([lane,entry])},result("via"));
    case "limit":case "first":
      if(need==="first"&&has(words,f.apronHand==="right"?/\bleft\b/:/\bright\b/))return concern("Turn "+(f.apronHand||"left")+" onto "+(f.taxiway||"Bravo")+" and repeat the limit.");
      return verified({...need==="limit"?runway:optional,...route([lane]),holdTaxiway:off},result("limit"),"repeatHold");
    case "yieldGround":return verified({holdTaxiway:off,holdOn:lane},result("yieldGround"),"repeatHold");
    case "released":
      return !conflict&&has(words,/\b(?:frequency change[d]?|changing frequenc(?:y|ies)|good day|thanks|roger|switching|over to|so long)\b/)?result("released"):concern("Acknowledge the frequency change.");
    case "second":
      // Progressive taxi. We are already on the parallel taxiway.
      // Turning now would put the aircraft on the wrong connector.
      if(ctx.liveID&&ground&&!w.northRamp&&has(words,/\b(?:left|right|turn(?:ing)?)\b/))
        return concern("Continue on "+f.taxiway+" and hold short of "+f.hold+". Wait for the next turn.");
      return verified({...route([lane]),holdTaxiway:entry},result("second"),"repeatHold");
    case "last":
      if(has(words,f.entryHand==="left"?/\bright\b/:/\bleft\b/))return concern("Check the turn onto "+f.hold+".");
      return verified({...route([entry]),holdShort:f.rw},result("last"),"repeatHold");
    case "switch":{
      if(unsafe||conflict||rolling)return concern("Acknowledge the handoff while holding short.");
      const keywords=w.squawkAssigned?[{label:"Squawk 4263",any:["squawk 4263","4263"],critical:true}]:[];
      return verified({freq:f.freq,keywords},result("switch"));
    }
    case "vfr":{
      if(conflict||unsafe||/\b(?:ident|off|standby|stand by|emergency)\b/.test(words)||
        /\b(?!1200\b)\d{4}\b/.test(digits))return concern("Read back squawk VFR or one two zero zero.");
      return verified({keywords:[{label:"VFR code",any:["squawk vfr","squawk v f r","squawk 1200","1200"],critical:true}]},result("vfr"));
    }
    case "departure":case "direction":{
      if(conflict||unsafe)return deny("Remain short. Report ready when you can depart.","checkReady");
      if((split||w.free&&traffic&&rolling)&&multipleDepartureRunways(digits))
        return deny("Confirm one runway for departure.","wrongRunway");
      if(traffic){
        const hold=has(words,/\b(?:hold(?:ing)? short|waiting|giving way|holding for|waiting for)\b/);
        if(hold&&rolling)return concern("Holding short and departing are different calls. Say what you’re doing now.");
        if(!hold&&!rolling)return concern("Announce whether you’re holding short or departing, with your runway and plan.");
        if(!hold&&!depart)return concern("Tell other pilots if you’ll stay in the pattern or leave, and which way.");
        if(rolling&&straight&&/\b(?:crosswind|downwind|base|turn(?:ing)? (?:left|right)|straight in|full stop)\b/.test(ownReport(w,words.replace(/\bthen\b/g," "))))
          return concern("I heard both straight out and a different plan. Announce one departure route.");
        return verified({...facility,...runway},result(hold?"yield":"depart",{depart}));
      }
      if(need==="direction"){
        if(!depart)return concern("Give a direction or request "+f.side+" closed traffic.","direction");
        return verified(optional,result("depart",{depart}));
      }
      if(split){
        // A position report and a readiness check can take two turns.
        // Grade every runway the pilot actually names, including a
        // repeated position after Tower has already verified it.
        if(!ready&&readiness!==words)return concern("Tell Tower when you’re ready to depart.","checkReady");
        if(notAtHold)
          return concern("Report where you’re holding now.","position");
        // The pilot named the intersection or said "holding short" but
        // omitted the runway. Keep a verified plan and readiness while we
        // ask for the runway. No position credit until the whole designator
        // is actually spoken in reply to this question on this visit.
        const answeringRunway=check?.ask==="readHoldPosition"&&
          /^(?:(?:(?:summit(?: metro)?|liberty) )?tower )?(?:aircraftid )?(?:runway )?\d{1,2} ?(?:[lr]|left|right)?(?: aircraftid)?$/.test(digits);
        const position=atHold||answeringRunway||!!check?.position,available=ready||!!check?.ready;
        // A complete yes/no reply contains no runway. In particular
        // the “to” in “good to go” is not a report of Runway Two.
        const spec=affirmative?{}:{...initial,...(check?.position||!atHold&&!answeringRunway?optional:runway),departurePoint:f.ops.entry};
        if(check?.ask==="askLocal"&&!depart)
          return verified(spec,concern("Tell Tower if you’re staying in the pattern or which direction you’ll depart.","askLocal"));
        const plan=depart||check?.depart||null;
        if(atHold&&!check?.position&&!/\d/.test(digits)&&(!ask||depart)&&!rolling&&!wrongSide&&!multipleBearings&&
           !/\b(?:or|left runway|right runway|cross|taxi via|lined up|cancel|unable|not|can we|can i|verify|confirm|stand ?by)\b/.test(words))
          return verified({...initial,...optional,departurePoint:f.ops.entry},
            result("departureCheck",{ask:"readHoldPosition",position:false,ready:available,depart:plan}));
        if(position&&available)return verified(spec,result("depart",{depart:plan}));
        if(atHold||answeringRunway||ready||check?.ask==="askLocal"&&depart)return verified(spec,result("departureCheck",{
          ask:position?"checkReady":"position",position,ready:available,depart:plan
        }));
      }
      if(!ready)return concern("Tell Tower you’re ready for departure, or ask for more time.","checkReady");
      if(!atHold)
        return concern("Give your position at "+f.hold+", holding short of Runway "+f.rw+".","position");
      return verified({...initial,...runway},result("depart",{depart}));
    }
    case "hold":
      if(conflict||ask||has(words,/\b(?:cross(?:ing)?|takeoff|past|beyond|through|enter(?:ing)?)\b/))
        return concern("Read back “hold short” and the runway. Stay behind the two solid lines.","repeatShort");
      return verified({holdShort:f.rw},result("hold"),"repeatShort");
    case "lineup":{
      if(!has(words,/\bline up and wait\b/)||conflict||ask||rolling||has(words,/\b(?:cleared|takeoff|taxi|hold short|cross|position and hold)\b/))
        return concern("Read back the runway and “line up and wait.” Enter only to line up and stop.","readbackLineup");
      return verified(runway,result("lineup"));
    }
    case "inPosition":
      if(conflict||!has(words,/\bhold(?:ing)? (?:in )?position\b/))return concern("Hold position on the centerline and acknowledge the instruction.");
      return verified(optional,result("inPosition"));
    case "readyAgain":
      if(!ready||conflict||unsafe)return concern("Tell Tower when you’re ready for departure.");
      return verified(optional,result("readyAgain"));
    case "takeoff":{
      const side=turnSide(w,w.depart);
      if(!has(words,/\bcleared (?:for )?takeoff\b/) || conflict || has(words,/\b(?:land|hold(?:ing)? short|line up|option|position|verify|confirm|did you say|cross(?:ing)?)\b/))
        return concern("Read back the runway and “cleared for takeoff” before moving.");
      if(w.askDeparture){
        if(!depart)return concern("Include the departure direction Tower asked for, or request closed traffic.","direction");
        return verified(runway,result("takeoff",{depart}));
      }
      if(w.depart==="closed"&&!closedWords)return concern("Include "+f.side+" closed traffic with the takeoff clearance.");
      if(w.depart!=="closed"&&pattern||leaving&&leaving!==w.depart)return concern("This clearance was for "+w.depart+". Ask Tower before changing the departure.");
      if(side&&!new RegExp("\\b"+side+" (?:turn ?out|turn)\\b").test(words)&&leaving!==w.depart)
        return concern("Include the "+side+" turnout or your approved departure direction.");
      if(side&&words.includes(side==="right"?"left":"right"))return concern("Double check the approved turnout.");
      return verified(runway,result("takeoff"));
    }
    case "pattern":case "cross":case "extendUp":case "reportNext":{
      if(conflict||unsafe)return concern("Read back the pattern instruction or ask Tower to say it again.");
      if(need==="pattern"&&!closedWords)return concern("Acknowledge "+f.side+" traffic.");
      if(need==="cross"&&!circuitSide("crosswind"))return concern("Read back the "+f.side+" crosswind turn.");
      if(need==="extendUp"&&(!has(words,/\b(?:extend(?:ing)?(?: on)?|stay(?:ing)? on|continu(?:e|ing) on) (?:(?:the|our|my) )?upwind\b/)||has(words,/\b(?:(?:we|i) (?:will |ll )?call|own crosswind|turn(?:ing)? (?:left |right )?crosswind|if able|unable|cannot|not|negative)\b/)))return concern("Read back the upwind extension. Tower will call your turn.");
      if(need!=="extendUp"&&!has(words,/\b(?:report|call|midfield|downwind)\b/))return concern("Acknowledge the request to report midfield.");
      return verified(optional,result("pattern"));
    }
    case "report":case "base":case "final":case "crosswind":case "leaving":{
      const leg=need==="report"?"downwind":need;
      const patternCall=need==="leaving"?has(words,/\b(?:departing|leaving|exiting|clear of)\b/):
        new RegExp("\\b"+leg+"\\b").test(ownReport(w,words));
      const notEstablished=has(words,/\b(?:not (?:yet |on |on (?:the )?)?(?:midfield |left |right )*(?:downwind|crosswind|base|final)|negative (?:left |right )?(?:downwind|crosswind|base|final)|(?:will |please |request(?:ing)? (?:to )?|inbound to |like to |plan to )(?:enter|join|turn|make(?! (?:a |the |this |it )*(?:touch and go|full stop|stop and go|low approach)\b))|inbound for (?:the )?(?:left |right )?(?:downwind|base))\b/);
      if(!patternCall || notEstablished ||
         has(words,/\b(?:cleared|will report|call you|planning (?:to|on) (?:turning|joining)|not yet)\b/))
        return deny("Report your present position. You’re "+(need==="leaving"?"leaving the pattern.":"on "+leg+"."),"position");
      if(need==="report"&&has(words,/\b(?:entering|joining|for|approaching) (?:the )?(?:midfield |left |right )*downwind\b/))
        return deny("You’re already on downwind. Give your current leg and runway.","position");
      if(!tower&&plan==="option")return concern("Choose a full stop or touch and go so traffic knows what to expect.");
      if(need==="leaving" && (!leaving || leaving!==w.depart))return concern("Include your actual direction of departure.");
      if(need==="report"&&!tower&&!stated){
        const again=concern("Tell traffic whether you’re making a full stop or touch and go.");
        // A real pilot waiting at the runway can ask for the missing
        // intention. Never mark a wrong position as a valid partial call.
        if(w.free&&f.ops&&!ask&&!unsafe&&!conflict&&!rolling&&!wrongSide&&
           !/\b(?:turning|heading|hold|cross|will|if|ahead|behind|heard|another|said|they|he|other|departing|touch|option)\b/.test(words)&&
           verified({...initial,...runway},{location:true}).location)again.downwindOnly=true;
        return again;
      }
      const after=interpret&&need==="report"&&plan==="tng"&&leaving;
      if(after&&(new Set(direction).size>1||conflict))return concern("Give one direction after your touch and go.");
      return verified({...initial,...(need==="leaving"?optional:runway)},result(need,{plan:stated?plan:null,sight,...after?{after}:{}}));
    }
    case "intend":
      return concern("Tell Tower whether you’d like a full stop, touch and go, or the option.","downwindPlan");
    case "follow":
      if(conflict||!has(words,/\b(?:follow(?:ing)?|number (?:two|2)|number 2|behind)\b/)||follow&&namedTraffic(words,follow.actor.short,false)===false)
        return concern("Acknowledge the sequence and the correct aircraft. If you lose sight, tell Tower.","confirm");
      return verified(optional,result("follow"));
    case "extend":
      if(wrongSide||conflict||!has(words,/\b(?:extend(?:ing)?(?: on)?|continu(?:e|ing)(?: on)?|keep going on|stay(?:ing)?(?: out)? on) (?:(?:the|our|my) )?(?:(?:left|right) )?downwind\b|\b(?:(?:left|right) )?downwind (?:we|i) (?:ll|will) extend\b/) ||
        has(words,/\b(?:(?:we|i) (?:will |ll )?call|turn(?:ing)? (?:(?:left|right) )?base|own base|cannot|unable|not|never)\b/))
        return concern("Acknowledge the extended downwind. Tower will call your base.");
      return verified(optional,result("extend"));
    case "continue":
      if(conflict||unsafe||!has(words,/\b(?:continu(?:e|ing)|roger|wilco)\b/))return concern("Read back “continue.” Keep listening for the actual landing clearance.");
      return verified(optional,result("continue"));
    case "land":{
      const ok=w.plan==="tng"?/\bcleared (?:for (?:the )?)?touch and go\b/:
        w.plan==="option"?/\bcleared (?:for )?(?:the )?option\b/:
        w.plan==="low"?/\bcleared (?:for )?(?:a )?low approach\b/:
        w.plan==="stopgo"?/\bcleared (?:for )?(?:a )?stop and go\b/:/\bcleared (?:to )?land\b/;
      if(!ok.test(words)||conflict||ask||has(words,/\b(?:confirm|verify|takeoff|number two|line up|am i|are we)\b/))
        return concern("Check the landing instruction. Read back “"+clearedWords(w.plan)+"” and your runway.");
      if(w.short&&!has(words,/\bshort approach\b/))return concern("Include the short approach with your landing clearance.");
      if(w.callBase&&!circuitSide("base"))return concern("Include the "+f.side+" base turn Tower just assigned.");
      return verified(runway,result("land"));
    }
    case "go":
      return concern("Acknowledge the go-around and stay in "+f.side+" traffic.","goConfirm");
    case "exit":
      if(w.exitTurn&&(!readsExit()||has(words,f.ops?.hand==="left"?/\bright\b/:/\bleft\b/)))
        return concern("Include the assigned "+(f.ops?.hand||"right")+" exit at "+f.exit+".");
      // The Ground frequency contains digits that aren't a runway number.
      return verified({...namesExitRunway(digits)?runway:{},freq:airport.freqs.ground.freq},result("exit"));
    case "clear":{
      if(!reportsClear(words)||conflict||unsafe)
        return deny("Say you’re clear of the runway and include your location.","position");
      if(tower&&!has(words,/\b(?:fbo|f b o|ramp|parking|park)\b/))return concern("Tell Ground where you want to park.","parking");
      if(tower&&!readsExit())return concern("Tell Ground which taxiway you’re on.","position");
      return verified({...initial,...runway},result("clear"));
    }
    case "park":
      if(unsafe||conflict||has(words,/\b(?:cross|hold short)\b/))return concern("Repeat the taxi route to the ramp.");
      return verified(route([lane]),result("park"));
  }
  if(traffic&&w.question&&has(words,new RegExp("\\b"+phase+"\\b"))){
    // A position reply can also update what happens at touchdown.
    // Preserve the change when it belongs to the caller, even if the
    // other pilot only asked "where are you now?".
    if(conflict||unsafe||wrongSide||plan==="option"||plan==="conflict")
      return concern("Report your own leg, runway and one landing plan.");
    const update=stated&&plan!==w.plan&&["base","final","downwind"].includes(phase)&&ownReport(w,words).includes(phase);
    return verified({...facility,...runway},result("answer",update?{plan}:{}));
  }
  if(traffic && phase==="hold"&&has(words,/\bhold(?:ing)? short\b/))return verified({...facility,...runway},result("yield"));
  return concern(w.pending?"Listen for the controller’s reply.":"That call doesn’t match the current position or instruction. Check the situation and try again.");
}
