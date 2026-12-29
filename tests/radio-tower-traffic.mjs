// Verify authored and generated tower traffic in the same rotated frames as the trainer.
import assert from "node:assert/strict";
import {course,practiceCases,resumedTraffic} from "../radio/data/school.js";
import {controllerCalls} from "../radio/data/controller-calls.js";
import {situations} from "../radio/data/situations.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {generateRandomMission} from "../radio/data/missions.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {buildCallsign,PHONETIC} from "../radio/js/callsign.js";

const cs=buildCallsign("N172SP");
const tower=m=>["KSQM","KSQR","KSQI"].includes(m.airportId);
let tracks=0;
function validate(meta,build=meta.build){
  const {id,airportId}=meta;
  const ap=createAirport(airportId,meta.runways),nodes=ap.nodes;
  const run=runwayPlan(airportId,meta.runways).scenario(build(cs,randomWeather(airportId,ap),"real",{}));
  const trace=new Map();
  let actors,position=run.startNode,lastCall,lastInstruction,previousChannel;
  function stage(list){
    actors=new Map(list.map(a=>[a.id,a.nodeId]));
    for(const key of actors.values())assert.ok(nodes[key],id+" missing starting point "+key);
  }
  stage(run.initialTraffic);
  for(const step of run.steps){
    const key=id+" "+step.id;
    const choice=step.choices?.find(c=>c.correct);
    if(step.stageTraffic)stage(step.stageTraffic);
    // Pilots can check in after a frequency change at the same location.
    // On the same frequency require a new instruction, event or flight leg.
    if(step.broadcast)lastCall=null;
    if(step.event){
      // A cockpit change must also be apparent to a Checkride student.
      assert.ok(step.pilotGoal && step.prompt.includes(step.event),key+" silent cockpit change");
      lastCall=null;
    }
    if(step.evalSpec){
      assert.notEqual(lastCall?.freqKey,step.freqKey,key+" repeats "+lastCall?.id+" without a cue");
      lastCall=step;
      const spec=step.evalSpec;
      // Readbacks can only test taxiways actually issued in the last instruction.
      if(spec.taxiways && !spec.announceTaxi){
        assert.equal(lastInstruction?.role,step.freqKey,key+" has no route assignment");
        const route=spec.taxiways.map(letter=>PHONETIC[letter]).join("\\b.*\\b");
        const instruction=lastInstruction.text.replace(/alpha/ig,"Alfa").split(/\bvia\b/i).at(-1);
        assert.match(instruction,new RegExp("\\b"+route+"\\b","i"),key+" "+lastInstruction.text);
      }
      if(spec.directTo){
        assert.equal(spec.directTo,ap.name,key);
        assert.ok(lastInstruction?.text.includes("proceed direct "+ap.name),key+" lacks destination");
        assert.equal(position,"outside_hold",key+" clearance before flying the hold");
      }
      if(previousChannel==="approach" && step.freqKey==="tower" && position==="straight_5mi"){
        assert.ok(spec.facility && spec.reportFinal===5 && spec.atis && spec.runway==="28R",key+" missing straight-in check-in");
        assert.match(step.hint,/five mile final/i);
      }else if(previousChannel==="approach" && step.freqKey==="tower"){
        assert.equal(position,"inbound_5mi",key+" premature handoff");
        assert.ok(!spec.altitude && !spec.atis,key+" repeats Approach information");
        assert.doesNotMatch(step.hint,/miles|information|[0-9],[0-9]{3}/i,key);
      }
      previousChannel=step.freqKey;
      lastInstruction=null;
    }
    lastInstruction=step.atcReply || step.broadcast || step.arrivalAtc || lastInstruction;
    // The aircraft must already be there when ATC points it out.
    const advisory=(step.atcReply || step.broadcast)?.text || "";
    const at=pattern=>assert.ok([...actors.values()].some(node=>pattern.test(node)),key+" "+advisory);
    if(/two mile final/i.test(advisory.replace(/\breport two mile final\b/ig,"")))at(/^final_2mi$/);
    else if(/on final|landing traffic|traffic landing/i.test(advisory))at(/^final_/);
    if(/traffic departing|jet departing/i.test(advisory))at(/^rwy_.*_lu$/);
    // A request for the student to report later is different from
    // pointing out another aircraft already abeam midfield.
    if(/midfield downwind/i.test(advisory.replace(/\breport midfield downwind\b/ig,"")))at(/^dw_mid$/);
    if(/fuel truck/i.test(advisory))assert.equal(actors.get("fuel-truck"),"clear_f",key);
    const own=choice?.path || step.replyPath || [];
    for(const node of own)assert.ok(nodes[node],key+" missing "+node);
    if(position==="extend_28r" && own.length){
      // Tower may clear the turn first and issue a landing clearance on base.
      const rest=run.steps[run.steps.indexOf(step)+1]?.replyPath||[];
      if(own.length===1)assert.match(step.atcReply?.text||"",/cleared to land/i,key);
      assert.deepEqual([...own,...rest].slice(0,3),["wide_base","final_2mi","final_28r"],key);
    }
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
    if(/traffic still on/i.test(step.arrivalAtc?.text))at(/^rwy_.*_md$/);
    if(step.atcReply || step.atcConfirm || step.arrivalAtc || moves.length || own.some(n=>n!==position))lastCall=null;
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
  ["radio-give-way","give-way-1","runup"],
  ["radio-blocked","blocked-2","dep_west"],
  ["radio-continue","continue-1","dep_west"],
  ["radio-short","short-1","clear_f"],
  ["radio-searching","searching-2","clear_f"],
  ["radio-sighted","sighted-2","clear_f"]
])assert.equal(all.get(lesson).get(step).path.at(-1),end,lesson);
assert.equal(all.get("regional-revision").get("join").path.at(-1),all.get("regional-revision").get("give-way").from);

