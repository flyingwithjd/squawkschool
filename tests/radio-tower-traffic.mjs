// Verify authored and generated tower traffic in the same rotated frames as the trainer.
import assert from "node:assert/strict";
import {course,practiceCases} from "../radio/data/school.js";
import {situations} from "../radio/data/situations.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {generateRandomMission} from "../radio/data/missions.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {buildCallsign} from "../radio/js/callsign.js";

const cs=buildCallsign("N172SP");
const tower=m=>["KSQM","KSQR","KSQI"].includes(m.airportId);
let tracks=0;
function validate(meta,build=meta.build){
  const {id,airportId}=meta;
  const ap=createAirport(airportId),nodes=ap.nodes;
  const run=runwayPlan(airportId).scenario(build(cs,randomWeather(airportId,ap),"real",{}));
  const trace=new Map();
  let actors,position=run.startNode;
  function stage(list){
    actors=new Map(list.map(a=>[a.id,a.nodeId]));
    for(const key of actors.values())assert.ok(nodes[key],id+" missing starting point "+key);
  }
  stage(run.initialTraffic);
  for(const step of run.steps){
    const key=id+" "+step.id;
    const choice=step.choices?.find(c=>c.correct);
    if(step.stageTraffic)stage(step.stageTraffic);
    const own=choice?.path || step.replyPath || [];
    for(const node of own)assert.ok(nodes[node],key+" missing "+node);
    const moves=choice?.trafficMoves || step.trafficMoves || [];
    for(const move of moves){
      const from=actors.get(move.id);
      assert.ok(from,key+" unstaged "+move.id);
      assert.ok(move.durationMs>=3000 && move.durationMs<=9000,key+" invalid travel time");
      let previous=nodes[from];
      for(const to of move.path){
        assert.ok(nodes[to],key+" missing traffic node "+to);
        if(!previous.ground && nodes[to].ground)assert.match(to,/_td$/,key+" must touch down before taxi");
        if(previous.ground && !nodes[to].ground)assert.ok(previous.onRunway,key+" must lift off from the runway");
        previous=nodes[to];
      }
      if(move.removeOnDone)actors.delete(move.id);
      else actors.set(move.id,move.path.at(-1));
      trace.set(step.id,{step,from,position,own,path:move.path});
      tracks++;
    }
    position=own.at(-1)||position;
  }
  return trace;
}
const all=new Map([...course,...practiceCases].filter(tower).map(meta=>[meta.id,validate(meta)]));
const jet=all.get("sqr-holdshort-hs1");
const taxi=jet.get("taxi-to-hs28r"),hold=jet.get("wait-28r-traffic");
assert.equal(taxi.path.at(-1),"short_fin");
assert.ok(!taxi.step.arrivalAtc,"no release on reaching the hold line");
assert.equal(hold.from,"short_fin");
assert.deepEqual(hold.own,[hold.position]);
assert.equal(hold.position,"hs_28r_f");
assert.ok(hold.step.waitForTraffic && hold.step.trafficCue);
assert.ok(hold.step.choices.some(c=>!c.correct && c.incursion));
assert.equal(hold.path[0],"rwy_28r_td");
assert.deepEqual(hold.path.slice(-2),["twy_b_whiskey","twy_b_w"]);
assert.match(hold.step.arrivalAtc.text,/cross runway/i);
for(const [lesson,step,end] of [
  ["municipal-arrival","verify","dep_west"],
  ["international-arrival","verify","upwind_28l"],
  ["international-lahso","climb","upwind_28c"],
  ["regional-revision","give-way","runup"],
  ["sqr-arrival","fly-extend","clear_c_s"],
  ["sqr-standby-trap","st-fly-dw","clear_c_s"],
  ["radio-blocked","blocked-2","dep_west"],
  ["radio-short","short-1","clear_f"],
  ["radio-searching","searching-2","clear_f"],
  ["radio-sighted","sighted-2","clear_f"]
])assert.equal(all.get(lesson).get(step).path.at(-1),end,lesson);
assert.equal(all.get("regional-revision").get("join").path.at(-1),all.get("regional-revision").get("give-way").from);

// Check both radio reports, differing circuit branches, and the legacy random generator.
const orig=Math.random;
try {
  for(const value of [.1,.5,.9]){
    Math.random=()=>value;
    for(const m of practiceCases.filter(tower)){
      const anchor=situations.find(s=>s.id===m.id);
      const trace=validate(m,(cs,w)=>buildEncounter(anchor,situations,cs,w,{contact:value<.5?"sighted":"searching"}));
      if(["radio-short","radio-blocked","radio-crossing","radio-yield-foxtrot","radio-yield-mike"].includes(m.id))
        assert.ok([...trace.values()].some(t=>!t.own.length || t.own.at(-1)===t.position),m.id+" hold");
      if(["radio-around","radio-go-pattern"].includes(m.id)){
        const moves=[...trace.values()];
        assert.equal(moves.at(-2).path.at(-1),"rwy_28r_md",m.id);
        assert.equal(moves.at(-1).from,"rwy_28r_md",m.id);
        assert.ok(moves.at(-1).path.includes("clear_f"),m.id);
      }
    }
    const legacy=validate(generateRandomMission("towered"));
    assert.ok(legacy.has(value<.45?"wait-28r-traffic":"ra-fly-dw"));
  }
} finally {Math.random=orig}
console.log(tracks+" tower traffic tracks passed across lessons, drills and generated flights.");
