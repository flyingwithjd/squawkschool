// Full takes for active-runway variants. Leave the guided trainer and
// the original bank intact. Build only phrases which actually changed.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {installTakes} from "./install-live-audio.mjs";
import {inventorySource} from "./radio-airtime.mjs";
import {spellString} from "../radio/js/callsign.js";
import {frequencyFields} from "../radio-live/fields.js";
import {recordedWeather} from "../radio-live/weather.js";
import {secondCrew,castController,towerReadings,wholeKey} from "../radio-live/contacts.js";
import {flightBook} from "../radio-live/runway-lines.js";
import {operatingField,ends} from "../radio-live/runways.js";

const hash=data=>createHash("sha256").update(data).digest("hex");
// The local speech renderer can start with a fragment of the donor's
// voice. For these voices record "Bravo." plus a 480 ms break and cut
// in the silent interval before the actual script. The cue is never
// sent over the air. Preserve alternate takes by script, across fields.
const selected=JSON.parse(readFileSync(new URL("./radio-wind-readings.json",import.meta.url)));
const jobs=[],keys=new Map();
function record(field,line){
  const {voice,take}=line,key=field.id+"/"+take;

  const role=voice==="atis"||voice==="awos"?voice:"squawk";
  const text=(line.tts||line.text).replaceAll("’","'").replace(/\bCirrus six\b/ig,"Cirrus, six").replace(/\bread back/ig,"reed back");
  const guided=role==="squawk"&&!/^(?:af|am)_/.test(voice);
  // Onyx sometimes pronounces these isolated addresses differently
  // from the taxi instructions. Keep the display string intact and
  // use the vowels in FAA AIM 4-2-7 for the recording.
  let pronunciation=text;
  if(field.id==="address"&&voice==="am_onyx")
    pronunciation=text.replace(/Whiskey Lima,$/,"Whiskey Lee mah,").replace(/Seven Kilo,$/,"Seven Key low,");
  if(voice==="af_kore"&&text==="turn right on Charlie, hold short of Kilo.")
    pronunciation=text.replace("right on","right, on");
  if(voice==="Jeremy_Q")pronunciation=text.replace(/\bSkylane\b/g,"Sky Lane");
  const identify=(seed,cue)=>"live"+hash([voice,pronunciation,seed,...cue?["cue"]:[]].join("|")).slice(0,14);
  // The parallel-runway ATIS uses the reviewed Liam word joins.
  const runwayJoins=voice==="atis"&&!!field.parallel;
  const first=guided?23:runwayJoins?8:7;
  const seed=selected[identify(first,guided)]??first,cue=guided;
  const id=identify(seed,cue);
  if(keys.has(key)){
    if(keys.get(key)!==id)throw Error("Conflicting script "+key);
    return;
  }
  keys.set(key,id);
  jobs.push({id,voice,role,text,key,seed,...runwayJoins?{runwayJoins}:{},...pronunciation!==text?{pronunciation}:{},...cue?{cue:true}:{}});
}
// A controller's full and abbreviated addresses are each a single
// reading. Reuse them on both ends of every runway, in that same voice.
function addresses(line){
  const {voice,addressee}=line;
  for(const address of towerReadings(line)){
    record({id:"whole"},{voice,take:wholeKey({...line,address}),text:address+", "+line.text});
  }
  if(!addressee)return;
  for(const chars of [addressee.tail,addressee.tail.slice(-3)]){
    const address="November "+spellString(chars);
    record({id:"address"},{voice,take:voice+"/"+address,text:address+","});
  }
}
for(const base of frequencyFields)for(const ops of ends[base.id]){
  const field=operatingField(base,ops);
  for(const report of field.reports){
    const line=recordedWeather(field,report);
    if(line.take?.includes("/"))record(field,line);
  }
  const lines=flightBook(field);
  for(const line of lines.values()){
    if(line.readings){
      // A plain alias points to the original recording in the shared bank.
      for(const form of Object.values(line.readings))if(form.take?.includes("/"))record(field,{...line,...form});
    }else{
      if(line.take)record(field,line);
      const alternate=castController(line,secondCrew);
      addresses(line);
      if(alternate!==line){
        record(field,alternate);
        addresses(alternate);
      }
    }
  }
}
if(process.argv[2]==="--install"){
  const {table}=installTakes(jobs,process.argv[3]);
  writeFileSync("radio-live/wind-takes.js",inventorySource(table,hash(JSON.stringify(jobs))));
  console.log(jobs.length,"runway and taxi transmissions installed");
}else console.log(JSON.stringify(jobs));
