// Verify the recorded text, speaker, registration and available prefix
// for every live variant. --scripts checks the plan before recording.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {frequencyFields} from "../radio-live/fields.js";
import {ends,operatingField} from "../radio-live/runways.js";
import {recordedWeather} from "../radio-live/weather.js";
import {flightBook} from "../radio-live/runway-lines.js";
import {towerReadings,wholeKey} from "../radio-live/contacts.js";
import {takeFor,prefixFor,radioParts} from "../radio-live/channel.js";
import {windTakes,clipMs,wordMs} from "../radio-live/wind-takes.js";
import {crewTakes,crewMs} from "../radio-live/crew-takes.js";
import {opusTrack} from "../radio-live/opus.js";
import {audioFile} from "../radio/js/voice-pack.js";
import {takeMs,baseTiming} from "../tools/radio-airtime.mjs";
import {channelBook} from "../radio/data/frequency-calls.js";
import {extraLines} from "../radio-live/lines.js";
import {AIRCRAFT_TYPES,buildCallsign,spellString} from "../radio/js/callsign.js";
import {indexFor,prepareBank,recordedLine} from "../radio/js/recordings.js";
import {recordings} from "../radio/data/recordings.js";

import {checkCompressed} from "./radio-compact-bank.mjs";
const scripts=process.argv.includes("--scripts");
const converted=checkCompressed();
const audio=path=>readFileSync(new URL("../radio/audio/"+path,import.meta.url));
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const jobs=JSON.parse(execFileSync(process.execPath,["tools/radio-wind-calls.mjs"],{
  cwd:fileURLToPath(new URL("../",import.meta.url)),maxBuffer:24*1024*1024
}));
const byKey=new Map(jobs.map(j=>[j.key,j]));
assert.equal(byKey.size,jobs.length);
const identities=new Map(),checked=new Set(),observed=new Set(),banks=new Map(),addresses=new Set();
function checkFile(id){
  assert.match(id,/^takes\/[a-z]{2}[a-f0-9]{16}$/);
  if(checked.has(id))return;
  const bytes=audio(audioFile(id));
  if(!converted.has(id))assert.equal(id.slice(-16),hash(bytes).slice(0,16),id);
  assert.ok(bytes.length>(audioFile(id).endsWith(".ogg")?500:1100),id);
  if(!scripts){
    if(clipMs[id]!==undefined)assert.equal(clipMs[id],takeMs(bytes,id),id);
    else{
      // This catalog comes from the speech encoder. Its Python round()
      // rounds exact half milliseconds to the nearest even millisecond.
      const ms=opusTrack(bytes).samples/48;
      const measured=ms%1===.5?2*Math.round((ms-.5)/2):Math.round(ms);
      assert.equal(crewMs[id],measured,id);
    }
  }
  checked.add(id);
}
if(!scripts){
  assert.deepEqual(wordMs,baseTiming().wordMs);
  assert.equal(Object.keys(windTakes).length,byKey.size);
  for(const j of jobs){
    const file=windTakes[j.key];
    checkFile(file);
    if(identities.has(j.id))assert.equal(identities.get(j.id),file,j.key);
    identities.set(j.id,file);
  }
  assert.equal(new Set(identities.values()).size,identities.size);
}
function checkAddress(role,voice,text){
  const name=indexFor(role,null,voice),id=name+"/"+text;
  if(addresses.has(id))return;
  if(!banks.has(name))banks.set(name,prepareBank(name,JSON.parse(audio(recordings[name]+".json"))));
  const clips=recordedLine(banks.get(name),text,role);
  assert.ok(clips?.length,id);
  for(const part of clips)assert.ok(takeMs(audio(audioFile(part)),part)>100,id);
  addresses.add(id);
}
const crews=[{tower:"James",ground:"af_kore"},{tower:"James",ground:"am_onyx"},
  {tower:"Nick",ground:"af_kore"},{tower:"Nick",ground:"am_onyx"}];
