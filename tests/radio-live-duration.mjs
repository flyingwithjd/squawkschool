// Drive the simulated receiver with the actual clips, including the
// callsign prefixed to Ground, Tower and Departure instructions.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {takeFor} from "../radio-live/channel.js";
import {recordings} from "../radio/data/recordings.js";
import {indexFor,prepareBank,recordedLine} from "../radio/js/recordings.js";

const audio=file=>readFileSync(new URL("../radio/audio/"+file,import.meta.url));
const banks=new Map(),clips=new Map(),prefixes=new Map();
function length(file){
  if(!clips.has(file)){
    const bytes=audio(file+".mp3");
    let i=bytes.indexOf("Info");
    if(i<0)i=bytes.indexOf("Xing");
    assert.ok(i>=0,file);
    // 24 kHz MPEG-2 layer III, 576 samples per frame.
    clips.set(file,bytes.readUInt32BE(i+8)*.024);
  }
  return clips.get(file);
}
function address(role,text){
  if(!text)return 0;
  const key=role+"/"+text;
  if(!prefixes.has(key)){
    const name=indexFor(role,null,"James");
    if(!banks.has(name))banks.set(name,prepareBank(name,JSON.parse(audio(recordings[name]+".json"))));
    const ids=recordedLine(banks.get(name),text,role);
    assert.ok(ids?.length,key);
    prefixes.set(key,ids.reduce((s,id)=>s+length(id),0));
  }
  return prefixes.get(key);
}
export function recordedSeconds(w,q,rate=1){
  const file=takeFor(w.field,q.key);
  assert.ok(file,q.key);
  return (address(q.role,q.address)+length(file)+.09)/(q.slow?.76:rate);
}
