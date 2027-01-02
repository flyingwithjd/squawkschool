import {eligible,claim} from "./encounters.js?v=b64da88581";
import {draw} from "./random.js?v=b64da88581";
import {onShortFinal} from "../radio/js/frequency-traffic.js?v=b64da88581";

// Occasionally the aircraft we're following needs longer to reach its
// assigned exit. Choose only at touchdown, after the student turned base.
// All other pilots still see the real position and occupied runway.
export function slowExit(w,a){
  return w.free&&w.field.tower&&w.own.phase==="base"&&w.continuing&&
    !w.accepted&&w.lead===a&&!a.touch&&eligible(w,"go")&&
    draw(w,"late-exit",w.laps-1)<.42;
}

// Allow the normal landing sequence if the runway clears. Don't commit
// a student to an event just because a slow rollout was selected.
export function checkTowerGo(w){
  const p=w.own;
  if(!w.free||!w.field.tower||w.hadTowerGo||w.pending||!w.runway||
     p.phase!=="final"||p.remaining>22||p.remaining<17||!w.continuing||
     w.accepted||w.need!=="listen"||w.air.keyed||w.station!=="tower")return;
  const a=w.planes.get(w.runway);
  const valid=()=>a?.phase==="rollout"&&w.runway===a.id&&a===w.lead&&
    a.remaining>=p.remaining&&p.remaining>=17&&onShortFinal(w.frame,p)&&
    w.com.onChannel&&w.air.tuned==="tower"&&!w.receivingWeather;
  if(!valid())return;
  let event;
  w.order("go","go",{priority:10,delay:0,valid,
    begin:()=>{
      claim(w,"go");
      w.hadTowerGo=true;
      const runway=w.field.rw;
      event=w.incursion={
        kind:"landing",station:"tower",runway,started:w.now,position:"Short final",
        trafficId:a.id,instruction:order.serial,title:"Landed after a go-around instruction",
        cue:"Tower instructed a go-around",
        reason:"Tower told you to go around because "+a.actor.call+" was still on Runway "+runway+". You continued to touchdown.",
        advice:"Act on Tower’s go-around instruction immediately. In the trainer, transmit “going around” with your call sign and follow the assigned "+w.field.side+" traffic pattern."
      };
    },
    end:()=>{
      const e=w.incursion;
      if(!event||e!==event)return;
      const log=w.air.received.find(q=>q.serial===e.instruction);
      if(!log||log.cut||log.offset||p.remaining<8){
        // A clipped call or insufficient reply time must not be graded
        // as deliberate noncompliance. Retain normal automatic protection.
        w.incursion=null;
        w.goAround("conflict");
        return;
      }
      e.warning=w.now;
    }
  });
  const order=w.pending;
}

export function ignoredTowerGo(w){
  const e=w.incursion;
  if(!e?.instruction)return false;
  if(e.warning==null){
    w.incursion=null;
    w.goAround("conflict");
    return true;
  }
  // Touchdown, not silence or a poor readback, ends this attempt. Stop
  // before any rollout. Don't steal the other aircraft's runway slot.
  e.position="Touchdown";
  e.stopped=w.now;
  w.own.place("incursion");
  return true;
}
