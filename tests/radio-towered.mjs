import assert from "node:assert/strict";
import {MISSION_CATALOG,generateRandomMission,secondLeg} from "../radio/data/missions.js";
import {runwayPlan} from "../radio/data/runways.js";
import {situations} from "../radio/data/situations.js";
import {buildEncounter} from "../radio/data/encounters.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {AIRPORTS,randomWeather} from "../radio/data/airports.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
const callsign=buildCallsign("N576Y");
const airport=AIRPORTS.KSQR,weather=randomWeather("KSQR");
const ctx={airport,callsign,weather};
const mission=id=>MISSION_CATALOG.find(m=>m.id===id).build(callsign,weather,"guided");
const grade=(s,text)=>evaluateTransmission(text,s.evalSpec,ctx);
const step=(run,id)=>run.steps.find(s=>s.id===id);
const flow=run=>run.steps.map(s=>s.freqKey).filter(Boolean).filter((key,i,a)=>a[i-1]!==key);
const departure=["atis","ground","tower","departure"];
const arrival=["atis","approach","tower","ground"];
for(const id of ["sqr-cold-dep","sqr-holdshort-hs1"]) {
 const run=mission(id);
 assert.deepEqual(flow(run),departure);
 assert.equal(step(run,"ack-departure").freqKey,"tower");
 const s=step(run,"copy-departure");
 for(const wrong of ["Departure 125.7 squawk 4263","Departure 125.2 squawk 4632","Tower 125.2 squawk 4263","Departure 125.2"])
   assert.ok(!grade(s,wrong+", Skyhawk 576Y").passed,wrong);
 assert.ok(grade(s,"Departure one two five point two squawk four two six three Skyhawk 576Y").passed);
 assert.ok(!grade(step(run,"check-in-departure"),"Squawk Tower Skyhawk 576Y ready for departure passing 700").passed);
}
for(const id of ["sqr-standby-trap","sqr-arrival","municipal-arrival","international-arrival"]){
 const run=mission(id);
 assert.deepEqual(flow(run),id==="municipal-arrival"?["atis","tower","ground"]:arrival);
 assert.equal(run.steps[run.steps.findIndex(s=>s.id==="call-ground-ramp")-1].freqKey,"tower");
 assert.equal(step(run,"call-ground-ramp").freqKey,"ground");
 const s=step(run,"ack-parking");
 assert.ok(!grade(s,s.hint.replace("Bravo","Alfa")).passed);
}
for(let i=0;i<60;i++){
 const run=generateRandomMission("towered").build(callsign,weather,"real");
 assert.deepEqual(flow(run),run.startNode==="ramp"?departure:arrival);
 assert.ok(!run.steps.some(s=>s.autoTuneNext));
}
for(const s of [step(mission("sqr-arrival"),"readback-extend"),step(mission("sqr-standby-trap"),"st-rb-entry")]){
 for(const report of ["traffic in sight","negative contact"]){
   const line=s.hint.replace(/looking for the [^,]+/i,report);
   assert.ok(line.includes(report),line);
   assert.ok(grade(s,line).passed,line);
 }
}
for(const id of ["radio-searching","radio-sighted"]){
 const m=situations.find(s=>s.id===id);
 for(const contact of ["searching","sighted"]){
   const run=buildEncounter(m,situations,callsign,weather,{contact});
   const s=run.steps[1];
   assert.equal(grade(s,s.hint).contact,contact);
   const follow=contact==="sighted";
   assert.equal(/number two,? follow the (?:Cherokee|Bonanza)/i.test(s.atcReply.text),follow);
   assert.equal(run.steps.some(s=>s.choices?.some(c=>c.label==="Keep extending")),!follow);
   for(const text of ["traffic no factor","negative contact traffic in sight","roger"])
     assert.ok(!grade(s,text+" Skyhawk 576Y").passed);
   assert.equal(grade(s,"traffic not in sight Skyhawk 576Y").contact,"searching");
 }
}
// Reserve the later landing clearance for the exercise with a visible departure.
for(const id of ["base","searching","sighted","option","parking","combined","entry-ksqm","entry-ksqr","entry-ksqi","continue"]){
 const m=situations.find(s=>s.id==="radio-"+id);
 const run=buildEncounter(m,situations,callsign,weather,{});
 let position=run.startNode,clearance;
 for(const s of run.steps){
   if(/cleared to (?:land|the option)|cleared for the option/i.test(s.broadcast?.text||""))clearance=position;
   if(s.id==="continue-1")assert.ok(s.trafficMoves?.some(t=>t.id==="departure"));
   position=s.replyPath?.at(-1)||s.choices?.find(c=>c.correct)?.path.at(-1)||position;
   if(/cleared to land|cleared for the option/i.test((s.atcReply||s.arrivalAtc)?.text||""))clearance=position;
 }
 if(id==="continue")assert.equal(clearance,"final_28r");
 else assert.ok(["dw_mid","extend_28r","base_28r"].includes(clearance),id+" clearance at "+clearance);
 assert.ok(run.steps.some(s=>s.choices?.some(c=>c.correct && c.path.includes("rwy_28r_td"))),id);
}
for(const [id,call] of [["sqr-arrival","inbound-tower"],["sqr-standby-trap","st-call-twr"],["international-arrival","tower"]]){
 const s=step(mission(id),call);
 const name=id==="international-arrival"?"International":"Squawk";
 assert.ok(grade(s,name+" Tower, Skyhawk 576Y, inbound full stop").passed,id);
 assert.ok(!grade(s,name+" Approach, Skyhawk 576Y, inbound full stop").passed,id);
}
// The tower belongs to Squawk Regional. A position report and a
// departure request are separate parts of this first call.
const crossing=situations.find(m=>m.id==="radio-crossing");
const far=runwayPlan("KSQR",{tower:5}).scenario(buildEncounter(crossing,situations,callsign,weather,{}));
const first=far.steps.find(s=>s.evalSpec?.holdShort==="5L");
const heard="squawkfield Tower Skyhawk 576 Yankee holding short of Runway five left";
const towerCall=text=>evaluateTransmission(text,first.evalSpec,{...ctx,voice:true});
assert.deepEqual(towerCall(heard).missingCritical,["Squawk Tower","Ready for departure"]);
assert.match(towerCall(heard).polishTips.join(" "),/Squawk Field is non-towered.*Squawk Regional.*Squawk Tower/);
const corrected=heard.replace("squawkfield","Squawk");
assert.deepEqual(towerCall(corrected).missingCritical,["Ready for departure"]);
assert.ok(towerCall(corrected+" at Mike ready for departure").perfect);
assert.ok(!towerCall(heard+" at Mike ready for departure").passed);
assert.ok(!towerCall(corrected.replace("Tower","Ground")+" ready for departure").passed);

