import {controllerClip} from "./controller-voices.js?v=0307e35d86";
import {marius} from "../data/marius.js?v=0307e35d86";
import {phrases} from "../data/phrases.js?v=0307e35d86";
import {clipsByText} from "../data/natural.js?v=0307e35d86";
import {weatherVoice} from "../data/weather-voice.js?v=0307e35d86";
import {trafficBanks,visitors} from "../data/traffic.js?v=0307e35d86";

import {validPilotVoice,spokenRadio,hasVoice} from "./voice-info.js?v=0307e35d86";
export {pilotVoices,validPilotVoice,spokenRadio,hasVoice} from "./voice-info.js?v=0307e35d86";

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

async function loadPart(c,id,signal) {
  const url=new URL("../audio/"+id+".mp3",import.meta.url);
  for(let attempt=0;;attempt++) {
    try {
      const response=await fetch(url,{signal,cache:attempt?"reload":"default"});
      if(!response.ok)throw Error("clip unavailable");
      const part=await c.decodeAudioData(await response.arrayBuffer());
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
export async function composeVoice(c,clips,signal) {
  const loaded=new Map();
  const parts=await Promise.all(clips.map(id=>{
    if(!loaded.has(id))loaded.set(id,loadPart(c,id,signal));
    return loaded.get(id);
  }));
  if(parts.length===1) return parts[0];
  const line=c.createBuffer(1,parts.reduce((n,p)=>n+p.length,0),c.sampleRate);
  let offset=0;
  for(const part of parts) {
    line.copyToChannel(part.getChannelData(0),0,offset);
    offset+=part.length;
  }
  if(!hasVoice(line))throw Error("silent transmission");
  return line;
}
