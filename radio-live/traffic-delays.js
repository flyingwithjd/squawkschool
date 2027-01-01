import {turningOff} from "../radio/js/frequency-traffic.js?v=6e8716c287";
import {claim,eligible} from "./encounters.js?v=6e8716c287";

// A moving or queued departure on the parallel, or a landing aircraft
// nearing base, can close the opening while the takeoff readback is on
// the air. Never take a clearance away from a rolling or lined-up pilot.
export function cancelBeforeEntry(w){
  if(w.own.phase!=="hold"||w.slot!=="own"||w.need!=="takeoff"||
     w.station!=="tower"||!eligible(w,"cancel"))return false;
  const traffic=[...w.planes.values()];
  const next=traffic.find(a=>a.phase==="downwind"&&!a.extend&&a.remaining<35)||
    traffic.find(a=>a.phase==="atStrip"&&a.gate?.parallel&&!a.readback&&a.requestedSlot)||
    traffic.find(a=>a.phase==="outbound"&&a.age<18&&w.frame.range(a.p)<2.5);
  if(!next||!claim(w,"cancel"))return false;
  w.encounter.trafficId=next.id;
  w.cancelledFor=next;
  w.release();
  w.waiting=w.standby=w.delayTurn=false;
  w.radarClearance=null;
  w.order("cancelHold","hold",{priority:9,delay:.35});
  w.note("Takeoff clearance cancelled",next.actor.call+" needs more spacing. Read back the runway hold and wait for a new takeoff clearance.");
  return true;
}

// A pilot may repeat the cancellation along with the hold. Remove
// only that acknowledgement after the incursion check. The ordinary
// parser still requires the full hold limit, runway side and identity.
export function cancellationReadback(w,text){
  const key=w.air.lastOwn?.instruction;
  const here=w.need==="inPosition"&&(w.own.phase==="lined"||w.pilot?.ground.paused?.held)&&(w.returnTaxi&&key==="tower.cancelHere"||
    key==="tower.cancelInPosition"||key==="tower.cancelOnRunway");
  const short=w.need==="hold"&&w.own.phase==="hold"&&(key==="tower.cancelHold"||key==="tower.cancel"||key==="tower.stop"||
    w.returnTaxi&&w.air.lastOwn?.instruction==="tower.pilotCancel"+w.field.rw);
  if(w.station!=="tower"||!(short&&/\bhold(?:ing)? short\b/i.test(text)||here&&/\bhold(?:ing)? (?:in )?position\b/i.test(text))||
     /\?|\b(?:confirm|verify|did|should|not|negative|unable)\b/i.test(text))return text;
  return text.replace(/\b(?:cancel(?:l?ing)? (?:the )?take[ -]?off(?: clearance)?|take[ -]?off(?: clearance)? (?:is )?cancell?ed)\b/i," ").trim();
}

// Keep the actual arrival ahead in the sequence. If a parallel
// departure cannot use the opening, recheck the runway normally.
export function waitAfterCancellation(w){
  const a=w.cancelledFor;
  if(!a)return;
  if(w.own.phase!=="hold"||!w.depart||w.planes.get(a.id)!==a){w.cancelledFor=null;return;}
  if(!w.waiting)return;
  const wait=a.phase==="downwind"&&!a.extend&&a.remaining<35||
    a.phase==="atStrip"&&w.now-w.encounter.time<32||
    a.phase==="outbound"&&w.frame.range(a.p)<2.5;
  if(wait)w.waitUntil=Math.max(w.waitUntil||0,w.now+1);
  else w.cancelledFor=null;
}

// Plan a longer downwind only for traffic that actually needs the
// runway. The usual sequencing logic decides when Tower can call base.
export function extendForTraffic(w){
  if(!eligible(w,"extend")||w.downwindAhead||w.slot==="own"||w.plan==="low")return false;
  const a=w.ahead||w.planes.get(w.runway)||
    [...w.planes.values()].find(b=>["hold","ready","entering","rolling"].includes(b.phase));
  if(!a||!claim(w,"extend"))return false;
  w.encounter.trafficId=a.id;
  w.lapQuestion=true;
  w.extendDownwind(16);
  w.note("Extended downwind","Tower is spacing you with "+a.actor.call+". Stay on downwind until Tower calls your base.");
  return true;
}

// At Liberty, an arrival can occupy the intersection between the FBO
// and the run-up bay. Reserve the exit earlier and split the route at
// the painted stop. Ground rechecks the actual aircraft before release.
export function reserveExit(w){
  if(w.own.phase!=="ramp"||w.field.id!=="KSQM"||!eligible(w,"block"))return false;
  const a=[...w.planes.values()].find(b=>!b.touch&&!b.balk&&(
    b.phase==="final"&&b.authorized&&b.remaining<=54||b.phase==="rollout"));
  if(!a||!claim(w,"block"))return false;
  w.encounter.trafficId=a.id;
  w.blockedExit=a;
  w.order(w.progressive?"first":"limit",w.progressive?"first":"limit");
  w.note("Taxiway temporarily blocked","Hold short of "+w.field.exit+" for "+a.actor.call+
    ". Wait for Ground to clear you past the intersection.");
  return true;
}

export function watchExit(w){
  const a=w.blockedExit;
  if(!a)return;
  if(w.planes.get(a.id)!==a||!["final","rollout","clear","parking"].includes(a.phase)){
    w.blockedExit=null;
    return;
  }
  if(w.own.phase==="foxtrot"&&w.taxiWait&&w.need==="listen"&&!w.pending&&
     (turningOff(w.frame,a)||a.phase==="clear")){
    // The earlier limit arrived while the other pilot was still on final.
    // Only now is “give way to the aircraft exiting” accurate.
    w.blockedExit=null;
    w.taxiClearance();
  }
}
