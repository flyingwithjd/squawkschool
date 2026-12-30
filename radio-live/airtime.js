// A transmission can start while the student is listening elsewhere.
// Use the same address, take and speed as the audible receiver so tuning
// in halfway does not skip the readback or replay a completed clearance.
import {takeFor,prefixFor} from "./channel.js?v=3f063e549a";
import {clipMs,wordMs} from "./wind-takes.js?v=3f063e549a";
import {indexFor,recordedLine} from "../radio/js/recordings.js?v=3f063e549a";

function prefixTime(q){
  if(!q.address)return 0;
  const prefix=prefixFor(q);
  if(prefix)return clipMs[prefix];
  const clips=wordMs[indexFor(q.role,null,q.voice)];
  if(!clips)return;
  const parts=recordedLine({clips,words:16},q.address,q.role);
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
  const ms=clipMs[takeFor(q.remote?{id:q.remote}:w.field,q.key,q)];
  if(!ms)return;
  const prefix=prefixTime(q);
  if(prefix==null)return;
  return (ms+prefix)/(1000*voiceSpeed(q,rate));
}
