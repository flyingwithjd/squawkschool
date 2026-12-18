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
  // A stale assignment or missing whole take must not bring back the old
  // International Ground voice, including during the final taxi to parking.
  const ground={role:"ground",controllerVoice:"ground-ksqi",
    text:"Skyhawk One Seven Two Sierra Papa, International Ground, taxi to the FBO via Bravo."};
  const kore=[...new Set(voiceParts(ground.text,ground.role,null,ground.controllerVoice))].map(id=>id+".mp3");
  assert.ok(kore.length>1 && kore.every(id=>id.startsWith("c1-af_kore-")));
  failIndex=true;
  await prepareTransmission(context,ground,abort.signal);
  assert.match(requested.shift(),/^takes\/ground-ksqi-.*\.json$/);
  assert.deepEqual(requested.splice(0),kore);
  failIndex=false;
  failAudio=true;
  await prepareTransmission(context,ground,abort.signal);
  const [groundIndex,whole,second,...parts]=requested.splice(0);
  assert.match(groundIndex,/^takes\/ground-ksqi-.*\.json$/);
  assert.match(whole,/^takes\/rt.*\.mp3$/);
  assert.equal(whole,second);
  assert.deepEqual(parts,kore);
  failAudio=false;
  await prepareTransmission(context,ground,abort.signal);
  assert.deepEqual(requested.splice(0),[whole]);
  const alfa={role:"pilot",text:"Butler County traffic, Skyhawk one seven two Sierra Papa, taxiing from the FBO ramp to runway two four via Alfa, Butler County."};
  await prepareTransmission(context,alfa,abort.signal);
  assert.equal(requested.length,2);
  assert.match(requested[1],/^takes\/rt.*\.mp3$/);
  requested.length=0;
  await assert.rejects(prepareTransmission(context,{...alfa,text:"A completely unscripted student reply."},abort.signal),/No available recording/);
  assert.deepEqual(requested,[]);
  // The original traffic bank used the same voice for multiple airplanes.
  // A transient error should retry the assigned pilot, never play a stand-in.
  const visitor={role:"traffic1",text:"Twin Star traffic, Bonanza four four Bravo, three miles straight in runway three zero, Twin Star."};
  failIndex=true;
  await assert.rejects(prepareTransmission(context,visitor,abort.signal),/index unavailable/);
  assert.equal(requested.length,2);
  assert.match(requested[0],/^takes\/traffic1-.*\.json$/);
  assert.equal(requested[0],requested[1]);
  requested.length=0;
  failIndex=false;
  failAudio=true;
  await assert.rejects(prepareTransmission(context,visitor,abort.signal),/clip unavailable/);
  assert.equal(requested.length,3);
  const [,take,retryTake]=requested.splice(0);
  assert.equal(take,retryTake);
  failAudio=false;
  await prepareTransmission(context,visitor,abort.signal);
  assert.deepEqual(requested.splice(0),[take]);
  await prepareTransmission(context,{role:"traffic1",text:"You have announced inbound twice. The frequency is quiet."},abort.signal);
  assert.equal(requested.length,1);
  console.log("Whole calls, index caching, recording and index failures, and device handoff passed");
}finally{
  globalThis.fetch=nativeFetch;
}
