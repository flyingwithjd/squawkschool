// A routine answer to an addressed question is different from a first
// call, a clearance or a readback. Do not infer a single character of the
// registration, or grant permission to use the last three.
import {spellString,canAbbreviate} from "../radio/js/callsign.js?v=54a36a9c61";
import {departureCheck} from "../radio/js/frequency-pilot.js?v=54a36a9c61";

const questions=new Set(["bayQuery","bayConfirm","radarOffer","sequenceReady","immediate",
  "shortQuestion","fullQuestion","orbitQuestion","vectorReady"]);
const clean=t=>t.toLowerCase().replace(/[.,!]+/g," ").replace(/\s+/g," ").trim();
// Preserve the original transcript and require the exact, complete tail.
// Only the help-only result of the ordinary parser can be used.
export function taxiAssistance(w,text){
  if(!w.contact||w.station!=="ground"||w.need!=="taxiRead"||w.pending||!w.com.onChannel||
     w.air.missed||!w.air.lastOwn||w.air.lastOwn.station!=="ground"||!w.air.canShort||
     !canAbbreviate(w.cs,Array.from(w.planes.values(),a=>a.actor)))return;
  const raw=clean(text),tail=spellString(w.cs.body).toLowerCase();
  if(!raw.endsWith(" "+tail))return;
  const first=raw.slice(0,-tail.length).trim();
  if(!/\b(?:please|progressive|instructions|directions|taxi|time|turn|through|route)$/.test(first))return;
  return first+", "+w.cs.fullSpoken;
}
// The recognizer occasionally splits “seventy” into “seven day”.
// Only remove that extra syllable inside a labeled, complete matching
// registration. Never edit a digit, a taxiway, or the displayed transcript.
export function spokenRegistration(text,cs){
  if(!/\bseven day\b/i.test(text))return text;
  const tail=spellString(cs.body).toLowerCase();
  const heard=tail.replace(/\bseven (?=zero|one|two|three|four|five|six|seven|eight|nine)/,"seven day ");
  if(heard===tail)return text;
  for(const label of [cs.typeLower,"november"]){
    const phrase=label+" "+heard;
    const start=text.toLowerCase().indexOf(phrase);
    if(start<0||start>0&&/\w/.test(text[start-1])||/\w/.test(text[start+phrase.length]||""))continue;
    return text.slice(0,start)+label+" "+tail+text.slice(start+phrase.length);
  }
  return text;
}
function heardQuestion(w){
  const {lastOwn}=w.air;
  return w.field.tower&&w.com.onChannel&&!w.pending&&lastOwn?.station===w.station&&
    lastOwn!==w.air.missed&&lastOwn!==w.air.active&&
    (questions.has(w.need)||w.need==="runupReady"&&w.verifyBay||departureCheck(w)?.ask==="checkReady");
}

export function shortAnswer(w,text){
  if(!heardQuestion(w))return;
  const {cs}=w,spoken=spellString(cs.body).toLowerCase();
  const requested=!w.contact&&w.repair&&w.air.received.findLast(q=>q.own&&q.station===w.station)?.key.endsWith(".sayFull");
  if(requested&&[cs.fullSpoken.toLowerCase(),"november "+spoken,cs.tailLower,cs.typeLower+" "+cs.bodyLower].includes(clean(text)))
    return {act:"identify"};
  const match=/^(negative|affirmative|affirm|yes|no|unable) (.+)$/.exec(clean(text));
  if(!match)return;
  const [,answer,rest]=match;
  // An exact spoken match always wins, including N4… registrations.
  const prep=rest!==spoken&&/^(for|four) /.exec(rest)?.[1];
  const id=prep?rest.slice(prep.length+1):rest;
  const bare=id===spoken||id===cs.bodyLower;
  const labeled=id===cs.fullSpoken.toLowerCase()||id==="november "+spoken||id===cs.tailLower;
  if(!bare&&!labeled)return;
  // A US registration has at most five characters after N. On shorter
  // unlabeled IDs a leading four might identify a different aircraft.
  if(bare&&prep&&cs.body.length<5)return;
  if(bare&&(!w.air.canShort||!canAbbreviate(cs,Array.from(w.planes.values(),a=>a.actor))))return;
  if(!w.contact&&bare){
    // An explicit identification request still needs a complete ID.
    // Explain the missing prefix instead of just echoing the controller.
    if(!requested)return;
    return {issue:true,explainID:true,hint:`I heard ${cs.body}. Include “${cs.type}”. Say “${answer}, ${cs.fullSpoken}.”`};
  }
  const tip=bare?`Use “${w.air.short?cs.abbrevSpoken:cs.fullSpoken}” to identify yourself.`:"";
  // Keep the actual answer and the entire ID for comparison between
  // recognition alternatives. Only the linking word can vary.
  return {answer,id,tip,heard:prep==="four"?text.replace(/\bfour\b/i,"for"):text};
}

export function sameAnswer(w,parsed,text,choices){
  if(parsed.issue||!choices?.length||!choices.some(t=>clean(t)!==clean(text)))return false;
  const first=shortAnswer(w,text);
  return !!first?.answer&&choices.every(t=>{
    const other=shortAnswer(w,t);
    return other?.answer===first.answer&&other.id===first.id;
  });
}
