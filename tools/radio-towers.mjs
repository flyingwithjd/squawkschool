// Offline inventory. Keep each airport's Tower in the same voice even
// when a custom callsign needs several recordings.
import {createHash} from "node:crypto";
import {recordingKey} from "../radio/js/recordings.js";
import {transmissions,recordedTails} from "./radio-transmissions.mjs";
import {buildCallsign,DIGITS_TTS,PHONETIC,AIRCRAFT_TYPES} from "../radio/js/callsign.js";
import {towerStations,towerBank} from "../radio/js/controller-voices.js";
import {spokenRadio} from "../radio/js/voice-pack.js";

const lines=transmissions({byAirport:true});
const sample=buildCallsign();
const own=new RegExp("\\b(?:"+sample.fullTts+"|"+sample.abbrevTts+")\\b","i");
const jobs=new Map();
for(const [airportId,{name:voice}] of Object.entries(towerStations)){
  const role=towerBank(voice);
  function record(words){
    const key=recordingKey(words);
    if(!key || jobs.has(role+"|"+key))return;
    const text=words.trim().replace(/^[,. ]+/,"").replace(/\b(fbo|ifr|vfr|atc)\b/ig,m=>m.toUpperCase().split("").join(" ")).replace(/\balfa\b/ig,"Alpha")
      // The imperative "read" is pronounced like "reed". Keep the human text as the bank key.
      .replace(/\bread back hold short instructions\b/ig,"reed back hold short instructions");
    if(!text || /[0-9]/.test(text))throw Error("Unexpanded digits in "+text);
    // These takes preserve the start of Six and avoid reading the short
    // registration as a calendar date ("November sixth").
    const address=key.endsWith("six charlie mike")&&(voice==="Nick"||key.startsWith("november "));
    const seed=address?11:key==="your readback was blocked read back hold short instructions"?24:17;
    const id="tc"+createHash("sha256").update([voice,text,seed].join("|")).digest("hex").slice(0,14);
    jobs.set(role+"|"+key,{id,voice,role,key,text,seed});
  }
  for(const line of lines)if(line.role==="tower" && line.airportId===airportId){
    const text=spokenRadio(line.text,"tower");
    record(text);
    if(own.test(text))record(text.replace(own,""));
  }
  for(const tail of recordedTails){
    const cs=buildCallsign(tail),n=buildCallsign(tail,"November");
    for(const words of [cs.fullTts,cs.abbrevTts,cs.slangTts,n.fullTts,n.abbrevTts])record(words+",");
  }
  for(const word of [...DIGITS_TTS,...Object.values(PHONETIC),...AIRCRAFT_TYPES.map(t=>t.id)])record(word+",");
}
console.log(JSON.stringify([...jobs.values()]));
