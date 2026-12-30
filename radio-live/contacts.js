// FAA AIM 4-2-4 and JO 7110.65 2-4-9. The last three belong to one
// registration, with one controller, for one visit. A pilot requesting
// taxi after landing has to check in with Ground again.
import {canAbbreviate,spellString,buildCallsign} from "../radio/js/callsign.js?v=312a9326a0";
import {draw} from "./random.js?v=312a9326a0";

const firstContact=new Set(["ramp","clear","exitGround","exitReport","inbound","departure","report","radarContact"]);
export function initialCall(w){
  return w.field.tower&&!w.contact&&!w.pending&&firstContact.has(w.need);
}

export const secondCrew={tower:"Nick",ground:"am_onyx"};
export function crewFor(field,seed){
  if(!field.tower)return {};
  const shift=draw({seed},"shift-"+field.id);
  return {tower:shift<.71?"Nick":"James",ground:shift>=.33?"am_onyx":"af_kore"};
}

// A short sign-off synthesized in isolation can sound like another
// controller, even with the same speaker setting. Record the entire call
// in one breath. The address is still selected on air, after checking
// for similar callsigns. Never substitute another registration.
export const wholeKey=({voice,key,address})=>voice+"/"+key+"/"+address;
export function towerReadings(line){
  if(line.role!=="tower"||line.who)return [];
  if(line.addressee&&["frequency change approved.","roger."].includes(line.text)){
    const tail=line.addressee.tail;
    return [tail,tail.slice(-3)].map(id=>"November "+spellString(id));
  }
  if(line.own&&/^(?:roger\.|(?:roger, )?frequency change approved\b)/i.test(line.text)){
    const cs=buildCallsign();
    return [cs.fullSpoken,cs.abbrevSpoken];
  }
  return [];
}

const longer={"88B":"5288B","77X":"3177X","62S":"4362S","36D":"2536D"};
const registered=new WeakMap();
export function registration(actor){
  if(registered.has(actor))return registered.get(actor);
  const tail=actor.tail.length>3?actor.tail:longer[actor.tail]||String(10+Math.floor(draw({seed:15},actor.id)*89))+actor.tail;
  const full={...actor,tail,call:actor.short+" "+tail,spoken:actor.short+" "+spellString(tail)};
  registered.set(actor,full);registered.set(full,full);
  return full;
}
export function pilotIDs(actor){
  const a=registration(actor);
  // Teach a consistent full N-number on first contact. After ATC
  // initiates, a pilot can use the aircraft type with the suffix.
  return {full:"November "+spellString(a.tail),short:a.short+" "+spellString(a.tail.slice(-3))};
}

export function prepareTraffic(book){
  const actors=new Map();
  for(const {who} of book.values())if(who)actors.set(who.id,who);
  for(const [key,line] of book){
    const a=actors.get(line.who?.id||line.target);
    if(!a)continue;
    const {text,take}=line;
    if(line.who){
      const who=registration(a),original=a.short+" "+spellString(a.tail);
      if(!text.includes(original))throw Error("No station ID in "+key);
      const readings={};
      for(const [form,name] of Object.entries(pilotIDs(a))){
        readings[form]={text:text.replace(original,name),take:name===original?take:form+"/"+(take||key)};
      }
      book.set(key,{...line,who,speaker:who.call,...readings.full,readings});
    }else{
      // Record each controller instruction once. A matching address in
      // the on-duty voice is prefixed just as it is for the student.
      const address="November "+spellString(a.tail)+", ";
      if(!text.startsWith(address))throw Error("Unknown addressee in "+key);
      book.set(key,{...line,text:text.slice(address.length),take:"atc/"+(take||key),addressee:registration(a)});
    }
  }
}
export function castController(line,crew){
  const voice=!line.who&&crew?.[line.station];
  if(!voice||voice===line.voice)return line;
  return {...line,voice,take:voice+"/"+(line.take||line.key)};
}

function safe(w,actor){
  // The flight and the recording may hold different instances of the
  // same registration. Exclude just this aircraft, never a similar ID.
  const self=w.planes.get(actor.id);
  const others=[w.cs.displayFull,...Array.from(w.planes.values(),a=>a!==self?a.actor?.call:null)];
  return canAbbreviate({body:actor.tail,shortChars:actor.tail.slice(-3)},others.filter(Boolean).map(call=>({call})));
}
export function addressTraffic(w,q){
  const actor=q.who||q.addressee;
  if(!actor||!w.field.tower)return;
  const plane=w.planes.get(actor.id);
  if(!plane)return;
  // Change the state at transmission time, never when the line enters
  // the queue. An expired clearance cannot authorize a short ID.
  if(plane.radio?.station!==q.station)plane.radio={station:q.station,established:false,short:false};
  const contact=plane.radio;
  if(q.who){
    const short=contact.short&&safe(w,actor);
    Object.assign(q,q.readings[short?"short":"full"]);
    // Once similar traffic requires full IDs, the controller must
    // reintroduce the suffix before this pilot uses it again.
    q.shortID=contact.short=short;
    contact.called=true;
  }else{
    const short=contact.established&&safe(w,actor);
    q.address="November "+spellString(short?actor.tail.slice(-3):actor.tail);
    q.text=q.address+", "+q.text;
    q.shortID=contact.short=short;
    if(contact.called)contact.established=true;
  }
}
