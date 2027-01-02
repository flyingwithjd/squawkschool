// Drive the simulated receiver with the actual clips, including the
// callsign prefixed to Ground, Tower and Departure instructions.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {radioParts} from "../radio-live/channel.js";
import {exampleParts,examplePauses} from "../radio-live/example.js";
import {audioFile} from "../radio/js/voice-pack.js";
import {sampleWindow,onAirMs} from "../radio-live/clip-time.js";
import {opusTrack} from "../radio-live/opus.js";
import {recordings} from "../radio/data/recordings.js";
import {indexFor,prepareBank,recordedLine} from "../radio/js/recordings.js";

import {makeCast} from "../radio-live/roster.js";
import {draw} from "../radio-live/random.js";

// Clip lengths affect when the runway is occupied. Use a repeatable
// live roster, independent of each flight's traffic and weather seed.
export function recordedFlight(seed){
  let i=0;
  const {tail,cast}=makeCast({},{},()=>draw({seed},"voices",i++));
  return {tail,cast};
}

const audio=file=>readFileSync(new URL("../radio/audio/"+file,import.meta.url));
const banks=new Map(),clips=new Map(),prefixes=new Map();
function length(file){
  if(!clips.has(file)){
    const bytes=audio(audioFile(file));
    if(audioFile(file).endsWith(".ogg")){
      const {samples}=opusTrack(bytes);
      clips.set(file,onAirMs(file,samples/48)/1000);
    }else{
      const mp3=sampleWindow(bytes);
      assert.ok(mp3,file);
      clips.set(file,mp3.samples/24000);
    }
  }
  return clips.get(file);
}
function address(role,text,voice){
  if(!text)return 0;
  const key=role+"/"+voice+"/"+text;
  if(!prefixes.has(key)){
    const name=indexFor(role,null,voice);
    if(!banks.has(name))banks.set(name,prepareBank(name,JSON.parse(audio(recordings[name]+".json"))));
    const ids=recordedLine(banks.get(name),text,role);
    assert.ok(ids?.length,key);
    prefixes.set(key,ids.reduce((s,id)=>s+length(id),0));
  }
  return prefixes.get(key);
}
export function recordedPilotSeconds(text,rate=1){
  const parts=exampleParts(text);
  assert.ok(parts?.length,"Missing example audio for "+text);
  const pauses=examplePauses(text,parts);
  return parts.reduce((total,file,i)=>total+length(file)+(pauses?.[i]??0),0)/rate;
}
export function recordedSeconds(w,q,rate=1){
  const {id,prefix,address:spoken,segments,pauses,lead,trail}=radioParts(w.field,q);
  assert.ok(id,q.key);
  const main=segments?segments.reduce((s,k,i)=>s+length(k)+(pauses?.[i]||0),0):length(id);
  const seconds=(prefix?length(prefix)+(pauses?.[0]||0):address(q.role,spoken,q.voice))+main+
    (lead?length(lead):0)+(trail?length(trail):0);
  const speed=q.slow?.76:q.studentPilot?Math.min(rate,.86):rate;
  // Include optional receiver latency for deliberately delayed tests.
  if(process.env.RADIO_SLOW_CLOCK)return (seconds+.16)/speed;
  return seconds/(speed*(["atis","awos"].includes(q.role)?1:1.07));
}
