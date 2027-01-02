import {decodeOpus} from "../../radio-live/opus.js?v=b64da88581";
import {controllerClip} from "./controller-voices.js?v=b64da88581";
import {marius} from "../data/marius.js?v=b64da88581";
import {phrases} from "../data/phrases.js?v=b64da88581";
import {clipsByText} from "../data/natural.js?v=b64da88581";
import {weatherVoice} from "../data/weather-voice.js?v=b64da88581";
import {trafficBanks,visitors} from "../data/traffic.js?v=b64da88581";

import {validPilotVoice,spokenRadio,hasVoice} from "./voice-info.js?v=b64da88581";
export {pilotVoices,validPilotVoice,spokenRadio,hasVoice} from "./voice-info.js?v=b64da88581";

// Match the entire spoken message in a single voice. Never substitute a similar
// callsign or an adjacent runway when one piece of a recording is unavailable.
export function voiceParts(text,role,pilotVoice,controllerVoice) {
  const words=spokenRadio(text,role).toLowerCase()
    .replace(/[,.!?:]/g," ").replace(/\s+/g," ").trim();
  if(role==="atis" || role==="awos")return matchLine(weatherVoice[role],words);
  // A fixed recording for a listening drill must never override the student's voice.
  if(role==="pilot"){
    const bank=phrases[validPilotVoice(pilotVoice)];
    const canonical=words.replace(/\balpha\b/g,"alfa");
    return matchLine(bank,canonical) || (canonical===words ? null : matchLine(bank,words));
  }
  const clean=words.replace(/\balpha\b/g,"alfa");
  if(["tower","approach","departure","ground"].includes(role)){
    const line=matchLine(marius,clean);
    if(line)return line.map(id=>controllerClip(controllerVoice,id));
  }
  if(Object.hasOwn(clipsByText,text)) return [clipsByText[text]];
  let voice=trafficBanks[role] || "control";
  if(/^(?:(?:squawk field|butler county|twin star) traffic|appreciate that)/.test(clean)) {
    const actor=visitors.find(a=>clean.includes(a.spoken.toLowerCase()));
    voice=actor?trafficBanks[actor.role]:/\bbonanza\b/.test(clean)?"bonanza":/\b(?:cherokee|mooney)\b/.test(clean)?"cherokee":"skyhawk";
  }
  return matchLine(phrases[voice],clean);
}

export function matchLine(bank,clean,maxWords=16){
  if(Object.hasOwn(bank,clean))return [bank[clean]];
  const words=clean.split(" ");
  const paths=Array(words.length+1);
  paths[words.length]=[];
  for(let i=words.length-1;i>=0;i--) {
    for(let j=Math.min(i+maxWords,words.length);j>i;j--) {
      if(!paths[j])continue;
      const part=words.slice(i,j).join(" ");
      if(Object.hasOwn(bank,part) && (!paths[i] || paths[i].length>paths[j].length+1)){
        paths[i]=[bank[part],...paths[j]];
      }
    }
  }
  return paths[0] || null;
}

// Only these five isolated "eight" recordings start with an extra consonant
// ("late" or "light"). Keep the vowel, a soft onset and the normal lead-in.
// Full phrases, other voices and the student's microphone are unaffected.
const roughEights=new Set(["af_river","am_echo","am_eric","am_liam","am_onyx"]
  .map(voice=>controllerClip(voice,marius.eight)));
function cleanEight(c,part) {
  const samples=seconds=>Math.round(seconds*c.sampleRate);
  const cut=samples(.130), pad=samples(.025), fade=samples(.015);
  const clean=c.createBuffer(1,part.length-cut+pad,c.sampleRate);
  const out=clean.getChannelData(0);
  out.set(part.getChannelData(0).subarray(cut),pad);
  for(let i=0;i<fade;i++)out[pad+i]*=i/fade;
  return clean;
}

// Keep direct lesson URLs, the frequency previews, timed interference
// clips and one short voice fragment in MP3. All other shipped parts use
// Opus. Original IDs still select exactly the same phrase and speaker.
const directMP3=new Set([
  "c1-michael-m7ce1ed861a2e",
  "takes/mt5a955de2ff29116c",
  "takes/mt7678a3021f489488",
  "takes/mt88f99081dee3d34f",
  "takes/mt9a34f4c3de8ad90b",
  "takes/mta3051876f6a2162b",
  "takes/mtab7be686f097f139",
  "takes/mtfad8c8aefc97d2e1",
  "takes/rt2e320bf85ca0e520",
  "takes/rt3e26035651ea9694",
  "takes/rt50d0e3f54566e71f",
  "takes/rt6a50688dbd71c515",
  "takes/rt71089c0971472320",
  "takes/rt71cb83064fa6160c",
  "takes/rt7c6009cdaa7f6ca9",
  "takes/rt9524febb17f07a07"
]);
export const audioFile=id=>id+(directMP3.has(id)?".mp3":".ogg");

