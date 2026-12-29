import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {course,practiceCases,randomPractice,resumedTraffic} from "../radio/data/school.js";
import {generateRandomMission,pickAmbientChatter} from "../radio/data/missions.js";
import {cherokee,cub,diamond,localTraffic,pickTraffic,skyhawk,twin,visitors} from "../radio/data/traffic.js";
import {trafficPilot} from "../radio/js/traffic-voices.js";
import {namedTraffic} from "../radio/js/pilot-meaning.js";
import {runwayPlan} from "../radio/data/runways.js";
import {recordings} from "../radio/data/recordings.js";
import {buildCallsign,spellString} from "../radio/js/callsign.js";
import {recordingKey} from "../radio/js/recordings.js";
import {spokenExample} from "../radio/js/phraseology.js";

// The DA42 uses its manufacturer at Twin Star. Keep the airport bookends,
// the airframe and the voice consistent, even in lowercase spoken lines.
const da42Line=`Squawk Field traffic, ${twin.displaySpoken}, short final, Squawk Field.`;
const atTwin=runwayPlan("KSQT").scenario({text:da42Line,label:twin.call,trafficType:twin.short});
const atButler=runwayPlan("KSQA").text(da42Line);
assert.equal(atTwin.text,`Twin Star traffic, ${diamond.displaySpoken}, short final, Twin Star.`);
assert.equal(atTwin.label,"Diamond 36D");
assert.equal(atTwin.trafficType,"Diamond");
assert.ok(atButler.includes(twin.displaySpoken));
assert.equal(runwayPlan("KSQT").text(twin.spoken),diamond.spoken);
assert.equal(trafficPilot(atTwin.text).model,"da42");
assert.deepEqual(trafficPilot(atTwin.text),trafficPilot(atButler));
assert.equal(namedTraffic("twin star traffic following the diamond twin star","Twin Star",true),true);
assert.equal(namedTraffic("twin star traffic following the cherokee twin star","Diamond",true),false);
assert.equal(buildCallsign("N172SP","Twin Star","KSQT").type,"Diamond");
assert.equal(buildCallsign("N172SP","Twin Star","KSQA").type,"Twin Star");

// Reserve the whole registration across type aliases, including background
// callers. A different registration with the same last three stays eligible.
for(const [actor,label] of [[cherokee,"Archer 412M"],[cherokee,"N412M"],[skyhawk,"Cessna 509K"],[cub,"Yellow Cub"]]){
  const exclude=localTraffic.map(a=>a===actor ? label : a.call);
  assert.equal(pickAmbientChatter("KSQT","ctaf",exclude),null);
}
assert.equal(pickTraffic([cherokee],["N1412M"]),cherokee);
assert.equal(pickTraffic([skyhawk],["Skyhawk 1509K"]),skyhawk);

const banks={};
function checkCalls(run,cs){
  let actors=run.initialTraffic || [];
  let count=0;
  for(const step of run.steps){
    if(step.stageTraffic)actors=step.stageTraffic;
    for(const message of [step.broadcast,step.atcReply,step.arrivalAtc,...(step.choices||[]).map(c=>c.atcScold)]){
      if(!message?.role?.startsWith("traffic"))continue;
      if(message.remote){
        assert.ok(!message.trafficId && !actors.some(a=>a.label===message.speaker));
        assert.ok(message.text.startsWith(message.remote.airport+" traffic,") && message.text.endsWith(", "+message.remote.airport+"."));
      }
      const actor=message.remote || actors.find(a=>a.id===message.trafficId);
      assert.ok(actor,message.text);
      const tail=actor.label.split(" ").at(-1);
      assert.notEqual(tail,cs.body,message.text);
      assert.equal(message.role,actor.role);
      assert.ok(message.speaker.includes(actor.label),message.speaker);
      const key=recordingKey(message.tts || spokenExample(message.text));
      assert.ok(key.includes(spellString(tail).toLowerCase()),key);
      const bank=banks[actor.role]??=JSON.parse(readFileSync(new URL("../radio/audio/"+recordings[actor.role]+".json",import.meta.url)));
      assert.ok(bank[key],"Missing full call: "+key);
      count++;
    }
  }
  return count;
}

for(const [id,tail,type,label,calls,exit] of [
  ["sqf-busy-saturday","N44B","Cessna","Bonanza 88B",3,"clear_mid"],
  ["sqf-busy-saturday","N144B","Skyhawk","Bonanza 44B",3,"clear_a3"],
  ["sqf-teardrop","N512K","November","Skyhawk 509K",2,"clear_mid"],
  ["sqf-teardrop","N1512K","Skyhawk","Skyhawk 512K",2,"clear_mid"],
  ["county-go-around","N412M","Archer","Bonanza 88B",1],
  ["twin-departure-gap","N412M","November","Bonanza 88B",2]
]){
  const meta=course.find(m=>m.id===id);
  const cs=buildCallsign(tail,type);
  const scenario=()=>runwayPlan(meta.airportId).scenario(meta.build(cs,{},"real",{intents:["tng","full"]}));
  const run=scenario();
  assert.equal(run.initialTraffic[0].label,label);
  assert.deepEqual(scenario().initialTraffic,run.initialTraffic);
  assert.equal(checkCalls(run,cs),calls);
  if(!exit)continue;
  // The regular and alternate registrations share a voice pool. Even if
  // only that regular visitor is eligible and the runway is already empty,
  // don't introduce a second pilot in an earlier or later background call.
  const model=run.initialTraffic[0].model;
  const only=type=>localTraffic.filter(a=>a.model!==type).map(a=>a.call);
  assert.equal(pickAmbientChatter("KSQT","ctaf",only(model)).spawn.model,model);
  assert.equal(pickAmbientChatter("KSQT","ctaf",only(model),[],run),null);
  const staged={steps:[{}, {stageTraffic:run.initialTraffic}, {}]};
  assert.equal(pickAmbientChatter("KSQT","ctaf",only(model),[],staged),null);
  assert.equal(pickAmbientChatter("KSQT","ctaf",only("pa28"),[],run).spawn.model,"pa28");
  const i=run.steps.findIndex(s=>s.arrivalAtc?.trafficId===run.initialTraffic[0].id);
  const step=run.steps[i];
  const traffic=resumedTraffic(run,i+1);
  assert.equal(traffic[0].label,label);
  assert.equal(traffic[0].nodeId,exit);
  assert.ok(step.arrivalAtc.text.includes(exit==="clear_mid"?"Alfa Two":"Alfa Three"));
  assert.ok(step.choices[0].detail.includes(label));
}

const original=Math.random;
let seed=29,checked=0;
try{
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(const visitor of visitors.filter(a=>a.tail)){
    const cs=buildCallsign("N"+visitor.tail,"November");
    const store={level:"hard"};
    const cases=practiceCases.filter(m=>["KSQT","KSQA"].includes(m.airportId));
    for(let i=0;i<24;i++)cases.push(randomPractice(store,"nontowered"));
    for(const m of cases){
      const run=runwayPlan(m.airportId).scenario(m.build(cs,{},"real",{}));
      checked+=checkCalls(run,cs);
    }
    for(let i=0;i<25;i++){
      const m=generateRandomMission("nontowered");
      const run=m.build(cs,{},"real");
      for(const actor of run.initialTraffic)assert.ok(!actor.label.endsWith(" "+cs.body),actor.label);
    }
  }
}finally{Math.random=original}
assert.ok(checked>0);
console.log("Traffic identities, exit paths and recordings passed, including",checked,"calls in practice scenarios.");
