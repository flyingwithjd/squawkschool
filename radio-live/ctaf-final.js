import {eligible,claim} from "./encounters.js?v=6e8716c287";
import {draw} from "./random.js?v=6e8716c287";
import {point} from "../radio/js/frequency-motion.js?v=6e8716c287";
import {onShortFinal} from "../radio/js/frequency-traffic.js?v=6e8716c287";

// A visitor can misjudge a gap. Make one repeatable choice per approach,
// never a fresh chance every animation frame. Only use an actual aircraft
// at the hold line, on an otherwise clear strip, with an audible call.
function opportunity(w,a){
  const p=w.own;
  return a.phase==="hold"&&!a.closed&&!a.yielded&&!a.readback&&!a.spacingUntil&&
    !w.runway&&!w.slot&&!w.question&&!w.repair&&!w.pending&&!w.incursion&&
    w.air.tuned==="ctaf"&&w.com.onChannel&&w.need==="listen"&&
    onShortFinal(w.frame,p)&&p.remaining>=16&&w.finishPlan!=="low"&&
    ![...w.planes.values()].some(b=>b!==a&&["around","climb","base","final"].includes(b.phase));
}

export function mayMisjudgeFinal(w,a){
  if(!w.free||w.field.tower||a.closed||a.yielded||a.spacingUntil||w.own.phase!=="final"||
     w.hadRunwayConflict||w.lastGoAround===w.finalCount-1||w.finishPlan==="low")return false;
  // A quiet circuit often has only a single departure, with no
  // competing traffic. A busy field offers fewer usable openings.
  const circuit=w.start==="hold"||w.start==="ramp";
  const chance=w.density==="quiet"&&circuit ? .13 :
    w.density==="busy"&&w.start!=="arrival" ? .26 : .21;
  return draw(w,"departure-on-final",w.finalCount-1)<chance&&eligible(w,"entry");
}

export function offerLateDeparture(w,a){
  const p=w.own;
  if(p.phase!=="final"||p.remaining>27||p.remaining<16||w.lateDepartureOffered||
     !mayMisjudgeFinal(w,a)||!opportunity(w,a))return;
  // The standard ground track lasts 21 seconds. Start with a full
  // decision window, including time to listen and then use the mic.
  w.lateDepartureOffered=true;
  const track=p.track;
  const q=w.traffic.offer(a,"","depart",{
    tag:"late-departure",priority:7,delay:Math.max(.1,p.remaining-19.5),life:12,
    // Recheck after other calls, including slower audio. Leave at
    // least eight seconds after the actual clip for the response.
    valid:()=>p.track===track&&opportunity(w,a)&&p.remaining>=8.5+w.air.duration(q),
    begin:()=>{
      claim(w,"entry");
      w.hadRunwayConflict=true;
      w.runwayConflict={trafficId:a.id,call:a.actor.call,serial:q.serial};
      w.slot=a.id;
      w.traffic.launch(a);
      w.changed();
    }
  });
}

// Only this known conflict is left to the pilot. Returning true keeps
// the regular automatic safety net out of this one approach.
export function occupiedFinal(w){
  const e=w.runwayConflict;
  if(!e)return false;
  const a=w.planes.get(e.trafficId);
  if(w.own.phase==="final"&&w.runway===e.trafficId&&
     (a?.phase==="entering"||a?.phase==="rolling"))return true;
  w.runwayConflict=null;
  return false;
}

export function occupiedTouchdown(w){
  const {trafficId,serial,call}=w.runwayConflict;
  const reaction=w.air.received.find(q=>q.serial===serial&&!q.cut&&!q.offset);
  const rw=w.field.rw;
  w.runwayConflict=null;
  w.own.place("incursion");
  w.finish("Landed on an occupied runway",true);
  w.done.safety={
    trafficId,reaction,
    reason:call+" entered Runway "+rw+" while you were on short final. You touched down while that aircraft was still on the runway.",
    advice:"In the trainer, transmit “going around” to start the climb. In the airplane, fly the go-around first and announce it on CTAF when able."
  };
}

// Keep the simulated climb alongside the straight-out departure, off
// the pattern side, until the runway is behind both aircraft.
export function avoidDeparture(w){
  const f=w.frame,p=w.own.p;
  const offset=-f.side*.145*f.nm;
  const span=.35*f.nm;
  const end=-f.end-.24*f.nm;
  const at=(u,fraction)=>point(u,f.center+offset*fraction,p.ft+(f.climbOut.ft-p.ft)*(p.u-u)/(p.u-f.climbOut.u));
  // Ease off the centerline while climbing from the first frame. Use
  // the same smooth curve back to the normal crosswind starting point.
  const bend=(from,to,out)=>Array.from({length:20},(_,i)=>{
    const t=(i+1)/20,shift=t*t*(3-2*t);
    return at(from+(to-from)*t,out?shift:1-shift);
  });
  w.note("Runway conflict","You went around when "+w.runwayConflict.call+" entered Runway "+w.field.rw+" ahead of you.");
  w.runwayConflict=null;
  return [...bend(p.u,p.u-span,true),at(end,1),...bend(end,f.climbOut.u,false).slice(0,-1)];
}
