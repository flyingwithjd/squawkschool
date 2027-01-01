// A transmission can start while the student is listening elsewhere.
// Use the same address, take and speed as the audible receiver so tuning
// in halfway does not skip the readback or replay a completed clearance.
import {correctionMs} from "./self-correction.js?v=6e8716c287";
import {airlineMs} from "./airline-takes.js?v=6e8716c287";
import {pilotMs} from "./pilot-takes.js?v=6e8716c287";
import {returnMs} from "./return-takes.js?v=6e8716c287";
import {groundSafetyMs} from "./ground-safety-takes.js?v=6e8716c287";
import {deviationMs} from "./deviation-takes.js?v=6e8716c287";
import {radioParts} from "./channel.js?v=6e8716c287";
import {onAirMs} from "./clip-time.js?v=6e8716c287";
import {crewMs} from "./crew-takes.js?v=6e8716c287";
import {clipMs,wordMs} from "./wind-takes.js?v=6e8716c287";
import {indexFor,recordedLine} from "../radio/js/recordings.js?v=6e8716c287";

function prefixTime(q,{address,prefix}){
  if(!address)return 0;
  if(prefix)return onAirMs(prefix,crewMs[prefix]??clipMs[prefix]);
  const clips=wordMs[indexFor(q.role,null,q.voice)];
  if(!clips)return;
  const parts=recordedLine({clips,words:16},address,q.role);
  return parts?.reduce((ms,n)=>ms+n,0);
}

// Keep the brisk cadence of the busy frequency without raising
// every controller and pilot's pitch. Apply both speed factors in
// a single time-stretch, on the combined address and message.
export function voiceSpeed(q,rate=1){
  const speed=q.slow?.76:q.studentPilot?Math.min(.86,rate):rate;
  return q.role==="atis"||q.role==="awos"?speed:speed*1.07;
}

export function transmissionSeconds(w,q,rate=1){
  const parts=radioParts(w.field,q);
  const ms=parts.ms??onAirMs(parts.id,crewMs[parts.id]??clipMs[parts.id]??deviationMs[parts.id]??groundSafetyMs[parts.id]??airlineMs[parts.id]??pilotMs[parts.id]??returnMs[parts.id]??correctionMs[parts.id]);
  if(!ms)return;
  const prefix=prefixTime(q,parts);
  if(prefix==null)return;
  const extra=onAirMs(parts.lead,airlineMs[parts.lead]||0)+onAirMs(parts.trail,airlineMs[parts.trail]||0);
  const pause=parts.prefix?1000*(parts.pauses?.[0]||0):0;
  return (ms+prefix+extra+pause)/(1000*voiceSpeed(q,rate));
}