const norm=t=>t.replaceAll("’","'").replace(/\bCirrus six\b/ig,"Cirrus, six").replace(/\bread back/ig,"reed back");
let readings=0;
function verify(f,line,baseline){
  const {key,take,voice}=line;
  const full=f.id+"/"+(take||key);
  assert.equal(line.who?line.who.role:line.station,line.role,key);
  if(!line.who&&f.crew?.[line.station])assert.equal(voice,f.crew[line.station],full);
  for(const address of towerReadings(line)){
    const call={...line,address},id="whole/"+wholeKey(call);
    const job=byKey.get(id);
    assert.equal(job?.text,address+", "+norm(line.text),id);
    assert.equal(job.voice,voice,id);
    if(!scripts)assert.deepEqual(radioParts(f,call),{id:windTakes[id]},id);
    observed.add(id);
  }
  if(line.addressee){
    const {tail}=line.addressee;
    for(const id of [tail,tail.slice(-3)]){
      const address="November "+spellString(id),key="address/"+voice+"/"+address;
      checkAddress(line.role,voice,address);
      assert.equal(byKey.get(key)?.voice,voice,key);
      assert.equal(byKey.get(key)?.text,address+",",key);
      if(!scripts){
        // The shuffled cast has a newer recording for some fixed IDs.
        // Check the exact voice, spoken address and duration of the
        // active prefix as well as the legacy clip checked above.
        const prefix=prefixFor({voice,address});
        const entry=crewTakes[voice+"|"+address+","];
        assert.equal(prefix,entry?.[0]??windTakes[key],key);
        if(entry)assert.equal(crewMs[prefix],entry[1],key);
        checkFile(prefix);
      }
      observed.add(key);
    }
  }
  if(take?.includes("/")){
    const planned=byKey.get(full);
    assert.ok(planned,full);
    assert.equal(planned.text,norm(line.tts||line.text),full);
    assert.equal(planned.voice,voice,full);
    observed.add(full);
    if(!scripts)assert.equal(takeFor(f,key,line),windTakes[full],full);
  }else{
    // The other parallel can reuse an unchanged pilot recording. Check
    // its text and cast against the actual source clip.
    const src=baseline.get(take||key);
    assert.ok(src,full);
    assert.equal(line.text,src.text,full);
    assert.equal(line.voice,src.voice,full);
    checkFile(takeFor(f,key,line));
  }
  readings++;
}
for(const base of frequencyFields){
  const baseline=new Map([...channelBook(base),...base.metro?extraLines({...base,metro:false}):[],...extraLines(base)]);
  for(const ops of ends[base.id]){
    const f=operatingField(base,ops);
    for(const report of f.reports){
      const line=recordedWeather(f,report);
      if(line.take?.includes("/")){
        const key=f.id+"/"+line.take;
        assert.equal(byKey.get(key)?.text,norm(line.tts),key);
        assert.equal(byKey.get(key)?.voice,line.voice,key);
        observed.add(key);
      }
    }
    for(const crew of f.tower?crews:[{}]){
      const field={...f,crew};
      for(const line of flightBook(field).values()){
        if(!line.readings)verify(field,line,baseline);
        else for(const form of Object.values(line.readings))verify(field,{...line,...form},baseline);
      }
    }
  }
}
assert.deepEqual([...byKey.keys()].filter(k=>!observed.has(k)),[],"Unreachable recording");
for(const [role,voice,bank] of [["tower","Nick","tower-ksqi"],["tower","James","tower-ksqm"],
    ["ground","am_onyx","am_onyx"],["ground","af_kore","ground"],["departure","Greggy","departure"]]){
  assert.equal(indexFor(role,null,voice),bank);
  for(const type of AIRCRAFT_TYPES)for(const tail of ["N172SP","N816CM","N9240","N38XR"]){
    const cs=buildCallsign(tail,type.id);
    for(const text of [cs.fullSpoken,cs.abbrevSpoken])checkAddress(role,voice,text);
  }
}
// Missing variants must never fall through to a different instruction.
assert.equal(takeFor({id:"KSQM"},"tower.land",{take:"unknown/tower.land"}),undefined);
console.log({readings,variants:observed.size,addresses:addresses.size,verifiedFiles:checked.size,scripts});
