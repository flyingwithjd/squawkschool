import {spellString} from "../radio/js/callsign.js?v=557c2abf23";
import {pilotIDs} from "./contacts.js?v=557c2abf23";
import {assigned} from "./roster.js?v=557c2abf23";
import {crewTakes,wholeCalls,stationReports} from "./crew-takes.js?v=557c2abf23";

const clause=text=>text.trim().replace(/^[.,]\s*/,"").trim();
const cue=(voice,text)=>crewTakes[voice+"|"+text];
export const voiceAddress=(voice,address)=>cue(voice,address+",")?.[0];
// Leave a brief separation between a controller's address and the
// instruction, counting the existing pause on the end of that exact take.
export function addressPause(voice,address){
  const part=cue(voice,address+",");
  return part?Math.max(0,65-part[3])/1000:0;
}
export const continuous=(voice,text)=>wholeCalls[voice+"|"+text];
export const reportTake=field=>stationReports[[field.id,field.rw,field.report.info,field.report.word].join("/")];

// Never concatenate individual digits. Joins are between complete phrases
// by one speaker. Account for the silence already on both recordings.
export function pilotTrack(voice,{before,name,after}){
  const parts=[before,name,after].filter(Boolean).map(text=>cue(voice,text));
  if(parts.some(p=>!p))return null;
  const segments=parts.map(p=>p[0]);
  const pauses=parts.slice(1).map((p,i)=>{
    const gap=before&&i===0?115:90;
    return Math.max(0,gap-(parts[i][3]+p[2]))/1000;
  });
  const ms=parts.reduce((n,p,i)=>n+p[1]+(pauses[i]||0)*1000,0);
  return {id:segments[0],segments,pauses,ms};
}

function reading(line,original,replacement,info){
  const [first,rest]=line.text.split(original);
  if(rest===undefined)throw Error("Missing pilot address in "+line.key);
  const last=info?rest.replace(/inbound with Bravo/i,"inbound with "+info):rest;
  const before=clause(first),after=clause(last);
  return {text:first+replacement+last,take:line.take,
    phrasing:{before,name:replacement+(after?",":"."),after}};
}

// flightBook is a shallow copy. Shared scripts and roles must stay untouched
// when a different flight, another field or a new ATIS is selected.
export function castBook(book,field){
  if(!field.cast)return book;
  const info=field.tower&&field.cast.info;
  const lookup=a=>assigned(a,field);
  for(const [key,line] of [...book]){
    if(line.who){
      const a=line.who,who=lookup(a),speaker=who.call;
      if(!line.readings){
        const original=a.short+" "+spellString(a.tail);
        book.set(key,{...line,who,speaker,...reading(line,original,who.spoken)});
        continue;
      }
      const old=pilotIDs(a),next=pilotIDs(who);
      const as=(newKey,word)=>{
        const readings={};
        for(const mode of ["full","short"]){
          readings[mode]=reading(line.readings[mode],old[mode],next[mode],word);
        }
        book.set(newKey,{...line,key:newKey,who,speaker,...readings.full,readings});
      };
      as(key);
      if(info&&key.endsWith(".inboundBravo"))as(key.slice(0,-5)+info,info);
    }else if(line.addressee){
      book.set(key,{...line,addressee:lookup(line.addressee)});
    }else if(info&&/^(ground\.code|tower\.check)[012]/.test(key)){
      const text=line.text.replace(/Bravo|Foxtrot|Hotel/,info);
      book.set(key,{...line,text,voiceClip:cue(line.voice,text)?.[0]});
    }
  }
  return book;
}
