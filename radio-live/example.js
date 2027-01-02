import {prepareBank,recordedLine,recordingKey} from "../radio/js/recordings.js?v=b64da88581";
import {examples} from "./help-takes.js?v=b64da88581";
import {exampleTakes} from "./crew-takes.js?v=b64da88581";

// The controller and the student pilot have separate banks. Never
// substitute a nearby runway, a default aircraft or a device voice.
const pilot=prepareBank("pilot",{...examples,...exampleTakes});
const ranges=["zero","one","two","three","four","five","six","seven","eight","niner","ten","eleven","twelve"];
const spoken=text=>text.replaceAll("’","'")
  .replace(/\b(\d+|nine)(?= miles?\b)/gi,(s,n)=>n.toLowerCase()==="nine"?"niner":ranges[+n]??s);
export function exampleParts(text){
  const words=spoken(text);
  if(/\d/.test(words))return null;
  return recordedLine(pilot,words,"pilot");
}

// Readback clauses are recorded as a whole. When a custom address or
// request comes from another clip, add a tiny breath at an actual comma.
// Never introduce pauses in the middle of an ID or runway number.
export function examplePauses(text,parts){
  if(parts.length<2||!text.includes(","))return;
  const stops=new Set(),words=[];
  for(const clause of spoken(text).split(",")){
    words.push(...recordingKey(clause).split(" "));
    stops.add(words.length);
  }
  let start=0;
  const pauses=[];
  for(const part of parts){
    let end=Math.min(words.length,start+pilot.words);
    while(end>start&&pilot.clips[words.slice(start,end).join(" ")]!==part)end--;
    if(end===start)return;
    pauses.push(stops.has(end)&&end<words.length?.12:0);
    start=end;
  }
  return pauses;
}
