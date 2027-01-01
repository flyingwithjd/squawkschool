import {ctafViolation,startCtafConflict} from "./ctaf-safety.js?v=6800e5bb3c";
import {point} from "../radio/js/frequency-motion.js?v=6800e5bb3c";
import {declaresRunwayEntry} from "./runway-entry.js?v=6800e5bb3c";
import {lastInstruction} from "./guidance.js?v=6800e5bb3c";
import {stopForViolation} from "./safety-stop.js?v=6800e5bb3c";
import {takeoffViolation,startUnauthorizedTakeoff} from "./unauthorized-takeoff.js?v=6800e5bb3c";
import {landingViolation,startUnauthorizedLanding} from "./unauthorized-landing.js?v=6800e5bb3c";
import {crossingViolation,startUnauthorizedCrossing} from "./unauthorized-crossing.js?v=6800e5bb3c";

// Track silence about a particular airborne instruction separately
// from an overt runway entry. A missed grade alone never causes either.
const instructions={
  land:"your runway clearance",
  extend:"the instruction to extend downwind",
  continue:"the instruction to continue the approach",
  follow:"the instruction to follow traffic",
  extendUp:"the instruction to extend upwind",
  cross:"the instruction to turn crosswind"
};
const onTower=w=>w.field.tower&&w.station==="tower"&&w.air.tuned==="tower"&&w.com?.onChannel;
function received(w,call){
  if(!call||call===w.air.active||call===w.air.missed)return false;
  return w.air.received.some(q=>q.own&&q.serial===call.serial&&q.station==="tower"&&
    q.visit===w.com.visit&&!q.offset&&!q.cut);
}

export function watchInstruction(w,need){
  if(instructions[need]&&onTower(w)&&w.pending)
    return {need,order:w.pending,visit:w.com.visit};
}

// The accepted readback and the later position call are separate turns.
// Starting on downwind by itself creates no reporting obligation.
export function watchReport(w,p){
  if(!onTower(w)||!received(w,w.air.lastOwn))return;
  const visit=w.com.visit;
  if(p.act==="entryInstruction"&&!w.entry.straight||
     p.act==="pattern"&&["reportNext","cross"].includes(w.need)||
     p.act==="amendRoute"&&w.changeTo==="closed")
    return {visit,need:"report",point:"midfield downwind report"};
  if(p.act==="reportPoint"&&w.reportPoint==="abeam")
    return {visit,need:"backDownwind",point:"report abeam the numbers"};
  if(p.act==="orbitRead")
    return {visit,need:"backDownwind",point:"downwind report after the 360"};
}

function current(w,check){
  return check&&check.need===w.need&&onTower(w)&&check.visit===w.com.visit&&
    !w.pending&&!w.repair&&!w.air.busy&&(!check.order||check.order===w.air.lastOwn);
}

export function checkResponse(w){
  const check=w.towerCheck;
  if(!current(w,check))return;
  if(check.followup){
    // A queued or interrupted call is not a second opportunity. Start
    // counting only after playback without resetting the flight clock.
    if(check.replyAt==null){
      if(!received(w,check.followup))return;
      check.replyAt=w.replyTime;
    }
    if(w.quiet>=4.5)check.opening=true;
    return;
  }
  const {order,point}=check;
  const remind=point||w.own.phase==="climb";
  if(!remind&&w.promptedOrder!==order)return;
  if(order&&!received(w,order))return;
  if(remind){
    // Match Tower's existing downwind reminder. Ask for present position
    // after a missed report, never for a point already behind the airplane.
    if(w.replyTime<14||w.quiet<4.5||w.air.pendingCorrection())return;
    if(point)w.aside("position");
    else w.repeat(false,true);
  }
  check.followup=w.air.queue.find(q=>q.own&&q.station==="tower"&&q.tag==="correction"&&
    (point?q.instruction==="tower.position":q.repeat));
}

export function possibleDeviation(w){
  const check=w.towerCheck;
  if(!current(w,check)||!check.opening||w.replyTime-check.replyAt<14)return;
  const climbing=w.own.phase==="climb"&&w.upwind&&w.done.title==="Upwind instruction incomplete";
  const approaching=w.own.phase==="downwind"&&w.done.title==="Approach incomplete";
  if(!climbing&&!approaching)return;
  if(check.point)return {station:"tower",
    reason:"Tower didn’t receive your "+check.point+" or a reply to its position check.",
    advice:"Report at the assigned point. If the frequency is busy, give your current position in the next gap."};
  if(!check.order.valid()||check.followup.repeatOf!==check.order.serial)return;
  return {station:"tower",
    reason:"Tower called twice about "+instructions[check.need]+" without a reply.",
    advice:check.need==="land"?"Read back the runway and clearance. If unsure, ask Tower to say it again.":
      "Acknowledge the instruction or ask Tower to say it again before changing course."};
}

