import {radioFleet,callName,localRunway} from "../radio/data/frequency-calls.js?v=312a9326a0";

// The last mile on Butler's 45 is south of the field for 24 and
// north for 6. Check both the range and sector again at key-up.
export function closeSector(f){
  if(f.tower||f.id!=="KSQA")return;
  return {"6":"north","24":"south"}[f.rw];
}

export function addCtafLines(f,book){
  const bearing=closeSector(f);
  if(!bearing)return;
  for(const actor of radioFleet){
    const key=actor.id+".close45";
    const text=`${f.short} traffic, ${callName(actor)}, one mile ${bearing}, approaching ${f.side} downwind ${localRunway(f)}, ${f.short}.`;
    book.set(key,{...book.get(actor.id+".inbound"),key,text,take:f.rw+"/"+key});
  }
}
