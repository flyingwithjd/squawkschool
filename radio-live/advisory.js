// CTAF is a shared advisory frequency. A waiting pilot can ask what
// you're doing or arrange spacing. No pilot issues a runway clearance.
import {addressedTraffic,positionQuery,intention} from "../radio/js/frequency-pilot.js?v=6e8716c287";
import {localRunway} from "../radio/data/frequency-calls.js?v=6e8716c287";
import {runwayBlock} from "../radio/js/frequency-traffic.js?v=6e8716c287";
import {finalReport,downwindPoint} from "../radio/js/frequency-position.js?v=6e8716c287";
import {draw} from "./channel.js?v=6e8716c287";
import {approachMidfield} from "./routes.js?v=6e8716c287";
import {ctafContact} from "./traffic-report.js?v=6e8716c287";
import {readCtaf} from "./ctaf.js?v=6e8716c287";

const extend=/\b(?:extend(?:ing)?|make room|go long|widen(?:ing)?|continue downwind)\b/;
const no=/\b(?:unable|negative|cannot|can t|can not|not able|no|not (?:able to |going to )?(?:extend|extending|widen|make room)|won ?t|will not)\b/;
const yes=/\b(?:affirm(?:ative)?|yes|sure|can do|we can|i can|able)\b/;
const intent=/\b(?:(?:what (?:is|are|s) your |(?:say|confirm) (?:your )?)(?:landing )?(?:plans?|intentions?)|(?:are you (?:making |going to be |planning (?:on )?)?|is (?:it|that|this) )(?:a |another )?(?:full stop|touch and go|stop and go|low approach|remaining in the pattern|staying in|landing full stop))\b/;
// The recognizer sometimes transcribes “planning to” as “landing to”.
const askAround=/\b(?:(?:(?:are|can|could|will|would|did|do|have) )?you (?:be |just |on a |(?:plan|planning|landing|going|need) to )?|(?:is|was) that (?:a |you )?)go around\b/;
const askWhere=/\b(?:how many (?:nautical )?miles (?:out|away|on final)|how long is your final|how far (?:are you )?off (?:the )?runway|(?:give (?:me|us)|can (?:i|we) get) (?:a |your )?position (?:report|update)|are you (?:still )?(?:on (?:the )?(?:runway|(?:short |long )?final|base|downwind)|clear yet))\b/;
// An offer to make room is not a decision to turn later. A question
// about another pilot's path must never move this airplane.
const offerSpace=/\b(?:(?:(?:do|would|will|did|could) )?you (?:need|want|like|prefer) (?:me|us) to|(?:would|will|does) it help (?:you )?if (?:we|i)|(?:do|would) you need (?:some )?(?:room|space)|(?:do|would) you (?:want|need) (?:a |an )?(?:longer|extended) downwind)\b/;
// A pilot may offer more room without asking a literal question.
// "If you're ready we can extend" opens a conversation. "We'll extend"
// remains an announcement. Only a subsequent response changes the leg.
const couldMakeRoom=/\b(?:we|i) (?:can|could|would be happy to|(?:m|am|re|are) able to) (?:always |just |also )?(?:extend|go long|make (?:some )?room|widen|continue downwind)\b/;
const ifUseful=/\b(?:if (?:you(?: d)? (?:are |re |would )?(?:ready|need|like|prefer|want|can|could)|that (?:helps|works)|it (?:would help|helps))|(?:are|would|do|could) you (?:like|want|need|ready)|let you get out|so you can (?:depart|go|get out))\b/;
const uncertain=/\b(?:maybe|not|cannot|can t|won t|negative|no|unable|he said|she said|they said|heard|reported|thought|was told|last time|asked|did you|wondering|might|may|would have|earlier|before we|unless|another time|can (?:we|i))\b/;
function offeredRoom(w,words){
  const offer=words.match(couldMakeRoom);
  if(!offer||w.own.phase!=="downwind"||w.question||!ifUseful.test(words)||uncertain.test(words))return;
  const condition=words.match(ifUseful);
  return condition.index<offer.index?condition:offer;
}
const theirSpace=/\b(?:are you|is that you|(?:can|will|may|could|would|did|should|do) you|you (?:still )?(?=(?:extend|widen|going long)))\b/;
// "To give you room" often arrives as "two give you room". Only
// ignore it in a voluntary extension with no runway, side or other number.
function extensionFields(c){
  const stripped=c.digits.replace(/\b2 (?=give|make|let|allow|leave|help)\b/g,"to ");
  return stripped!==c.digits&&!/\b(?:\d+|runway|active|left|right)\b/.test(stripped)?{}:c.optional;
}
const directsTraffic=/\b(?:cleared (?:to|for)|clear (?:to|for) (?:takeoff|land)|(?:you (?:can|should)|go ahead(?: and)?|you re (?:clear|good) to) (?:take(?:off| the runway| it)|line up|go|roll|cross|depart|enter)|i (?:clear|approve|authorize))\b/;
const maybeSpace=/\b(?:if|might|may|maybe|would|could|should|will (?:we|i)|shall (?:we|i)|do (?:we|i)|can (?:we|i)|when|once|unless|possibly|thinking|expect|consider(?:ing)?|he|she|they|someone|another|you said|i heard|we heard|last time|earlier|before|had to|did|might need)\b/;
const on45=/\bon (?:the )?(?:45|four five|forty five)\b/;
const departureRunway=/\b(?:what|which) runway are you (?:departing|taking off)(?: from| on)?\b/;
const askRunway=/\b(?:(?:what|which) runway (?:did you say|are you (?:on|planning to (?:use|land on)|going to (?:use|land on)))|(?:what|which) are you landing on|(?:say|confirm) (?:your |the )?(?:landing )?runway|are you (?:landing (?:on )?|using )runway|is the runway clear)\b/;

