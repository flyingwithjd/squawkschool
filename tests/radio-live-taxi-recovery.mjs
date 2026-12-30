// Requests for shorter instructions can arrive before, during or after
// a crossing. Changing the length of a clearance never authorizes a move.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
function start(mission="taxi",seed=7,waitForReadback=true){
  const s=pilot({field:"KSQX",mission,seed,wind:320,tail:"N172SP"});
  const {air,w}=s;
  air.duration=q=>recordedSeconds(w,q,1);
  if(waitForReadback)s.drive(w=>w.need==="taxiRead");
  return s;
}
for(const mission of ["taxi","taxi-in"]){
  {
    const s=start(mission),{w,air}=s;
    const id=w.cs.fullSpoken+", ";
    const r=w.surfaceRoute;
    assert.ok(r.until>1);
    assert.equal(s.send(id+"stand by").act,"copyTime");
    s.advance(60);
    s.until(()=>!air.busy);
    for(const text of ["say again, one turn at a time","can you repeat that one taxiway at a time",
      "didn’t copy, request progressive taxi","unable to copy, request progressive taxi"]){
      const result=w.preview(id+text);
      assert.equal(result.act,"taxiHelp",text+" / "+result.hint);
    }
    for(const text of ["do not request progressive taxi","request progressive taxi, cross runway five left",
        "say again one turn at a time, taxi via Kilo","didn’t copy, request progressive taxi, cleared for takeoff"]){
      assert.ok(w.preview(id+text).issue,text);
    }
    assert.equal(s.send(id+"say again one turn at a time").act,"taxiHelp");
    assert.ok(!r.moving&&!w.own.track&&w.progressive);
    s.drive(w=>w.need==="taxiRead");
    assert.equal(r.until,1);
    assert.equal(s.send(id+"request progressive taxi").act,"taxiHelp");
    s.drive(w=>w.need==="taxiRead");
    assert.equal(r.until,1);
    assert.ok(!r.moving&&!w.own.track);
    s.complete();
  }
  {
    // The pilot starts the request on the last leg of a clearance.
    // A junction stop while holding PTT must not discard that request.
    // Start with a clear frequency on this leg at both playback speeds.
    const s=start(mission,8),{w,air,flight}=s;
    const r=w.surfaceRoute;
    s.send();
    s.until(()=>r.at===r.until-1&&w.own.remaining<=1.5&&!air.busy);
    const msg=flight.help().alternative;
    assert.match(msg,/progressive taxi/);
    assert.ok(air.key());
    s.advance(3.75);
    assert.equal(w.own.phase,"junction");
    const queued=w.pending;
    assert.ok(queued);
    assert.equal(flight.send(msg,{voice:true}).act,"taxiHelp");
    assert.ok(w.progressive&&!r.moving&&!w.own.track);
    assert.ok(!air.queue.includes(queued));
    s.drive(w=>w.need==="taxiRead"&&!r.issued.wait);
    assert.equal(r.until,r.at+1);
    assert.equal(r.issued.via,r.legs[r.at].letter);
    s.complete();
  }
  {
    const s=start(mission),{w,air}=s,r=w.surfaceRoute;
    s.send();s.advance(.5);
    assert.ok(r.moving&&r.until>1);
    assert.equal(s.send(w.cs.fullSpoken+", say again taxi instructions").act,"repeat");
    assert.equal(r.until,1);
    s.until(()=>w.need==="taxiRead"&&!air.busy);
    assert.equal(r.at,1);
    assert.ok(!w.progressive&&!r.moving&&!w.own.track);
    assert.equal(r.issued.via,r.legs[1].letter);
    s.complete();
  }
}
{
  const s=start("taxi-in",3,false),{w}=s;
  // Request parking while the other taxi is still using the exit route.
  s.advance(115);
  s.drive(w=>w.need==="surfaceHold");
  assert.equal(w.own.phase,"clear");
  const id=w.cs.fullSpoken+", ";
  for(const text of ["request progressive taxi","holding position on Mike, request progressive taxi",
    "holding position and taxiing via Bravo, request progressive taxi","cross runway five left, request progressive taxi"]){
    assert.ok(w.preview(id+text).issue,text);
  }
  assert.equal(s.send(id+"holding position on Foxtrot, request progressive taxi").act,"waitTaxi");
  assert.ok(w.progressive&&!w.surfaceRoute.moving&&!w.own.track);
  s.drive(w=>w.need==="taxiRead");
  assert.equal(w.surfaceRoute.until,1);
  s.complete();
}
console.log("Progressive taxi after copying, across a stop, after a hold and during taxi passed.");
