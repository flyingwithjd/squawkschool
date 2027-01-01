import {point} from "../radio/js/frequency-motion.js?v=90d7710226";
import {declaresTakeoff} from "./runway-entry.js?v=90d7710226";
import {lastInstruction} from "./guidance.js?v=90d7710226";
import {stopForViolation} from "./safety-stop.js?v=90d7710226";

// A line-up reserves the runway but never authorizes a departure.
// Check the actual clearance window before interpreting the student's
// words. A normal takeoff readback or a missed radio call cannot fail it.
export function takeoffViolation(w,text,voice=false){
  if(!w.free||!w.field.tower||w.station!=="tower"||w.air.tuned!=="tower"||!w.com?.onChannel||
     w.pending||w.air.active||w.receivingWeather||w.incursion||w.done||w.takingOff||w.slot!=="own")return;
  const phase=w.own.phase;
  if(phase==="hold"){
    if(w.need!=="lineup"||w.runway||w.blocked||w.arrivalSoon()||!w.air.lastOwn)return;
  }else{
    if(!["entering","lined"].includes(phase)||w.runway!=="own"||
       !["listen","inPosition","readyAgain"].includes(w.need))return;
  }
  if(!lastInstruction(w)||!declaresTakeoff(w,text,voice))return;
  return {issue:true,incursion:"takeoff",
    hint:"Line up and wait on Runway "+w.field.rw+". Tower hasn’t cleared you for takeoff."};
}

// Use the same centerline and turn as the ordinary line-up. Retain a
// turn already in progress, including its current speed and tangent.
// Never call launch(), climb(), or release the runway to other traffic.
export function startUnauthorizedTakeoff(w){
  const {incursion:event,own:a,frame:f}=w;
  const phase=a.phase;
  event.cue=event.title="Takeoff without clearance";
  event.reason="You started the takeoff roll on Runway "+w.field.rw+" after Tower told you to line up and wait.";
  event.advice="Stop on the runway centerline. Wait for “cleared for takeoff” with your runway and call sign. If you’re unsure, ask Tower to confirm.";
  event.position="Lining up";
  w.runway="own";
  const roll=()=>{
    event.position="Takeoff roll";
    a.hdg=f.hdg;
    // Match speed at the transition between the existing acceleration
    // and braking curves, regardless of the airport diagram's scale.
    const seconds=4,braking=3,distance=f.nm*.013;
    const peak=2*distance/seconds;
    a.move("incursion",[point(a.p.u-distance,f.center)],seconds,()=>{
      event.position="Stopping";
      a.move("incursion",[point(a.p.u-peak*braking/1.64,f.center)],braking,()=>{
        event.position="Stopped";
        event.stopped=w.now;
        a.place("incursion");
      },"brake");
    },"accelerate");
  };
  if(phase==="hold"){
    a.move("incursion",[point(f.hold.u,f.center),f.line],8,roll,"align");
  }else if(phase==="entering"){
    a.phase="incursion";
    a.track.onArrival=roll;
  }else roll();
  // Reserve the warning immediately, so the failed readback does not
  // also trigger a routine repeat while the aircraft turns into position.
  stopForViolation(w,(phase==="lined"?0:a.remaining)+1.4);
}
