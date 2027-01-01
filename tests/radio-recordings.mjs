import {audioFile} from "../radio/js/voice-pack.js";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {transmissions,recordedTails} from "../tools/radio-transmissions.mjs";
import {weatherCalls} from "../tools/radio-weather-calls.mjs";
import {checkCast,trafficPilot,pilotVoicesByModel} from "../radio/js/traffic-voices.js";
import {recordings} from "../radio/data/recordings.js";
import {clipsByText} from "../radio/data/natural.js";
import {questions,drillRole} from "../radio/js/drills.js";
import {prepareBank,recordedLine,recordingKey,indexFor,isTrafficCall} from "../radio/js/recordings.js";
import {voiceParts,spokenRadio,pilotVoices} from "../radio/js/voice-pack.js";
import {assignControllers,towerStations} from "../radio/js/controller-voices.js";
import {buildCallsign,AIRCRAFT_TYPES,radioPrefixes} from "../radio/js/callsign.js";
import {course} from "../radio/data/school.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {towerAtis} from "../radio/data/regional.js";
import {buildAwosBroadcast} from "../radio/data/missions.js";

// Preserve integrity checks across encodings. Source MP3 IDs are content
// hashes. Transcoded files are checked against a complete ID + byte digest.
import {checkCompressed} from "./radio-compact-bank.mjs";
const file=name=>new URL("../radio/audio/"+name,import.meta.url);
checkCompressed();
const banks={}, byId=new Map();
for(const [name,src] of Object.entries(recordings)){
  const data=readFileSync(file(src+".json"));
  assert.ok(src.endsWith(createHash("sha256").update(data).digest("hex").slice(0,14)));
  const lines=JSON.parse(data);
  for(const [words,id] of Object.entries(lines)){
    assert.match(id,/^takes\/(?:mt|rt)[a-f0-9]{16}$/);
    const clip=readFileSync(file(audioFile(id)));
    assert.ok(clip.length>500,id);
    if(audioFile(id).endsWith(".mp3"))assert.ok(id.endsWith(createHash("sha256").update(clip).digest("hex").slice(0,16)),id);
    assert.equal(recordingKey(words),words);
  }
  const bank=prepareBank(name,lines);
  banks[name]=bank;
  for(const [words,id] of Object.entries(bank.clips)){
    if(byId.has(id))assert.equal(byId.get(id),words,id);
    byId.set(id,words);
  }
}
const airportLines=transmissions({byAirport:true});
// With the usual visitor's tail on the student's plane, a Bonanza
// makes the occupied-runway call at Butler County instead.
assert.ok(airportLines.some(({role,text})=>role==="traffic2" &&
  /Butler County traffic, Bonanza eight eight bravo, still on Runway two four/i.test(text)));
