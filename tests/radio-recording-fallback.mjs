// Simulate missing indexes and individual MP3s independently of device speech.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {prepareTransmission} from "../radio/js/recordings.js";
import {voiceParts} from "../radio/js/voice-pack.js";

const requested=[];
const nativeFetch=globalThis.fetch;
const context={
  sampleRate:24000,
  decodeAudioData:async()=>({length:100,duration:.004,getChannelData:()=>[.1]}),
  createBuffer:()=>({copyToChannel(){},getChannelData:()=>[.1]})
};
const abort=new AbortController();
let failIndex=false,failAudio=false;
globalThis.fetch=async url=>{
  requested.push(url.pathname.split("/audio/").at(-1));
  if(url.pathname.endsWith(".json")){
    if(failIndex)return new Response(null,{status:503});
    return new Response(readFileSync(url));
  }
  if(failAudio && url.pathname.includes("/takes/"))return new Response(null,{status:503});
  return new Response(readFileSync(url));
};
try{
  const call={role:"tower",controllerVoice:"marius",
    text:"Skyhawk One Seven Two Sierra Papa, turn right base now, Runway three two, cleared to land."};
  const backup=[...new Set(voiceParts(call.text,call.role))].map(id=>id+".mp3");
  assert.ok(backup.length>1);
  failIndex=true;
  await prepareTransmission(context,call,abort.signal);
  assert.match(requested.shift(),/^takes\/tower-.*\.json$/);
  assert.deepEqual(requested.splice(0),backup);

  await prepareTransmission(context,{...call,controllerVoice:"James"},abort.signal);
  assert.match(requested.shift(),/^takes\/tower-ksqm-.*\.json$/);
  assert.deepEqual(requested.splice(0),backup);
  failIndex=false;
  failAudio=true;
  await prepareTransmission(context,call,abort.signal);
  const [index,first,retry,...fallback]=requested.splice(0);
  assert.match(index,/^takes\/tower-.*\.json$/);
  assert.match(first,/^takes\/mt.*\.mp3$/);
  assert.equal(first,retry);
  assert.deepEqual(fallback,backup);

  failAudio=false;
  await prepareTransmission(context,call,abort.signal);
  assert.deepEqual(requested.splice(0),[first],"The role index stays cached");
  const alfa={role:"pilot",text:"Butler County traffic, Skyhawk one seven two Sierra Papa, taxiing from the FBO ramp to runway two four via Alfa, Butler County."};
  await prepareTransmission(context,alfa,abort.signal);
  assert.equal(requested.length,2);
  assert.match(requested[1],/^takes\/rt.*\.mp3$/);
  requested.length=0;
  await assert.rejects(prepareTransmission(context,{...alfa,text:"A completely unscripted student reply."},abort.signal),/No available recording/);
  assert.deepEqual(requested,[]);
  console.log("Whole calls, index caching, recording and index failures, and device handoff passed");
}finally{
  globalThis.fetch=nativeFetch;
}
