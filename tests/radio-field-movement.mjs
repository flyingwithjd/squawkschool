import assert from "node:assert/strict";
import {course,practiceCases} from "../radio/data/school.js";
import {situations} from "../radio/data/situations.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {buildCallsign} from "../radio/js/callsign.js";

const pilot=buildCallsign("N831FW");
const drills=practiceCases.filter(m=>m.airportId==="KSQA" || m.airportId==="KSQT");
let scripts=0,movements=0,holds=0;

// Track physical positions through each successful branch. Replacing an
// actor with the same pilot must not teleport it from final to an exit.
function check(meta,flight,airport) {
  const node=id=>assert.ok(airport.nodes[id],meta.id+" missing node "+id);
  let position=flight.startNode,traffic=flight.initialTraffic;
  const positions=new Map(traffic.map(t=>[t.id,t.nodeId]));
  node(position);
  for(const step of flight.steps){
    const label=meta.id+"/"+step.id;
    if(step.stageTraffic){
      for(const actor of step.stageTraffic){
        if(traffic.some(t=>t.id===actor.id && t.label===actor.label)){
          assert.equal(positions.get(actor.id),actor.nodeId,label+" skipped the previous movement");
        }
      }
      traffic=step.stageTraffic;
      positions.clear();
      for(const actor of traffic)positions.set(actor.id,actor.nodeId);
    }
    const choice=step.choices?.find(c=>c.correct);
    const path=step.replyPath || choice?.path || [];
    const moves=step.trafficMoves || choice?.trafficMoves || [];
    if(step.waitForTraffic || step.trafficMoves){
      assert.ok(moves.length && step.trafficCue,label);
    }
    if(position==="hs_30" && (!path.length || path.at(-1)===position) && moves.length){
      const turn=moves.find(m=>m.path.includes("rwy_30_ex"));
      assert.ok(turn?.path.at(-1)==="clear_mid",label+" should show the full exit");
      assert.ok(step.trafficMoves || step.waitForTraffic,label+" must wait at hold line");
      holds++;
    }
    path.forEach(node);
    for(const move of moves){
      assert.ok(positions.has(move.id),label+" has no "+move.id);
      move.path.forEach(node);
      assert.notEqual(positions.get(move.id),move.path.at(-1),label+" static traffic");
      if(move.removeOnDone)positions.delete(move.id);
      else positions.set(move.id,move.path.at(-1));
      movements++;
    }
    position=path.at(-1)||position;
    if(airport.nodes[position].ground)assert.ok(![...positions.values()].includes(position),label+" shared parking or exit");
    if(step.arrivalAtc?.trafficId) {
      assert.ok(step.waitForTraffic,label+" premature clear call");
      assert.match(positions.get(step.arrivalAtc.trafficId),/^clear_/,label);
    }
  }
  if(meta.id==="sqf-inbound"){
    const waiting=flight.initialTraffic.find(t=>t.nodeId==="runup");
    const base=flight.steps.find(s=>s.id==="ctaf-fly-base");
    const taxi=base.choices.find(c=>c.correct).trafficMoves.find(m=>m.id===waiting.id);
    assert.deepEqual(taxi.path,["twy_a_e","hs_30"]);
    assert.equal(positions.get(waiting.id),"hs_30","departure waited through our landing");
  }
  scripts++;
}

let seed=824;
const random=Math.random;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
try {
  for(const field of [1,12,24,30,36]){
    for(const meta of [...course.filter(m=>m.kind==="nontowered"),...drills]){
      const id=meta.airportId,airport=createAirport(id,{field}),plan=runwayPlan(id,{field});
      const flight=plan.scenario(meta.build(pilot,randomWeather(id,airport)));
      if(meta.situation){
        const end=flight.steps.at(-1);
        assert.ok(end.replyPath || end.trafficMoves,meta.id+" has no closing movement");
        if(meta.id==="radio-wait" || meta.id==="radio-merge")assert.equal(end.replyPath,undefined);
        if(meta.id==="radio-distance")assert.equal(end.trafficMoves,undefined);
        if(meta.id==="radio-occupied")assert.equal(end.replyPath[0],"low_30");
      }
      check(meta,flight,airport);
    }
    for(const level of ["easy","medium","hard"]){
      const id=level==="easy"?"KSQA":"KSQT";
      const airport=createAirport(id,{field}),plan=runwayPlan(id,{field});
      for(const meta of situations.filter(m=>m.airportId==="KSQF")){
        const run=buildEncounter(meta,situations,pilot,randomWeather(id,airport),{level,variedTraffic:true});
        const flight=plan.scenario(run);
        if(["radio-depart","radio-local","radio-wait","radio-ramp"].includes(meta.id)){
          assert.ok(flight.steps.some(s=>s.waitForTraffic && s.choices.some(c=>c.path?.length===1 && c.path[0]==="hs_30")),meta.id);
        }
        // Composed exchanges animate via decisions rather than replaying
        // the single-call path and then flying that same leg again.
        assert.ok(!flight.steps.some(s=>s.replyPath || s.trafficMoves),meta.id);
        check(meta,flight,airport);
      }
    }
  }
} finally {Math.random=random}
assert.ok(holds>0);
console.log(scripts,"CTAF scripts,",movements,"traffic movements,",holds,"runway holds verified");
