import assert from "node:assert/strict";
import {buildCallsign} from "../radio/js/callsign.js";
import {spokenExample} from "../radio/js/phraseology.js";
import {voiceParts,spokenRadio} from "../radio/js/voice-pack.js";
import {marius} from "../radio/data/marius.js";
import {visitors} from "../radio/data/traffic.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {generateRandomMission,MISSION_CATALOG,pickAmbientChatter,secondLeg} from "../radio/data/missions.js";
import {runwayPlan} from "../radio/data/runways.js";
import {situations} from "../radio/data/situations.js";

const cs=buildCallsign("N172SP","Skyhawk");
const controllerClips=new Set(Object.values(marius));
const missing=new Map(), routes=new Set();
let calls=0, flights=0, encounters=0, exercises=0;

// Display labels may use a compact tail, punctuation or Alpha spelling.
// After expanding those, a separate voice script must preserve every word.
function checkTranscript(msg){
  const role=msg.voiceRole || msg.role;
  const normalize=text=>spokenRadio(text,role).toLowerCase()
    .replace(/\balpha\b/g,"alfa").replace(/[^a-z0-9]+/g," ").trim();
  const display=visitors.reduce((line,a)=>line.replace(a.call,a.spoken),msg.text);
  assert.equal(normalize(msg.tts),normalize(display),msg.speaker);
}

function checkScript(meta,run) {
  const actors=new Map(run.initialTraffic.map(a=>[a.id,a]));
  for(const step of run.steps){
    for(const a of step.stageTraffic || [])actors.set(a.id,a);
    const messages=[step.broadcast,step.atcReply,step.atcConfirm,step.readbackChallenge,
      step.arrivalAtc,...(step.choices||[]).map(c=>c.atcScold)];
    for(const msg of messages.filter(Boolean)){
      const text=msg.tts || spokenExample(msg.text), role=msg.voiceRole || msg.role;
      if(msg.tts)checkTranscript(msg);
      const clips=voiceParts(text,role);
      const controller=["ground","tower","approach","departure"].includes(role);
      if(!clips?.length || (controller && !clips.every(id=>controllerClips.has(id)))){
        missing.set(meta.id+"/"+step.id,role+" "+text);
      }
      if(msg.trafficId){
        const pilot=actors.get(msg.trafficId);
        assert.ok(pilot,step.id+" nonexistent traffic "+msg.trafficId);
        assert.equal(pilot.role,role,step.id);
        assert.ok(msg.speaker.includes(pilot.label),step.id);
      }
      calls++;
    }
    if(step.id==="rd-gnd" || step.id==="call-ground"){
      assert.ok(step.atcReply.text.startsWith(cs.fullSpoken),step.id);
      assert.ok(!step.atcReply.setsAbbrev,step.id);
    }
    if(step.id==="rd-rb-cross" || step.id==="readback-cross28r"){
      assert.equal(step.evalSpec.crossAt,"F");
      assert.equal(step.evalSpec.freq,"118.1");
      assert.deepEqual(step.evalSpec.taxiways,["A"]);
    }
  }
}

const original=Math.random;
let seed=159;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
try{
  for(let n=1;n<=36;n++){
    const selection={tower:n,field:n};
    for(const m of situations){
      const plan=runwayPlan(m.airportId,selection),w=randomWeather(m.airportId,createAirport(m.airportId,selection));
      checkScript(m,plan.scenario(m.build(cs,w)));
      exercises++;
      checkScript(m,plan.scenario(buildEncounter(m,situations,cs,w,{level:"hard",variedTraffic:true})));
      encounters++;
    }
    const generated=Array.from({length:10},(_,i)=>generateRandomMission(i%3?"towered":"nontowered"));
    for(const m of [...MISSION_CATALOG,secondLeg,...generated]){
      const plan=runwayPlan(m.airportId,selection);
      const w=randomWeather(m.airportId,createAirport(m.airportId,selection));
      for(const realism of ["guided","real"]){
        const opts=realism==="real"?{intents:["tng","tng","full"],unable:true}:{};
        const run=plan.scenario(m.build(cs,w,realism,opts));
        checkScript(m,run);
        flights++;
        if(m.isRandom){
          const ids=new Set(run.steps.map(step=>step.id));
          if(ids.has("rd-gnd"))routes.add(ids.has("rd-rb-cross")?"cross":"direct");
          else if(ids.has("rk-listen"))routes.add(run.steps.find(s=>s.id==="rk-10mi").atcReply?"following":"solo");
          else routes.add(ids.has("ra-rb-ga")?"around":"landing");
        }
        const info=run.steps.find(s=>["atis","awos"].includes(s.id))?.broadcast;
        if(info && ["KSQR","KSQF"].includes(m.airportId)){
          assert.ok(info.text.includes(w.observedUTC+" Zulu"),m.id);
          assert.match(info.tts,/Zulu\. Wind/i);
          assert.match(info.text,/Temperature \d+, dew point \d+/i);
        }
      }
    }
  }
  for(let n=1;n<=36;n++)for(const role of ["tower","ground","ctaf"]){
    const id=role==="ctaf"?"KSQF":"KSQR";
    const msg=runwayPlan(id,{tower:n,field:n}).scenario(pickAmbientChatter(id,role));
    checkTranscript(msg);
    assert.ok(voiceParts(msg.tts,msg.voiceRole||msg.role)?.length,msg.text);
  }
}finally{Math.random=original;}
assert.deepEqual([...missing].slice(0,8),[]);
assert.deepEqual([...routes].sort(),["around","cross","direct","following","landing","solo"]);
assert.equal(pickAmbientChatter("KSQR","ground",[],["twy_b_w","twy_b_f","hs_28r_f"]),null);
assert.equal(pickAmbientChatter("KSQR","tower",[],["dw_mid","base_28r","short_fin"]),null);
assert.equal(pickAmbientChatter("KSQR","tower",[],["rwy_28r_lu","upwind_28r"]),null);
assert.ok(pickAmbientChatter("KSQR","tower",[],["hs_28l","rwy_28l_lu"]));
console.log(MISSION_CATALOG.length+" missions plus second leg,",flights+" flights,",exercises+" scenarios,",encounters+" encounters,",calls+" recorded calls checked over 36 runway settings");