// Preview and rehearsal may explain the error. Only a live transmission
// starts the track, after the ordinary stale-transmission guard in send().
export function runwayViolation(w,text,voice){
  if(!w.free||w.incursion||w.done||w.pending||w.air.active||
      !w.com?.onChannel||w.air.tuned!==w.station||w.receivingWeather)return;
  if(!w.field.tower)return ctafViolation(w,text,voice);
  if(w.station==="ground")return crossingViolation(w,text,voice);
  if(w.station!=="tower")return;
  const violation=takeoffViolation(w,text,voice)||landingViolation(w,text,voice)||crossingViolation(w,text,voice);
  if(violation)return violation;
  if(w.own.phase!=="hold"||w.takingOff||w.runway==="own")return;
  const ordered=w.need==="hold";
  const waiting=w.need==="listen"&&w.waiting;
  if(!ordered&&!waiting&&!["departure","direction","sequenceReady","timeNeeded"].includes(w.need))return;
  // A direct reply to a fully heard hold can be just “rolling”. On an
  // initial report or between exchanges require the student's identity.
  if(ordered&&!w.air.lastOwn||w.air.lastOwn&&!lastInstruction(w))return;
  if(!declaresRunwayEntry(w,text,voice,!ordered))return;
  const limit="Runway "+w.field.rw;
  const hint=ordered?"Tower told you to hold short of "+limit+".":"You have no clearance to enter "+limit+".";
  return {issue:true,incursion:true,hint:hint+" Stay behind the solid lines until explicitly cleared to enter."};
}

// This path runs only for a submitted transmission. Keep the original
// pilot log entry for the debrief, even if the frequency changes.
export function startIncursion(w,parsed){
  const {own,frame}=w;
  const kind=parsed.incursion===true?"entry":parsed.incursion;
  const event=w.incursion={
    kind,station:w.station,runway:w.field.rw,ordered:w.need==="hold",
    pilot:w.air.received.at(-1)?.serial,started:w.now
  };
  w.waiting=false;
  if(kind==="takeoff")return startUnauthorizedTakeoff(w,parsed);
  if(kind==="landing")return startUnauthorizedLanding(w,parsed);
  if(kind==="crossing")return startUnauthorizedCrossing(w,parsed);

  event.position="Crossing hold line";
  if(kind==="ctaf")startCtafConflict(w,parsed);
  else describeTowerEntry(event);

  const side=Math.sign(own.p.v-frame.center);
  // Cross the painted hold bars on the actual taxiway. Stop at the near
  // edge, well clear of the centerline. Never take a landing aircraft’s
  // runway reservation or call the authorized line-up / takeoff code.
  const stop=point(frame.hold.u,frame.center+side*(w.runway||kind==="ctaf"?15:8));
  own.move("incursion",[stop],3.4,()=>{event.stopped=w.now;w.changed();},"align");
  if(kind!=="ctaf")stopForViolation(w,1.6);
}

function describeTowerEntry(event){
  const rw=event.runway;
  event.title="Runway incursion";
  event.cue="Runway entry without clearance";
  event.reason="You crossed the hold line for Runway "+rw+(event.ordered?" after Tower told you to hold short. You had no clearance to enter.":" without clearance from Tower.");
  event.advice=event.ordered?"Stop before the two solid yellow lines. Read back “hold short of Runway "+rw+"” with your callsign. If you’re unsure, ask Tower to confirm before moving.":
    "Stay behind the two solid yellow lines. Report your position and intentions to Tower, then wait for explicit clearance to enter Runway "+rw+".";
}

export function finishIncursion(w){
  const {stopped,warning,station,title,reason,advice,pilot}=w.incursion;
  if(stopped==null||w.now-stopped<.45)return;
  // Play the complete stop instruction before the closing call. Tuning
  // away can cut the audio, but never cancels the incursion or the review.
  if(w.tuned===station&&w.com.onChannel&&(w.air.busy||
      (warning==null?w.now-stopped<6:w.now-warning<.45)))return;
  w.finish(title,true);
  if(station==="ctaf"){
    const {reactionSerial,voice}=w.incursion;
    const reaction=w.air.received.find(q=>q.serial===reactionSerial&&!q.cut&&!q.offset);
    w.done.safety={reason,advice,pilot,voice,reaction};
  }else{
    w.done.deviation={station,reason,advice,pilot};
    if(w.incursion.instruction)
      w.done.deviation.order=w.air.received.find(q=>q.serial===w.incursion.instruction);
  }
}