// Separate the addressee from the question. “Are you on final?” by
// itself does not identify an aircraft. The channel snapshots the
// recipient when the student keys up and the reply uses its new position.
export function readPilotQuestion(w,c){
  const {words,digits,verified,facility,optional,unsafe,rolling,deny}=c;
  const around=words.match(askAround);
  if(!around&&/\bgo around\b/.test(words))return;
  const spacing=extend.test(words)||/\b(?:extended|longer) downwind\b/.test(words);
  if(spacing&&directsTraffic.test(words))
    return deny("Announce your own intentions. On CTAF, each pilot decides when it’s safe to enter the runway.");
  const offer=spacing&&(words.match(offerSpace)||offeredRoom(w,words));
  const their=spacing&&words.match(theirSpace);
  if(spacing&&!offer&&!their&&(maybeSpace.test(words)||/\b(?:you (?:were|are)|just wondering)\b/.test(words)))
    return deny("Tell traffic when you decide to extend. To ask about spacing, address a specific pilot.");
  const plans=words.match(intent);
  const question=around||offer||their||plans||words.match(askWhere)||words.match(askRunway)||words.match(departureRunway)||
    on45.test(words)&&words.match(/\b(?:say (?:your )?position|how far|where are you|which runway|what runway)\b/);
  if(!question)return;
  const address=words.slice(0,question.index).trim().replace(/\bbeech(?:craft)?\b/g,"bonanza");
  const query=positionQuery(address,digits,w.field);
  if(!query.leg&&on45.test(address))query.leg="arriving";
  if(!query.type&&!query.tail&&!query.leg||/\b(?:any|all) (?:aircraft|traffic|planes)\b/.test(words))
    return deny("Address a particular airplane. Ask by call sign, type or leg.");
  const rest=words.replace(departureRunway,"");
  if(offer&&(uncertain.test(words)||w.question))return deny("Say whether you’ll extend or stay on your normal downwind.");
  if(unsafe||rolling&&rest===words||/\b(?:clearance|taxi via|taking off|taking the runway|rolling|departing|lining up|hold short of)\b/.test(rest))
    return deny("Ask the other pilot separately from your own movement or intentions.");
  const direct=(query.type||query.tail)&&!/\b(?:traffic|tower|butler county|twin star|liberty|summit)\b/.test(words);
  const check=/\brunway \d/.test(digits)?optional:{};
  if(offer||their){
    if(/\b(?:we ll|we will|we re|i am|i ll|i will) (?:extend|extending|go long|widen|widening)\b/.test(words))
      return deny("Separate your own decision to extend from the question for the other pilot.");
    return verified({...direct?{}:facility,...check},{act:"query",...query,direct:!!direct,spacing:offer?"offer":"ask"});
  }
  return verified({...direct?{}:facility,...check},{act:plans?"askPilot":"query",...query,direct:!!direct});
}

