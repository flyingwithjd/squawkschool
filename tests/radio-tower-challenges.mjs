import assert from "node:assert/strict";
import {towerChallenges} from "../radio/data/tower-challenges.js";
import {randomSituations,situations} from "../radio/data/situations.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {runwayPlan} from "../radio/data/runways.js";
import {randomWeather,createAirport} from "../radio/data/airports.js";

const callsign=buildCallsign("N576Y");
let variants=0;
for(const [slug,{airportId}] of Object.entries(towerChallenges)){
  const meta=randomSituations.find(m=>m.id==="radio-"+slug);
  assert.equal(meta.airportId,airportId);
  const airport=createAirport(airportId),weather=randomWeather(airportId,airport),plan=runwayPlan(airportId);
  function build(value,contact){
    const original=Math.random;
    try{
      Math.random=()=>value;
      return plan.scenario(buildEncounter(meta,situations,callsign,weather,{level:"hard",variedTraffic:true,contact}));
    }finally{Math.random=original;}
  }
  const traces=new Set();
  for(const value of [.1,.8]){
    const runs=["searching","sighted"].map(contact=>build(value,contact));
    if(slug==="parallel-check"){
      assert.deepEqual(runs[0].initialTraffic,runs[1].initialTraffic);
      assert.deepEqual(runs[0].steps[0],runs[1].steps[0]);
      assert.match(runs[0].steps[1].atcReply.text,/extend downwind/i);
      assert.match(runs[1].steps[1].atcReply.text,/number two/i);
      assert.equal(runs[0].steps.some(s=>s.id==="go-pattern-0"),runs[1].steps.some(s=>s.id==="go-pattern-0"));
    }
    for(const run of runs){
      const steps=run.steps.map(s=>s.id);
      traces.add(steps.join(","));
      assert.equal(new Set(steps).size,steps.length,slug);
      assert.ok(run.steps.filter(s=>s.evalSpec).length>=5,slug);
      let pos=run.startNode,actors=run.initialTraffic;
      for(const step of run.steps){
        if(step.stageTraffic)actors=step.stageTraffic;
        const choice=step.choices?.find(c=>c.correct);
        const path=choice?.path||step.replyPath||[];
        for(const node of path)assert.ok(airport.nodes[node],slug+" missing "+node);
        for(const move of choice?.trafficMoves||step.trafficMoves||[]){
          assert.ok(actors.some(a=>a.id===move.id),slug+" unstaged "+move.id);
          for(const node of move.path)assert.ok(airport.nodes[node],slug+" missing "+node);
        }
        if(step.id==="traffic-at-limit"){
          assert.deepEqual(path,[pos]);
          assert.match(step.arrivalAtc.text,/cross Runway/i);
          assert.equal(choice.trafficMoves[0].path.at(-1),pos==="hs_28c_d"?"upwind_28c":"upwind_28l");
        }
        if(step.evalSpec){
          const grade=evaluateTransmission(step.hint,step.evalSpec,{callsign,weather,airport});
          assert.ok(grade.perfect,slug+" "+step.id+" "+grade.summary);
        }
        pos=path.at(-1)||pos;
      }
    }
  }
  assert.ok(traces.size>=2,slug+" needs distinct branches");
  variants+=traces.size;
}
console.log("Hard towered traffic and clearance changes passed across",variants,"call sequences.");
