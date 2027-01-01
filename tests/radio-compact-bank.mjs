// One digest of sorted IDs and file hashes covers every converted take
// without a lookup table in the student's download.
import assert from "node:assert/strict";
import {readdirSync,readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {audioFile} from "../radio/js/voice-pack.js";
import {opusTrack} from "../radio-live/opus.js";
import {pathToFileURL} from "node:url";

export function checkCompressed(){
  const base=new URL("../radio/audio/",import.meta.url);
  const ids=["","takes/"].flatMap(dir=>readdirSync(new URL(dir,base))
    .filter(f=>f.endsWith(".ogg")&&!(dir&&f.startsWith("op")))
    .map(f=>dir+f.slice(0,-4))).sort();
  assert.equal(ids.length,25542);
  const hash=createHash("sha256");
  for(const id of ids){
    assert.equal(audioFile(id),id+".ogg");
    const file=readFileSync(new URL(audioFile(id),base));
    const meta=opusTrack(file);
    assert.ok(meta.samples>0&&meta.frames.length>0,id);
    hash.update(id+" "+createHash("sha256").update(file).digest("hex")+"\n");
  }
  assert.equal(hash.digest("hex"),"98261a48df7c418edf7fae2d11eadca09440a9363f174d8b5094f8bf8426c7ae");
  console.log("Verified",ids.length,"compact recordings and Opus timing headers.");
  return new Set(ids);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)checkCompressed();
