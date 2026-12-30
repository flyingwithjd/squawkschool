// CTAF is a shared advisory frequency. A waiting pilot can ask what
// you're doing or arrange spacing. No pilot issues a runway clearance.
import {addressedTraffic,positionQuery,intention} from "../radio/js/frequency-pilot.js?v=12b6b359d5";
import {localRunway} from "../radio/data/frequency-calls.js?v=12b6b359d5";
import {runwayBlock} from "../radio/js/frequency-traffic.js?v=12b6b359d5";
import {finalReport,downwindPoint} from "../radio/js/frequency-position.js?v=12b6b359d5";
import {draw} from "./channel.js?v=12b6b359d5";
import {readCtaf} from "./ctaf.js?v=12b6b359d5";

const extend=/\b(?:extend(?:ing)?|make room|go long|widen(?:ing)?|continue downwind)\b/;
const no=/\b(?:unable|negative|cannot|can t|not able|no|can not)\b/;
const yes=/\b(?:affirm(?:ative)?|yes|sure|can do|we can|i can|able)\b/;
const intent=/\b(?:what (?:is|are|s) your (?:plan|intentions?)|say (?:your )?(?:plan|intentions?)|are you (?:a |going to be a )?(?:full stop|touch and go|staying in))\b/;
export function readAdvisory(w,c){
  const {words,digits,facility,verified,runway,optional,unsafe,rolling,traffic,phase,need,plan,deny,wrongSide}=c;
  if(!traffic||wrongSide)return;
  if(intent.test(words)&&!unsafe&&!rolling){
    const query=positionQuery(words,digits,w.field);
    if(!query.leg&&!query.type&&!query.tail||/\bany (?:aircraft|traffic)\b/.test(words))
      return deny("Address a particular airplane. Ask by call sign, type or leg.");
    const response={act:"askPilot",...query};
    if(query.type||query.tail)return response;
    return verified({...facility,...optional},response);
  }
  const report=readCtaf(w,c);
  if(report)return report;
  if(unsafe||phase!=="downwind"||need!=="listen"||rolling)return;
  if(w.question?.kind==="space"){
    const decline=no.test(words);
    if(!decline&&!extend.test(words)&&!yes.test(words))return deny("Let the other pilot know if you’ll extend. Say “unable” if you need to continue.");
    return verified({...facility,...optional,declineSpacing:decline},{act:"coordinate",give:!decline});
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
  if(p.act==="extendRequest"&&w.own.phase==="downwind"){
    const a=[...w.planes.values()].find(b=>b.phase==="hold"&&!b.closed&&!runwayBlock(w,b,true));
    if(a&&w.own.remaining>9){a.spacingUntil=w.now+13;a.nextCheck=w.now+.8;}
  }
  return false;
}

export function askForSpace(w,a){
  if(w.field.tower||!w.free||w.own.phase!=="downwind"||w.own.age<6||w.own.remaining<23||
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
