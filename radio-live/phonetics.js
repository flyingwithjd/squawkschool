import {PHONETIC,DIGITS_WORD,VALID_LETTERS,spellChar} from "../radio/js/callsign.js?v=b64da88581";

// Draw without replacement across cards so a session exercises more
// than a handful of familiar suffixes. I and O belong in alphabet drills
// but are not used in U.S. registrations.
export function practiceDeck(kind="tails",random=Math.random){
  const chars=kind==="letters"?Object.keys(PHONETIC).join(""):VALID_LETTERS;
  const bag=[];
  function letter(exclude){
    if(!bag.length)bag.push(...chars);
    let i=Math.floor(random()*bag.length);
    if(bag[i]===exclude)i=(i+1)%bag.length;
    return bag.splice(i,1)[0];
  }
  return ()=>{
    const a=letter(),b=letter(a);
    if(kind==="letters")return a+b+letter(b);
    // Keep the practice cards independent of the small recorded roster.
    const number=100+Math.floor(random()*900);
    return "N"+(number===172?271:number)+a+b;
  };
}

const words=new Map([
  ...Object.entries(PHONETIC).map(([char,word])=>[word.toLowerCase().replace("-",""),char]),
  ...DIGITS_WORD.map((word,n)=>[word.toLowerCase(),String(n)]),
  ["alpha","A"],["juliet","J"],["whisky","W"],["quebec","Q"],
  ["nine","9"],["tree","3"],["fower","4"],["fife","5"],["ait","8"],
  ["oh","0"],["won","1"],["to","2"],["too","2"],["for","4"],["ate","8"]
]);
const normalize=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/[^a-z0-9]+/g," ").trim().replace(/\bx ray\b/g,"xray");
export const readWords=s=>[...s].map(ch=>spellChar(ch)).join(" ");

// Keep soft matches for noisy readings of “hint” inside the drill. Never send
// these aliases through the pilot parser or treat them as an answer.
export function hintCommand(text){
  const t=normalize(text).replace(/^please | please$/g,"")
    .replace(/^(?:(?:can|could|would|will)(?: you)? |(?:good|and) you )(?=give |show )/,"");
  if(/^(?:(?:a |the )?hint|help|help me|show (?:me )?(?:a |the )?(?:answer|hint))$/.test(t))return true;
  if(/^(?:give|(?:for|with) me) (?:a |the )?(?:hint|inch|end|ahead|in)$/.test(t))return true;
  return /^(?:give (?:me|us)|(?:can|could|may) i (?:get|have)|i need|i want)(?: a| the)?(?: hint| help| hand| ahead| end| inch| edge| in| him| eight)?$/.test(t);
}
export function heardSymbols(text){
  const t=normalize(text);
  if(!t)return "";
  let answer="";
  for(const token of t.split(" ")){
    const char=words.get(token)??(/^\d+$/.test(token)?token:null);
    if(!char)return "";
    answer+=char;
  }
  return answer;
}

// Select by the format of the exercise only. A well-formed wrong
// callsign must beat a lower-ranked answer, even when that answer would
// have matched the card. No target letters enter this function.
export function practiceFormat(reading,kind){
  const candidates=[reading.text,...(reading.alternatives||[])];
  const pattern=kind==="letters"?/^[A-Z]{3}$/:kind==="mic"?/^N?\d{3}[A-Z]{2}$/:/^N\d{3}[A-Z]{2}$/;
  const heard=heardSymbols(reading.text);
  if(pattern.test(heard)||kind==="tails"&&/^\d{3}[A-Z]{2}$/.test(heard))return reading;
  if(kind!=="mic"&&candidates.some(hintCommand))return reading;
  const text=candidates.find(candidate=>pattern.test(heardSymbols(candidate)));
  if(text)return {text};
}

// Keep whole numbers and phonetic words exact. A valid prefix can
// continue after a pause. A fresh full reading always starts over.
export function checkReading(target,reading,prior="",kind="tails"){
  const {text,alternatives=[]}=reading;
  if(kind!=="mic"&&[text,...alternatives].some(hintCommand))return {result:"hint"};
  let symbols=heardSymbols(text);
  if(kind==="mic"&&symbols==="N"+target)symbols=symbols.slice(1);
  if(!symbols)return {result:"unclear"};
  if(symbols===target)return {result:"right",symbols};
  if(prior&&target.startsWith(prior)&&target.startsWith(prior+symbols))symbols=prior+symbols;
  if(target===symbols)return {result:"right",symbols};
  if(target.startsWith(symbols))return {result:"partial",symbols};
  if(kind==="tails"&&symbols===target.slice(1))return {result:"prefix",symbols};
  let since=0;
  while(since<symbols.length&&symbols[since]===target[since])since++;
  return {result:"retry",symbols,since};
}
