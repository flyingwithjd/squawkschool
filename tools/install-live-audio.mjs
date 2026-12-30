// Only the isolated, reviewed pack reaches the live receiver. Reject an
// incomplete index or a damaged clip before replacing either script map.
import {readFileSync,existsSync,copyFileSync} from "node:fs";
import {resolve} from "node:path";
import {createHash} from "node:crypto";
import {audioFile} from "../radio/js/voice-pack.js";
import {opusTrack} from "../radio-live/opus.js";

export function installTakes(jobs,folder){
  const audio=resolve(folder,"radio/audio");
  const records=JSON.parse(readFileSync(resolve(audio,"takes/inventory.json")));
  if(Object.keys(records).length!==jobs.length)throw Error("Unexpected script count");
  const files=new Map(),table={};
  for(const {key} of jobs){
    const id=records[key];
    if(!/^takes\/op[a-f0-9]{16}$/.test(id))throw Error("No compact recording for "+key);
    if(!files.has(id)){
      const path=audioFile(id),src=resolve(audio,path),dest="radio/audio/"+path;
      const bytes=readFileSync(src);
      const hash=createHash("sha256").update(bytes).digest("hex").slice(0,16);
      if(!id.endsWith(hash))throw Error("Corrupt recording "+path);
      const ms=Math.round(opusTrack(bytes).samples/48);
      if(existsSync(dest)){
        if(!bytes.equals(readFileSync(dest)))throw Error("Audio conflict "+dest);
      }else copyFileSync(src,dest);
      files.set(id,[hash,ms]);
    }
    table[key]=files.get(id);
  }
  return {records,table};
}
