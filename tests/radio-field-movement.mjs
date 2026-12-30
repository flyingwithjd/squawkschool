import assert from "node:assert/strict";
import {course,practiceCases} from "../radio/data/school.js";
import {situations,randomSituations} from "../radio/data/situations.js";
import {landingPlan} from "../radio/js/checkride.js";
import {callNavigation,exchangeStart} from "../radio/js/call-navigation.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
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
  let previousCall,previousLeg,previousSpeaker,awaitingExtension=false;
  const exit=(at,text,label)=>{
    const id=at==="clear_mid"?"A2":"A3";
    assert.match(at,/^clear_(mid|a3)$/,label);
    assert.match(text,id==="A2"?/Alfa Two/i:/Alfa Three/i,label);
    return id;
  };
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
    // A position report must agree with the aircraft's location before
    // the student responds, including when all motion has been skipped.
    if(step.broadcast?.trafficId){
      const {trafficId,speaker,text}=step.broadcast;
      const sender=traffic.find(t=>t.id===trafficId);
      assert.ok(sender && speaker.includes(sender.label),label);
      const at=positions.get(trafficId);
      if(/short final/i.test(text))assert.equal(at,"short_fin",label);
      if(/three[ -]mile (?:straight|final)/i.test(text))assert.equal(at,"final_3mi",label);
      if(/on the forty-five for (?:right|left) downwind/i.test(text))assert.equal(at,"entry_45",label);
      else if(/(?:right|left) downwind/i.test(text))assert.equal(at,"dw_30",label);
      if(/(?:right|left) base/i.test(text))assert.equal(at,"base_30",label);
      if(/still on Runway/i.test(text))assert.equal(at,"rwy_30_mid",label);
      if(/clear of Runway/i.test(text))exit(at,text,label);
      if(/holding short/i.test(text))assert.equal(at,"hs_30",label);
      if(/on the go/i.test(text))assert.equal(at,"upwind_30",label);
      if(step.id==="traffic-final"){
        assert.equal(speaker,previousSpeaker,label+" changed pilot on final");
        assert.equal(position,"dw_30",label);
        assert.ok(previousLeg?.waitForTraffic,label+" missed final turn");
      }
      previousSpeaker=speaker;
    }
    if(step.evalSpec){
      if(!airport.nodes[position].ground && position===previousCall){
        assert.ok(step.freqKey!==previousLeg?.freqKey || step.kind==="readback" && previousLeg?.atcReply,
          label+" repeated call without flying or receiving a new instruction");
      }
      if(step.id==="circuit-1")assert.match(step.prompt,/touch-and-go/i,label);
      if(/^clear_/.test(position)){
        const id=exit(position,step.hint,label);
        assert.equal(step.evalSpec.exitTaxiway,id,label);
        const name="Alpha "+id[1];
        assert.ok(step.prompt.includes(name),label+" should identify the exit");
        assert.ok(airport.nodes[position].area.includes(name),label+" missing Checkride exit");
      }
      if(step.id==="occupied-1" && /^final_30/.test(previousCall))assert.equal(position,"short_fin",label);
      if(step.evalSpec.keywords?.some(k=>k.any.includes("extending")) && positions.has("visitor")){
        assert.equal(position,"dw_30",label);
        assert.ok(["short_fin","final_3mi"].includes(positions.get("visitor")),label+" follow target off final");
      }
      if(/extending upwind/i.test(step.hint)){
        assert.deepEqual(step.replyPath,["long_upwind","late_cross_30"],label+" turned too early");
      }else if(/extending/i.test(step.hint))awaitingExtension=true;
      previousCall=position;
      if(meta.runways?.advisories)previousLeg=step;
    }
    const choice=step.choices?.find(c=>c.correct);
    const path=step.replyPath || choice?.path || [];
    const moves=step.trafficMoves || choice?.trafficMoves || [];
    if(step.waitForTraffic || step.trafficMoves){
      assert.ok(moves.length && step.trafficCue,label);
    }
    if(position==="hs_30" && (!path.length || path.at(-1)===position) && moves.length){
      const turn=moves.find(m=>m.path.includes("rwy_30_rot")||m.path.includes("rwy_30_td")||m.path.includes("rwy_30_ex"));
      if(turn?.path.includes("rwy_30_rot"))assert.equal(turn.path.at(-1),"upwind_30",label);
      else if(!turn&&positions.get("visitor")==="upwind_30"){
        // A go-around clears the runway in the air. The second airplane
        // must already be beyond the hold markings before its taxi back.
        assert.equal(positions.get("rolling"),"clear_mid");
        assert.ok(moves.find(m=>m.id==="visitor").path.includes("cross_30"));
        assert.equal(moves.find(m=>m.id==="rolling").path.at(-1),"ramp");
      }else assert.ok(turn?.path.at(-1)==="clear_mid",label+" should show the full exit");
      assert.ok(step.trafficMoves || step.waitForTraffic,label+" must wait at hold line");
      holds++;
    }
    if(path.length && awaitingExtension){
      assert.equal(path.at(-1),"extend_30",label+" turned at normal base after extending");
      awaitingExtension=false;
    }
    if(position==="extend_30" && path.length)assert.equal(path[0],"wide_base_30",label);
    if(position==="wide_base_30" && path.length)assert.equal(path[0],"final_30_2mi",label);
    path.forEach(node);
    for(const move of moves){
      assert.ok(positions.has(move.id),label+" has no "+move.id);
      const spacing=path.includes("extend_30") && positions.get(move.id)==="final_3mi";
      assert.equal(!!move.spacing,spacing,label+" mistimed straight-in");
      if(spacing)assert.deepEqual(move.path.slice(0,4),["final_30_2mi","final_30","short_fin","rwy_30_td"]);
      if(path.includes("extend_30") && move.path.includes("rwy_30_td")){
        // Only the runway-occupied exercise should brake to a stop at midfield.
        const occupied=flight.steps.some(s=>s.id==="occupied-1");
        if(occupied)assert.equal(move.path.at(-1),"rwy_30_mid",label);
        else assert.ok(/^clear_/.test(move.path.at(-1)),label+" split touchdown from the exit");
      }
      move.path.forEach(node);
      assert.notEqual(positions.get(move.id),move.path.at(-1),label+" static traffic");
      if(move.removeOnDone)positions.delete(move.id);
      else positions.set(move.id,move.path.at(-1));
      movements++;
    }
    position=path.at(-1)||position;
    if(choice)previousLeg=step;
    assert.ok(![...positions.values()].includes(position),label+" overlaps student at "+position);
    assert.equal(new Set(positions.values()).size,positions.size,label+" shared traffic position");
    if(step.arrivalAtc?.trafficId && /downwind/i.test(step.arrivalAtc.text)){
      assert.equal(positions.get(step.arrivalAtc.trafficId),"dw_30",label+" downwind call before reaching midfield");
    }else if(step.arrivalAtc?.trafficId) {
      assert.ok(step.waitForTraffic,label+" premature clear call");
      exit(positions.get(step.arrivalAtc.trafficId),step.arrivalAtc.text,label);
    }
  }
  if(meta.id==="sqf-inbound"){
    const waiting=flight.initialTraffic.find(t=>t.nodeId==="runup");
    const base=flight.steps.find(s=>s.id==="ctaf-fly-base");
    const taxi=base.choices.find(c=>c.correct).trafficMoves.find(m=>m.id===waiting.id);
    assert.deepEqual(taxi.path,["twy_a_e","hs_30"]);
    assert.equal(positions.get(waiting.id),"hs_30","departure waited through our landing");
  }
  assert.ok(!awaitingExtension,meta.id+" never extended downwind");
  scripts++;
}