// A pre-update checkpoint may contain no arrival or a stale actor. A
// mid-flight rehearsal starts with the same traffic at its latest position.
const scenario=course.find(m=>m.id==="sqr-holdshort-hs1").build(cs,randomWeather("KSQR"));
const checkpoint=(id,saved)=>resumedTraffic(scenario,scenario.steps.findIndex(s=>s.id===id),saved);
const [arrival]=checkpoint("taxi-to-hs28r",[{id:"ch412",label:"Cherokee 412M"}]);
assert.equal(arrival.id,"sw412");
assert.equal(arrival.nodeId,"final_2mi");
assert.equal(checkpoint("wait-28r-traffic",[])[0].nodeId,"short_fin");
assert.equal(checkpoint("readback-cross28r")[0].nodeId,"twy_b_w");
const saved={id:"sw412",label:arrival.label,x:120,y:4,z:2,hdg:278};
assert.deepEqual(checkpoint("wait-28r-traffic",[saved]),[saved]);
assert.equal(checkpoint("wait-28r-traffic",[{...saved,label:"Different pilot"}])[0].nodeId,"short_fin");
assert.equal(checkpoint("taxi-to-hs28r")[0].nodeId,"final_2mi","rehearsal must not alter the flight");
const liberty=course.find(m=>m.id==="municipal-arrival").build(cs,randomWeather("KSQM"));
assert.deepEqual(resumedTraffic(liberty,liberty.steps.length),[],"departed traffic stays gone");

// ATC initiates a short address on an established frequency. Neither an
// Approach handoff nor a saved abbreviated example carries it into Tower.
function international(id,callsign=cs){
  const flight=course.find(m=>m.id===id).build(callsign,randomWeather("KSQI"));
  const firstPass=structuredClone(flight);
  assert.deepEqual(controllerCalls(flight,callsign),firstPass,"rebuilding a branch changes the script");
  return Object.fromEntries(flight.steps.map(s=>[s.id,s]));
}
function checkAddress(step,short){
  assert.equal(step.evalSpec.allowAbbrev,short,step.id);
  assert.ok(step.hint.includes(short?cs.abbrevSpoken:cs.fullSpoken),step.hint);
}
const arrivalSteps=international("international-arrival");
for(const id of ["initial","tower","entry","report","call-ground-ramp","ack-parking"])
  checkAddress(arrivalSteps[id],false);
for(const id of ["bravo","descent","handoff","check","land","readback-point-seven"])
  checkAddress(arrivalSteps[id],true);
assert.equal(arrivalSteps.tower.atcReply.setsAbbrev,false);
assert.equal(arrivalSteps.report.atcReply.setsAbbrev,true);
assert.ok(arrivalSteps.report.atcReply.text.startsWith(cs.abbrevSpoken+","));
const taxiSteps=international("international-taxi");
for(const id of ["call-ground-hs","taxi-limit","tower-luaw-call","readback-hold"])
  checkAddress(taxiSteps[id],false);
for(const id of ["crossing-clearance","center-clearance","handoff","lineup-readback"])
  checkAddress(taxiSteps[id],true);
// The departure staged alongside this arrival is Express 412.
const similar=buildCallsign("N56412");
const conflict=international("international-arrival",similar);
for(const step of Object.values(conflict)){
  if(step.evalSpec)assert.equal(step.evalSpec.allowAbbrev,false,step.id);
  for(const msg of [step.broadcast,step.atcReply,step.arrivalAtc])
    if(msg)assert.ok(!msg.setsAbbrev && !msg.text.startsWith(similar.abbrevSpoken+","),step.id);
}

// Check both radio reports, differing circuit branches, and the legacy random generator.
const orig=Math.random;
try {
  for(const value of [.1,.5,.9]){
    Math.random=()=>value;
    for(const m of practiceCases.filter(tower)){
      // Airport-specific exchanges already carry the complete flight path.
      if(m.local){ validate(m); continue }
      const anchor=situations.find(s=>s.id===m.id);
      const trace=validate(m,(cs,w)=>buildEncounter(anchor,situations,cs,w,{contact:value<.5?"sighted":"searching"}));
      if(m.id==="radio-give-way"){
        const [truck]=trace.values();
        assert.equal(truck.position,"twy_b_join");
        assert.deepEqual(truck.own,[truck.position]);
        assert.equal(truck.path[0],"twy_b_f");
        assert.equal(truck.path.at(-1),"runup");
        assert.match(truck.step.trafficCue,/fuel truck/i);
      }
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
