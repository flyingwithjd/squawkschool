// Build this offline. Only finished MP3s and an exact text index reach the browser.
import {createHash} from "node:crypto";
import {recordingKey as keyOf,trafficBank} from "../radio/js/recordings.js";
import {groundVoice} from "../radio/js/controller-voices.js";
import {transmissions,recordedTails} from "./radio-transmissions.mjs";
import {checkCast,trafficPilot,pilotVoicesByModel} from "../radio/js/traffic-voices.js";
import {weatherCalls} from "./radio-weather-calls.mjs";
import {buildCallsign,spellString,DIGITS_TTS,PHONETIC,AIRCRAFT_TYPES} from "../radio/js/callsign.js";
import {spokenRadio,voiceParts} from "../radio/js/voice-pack.js";
import {marius} from "../radio/data/marius.js";

const ids=new Map(), keys=new Set();
// Include the aircraft type so a similar tail ending in "two Sierra
// Papa" stays a different aircraft in the identification drill.
const sample=buildCallsign();
const own=new RegExp("\\b(?:"+sample.fullTts+"|"+sample.abbrevTts+")\\b","i");
const retakes=new Map([
  ["twin star traffic yellow cub six miles east at four thousand five hundred inbound right downwind runway three zero twin star",28],
  ["twin star traffic yellow cub going around runway three zero twin star",21],
  ["twin star traffic bonanza four four bravo three miles straight in runway three zero twin star",21],
  ["twin star traffic bonanza four four bravo clear of runway three zero on alfa three thanks for the spacing twin star",21],
  ["twin star traffic bonanza eight eight bravo clear of runway three zero on alfa two twin star",14],
  ["twin star traffic cherokee four one two mike clear of runway three zero on alfa two twin star",14],
  ["butler county traffic pitts five three papa left downwind runway two four full stop butler county",14],
  ["twin star traffic pitts five three papa holding short runway three zero how far out are you twin star",14],
  ["twin star traffic pitts five three papa six miles east at four thousand five hundred inbound right downwind runway three zero twin star",14],
  ["runway three two cleared for takeoff",14],
  ["runway three two cleared to land",14],
  ["cherokee is clear turn right base now runway two eight right cleared to land",14],
  ["mooney is clear runway two eight right cleared to land",14],
  ["fly runway heading runway two eight left cleared for takeoff",21],
  ["runway one three left cleared to land hold short of runway two two center traffic a jet departing runway two two center",21]
]);
function record(voice,role,words){
  const key=keyOf(words);
  if(!key || keys.has(voice+"|"+key))return;
  const text=words.trim().replace(/^[,. ]+/,"").replace(/\b(fbo|ifr|vfr|atc)\b/ig,m=>m.toUpperCase().split("").join(" ")).replace(/\balfa\b/ig,"Alpha");
  if(!text || /[0-9]/.test(text))throw Error("Unexpanded digits in "+text);
  const seed=voice==="Greggy"&&key==="six charlie mike"?11:retakes.get(key)??7;
  // A phrase-initial Six sounds like "zigs" in this voice. Record the
  // onset in context and remove the lead-in at the start of the S.
  const pickup=voice==="am_eric"&&key==="six charlie mike"?{leadIn:"Ready, ",trimStart:.385}:null;
  const recipe=pickup?"radio-pickup-"+pickup.trimStart:(role==="awos" || role==="atis")?"weather-2":"radio-1";
  const hash=createHash("sha256").update([recipe,voice,role,(pickup?.leadIn||"")+text,seed].join("|")).digest("hex").slice(0,14);
  const id=(voice==="marius"?"mt":"rt")+hash;
  if(ids.has(id))throw Error("ID collision");
  keys.add(voice+"|"+key);
  ids.set(id,{id,voice,role,key,text,seed,...pickup});
}
const lines=transmissions({byAirport:true});
for(const {role,text,drill,airportId} of lines){
  // A fixed listening call at a named tower uses that airport's take,
  // including its offline fallback in natural.js.
  if(role!=="tower" || (drill && airportId))continue;
  const words=spokenRadio(text,role);
  const legacy=voiceParts(text,role);
  if(legacy?.length!==1)record("marius",role,words);
  // Keep the instruction intact for every other student ID.
  if(own.test(words)){
    const body=words.replace(own,"").replace(/^[,. ]+/,"");
    if(!Object.hasOwn(marius,keyOf(body)))record("marius",role,body);
  }
}
for(const tail of recordedTails){
  const address=buildCallsign(tail);
  for(const words of [address.fullTts,address.abbrevTts]){
    if(!Object.hasOwn(marius,keyOf(words)))record("marius","tower",words+",");
  }
}
const stations=[
  ["ground",groundVoice],["approach","3973"],["departure","Greggy"]
];
for (const [role,voice] of stations) {
  for(const line of lines.filter(line=>line.role===role)){
    const words=spokenRadio(line.text,role);
    record(voice,role,words);
    if(own.test(words))record(voice,role,words.replace(own,""));
  }
  for(const tail of recordedTails){
    const address=buildCallsign(tail),n=buildCallsign(tail,"November");
    for(const words of [address.fullTts,address.abbrevTts,address.slangTts,n.fullTts,n.abbrevTts])
      record(voice,role,words+",");
  }
  for(const word of [...DIGITS_TTS,...Object.values(PHONETIC),...AIRCRAFT_TYPES.map(t=>t.id)])record(voice,role,word+",");
}
// Custom registrations use the selected pilot's voice. These words need
// a retake in context, trimmed at the word boundary. In isolation Eric
// adds an L sound to "eight". Keep other shared fragments intact.
const pilotRetakes={
  pilot:"five six eight",
  af_bella:"five six eight",
  am_onyx:"two three four five six seven eight niner charlie foxtrot golf hotel papa whiskey",
  am_eric:"one two three four five six seven eight niner echo foxtrot golf hotel oscar papa sierra victor whiskey"
};
for(const [voice,retakes] of Object.entries(pilotRetakes)){
  for(const word of retakes.split(" "))record(voice,"pilot",word+",");
  // Keep the consonants in this short request clear before a custom ID.
  record(voice,"pilot","Wind check.");
  record(voice,"pilot","Diamond,");
  record(voice,"pilot","Piper,");
  for(const tail of recordedTails){
    const address=buildCallsign(tail),n=buildCallsign(tail,"November");
    for(const words of [address.fullTts,address.abbrevTts,n.fullTts,n.abbrevTts])record(voice,"pilot",words+",");
    // All other models can share a continuous registration after the type.
    record(voice,"pilot",spellString(address.body,{tts:true})+",");
    // A short sign-off should be one continuous phrase. Some voices give
    // the same digit a different onset when synthesized in isolation.
    record(voice,"pilot",address.slangTts+".");
  }
  for(const {role,text} of lines)if(role==="pilot"){
    const words=spokenRadio(text,role);
    // This voice can swallow the last phonetic word without a pause.
    // Preserve the entire ID and the original lookup key.
    const take=voice==="am_eric" && keyOf(words)==="right downwind runway three two report midfield skyhawk one seven two sierra papa"
      ? "Right downwind runway three two, report midfield. Skyhawk one seven two Sierra Papa." : words;
    record(voice,role,take);
    for(const part of words.split(own)){
      if(!keyOf(part))continue;
      const fallback=voiceParts(part,role,voice);
      if(fallback && (fallback.length===1 || keyOf(part).split(" ").length<3))continue;
      record(voice,role,part);
    }
  }
}
for(const {role,text} of weatherCalls()) {
  const words=spokenRadio(text,role);
  record(role,role,words);
}
// A voice may be reused only by its own aircraft type. The two Bonanza
// registrations are substitutes and cannot occur together in one flight.
checkCast(Object.entries(pilotVoicesByModel).flatMap(([id,pool])=>pool.map(voice=>({id,voice}))));
const drillPilots=[];
for(const {role,text,drill} of lines){
  if(!role.startsWith("traffic"))continue;
  const words=spokenRadio(text,role);
  const pilot=trafficPilot(words,drill);
  if(!pilot && drill && !/^[^,]+ traffic,/i.test(words) && voiceParts(text,role)?.length===1)continue;
  if(!pilot)throw Error("Unassigned traffic pilot: "+text);
  if(drill)drillPilots.push(pilot);
  // Keep the two adjacent S sounds distinct without changing the lookup key.
  for(const [slot,voice] of pilot.voices.entries()){
    record(voice,trafficBank(role,slot),words.replace(/\bCirrus six\b/i,"Cirrus, six"));
  }
}
checkCast(drillPilots);

console.log(JSON.stringify([...ids.values()]));
