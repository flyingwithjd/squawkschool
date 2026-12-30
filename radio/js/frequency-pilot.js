// Interpret the pilot's words against *this* aircraft, channel, clearance
// and position. No branching on a typed substring of the registration.
import {ownReport,positionMismatch,reportsAtHold,reportsClear,namesExitRunway} from "./frequency-position.js?v=352907c997";
import {evaluateTransmission,normalizeAviationText} from "./evaluator.js?v=352907c997";
import {trafficStatus,namedTraffic,landingIntent,conflictingReadback} from "./pilot-meaning.js?v=352907c997";
import {inboundRange} from "./frequency-arrivals.js?v=352907c997";
import {PHONETIC,radioPrefixes,validTail} from "./callsign.js?v=352907c997";
import {departureBearing} from "./departure.js?v=352907c997";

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
  return text.replace(/\b(for|request(?:ing)?|making|doing|flying) (?:a|another|one|two|three|four|five|six|seven|eight|nine|niner|[1-9]) (?:more )?(laps?|circuits?|touch[ -]and[ -]go(?:es|s)?)\b/gi,
    (phrase,lead,maneuver,index)=>{
      const before=text.slice(0,index).trim();
      if(/\b(?:rwy|runway|taxiway|short(?: of)?|on|at|to)$/i.test(before))return phrase;
      if(back)return /\btaxi(?:ing)? back\b/i.test(before)&&/^for$/i.test(lead)?"for another departure":phrase;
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
    .replace(/\b(?:(?:unable|cannot|can t) (?:to )?(?:land|continue (?:the )?approach)|no joy|negative contact|traffic (?:is )?(?:still )?on (?:the )?runway|runway (?:is )?(?:blocked|occupied)|(?:blocked|occupied) runway)\b/g," ");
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
  const subject=after.trim().replace(/^the /,"").match(/^(?:twin star|vision jet|\w+)/)?.[0]||"";
  if(/^(?:aircraft|plane|helicopter|traffic|november|you|them)$/.test(subject)||namedTraffic(subject,"",!f.tower)===false)return false;
  const report=before.replace(new RegExp("\\b"+f.short.toLowerCase()+"(?: metro)? (?:traffic|tower)\\b")," ")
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
// On first contact, check for a second, different introduction right
// beside it. Do not turn a position report about traffic into an ID.
const firstCall=new Set(["ramp","clear","exitGround","exitReport","departure","inbound","report","radarContact"]);
const idLabel=new RegExp("\\b(?:n ?|(?:nov|"+radioPrefixes.join("|").toLowerCase()+") )(?=[1-9])");
const registration=new RegExp(idLabel.source+"(\\d{1,5}(?:[a-z]{1,2}|(?: [a-z]\\b){0,2}))\\b","g");
const checkIn=/^(?:(?:(?:at|on) )?(?:the )?(?:north |fbo )?ramp|request(?:ing)?|taxi|ready|holding short|clear of|with|radio check|midfield|inbound|\d+ miles?|(?:leaving|passing|climbing) \d+)\b/;
function conflictingID(digits,cs){
  if(!idLabel.test(digits)||!digits.includes("aircraftid"))return false;
  const report=digits.replace(/\b(?:flight following|(?:(?:right|left) (?:closed )?|closed )traffic)\b/g," ");
  if(/\b(?:traffic|aircraft|following|follow|behind|ahead|in sight|visual|spotted|see)\b/.test(report))return false;
  // A student declaration can separate the two introductions. Ignore
  // it only for this conflict check, after grading the actual ID.
  const compact=normalizeAviationText(digits,cs).compactTokens.join(" ")
    .replace(/\b(?:(?:i (?:m|am)|we (?:re|are)) (?:a )?)?student pilot\b/g,"").replace(/ +/g," ").trim();
  for(const match of compact.matchAll(registration)){
    const before=compact.slice(0,match.index);
    let after=compact.slice(match.index+match[0].length).trim(),body=match[1].replaceAll(" ","");
    // A mixed transcript may leave two suffix letters together.
    const pair=after.match(/^([a-z]{2})\b/)?.[1];
    if(pair&&validTail(body+pair)&&!checkIn.test(after)){
      body+=pair;after=after.slice(2).trim();
    }
    if(!validTail(body)||body===cs.bodyLower)continue;
    if(/^aircraftid\b/.test(after)||before.endsWith("aircraftid ")&&(!after||checkIn.test(after)))return true;
  }
  return false;
}
// Only the pilot called by type, suffix or position may answer. A pilot
// addressed on final may have rolled onto the runway during the call.
export function positionQuery(words,digits,field){
  const withoutField=words.replaceAll(field.short.toLowerCase()+" traffic","")
    .replace(new RegExp("\\b"+field.short.toLowerCase()+"$"),"").trim();
  const type=namedTraffic(withoutField,"",false)===false;
  const match=digits.replace(/\bx ray\b/g,"xray").match(/\b(?:november |n)?(\d{2,5}) ?([a-z]{1,9})\b/);
  const letter=match&&(match[2].length===1?match[2].toUpperCase():alphabet.get(match[2]));
  const tail=letter?match[1]+letter:null;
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
  const request=body.replace(/^(?:with )?(?:information )?(?:bravo|foxtrot|hotel) /,"")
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

// Confirmation questions can contain every word of a valid readback.
// Resolve the question against the *outstanding* call before a route,
// heading or runway parser gets a chance to act on those words.
function checkingInstruction(s,text,voice,parallel,digits){
  // Spoken calls have no question mark. Identify questions in either
  // word order, even “is it three two left” without the word runway.
  const runway=/\b(?:runway|active|parallel)\b/.test(s)||/\b\d{1,2} ?(?:left|right|[lr])\b/.test(digits);
  const clearance=/\b(?:cleared|clearance|cross(?:ing)?|hold(?:ing)? short|line up|taxi via)\b/.test(s);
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
function confirmInstruction(w){
  const {need,station,own,air}=w;
  if(w.pending)return concern("Listen for the pending call before asking for confirmation.");
  if(station==="tower"){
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

export function readPilot(w,text,voice=false,interpret){
  const f=w.field,airport=w.airport,need=w.need,cs=w.cs,phase=w.own.phase;
  const tower=!!f.tower,ground=w.station==="ground",traffic=!tower;
  const ctx={airport,callsign:cs,weather:w.weather,abbrevAllowed:w.air.short,voice,includeBody:true,liveID:tower&&!!f.ops,
    surfaceTurn:!!f.ops&&(ground&&["first","last","limit","taxiBack"].includes(need)||["exit","exitOnly"].includes(need)),
    taxiReadback:ground&&need==="taxiRead",airborneCTAF:traffic&&w.own.p.ft>10};
  text=patternRequest(w,text);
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
  const question=ctx.liveID&&interpret&&!runwayInfo&&checkingInstruction(identity.spoken||"",text,voice,f.parallel,identity.digits);
  const ambiguous=identity.missingCritical?.length===1&&identity.missingCritical[0]==="Clarify conflicting instructions";
  if(!identity.passed&&!(ambiguous&&question)){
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
  // Never join the two halves of a taxi instruction across the ID.
  // “Cross 32 right, November” can omit “at”, but the taxiway and
  // the runway side must still belong to the crossing readback.
  if(ctx.taxiReadback){
    const readback=digits.replace(/\b(?:uh|um|ah|please) /g,"");
    // A final ID in “didn't copy the crossing, November …” cannot
    // split an instruction. A runway or taxiway after it still can.
    const instructions=readback.replace(/\b(crossing|hold short) aircraftid$/,"$1");
    const splitInstruction=/\b(?:hold(?:ing)? short(?: of)?|turn(?:ing)? (?:left|right)|cross(?:ing)?|at|on|onto|via|taxi ?ways?|twy|runway|rwy)(?: the)? aircraftid\b/.test(instructions);
    const afterRunway=readback.match(/\b\d{1,2}(?: ?(?:left|right|[lr]))? aircraftid (\w+)\b/)?.[1];
    if(splitInstruction||afterRunway&&(/^(?:\d+[lr]?|left|right|[a-z])$/.test(afterRunway)||alphabet.has(afterRunway)))
      return concern("Keep each taxiway or hold point with its instruction. Put your callsign before or after the readback.");
  }
  const body=current.replace(/\baircraftid\b/g," ").replace(/ +/g," ").trim();
  // In “32 left, right turnout”, left names a runway, not a turn.
  // Keep the complete words for taxi routes, and always grade the
  // unmodified runway against the original pilot transmission.
  const words=parallel&&need!=="taxiRead"&&!(ground&&w.northRamp)?body.replace(/\b(three two|one four|two three|five|32|14|23|5) (?:left|right)\b/g,"$1"):body;
  const verified=(spec,data,reply)=>{
    const checked=grade(spec);
    if(!checked.passed){
      const wrong=checked.missingCritical?.some(label=>label.startsWith("Runway")) && /\b(?:runway )?\d{1,2}\b/.test(digits);
      return concern(checked.retryHint||checked.summary||"Check the instruction and try again.",wrong&&tower&&!ground?"wrongRunway":reply);
    }
    if(checked.needsAtis)return result("getWeather");
    return data;
  };
  const runway={runway:f.rw,runwayCritical:true},optional={...runway,runwayOptional:true};
  const facility=w.station==="departure"?{facility:[airport.freqs.departure.label,"departure"]}:tower?{facility:[f.short+(ground?" Ground":" Tower"),w.station]}:
    {facility:[f.short+" traffic"],facilityCritical:true,ctafClosing:true};
  const initial=w.contact && tower ? {} : facility;
  const deny=(message,reply)=>concern(message,tower?reply:null);
  // “Make this a full stop instead of a touch and go” states *one*
  // new intent. Two unqualified choices still need clarification.
  const plan=landingIntent(words.split(/\binstead of\b/)[0]);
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
  const repeat=has(words,/\b(?:say again|repeat|speak (?:more )?slowly|say (?:it )?slower)\b/);
  const wind=has(words,/\b(?:wind(?:s)? check|check (?:the )?wind|(?:request|say|what(?: s| are)?) (?:the |current )*winds?)\b/);
  const more=has(words,/\b(?:not (?:quite )?ready|need (?:a |another |some |a little )?(?:minutes?|moments?|more time|time)|give (?:me|us) (?:a |another )?(?:minutes?|moments?)|unable(?: (?:to )?(?:depart|go|take off|accept))?$|stand ?by)\b/);
  const direction=departureBearing(words);
  const pattern=has(words,/\b(?:closed (?:traffic|pattern)|stay(?:ing)? (?:in )?(?:the )?(?:pattern|(?:left |right )?traffic)|remain(?:ing)? in (?:the )?(?:pattern|(?:left |right )?traffic)|pattern work|(?:left|right) traffic|local pattern|touch and go(?:es)?)\b/);
  const straight=has(words,/\b(?:straight (?:out|ahead)|on (?:runway )?heading|runway heading|straightout)\b/);
  const leaving=direction[0]||(straight?"straight":null);
  const depart=pattern?"closed":leaving;
  const follow=w.lead;
  const wrongSide=new RegExp("\\b"+(f.side==="right"?"left":"right")+" (?:closed |hand )?(?:traffic|downwind|base|pattern|crosswind)\\b").test(words);
  const conflict=has(words,/\b(?:not|negative|never|no|unable|cannot|don t|wont|won t|do not|cancel|can t)\b/);
  const unsafe=has(words,/\b(?:cleared|line up|entering (?:the )?runway|cross(?:ing)? (?:the )?runway)\b/);
  const ask=has(words,/\b(?:request(?:ing)?|like|can (?:we|i)|could (?:we|i)|need|change|instead|make (?:that|this)|this time|switch|amend)\b/);
  const onFinal=has(words,/\bfinal\b/);
  const rolling=has(words,/\b(?:departing|taking (?:the )?runway|rolling|on the roll|taking off|lining up)\b/);
  const stated=plan&&Object.hasOwn(planWords,plan);
  const towerDeparture=ctx.liveID&&w.station==="tower"&&["hold","lined"].includes(phase);
  const readiness=towerDeparture?words.replace(/\bready (?:to (?:copy|taxi)|for (?:taxi|instructions))\b/g,""):words;
  const split=towerDeparture&&phase==="hold"&&w.free&&need==="departure";
  const check=split&&departureCheck(w);
  const affirmative=check?.ask==="checkReady"&&confirmsReady(words);
  const ready=affirmative||has(readiness,/\b(?:ready|set for departure|run ?up complete)\b/);
  const headingRead=has(words,/\b(?:right|left) (?:turn ?out|turn)\b/);
  if(tower&&!["switch","exit","toDeparture","fromRadar","radarCode"].includes(need)){
    if(split&&has(words,f.metro?/\bliberty tower\b/:/\bsummit(?: metro)? tower\b/))
      return concern("Check the airport. You’re on "+f.short+" Tower.");
    const called=split?words:spoken;
    const named=called.match(/^(?:(?:liberty|summit(?: metro)?|squawk) )?(ground|tower|approach|departure)\b/);
    if(named&&named[1]!==w.station&&(named[1]!=="departure"||/^(?:liberty|summit(?: metro)?|squawk) departure\b/.test(called)))
      return concern("Check the active frequency. You’re on "+(ground?"Ground.":w.station==="departure"?"Departure.":"Tower."));
  }
  if(question){
    if(rolling||/\b(?:going around|taking the runway|now crossing|already crossing)\b/.test(spoken))
      return concern("Ask for confirmation separately from a report of movement.");
    return confirmInstruction(w);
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
  if(ctx.liveID&&!w.contact&&!w.pending&&firstCall.has(need)&&conflictingID(digits,cs))
    return concern("Two different registrations were heard. Use “"+cs.fullSpoken+"” or say “correction” before the correct ID.","sayFull");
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
  if(traffic && has(words,/\b(?:cleared|clearance|tower|ground control|any traffic (?:in the area )?(?:please )?advise)\b/))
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
  // A live flight can add context-specific exchanges after the normal
  // address, station, go-around and repeat checks. Preview stays pure.
  if(interpret){
    const answer=interpret(w,{words,taxiWords:body,digits,voice,grade,verified,facility,initial,optional,runway,repeatCall,
      phase,need,plan,stated,pattern,depart,direction,straight,leaving,wrongSide,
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
  if(phase==="hold" && (pattern&&leaving || new Set(direction).size>1 || straight&&direction.length || headingRead&&need!=="takeoff"&& !direction.length))
    return deny("State one plan, either closed traffic or your direction of departure.","direction");
  if(w.station==="tower"&&phase==="hold"&&!["takeoff","lineup"].includes(need)&&(unsafe||rolling))
    return deny("Remain behind the hold line. Only Tower can clear you for takeoff.","negativeTakeoff");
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
    case "yieldGround":return verified({holdTaxiway:off},result("yieldGround"),"repeatHold");
    case "released":
      return has(words,/\b(?:frequency change|good day|thanks|roger|switching|over to|so long)\b/)?result("released"):concern("Acknowledge the frequency change.");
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
        const position=atHold||!!check?.position,available=ready||!!check?.ready;
        // A complete yes/no reply contains no runway. In particular
        // the “to” in “good to go” is not a report of Runway Two.
        const spec=affirmative?{}:{...initial,...(check?.position||!atHold?optional:runway),departurePoint:f.ops.entry};
        const plan=depart||check?.depart||null;
        if(position&&available)return verified(spec,result("depart",{depart:plan}));
        if(atHold||ready)return verified(spec,result("departureCheck",{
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
      if(need==="extendUp"&&(!has(words,/\bextend(?:ing)? upwind\b/)||has(words,/\b(?:we|i) (?:will |ll )?call\b/)))return concern("Read back the upwind extension. Tower will call your turn.");
      if(need!=="extendUp"&&!has(words,/\b(?:report|call|midfield|downwind)\b/))return concern("Acknowledge the request to report midfield.");
      return verified(optional,result("pattern"));
    }
    case "report":case "base":case "final":case "crosswind":case "leaving":{
      const leg=need==="report"?"downwind":need;
      const patternCall=need==="leaving"?has(words,/\b(?:departing|leaving|exiting|clear of)\b/):
        new RegExp("\\b"+leg+"\\b").test(ownReport(w,words));
      const notEstablished=has(words,/\b(?:not (?:yet |on |on (?:the )?)?(?:midfield |left |right )*(?:downwind|crosswind|base|final)|negative (?:left |right )?(?:downwind|crosswind|base|final)|(?:will |please |request(?:ing)? (?:to )?|inbound to |like to |plan to )(?:enter|join|turn|make)|inbound for (?:the )?(?:left |right )?(?:downwind|base))\b/);
      if(!patternCall || notEstablished ||
         has(words,/\b(?:cleared|will report|call you|planning (?:to|on) (?:turning|joining)|not yet)\b/))
        return deny("Report your present position. You’re "+(need==="leaving"?"leaving the pattern.":"on "+leg+"."),"position");
      if(need==="report"&&has(words,/\b(?:entering|joining|for|approaching) (?:the )?(?:midfield |left |right )*downwind\b/))
        return deny("You’re already on downwind. Give your current leg and runway.","position");
      if(!tower&&plan==="option")return concern("Choose a full stop or touch and go so traffic knows what to expect.");
      if(need==="leaving" && (!leaving || leaving!==w.depart))return concern("Include your actual direction of departure.");
      if(need==="report"&&!tower&&!stated)return concern("Tell traffic whether you’re making a full stop or touch and go.");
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
      if(!has(words,/\b(?:extend(?:ing)?|continue(?: on)?) (?:(?:left|right) )?downwind\b/) ||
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
  if(traffic&&w.question&&has(words,new RegExp("\\b"+phase+"\\b")))return verified({...facility,...runway},result("answer"));
  if(traffic && phase==="hold"&&has(words,/\bhold(?:ing)? short\b/))return verified({...facility,...runway},result("yield"));
  return concern(w.pending?"Listen for the controller’s reply.":"That call doesn’t match the current position or instruction. Check the situation and try again.");
}