export function readAdvisory(w,c){
  const {words,facility,verified,runway,optional,unsafe,rolling,traffic,phase,need,plan,deny,wrongSide}=c;
  if(!traffic||wrongSide)return;
  const report=ctafContact(w,c)||readCtaf(w,c);
  if(report)return report;
  if(unsafe||phase!=="downwind"||need!=="listen"||rolling)return;
  if(w.question?.kind==="space"){
    const decline=no.test(words);
    if(/\b(?:can|are|could|will|would|do|did) you\b/.test(words)||
      !decline&&(c.conflict||!extend.test(words)&&!yes.test(words)))return deny("Let the other pilot know if you’ll extend. Say “unable” if you need to continue.");
    // The number normalizer turns “won’t” into “1 t”. That is not a
    // runway reference. Retain all checks for any actual runway number.
    const check=/\bwon t\b/.test(words)&&!/\b(?:runway|\d+)\b/.test(c.digits.replace(/\b1 t\b/g,""))?{}:extensionFields(c);
    return verified({...facility,...check,declineSpacing:decline},{act:"coordinate",give:!decline});
  }
  if(w.question?.kind==="merge"){
    if(!/\bdownwind\b/.test(words)||plan==="option"||plan==="conflict")return deny("Report your current downwind leg and runway to the inbound pilot.");
    return verified({...facility,...runway},{act:"answer",plan});
  }
  if(w.question?.kind==="intent"){
    if(!plan||plan==="conflict"||plan==="option")return deny("Say whether you’re landing or staying in the pattern.");
    return verified({...facility,...optional},{act:"answer",plan});
  }
  if(extend.test(words)&&!no.test(words)&&(couldMakeRoom.test(words)||uncertain.test(words)))
    return deny("If you’re extending, announce the decision. To offer room, address the waiting pilot.");
  if(extend.test(words)&&!no.test(words))return verified({...facility,...extensionFields(c)},{act:"extendRequest"});
  if(w.reported&&/\b(?:we(?: re| are)? (?:on )?|midfield |(?:left|right) )downwind\b/.test(words)&&!plan)
    return verified({...facility,...runway},{act:"answer"});
}
export function answerAdvisory(w,p){
  if(w.field.tower)return false;
  if(p.act==="onGo"||p.act==="climbReport"){
    if(p.depart){
      w.depart=p.depart;
      if(w.onGo)w.afterTouch=p.depart;
      w.afterClimb=null;
      w.leftCall=p.depart!=="closed";
    }
    const plan=w.depart==="closed"?"staying in "+w.field.side+" traffic":
      w.depart==="straight"?"departing straight out":"departing "+w.depart+"bound";
    if(p.act==="climbReport")w.note("Departure reported","You’re off Runway "+w.field.rw+", "+plan+".");
    else w.note("On the go","You reported the touch-and-go. After the climb you’re "+plan+".");
    return true;
  }
  if(p.act==="trafficNote"){
    w.note("Traffic report","Keep watching the traffic. Your flight plan and next position report are unchanged.");
    return true;
  }
  if(p.act==="inboundUpdate"){
    if(p.plan&&p.plan!==w.plan){
      w.note("Change of plan","You announced a "+intention(p.plan)+" before joining the pattern.");
      w.plan=p.plan;
    }
    if(w.need==="reviseEntry")w.expect("listen");
    if(p.direct)approachMidfield(w);
    w.entry.closerReported=true;
    return true;
  }
  if(p.act==="query"&&p.spacing==="offer"){
    const target=addressedTraffic(p,w.planes,w.runway);
    if((!p.leg||p.leg==="hold")&&target?.phase==="hold"&&askForSpace(w,target,true)){
      w.note("Spacing question","Listen for "+target.actor.call+". Your downwind hasn’t changed. Announce your decision when you’re ready.");
      return true;
    }
    // Other traffic can report its actual position. No made-up
    // instruction from an aircraft that is no longer at the hold.
    return false;
  }
  if(p.act==="askPilot"){
    const a=addressedTraffic(p,w.planes,w.runway);
    if(!a||!["arriving","downwind","base","final","around","rollout","clear"].includes(a.phase)||!w.traffic.position(a))
      w.note("No reply","No single pilot answered. Keep looking and listening for traffic.");
    else w.note("Intentions","You asked "+a.actor.call+" about the approach. Listen for the reply.");
    return true;
  }
  if(p.act==="answer"&&p.plan&&w.question?.partial)w.reported=true;
  const patternCall=w.free&&["answer","base","final","report","plan"].includes(p.act);
  if(patternCall&&p.plan&&p.plan!=="tng")w.afterTouch=null;
  if(p.act==="answer"&&w.question?.kind==="merge"){
    const a=w.question.actor;
    w.traffic.offer(a,"","passFirst",{priority:4,life:5,
      valid:()=>a.phase==="arriving"&&a.remaining>5&&w.own.phase==="downwind"});
    return false;
  }
  if(p.act==="coordinate"){
    const a=w.question?.actor;
    w.question=null;w.expect("listen");
    const possible=p.give&&a?.phase==="hold"&&!runwayBlock(w,a,true);
    if(p.give){
      w.extra=Math.max(30,w.extra||0);
      w.note("Extended downwind","You made room on downwind. Keep watching the runway before turning base.");
      if(possible){
        a.spacingUntil=w.now+18;
        a.nextCheck=w.now+1;
      }
    }else if(a?.phase==="hold"){
      a.nextCheck=w.now+15;
      a.yielded=true;
      w.traffic.offer(a,"","stayShort",{priority:4,delay:.6,valid:()=>a.phase==="hold",life:8});
      w.note("Normal pattern","You declined to extend. "+a.actor.call+" stayed short.");
    }
    return true;
  }
  if(patternCall){
    if(p.after)w.afterTouch=p.after;
    if(p.extend){
      w.extra=Math.min((w.extra||0)+18,48);
      w.note("Longer downwind","You combined your position report with an extension for spacing.");
    }
  }
  if((p.act==="extendRequest"||p.extend)&&w.own.phase==="downwind"){
    const a=[...w.planes.values()].find(b=>b.phase==="hold"&&!b.closed&&!runwayBlock(w,b,true));
    if(a&&w.own.remaining>9){a.spacingUntil=w.now+13;a.nextCheck=w.now+.8;}
  }
  return false;
}

