// A local repair changes one explicitly repeated field. Work entirely from
// what was transmitted, before testing the corrected value against the flight.
// Never infer the intended side, taxiway or frequency from the assignment.
import {evaluateTransmission} from "../radio/js/evaluator.js?v=3f6b64518b";

const digit="(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|niner)";
const runway="(?:(?:(?:zero|oh|one|two|three) )?"+digit+"|[0-3]?\\d)";
const side="(?:left|right|center|[lrc])";
const designator=runway+"(?: ?"+side+")?";
const point="(?:alpha|alfa|bravo|charlie|delta|echo|foxtrot|golf|hotel|india|juliet|juliett|kilo|lima|mike|november|oscar|papa|quebec|romeo|sierra|tango|uniform|victor|whiskey|xray|yankee|zulu)";
const station="(tower|ground|departure|approach)";
const channel="(?:1[123]\\d\\.\\d{1,3}|one (?:one|two|three) "+digit+" (?:point|decimal) "+digit+"(?: "+digit+"){0,2})";
const beforeRunway=new RegExp("\\brunway ("+designator+")$");
const afterRunway=new RegExp("^(?:runway )?("+designator+")(?![a-z0-9]| (?:\\d|"+digit+"|hundred|thousand|point|decimal)\\b)");
const parallelEnd=new RegExp("\\brunway "+runway+" ?"+side+"(?: at (?:taxiway )?"+point+")?$");
const bareSide=new RegExp("^(?:runway )?"+side+"\\b");
const beforeRoute=new RegExp("\\bvia "+point+"(?: "+point+"){0,5}$");
const afterRoute=new RegExp("^(?:taxi )?via "+point+"\\b");
const beforeChannel=new RegExp("\\b"+station+" "+channel+"$");
const afterChannel=new RegExp("^(?:"+station+" )?("+channel+")(?![a-z0-9]| (?:\\d|"+digit+"|point|decimal)\\b)");
const direction=/\b(?:left|right) (base|downwind|crosswind|closed traffic|traffic)$/;
const correctedDirection=/^(?:left|right) (base|downwind|crosswind|closed traffic|traffic)\b/;

function repair(a,b){
  const rw=a.match(beforeRunway),next=b.match(afterRunway);
  if(rw&&next)return a.slice(0,rw.index)+"runway "+b.replace(/^runway /,"");
  const via=a.match(beforeRoute);
  if(via&&afterRoute.test(b))return a.slice(0,via.index)+b.replace(/^taxi /,"");
  const f=a.match(beforeChannel),change=b.match(afterChannel);
  if(f&&change&&(!change[1]||f[1]===change[1]))
    return a.slice(0,f.index)+f[1]+" "+b.replace(/^(?:tower|ground|departure|approach) /,"");
  const t=a.match(direction);
  if(t&&t[1]===b.match(correctedDirection)?.[1])return a.slice(0,t.index)+b;
}

export function pilotCorrection(w,text,voice){
  if(!/\bcorrection\b/i.test(text)||text.length>490)return;
  const line=text.toLowerCase().replace(/[,\s;]+/g," ").trim().replace(/\.$/,"");
  const halves=line.split(" correction ");
  if(halves.length!==2||/\b(?:go(?:ing)?[ -]?around|discontinuing|balked|missed approach|emergency|mayday|unable|negative|disregard|not|cancel)\b/.test(line))return;
  const [a,b]=halves;
  if(parallelEnd.test(a)&&bareSide.test(b))return {issue:true,
    hint:"Repeat the runway number and side together after “correction”."};
  const revised=repair(a,b);
  if(!revised)return;
  const ctx={airport:w.airport,callsign:w.cs,weather:w.weather,abbrevAllowed:w.air.short,voice,
    includeBody:true,liveID:w.field.tower,taxiReadback:w.station==="ground"&&w.need==="taxiRead",airborneCTAF:!w.field.tower&&w.own.p.ft>10};
  const identify=t=>evaluateTransmission(t,{callsign:true,requestRepeat:true,
    separateLimits:w.need==="taxiRead"&&!!w.surfaceRoute?.issued?.cross},ctx);
  const original=identify(text),fresh=identify(revised);
  // Corrections to the call sign itself are handled by the identity parser.
  // A missing ID can never be manufactured by editing a number.
  if(!original.passed||!fresh.passed||original.labeledID!==fresh.labeledID||
      original.earlyAbbrev!==fresh.earlyAbbrev)return;
  return {text:revised};
}