const leg=secondLeg.build(callsign,weather,"guided");
assert.equal(leg.initialTraffic.length,0);
assert.equal(leg.steps.find(s=>s.stageTraffic).id,"inbound-leg");
assert.ok(!grade(step(leg,"traffic"),"traffic in sight Skyhawk 576Y").passed);
console.log("Towered flows, handoffs, traffic reports and clearances passed");

// The model sometimes spells a position immediately after the registration.
// Neither the first letter nor the O-as-zero belongs to the callsign.
{
  const romeo={...weather,atisCode:"R",atisWord:"Romeo"};
  const spec=situations.find(m=>m.id==="radio-taxi").build(callsign,romeo).steps[0].evalSpec;
  const call="squawk ground skyhawk five seven six yankee f b o ramp with information romeo request taxi";
  const score=(text,voice=true,tail=callsign)=>evaluateTransmission(text,spec,{...ctx,voice,callsign:tail,weather:romeo});
  for(const voice of [true,false]){
    for(const location of ["f b o","F.B.O.","f-b-o","FB O","F BO","fbo","f b oh","f b 0"]){
      assert.equal(score(call.replace("f b o",location),voice).score,100,location);
    }
    for(const tail of ["N576","N576Y","N172SP","N73001"]){
      const id=buildCallsign(tail);
      const text=call.replace("skyhawk five seven six yankee",id.fullSpoken);
      assert.equal(score(text,voice,id).score,100,tail);
    }
    for(const wrong of ["five seven six yankee foxtrot","five seven six bravo","five two six yankee","five seven six"]){
      const result=score(call.replace("five seven six yankee",wrong),voice);
      assert.ok(result.missingCritical.includes("Callsign (Skyhawk 576Y)"),wrong);
    }
    assert.ok(!score(call.replace("f b o ramp ",""),voice).passed);
    assert.ok(!score(call.replace("romeo","mike"),voice).passed);
    assert.equal(score(call.replace("f b o ramp","f b o").replace("information","a t i s"),voice).score,100);
    assert.equal(score(call.replace("f b o ramp","v f r at the ramp"),voice).score,100);
  }
  console.log("Spelled aviation abbreviations after callsigns passed");
}
