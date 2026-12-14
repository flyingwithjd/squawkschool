import {controllerClip} from "./controller-voices.js?v=5a3fd54fcd";
import {marius} from "../data/marius.js?v=5a3fd54fcd";
import {spellString} from "./callsign.js?v=5a3fd54fcd";
import {phrases} from "../data/phrases.js?v=5a3fd54fcd";
import {clipsByText} from "../data/natural.js?v=5a3fd54fcd";
import {weatherVoice} from "../data/weather-voice.js?v=5a3fd54fcd";
import {trafficBanks,visitors} from "../data/traffic.js?v=5a3fd54fcd";

export const pilotVoices = Object.freeze({
  pilot: "Heart", am_eric: "Eric", af_bella: "Bella", am_onyx: "Onyx"
});

export function validPilotVoice(id) {
  return typeof id==="string" && Object.hasOwn(pilotVoices,id) ? id : "pilot";
}

// Match the entire spoken message in a single voice. Never substitute a similar
// callsign or an adjacent runway when one piece of a recording is unavailable.
export function voiceParts(text,role,pilotVoice,controllerVoice) {
  const clean=text.toLowerCase().replace(/[,.!?:]/g," ").replace(/\s+/g," ").trim();
  if(role==="atis" || role==="awos"){
    const report=clean.replace(/\b\d+\b/g,n=>spellString(n).toLowerCase());
    return matchLine(weatherVoice,report);
  }
  // A fixed recording for a listening drill must never override the student's voice.
  if(role==="pilot")return matchLine(phrases[validPilotVoice(pilotVoice)],clean);
  if(["tower","approach","departure","ground"].includes(role)){
    const words=text.replace(/\b\d+\b/g,n=>spellString(n)).toLowerCase()
      .replace(/[,.!?:]/g," ").replace(/\s+/g," ").trim();
    const line=matchLine(marius,words);
    if(line)return line.map(id=>controllerClip(controllerVoice,id));
  }
  if(Object.hasOwn(clipsByText,text)) return [clipsByText[text]];
  let voice="control";
  if(/^(?:squawk field traffic|appreciate that)/.test(clean)) {
    const actor=visitors.find(a=>clean.includes(a.spoken.toLowerCase()));
    voice=actor?trafficBanks[actor.role]:/\bbonanza\b/.test(clean)?"bonanza":/\b(?:cherokee|mooney)\b/.test(clean)?"cherokee":"skyhawk";
  }
  return matchLine(phrases[voice],clean);
}

function matchLine(bank,clean){
  if(Object.hasOwn(bank,clean))return [bank[clean]];
  const words=clean.split(" ");
  const paths=Array(words.length+1);
  paths[words.length]=[];
  for(let i=words.length-1;i>=0;i--) {
    for(let j=Math.min(i+16,words.length);j>i;j--) {
      if(!paths[j])continue;
      const part=words.slice(i,j).join(" ");
      if(Object.hasOwn(bank,part) && (!paths[i] || paths[i].length>paths[j].length+1)){
        paths[i]=[bank[part],...paths[j]];
      }
    }
  }
  return paths[0] || null;
}

// Check the voice itself before adding hiss. A successful decode can still
// yield empty samples. Retry only the affected fragment, bypassing cache.
export function hasVoice(buffer) {
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++) if(Math.abs(samples[i])>.005)return true;
  return false;
}

async function loadPart(c,id,signal) {
  const url=new URL("../audio/"+id+".mp3",import.meta.url);
  for(let attempt=0;;attempt++) {
    try {
      const response=await fetch(url,{signal,cache:attempt?"reload":"default"});
      if(!response.ok)throw Error("clip unavailable");
      const part=await c.decodeAudioData(await response.arrayBuffer());
      if(!hasVoice(part))throw Error("silent clip");
      return part;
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