let seed=824;
const random=Math.random;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
try {
  const variations=new Map();
  for(const field of [1,12,24,30,36]){
    for(const id of ["KSQA","KSQT"]){
      const airport=createAirport(id,{field});
      for(const [at,exit] of [["clear_mid","A2"],["clear_a3","A3"]]){
        const n=airport.nodes[at],line=airport.holdLines.find(h=>h.twy===exit);
        assert.ok(airport.twyLabels.some(b=>b.t===exit));
        assert.ok(airport.signs.some(s=>s.loc===exit && s.type==="hold"));
        assert.ok(airport.signs.some(s=>s.text===exit+" →"));
        const d=n.hdg*Math.PI/180,dx=n.x-line.x,dz=n.z-line.z;
        assert.ok(Math.abs(dx*Math.cos(d)+dz*Math.sin(d))<.02,exit+" missed connector");
        assert.ok(dx*Math.sin(d)-dz*Math.cos(d)>5,exit+" tail not clear");
      }
    }
    for(const meta of [...course.filter(m=>m.kind==="nontowered"),...drills]){
      const id=meta.airportId,selection={...meta.runways,field},airport=createAirport(id,selection),plan=runwayPlan(id,selection);
      const flight=plan.scenario(meta.build(pilot,randomWeather(id,airport)));
      if(meta.situation){
        const end=flight.steps.at(-1);
        if(end.freqKey==="approach")assert.ok(end.atcReply?.text.includes("radar contact"),meta.id+" missing identification");
        else assert.ok(end.replyPath || end.trafficMoves,meta.id+" has no closing movement");
        if(meta.id==="radio-wait" || meta.id==="radio-merge")assert.equal(end.replyPath,undefined);
        if(meta.id==="radio-distance")assert.equal(end.trafficMoves,undefined);
        if(meta.id==="radio-occupied")assert.equal(end.replyPath[0],"low_30");
      }
      check(meta,flight,airport);
    }
    for(const level of ["easy","medium","hard"]){
      const id=level==="easy"?"KSQA":"KSQT";
      const airport=createAirport(id,{field}),plan=runwayPlan(id,{field});
      for(const meta of randomSituations.filter(m=>m.airportId==="KSQF" && (!m.challenge || level==="hard"))){
        const run=buildEncounter(meta,situations,pilot,randomWeather(id,airport),{level,variedTraffic:true});
        const flight=plan.scenario(run);
        if(["radio-depart","radio-local","radio-wait","radio-ramp"].includes(meta.id)){
          assert.ok(flight.steps.some(s=>s.waitForTraffic && s.choices.some(c=>c.path?.length===1 && c.path[0]==="hs_30")),meta.id);
        }
        // Composed exchanges animate via decisions rather than replaying
        // the single-call path and then flying that same leg again.
        assert.ok(!flight.steps.some(s=>s.replyPath || s.trafficMoves),meta.id);
        if(level==="hard" && ["radio-circuit","radio-local","radio-crosswind"].includes(meta.id)){
          const i=flight.steps.findIndex(s=>s.id==="traffic-final");
          assert.ok(i>0,meta.id+" needs a short-final update");
          assert.match(flight.steps[i+1].hint,/right downwind .*extending to follow/i);
          assert.match(flight.steps[i+1].prompt,/short final/i);
          assert.ok(flight.steps[i+2].choices.find(c=>c.correct).trafficMoves[0].path.includes("rwy_30_td"));
        }
        check(meta,flight,airport);
      }
    }
    const twin=createAirport("KSQT",{field}),plan=runwayPlan("KSQT",{field});
    for(let i=0;i<12;i++)for(const meta of randomSituations.filter(m=>m.airportId==="KSQF" && m.challenge)){
      const missedExit=i%2===1 && ["radio-late-straight","radio-late-merge"].includes(meta.id);
      const weather=randomWeather("KSQT",twin);
      const flight=plan.scenario(buildEncounter(meta,situations,pilot,weather,{level:"hard",variedTraffic:true,missedExit}));
      check(meta,flight,twin);
      const {steps}=flight;
      for(const [idx,step] of steps.entries()){
        if(step.evalSpec){
          const grade=text=>evaluateTransmission(text,step.evalSpec,{airport:twin,callsign:pilot,weather,voice:true}).passed;
          assert.ok(grade(step.hint),step.hint);
          if(step.hint.includes("one mile final")){
            assert.ok(grade(step.hint.replace("one mile","a mile")));
            assert.ok(!grade(step.hint.replace("one mile","three mile")));
            assert.ok(!grade(step.hint.replace("full stop","touch and go")));
          }
          if(step.evalSpec.holdShort)assert.ok(!grade(step.hint.replace("holding short","taking")));
          if(step.evalSpec.exitTaxiway)assert.ok(!grade(step.hint.replace(/Alfa (Two|Three)/,
            step.evalSpec.exitTaxiway==="A2"?"Alfa Three":"Alfa Two")));
        }
        if(!step.trafficSequence)continue;
        const {target,position}=callNavigation(steps,idx);
        assert.ok(steps[target].evalSpec,step.id+" has no reply");
        assert.equal(callNavigation(steps,target).position,position);
        assert.ok(exchangeStart(steps,target)<=idx);
      }
      const outcomes=variations.get(meta.id) || new Set();
      variations.set(meta.id,outcomes);
      if(meta.id==="radio-change-plans"){
        const change=steps.findIndex(s=>s.planChange);
        assert.ok(change>0);
        assert.equal(landingPlan(steps,change-1).now,"Touch-and-go");
        assert.equal(landingPlan(steps,change).now,"Full stop");
        outcomes.add(change);
      }else if(["radio-second-arrival","radio-departure-slot"].includes(meta.id)){
        const clear=steps.findIndex(s=>s.arrivalAtc?.trafficId==="first");
        assert.ok(clear>=0);
        assert.equal(steps[clear+1].broadcast.trafficId,"visitor");
        assert.ok(steps[clear+2].evalSpec.holdShort,"first exit did not clear the second arrival");
        outcomes.add(steps[clear+3].choices[0].trafficMoves[0].path.at(-1));
      }else if(meta.id==="radio-late-straight"){
        outcomes.add(steps.some(s=>s.evalSpec?.ctafGoAround));
      }
    }
  }
  for(const [id,outcomes] of variations)if(outcomes.size)assert.ok(outcomes.size>1,id+" never changes");
} finally {Math.random=random}
assert.ok(holds>0);
console.log(scripts,"CTAF scripts,",movements,"traffic movements,",holds,"runway holds verified");
