import {speakRunway,speakFreq,spellString} from "./callsign.js?v=ffd57e6a41";

import {altitudeWords} from "./altitude-coach.js?v=ffd57e6a41";
export {altitudeWords};

// A review should demonstrate the choice the pilot actually made. Some
// exercises allow more than one response to the same instruction.
export function reviewExample(step,result,cs) {
  const {hint,evalSpec}=step;
  const address=evalSpec.allowAbbrev ? cs.abbrevSpoken : cs.fullSpoken;
  if(result.progressive && step.progressiveExample)return step.progressiveExample;
  if(result.declined && evalSpec.runwayChange)return step.also;
  if(result.declined)return `Unable short approach, request normal pattern, ${address}.`;
  if(result.contact==="sighted" && step.sightedReadback)return `${step.sightedReadback}, ${address}.`;
  if(evalSpec.trafficReport==="sequence" && result.contact){
    return `${result.contact==="sighted"?"Traffic in sight":"Negative contact"}, ${address}.`;
  }
  // This also covers an isolated call where the next circuit isn't built.
  if(result.passed && result.intent && evalSpec.keywords?.some(k=>k.intent)){
    const plan={full:"full stop",tng:"touch and go",low:"low approach",stopgo:"stop and go"}[result.intent];
    if(plan)return hint.replace(/\b(?:full stop|touch and go|low approach|stop and go)\b/i,plan);
  }
  return hint;
}

// Keep altitude groups distinct from runway digits, frequencies and tail numbers.
export function spokenExample(text) {
  return String(text || "")
    .replace(/\b([1-9]\d?),(\d{3})\b/g,(_,a,b)=>altitudeWords(Number(a+b)))
    .replace(/\b(runway )?(\d{1,2})([LRC]| (?:left|right|center))?\b/gi,
      (match,prefix,n,side)=>prefix || side ? (prefix||"")+speakRunway(n+(side?.trim()[0]||"")) : match);
}

// Preserve the student's wording, expanding compact notation for the pilot voice.
export function spokenPilotCall(text,cs) {
  const registration=new RegExp("\\b("+cs.type+"\\s+|November\\s+|N)?("+cs.body+"|"+cs.shortChars+")\\b","gi");
  const words=String(text).replace(/\bsquawkfield\b/gi,"Squawk Field").replace(registration,(match,prefix,id,offset,call)=>{
    // A short registration can also be a runway. Preserve the explicit label.
    if(!prefix && /\b(?:runway|rwy)\s+$/i.test(call.slice(0,offset)))return match;
    // An unqualified number can be a runway, altitude or code.
    if(!prefix && !/[a-z]/i.test(id))return match;
    return (prefix?.toUpperCase()==="N"?"November ":prefix||"")+spellString(id);
  })
    .replace(/\b(1\d{2}\.\d{1,3})\b/g,f=>speakFreq(f))
    .replace(/\b(squawk|heading)\s+(\d{3,4})\b/gi,(_,label,n)=>label+" "+spellString(n))
    .replace(/\b([1-9]\d{1,2}[05]0)\b/g,n=>altitudeWords(+n))
    .replace(/\bpassing (\d00)\b/gi,(_,n)=>"passing "+altitudeWords(+n))
    .replace(/\b(rwy|runway)\s*([0-3]?\d[LRC]?)\b/gi,"Runway $2")
    .replace(/\b(downwind|base|final|departing|hold short of) (\d{1,2})\b(?! miles?|\s+(?:left|right|center)\b)/gi,
      (_,leg,n)=>leg+" "+speakRunway(n));
  return spokenExample(words).replace(/\b(6|8|10|12|25)(?= miles?\b)/gi,
    n=>({6:"six",8:"eight",10:"ten",12:"twelve",25:"twenty five"})[n]);
}
