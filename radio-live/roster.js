import {tails,slots,jetVoices} from "./cast.js?v=b64da88581";
import {draw} from "./random.js?v=b64da88581";
import {canAbbreviate,spellString} from "../radio/js/callsign.js?v=b64da88581";

const roles=Object.fromEntries(Object.entries(slots).flatMap(([voice,group])=>group.split(" ").map(key=>["tr-"+key,voice])));
const storageKey="sqs.radio.cast.v1";
const deckVersion=2;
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

// Approximate suffix mix by family (digits only, one letter, two).
// Source: FAA registration master and aircraft reference, 2026-10-16.
// Draw without replacement. Keep every available form possible for practice.
const suffixMix={
  skyhawk:[20,52,28],skylane:[14,55,31],cherokee:[18,65,17],
  bonanza:[5,65,30],mooney:[7,67,26],cirrus:[1,10,89],
  diamond:[1,10,89],visionjet:[1,7,92]
};
const suffixCount=t=>t.length-t.match(/^\d+/)[0].length;
const group=Object.fromEntries(tails.map(t=>[t,suffixCount(t)]));
const sizes=[0,1,2].map(k=>tails.filter(t=>group[t]===k).length);
function preferred(list,key,random){
  const model=key.toLowerCase().replace(/^tr-/,"").replace(/\s/g,"").replace(/\d.*/,"");
  const family={cessna:"skyhawk",archer:"cherokee",warrior:"cherokee",piper:"cherokee",twinstar:"diamond"}[model]||model;
  const weights=suffixMix[family];
  if(!weights)return shuffled(list,random);
  return list.map(t=>({t,rank:-Math.log1p(-random())*sizes[group[t]]/weights[group[t]]}))
    .sort((a,b)=>a.rank-b.rank).map(row=>row.t);
}

// Each recording exists for every registration in this deck. Choose a
// matching, rather than rolling independently and hoping the last aircraft
// has a number left. An augmenting path can move an earlier assignment.
function match(keys,options){
  const held=new Map();
  function place(key,seen){
    // Take the best free choice before displacing a different aircraft.
    for(const opt of options.get(key)){
      if(!held.has(opt)){held.set(opt,key);return true;}
    }
    for(const opt of options.get(key)){
      if(seen.has(opt))continue;
      seen.add(opt);
      if(place(held.get(opt),seen)){
        held.set(opt,key);
        return true;
      }
    }
    return false;
  }
  for(const key of keys)if(!place(key,new Set()))return null;
  return Object.fromEntries([...held].map(([value,key])=>[key,value]));
}

function nextStudent(prior,random,type){
  const bag=prior.deck===deckVersion&&Array.isArray(prior.bag)?[...new Set(prior.bag.filter(t=>tails.includes(t)&&t!==prior.student))]:[];
  if(bag.length)return bag;
  const fresh=preferred(tails,type,random);
  if(fresh[0]===prior.student)fresh.push(fresh.shift());
  return fresh;
}

export function makeCast(prefs,prior={},random=Math.random){
  const bag=nextStudent(prior,random,prefs.type||"Skyhawk");
  const student=bag.shift();
  const available=tails.filter(body=>canAbbreviate({body,shortChars:body.slice(-3)},[{call:student}]));
  // A voice can fly several aircraft in one flight. Remember every
  // pairing across three flights, even when the airport changes.
  const recent=prior.paired?[{paired:prior.paired,jets:prior.jets},
    ...(Array.isArray(prior.recent)?prior.recent.slice(0,2):[])]:[];
  function rotate(keys,depth,options){
    for(let n=Math.min(depth,recent.length);n>=0;n--){
      const past=recent.slice(0,n);
      const candidates=new Map(keys.map(k=>[k,preferred(options(k,past),k,random)]));
      const result=match(keys,candidates);
      if(result)return result;
    }
    throw Error("No unambiguous traffic roster");
  }
  const ids=rotate(shuffled(Object.keys(roles),random),3,(key,past)=>available.filter(t=>
    !(past.length&&t===prior.student)&&!past.some(h=>h?.paired?.[t]===roles[key])));
  // Four airline crews need a choice between at least two voices, or
  // a four-flight loop would simply repeat in the same order.
  const fleet=rotate(jets,2,(key,past)=>jetVoices.filter(v=>!past.some(h=>h?.jets?.[key]===v)));
  const paired=Object.fromEntries(Object.entries(ids).map(([id,tail])=>[tail,roles[id]]));
  const info=["India","Oscar",null,null,null][Math.floor(random()*5)];
  return {cast:{ids,jets:fleet,info},tail:"N"+student,history:{deck:deckVersion,bag,student,paired,jets:fleet,recent:recent.slice(0,2)}};
}

// A replay or listen → join reuses its cast. New flights, including a
// second visit to a shared exercise, advance the same shuffle. Never
// import a saved or hand-entered registration from an older release.
export function assignFlight(config,prefs,shared=false){
  if(config.cast)return config;
  let prior=last;
  try{prior=JSON.parse(localStorage.getItem(storageKey))||last;}catch{}
  const {cast,tail,history}=makeCast(prefs,prior);
  if(shared)cast.info=["India","Oscar",null,null,null][Math.floor(draw(config,"atis",0)*5)];
  last=history;
  try{localStorage.setItem(storageKey,JSON.stringify(history));}catch{}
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
