// node tests/radio-live-progressive-return.mjs
// Land first. Let the aircraft clear, switch to Ground and actually
// traverse each of Liberty's parallel taxiways, with no phase shortcuts.
import assert from "node:assert/strict";
import {localRunway} from "../radio/data/frequency-calls.js";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {nextStep,recoveryCalls} from "../radio-live/guidance.js";
import {exampleParts} from "../radio-live/example.js";
import {ends} from "../radio-live/runways.js";

const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
function arrival({heading:wind,rw,via}){
  const s=pilot({mission:"free",field:"KSQM",start:"arrival",wind,seed:via==="B"?3:1});
  const {w,air,flight}=s;
  air.duration=q=>recordedSeconds(w,q);
  s.drive(w=>w.need==="clear");
  assert.equal(w.field.rw,rw);
  assert.equal(w.tuned,"ground");
  const back=flight.help().alternative;
  const request=back.replace("request taxi","request progressive taxi");
  const ready=need=>s.until(()=>!air.busy&&!w.pending&&w.need===need);
  const stopped=(phase,where)=>{
    assert.equal(w.own.phase,phase);
    assert.ok(!w.own.track&&distance(w.own.p,where)<.01,phase);
  };
  const preview=(words,act)=>{
    const call=words+", "+w.cs.fullSpoken;
    for(const voice of [false,true]){
      const result=w.preview(call,voice);
      if(act)assert.equal(result.act,act,call+" / "+result.hint);
      else assert.ok(result.issue,call);
    }
  };
  stopped("clear",w.frame.exit);
  return {...s,back,request,ready,stopped,preview};
}

for(const end of ends.KSQM)for(const initial of [true,false]){
  const {w,flight,air,send,drive,until,back,request,ready,stopped,preview,heard}=arrival(end);
  const f=w.frame,{rw,entryHand:turn,hold,exit,taxiway:lane}=w.field;
  const wrong=turn==="right"?"left":"right",other=lane==="Alpha"?"Bravo":"Alpha";
  const mistakes=initial&&rw==="32R";
  function reject(words){
    const before=heard.length;
    send(words+", "+w.cs.fullSpoken,{issue:true,voice:true});
    until(()=>!air.busy&&!w.pending&&heard.slice(before).some(q=>q.own));
  }
  let previous=w.own.p,parallel=false;
  const tick=flight.tick.bind(flight);
  flight.tick=dt=>{
    tick(dt);
    const p=w.own.p;
    assert.ok(distance(previous,p)<5,"Jump on taxi back to "+rw);
    assert.ok(!p.ft&&Math.abs(p.v-f.center)>27,"Entered runway "+rw);
    if(p.u>f.exit.u+30&&p.u<f.hold.u-30){
      assert.ok(Math.abs(p.v-f.lane)<.01,"Missed "+lane);
      parallel=true;
    }
    for(const a of w.planes.values())if(a.p.ft<10)
      assert.ok(distance(p,a.p)>=15,[rw,w.now,w.own.phase,a.id,a.phase].join(" "));
    previous=p;
  };
  const compact=request.replace(localRunway(w.field),rw);
  assert.equal(w.preview(compact).progressive,true);
  assert.ok(w.preview(compact.replace("at "+exit,"at "+hold)).issue);
  assert.ok(w.preview(compact.replace("for departure","for departure to the FBO ramp")).issue);
  assert.equal(send(initial?request:back).act,"taxiBack");
  if(!initial){
    ready("taxiBack");
    stopped("clear",f.exit);
    const {alternative}=flight.help();
    assert.ok(exampleParts(alternative)?.length);
    preview("request progressive taxi via "+lane);
    preview("request progressive taxi and cross "+rw);
    preview("one turn at a time","taxiBack");
    assert.equal(send(alternative).progressive,true);
  }
  ready("backFirst");
  const first=turn+" on "+lane+", hold short of "+hold;
  assert.equal(air.lastOwn.instruction,"ground.backFirst");
  assert.ok(air.lastOwn.text.includes(first),air.lastOwn.text);
  assert.deepEqual(nextStep(flight),["Your turn","Read back the turn and hold point"]);
  const h=flight.help();
  assert.ok(h.example.startsWith(first)&&exampleParts(h.example)?.length,h.example);
  const check=recoveryCalls(w,h).find(q=>q.title==="Check the hold point");
  assert.ok(check&&exampleParts(check.text)?.length);
  const serial=air.lastOwn.serial;
  assert.equal(send(check.text).act,"repeat");
  until(()=>!air.busy&&heard.some(q=>q.repeatOf===serial));
  preview(first,"backFirst");
  preview("via "+lane+" hold short "+hold,"backFirst");
  for(const bad of [wrong+" on "+lane+" hold short "+hold,first.replace(lane,other),
    "straight ahead on "+lane+" hold short of "+hold,first.replace(hold,exit),first.replace(hold,rw),
    "hold short of "+hold,turn+" on "+lane,first+" then cross "+rw,rw+" taxi back via "+lane+" "+hold])
    preview(bad);
  if(mistakes)reject(turn+" on "+lane);
  assert.equal(w.legs,0);
  stopped("clear",f.exit);
  assert.equal(send().act,"backFirst");
  assert.equal(w.legs,1);
  ready("last");
  assert.ok(parallel&&w.progressive);
  stopped("mike",{u:f.hold.u-24,v:f.lane});
  assert.ok(air.lastOwn.text.includes(turn+" on "+hold+", hold short of "+localRunway(w.field)),air.lastOwn.text);
  preview(first);
  const last=turn+" on "+hold+", hold short of "+rw;
  preview(last,"last");
  preview(last.replace(turn,wrong));
  preview(last.slice(0,-1));
  const otherRunway=last.slice(0,-1)+(rw.endsWith("L")?"R":"L");
  preview(otherRunway);
  preview(last+" then taxi to the FBO");
  preview(last+" then taxi to the run-up area");
  if(mistakes){
    reject(otherRunway);
    stopped("mike",{u:f.hold.u-24,v:f.lane});
  }
  assert.equal(send().act,"last");
  drive(w=>w.need==="departure");
  stopped("hold",f.hold);
  assert.equal(w.tuned,"tower");
  assert.equal(w.legs,1);
  assert.equal(w.retries,mistakes?2:0);
}

