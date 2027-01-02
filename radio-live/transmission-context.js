// A valid sequence of words can still be a question, a quotation or a
// refusal. This pass can ONLY ask for clarification. The original parser
// retains all authority, including the airplane, runway and route checks.
import {evaluateTransmission} from "../radio/js/evaluator.js?v=b64da88581";
import {uncertainReply,otherAircraft} from "./current-speaker.js?v=b64da88581";
import {speechTerms} from "./pilot-features.js?v=b64da88581";

const monitored=new Set([
  "lineup","takeoff","land","via","taxiCopy","park","taxiLimit","cross","exitCross","exit","hold","limit","proceed",
  "returnToHold","backFirst","toBay","leaveBay","turn","viaTurn","last","second","setCode","switch","tuneRadar",
  "tuneBack","vector","newHeight","resumeRadar","endRadar","directHome","afterRoute","reportPoint","willReport",
  "entryInstruction","continue","continueOne","follow","extend","reportNext","stayTower"
]);
const selfReport=new Set([
  "via","depart","takeoff","inbound","entry","report","overhead","on45","crosswind","answer",
  "final","base","clear","backTaxi","land","returnHome","enter","approach"
]);

// Keep explicit questions safe even when working without the language model.
// A plane that "we're following" is not the grammatical subject of our report.
const check=/\b(?:did you say|which (?:one|aircraft|airplane|pilot)|who (?:was|is|s)|can you (?:check|confirm|repeat|clarify|verify)|is that (?:right|correct)|could you (?:repeat|verify|confirm)|did (?:we|i) (?:hear|copy)|say (?:that )?again|was that for|is (?:that|this) for|confirm (?:that|if|whether)|are you (?:talking|speaking|calling)|what was that|checking (?:if|whether)|i thought|we thought|not (?:sure|positive|certain)|don t understand|misunderstood|say call ?sign)\b/;
const reported=/\b(?:(?:someone|somebody|anybody|anyone) (?:said|called|reported|else)|(?:they|he|she|other (?:pilot|aircraft|plane)|guy|traffic|jet|piper|cessna) (?:read back|said|called|reported|was told|were told|got|asked)|(?:the|an) (?:other (?:aircraft|pilot)|(?:guy|aircraft|airplane|plane) (?:ahead|behind)) (?:was|is|called|said)|(?:i|we) (?:heard|overheard) (?:that|another|the|someone|a|an|him|her)|supposed to (?:be|have)|(?:for|to) (?:the )?(?:other (?:aircraft|guy|plane|pilot)|(?:aircraft|plane|guy) behind (?:us|me))|for (?:somebody|someone) else)\b/;
const theirFlight=/\b(?:(?:he|she|they|the other (?:one|guy|pilot|aircraft|plane|airplane)|(?:first|second|another) (?:plane|aircraft|pilot)) (?:is |are |was |were |will be |s |re )?(?:taking|entering|landing|turning|departing|rolling|taxiing|on (?:the )?(?:final|base|downwind)|will be (?:taking|departing|turning))|is (?:there|anybody|anyone|somebody|someone)|who s|are (?:you|they)|anybody|anyone|do you see|is that (?:a|the)|that (?:was|s) (?:a|the|someone)|(?:the|that|another|a) (?:airplane|aircraft|pilot|jet|piper|cessna|cherokee|warrior|skyhawk|archer|bonanza) (?:just )?(?:is|s|was|coming|going|turning|departing|taxiing|entering|taking|crossing)|traffic (?:ahead|behind) (?:is|s|was))\b/;
const deny=/\b(?:we (?:can t|cannot|can not|won t|will not|are not|re not)|i (?:am not|m not|can t|can not|cannot|won t|will not)|unable to (?:accept|comply)|not (?:cleared|authorized|departing|taking|crossing|entering|turning|taxiing|landing|on final)|decline|refuse|can t (?:accept|comply)|won t work|not for (?:us|me))\b/;
// On CTAF the speaker may describe traffic with a position relative to
// their own airplane. "The twin we're following is turning base" belongs
// to the twin. "We're turning base following the twin" belongs to us.
// Require a subject and a verb. A spacing reference alone is harmless.
const target="(?:traffic|someone|somebody|anyone|anybody|one|guy|fellow|airplane|aircraft|plane|pilot|twin|jet|piper|cessna|cherokee|warrior|skyhawk|archer|bonanza|cirrus|diamond|mooney)";
const relative="(?:(?:ahead|in front|behind|beside|by|next to|alongside)(?: (?:of )?(?:us|me))?|"+
  "(?:that |which )?(?:we|i)(?: are| am| re| m| were| was)? (?:see|saw|watching|looking (?:at|for)|following|behind|waiting (?:for|on)|giving way to|passing|talking (?:to|about)))";
