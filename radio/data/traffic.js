// One identity follows an aircraft through the script, voice pack, traffic
// tracks and both displays. Keep the registration separate from runway text.
import {spellString} from "../js/callsign.js?v=87a5d70b4a";

function pilot(id,short,tail,model,role){
  return {id:"tr-"+id,short,tail,model,role,call:short+" "+tail,
    displaySpoken:short+" "+spellString(tail),
    spoken:short+" "+spellString(tail,{tts:true}).toLowerCase()};
}
export const cherokee=pilot("cherokee","Cherokee","412M","pa28","traffic1");
export const bonanza=pilot("bonanza","Bonanza","88B","bonanza","traffic2");
export const skyhawk=pilot("skyhawk","Skyhawk","509K","c172","traffic3");
export const mooney=pilot("mooney","Mooney","77X","mooney","traffic1");
export const cub={id:"tr-cub",short:"Cub",model:"cub",role:"traffic2",call:"Yellow Cub",spoken:"yellow Cub"};
export const cirrus=pilot("cirrus","Cirrus","62S","sr22","traffic2");
export const twin=pilot("diamond","Twin Star","36D","da42","traffic1");
// The same DA42 uses its make on the Twin Star CTAF. The registration,
// model, track and pilot stay the same across the two radio names.
export const diamond=pilot("diamond","Diamond",twin.tail,twin.model,twin.role);
export const pitts=pilot("pitts","Pitts","53P","s2c","traffic3");
export const vision=pilot("vision","Vision Jet","82V","sf50","traffic2");
// These two visitors have dedicated Twin Star calls, not the full set of
// recordings needed for a random encounter or background traffic.
export const bonanza44=pilot("bonanza44","Bonanza","44B","bonanza","traffic2");
export const skyhawk512=pilot("skyhawk512","Skyhawk","512K","c172","traffic3");

// Keep faster straight-in arrivals separate from local pattern traffic.
export const patternTraffic=[bonanza,skyhawk,cherokee,cirrus,twin,pitts];
export const arrivals=[cherokee,bonanza,cirrus,twin,vision,pitts];
export const localTraffic=[...patternTraffic,mooney,cub];
export const visitors=[...localTraffic,vision];
export const trafficBanks={traffic1:"cherokee",traffic2:"bonanza",traffic3:"skyhawk"};

export function trafficAt(actor,id,nodeId){
  return {id,nodeId,model:actor.model,role:actor.role,label:actor.call};
}
// The straight-in pilot starts three miles out while the student is
// midfield downwind. Keep this distinct from a pilot already on short final.
export function spacingArrival(id,...rollout){
  return {id,spacing:true,path:["final_30_2mi","final_30","short_fin","rwy_30_td",...rollout],durationMs:10000};
}
export function pickTraffic(pool,exclude=[]){
  // "Archer 412M", "Cherokee 412M" and "N412M" are the same registration.
  // Compare the entire number so a similar tail stays eligible.
  const registration=label=>label?.match(/\bN?(\d+[A-Z]{0,2})$/)?.[1] || label;
  const reserved=new Set(exclude.map(registration));
  const available=pool.filter(a=>!reserved.has(a.tail || registration(a.call)));
  return available[Math.floor(Math.random()*available.length)];
}

// Older saved flights can carry generic "lowwing" and "jet" hints.
// Prefer a specific aircraft name, with the model key for abbreviated tags.
const aliases=[
  [/\b(?:vision\s*jet|cirrus\s*jet|sf[ -]?50)\b/i,"sf50"],
  [/\b(?:da[ -]?42|twin\s*star|diamond twin|diamond(?= \d))\b/i,"da42"],
  [/\b(?:pitts|s[ -]?2c)\b/i,"s2c"],
  [/\b(?:cherokee|archer|warrior|pa[ -]?28(?:-\d+)?)\b/i,"pa28"],
  [/\b(?:cirrus|sr[ -]?22t?)\b/i,"sr22"],
  [/\b(?:skyhawk|c[ -]?172s?)\b/i,"c172"],
  [/\b(?:mooney|m20)\b/i,"mooney"],
  [/\b(?:bonanza|v35)\b/i,"bonanza"],
  [/\b(?:cub|pa[ -]?18|j[ -]?3)\b/i,"cub"],
  [/\b(?:express|horizon|southwest|airbus|boeing|embraer|crj)\b/i,"airliner"],
  [/\b(?:citation|learjet|lear)\b/i,"jet"],
];
export function trafficModel({label="",model,kind}){
  const hint=model||kind;
  if(hint==="widebody")return hint;
  return visitors.find(a=>a.call===label)?.model
    || aliases.find(([re])=>re.test(label))?.[1]
    || hint || (/\bjet\b/i.test(label)?"jet":/\bda[ -]?40\b/i.test(label)?"lowwing":"c172");
}
