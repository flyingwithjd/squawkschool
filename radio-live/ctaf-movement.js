import {straightThen} from "../radio/js/departure.js?v=54a36a9c61";
import {evaluateTransmission} from "../radio/js/evaluator.js?v=54a36a9c61";
import {pilotPhrases} from "../radio/js/pilot-meaning.js?v=54a36a9c61";

const bearing="(?:(?:north|south)?(?:east|west)|north|south)";
const course="(?:straight ?out|straight ahead|runway heading|"+bearing+"(?:bound)?)";
const outbound=new RegExp("^(?:"+course+"(?: departure)?|(?:(?:heading|(?:left|right) turn ?out) )?to (?:the )?"+bearing+"|(?:left|right) turn ?out)$");

// Only consume an actual departure plan. A mention of another airplane,
// a conditional, or a second runway must not be discarded as a suffix.
function departurePlan(f,line){
  line=line.replace(/^(?:and |with )?(?:for |on )?(?:a |the )?/,"");
  if(/^(?:departure|takeoff)$/.test(line))return true;
  line=line.replace(/^(?:departure|departing|takeoff) /,"");
  if(outbound.test(line)||/^(?:straight ?out|straight ahead|runway heading)\b/.test(line)&&straightThen(line))return true;
  line=line.replace(/^(?:staying|remaining) in (?:the )?/,"");
  const pattern=line.match(/^(?:(left|right) )?(?:closed traffic|traffic pattern|(?:closed )?pattern(?: work)?|touch and go)$/);
  if(pattern)return !pattern[1]||pattern[1]===f.side;
  return line===f.side+" traffic"||line===f.side+" traffic touch and go"||line===f.side+" crosswind";
}

function movement(f,line){
  const now=/\bnow\b/.test(line);
  line=line.replace(/^now /,"").replace(/ now$/,"");
  line=line.replace(/^(?:starting|beginning|initiating) (?:(?:my|the|our) )?takeoff roll\b/,"rolling");
  // Unlike a reply to a controller, “entering” alone could refer to
  // the pattern. Require runway context unless the roll is explicit.
  if(/^(?:rolling|taking off|on the roll)(?: for takeoff)?$/.test(line))return true;
  if(line==="departing")return now;
  const verb=line.match(/^(taking off|taking|departing|crossing|entering|rolling|on the roll|lining up|taxiing into position|(?:taxiing|turning|moving|pulling|going) (?:out )?(?:onto|on to|into)) /);
  if(!verb)return false;
  line=line.slice(verb[0].length).replace(/^now /,"");
  if(/^(?:taking off|departing)$/.test(verb[1]))line=line.replace(/^(?:of|from) /,"");
  if(/^(?:rolling|on the roll)$/.test(verb[1]))line=line.replace(/^down /,"");
  line=line.replace(/^(?:on|onto|on to|into) /,"");
  const target=line.match(/^(?:(?:the )?(?:active runway|runway|active)\b *)?(\d+)?(?= |$)/);
  if(!target?.[0]||target[1]&&String(+target[1])!==f.rw)return false;
  line=line.slice(target[0].length).trim();
  if(!line)return true;
  return verb[1]!=="crossing"&&departurePlan(f,line);
}

// Decide what the speaker announced, independently of whether the strip
// is occupied. No controller addressed us on CTAF, so require our own
// registration, including an allowed short form, even for “rolling”.
export function declaresCtafEntry(w,text,voice=false){
  const f=w.field;
  if(f.tower||typeof text!=="string"||!text.trim()||/[?？]|\b(?:aircraftid|correction|disregard|negative|not|unable|request|confirm|verify|hold|holding|ready|after|when|once|waiting)\b/i.test(text))return false;
  const grade=evaluateTransmission(text,{callsign:true},{
    callsign:w.cs,airport:w.airport,weather:w.weather,liveID:true,voice,
    includeBody:true,abbrevAllowed:w.air.short
  });
  if(!grade.passed||!grade.digits)return false;
  const name=f.short.toLowerCase()+"(?: airport)?(?: traffic)?";
  let line=pilotPhrases(grade.digits).replace(new RegExp("^"+name+" "),"").replace(new RegExp(" "+name+"$"),"");
  if(line.startsWith("aircraftid "))line=line.replace(/^aircraftid (?:is )?/,"");
  else if(line.endsWith(" aircraftid"))line=line.replace(/ aircraftid$/,"");
  else return false;
  line=line.replace(/^(?:we (?:are|re)|i (?:am|m)) /,"");
  // Preserve literal Runway Four and wrong taxiway identifiers. The
  // speech normalizer already handles “one two four straight out”.
  if(/\brunway\s+for\b/i.test(text))line=line.replace(/\brunway 4 /,"runway for ");
  if(/\bstarting (?:(?:my|the|our) )?take ?off roll\b/i.test(text))line=line.replace(/^standing /,"starting ");
  const at=line.match(/\b(?:at|from|via) (?:taxiway )?(?:alpha|alfa|a) ?(\d+)\b/);
  if(at){
    if("A"+at[1]!==f.ops?.entry)return false;
    line=line.replace(at[0],"").replace(/ +/g," ").trim();
  }
  return movement(f,line);
}
