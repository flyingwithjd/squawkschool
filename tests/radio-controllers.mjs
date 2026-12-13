import assert from "node:assert/strict";
import {statSync} from "node:fs";
import {marius} from "../radio/data/marius.js";
import {pickAmbientChatter} from "../radio/data/missions.js";
import {visitors,localTraffic,arrivals} from "../radio/data/traffic.js";
import {assignControllers,controllerClip,controllers} from "../radio/js/controller-voices.js";
import {voiceParts,pilotVoices} from "../radio/js/voice-pack.js";

const voices=Object.keys(controllers);
assert.deepEqual(voices,["marius","bill_boerst","george","jane","mary","michael",
  "af_kore","af_river","am_echo","am_eric","am_fenrir","am_liam","am_puck","am_onyx"]);
const roles=["tower","ground","approach","departure"];
for(const pilot of Object.keys(pilotVoices)){
  const roster=assignControllers(pilot);
  assert.deepEqual(Object.keys(roster),roles);
  assert.equal(new Set(Object.values(roster)).size,roles.length);
  for(const voice of Object.values(roster)){
    assert.ok(voices.includes(voice));
    assert.notEqual(voice,pilot);
  }
  assert.deepEqual(assignControllers(pilot,JSON.parse(JSON.stringify(roster))),roster);
}
// Changing one's own voice on the hub should leave other assignments alone.
const repaired=assignControllers("am_eric",{tower:"am_eric",ground:"mary",approach:"jane",departure:"george"});
assert.ok(!["am_eric","mary","jane","george"].includes(repaired.tower));
assert.deepEqual(repaired,{tower:repaired.tower,ground:"mary",approach:"jane",departure:"george"});
const stale=assignControllers("pilot",{tower:"missing",ground:"mary",approach:"mary",departure:"constructor"});
assert.equal(new Set(Object.values(stale)).size,4);
assert.ok(Object.values(stale).every(v=>voices.includes(v)));

const text="Skyhawk five seven five Yankee, Runway two one right, cleared to land.";
const base=voiceParts(text,"tower");
assert.ok(base.length>=2);
for(const id of voices){
  const expected=base.map(clip=>controllerClip(id,clip));
  for(const role of roles)assert.deepEqual(voiceParts(text,role,undefined,id),expected);
  for(const role of ["pilot","traffic1","awos","atis"]){
    const other=role==="traffic1" ? "Squawk Field traffic, Cherokee four one two mike, final, Squawk Field." : text;
    assert.deepEqual(voiceParts(other,role,"af_bella",id),voiceParts(other,role,"af_bella"));
  }
}
for(const role of ["ground","tower","ctaf"]){
  const field=role==="ctaf";
  for(const actor of role==="ground"?visitors:localTraffic){
    const exclude=visitors.filter(a=>a!==actor).map(a=>a.call);
    const msg=pickAmbientChatter(field?"KSQF":"KSQR",role,exclude);
    assert.equal(msg.voiceRole||msg.role,field?actor.role:role);
    assert.equal(msg.spawn.id,msg.trafficId);
    assert.equal(msg.spawn.model,actor.model);
    assert.equal(msg.spawn.label,actor.call);
    assert.ok(msg.tts.includes(actor.spoken));
    const ids=voiceParts(msg.tts,msg.voiceRole||role,undefined,"jane");
    assert.ok(ids?.length,msg.tts);
    if(!field)assert.ok(ids.every(id=>id.startsWith("c1-jane-")),msg.tts);
  }
}
for(const {short} of arrivals){
  for(const call of [
    "hold short Runway 28 Right, "+short+" on final",
    "traffic, "+short+" on a two mile final, report in sight",
    "number two, follow the "+short+", Runway 28 Right, cleared to land"
  ]){
    const ids=voiceParts("Skyhawk five seven five Yankee, "+call+".","tower",undefined,"jane");
    assert.ok(ids?.length && ids.every(id=>id.startsWith("c1-jane-")),call);
  }
}
const files=new Set();
for(const voice of voices)for(const phraseId of Object.values(marius)){
  const id=controllerClip(voice,phraseId);
  assert.ok(!files.has(id));
  files.add(id);
  assert.ok(statSync(new URL("../radio/audio/"+id+".mp3",import.meta.url)).size>500,id);
}
console.log(voices.length,"controller voices,",files.size,"clips, role separation, radio traffic and saved assignments passed");
