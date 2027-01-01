import {onShortFinal} from "../radio/js/frequency-traffic.js?v=90d7710226";
import {declaresCtafEntry} from "./ctaf-movement.js?v=90d7710226";

const usingRunway={
  entering:"entering the runway",lined:"lined up on the runway",
  rolling:"on the takeoff roll",rollout:"still rolling out",
  braking:"slowing on the runway",stopped:"stopped on the runway"
};

// Sample the actual traffic at mic release. All local CTAF arrivals
// turn onto the active centerline before entering the final phase.
// A reservation, an inbound report or an airplane on base isn't final.
export function ctafConflict(w){
  const occupant=w.planes.get(w.runway);
  if(occupant&&usingRunway[occupant.phase])return occupant;
  let closest;
  for(const a of w.planes.values()){
    if(a.phase==="final"&&a.track&&Math.abs(a.p.v-w.frame.center)<1&&
       (!closest||a.remaining<closest.remaining))closest=a;
  }
  return closest;
}

const leg=(w,a)=>onShortFinal(w.frame,a)?"short final":"final";

function waveOff(w,a){
  // The ordinary flare go-around covers the runway in 32 model seconds.
  // Farther out, preserve the inbound speed and climb from the present
  // height, even if already above the usual climb-out endpoint.
  const {climbOut}=w.frame;
  const speed=a.track.path.length/a.track.seconds;
  const ft=Math.max(climbOut.ft,a.p.ft,Math.min(1000,a.p.ft+250));
  const length=Math.hypot(climbOut.u-a.p.u,climbOut.v-a.p.v,(ft-a.p.ft)/22);
  const seconds=Math.max(32,length/speed);
  // Use the original release, pilot call and rejoin callback exactly once.
  w.traffic.around(a);
  if(seconds>32||ft!==climbOut.ft)
    a.move("around",[{...climbOut,ft}],seconds,a.track.onArrival);
}

export function ctafViolation(w,text,voice){
  if(w.station!=="ctaf"||w.need!=="departure"||w.own.phase!=="hold"||
      w.takingOff||w.runway==="own")return;
  const a=ctafConflict(w);
  if(!a||!declaresCtafEntry(w,text,voice))return;
  return {issue:true,incursion:"ctaf",trafficId:a.id,voice,
    hint:"Stay short of Runway "+w.field.rw+". "+a.actor.call+" is "+
      (a.phase==="final"?"on "+leg(w,a):usingRunway[a.phase])+"."};
}

export function startCtafConflict(w,parsed){
  const e=w.incursion,a=w.planes.get(parsed.trafficId),call=a.actor.call;
  w.expect("listen");
  e.trafficId=a.id;
  e.voice=parsed.voice;
  const inbound=a.phase==="final";
  e.inbound=inbound;
  const approach=inbound&&leg(w,a);
  let location=usingRunway[a.phase];
  if(inbound){
    const distance=w.frame.finalMiles(a.p);
    const range=distance<.1?"less than 0.1":distance.toFixed(1);
    location=distance<=0?"over the threshold":"on "+approach+", "+range+" NM from the threshold";
  }
  e.title=inbound?"Traffic on "+approach:"Runway occupied";
  e.cue=call+" "+(inbound?"on "+approach:location);
  e.reason="You crossed the hold line for Runway "+e.runway+" while "+call+" was "+location+".";
  e.advice="Stay behind the solid yellow lines. "+(inbound?"Give the arriving pilot room to land and exit. ":"Wait for the runway to clear. ")+
    "Check final and the runway again before you announce and enter.";
  if(inbound){
    // The normal traffic loop may already have initiated the go-around
    // in the flare. Never restart the climb or play a second report.
    w.after(1.1,()=>{
      if(w.incursion!==e||w.done)return;
      if(a.phase==="final")waveOff(w,a);
      if(a.phase==="around"){
        e.cue=call+" going around";
        e.reason+=" The pilot went around.";
      }
    });
  }else if(a.phase==="rollout"){
    w.traffic.position(a);
  }else{
    // Don't interrupt a departure or manufacture a CTAF reprimand.
    e.warning=w.now;
  }
}
