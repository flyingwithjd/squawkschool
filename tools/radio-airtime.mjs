// Record real file times with the voice inventory. A frequency that
// nobody is monitoring must not have to download or play its traffic.
import {opusTrack} from "../radio-live/opus.js";
import {audioFile} from "../radio/js/voice-pack.js";
import {sampleWindow} from "../radio-live/clip-time.js";
import {readFileSync} from "node:fs";
import {frequencyTakes} from "../radio/data/frequency-audio.js";
import {liveTakes} from "../radio-live/takes.js";
import {recordings} from "../radio/data/recordings.js";
import {indexFor,recordingKey,prepareBank} from "../radio/js/recordings.js";
import {radioPrefixes,spellString,VALID_LETTERS} from "../radio/js/callsign.js";

export function takeMs(bytes,id){
  if(bytes.length>=4&&bytes[0]===79&&bytes[1]===103&&bytes[2]===103&&bytes[3]===83)return Math.round(opusTrack(bytes).samples/48);
  const window=sampleWindow(bytes);
  if(!window)throw Error("Unexpected MP3 header for "+id);
  return Math.round(window.samples/24);
}

export function baseTiming(){
  const clipMs={},wordMs={};
  const read=id=>readFileSync("radio/audio/"+id);
  const duration=id=>takeMs(read(audioFile(id)),id);
  for(const id of new Set([...Object.values(frequencyTakes),...Object.values(liveTakes)]))
    clipMs[id]=duration(id);

  // Keep the exact same phrase boundaries as recordedLine for arbitrary
  // student registrations. Some banks have a whole callsign in one file.
  const tokens=new Set(recordingKey(radioPrefixes.join(" ")+" "+spellString(VALID_LETTERS+"0123456789")).split(" "));
  for(const [role,voice] of [["tower","Nick"],["tower","James"],["ground","af_kore"],
      ["ground","am_onyx"],["departure","Greggy"]]){
    const name=indexFor(role,null,voice);
    const {clips}=prepareBank(name,JSON.parse(read(recordings[name]+".json")));
    const entries={};
    for(const [words,id] of Object.entries(clips))
      if(words.split(" ").every(w=>tokens.has(w)))entries[words]=duration(id);
    wordMs[name]=entries;
  }
  return {clipMs,wordMs};
}

// Keep a single hash and duration per row for the whole-runway takes.
// The two lookups are derived together so a resort cannot detach a time.
export function inventorySource(records,stamp){
  const {clipMs,wordMs}=baseTiming();
  return [
    "// Generated from tools/radio-wind-calls.mjs · "+stamp,
    "export const wordMs = "+JSON.stringify(wordMs,null,2)+";",
    "export const clipMs = "+JSON.stringify(clipMs,null,2)+";",
    "export const windTakes={};",
    "for(const [key,[hash,ms]] of Object.entries("+JSON.stringify(records).replaceAll('],\"','],\n  \"')+")){",
    '  const id="takes/op"+hash;',
    "  windTakes[key]=id;",
    "  clipMs[id]=ms;",
    "}",
    ""
  ].join("\n");
}
