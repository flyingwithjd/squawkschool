// Real playback (including the controller’s address) plus a student
// pausing to think. Slowing the audio mustn't make a readback impossible.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

function fly({field,mission,seed},rate,delay,student,ignore=false,repeat=false){
  const s=pilot({field,mission,seed}),{w,flight,air}=s;
  air.duration=q=>recordedSeconds(w,q,rate);
  let asked=false;
  let landing=false,pause=0,previous,previousCheck=0,oneMile=false;
  while(!w.done&&w.now<940&&!landing){
    s.advance();
    if(w.own.phase==="around"){
      assert.ok(ignore,"Premature go-around "+[field,mission,rate,delay,student]);
      return;
    }
    if(w.need==="threeFinal"){
      // 0.55 NM is the usable three-mile reporting window. Allow
      // enough time for an exchange already on the frequency.
      const remaining=w.own.remaining;
      if(!w.reported&&w.frame.finalMiles(w.own.p)>2.94)
        assert.ok(remaining>90,"Too little time for a three-mile report");
    }
    if(w.need==="oneFinal")oneMile=true;
    if(air.busy||w.pending||w.done||air.repeatDue())continue;
    if(w.need==="tune"){assert.ok(flight.changeStation(w.handoff));continue;}
    if(w.need==="listen")continue;
    if(air.reply&&previous!==air.reply){
      previous=air.reply;
      previousCheck=w.now;
      if(air.reply.station==="tower"&&w.need==="land"&&w.own.phase==="final")
        assert.ok(air.reply.until-w.now>=9.7,"The landing readback needs a clear frequency");
      pause=previousCheck+delay;
    }
    if(w.now<pause||ignore&&w.need==="land")continue;
    const h=flight.help();
    assert.ok(h.example,h.title);
    let call=h.example;
    if(student&&!w.contact&&w.need==="inbound")call=call.replace(w.cs.fullSpoken,w.cs.fullSpoken+", student pilot");
    const land=w.need==="land",late=land&&w.own.phase==="final";
    const ask=repeat&&late&&!asked;
    if(ask)call=w.cs.fullSpoken+", say again slowly";
    const at=w.own.p.u;
    if(late)assert.ok(w.now-previousCheck>=delay-.01);
    assert.ok(air.key());
    s.advance(Math.min(15,call.split(/\s+/).length*.34+.4));
    const answer=flight.send(call,{voice:true});
    assert.ok(!answer.issue&&!answer.changed&&!answer.busy,JSON.stringify([call,answer]));
    if(late)assert.ok(w.own.p.u<at,"An on-air readback must not stop the airplane");
    if(ask){
      assert.equal(answer.act,"repeat");
      assert.ok(!w.accepted);
      asked=true;
    }else if(land){assert.ok(w.accepted);landing=true;}
  }
  assert.ok(landing&&!ignore);
  if(mission==="straight")assert.ok(oneMile);
  if(repeat)assert.ok(asked&&air.received.some(q=>q.own&&q.slow));
}
const liberty={field:"KSQM",mission:"straight",seed:4};
const summit={field:"KSQX",mission:"return",seed:11};
fly(liberty,1,1,false,false,true);
for(const student of [false,true]){
  fly(liberty,1,4,student);
  fly(summit,.8,student?7.5:4,student);
  fly(liberty,1,4,student,true);
}
console.log("Delayed clearance readbacks, continuous motion and go-around without an acknowledgement passed.");