// A pilot holding short has a reason to ask after hearing a location
// without a plan. No new traffic is spawned. The question expires if the
// student answers first or either airplane leaves its reported position.
export function askMissingPlan(w){
  if(w.field.tower||!w.free||w.tuned!=="ctaf"||w.own.phase!=="downwind"||
     w.need!=="report"||w.own.remaining<26||w.question||w.reported)return;
  const a=[...w.planes.values()].find(a=>a.phase==="hold"&&!a.query&&!a.askedPlan);
  if(!a)return;
  const last=()=>w.air.received.findLast(q=>q.key==="pilot");
  const report=last();
  const valid=()=>w.own.phase==="downwind"&&w.need==="report"&&a.phase==="hold"&&
    !w.reported&&!w.question&&last()===report&&
    ![...w.planes.values()].some(b=>b.phase==="downwind"||b.phase==="joiningDownwind");
  if(!valid())return;
  // Reserve the one question for this hold now, so the normal spacing
  // check cannot ask the same pilot again after an intervening reply.
  a.query=true;
  w.traffic.offer(a,"","patternCheck",{priority:4,delay:1.5,life:14,
    valid:()=>!a.askedPlan&&!w.air.keyed&&valid(),
    begin:()=>{a.askedPlan=true;},
    end:()=>{
      if(!valid()||w.own.remaining<11)return;
      w.repair=null;
      w.expect("listen");
      w.questionFrom(a,"downwind","intent");
      if(w.question)w.question.partial=true;
    }});
}

export function askForSpace(w,a,asked=false){
  if(w.field.tower||!w.free||w.tuned!=="ctaf"||w.own.phase!=="downwind"||w.own.age<6||w.own.remaining<23||
    !w.reported||w.own.p.u>120||w.extra||a.closed||a.query||a.askedSpace||w.question||
    w.need!=="listen"||w.plan!=="full"||w.air.busy||runwayBlock(w,a,true)||!asked&&draw(w,"give-way",w.laps)>.55)return false;
  const valid=()=>a.phase==="hold"&&w.own.phase==="downwind"&&w.own.remaining>11&&
    w.need==="listen"&&!w.extra&&!w.question&&w.plan==="full"&&!runwayBlock(w,a,true);
  a.askedSpace=true;a.query=true;
  a.nextCheck=w.now+12;
  // The aircraft clearing the runway often has the first transmission.
  // Leave room for it, then ask only if the downwind still has time.
  w.traffic.offer(a,"","extendReady",{priority:4,life:16,valid:()=>valid()&&w.own.remaining>19,end:()=>{
    if(valid())w.questionFrom(a,"downwind","space");
  }});
  return true;
}

export function trafficCue(w,{cue,first,rw}){
  const q=w.question,side=w.field.side;
  if(!q||q.phase!==w.own.phase||w.field.tower||w.need!=="listen")return;
  const down=side+" downwind "+rw;
  if(q.phase==="downwind"&&(q.kind==="position"||q.kind==="intent")){
    const point=downwindPoint(w.frame,w.own.p);
    const where=point==="midfield"?"midfield "+down:point?down+", "+point+" the numbers":down;
    const title="Answer "+q.speaker;
    if(q.kind==="position")return cue(title,
      "Place yourself on downwind. The numbers are at the approach end of "+rw+".",
      first(where));
    return cue(title,"Tell the waiting pilot where you are and whether you’ll stay in the pattern.",
      first(where+", "+intention(w.plan)),first(where+", "+(w.plan==="full"?"touch and go":"full stop")));
  }
  if(q.kind==="space")return cue("Can you extend?","The other pilot is waiting at "+w.field.hold+". You decide whether there’s room. Keep monitoring before turning base.",
    first("we’ll extend "+down+" for traffic"),first("unable to extend, "+down+", "+intention(w.plan)));
  if(q.kind==="merge")return cue("Report to "+q.speaker,"An airplane is joining on the 45. Give your leg, runway and intentions.",
    first(down+", "+intention(w.plan)));
  if(q.phase==="final"){
    const report=finalReport(w.frame,w.own.p);
    return cue("Report your distance","Use your distance from the approach end of "+localRunway(w.field)+".",first(report+" "+rw+", "+intention(w.plan)));
  }
}
