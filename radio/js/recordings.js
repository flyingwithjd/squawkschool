// Each role has a small, independently cached index. Fetch only the MP3s for
// the current line. Older recordings remain the fallback for unusual scripts.
import {towerBank,internationalGround} from "./controller-voices.js?v=e6f73fa591";
import {recordings} from "../data/recordings.js?v=e6f73fa591";
import {marius} from "../data/marius.js?v=e6f73fa591";
import {phrases} from "../data/phrases.js?v=e6f73fa591";
import {weatherVoice} from "../data/weather-voice.js?v=e6f73fa591";
import {composeVoice,matchLine,spokenRadio,validPilotVoice,voiceParts} from "./voice-pack.js?v=e6f73fa591";

const indexes=new Map();

export function recordingKey(words) {
  return words.toLowerCase().replace(/[,.!?:]/g," ").replace(/\balpha\b/g,"alfa").replace(/\s+/g," ").trim();
}

export function indexFor(role,pilotVoice,controllerVoice) {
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
  return matchLine(bank.clips,recordingKey(spokenRadio(text,role)),bank.words);
}

async function loadBank(name,signal) {
  if(indexes.has(name))return indexes.get(name);
  const url=new URL("../audio/"+recordings[name]+".json",import.meta.url);
  const response=await fetch(url,{signal});
  if(!response.ok)throw Error("Recording index unavailable");
  const bank=prepareBank(name,await response.json());
  indexes.set(name,bank);
  return bank;
}

export async function prepareTransmission(context,{text,role,pilotVoice,controllerVoice,recordingOnly},signal) {
  const name=indexFor(role,pilotVoice,controllerVoice);
  let line;
  if(Object.hasOwn(recordings,name)){
    try {
      const bank=await loadBank(name,signal);
      line=recordedLine(bank,text,role);
      if(line)return await composeVoice(context,line,signal);
    } catch(error) {
      if(signal.aborted || recordingOnly)throw error;
      // A stale index or unavailable take can use the original phrase pack.
    }
  }
  // A voice preview must never present the legacy speaker as the selected one.
  if(recordingOnly)throw Error("Selected recording unavailable");
  const legacy=voiceParts(text,role,pilotVoice,controllerVoice);
  if(!legacy || (line?.length===legacy.length && line.every((id,i)=>id===legacy[i]))) {
    throw Error("No available recording for this transmission");
  }
  return composeVoice(context,legacy,signal);
}
