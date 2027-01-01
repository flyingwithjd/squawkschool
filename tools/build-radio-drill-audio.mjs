import {audioFile} from "../radio/js/voice-pack.js";
// Run after packaging. A fixed listening question can recover from a
// missing voice index using its station's exact recording. Reuse the MP3
// instead of generating duplicates in every offline phrase bank.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {questions,drillRole} from "../radio/js/drills.js";
import {towerStations} from "../radio/js/controller-voices.js";
import {recordings} from "../radio/data/recordings.js";
import {indexFor,recordedLine,prepareBank} from "../radio/js/recordings.js";

const file=new URL("../radio/data/natural.js",import.meta.url);
const audio=name=>new URL("../radio/audio/"+name,import.meta.url);
const marker="  // Station recordings from tools/build-radio-drill-audio.mjs";
const original=readFileSync(file,"utf8");
const fixed=original.split(marker)[0].replace(/\s*\};\s*$/,"").trimEnd().replace(/,$/,"");
const banks=new Map(),drills={};
for(const q of questions){
  const role=drillRole(q);
  if(role.startsWith("traffic") || fixed.includes("\n  "+JSON.stringify(q.text)+":"))continue;
  const name=indexFor(role,null,towerStations[q.towerId]?.name);
  if(!banks.has(name))banks.set(name,prepareBank(name,JSON.parse(readFileSync(audio(recordings[name]+".json"),"utf8"))));
  const line=recordedLine(banks.get(name),q.text,role);
  if(line?.length!==1 || !existsSync(audio(audioFile(line[0]))))throw Error("Missing "+name+" drill recording for "+q.text);
  drills[q.text]=line[0];
}
const out=fixed+",\n"+marker+"\n"+JSON.stringify(drills,null,2).slice(2,-2)+"\n};\n";
if(process.argv.includes("--check")){
  if(out!==original)throw Error("Listening clips are out of date. Run node tools/build-radio-drill-audio.mjs");
}else if(out!==original)writeFileSync(file,out);
console.log(Object.keys(drills).length+" fixed listening calls use their station recording.");