const predicate="(?:is|s|was|will be|has|just|called|reported|said|says)";
const relativeSubject=new RegExp("\\b"+target+" (?:(?:that|who) (?:is|s|was) )?"+relative+" "+predicate+"\\b");
const questionAboutTraffic=new RegExp("\\b(?:is|was|would|does|did|has) (?:that|this|your|another|the)(?: other| another| second| first)? "+target+"\\b");
function otherSubject(words){
  return relativeSubject.test(words)||questionAboutTraffic.test(words);
}
function concreteDoubt(words,ctaf){
  const statement=words
    .replace(/\b(?:we (?:re|are) |i (?:m|am) )?not in (?:any |a )?hurry\b/g," ")
    .replace(/\b(?:no (?:problem|trouble|delay)|not a problem)\b/g," ");
  return check.test(statement)||reported.test(statement)||deny.test(statement)||ctaf&&(theirFlight.test(statement)||otherSubject(statement));
}

// Some shorter calls (outside, midfield, three-mile final) never need
// language inference. Still check that the *pilot* made the statement.
// Never use this to suppress an actual go-around or an incursion.
const positionTurns=new Set([
  "groundStart","bayReady","metroTaxi","clear","outsideAck","atPoint","threeFinal","oneFinal",
  "pattern","report","extendUp","depart","exitGround","reportNext","position","inbound","parkWithTower","taxiBack"
]);
const checkInstruction=/\b(?:(?:were|where|was|are) (?:we|i|you|they) (?:told|asked|cleared|supposed|allowed|authorized|to|going to)|did you (?:ask|tell|instruct|want|need|clear|mean|assign)|(?:is|was) (?:that |this |it |the |our |a |my )?(?:squawk|code|frequency|runway|taxiway|clearance|heading|altitude|correct)|(?:have|had) (?:we|i) been (?:asked|cleared|told))\b/;
const speakingAbout=new RegExp("\\b(?:(?:the|that|another|other|your) (?:other |last )?"+target+
  " (?:you (?:are |re |were )?(?:talking|speaking|referring) (?:to|about) |you (?:see|saw|called) )?"+
  "(?:is|s|was|will be|reported) (?:now |already |back |still )?(?:ready|looking|requesting|on|at|turning|taking|departing|taxiing|inbound|landing|waiting|holding|clear|off))\\b");
const seeking=new RegExp("\\b(?:look(?:ing)? (?:out )?for|searching for|watching|keep(?:ing)? an eye on|on the lookout for|tracking|trying to find|see|saw|spotted|notice|noticed|got eyes on|listening for) (?:that |a |an |the |your |another |some )?(?:other )?"+target+
  " (?:reported |back |now |out )?(?:on |at |turning |over |approaching )?(?:the |a )?(?:(?:(?:[a-z]+|\\d+) )?mile )?(?:midfield|short final|final|base|downwind|upwind|crosswind|left downwind|right downwind|left base|right base|runway)\\b");
const ownLeg=/\b(?:we (?:are|re)|i (?:m|am)) (?:now |also )?(?:on|turning|at|over|entering|reporting|inbound)\b/;
function verifySpeaker(words,action,text){
  if(checkInstruction.test(words)||speakingAbout.test(words)||otherSubject(words))return true;
  // A controller clearance, a pilot's report of somebody else's
  // readback, and “we'll hold for that airplane” require different actions.
  if(otherAircraft(words))return true;
  // The aviation normalizer rewrites "one more time" as "say again".
  // After "we'd like to go up" that means another flight.
  if(positionTurns.has(action)&&(check.test(speechTerms(text))||reported.test(words)))return true;
  if(action==="pattern"&&/\b(?:unable|cannot|can t|can not|won t|refuse|negative|decline|not|never|why|whether|maybe|what if|if (?:we|i)|should (?:we|i)|do you (?:need|want))\b/.test(words))return true;
  // Do not let numeric normalization drop the position reference
  // between "someone on a" and "mile final" in the speaker check.
  if(!ownLeg.test(words)&&(seeking.test(words)||seeking.test(speechTerms(text))))return true;
  return action==="groundStart"&&/\b(?:before (?:we |i )?(?:ask(?:ing)?|call(?:ing)?|request(?:ing)?|taxi(?:ing)?)|not (?:yet )?ready|still (?:waiting for|getting|listening to)|(?:will|ll) (?:ask|call|request) (?:you |back )?(?:for )?taxi)\b/.test(words);
}
function ask(w,ctaf){
  if(ctaf)return {issue:true,hint:"Report your own position and intentions. To ask about another airplane, address that pilot directly."};
  const q=w.air.lastOwn;
  if(q&&q.station===w.station&&q!==w.air.missed&&!q.cut&&!q.offset&&(q.visit==null||w.com.visit===q.visit))
    return {act:"repeat",slow:false,tip:"Check who the instruction was for. Read it back only if it applies to you."};
  return {issue:true,hint:"Ask the controller to confirm the instruction and call sign before proceeding."};
}

