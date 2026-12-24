// Voice selection, speech formatting and identification do not require the recording indexes.
import {spellString,speakFreq} from "./callsign.js?v=0307e35d86";
import {spokenExample,altitudeWords} from "./phraseology.js?v=0307e35d86";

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

// Narrated drill questions share the traffic volume control. Only a pilot
// transmission needs its exact actor, even when a recording is unavailable.
export function isTrafficCall(role,text) {
  return role.startsWith("traffic") && /^[^,]+ traffic,/i.test(text);
}

export function recordingKey(words) {
  return words.toLowerCase().replace(/[,.!?:]/g," ").replace(/\balpha\b/g,"alfa").replace(/\s+/g," ").trim();
}

// Check the voice itself before adding hiss. A successful decode can still
// yield empty samples. Retry only the affected fragment, bypassing cache.
export function hasVoice(buffer) {
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++) if(Math.abs(samples[i])>.005)return true;
  return false;
}
