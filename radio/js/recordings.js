// Each role has a small, independently cached index. Fetch only the clips for
// the current line. Older recordings remain the fallback for unusual scripts.
import {towerBank,groundVoice} from "./controller-voices.js?v=557c2abf23";
import {interruptedCall} from "./reception.js?v=557c2abf23";
import {recordings} from "../data/recordings.js?v=557c2abf23";
import {marius} from "../data/marius.js?v=557c2abf23";
import {phrases} from "../data/phrases.js?v=557c2abf23";
import {weatherVoice} from "../data/weather-voice.js?v=557c2abf23";
import {atSpeed,composeVoice,matchLine,spokenRadio,validPilotVoice,voiceParts} from "./voice-pack.js?v=557c2abf23";

import {isTrafficCall,recordingKey} from "./voice-info.js?v=557c2abf23";
export {isTrafficCall,recordingKey};

const indexes=new Map();
// Keep just the last traffic call for instant replay if the connection drops.
const lastTraffic=new WeakMap();

export function trafficBank(role,slot){
  return slot ? role+"-v"+(slot+1) : role;
}

export function indexFor(role,pilotVoice,controllerVoice,trafficSlot=0) {
  if(role.startsWith("traffic"))return trafficBank(role,trafficSlot);
  if(role==="tower")return towerBank(controllerVoice);
  if(role==="ground"&&controllerVoice==="am_onyx")return "am_onyx";
  return role==="pilot"?validPilotVoice(pilotVoice):role;
}

// Shorter pieces can fill a custom callsign or a variable weather value.
// Never mix two different speakers within a transmission.
export function prepareBank(name,lines) {
  const shared=name==="tower"?marius:weatherVoice[name] || phrases[name];
  const words=Math.max(16,...Object.keys(lines).map(s=>s.split(" ").length));
  return {clips:{...shared,...lines},words};
}

export function recordedLine(bank,text,role,breakup) {
  if(breakup){
    // Always use the same timed instruction, even for a custom tail or
    // when a complete address + instruction also exists in the bank.
    const address=recordedLine(bank,text.split(",")[0],role);
    const take=bank.clips[recordingKey(breakup.instruction)];
    return address && take ? [...address,take] : null;
  }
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

export async function prepareTransmission(context,options,signal) {
  const original=await loadTransmission(context,options,signal);
  return atSpeed(context,original,options.speed);
}

async function loadTransmission(context,{text,role,pilotVoice,controllerVoice,trafficSlot,recordingOnly,breakup,frequencyTake},signal) {
  const name=indexFor(role,pilotVoice,controllerVoice,trafficSlot);
  if(frequencyTake){
    if(frequencyTake.segments?.length)
      return composeVoice(context,frequencyTake.segments,signal,frequencyTake.decode,frequencyTake.pauses);
    if(role==="pilot"&&frequencyTake.example?.length)
      return composeVoice(context,frequencyTake.example,signal,frequencyTake.decode,frequencyTake.pauses);
    const {address,id}=frequencyTake;
    // Regular traffic has a continuous full or shortened address in
    // the controller’s voice. Student-selected IDs can use the phrase bank.
    const prefix=frequencyTake.prefix?[frequencyTake.prefix]:
      address?recordedLine(await loadBank(name,signal),address,role):[];
    if(!id||!prefix)throw Error("Radio transmission not available");
    const {lead,trail}=frequencyTake;
    return composeVoice(context,[...prefix,...(lead?[lead]:[]),id,...(trail?[trail]:[])],signal,frequencyTake.decode,frequencyTake.pauses);
  }
  const traffic=isTrafficCall(role,text);
  recordingOnly ||= traffic || breakup;
  let line;
  if(Object.hasOwn(recordings,name)){
    try {
      const bank=await loadBank(name,signal);
      line=recordedLine(bank,text,role,breakup);
      if(line){
        const previous=traffic && lastTraffic.get(context);
        if(previous && previous.id===line[0])return previous.buffer;
        const buffer=await composeVoice(context,line,signal);
        if(breakup)return interruptedCall(context,buffer,line.at(-1),breakup.kind);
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
  const legacy=voiceParts(text,role,pilotVoice,role==="ground"?groundVoice:controllerVoice);
  if(!legacy || (line?.length===legacy.length && line.every((id,i)=>id===legacy[i]))) {
    throw Error("No available recording for this transmission");
  }
  return composeVoice(context,legacy,signal);
}
