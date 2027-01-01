// A courtesy phrase at an edge does not change the content of a readback.
// Keep the station, identity, runway, route, numbers, and any quoted or
// conflicting words. Never strip a standalone response to an offer.
import {requestIds,requestWords} from "./request-parts.js?v=54a36a9c61";

const detailed=new Set(["via","taxiRead","switch","hold","limit","proceed","park","exit","exitCross","lineup","takeoff","land","extend","continue","follow","reportPoint","setCode","entryInstruction","vector"]);
const polite=/\b(?:understood|much appreciated|very good|appreciate it|thank you very much|good day|all right|alright|okay|roger|thank you|thanks)\b/i;
const leading=/^(?:understood|very good|all right|alright|okay|roger)(?: then)? /;
const trailing=/ (?:much appreciated|very good|appreciate it|thank you very much|good day|thank you|thanks(?: a lot)?|understood|roger|okay)$/;

function boundary(text,ids){
  const words=requestWords(text);
  const first=ids.find(x=>words.startsWith(x+" "));
  const last=ids.find(x=>words.endsWith(" "+x));
  if(first&&last)return null;
  return {pre:first?first+" ":"",post:last?" "+last:"",
    part:words.slice(first?first.length+1:0,last?-last.length-1:undefined)};
}
function courtesy(w,call){
  if(!detailed.has(w.need)||!polite.test(call)||/[?？]/.test(call))return call;
  if(/\b(?:negative|not|unable|no|uncertain|correction|cancel|if|might|why|who|they|heard|how|which|repeat|say again|did|was|dont|don['’ ]t|misunderstood|cannot|can['’ ]t)\b/i.test(call))return call;
  // Remove words only on the very outside of a detailed readback, on
  // either side of the transmitted ID. Its validity is still checked later.
  const ids=requestIds(w.cs),unwrapped=boundary(call,ids);
  if(!unwrapped)return call;
  const {pre,post,part}=unwrapped;
  const core=part.replace(leading,"").replace(trailing,"").replace(trailing,"");
  if(core===part||core.split(" ").length<3)return call;
  if(!/\b(?:runway|taxi|cleared|holding|hold|cross|via|heading|short|line up|contact|squawk|report|turn|following|extend|alpha|alfa|bravo|point)\b/.test(core))return call;
  // Preserve original punctuation, including decimal points in frequencies,
  // by shortening just the recognized courtesy tokens at these boundaries.
  const raw=[...call.matchAll(/[a-z0-9]+/gi)];
  const start=pre?pre.trim().split(" ").length:0;
  const lead=part.indexOf(core);
  const skip=lead>0?part.slice(0,lead).trim().split(" ").length:0;
  const a=raw[start+skip],b=raw[start+skip+core.split(" ").length-1];
  const postIndex=raw.length-(post?post.trim().split(" ").length:0);
  if(!a||!b||raw.length!==requestWords(call).split(" ").length)return call;
  const cut=call.slice(0,raw[start].index)+call.slice(a.index,b.index+b[0].length)+(post?", "+call.slice(raw[postIndex].index):"");
  return requestWords(cut)===pre+core+post?cut:call;
}
// Use the ordinary go-around path, including its safety checks. An offer,
// question, hypothetical or report of a different aircraft does not count.
function approach(w,call){
  if(!["final","base","downwind","around"].includes(w.own.phase)||/[?？]/.test(call)||
     !/\btak(?:ing|e) (?:it|this one) around\b/i.test(call))return call;
  let words=requestWords(call);
  if(w.station==="ctaf"){
    const field=requestWords(w.field.short);
    if(words.startsWith(field+" traffic "))words=words.slice(field.length+9);
    if(words.endsWith(" "+field))words=words.slice(0,-field.length-1);
  }else if(w.station==="tower")words=words.replace(/^(?:(?:summit(?: metro)?|liberty) )?tower /,"");
  else return call;
  const split=boundary(words,requestIds(w.cs));
  if(!split)return call;
  if(!/^(?:(?:we|i) (?:are |re |am |m )?)?taking (?:it|this one) around(?: now)?$/.test(split.part))return call;
  return call.replace(/\btaking (?:it|this one) around\b/i,"going around");
}
// Normalize only what the speaker expressed. Keep the original facility,
// aircraft, taxiway, runway, side and direction for the regular checks.
function position(w,call){
  if(/[?？]/.test(call)||/\b(?:if|unless|never|negative|cannot|unable|might|heard|said|they|other|another|he|she|asking|confirm|before|could|would|did|don['’ ]t|can['’ ]t|won['’ ]t)\b/i.test(call))return call;
  if(w.station==="tower"&&["extend","extendUp"].includes(w.need)&&
     !/\b(?:no|not|will not|wait for us|call our own|own base|who|which|are you|will you|what|missed)\b/i.test(call)){
    // In a readback of "I'll call your base", neither preposition
    // in "wait for you to call" is a runway digit. Only replace a full
    // controller-owned turn clause paired with its own extension.
    const leg=w.need==="extend"?"base":"crosswind";
    const controller=new RegExp("\\b(?:wait|waiting) for (?:you|tower) to call (?:the |our |my )?"+leg+"\\b","i");
    const controllerCall=new RegExp("\\b(?:wait|waiting) for (?:your|tower['’]s) "+leg+" call\\b","i");
    if(/\b(?:extend(?:ing)?|continu(?:e|ing) on|stay(?:ing)? on)\b/i.test(call))
      return call.replace(controller,"you will call our "+leg)
        .replace(controllerCall,"you will call our "+leg);
  }
  if(w.station==="tower"&&w.need==="continue")
    return call.replace(/\b(continu(?:e|ing)(?: (?:the )?approach)?) for (?=(?:zero|one|two|three|four|five|six|seven|eight|nine|niner|\d{1,2})\b)/i,"$1 runway ");
  if(/\bnot\b/i.test(call))return call;
  if(w.need==="hold")
    return call.replace(/\b(hold(?:ing)? short) (?:there|their) (?:at |of )?runway\b/i,"$1 of runway");
  if(w.station==="ground"&&w.need==="yieldGround"){
    // "For that one" is a reference to the conflicting traffic only
    // after an actual taxiway name, never a runway or a new restriction.
    const b=boundary(call,requestIds(w.cs));
    if(b&&/^(?:(?:we|i) (?:will |ll |are |re |m |am )?)?hold(?:ing)? short (?:at |of )?(?:taxiway )?[a-z]+ (?:for|giving way to) that one$/.test(b.part))
      return call.replace(/\bthat one\b/i,"that airplane");
  }
  if(w.station==="ground"&&w.need==="limit")
    return call.replace(/\b(?:stop|stopping) short of\b/i,"hold short of")
      .replace(/\b(via (?:[a-z]+ ){1,4})for (?=(?:zero|one|two|three|four|five|six|seven|eight|nine|niner|\d{1,2})\b)/i,"$1runway ");
  if(w.station!=="ctaf")return call;
  if(w.need==="report"&&w.own.phase==="downwind"&&
    !/\b(?:touch|and go|stop and|option|this time|after|traffic ahead|saw|following|looking|someone|somebody|guy|already|next|later|can|should)\b/i.test(call))
    call=call.replace(/\b(?:we(?:['’]re| are) )?coming in to park(?=(?:[., ]+(?:twin star|butler(?: county)?)(?: traffic)?[.! ]*)?$)/i,"full stop");
  if(w.need==="report"&&w.own.phase==="downwind")
    return call.replace(/\b((?:(?:left|right) )?downwind) at midfield for (?=(?:zero|one|two|three|four|five|six|seven|eight|nine|niner|\d{1,2})\b)/i,"midfield $1 runway ")
      .replace(/\b(?:we|i)(?:['’]ll| ll| will) (?:make a )?stop on this one\b(?! (?:and|then|or|before|if|for)\b)/i,"full stop");
  if(w.need==="final"&&w.own.phase==="final")
    return call.replace(/\bfinal now for (?=(?:zero|one|two|three|four|five|six|seven|eight|nine|niner|\d{1,2})\b)/i,"final runway ");
  // A landing described in the past is not a request for the next lap.
  if(w.need==="crosswind"&&w.own.phase==="crosswind")
    return call.replace(/\b(crosswind (?:for |runway )?(?:[a-z0-9]+ ){1,3})after (?:a |the |our )?touch[ -]and[ -]go\b/i,"$1");
  return call;
}
export function reportWording(world,text){
  if(typeof text!=="string"||text.length>430||!text.trim())return text;
  const w=world.air.atKey||world;
  if(!w.com?.onChannel||w.done||w.pending)return text;
  return courtesy(w,position(w,approach(w,text)));
}
