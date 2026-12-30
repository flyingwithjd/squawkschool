// The airplane is at a runway, but the radio is still on Ground.
// Neither a takeoff report nor a departure plan can release the hold.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {speakRunway} from "../radio/js/callsign.js";
import {nextStep,recoveryCalls} from "../radio-live/guidance.js";
import {exampleParts} from "../radio-live/example.js";

const checked=new Set(),handoffs=new Set();
for(const field of ["KSQM","KSQX"]){
  for(const wind of field==="KSQM"?[140,320]:[140,320,50,230]){
    for(const seed of [1,3]){
      const s=pilot({field,mission:"free",start:"ramp",wind,seed}),{w,air,flight}=s;
      air.duration=q=>recordedSeconds(w,q);
      s.drive(w=>w.need==="switch");
      const where={...w.own.p},rw=speakRunway(w.field.rw),other=speakRunway(w.field.parallel.rw);
      const id=w.cs.fullSpoken,send=body=>body+", "+id;
      const handoff=air.lastOwn.instruction,options={issue:true,voice:seed===1};
      checked.add(field+w.field.rw);
      handoffs.add(handoff);
      function stationary(){
        assert.equal(w.station,"ground");
        assert.equal(w.own.phase,"hold");
        assert.deepEqual(w.own.p,where);
        assert.ok(!w.own.track&&!w.takingOff&&w.slot!=="own"&&w.runway!=="own");
      }
      for(const phrase of ["taking off","departing","rolling","line up and wait","taking the runway",
        "crossing the runway","cleared for takeoff Runway "+rw]){
        const p=w.preview(send(phrase),options.voice);
        assert.ok(p.issue&&p.reply==="short",phrase+" "+JSON.stringify(p));
      }
      for(const intent of ["left closed traffic","right closed traffic","right turnout","northbound and southbound"]){
        const p=w.preview(send(intent),options.voice);
        assert.ok(p.issue&&(!p.reply||air.book.has("ground."+p.reply)),intent);
      }
      s.send(send(seed===1?"taking off":"taking the runway"),options);
      s.until(()=>w.need==="groundHold"&&!air.busy);
      stationary();
      assert.equal(air.lastOwn.instruction,"ground.short");
      assert.match(air.lastOwn.text,new RegExp("hold short of Runway "+rw,"i"));
      assert.match(nextStep(flight)[1],/hold/);
      const h=flight.help(),confirm=recoveryCalls(w,h).find(v=>v.title==="Check the hold point");
      assert.ok(exampleParts(h.example)?.length&&exampleParts(confirm?.text)?.length);
      assert.equal(s.send(confirm.text).act,"repeat");
      s.until(()=>air.active?.own);
      assert.equal(air.active.instruction,"ground.short");
      s.until(()=>!air.busy);
      for(const wrong of ["hold short of Runway "+other,"hold short of Runway "+rw.split(" ").slice(0,-1).join(" "),
        "hold short of Runway "+rw+" at X-ray","Roger","Tower one one eight point one"]){
        assert.ok(w.preview(send(wrong),options.voice).issue,wrong);
      }
      s.send(send("hold short of Runway "+other),options);
      s.until(()=>air.active?.own);
      s.until(()=>!air.busy);
      stationary();
      assert.equal(w.need,"groundHold");
      assert.equal(s.send().act,"groundHold");
      s.until(()=>w.need==="switch"&&!air.busy);
      stationary();
      assert.equal(air.lastOwn.instruction,handoff);
      assert.equal(s.send().act,"switch");
      assert.equal(w.need,"tune");
      assert.ok(flight.changeStation("tower"));
      assert.ok(!w.own.track&&w.need==="departure"&&w.station==="tower");
      if(w.squawkAssigned)assert.equal(w.code,"4263");
    }
  }
}
assert.equal(checked.size,12);
assert.deepEqual([...handoffs].sort(),["ground.tower","ground.towerCode"]);
console.log("Ground handoff recovery, runway holds, separate frequency and squawk readbacks passed at all 12 towered ends.");
