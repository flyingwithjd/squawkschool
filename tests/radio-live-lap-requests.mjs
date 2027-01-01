// Pattern quantities describe intentions, never runway numbers or
// authority to cross a hold line. Exercise actual starts and taxi routes.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {speakRunway} from "../radio/js/callsign.js";

function begin(field,wind,start="hold",seed=1){
  const s=pilot({field,wind,start,mission:"free",seed,tail:"N172SP"});
  s.air.duration=q=>recordedSeconds(s.w,q,1);
  s.drive(w=>w.need===(start==="hold"?"departure":"exitGround"));
  return s;
}
function pattern(w,text,voice){
  const p=w.preview(text,voice);
  assert.equal(p.act,"depart",text+" / "+p.hint);
  assert.equal(p.depart,"closed",text);
}
for(const [field,wind,seed] of [["KSQM",320,1],["KSQM",320,3],["KSQX",50,1]]){
  const s=begin(field,wind,"hold",seed),{w,flight}=s;
  const help=flight.help().example;
  const local="request "+w.field.side+" closed traffic";
  assert.ok(help.includes(local),help);
  const bad=field==="KSQX"?"five left":"one four";
  for(const voice of [true,false]){
    for(const suffix of ["for two touch and goes","for one circuit","for 2 laps","for one more lap"]){
      pattern(w,help+" "+suffix,voice);
      pattern(w,help.replace(local,suffix),voice);
    }
    for(const request of [
      help.replace(speakRunway(w.field.rw),bad)+" for two touch and goes",
      help+" Runway "+bad+" for one lap",
      help+" and one four for one circuit",
      help+" for two one touch and go",
      help+" for two touch and goes, cleared for takeoff"
    ])assert.ok(w.preview(request,voice).issue,request);
    // Both plans were stated. Keep the hold, ask the student to choose
    // and preserve the position that was already supplied.
    const conflict=w.preview(help+" for one circuit northbound",voice);
    assert.equal(conflict.act,"departureCheck");
    assert.equal(conflict.ask,"askLocal");
    assert.equal(conflict.position,true);
    assert.equal(conflict.depart,null);
    assert.ok(!w.takingOff&&w.own.phase==="hold");
  }
  const report=help+" for two touch and goes";
  assert.equal(s.send(report,{voice:true}).depart,"closed");
  assert.equal(w.air.received.at(-1).text,report);
  assert.equal(w.own.phase,"hold");
  assert.ok(!w.takingOff);
  s.drive(w=>w.need==="takeoff");
  assert.ok(w.preview(w.cs.fullSpoken+", request one lap",true).issue);
  const clearance=flight.help().example;
  assert.ok(w.preview(clearance.replace(speakRunway(w.field.rw),bad)+" for one lap",true).issue);
  assert.equal(s.send().act,"takeoff");
}

for(const [field,wind] of [["KSQA",240],["KSQT",120]]){
  const s=begin(field,wind),{w,air}=s,f=w.field;
  const wrongSide=f.side==="left"?"right":"left";
  const first=f.short+" traffic, "+w.cs.fullSpoken+", departing Runway "+speakRunway(f.rw);
  const call=words=>first+", "+words+", "+f.short;
  for(const voice of [true,false]){
    for(const phrase of ["for one lap in the pattern","at "+f.hold+" for two touch and goes","for one circuit",
      "staying in "+f.side+" traffic for one lap"])pattern(w,call(phrase),voice);
    for(const phrase of ["and runway three two for one lap","and three two for one lap",
      "for one four touch and go","for one lap northbound","for one lap in the "+wrongSide+" pattern"])
      assert.ok(w.preview(call(phrase),voice).issue,phrase);
  }
  s.until(()=>!air.busy&&!w.blocked&&!w.ahead,240);
  assert.equal(s.send(call("for one lap in the pattern"),{voice:true}).depart,"closed");
  assert.ok(w.takingOff);
}

// Landing on 23L and crossing 23R leaves the aircraft on Bravo. The
// taxi-back request still needs a separate readback at each crossing.
{
  const s=begin("KSQX",230,"arrival"),{w}=s;
  assert.equal(w.field.rw,"23L");
  assert.equal(w.crossedAfterLanding,"23R");
  const first="Summit Ground, Skyhawk One Seven Two Sierra Papa, clear of Runway two three right at Bravo, request taxi back ";
  for(const voice of [true,false]){
    for(const phrase of ["for one more lap","for two touch and goes","to runway two three left for one circuit"])
      assert.ok(w.preview(first+phrase,voice).back,phrase);
    for(const phrase of ["for one","for one four","to runway two three right for one circuit",
      "for runway one circuit","for one more lap then cross runway one four left"])
      assert.ok(w.preview(first+phrase,voice).issue,phrase);
    assert.ok(w.preview(first.replace("three right","three left")+"for one more lap",voice).issue);
  }
  assert.equal(s.send(first+"for one more lap",{voice:true}).act,"metroTaxi");
  s.drive(w=>w.need==="departure");
  assert.ok(s.seen.has("taxiRead")&&s.seen.has("switch"));
  assert.deepEqual(w.surfaceRoute.crossed,["14L","23R"]);
  assert.equal(w.legs,1);
  assert.equal(w.retries,0);
  assert.equal(w.station,"tower");
  assert.equal(w.own.phase,"hold");
  assert.ok(!w.takingOff);
}
console.log("Circuit requests, runway checks and return to 23L passed.");
