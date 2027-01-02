// Tower can ask for an item missing from a first arrival call. Nothing
// here can authorize entry, a pattern leg, or landing. Even a good answer
// is just an inbound report to which Tower still has to respond.
import {inboundRange} from "../radio/js/frequency-arrivals.js?v=b64da88581";
import {altitudeWords} from "../radio/js/altitude-coach.js?v=b64da88581";
import {DIGITS_WORD} from "../radio/js/callsign.js?v=b64da88581";

const bearing=String.raw`(?:(?:north|south)(?: ?(?:east|west))?|east|west)`;
const location=new RegExp("\\b\\d{1,2} miles? "+bearing+"\\b","g");
const level=/\b(?:at )?\d{4}(?: feet)?\b/g;
const intention=/(?:inbound )?(?:(?:for |to |request(?:ing)? )(?:a |the )?)?(?:full stop(?: landing)?|touch and go|land(?:ing)?|the option|option)/;
const reportOnly=new RegExp("^(?:we re |we are |currently |at )?\\d{1,2} miles? "+bearing+"(?: of (?:the )?(?:field|airport))?$");
const altitudeOnly=/^(?:we re |we are |currently )?(?:at |level at |altitude )?\d{4}(?: feet)?$/;
const intentOnly=new RegExp("^"+intention.source+"$");
const risky=/\b(?:traffic|above|below|joining|cross|cleared|clearance|instead|transition|runway|heading|changing|squawk|report|call|requesting flight following|overhead|negative|hold|turn|base|final|downwind|approach|climb(?:ing)?|descend(?:ing)?|depart(?:ing)?|into|up to|going|after|or|before|first|other|they|he|she|reposition|option and)\b/;
const trim=text=>text.replace(/ +/g," ").trim();
const distance=w=>(inboundRange(w)===10?"Ten":DIGITS_WORD[inboundRange(w)]||String(inboundRange(w)))+" miles "+w.entry.sector;
const altitude=w=>altitudeWords(w.own.p.ft);
const example=(w,part)=>({
  inboundPosition:distance(w),inboundLevel:altitude(w),inboundPlan:"Inbound full stop",
  inboundBoth:distance(w)+", "+altitude(w),inboundLevelPlan:altitude(w)+", inbound full stop"
})[part];
export function inboundExample(w,focus){
  if(w.need==="inbound"&&w.entry&&focus.part.startsWith("inbound"))return example(w,focus.part);
}

export function arrivalCheck(w,body,p,r,addressed,check){
  if(!w.field.tower||w.station!=="tower"||w.own.phase!=="inbound"||!w.entry||w.transition||
      !addressed||!body||risky.test(body)||w.own.p.ft!==2500)return;
  if(r?.contact&&r.sector===w.entry.sector){
    const single=r.part==="inboundPosition"?reportOnly.test(body):
      r.part==="inboundLevel"?altitudeOnly.test(body):r.part==="inboundPlan"?intentOnly.test(body):false;
    const both=r.part==="inboundBoth"&&locationCount(body)===1&&altitudeOnly.test(trim(body.replace(location," ")));
    const plan=r.part==="inboundLevelPlan"&&intentOnly.test(trim(body.replace(level," ")))&&altitudeOnly.test(trim(body.replace(intention," ")));
    if(single||both||plan){
      const ok=check(body+" "+r.keep,r.fix);
      if(ok)return ok;
      return {issue:true,reply:r.reply,hint:"Check your current position and the item Tower asked for. "+r.detail,focus:r};
    }
  }
  if(!["position","intent"].includes(p.reply))return;
  const count=locationCount(body),levels=[...body.matchAll(level)];
  if(count>1||levels.length>1||/\d/.test(body.replace(location,"").replace(level,"")))return;
  const known=trim(body.replace(location," ").replace(level," "));
  const plan=intention.test(known);
  const withoutPosition=trim(body.replace(location," "));
  const withoutLevel=trim(body.replace(level," "));
  const protect=words=>new RegExp("\\b(?:miles?|"+bearing+"|feet|thousand|hundred)\\b").test(words);
  if(protect(known))return;
  function ask(part,keep,reply,title,detail,keepPosition=false){
    const sample=example(w,part);
    // Used only to separate a missing item from a contradictory report.
    // Never use the hypothetical answer in a subsequent call.
    if(!keep||!check(sample+" "+keep))return;
    const focus={contact:true,addressed,part,keep,reply,title,detail,sector:w.entry.sector,
      fix:keepPosition?{...w.own.p}:null};
    return {issue:true,reply,hint:detail,focus};
  }
  if(count&&plan){
    const q=ask("inboundLevel",withoutLevel,"readHeight","Report your altitude",
      "Tower heard the position and plan. Give your present altitude and call sign.",true);
    if(q)return q;
  }
  if(levels.length&&plan){
    const q=ask("inboundPosition",withoutPosition,"readDistance","Locate yourself",
      "Report your distance and direction from the airport together, then your call sign.");
    if(q)return q;
  }
  if(!count&&!levels.length&&plan)return ask("inboundBoth",body,"readLocationHeight",
    "Give your position and altitude","Tower heard your plan. Report distance, direction, altitude and call sign.");
  if(count&&!plan&&p.reply==="intent"){
    if(levels.length)return ask("inboundPlan",body,"sayApproach","State your intentions",
      "Tell Tower if you want a full stop or a touch and go. Include your call sign.",true);
    return ask("inboundLevelPlan",body,"readHeightPlan","Add your altitude and plan",
      "Tower has your position. Give your altitude, landing plan and call sign.",true);
  }
}
function locationCount(body){return [...body.matchAll(location)].length;}