async function loadPart(c,id,signal,decode) {
  const url=new URL("../audio/"+audioFile(id),import.meta.url);
  for(let attempt=0;;attempt++) {
    try {
      let response=await fetch(url,{signal,cache:attempt?"reload":"default"});
      // A newly rendered line may still be a master during an inventory update.
      if(response.status===404&&url.pathname.endsWith(".ogg")&&!id.startsWith("takes/op")){
        url.pathname=url.pathname.slice(0,-4)+".mp3";
        response=await fetch(url,{signal});
      }
      if(!response.ok)throw Error("clip unavailable");
      const bytes=await response.arrayBuffer();
      const part=decode?await decode(c,bytes,id):url.pathname.endsWith(".ogg")?
        await decodeOpus(c,bytes):await c.decodeAudioData(bytes);
      const clip=roughEights.has(id) && part.duration>.3 ? cleanEight(c,part) : part;
      if(!hasVoice(clip))throw Error("silent clip");
      return clip;
    } catch(error) {
      if(attempt || signal.aborted)throw error;
    }
  }
}

// Decode before keying the mic. One buffer keeps the radio effect continuous,
// even on mobile and even if one of the clips was slow to download.
export async function composeVoice(c,clips,signal,decode,pauses) {
  const loaded=new Map();
  const parts=await Promise.all(clips.map(id=>{
    if(!loaded.has(id))loaded.set(id,loadPart(c,id,signal,decode));
    return loaded.get(id);
  }));
  if(parts.length===1) return parts[0];
  const gaps=pauses?.map(seconds=>Math.round(seconds*c.sampleRate));
  const line=c.createBuffer(1,parts.reduce((n,p,i)=>n+p.length+(gaps?.[i]||0),0),c.sampleRate);
  let offset=0;
  for(const [i,part] of parts.entries()) {
    line.copyToChannel(part.getChannelData(0),0,offset);
    offset+=part.length+(gaps?.[i]||0);
  }
  if(!hasVoice(line))throw Error("silent transmission");
  return line;
}

// Changing AudioBufferSource.playbackRate alone makes “speak slower”
// sound like a different pilot. Overlap short pieces of the original
// speech, lining up the waveform at each splice to keep the voice intact.
// Radio transmissions are mono. Normal playback does no extra work.
export function atSpeed(context,buffer,speed=1){
  if(speed===1 || !Number.isFinite(speed) || buffer.duration<.09)return buffer;
  // Live COM can request 1.1× the base 1.07× radio cadence.
  speed=Math.max(.75,Math.min(1.18,speed));
  const hz=buffer.sampleRate;
  const input=buffer.getChannelData(0);
  const result=context.createBuffer(1,Math.round(input.length/speed),hz);
  const out=result.getChannelData(0);
  const hop=Math.round(.022*hz),overlap=Math.round(.015*hz),seek=Math.round(.008*hz);
  const coarse=Math.max(1,Math.round(hz/5000));
  out.set(input.subarray(0,hop+overlap));
  for(let pos=hop;pos+overlap<out.length;pos+=hop){
    const size=Math.min(hop+overlap,out.length-pos);
    const center=Math.min(input.length-size,Math.round(pos*speed));
    let best=center,bestScore=-Infinity;
    // A coarse search finds the period. Refine the alignment to one
    // sample. A small bias keeps silence and noise near the target time.
    function search(from,to,step,stride){
      for(let start=Math.max(0,from);start<=to && start+size<=input.length;start+=step){
        let correlation=0,power=1e-8;
        for(let j=0;j<overlap;j+=stride){
          const a=out[pos+j],b=input[start+j];
          correlation+=a*b;
          power+=a*a+b*b;
        }
        const score=2*correlation/power-.04*Math.abs(start-center)/seek;
        if(score>bestScore){best=start;bestScore=score}
      }
    }
    // Preserve the end of the last word, even for a short final frame.
    if(pos+size===out.length)best=input.length-size;
    else {
      search(center-seek,center+seek,coarse,coarse);
      bestScore=-Infinity;
      search(best-coarse,best+coarse,1,Math.max(1,coarse>>1));
    }
    for(let j=0;j<overlap;j++){
      const mix=j/overlap;
      out[pos+j]=out[pos+j]*(1-mix)+input[best+j]*mix;
    }
    out.set(input.subarray(best+overlap,best+size),pos+overlap);
    if(pos+size===out.length)break;
  }
  return result;
}
