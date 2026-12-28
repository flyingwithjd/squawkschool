// Exercise the same insert/rebuild sequence used by the flight UI. Every
// optional branch must reconstruct the same aircraft position on resume.
import assert from "node:assert/strict";
import {course,practiceCases,randomPractice,withFlightSeed} from "../radio/data/school.js";
import {createAirport,randomWeather} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {progressiveTaxi} from "../radio/data/progressive-taxi.js";
import {controllerDelivery} from "../radio/data/controller-calls.js";
import {beforeCall} from "../radio/js/call-navigation.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {spokenPilotCall} from "../radio/js/phraseology.js";
import {voiceParts} from "../radio/js/voice-pack.js";

let branches=0,checks=0,initialCalls=0;
const labels=new Set();
const nav=step=>step?.replyPath || step?.choices?.find(c=>c.correct)?.path || [];
function scenario(meta,tail,seed,selection=meta.runways || (meta.crosswindBank?{crosswindBank:true}:{})){
  const cs=buildCallsign(tail),airport=createAirport(meta.airportId,selection);
  const weather=randomWeather(airport.id,airport),plan=runwayPlan(airport.id,selection);
  function flight(requests=[]){
    const run=withFlightSeed(seed,()=>meta.build(cs,weather,"real",{}));
    return controllerDelivery(plan.scenario(progressiveTaxi(run,cs,new Set(requests))),cs,{seed});
  }
  const standard=flight();
  const at=(run,id)=>run.steps.findIndex(s=>s.id===id);
  const grade=(run,index,text,voice)=>evaluateTransmission(text,run.steps[index].evalSpec,{
    airport,callsign:cs,weather,voice,abbrevAllowed:beforeCall(run,index).abbrevAllowed
  });
  for(const [i,step] of standard.steps.entries()){
    if(step.evalSpec?.progressiveInitial){
      const title=meta.id+" "+step.id+" before clearance";
      const guided=flight([step.id]);
      const next=guided.steps[i+1];
      assert.equal(step.kind,"transmit");
      assert.equal(step.freqKey,"ground");
      assert.ok(guided.steps[i].progressiveRequest && next.progressiveLeg,title);
      assert.deepEqual(nav(guided.steps[i]),[]);
      assert.equal(beforeCall(guided,i).nodeId,beforeCall(guided,i+1).nodeId);
      assert.ok(beforeCall(guided,i+1).lastAtc?.text.includes("hold short"),title);
      assert.equal(next.evalSpec.runway,standard.steps[i+1].evalSpec.runway,title);
      const both=flight([step.id,standard.steps[i+1].id]);
      assert.deepEqual(guided.steps.map(s=>s.id),both.steps.map(s=>s.id));
      for(const voice of [false,true]){
        const whenReady=hint=>voice?spokenPilotCall(hint,cs):hint;
        const read=t=>grade(standard,i,t,voice);
        const initial=whenReady(step.progressiveExample);
        const result=read(initial);
        assert.ok(result.progressive && result.perfect,[title,initial,result.summary,result.polishTips].join(" / "));
        assert.ok(!read(whenReady(step.hint)).progressive,title);
        assert.ok(!read("Ground, "+cs.fullSpoken+", request progressive taxi").passed,title);
        for(const extra of ["cross runway 31","via Golf","cleared for takeoff","line up and wait"]){
          assert.ok(!read(initial+" "+extra).passed,title+" "+extra);
        }
        const first=whenReady(next.hint);
        const answer=grade(guided,i+1,first,voice);
        assert.ok(answer.perfect,[title,first,answer.summary,answer.polishTips].join(" / "));
        if(next.evalSpec.runway){
          const omitted=first.slice(first.indexOf(",")+1);
          assert.ok(!grade(guided,i+1,omitted,voice).passed,title+" missing runway");
        }
      }
      initialCalls++;
    }
    if(!step.evalSpec?.canProgressive)continue;
    const title=[meta.id,step.id,cs.tail].join(" ");
    labels.add(meta.id+" "+step.id);
    assert.equal(step.freqKey,"ground",title);
    assert.equal(step.kind,"readback",title);
    const guided=flight([step.id]);
    const rebuilt=flight(JSON.parse(JSON.stringify([step.id])));
    const request=guided.steps[i];
    assert.equal(request.id,step.id);
    assert.ok(request.progressiveRequest && request.atcReply,title);
    assert.deepEqual(nav(request),[],title);
    assert.ok(!request.trafficMoves);
    assert.deepEqual(beforeCall(guided,i).nodeId,beforeCall(guided,i+1).nodeId);
    assert.ok(guided.steps[i+1].progressiveLeg);
    const lastNode=run=>nav(run.steps.at(-1)).at(-1) || beforeCall(run,run.steps.length-1).nodeId;
    assert.equal(lastNode(guided),lastNode(standard),title+" changed the rest of the flight");
    assert.deepEqual(guided.steps.map(s=>s.id),rebuilt.steps.map(s=>s.id));
    assert.equal(new Set(guided.steps.map(s=>s.id)).size,guided.steps.length,title+" duplicate IDs");
    for(const voice of [false,true]){
      const read=t=>grade(standard,i,t,voice);
      const full=read(step.hint);
      assert.ok(full.passed && !full.progressive,title+" "+step.hint);
      for(const line of ["Ground, "+cs.fullSpoken+", request progressive taxi instructions",
        "Student pilot, request progressive taxi, "+cs.fullSpoken,step.progressiveExample]){
        const answer=read(line);
        assert.ok(answer.perfect && answer.progressive,[title,line,answer.summary,answer.polishTips].join(" / "));
      }
      for(const line of ["request progressive taxi","request progressive taxi, Skyhawk 776TT",
        "not requesting progressive taxi","cancel progressive taxi","cross Runway 31 right request progressive",
        "taxi via Golf request progressive","taxi Delta request progressive","request progressive taxi to 31 right",
        "request progressive taxi rolling","line up and wait request progressive","cleared for takeoff request progressive"]){
        const answer=read(line.startsWith("request progressive taxi,") || line==="request progressive taxi" ? line : line+", "+cs.fullSpoken);
        assert.ok(!answer.passed,title+" accepted "+line);
      }
    }
    for(const [idx,s] of guided.steps.entries()){
      if(!s.progressiveLeg)continue;
      const position=beforeCall(guided,idx);
      assert.equal(position.nodeId,beforeCall(rebuilt,idx).nodeId);
      assert.equal(position.lastAtc?.role,"ground",title+" missing ground call "+s.id);
      assert.equal(s.freqKey,"ground");
      const spoken=spokenPilotCall(s.hint,cs);
      if(tail==="N172SP")assert.ok(voiceParts(spoken,"pilot","pilot"),spoken);
      for(const voice of [false,true]){
        const line=voice?spoken:s.hint;
        const outcome=grade(guided,idx,line,voice);
        assert.equal(outcome.score,100,[title,line,outcome.summary,outcome.polishTips].join(" / "));
        if(s.evalSpec.holdShort || s.evalSpec.holdTaxiway){
          const partial=line.replace(/,\s*hold short of [^,]+,/i,",");
          assert.notEqual(partial,line);
          assert.ok(!grade(guided,idx,partial,voice).passed,partial);
        }
        if(s.evalSpec.crossRunway){
          const wrong=line.replace(/ at \w+/i," at Golf");
          assert.ok(!grade(guided,idx,wrong,voice).passed,wrong);
          assert.ok(!grade(guided,idx,line.replace(/^cross /i,"hold short "),voice).passed,line);
        }
        checks++;
      }
      const path=nav(s).length?nav(s):nav(guided.steps[idx+1]);
      for(const node of path)assert.ok(airport.nodes[node],title+" nonexistent pavement "+node);
      const runways=path.map(node=>airport.nodes[node].onRunway).filter(Boolean);
      if(s.evalSpec.crossOnly){
        assert.deepEqual(runways,[s.evalSpec.crossRunway],title+" wrong runway");
        assert.ok(!airport.nodes[path.at(-1)].onRunway,title+" stopped on a runway");
      }else assert.equal(runways.length,0,title+" crossed a runway without clearance");
    }
    assert.equal(at(flight(),step.id),i,title+" reverting the branch");
    branches++;
  }
  if(meta.id==="radio-parallel-taxi" && plan.number===22 && tail==="N172SP"){
    const i=at(standard,"parallel-taxi-1");
    for(const ask of ["we'd like progressive taxi to 22 left","request progressive taxi to runway 22 left holding short 22 right",
      "request step by step taxi instructions","holding short 22 right request progressive","can we get progressive instructions"]){
      assert.equal(grade(standard,i,"Skyhawk 172SP "+ask,true).score,100,ask);
    }
    for(const ask of ["request progressive to 22 right","holding short 22 left request progressive",
      "cross 22 right request progressive","via Bravo Zulu hold short 22 right request progressive"]){
      assert.equal(grade(standard,i,"Skyhawk 172SP "+ask,true).passed,false,ask);
    }
  }
}
withFlightSeed(0x575851,()=>{
  for(const meta of [...course,...practiceCases])if(createAirport(meta.airportId).type==="towered"){
    for(const tail of ["N172SP","N12345","N681KT","N198TX"])scenario(meta,tail,543);
    if(["radio-parallel-taxi","radio-yankee-tango","radio-west-ramp","radio-taxi-in-crossings"].includes(meta.id)){
      scenario(meta,"N198TX",7,{tower:28});
    }
  }
  const store={level:"hard"};
  for(let i=0;i<120;i++)scenario(randomPractice(store,"towered"),"N172SP",i);
});
assert.ok(labels.size>=36);
assert.ok(initialCalls>30);
console.log(initialCalls,"progressive taxi requests on initial contact passed.");
console.log(labels.size,"distinct requests,",branches,"branches,",checks,"progressive readbacks passed.");
