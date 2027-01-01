import {evaluateTransmission} from "../radio/js/evaluator.js?v=54a36a9c61";
import {pilotPhrases} from "../radio/js/pilot-meaning.js?v=54a36a9c61";

// A direction can qualify a present runway entry. By itself even a
// complete departure plan is not evidence that the pilot is moving.
const bearing="(?:(?:north|south)?(?:east|west)|north|south)";
const course="(?:straight (?:out|ahead)|"+bearing+"bound)";
const entryWithPlan=new RegExp("^(?:taking|entering|departing) runway (?:"+
  "(?:for )?(?:a )?"+course+" departure|"+course+"|(?:for departure )?to (?:the )?"+bearing+")$");

// The caller owns the position, clearance and channel checks. Both
// movement detectors validate identity and the named runway first.
function movementReply(w,text,voice,requireID){
  if(typeof text!=="string"||!text.trim()||/[?？]|\b(?:correction|disregard|aircraftid|negative|not|unable|request|confirm|verify)\b/i.test(text))return false;
  // Only the old "position and hold" readback has an entry meaning.
  // Leave every other hold (including a second instruction) disqualifying.
  if(/\bhold(?:ing)?\b/i.test(text.replace(/\bposition and hold\b/gi,"")))return false;
  const grade=evaluateTransmission(text,{callsign:true},{
    callsign:w.cs,airport:w.airport,weather:w.weather,liveID:true,voice,
    includeBody:true,abbrevAllowed:w.air.short
  });
  // The evaluator replaces only our own registration with aircraftid.
  // A bare "rolling" can be a direct reply. An unrecognized aircraft's
  // words stay in the sentence and cannot match the movement grammar.
  const spoken=pilotPhrases(grade.digits||"");
  if(!spoken)return false;
  const identified=/\baircraftid\b/.test(spoken);
  if(requireID&&(!grade.passed||!identified))return false;
  if(!grade.passed&&(identified||grade.missingCritical.length!==1))return false;
  const f=w.field,station=f.short.toLowerCase()+" tower ";
  let line=spoken.startsWith(station)?spoken.slice(station.length):spoken.replace(/^tower /,"");
  line=line.replace(/^(?:roger|affirmative) /,"").replace(/ (?:over|sir)$/,"");
  if(line.startsWith("aircraftid "))line=line.replace(/^aircraftid (?:is )?/,"");
  else line=line.replace(/ aircraftid$/,"");
  line=line.replace(/^(?:roger|affirmative) /,"").replace(/^(?:we (?:are|re)|i (?:am|m)) /,"");

  // Keep every spoken runway and entry point bound to this aircraft's
  // actual hold. The live evaluator normalizes "one four right" to
  // "14 right" (or "14r"). Never infer a missing side from the order.
  // Restore a literal "for" if numeric normalization turned it into
  // Runway Four. An actual "four" or "4" must still be checked.
  if(/\brunway\s+for\b/i.test(text))line=line.replace(/\brunway 4 /,"runway for ");
  const named=line.match(/\b(?:the )?(?:runway )?(\d{1,2}) ?(left|right|center|[lrc])?\b/);
  if(named){
    const number=String(+named[1])+(named[2]?.[0].toUpperCase()||"");
    if(number!==f.rw)return false;
    line=line.replace(named[0],"runway");
  }
  const location=line.match(/\b(?:at|from|via) (?:taxiway )?([a-z]+)\b/);
  if(location){
    if(location[1]!==f.hold.toLowerCase()&&location[1]!==f.ops?.entry?.toLowerCase())return false;
    line=line.replace(location[0],"").replace(/ +/g," ").trim();
  }
  // Require a complete self-report or an unmistakable readback.
  // Leaving extra words intact rejects conditionals, other aircraft,
  // questions, clipped corrections and unrelated mentions of movement.
  line=line.replace(/\b(?:the )?active(?: runway)?\b|\bthe runway\b/g,"runway")
    .replace(/^now /,"").replace(/ (?:now|anyway)$/,"");
  // Only after resolving an explicit runway can a second “four” be
  // the preposition before a departure plan. Never mask Runway Four.
  if(named)line=line.replace(/^((?:taking|entering|departing) runway) 4 /,"$1 for ");
  return {line,now:/\b(?:now|anyway)\b/.test(spoken)};
}

// Entering, lining up and rolling onto the runway are allowed under a
// line-up instruction. Require an explicit takeoff or takeoff roll.
export function declaresTakeoff(w,text,voice=false){
  const reply=movementReply(w,text,voice,false);
  if(!reply)return false;
  let {line}=reply;
  // Generic radio repair can turn "starting" into "standing". Recover
  // only an explicit report of starting the roll, never a position report.
  if(/\bstarting (?:(?:my|the|our) )?take ?off roll\b/i.test(text))
    line=line.replace(/^standing /,"starting ");
  line=line.replace(/^(rolling|taking off|departing) now runway$/,"$1 runway")
    .replace(/^(rolling|on the roll) for (?:takeoff|departure)(?: (?:on |from )?runway)?$/,"$1 for takeoff")
    .replace(/^(rolling|on the roll) ((?:on |down )?runway )?for departure$/,"$1 for takeoff");
  if(line==="departing")return reply.now;
  if(line.includes("cleared "))line=line.replace(new RegExp("^(?:"+w.field.side+" closed traffic) | "+w.field.side+" closed traffic$"),"");
  if(/^(?:runway )?cleared (?:to|for) (?:immediate )?takeoff(?: (?:on )?runway)?$/.test(line))return true;
  if(/^(?:runway )?(?:rolling|taking off|on the roll)(?: (?:down |on |from )?runway)?(?: for takeoff)?$/.test(line))return true;
  if(/^(?:starting|beginning|initiating) (?:(?:the|our|my) )?takeoff roll(?: on runway)?$/.test(line))return true;
  return /^departing runway$/.test(line)||line.startsWith("departing ")&&entryWithPlan.test(line);
}

export function declaresRunwayEntry(w,text,voice=false,requireID=false){
  const reply=movementReply(w,text,voice,requireID);
  if(!reply)return false;
  const {line,now}=reply;
  if(entryWithPlan.test(line))return true;
  if(/^(?:taking|entering|departing) runway (?:for (?:left |right )?closed traffic|remaining in the pattern)$/.test(line))return true;
  if(/^(?:on the roll|rolling down runway|taking off (?:on|of|from) runway)$/.test(line))return true;
  if(/^departing$/.test(line))return now;
  if(/^(?:taking|enter(?:ing)?|departing|cross(?:ing)?|cleared to (?:cross|enter)) runway(?: for (?:departure|takeoff))?$/.test(line))return true;
  if(/^(?:taxi(?:ing)?|turning|moving|pulling|rolling|going|proceeding|entering|lining up|line up) (?:out )?(?:on|onto|on to|into) runway$/.test(line))return true;
  if(/^(?:rolling|entering|crossing|taking off|lining up)(?: runway)?(?: for (?:departure|takeoff))?$/.test(line))return true;
  return /^(?:runway )?(?:cleared (?:to|for) (?:immediate )?takeoff|line up and wait|(?:taxi(?:ing)? into )?position and hold)(?: (?:on )?runway)?$/.test(line);
}
