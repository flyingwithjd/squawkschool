// Build this offline. Only finished MP3s and an exact text index reach the browser.
import {createHash} from "node:crypto";
import {recordingKey as keyOf} from "../radio/js/recordings.js";
import {internationalGround} from "../radio/js/controller-voices.js";
import {transmissions} from "./radio-transmissions.mjs";
import {weatherCalls} from "./radio-weather-calls.mjs";
import {buildCallsign,RANDOM_TAILS,DIGITS_TTS,PHONETIC,AIRCRAFT_TYPES} from "../radio/js/callsign.js";
import {spokenRadio,voiceParts} from "../radio/js/voice-pack.js";
import {marius} from "../radio/data/marius.js";

const ids=new Map(), keys=new Set();
// Include the aircraft type so a similar tail ending in "two Sierra
// Papa" stays a different aircraft in the identification drill.
const sample=buildCallsign();
const own=new RegExp("\\b(?:"+sample.fullTts+"|"+sample.abbrevTts+")\\b","i");
const retakes=new Map([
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
  const seed=retakes.get(key)??7;
  const hash=createHash("sha256").update(["radio-1",voice,role,text,seed].join("|")).digest("hex").slice(0,14);
  const id=(voice==="marius"?"mt":"rt")+hash;
  if(ids.has(id))throw Error("ID collision");
  keys.add(voice+"|"+key);
  ids.set(id,{id,voice,role,key,text,seed});
}
const lines=transmissions({byAirport:true});
for(const {role,text} of lines){
  if(role!=="tower")continue;
  const words=spokenRadio(text,role);
  const legacy=voiceParts(text,role);
  if(legacy?.length!==1)record("marius",role,words);
  // Keep the instruction intact for every other student ID.
  if(own.test(words)){
    const body=words.replace(own,"").replace(/^[,. ]+/,"");
    if(!Object.hasOwn(marius,keyOf(body)))record("marius",role,body);
  }
}
for(const tail of RANDOM_TAILS){
  const address=buildCallsign(tail);
  for(const words of [address.fullTts,address.abbrevTts]){
    if(!Object.hasOwn(marius,keyOf(words)))record("marius","tower",words+",");
  }
}
const stations=[
  ["ground","javert"],["approach","3973"],["departure","Greggy"],
  ["ground",internationalGround.voice,"KSQI",internationalGround.bank]
];
for (const [channel,voice,airportId,role=channel] of stations) {
  for(const line of lines.filter(line=>line.role===channel && (!airportId || airportId===line.airportId))){
    const words=spokenRadio(line.text,channel);
    record(voice,role,words);
    if(own.test(words))record(voice,role,words.replace(own,""));
  }
  for(const tail of RANDOM_TAILS){
    const address=buildCallsign(tail);
    for(const words of [address.fullTts,address.abbrevTts])record(voice,role,words+",");
  }
  for(const word of [...DIGITS_TTS,...Object.values(PHONETIC),...AIRCRAFT_TYPES.map(t=>t.id)])record(voice,role,word+",");
}
// The student's own preset is selectable. Preserve all four choices and use
// the same speaker on either side of a custom ID.
for(const voice of ["pilot","af_bella","am_onyx","am_eric"]){
  for(const tail of RANDOM_TAILS){
    const address=buildCallsign(tail);
    for(const words of [address.fullTts,address.abbrevTts])record(voice,"pilot",words+",");
  }
  for(const {role,text} of lines)if(role==="pilot"){
    const words=spokenRadio(text,role);
    record(voice,role,words);
    for(const part of words.split(own)){
      if(!keyOf(part) || keyOf(part).split(" ").length<3 || voiceParts(part,role,voice)?.length===1)continue;
      record(voice,role,part);
    }
  }
}
for(const {role,text} of weatherCalls()) {
  const words=spokenRadio(text,role);
  if(voiceParts(words,role)?.length!==1)record(role,role,words);
}
// Match the caller after the airport name. The same aircraft can use
// different playback roles in drills, background chatter and full flights.
const trafficVoices=[
  ["cherokee four one two mike","Hannah"],
  ["skyhawk five zero niner kilo","Allen"],
  ["bonanza eight eight bravo","Roscoe"],
  ["cirrus six two sierra","af_jessica"],
  ["twin star three six delta","af_aoede"],
  ["pitts five three papa","Jeremy_Q"],
  ["vision jet eight two victor","Glenn"],
  ["yellow cub","Hillbilly_Jim"],
  ["mooney seven seven x-ray","MrHat"],
  ["bonanza four four bravo","Sir_TJ"],
  ["skyhawk five one two kilo","Lara"],
  // Additional aircraft in the listening drills, including two calls
  // that identify the airplane only by type.
  ["cherokee six zero eight lima","LC"],
  ["cherokee three alfa","Lara"],
  ["skyhawk five two delta","MrHat"],
  ["skyhawk four tango","LC"],
  ["cherokee turning","Hannah"],
  ["bonanza five miles","Roscoe"]
];
for(const {role,text} of lines){
  if(!role.startsWith("traffic"))continue;
  const words=spokenRadio(text,role);
  const call=words.match(/^[^,]+ traffic,\s*(.+)/i)?.[1];
  // Narrated questions also use the traffic volume control.
  if(!call && voiceParts(text,role)?.length===1)continue;
  const caller=call && keyOf(call);
  const voice=trafficVoices.find(([id])=>caller?.startsWith(id+" "))?.[1];
  if(!voice)throw Error("Unassigned traffic pilot: "+text);
  // Keep the two adjacent S sounds distinct without changing the lookup key.
  record(voice,role,words.replace(/\bCirrus six\b/i,"Cirrus, six"));
}
console.log(JSON.stringify([...ids.values()]));
