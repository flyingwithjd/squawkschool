import {speakRunway,speakFreq,spellString} from "./callsign.js?v=be8af2f9b2";

import {altitudeWords} from "./altitude-coach.js?v=be8af2f9b2";
export {altitudeWords};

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
