import {arrivals} from "../radio/data/cross-country.js";
// node tests/radio-p7-corpus.mjs --json > corpus.json
// Only "spoken" goes to a speech synthesizer. The evaluation spec and context
// are available to a separate grader by importing collectP7Corpus().
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {pathToFileURL} from "node:url";
import {course,practiceCases,randomPractice} from "../radio/data/school.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {progressiveTaxi} from "../radio/data/progressive-taxi.js";
import {AIRCRAFT_TYPES,buildCallsign,randomTail} from "../radio/js/callsign.js";
import {pilotVoices,voiceParts} from "../radio/js/voice-pack.js";
import {spokenPilotCall} from "../radio/js/phraseology.js";

// Match the classifier's spelling and token boundaries. Keep digit groups,
// directional words and taxiway order intact, even on a wrong readback.
export function normalizeP7Text(text) {
  return text.toLowerCase().replace(/['’]/g,"")
    .replace(/\bfbo\b/g,"f b o").replace(/\bvfr\b/g,"v f r")
    .replace(/\balfa\b/g,"alpha").replace(/\bjuliett\b/g,"juliet")
    .replace(/\bx[- ]ray\b/g,"xray").replace(/[^a-z0-9]+/g," ").trim();
}

function* flight(m,variant,options={},callsign=buildCallsign("N172SP")) {
  const airport=m.airportId, scenario=m.id;
  const selection=m.runways || (m.crosswindBank?{crosswindBank:true}:{});
  const field=createAirport(airport,selection);
  const weather=randomWeather(airport,field);
  if(m.departureRunway)weather.departureRunway=m.departureRunway;
  if(m.lahso)field.lahso=weather.lahso=true;
  const raw=m.build(callsign,weather,"real",options);
  const progressive=variant.startsWith("progressive");
  if(progressive){
    progressiveTaxi(raw,callsign,new Set());
    const key=variant==="progressive-initial"?"progressiveInitial":"canProgressive";
    const first=raw.steps.find(s=>s.evalSpec?.[key]);
    if(!first)return;
    progressiveTaxi(raw,callsign,new Set([first.id]));
  }
  const run=runwayPlan(airport,selection).scenario(raw);
  let node=run.startNode, freq=run.startFreq, abbrevAllowed=false;
  for(const step of run.steps) {
    const nextFreq=field.freqs[step.freqKey]?.freq;
    if(nextFreq && nextFreq!==freq){freq=nextFreq;abbrevAllowed=false}
    if((step.kind==="transmit" || step.kind==="readback") &&
        (!progressive || step.progressiveLeg || step.progressiveRequest)){
      const id=[variant,airport,scenario,step.id].join("/");
      const text=step.progressiveRequest ? step.progressiveExample : step.hint;
      assert.ok(text && step.evalSpec,id);
      const spoken=spokenPilotCall(text,callsign);
      assert.doesNotMatch(spoken,/\d/,id);
      const airborneCTAF=step.freqKey==="ctaf" && field.nodes[node]?.ground===false;
      const context={airport:field,weather,callsign,voice:true,airborneCTAF,abbrevAllowed};
      yield {id,airport,scenario,kind:step.kind,text,spoken,airborneCTAF,spec:step.evalSpec,context};
    }
    node=step.replyPath?.at(-1) || step.choices?.find(c=>c.correct)?.path?.at(-1) || node;
    const message=step.atcReply || step.atcConfirm || step.arrivalAtc || step.broadcast;
    if(message?.setsAbbrev)abbrevAllowed=true;
  }
}

export function collectP7Corpus() {
  const original=Math.random, turns=[];
  let seed=0x575851;
  try {
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const missions=[...course,...arrivals];
    for(const m of missions)turns.push(...flight(m,"course"));
    for(const m of practiceCases)turns.push(...flight(m,"practice"));
    for(const level of ["easy","medium","hard"]){
      // One full shuffled deck. A second draw of the same ID starts a new bag.
      const store={level}, seen=new Set();
      for(;;){
        const m=randomPractice(store,"any");
        if(seen.has(m.id))break;
        seen.add(m.id);
        turns.push(...flight(m,level));
      }
    }
    // Additional branches only need audio for previously unseen lines.
    const seen=new Set(turns.map(t=>t.spoken));
    function add(lines) {
      for(const line of lines)if(!seen.has(line.spoken)){
        seen.add(line.spoken);
        turns.push(line);
      }
    }
    for(const intent of ["tng","low","stopgo"]){
      for(const m of missions)add(flight(m,intent,{intents:[intent]}));
    }
    add(flight(course.find(m=>m.id==="sqr-pattern-slang"),"unable",{unable:true}));
    for(const contact of ["sighted","searching"]){
      const other=contact==="sighted"?"searching":"sighted";
      add(flight(practiceCases.find(m=>m.id==="radio-"+other),contact,{contact}));
    }
    // Exercise aircraft names, alternate registrations and the ambiguity of
    // saying Twin Star as both the field name and aircraft type in one call.
    const inbound=course.find(m=>m.id==="sqf-inbound");
    for(const type of AIRCRAFT_TYPES){
      const callsign=buildCallsign(randomTail(),type.id);
      add([flight(inbound,"type-"+type.id,{},callsign).next().value]);
    }
    // Exercise the words the student actually hears on the alternate path.
    for(const m of [...missions,...practiceCases])add(flight(m,"progressive"));
    for(const m of [...missions,...practiceCases])add(flight(m,"progressive-initial"));
  } finally {
    Math.random=original;
  }
  return turns;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const turns=collectP7Corpus();
  assert.equal(new Set(turns.map(t=>t.id)).size,turns.length);
  for(const m of [...course,...arrivals,...practiceCases]){
    assert.ok(turns.some(t=>t.airport===m.airportId && t.scenario===m.id),m.id);
  }
  // The legacy radio.json has a different word list. Read the patch exactly
  // as the active recognition worker does, without loading the ONNX runtime.
  const patch=gunzipSync(readFileSync(new URL("../radio/asr/p1/head-v7.bin",import.meta.url)));
  const {words}=JSON.parse(patch.subarray(4,4+patch.readUInt32LE(0)).toString());
  const vocabulary=new Set(words);
  for(const {id,spoken} of turns){
    for(const voice of Object.keys(pilotVoices)){
      const clips=voiceParts(spoken,"pilot",voice);
      assert.ok(clips?.length,id+" missing example audio for "+voice);
    }
    for(const word of normalizeP7Text(spoken).split(" ")){
      assert.ok(vocabulary.has(word),id+" missing P7 token "+word);
    }
  }
  if(process.argv.includes("--json")){
    console.log(JSON.stringify(turns.map(({spec,context,...turn})=>turn),null,2));
  }
}
