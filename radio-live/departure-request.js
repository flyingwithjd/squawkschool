// A pilot can describe a circuit without ever saying "closed traffic".
// The model hears only the plan. All station, identity, intersection,
// position, ATIS, runway, readiness and movement words are graded as sent.
// This has no entry point while reading back any clearance.
import {inquiry} from "./departure-queue.js?v=557c2abf23";
import {departureBearing} from "../radio/js/departure.js?v=557c2abf23";
import {requestWords as clean,requestIds,confidentChoice,pendingChoice} from "./request-parts.js?v=557c2abf23";
import {uncertainPlan} from "./current-speaker.js?v=557c2abf23";
import {supportedRequest} from "./suggest.js?v=557c2abf23";
const numeral="(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|niner)";
const taking=new RegExp("\\b(?:taking|departing|taking off (?:on|from)|taking off|entering) (?:the )?runway (?:(?:(?:zero|oh|one|two|three) )?"+numeral+"|[0-3]?\\d)\\b");
const avoid=/\b(?:go around|missed approach|cleared|clearance|enter|entering|rolling|will roll|land now|runway|taxi|cross(?:ing)?|taxiing|taxiway|hold|short|traffic in sight|line up|flight following|advisories|radar|heading [a-z]*\d|immediate|frequency|squawk|transponder|repeat|say again|stand ?by|standby|delay|ready|before we|give us|minutes?|seconds?|moments?|need more|not yet|unable|emergency|mayday|pan pan|fire|problem|trouble|failure|returning|fuel|wind check|on course|back taxi|progressive|hotel|run up|brakes)\b/;
const protectedWord=/\b(?:[a-z]*\d\w*|zero|oh|one|two|three|four|five|six|seven|eight|nine|niner|ten|hundred|thousand|feet|foot|miles?|heading|climb|maintain|departure frequency|traffic in sight|left|right|turn|upwind|downwind|crosswind|base|final|altitude|straight in|taxi|roll|runway|clear|takeoff|take off|alpha|alfa|bravo|charlie|delta|echo|foxtrot|golf|hotel|india|juliett?|kilo|lima|mike|november|oscar|papa|quebec|romeo|sierra|tango|uniform|victor|whiskey|xray|yankee|zulu)\b/;
const local=/\b(?:laps?|circuits?|patch|pattern|touch(?: and| n) go(?:es|s)?|closed(?: traffic)?|(?:left|right) traffic|trips? (?:back )?around|times around|landing practice|landings|one more landing)\b/;
const straight=/\bstraight ?(?:out|ahead)\b/;
const hazy=/\b(?:did|was that|are (?:you|they|we|the|those|there)|does|is (?:that|the|he|she|it)|how(?! about\b)|what|who|which|where|why|could (?:he|she|they|you)|possibly|thinking|probably|occasionally|yesterday|already|before(?! parking\b)|used to|we were(?! hoping for\b)|we did|we thought|usually|wanted|earlier|later|on the next|undecided|not sure|may(?! (?:i|we) )|maybe|might|weren t|it depends|if we|unless|don t know|never|alternatively|unsure|waiting for|we ll let|heard|told|said|wondering|winds?|(?:the|that|a) [a-z]+ (?:heads?|turns?|leaves|departs|plans?|wants?|says?|is)|other (?:guys?|traffic|aircraft|pilots?|airplanes?|planes?)|the (?:one|guy|airplane|plane|aircraft) (?:ahead|in front|before|behind)|they|them|their|his|him|her|she|he|anybody|anyone|somebody|someone|cherokee|archer|skyhawk|bonanza|piper|cessna|cirrus|mooney|traffic (?:ahead|going|turning|departing))\b/;
const negative=/\b(?:negative|no|not|don t|can t|won t|never|didn t|cannot|aren t|couldn t|had|anymore|finished|done with|cancel|disregard)\b/;
const revision=/\b(?:correction|instead of|rather than|in place of|scratch (?:that|the)|but now|actually make|not staying|negative on|no longer)\b/;
function split(w,text){
  let words=clean(text),after="";
  if(w.station==="ctaf"){
    const close=words.match(/ (?:twin star|butler(?: county)?)(?: traffic)?$/)?.[0];
    if(!close)return;
    after=close;words=words.slice(0,-close.length);
  }
  const list=requestIds(w.cs);
  const end=list.find(s=>words.endsWith(" "+s));
  if(end){words=words.slice(0,-end.length).trim();after=" "+end+after;}
  if(w.need==="direction"||w.need==="groundPlan"||w.need==="departure"&&w.departureCheck?.ask==="askLocal"&&!/\b(?:holding|ready|runway)\b/.test(words)){
    const station=words.match(/^(?:(?:liberty|summit(?: metro)?) )?(?:tower|ground) /)?.[0]||"";
    words=words.slice(station.length);
    const first=list.find(s=>words.startsWith(s+" "));
    if(!!end===!!first)return;
    const before=station+(first?first+" ":"");
    if(first)words=words.slice(first.length).trim();
    return {before,phrase:words,after,reply:true};
  }
  const cue=w.station==="ground"?/\b(?:request(?:ing)?(?: a)? taxi|ready to taxi)\b/:
    w.station==="tower"?/\bready (?:for departure|to go|to depart)\b/:taking;
  const start=cue.exec(words);
  if(!start)return;
  const before=words.slice(0,start.index+start[0].length)+" ";
  if(/\b(?:not|almost|unable|negative|if|said|told|heard|when|correction|before|about to|after|other|might|question|can we|thinking|will be|traffic in sight|staying|closed|northbound|southbound|eastbound|westbound)\b/.test(before))return;
  return {before,phrase:words.slice(before.length),after};
}
// Only resolve an explicit change to a different, positively stated plan.
// "Planning to depart west and do pattern work" still has two readings.
function requested(words){
  const bearing=[...new Set(departureBearing(words))];
  const circuit=local.test(words),ahead=straight.test(words);
  if(bearing.length+Number(circuit)+Number(ahead)!==1)return;
  return circuit?"closed":ahead?"straight":bearing[0];
}
function corrected(words){
  const choice=words.split(/\b(?:correction|scratch that|but now|actually make)\b/);
  if(choice.length===2&&requested(choice[0])&&!negative.test(choice[1])&&!hazy.test(choice[1]))return requested(choice[1]);
  if(choice.length!==1)return;
  const earlier=words.split(/\b(?:instead of|rather than|in place of)\b/);
  if(earlier.length===2&&requested(earlier[1])&&requested(earlier[0]))return requested(earlier[0]);
  if(/^(?:we (?:ve )?changed our minds )?instead of\b/.test(words)){
    const fresh=words.match(/\b(?:we|i) (?:ll|will|want|would|d|plan) .+$/)?.[0];
    if(fresh)return requested(fresh);
  }
  const changed=words.match(/^(?:scratch (?:the )?|(?:(?:we re|we are|i m|i am) )?not )(?:staying in the pattern|closed traffic) (.+)$/);
  if(changed&&!negative.test(changed[1])&&!hazy.test(changed[1]))return requested(changed[1]);
}
function safeClause(phrase,side){
  // Distinguish a count of circuits from a runway, route or heading.
  const count=/\b(?:one|two|three|four|five)(?: or (?:two|three|four|five))? (?=(?:more )?(?:laps?|circuits?|times|trips?|touch and go(?:es)?|landings?)\b)/g;
  const clipped=phrase.replace(count,"").replace(/\bone (?:trip|circuit) then back to the ramp\b/g,"")
    .replace(new RegExp("\\b"+side+" (?:hand )?(?=closed\\b|traffic\\b|pattern\\b|circuit\\b)","g"),"")
    .replace(/\bheading (?=(?:to (?:the )?|out (?:to the )?)?(?:north|south|east|west))/g,"")
    .replace(/\bafter takeoff\b/g,"");
  return !protectedWord.test(clipped);
}
function clarify(w,part,parse){
  const hint="Give one plan for this departure. Say “closed traffic” to stay in the pattern or give the direction you intend to leave.";
  if(w.station==="ctaf")return {issue:true,hint};
  if(!part.reply){
    // Removing an extra reported plan must never remove an actual
    // runway, intersection or any aircraft ID from a position check.
    if(!safeClause(part.phrase,w.field.side))return {issue:true,hint};
    const base=parse(part.before.trim()+part.after);
    if(base.issue)return base;
    if(base.act==="groundStart"&&!base.advised)return {...base,tip:hint};
    if(base.act==="depart"&&!base.depart)
      return {act:"departureCheck",position:true,ready:true,ask:"askLocal",choice:null,depart:null,tip:hint};
  }
  return {issue:true,reply:w.station==="tower"?"askLocal":"askPlan",hint};
}
export function departureRequest(world,text,p,parse,model,fallback){
  const w=world.air.atKey||world;
  if(!text||text.length>428||!w.free||w.pending||w.done||w.incursion||!w.com?.onChannel||w.question||
     !["hold","ramp"].includes(w.own.phase)||p.incursion||p.explainID||p.reply==="sayFull"||
     !(w.station==="ground"&&["ramp","groundPlan"].includes(w.need)||w.station==="ctaf"&&w.need==="departure"||
       w.station==="tower"&&["departure","direction"].includes(w.need)))return;
  if(w.station==="ctaf"&&(w.blocked||w.ahead))return;
  if(!p.issue&&!["groundStart","groundPlan","depart","departureCheck","more"].includes(p.act))return;
  const part=split(w,text);
  if(!part)return;
  const {before,phrase,after}=part;
  // Reporting movement now is different from stating the direction
  // of a future departure. Never remove that distinction on a towered
  // frequency, including when the local model is unavailable.
  if(w.field.tower&&/\b(?:(?:departing|taking off|leaving|going|rolling) (?:right )?now|now (?:departing|taking off|leaving|rolling)|starting (?:our |my |the )?(?:roll|takeoff)|taking (?:the )?(?:active|runway))\b/.test(phrase))return;
  // A position and readiness report can end in a question about
  // somebody else's route. Preserve each independent check but never
  // infer the student's heading from that question.
  if(w.station==="tower"&&p.act==="depart"&&p.depart&&
     /^(?:(?:was|is|will|did|does) (?:the|that|another) (?:plane|aircraft|pilot|airplane|traffic|jet|trainer)|are they)\b/.test(phrase))
    return clarify(w,part,parse);
  if(w.station==="tower"&&p.act==="depart"&&p.depart&&inquiry(phrase))return;
  // At a departure question "go around the pattern" is circuit
  // work. Preserve all genuine go-around, turn and heading commands.
  const screening=part.reply&&w.need==="direction"?
    phrase.replace(/\bgo around the (?:traffic )?pattern\b/,"work the pattern"):phrase;
  if(!phrase||phrase.length>220||avoid.test(screening))return;
  if(!local.test(phrase)&&!straight.test(phrase)&&!departureBearing(phrase).length){
    if(w.station==="tower"&&w.need==="direction"&&p.issue&&p.reply==="direction"&&
        /\b(?:local|nearby|in the area|practice area|training area|out of the area|maneuvers)\b/.test(phrase))
      return {...p,hint:"A local flight can leave the pattern. Say “closed traffic” for laps or give the direction you’ll fly away from the airport."};
    return;
  }
  if(/\b(?:straight (?:out|ahead))\b.*\b(?:then|followed by)\b/.test(phrase))return;
  if(part.reply){
    const last=w.air.lastOwn;
    if(!last||last.cut||last.offset||last===w.air.missed||last===world.air.active||last.station!==w.station||
        last.visit!=null&&last.visit!==w.com.visit||!/\.(?:askPlan|askLocal|direction|departureIntend)(?:_v?\d+)?$/.test(last.key))return;
  }
  const outboundOnly=part.reply&&w.need==="direction"&&
    /^(?:(?:we|i) (?:re |m |are |am |ll |will |want to |would like to )?)?(?:depart|departing|leave|leaving|head|heading|going|go|fly|flying)(?: out)?(?: to(?: the)?)? (?:north(?:east|west)?|south(?:east|west)?|east|west)(?:bound)? (?:no|not doing) (?:closed traffic|pattern work|circuits)(?: today| this time)?$/.test(phrase);
  const revise=revision.test(phrase)||outboundOnly;
  const patternOnly=part.reply&&/^no departure (?:just |only )?(?:the )?(?:pattern|closed traffic|pattern work)(?: please)?$/.test(phrase);
  const uncertain=pendingChoice(phrase)||hazy.test(phrase)||negative.test(phrase)&&!revise&&!patternOnly||/\bor\b/.test(phrase.replace(/\b(?:one|two|three|four) or (?:two|three|four|five)\b/g,""))||
    (text.includes("?")&&!/\b(?:can|could|may) (?:we|i)\b/.test(phrase));
  const ask=()=>clarify(w,part,parse);
  if(uncertain||!revise&&!patternOnly&&uncertainPlan(phrase))return ask();
  if(!safeClause(phrase,w.field.side))return;
  const plan=outboundOnly?requested(phrase.split(/\b(?:no|not doing)\b/)[0]):revise?corrected(phrase):requested(phrase);
  if(!plan)return revise&&negative.test(phrase)?ask():undefined;
  if(!p.issue&&!revise&&(p.advised||p.depart)===plan)return;
  if(w.station==="ctaf"&&/\b(?:can|could|please|would like|request|requesting)\b/.test(phrase))return;
  // Ordinary unambiguous bearings are extracted literally, never generated.
  // A second opinion helps with conversational circuit requests, connectors
  // interpreted as digits and explicit changes of mind.
  if(model?.inspect)model.inspect(phrase,true);
  const reply=model?.sentence===phrase?model.result?.outbound:null;
  const category=["closed","straight"].includes(plan)?plan:"outbound";
  const wait=()=>revise?ask():fallback();
  if(reply?.best==="unclear"&&confidentChoice(reply,.88,.7))return ask();
  const reinforced=part.reply&&!revise&&w.station!=="ctaf"&&!model?.result&&supportedRequest("outbound",phrase,category,reply);
  if(!reinforced&&(!confidentChoice(reply)||reply.best!==category))return wait();
  const words=plan==="closed"?"closed traffic":plan==="straight"?"straight out":plan+"bound";
  const candidate=parse(before+words+after);
  const act=w.need==="ramp"?"groundStart":w.need==="groundPlan"?"groundPlan":"depart";
  if(candidate.issue||candidate.act!==act||(candidate.advised||candidate.depart)!==plan)return wait();
  return {...candidate,tip:plan==="closed"?"I heard you want to stay in the pattern. “Closed traffic” is a concise way to say that.":
    "I heard a "+(plan==="straight"?"straight-out":plan+"bound")+" departure."};
}