// A pilot can quote the entire clearance inside a question or a report
// that it was missed. Retain the live clearance and ask for a new readback.
function doubtsClearance(words){
  return /\b(?:misunderstood|misread|permission denied|(?:couldn t|could not|didn t|did not|never) (?:copy|catch|hear|get|receive|understand|confirm|heard|got|received|copied)|(?:i|we) (?:couldn t|didn t|won t) (?:cross|hold|take|fly|turn|land|taxi|climb|line up|maintain|runway|cleared))\b/.test(words)||
    /\b(?:(?:we|i) (?:want|request|need|would like)|request(?:ing)?) (?:permission (?:for|to) |to be )?(?:runway \w+(?: \w+)? (?:left |right |center )?)?cleared (?:to land|for takeoff|for the option)\b/.test(words);
}

export function reviewAction(world,text,voice,p,model){
  const w=world.air.atKey||world;
  const ctaf=w.station==="ctaf";
  const ordinary=(ctaf?selfReport:monitored).has(p.act);
  if(!text||text.length>490||p.issue||p.incursion||!w.com?.onChannel||w.done||w.pending||
      !(ordinary||positionTurns.has(p.act)))return p;
  const ctx={airport:w.airport,callsign:w.cs,weather:w.weather,abbrevAllowed:w.air.short,voice,includeBody:true,
    liveID:!ctaf,surfaceTurn:false,taxiReadback:w.station==="ground"&&w.need==="taxiRead",airborneCTAF:ctaf&&w.own.p.ft>10};
  const {spoken}=evaluateTransmission(text,{callsign:true,requestRepeat:true},ctx);
  // Removing the digits in “behind the Mooney 4362S on final”
  // otherwise leaves “the Mooney s on final”, a different subject.
  const words=speechTerms(ctaf?(spoken||"").replace(/\b(n?\d{2,4})s\b/g,"$1 sierra"):spoken||"");
  if(!words)return p;
  if(ordinary&&!ctaf&&doubtsClearance(words)){
    const repeat=ask(w,false);
    if(repeat.act==="repeat")repeat.tip="Listen for your call sign and read back the instruction when you’re sure.";
    return repeat;
  }
  if(verifySpeaker(words,p.act,text))return ask(w,ctaf);
  if(!ordinary||p.understood)return p;
  // A second type after the validated callsign describes another
  // airplane, even if recognition dropped the article ("a Skyhawk").
  if(ctaf&&/\baircraftid (?:(?:a|the|that|another|our|other|second) )?(?:skyhawk|cherokee|cessna|archer|warrior|bonanza|cirrus|piper|mooney|diamond|airplane|aircraft|plane) (?:is|was|s|just|on|turning|taking|departing|taxiing|entering)\b/.test(spoken))
    return ask(w,true);
  // The beginning of “are we holding short?” may have clipped out.
  // Never turn an incomplete question into compliance with a hold.
  if(p.act==="hold"&&/\b(?:we|i) holding short\b/.test(words))return ask(w,ctaf);
  if(concreteDoubt(words,ctaf))return ask(w,ctaf);
  // An independently parsed question about the departure queue can
  // accompany a complete hold-short readback. It can't authorize entry.
  if(p.act==="hold"&&p.inquiry)return p;
  if(text.includes("?"))return ask(w,ctaf);
  // "The first airplane will" and "first aircraft we'll" can sound
  // the same. Require an unambiguous ownship report before moving.
  if(ctaf&&/\b(?:first|second|another|other|that) (?:airplane|aircraft|plane|pilot) (?:we ll|we re|ill|well) (?:be )?(?:taking|entering|departing|landing|crossing|turning)\b/.test(words))
    return ask(w,true);
  if(uncertainReply(words,p.act==="taxiCopy"&&p.progressive))return ask(w,ctaf);
  if(!model||words.split(" ").length<3)return p;
  // "Skyhawk ... is turning base" loses its subject when the verified
  // registration is removed for the language service. Preserve the
  // subject only when it actually occurs there. "Is anyone on base?"
  // and reports about other pilots must stay questions or reports.
  const subject=ctaf&&words.startsWith("is ")&&/\baircraftid is\b/.test(spoken)
    ?speechTerms(spoken.replace(/\baircraftid is\b/,"we are")):words;
  if(model.inspect)model.inspect(subject,true);
  const result=model.sentence===subject?model.result?.turn:null;
  // An unrelated model answer, a late arrival and an invalid probability
  // leave the rule decision untouched. Scores never complete a readback.
  if(result&&Number.isFinite(result.current)&&result.current>=0&&result.current<.1&&
     ["checking","reported","withhold"].includes(result.best))return ask(w,ctaf);
  return p;
}
