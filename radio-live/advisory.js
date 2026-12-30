// CTAF is a shared advisory frequency. A waiting pilot can ask what
// you're doing or arrange spacing. No pilot issues a runway clearance.
import {addressedTraffic,positionQuery,intention} from "../radio/js/frequency-pilot.js?v=352907c997";
import {localRunway} from "../radio/data/frequency-calls.js?v=352907c997";
import {runwayBlock} from "../radio/js/frequency-traffic.js?v=352907c997";
import {finalReport,downwindPoint} from "../radio/js/frequency-position.js?v=352907c997";
import {draw} from "./channel.js?v=352907c997";
import {approachMidfield} from "./routes.js?v=352907c997";
import {readCtaf} from "./ctaf.js?v=352907c997";

const extend=/\b(?:extend(?:ing)?|make room|go long|widen(?:ing)?|continue downwind)\b/;
const no=/\b(?:unable|negative|cannot|can t|can not|not able|no|not (?:able to |going to )?(?:extend|extending|widen|make room)|won ?t|will not)\b/;
const yes=/\b(?:affirm(?:ative)?|yes|sure|can do|we can|i can|able)\b/;
const intent=/\b(?:(?:what (?:is|are|s) your |(?:say|confirm) (?:your )?)(?:landing )?(?:plans?|intentions?)|(?:are you (?:making |going to be |planning (?:on )?)?|is (?:it|that|this) )(?:a |another )?(?:full stop|touch and go|stop and go|low approach|remaining in the pattern|staying in|landing full stop))\b/;
// The recognizer sometimes transcribes “planning to” as “landing to”.
const askAround=/\b(?:(?:(?:are|can|could|will|would|did|do|have) )?you (?:be |just |on a |(?:plan|planning|landing|going|need) to )?|(?:is|was) that (?:a |you )?)go around\b/;
const askWhere=/\b(?:how many (?:nautical )?miles (?:out|away|on final)|how long is your final|how far (?:are you )?off (?:the )?runway|(?:give (?:me|us)|can (?:i|we) get) (?:a |your )?position (?:report|update)|are you (?:still )?(?:on (?:the )?(?:runway|(?:short |long )?final|base|downwind)|clear yet))\b/;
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
  const plans=words.match(intent);
  const question=around||plans||words.match(askWhere)||words.match(askRunway)||words.match(departureRunway)||
    on45.test(words)&&words.match(/\b(?:say (?:your )?position|how far|where are you|which runway|what runway)\b/);
  if(!question)return;
  const address=words.slice(0,question.index).trim();
  const query=positionQuery(address,digits,w.field);
  if(!query.leg&&on45.test(address))query.leg="arriving";
  if(!query.type&&!query.tail&&!query.leg||/\b(?:any|all) (?:aircraft|traffic|planes)\b/.test(words))
    return deny("Address a particular airplane. Ask by call sign, type or leg.");
  const rest=words.replace(departureRunway,"");
  if(unsafe||rolling&&rest===words||/\b(?:clearance|taxi via|taking off|taking the runway|rolling|departing|lining up|hold short of)\b/.test(rest))
    return deny("Ask the other pilot separately from your own movement or intentions.");
  const direct=(query.type||query.tail)&&!/\b(?:traffic|tower|butler county|twin star|liberty|summit)\b/.test(words);
  const check=/\brunway \d/.test(digits)?optional:{};
  return verified({...direct?{}:facility,...check},{act:plans?"askPilot":"query",...query,direct:!!direct});
}

export function readAdvisory(w,c){
  const {words,facility,verified,runway,optional,unsafe,rolling,traffic,phase,need,plan,deny,wrongSide}=c;
  if(!traffic||wrongSide)return;
  const report=readCtaf(w,c);
  if(report)return report;
  if(unsafe||phase!=="downwind"||need!=="listen"||rolling)return;
  if(w.question?.kind==="space"){
    const decline=no.test(words);
    if(/\b(?:can|are|could|will|would|do|did) you\b/.test(words)||
      !decline&&(c.conflict||!extend.test(words)&&!yes.test(words)))return deny("Let the other pilot know if you’ll extend. Say “unable” if you need to continue.");
    // The number normalizer turns “won’t” into “1 t”. That is not a
    // runway reference. Retain all checks for any actual runway number.
    const check=/\bwon t\b/.test(words)&&!/\b(?:runway|\d+)\b/.test(c.digits.replace(/\b1 t\b/g,""))?{}:optional;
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
  if(extend.test(words)&&!no.test(words))return verified({...facility,...optional},{act:"extendRequest"});
  if(w.reported&&/\b(?:we(?: re| are)? (?:on )?|midfield |(?:left|right) )downwind\b/.test(words)&&!plan)
    return verified({...facility,...runway},{act:"answer"});
}
export function answerAdvisory(w,p){
  if(w.field.tower)return false;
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
  if(p.act==="askPilot"){
    const a=addressedTraffic(p,w.planes,w.runway);
    if(!a||!["arriving","downwind","base","final","around","rollout","clear"].includes(a.phase)||!w.traffic.position(a))
      w.note("No reply","No single pilot answered. Keep looking and listening for traffic.");
    else w.note("Intentions","You asked "+a.actor.call+" about the approach. Listen for the reply.");
    return true;
  }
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

export function askForSpace(w,a){
  if(w.field.tower||!w.free||w.tuned!=="ctaf"||w.own.phase!=="downwind"||w.own.age<6||w.own.remaining<23||
    !w.reported||w.own.p.u>120||w.extra||a.closed||a.query||a.askedSpace||w.question||
    w.need!=="listen"||w.plan!=="full"||w.air.busy||runwayBlock(w,a,true)||draw(w,"give-way",w.laps)>.55)return false;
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