// A revised destination cancels the unacknowledged turn. The pilot
// remains on the exit until the new route has been read back.
for(const bay of [true,false]){
  const {w,send,ready,stopped,drive,request}=arrival(ends.KSQM[1]);
  send(request.replace(" back for departure",""));
  ready("parkingChoice");
  send(w.cs.fullSpoken+", request taxi back for departure.");
  ready("backFirst");
  send(w.cs.fullSpoken+", request progressive taxi to the "+(bay?"run-up area":"FBO ramp")+" instead.");
  ready(bay?"bay":"park");
  stopped("clear",w.frame.exit);
  assert.equal(w.legs,0);
  if(bay){
    drive(w=>w.need==="runupReady");
    stopped("runup",w.frame.bayPath[24]);
    send();
    ready("second");
    assert.equal(w.air.lastOwn.instruction,"ground.bayMike");
  }else{
    assert.equal(w.air.lastOwn.instruction,"ground.parkFirst");
    drive(w=>w.parkings===1);
    stopped("ramp",w.frame.ramp);
  }
}

// The curved run-up lead-out feeds the parallel ahead. Neither the
// ramp's initial turn nor the turn from the runway exit applies here.
for(const end of ends.KSQM){
  const {w,back,send,drive,preview,flight}=arrival(end);
  send(back.replace("for departure","to the run-up area"));
  drive(w=>w.need==="bayExit");
  assert.equal(w.own.phase,"runup");
  const {entryHand:turn,hold,taxiway:lane}=w.field,rw=localRunway(w.field);
  const opposite=turn==="left"?"right":"left";
  const call=(prefix,hand=turn)=>rw+", "+prefix+" "+lane+", turn "+hand+" on "+hold+", hold short "+rw;
  for(const prefix of ["taxi via","continue on","straight ahead on"]){
    preview(call(prefix),"leaveBay");
    preview(call(prefix,opposite));
  }
  for(const prefix of ["turn left on","turn right on","turn onto"])preview(call(prefix));
  assert.equal(send(flight.help().example).act,"leaveBay");
}
console.log("Liberty progressive taxi back, revised destinations and run-up continuation passed on both parallels.");