const twinVisitor=airportLines.filter(({text})=>/^Twin Star traffic, Diamond three six delta,/i.test(text));
assert.ok(twinVisitor.length>=10);
assert.ok(twinVisitor.every(({text})=>/Twin Star\.$/.test(text)));
assert.ok(!airportLines.some(({text})=>/^Twin Star traffic, Twin Star /i.test(text)));
assert.ok(airportLines.some(({text})=>/^Butler County traffic, Twin Star three six delta,/i.test(text)));
const names=[...new Set([...airportLines.map(x=>x.role),"atis","awos",...Object.keys(pilotVoices)])];
const subset=process.argv.slice(2);
for(const role of subset.length?subset:names)assert.ok(banks[role],role+" recordings missing");
let fixed=0,custom=0,weather=0;
const addr=buildCallsign(), student=buildCallsign("N281QZ","Vision Jet");
function confirm(line,text,role) {
  assert.ok(line?.length,role+" missing "+text);
  assert.equal(line.map(id=>byId.get(id)).join(" "),recordingKey(spokenRadio(text,role)),role+" / "+text);
}
// Check the actual per-airport indexes too. The old voice bank cannot
// mask a missing recording, even for newly generated tail numbers.
// Exercise every combination of the three two-voice aircraft. Check the
// exact file, not a legacy phrase that happens to have the same words.
const combinations=new Set(),used=new Set(),scripts=airportLines.filter(x=>x.role.startsWith("traffic"));
assert.deepEqual(pilotVoicesByModel,{
  sf50:["Roscoe","Allen"], c172:["Hannah","Jeremy_Q"], pa28:["LC"],
  bonanza:["Sir_TJ"], sr22:["MrHat"], da42:["Hillbilly_Jim"], s2c:["af_aoede"],
  cub:["Glenn"], mooney:["af_jessica","Lara"]
});
for(const seed of [0,1,256,257,65536,65537,65792,65793]){
  const drills=[],flights=[],pilots=new Map();
  for(const {role,text,drill} of scripts){
    const caller=trafficPilot(spokenRadio(text,role),drill,seed);
    if(!caller){
      assert.ok(drill && !isTrafficCall(role,text),text);
      continue;
    }
    (drill?drills:flights).push(caller);
    if(pilots.has(caller.id))assert.equal(caller.voice,pilots.get(caller.id),text);
    pilots.set(caller.id,caller.voice);
    used.add(caller.voice);
    const name=indexFor(role,null,null,caller.slot);
    const line=recordedLine(banks[name],text,role);
    assert.match(line?.[0]||"",/^takes\/rt/,text);
    confirm(line,text,role);
    if(caller.slot)assert.notDeepEqual(line,recordedLine(banks[role],text,role),text);
  }
  // 88B and 44B replace one another. Both are excluded from background
  // chatter when a Bonanza is scripted (radio-traffic-identities).
  for(const alternate of ["bonanza eight eight bravo","bonanza four four bravo"]){
    checkCast(flights.filter(p=>p.id!==alternate));
  }
  checkCast(drills);
  combinations.add([...pilots.values()].join(","));
}
assert.equal(used.size,12);
assert.equal(combinations.size,8);
assert.throws(()=>checkCast([{id:"one",voice:"LC"},{id:"two",voice:"LC"}]),/assigned to both/);
for(const q of questions.filter(q=>drillRole(q)==="ground")){
  assert.deepEqual(recordedLine(banks.ground,q.text,"ground"),[clipsByText[q.text]],q.text);
}
for(const airport of ["KSQM","KSQR","KSQI"]){
  if(subset.length && !subset.includes("ground"))continue;
  const old={ground:"jane",approach:"af_kore",tower:"marius"};
  const roster=assignControllers("pilot",old,airport);
  assert.equal(roster.tower,towerStations[airport].name);
  assert.equal(roster.ground,"af_kore");
  assert.notEqual(roster.approach,"af_kore");
  assert.deepEqual(assignControllers("pilot",roster,airport),roster);
  const name=indexFor("ground",null,roster.ground);
  assert.equal(name,"ground");
  const calls=airportLines.filter(t=>t.airportId===airport && t.role==="ground");
  assert.ok(calls.length>5);
  for(const {text} of calls){
    const line=recordedLine(banks[name],text,"ground");
    confirm(line,text,"ground");
    assert.equal(line.length,1,name+" / "+text);
    const changed=text.replace(new RegExp(addr.fullTts,"i"),student.fullTts)
      .replace(new RegExp(addr.abbrevTts,"i"),student.abbrevTts);
    confirm(recordedLine(banks[name],changed,"ground"),changed,"ground");
    const fallback=voiceParts(text,"ground",null,roster.ground);
    assert.ok(fallback?.length && fallback.every(id=>id.startsWith("c1-af_kore-")),text);
    for(const id of fallback)assert.ok(readFileSync(file(audioFile(id))).length>500,id);
  }
}
for(const [airportId,voice] of Object.entries({KSQM:"James",KSQR:"Jeffrey",KSQI:"Nick"})){
  const {tower}=assignControllers("pilot",{tower:"marius"},airportId);
  assert.equal(tower,voice);
  const name=indexFor("tower",null,tower);
  assert.equal(name,"tower-"+airportId.toLowerCase());
  if(subset.length && !subset.includes("tower") && !subset.includes(name))continue;
  const bank=banks[name];
  assert.ok(bank,name);
  const calls=airportLines.filter(t=>t.airportId===airportId && t.role==="tower");
  assert.ok(calls.length>10);
  for(const {text} of calls){
    const line=recordedLine(bank,text,"tower");
    confirm(line,text,"tower");
    assert.equal(line.length,1,name+" / "+text);
    for(const {id} of AIRCRAFT_TYPES){
      const cs=buildCallsign("N281QZ",id);
      const changed=text.replace(new RegExp(addr.fullTts,"i"),cs.fullTts)
        .replace(new RegExp(addr.abbrevTts,"i"),cs.abbrevTts);
      confirm(recordedLine(bank,changed,"tower"),changed,"tower");
    }
  }
  for(const tail of recordedTails){
    const cs=buildCallsign(tail);
    const n=buildCallsign(tail,"November");
    for(const text of [cs.fullTts,cs.abbrevTts,n.fullTts,n.abbrevTts,n.slangTts,n.fullTts+", "+towerStations[airportId].preview]){
      const line=recordedLine(bank,text,"tower");
      confirm(line,text,"tower");
      assert.ok(line.length<=(text.includes(",")?2:1),name+" / "+text);
    }
  }
}
for(const {role,text,drill,airportId} of airportLines){
  for(const voice of role==="pilot"?Object.keys(pilotVoices):["pilot"]){
    // The listening room requests this station's actual voice. Keep
    // testing the generic fallback bank for the scripted flights.
    const controller=drill?towerStations[airportId]?.name:undefined;
    const name=indexFor(role,voice,controller);
    if(subset.length && !subset.includes(name))continue;
    const bank=banks[name];
    const legacy=voiceParts(text,role,voice,controller);
    if(!isTrafficCall(role,text))assert.ok(legacy?.length,role+" fallback / "+text);
    const take=recordedLine(bank,text,role);
    // Pilot calls in listening drills also need a current recording,
    // even when a legacy clip exists.
    if(role.startsWith("traffic") && /^[^,]+ traffic,/i.test(text)){
      assert.equal(take?.length,1,"Missing traffic recording: "+text);
    }
    if(take){assert.equal(take.length,1,role+" / "+text); confirm(take,text,role);}
    else assert.equal(legacy.length,1,role+" / "+text);
    fixed++;
    const changed=text.replace(new RegExp(addr.fullTts,"i"),student.fullTts)
      .replace(new RegExp(addr.abbrevTts,"i"),student.abbrevTts);
    if(changed!==text){
      const pieces=recordedLine(bank,changed,role);
      confirm(pieces,changed,role);
      assert.ok(!take?.includes(pieces[0]) || role==="pilot",changed);
      custom++;
    }
  }
}
for(const {role,text} of weatherCalls()){
  if(subset.length && !subset.includes(role))continue;
  const result=recordedLine(banks[role],text,role);
  confirm(result,text,role);
  assert.match(result[0],/^takes\/rt/,text);
  assert.equal(result.length,1,text);
}
for(const meta of course) {
  const {airportId,crosswindBank,departureRunway,lahso}=meta;
  const ap=createAirport(airportId,{crosswindBank});
  const towered=ap.type==="towered",role=towered?"atis":"awos";
  if(subset.length && !subset.includes(role))continue;
  const w={...randomWeather(airportId,ap),departureRunway,lahso};
  const msg=towered?runwayPlan(airportId,{crosswindBank}).scenario(towerAtis(w,ap.name,crosswindBank)).broadcast:buildAwosBroadcast(ap,w);
  const text=msg.tts || msg.text;
  const parts=recordedLine(banks[role],text,role);
  confirm(parts,text,role);
  assert.equal(parts.length,towered?5:4,text);
  weather++;
}
for(const tail of recordedTails){
  const address=buildCallsign(tail);
  for(const name of ["tower","ground","departure","approach",...Object.keys(pilotVoices)]){
    if(subset.length && !subset.includes(name))continue;
    const role=Object.hasOwn(pilotVoices,name)?"pilot":name;
    const tests=[address.fullTts,address.abbrevTts];
    if(role==="pilot"){
      // The make can be a separate recording. The preset registration
      // itself should be spoken in one take, including after "Diamond".
      for(const type of radioPrefixes){
        const call=buildCallsign(tail,type).fullTts;
        const pieces=recordedLine(banks[name],call,role);
        confirm(pieces,call,role);
        assert.ok(pieces.length<=2,name+" "+call);
      }
    }
    if(role!=="tower"){
      const november=buildCallsign(tail,"November");
      tests.push(november.fullTts,november.abbrevTts,address.slangTts);
    }
    for(const text of tests){
      const pieces=recordedLine(banks[name],text,role);
      confirm(pieces,text,role);
      assert.equal(pieces.length,1,name+" "+text);
    }
  }
}
console.log({fixed,custom,weather});
