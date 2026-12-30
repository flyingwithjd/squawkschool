import assert from "node:assert/strict";
import {nextStep} from "../radio-live/guidance.js";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

// Allow a novice to check Help and look outside before keying. A
// runway-status call interrupts that preparation, so start it again.
// Twin Star 0 used to land with three calls filling the entire final.
for(const [field,seed,delay,rate] of [["KSQT",0,8,1],["KSQA",8,10,1],["KSQA",8,8,.8]]){
  const s=pilot({field,seed,mission:"around"}),{flight,w,air}=s;
  air.duration=q=>recordedSeconds(w,q,rate);
  let stage="",ready=0,after=0,reported=false;
  while(w.now<160&&!w.done&&!reported){
    s.advance();
    if(air.busy){
      if(flight.goAroundDue)stage="";
      continue;
    }
    if(w.now<after||nextStep(flight)?.[0]!=="Your turn")continue;
    const next=w.need+"/"+w.own.phase;
    if(next!==stage){stage=next;ready=w.now+delay;}
    if(w.now<ready)continue;
    const words=flight.help().example;
    const go=flight.goAroundDue;
    if(go){
      assert.match(words,/going around/i);
      assert.equal(w.preview(words,true).act,"go");
    }
    assert.ok(air.key());
    s.advance(words.split(/\s+/).length*.37+.4);
    const result=flight.send(words,{voice:true});
    assert.ok(!result.issue,result.hint);
    if(go){
      assert.equal(result.act,"go");
      assert.ok(flight.pilotFinalGo);
      reported=true;
    }
    stage="";after=w.now+.7;
  }
  assert.ok(reported,field+" missed the final go-around");
  s.complete();
  assert.equal(flight.goalResult,"met");
}

// The exercise gives the pilot an opening, never a required maneuver.
{
  const s=pilot({field:"KSQT",mission:"around",seed:0}),{flight,w}=s;
  s.drive(w=>w.own.phase==="final");
  s.until(()=>!w.runway&&!s.air.busy);
  const call="Twin Star traffic, "+w.cs.fullSpoken+", final Runway three zero, full stop, Twin Star.";
  assert.equal(s.send(call).act,"final");
  s.until(()=>w.own.phase==="rollout");
  assert.ok(!flight.pilotFinalGo);
}

// A runway conflict must still start the climb before the radio is free.
{
  const s=pilot({field:"KSQT",mission:"around",seed:1}),{flight,w,air}=s;
  s.drive(w=>w.own.phase==="final");
  s.until(()=>!w.runway&&!air.busy);
  assert.ok(air.key());
  w.slot="conflicting traffic";
  s.until(()=>w.own.phase==="around");
  assert.equal(w.need,"go");
  assert.ok(!flight.pilotFinalGo);
  w.slot=null;
  air.unkey();
  assert.equal(s.send().act,"go");
  assert.ok(flight.pilotFinalGo);
}
console.log("CTAF go-around reports, plan changes and conflict protection passed.");
