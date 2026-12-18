import assert from "node:assert/strict";
import {drawSituation,situations} from "../radio/data/situations.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {runwayPlan} from "../radio/data/runways.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {spokenExample,spokenPilotCall} from "../radio/js/phraseology.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {voiceParts} from "../radio/js/voice-pack.js";
import {visitors,arrivals} from "../radio/data/traffic.js";

const failures=new Map(),lengths=[],variants=new Set();
const heard={KSQF:new Set(),KSQR:new Set()};
let voiceChecks=0;
const random=Math.random;
let seed=15;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
try{
for(const level of [undefined,"easy","medium","hard"]){
 const seen=new Set(),paths=new Set();
 for(let n=1;n<=36;n++){
 const store={level},deck=new Set();
 for(let i=0;i<situations.length;i++){
  const m=drawSituation(store), sel={field:n,tower:n};
  if(deck.has(m.id))break;
  deck.add(m.id);
  seen.add(m.id);
  assert.equal(m.level,level);
  const airport=createAirport(m.airportId,sel);
  const callsign=buildCallsign("N576Y"),weather=randomWeather(m.airportId,airport);
  const run=runwayPlan(m.airportId,sel).scenario(m.build(callsign,weather));
  const ids=run.steps.map(s=>s.id);
  assert.equal(new Set(ids).size,ids.length,m.id+" "+ids);
  variants.add(ids.join(","));
  paths.add(ids.join(","));
  const count=run.steps.filter(s=>s.evalSpec).length;
  if(level==="hard" && m.airportId==="KSQF"){
    const traffic=run.steps.flatMap(s=>[s.broadcast,s.arrivalAtc]).filter(msg=>msg?.trafficId);
    assert.ok(new Set(traffic.map(msg=>msg.speaker)).size>=3,m.id+" needs three distinct callers");
  }
  lengths.push(count);
  assert.ok(count>=3,m.id);
  assert.ok(airport.nodes[run.startNode]);
  let actors=run.initialTraffic, position=run.startNode;
  for(const s of run.steps){
    if(s.id==="continue-0" || s.id==="continue-1")assert.equal(position,"final_2mi");
    if(s.id==="continue-2")assert.equal(position,"final_28r");
    if(s.routeHint?.includes("twy_b_w") && position==="ramp") {
      // Complete the turn onto Bravo before the next radio checkpoint.
      assert.equal(s.routeHint.at(-1),"twy_b_join");
    }
    if(s.routeHint?.at(-1)==="hs_28r"){
      assert.equal(s.routeHint[0],position);
      assert.equal(s.routeHint.includes("runup"),false);
      assert.equal(s.routeHint.at(-2),"twy_b_m");
    }
    if(s.id==="around-0")assert.equal(position,"short_fin");
    if(s.id==="continue-1")assert.deepEqual(s.replyPath,["final_28r"]);
    position=s.replyPath?.at(-1) || s.choices?.find(c=>c.correct)?.path?.at(-1) || position;
    if(s.stageTraffic){
      if(["wait-0","local-0","depart-0","occupied-0"].includes(s.id)){
        assert.equal(s.stageTraffic[0].label,actors[0].label,s.id+" changed pilot");
      }
      actors=s.stageTraffic;
    }
    for(const a of actors)assert.ok(airport.nodes[a.nodeId]);
    for(const ch of s.choices||[]) if(ch.correct){
      for(const node of ch.path)assert.ok(airport.nodes[node],node);
      for(const move of ch.trafficMoves||[]){
        assert.ok(actors.some(a=>a.id===move.id));
        for(const node of move.path)assert.ok(airport.nodes[node],node);
      }
    }
    if(s.broadcast?.trafficId){
      const actor=actors.find(a=>a.id===s.broadcast.trafficId);
      assert.equal(s.broadcast.role,actor.role);
      assert.equal(s.broadcast.speaker,actor.label);
      const pilot=visitors.find(a=>a.call===actor.label);
      assert.ok(s.broadcast.text.includes(pilot.spoken),s.broadcast.text);
      assert.equal(actor.model,pilot.model);
      heard.KSQF.add(actor.model);
    }
    if(["sighted-0","searching-0","short-0"].includes(s.id)){
      const actor=actors.find(a=>a.id===(s.id==="short-0"?"arrival":"on-final"));
      const pilot=arrivals.find(a=>a.call===actor.label);
      const msg=s.broadcast||s.atcReply;
      assert.ok(msg.text.includes(pilot.short+" on"),msg.text);
      assert.equal(actor.model,pilot.model);
      heard.KSQR.add(actor.model);
    }
    if(s.atcReply?.text.includes("follow the ")){
      const target=actors.find(a=>a.id==="on-final");
      const pilot=arrivals.find(a=>a.call===target.label);
      assert.ok(s.atcReply.text.includes("follow the "+pilot.short+","),s.atcReply.text);
    }
    if(s.freqKey)assert.ok(airport.freqs[s.freqKey],m.id);
    for(const msg of [s.atcReply,s.broadcast,s.hint && {text:s.hint,role:"pilot"}].filter(Boolean)){
      const text=msg.role==="pilot"?spokenPilotCall(msg.text,callsign):spokenExample(msg.text);
      if(!voiceParts(text,msg.role))failures.set(s.id+" "+msg.role,text);
    }
    if(!s.evalSpec)continue;
    if(/\b(?:downwind|crosswind|upwind)\b/i.test(s.hint)){
      for(const ending of ["one","won","1","wynn"]){
        const heard=spokenExample(s.hint).replace(/\b(down|cross|up)wind\b/gi,"$1 "+ending)
          .replace(/\bright\b/gi,"write").replace(/\bsquawk field\b/gi,"Scofield");
        const result=evaluateTransmission(heard,s.evalSpec,{airport,callsign,weather,voice:true});
        if(!result.perfect)failures.set("voice "+s.id,[heard,result.summary]);
        voiceChecks++;
      }
    }
    if(s.id==="occupied-1"){
      const ctx={airport,callsign,weather,voice:true};
      assert.ok(evaluateTransmission("going around Skyhawk 576 Yankee",s.evalSpec,ctx).passed);
      assert.equal(evaluateTransmission(s.hint,s.evalSpec,ctx).score,100);
      assert.ok(!evaluateTransmission("going around runway "+(n%36+1)+" Skyhawk 576 Yankee",s.evalSpec,ctx).passed);
    }
    for(const input of [s.hint,spokenExample(s.hint),s.hint.replace(/[,.]/g,"")]){
      const r=evaluateTransmission(input,s.evalSpec,{airport,callsign,weather});
      if(!r.perfect)failures.set("grade "+s.id,[input,r.summary]);
    }
  }
 }
 assert.equal(deck.size,seen.size);
 }
 if(level){
   console.log(level,seen.size,"topics",paths.size,"sequences");
   assert.ok(paths.size>=seen.size-1);
   for(const scope of ["towered","nontowered"]){
     const store={level};
     for(let i=0;i<50;i++){
       const prev=store.situationHistory?.at(-1);
       const m=drawSituation(store,scope);
       assert.ok(seen.has(m.id));
       assert.notEqual(m.id,prev);
       assert.equal(m.airportId==="KSQF",scope==="nontowered");
     }
   }
 }else assert.equal(seen.size,situations.length);
}
} finally {Math.random=random}
for(const [field,models] of Object.entries(heard)){
  for(const a of arrivals)assert.ok(models.has(a.model),field+" never featured "+a.model);
}
for(const x of failures)console.log(...x);
console.log(voiceChecks,"pattern transcripts",lengths.length,"flights",variants.size,"sequences",Math.min(...lengths),"-",Math.max(...lengths),"student calls");
assert.equal(failures.size,0);
