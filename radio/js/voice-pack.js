import {controllerClip} from "./controller-voices.js?v=c7d91a56b8";
import {marius} from "../data/marius.js?v=c7d91a56b8";
import {spellString,speakFreq} from "./callsign.js?v=c7d91a56b8";
import {spokenExample,altitudeWords} from "./phraseology.js?v=c7d91a56b8";
import {phrases} from "../data/phrases.js?v=c7d91a56b8";
import {clipsByText} from "../data/natural.js?v=c7d91a56b8";
import {weatherVoice} from "../data/weather-voice.js?v=c7d91a56b8";
import {trafficBanks,visitors} from "../data/traffic.js?v=c7d91a56b8";

export const pilotVoices = Object.freeze({
  pilot: "Heart", am_eric: "Eric", af_bella: "Bella", am_onyx: "Onyx"
});

export function validPilotVoice(id) {
  return typeof id==="string" && Object.hasOwn(pilotVoices,id) ? id : "pilot";
}

const digits=n=>spellString(n,{tts:true});

// FAA JO 7110.65 2-4-17. Expand before stripping punctuation so a
// frequency keeps its point and a transponder code stays four digits.
// Student readbacks already pass through spokenPilotCall with their own ID.
export function spokenRadio(text,role) {
  if(role==="atis")text=text.replace(/\bLAHSO\b/gi,"Land and hold short operations");
  if(role==="pilot" || !/\d/.test(text))return text;
  if(role==="awos")text=text.replace(/\bclear below 12,?000\b/i,"clear below one two thousand");
  const words=text
    .replace(/\b(1[1-3]\d\.\d{1,2})\d?\b/g,(_,freq)=>speakFreq(freq))
    .replace(/\b(altimeter) (\d{2})\.(\d{2})\b/gi,(_,label,a,b)=>label+" "+digits(a+b))
    .replace(/\b(heading|wind) (\d{1,3})\b(?! \d\b)/gi,(_,label,n)=>label+" "+digits(n.padStart(3,"0")))
    .replace(/\b(maintain|through|altitude|at) (\d{1,3}[05]0)\b(?!\s+Zulu)/gi,(_,label,n)=>label+" "+altitudeWords(n))
    .replace(/\b(\d{4})Z\b/gi,(_,time)=>digits(time)+" Zulu");
  return spokenExample(words).replace(/\b\d+\b/g,digits);
}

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

// Check the voice itself before adding hiss. A successful decode can still
// yield empty samples. Retry only the affected fragment, bypassing cache.
export function hasVoice(buffer) {
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++) if(Math.abs(samples[i])>.005)return true;
  return false;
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
