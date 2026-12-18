// Each role has a small, independently cached index. Fetch only the MP3s for
// the current line. Older recordings remain the fallback for unusual scripts.
import {towerBank,internationalGround} from "./controller-voices.js?v=85519fe9a0";
import {recordings} from "../data/recordings.js?v=85519fe9a0";
import {marius} from "../data/marius.js?v=85519fe9a0";
import {phrases} from "../data/phrases.js?v=85519fe9a0";
import {weatherVoice} from "../data/weather-voice.js?v=85519fe9a0";
import {composeVoice,matchLine,spokenRadio,validPilotVoice,voiceParts} from "./voice-pack.js?v=85519fe9a0";

const indexes=new Map();
// Keep just the last traffic call for instant replay if the connection drops.
const lastTraffic=new WeakMap();

// Narrated drill questions share the traffic volume control. Only a pilot
// transmission needs its exact actor, even when a recording is unavailable.
export function isTrafficCall(role,text) {
  return role.startsWith("traffic") && /^[^,]+ traffic,/i.test(text);
}

export function recordingKey(words) {
  return words.toLowerCase().replace(/[,.!?:]/g," ").replace(/\balpha\b/g,"alfa").replace(/\s+/g," ").trim();
}

export function trafficBank(role,slot){
  return slot ? role+"-v"+(slot+1) : role;
}

export function indexFor(role,pilotVoice,controllerVoice,trafficSlot=0) {
  if(role.startsWith("traffic"))return trafficBank(role,trafficSlot);
  if(role==="tower")return towerBank(controllerVoice);
  if(role==="ground" && controllerVoice===internationalGround.bank)return internationalGround.bank;
  return role==="pilot"?validPilotVoice(pilotVoice):role;
}

// Shorter pieces can fill a custom callsign or a variable weather value.
// Never mix two different speakers within a transmission.
export function prepareBank(name,lines) {
  const shared=name==="tower"?marius:weatherVoice[name] || phrases[name];
  const words=Math.max(16,...Object.keys(lines).map(s=>s.split(" ").length));
  return {clips:{...shared,...lines},words};
}

export function recordedLine(bank,text,role) {
  const key=recordingKey(spokenRadio(text,role));
  if(isTrafficCall(role,text))return Object.hasOwn(bank.clips,key) ? [bank.clips[key]] : null;
  return matchLine(bank.clips,key,bank.words);
}

async function loadBank(name,signal,retry=false) {
  if(indexes.has(name))return indexes.get(name);
  const url=new URL("../audio/"+recordings[name]+".json",import.meta.url);
  try {
    const response=await fetch(url,{signal,cache:retry?"reload":"default"});
    if(!response.ok)throw Error("Recording index unavailable");
    const bank=prepareBank(name,await response.json());
    indexes.set(name,bank);
    return bank;
  } catch(error) {
    if(signal.aborted || retry || !name.startsWith("traffic"))throw error;
    return loadBank(name,signal,true);
  }
}

export async function prepareTransmission(context,{text,role,pilotVoice,controllerVoice,trafficSlot,recordingOnly},signal) {
  const name=indexFor(role,pilotVoice,controllerVoice,trafficSlot);
  const traffic=isTrafficCall(role,text);
  recordingOnly ||= traffic;
  let line;
  if(Object.hasOwn(recordings,name)){
    try {
      const bank=await loadBank(name,signal);
      line=recordedLine(bank,text,role);
      if(line){
        const previous=traffic && lastTraffic.get(context);
        if(previous && previous.id===line[0])return previous.buffer;
        const buffer=await composeVoice(context,line,signal);
        if(traffic && !signal.aborted)lastTraffic.set(context,{id:line[0],buffer});
        return buffer;
      }
    } catch(error) {
      if(signal.aborted || recordingOnly)throw error;
      // A stale index or unavailable take can use the original phrase pack.
    }
  }
  // Legacy traffic clips group several pilots under one voice.
  if(recordingOnly)throw Error("Selected recording unavailable");
  const legacy=voiceParts(text,role,pilotVoice,controllerVoice);
  if(!legacy || (line?.length===legacy.length && line.every((id,i)=>id===legacy[i]))) {
    throw Error("No available recording for this transmission");
  }
  return composeVoice(context,legacy,signal);
}
