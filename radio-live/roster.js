import {tails,slots,jetVoices} from "./cast.js?v=557c2abf23";
import {draw} from "./random.js?v=557c2abf23";
import {canAbbreviate,spellString,validTail,sanitizeTail} from "../radio/js/callsign.js?v=557c2abf23";

const roles=Object.fromEntries(Object.entries(slots).flatMap(([voice,group])=>group.split(" ").map(key=>["tr-"+key,voice])));
const storageKey="sqs.radio.cast.v1";
const jets=["airline-452","airline-827","airline-216","airline-635"];
let last={};

function shuffled(list,random){
  const a=[...list];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

// Each recording exists for every registration in this deck. Choose a
// matching, rather than rolling independently and hoping the last aircraft
// has a number left. An augmenting path can move an earlier assignment.
function match(keys,options){
  const held=new Map();
  function place(key,seen){
    for(const opt of options.get(key)){
      if(seen.has(opt))continue;
      seen.add(opt);
      if(!held.has(opt)||place(held.get(opt),seen)){
        held.set(opt,key);
        return true;
      }
    }
    return false;
  }
  for(const key of keys)if(!place(key,new Set()))return null;
  return Object.fromEntries([...held].map(([value,key])=>[key,value]));
}

function nextStudent(prior,random){
  const bag=Array.isArray(prior.bag)?[...new Set(prior.bag.filter(t=>tails.includes(t)&&t!==prior.student))]:[];
  if(bag.length)return bag;
  const fresh=shuffled(tails,random);
  if(fresh[0]===prior.student)fresh.push(fresh.shift());
  return fresh;
}

export function makeCast(prefs,prior={},random=Math.random){
  const bag=nextStudent(prior,random);
  const student=prefs.rotate===false&&validTail(prefs.tail)?sanitizeTail(prefs.tail).slice(1):bag.shift();
  const available=tails.filter(body=>canAbbreviate({body,shortChars:body.slice(-3)},[{call:student}]));
  // A voice can fly several aircraft in one flight. Remember every
  // pairing across three flights, even when the airport changes.
  const recent=prior.paired?[{paired:prior.paired,jets:prior.jets},
    ...(Array.isArray(prior.recent)?prior.recent.slice(0,2):[])]:[];
  function rotate(keys,depth,options){
    for(let n=Math.min(depth,recent.length);n>=0;n--){
      const past=recent.slice(0,n);
      const candidates=new Map(keys.map(k=>[k,shuffled(options(k,past),random)]));
      const result=match(keys,candidates);
      if(result)return result;
    }
    throw Error("No unambiguous traffic roster");
  }
  const ids=rotate(Object.keys(roles),3,(key,past)=>available.filter(t=>
    !(past.length&&t===prior.student)&&!past.some(h=>h?.paired?.[t]===roles[key])));
  // Four airline crews need a choice between at least two voices, or
  // a four-flight loop would simply repeat in the same order.
  const fleet=rotate(jets,2,(key,past)=>jetVoices.filter(v=>!past.some(h=>h?.jets?.[key]===v)));
  const paired=Object.fromEntries(Object.entries(ids).map(([id,tail])=>[tail,roles[id]]));
  const info=["India","Oscar",null,null,null][Math.floor(random()*5)];
  return {cast:{ids,jets:fleet,info},tail:"N"+student,history:{bag,student,paired,jets:fleet,recent:recent.slice(0,2)}};
}

// Persist only the shuffle state. A replay or listen → join reuses the
// existing cast. Shared exercise seeds get a reproducible, independent draw.
export function assignFlight(config,prefs,shared=false){
  if(config.cast)return config;
  let prior=last,random=Math.random;
  if(shared){
    let index=0;
    prior={};
    random=()=>draw(config,"crew",index++);
  }else{
    try{prior=JSON.parse(localStorage.getItem(storageKey))||last;}catch{}
  }
  const {cast,tail,history}=makeCast(prefs,prior,random);
  if(!shared){
    last=history;
    try{localStorage.setItem(storageKey,JSON.stringify(history));}catch{}
  }
  return {...config,tail,type:prefs.type,cast};
}

// The traffic scheduler, radio scripts and map must refer to the same
// aircraft object. Keep the per-flight registrations out of the templates.
const byCast=new WeakMap();
export function assigned(actor,field){
  const tail=field.cast?.ids[actor.id];
  if(!tail)return actor;
  let group=byCast.get(field.cast);
  if(!group)byCast.set(field.cast,group=new Map());
  const known=group.get(actor.id);
  if(known?.tail===tail)return known;
  const spoken=actor.short+" "+spellString(tail);
  const assigned={...actor,tail,call:actor.short+" "+tail,spoken,displaySpoken:spoken};
  group.set(actor.id,assigned);
  return assigned;
}
