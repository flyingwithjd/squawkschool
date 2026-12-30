// A pilot can give Tower a position, readiness and plan in separate
// transmissions. A missing or contradicted position never releases them.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {departureCheck} from "../radio/js/frequency-pilot.js";
import {exampleParts} from "../radio-live/example.js";
import {speakRunway} from "../radio/js/callsign.js";

const body="one seven two sierra papa",id="skyhawk "+body;
const ready="ready for departure "+id;
function atTower(start="hold",field="KSQM",seed=4,wind=140){
  const s=pilot({mission:"free",field,start,wind,seed,tail:"N172SP"}),{w,air,flight}=s;
  air.duration=q=>recordedSeconds(w,q,1);
  s.drive(w=>w.need==="departure");
  assert.equal(w.tuned,"tower");
  s.gap=()=>!air.busy&&!w.pending&&!air.pendingCorrection();
  s.stopped=()=>{
    assert.equal(w.own.phase,"hold");
    assert.ok(!w.waiting&&!w.takingOff&&!w.own.track&&w.runway!=="own"&&w.slot!=="own");
  };
  s.station=w.field.short.toLowerCase()+" tower "+id;
  s.position="holding short of runway "+speakRunway(w.field.rw).toLowerCase();
  s.begin=(text=s.station+" "+s.position,ask="checkReady",voice=true)=>{
    assert.equal(w.preview(text,voice).ask,ask);
    assert.ok(!w.departureCheck);
    assert.equal(s.send(text,{voice}).act,"departureCheck");
    s.stopped();
    assert.ok(!departureCheck(w));
    s.until(()=>s.gap()&&w.need==="departure");
    assert.equal(departureCheck(w).ask,ask);
    assert.equal(air.lastOwn.instruction,"tower."+ask);
    assert.doesNotMatch(air.lastOwn.text,/in the pattern/i);
    const {example,alternative}=flight.help();
    assert.ok(exampleParts(example),example);
    assert.equal(w.preview(example,true).act,"depart");
    if(alternative){
      assert.ok(exampleParts(alternative),alternative);
      assert.equal(w.preview(alternative,true).act,"more");
    }
    s.stopped();
  };
  return s;
}

// Exact Liberty 14 report. If no plan was given, Tower needs the
// direction, not the same position a second time.
for(const start of ["ramp","hold"])for(const voice of [true,false]){
  const s=atTower(start),{w,air}=s;
  s.begin("liberty tower skyhawk one seven two sierra papa holding short of runway one four","checkReady",voice);
  assert.match(air.lastOwn.text,/are you ready to go/i);
  for(const answer of ["affirmative "+id,"affirmative "+body,"yes "+id])
    assert.equal(w.preview(answer,voice).act,"depart",answer);
  for(const answer of ["negative "+id,"negative "+body,"no "+id,"we're not ready "+id])
    assert.equal(w.preview(answer,voice).act,"more",answer);
  assert.equal(s.send(ready,{voice}).act,"depart");
  assert.ok(!w.departureCheck);
  s.until(()=>s.gap()&&w.need==="direction");
  s.stopped();
  assert.equal(s.send("northbound "+id,{voice}).depart,"north");
  s.drive(w=>w.need==="takeoff");
  assert.equal(w.depart,"north");
  assert.ok(!w.retries&&!s.heard.some(q=>q.own&&q.instruction==="tower.position"));
  assert.equal(s.send().act,"takeoff");
}

// The reverse order. Explicit readiness still requires a real location,
// and Tower's question must describe the airport rather than a pattern leg.
for(const [start,field,seed,wind] of [["hold","KSQM",2,320],["ramp","KSQX",3,140]]){
  const s=atTower(start,field,seed,wind),{w}=s;
  s.begin(s.station+" ready for departure northbound","position");
  assert.ok(w.preview("affirmative "+id,true).issue);
  assert.ok(w.preview("at the ramp "+id,true).issue);
  assert.ok(w.preview("holding short of runway five right "+id,true).issue);
  assert.ok(!w.depart);
  const reply=s.send(s.position+" at "+w.field.hold+", "+id,{voice:true});
  assert.equal(reply.act,"depart");
  assert.equal(w.depart,"north");
  assert.ok(!w.departureCheck);
}

// A negative answer gives up any readiness. No timer, "roger" or
// affirmative to an old question can re-enable it.
for(const [field,answer] of [["KSQM","negative "+body],["KSQX","negative "+id]]){
  const s=atTower("hold",field),{w,flight}=s;
  s.begin(s.station+" "+s.position+" southbound");
  assert.equal(s.send(answer,{voice:true}).act,"more");
  s.until(()=>s.gap()&&w.need==="departure");
  s.advance(75);s.until(s.gap);
  s.stopped();
  assert.ok(!w.depart&&exampleParts(flight.help().example));
  assert.equal(departureCheck(w).ask,"moreTime");
  for(const reply of ["affirmative","roger","ready to copy","we might be ready","ready for our checklist"])
    assert.ok(w.preview(reply+" "+id,true).issue,reply);
  assert.equal(s.send(id+" ready now",{voice:true}).depart,"south");
  assert.equal(w.depart,"south");
}

// A pilot can volunteer the wait before Tower asks. The controller has
// the position and plan, but needs a fresh, explicit readiness report.
for(const [field,start,phrase,act] of [
  ["KSQM","hold","not ready","more"],
  ["KSQM","ramp","we need one minute","more"],
  ["KSQX","hold","stand by","more"],
  ["KSQX","ramp","how long is the delay","queueNotReady"]
]){
  const s=atTower(start,field),{w,flight}=s;
  const text=s.station+" "+s.position+", northbound, "+phrase;
  for(const voice of [false,true]){
    assert.ok(w.preview(text,voice).position,text);
    assert.ok(!w.preview(text.replace("holding short","we will be holding short"),voice).position);
    assert.ok(w.preview(text.replace(s.position,"holding short of runway three two"),voice).issue);
    assert.ok(!w.departureCheck);
  }
  assert.equal(s.send(text,{voice:true}).act,act);
  s.until(()=>s.gap()&&w.need==="departure");
  s.advance(75);s.until(s.gap);s.stopped();
  assert.ok(!w.depart&&departureCheck(w).position&&!departureCheck(w).ready);
  assert.ok(w.preview("affirmative "+id,true).issue);
  assert.equal(w.preview(flight.help().example,true).depart,"north");
  assert.equal(s.send(ready,{voice:true}).depart,"north");
  s.drive(w=>w.need==="takeoff");
  assert.equal(w.depart,"north");
  assert.ok(!s.heard.some(q=>q.own&&q.instruction==="tower.position"));
}
{
  const s=atTower(),{w}=s;
  assert.equal(s.send(s.station+" we need a minute",{voice:true}).act,"more");
  s.until(()=>s.gap()&&w.need==="departure");
  assert.ok(!departureCheck(w));
  assert.equal(s.send(ready,{voice:true}).ask,"position");
  s.stopped();
}

// A preview cannot erase the report. An actual wrong runway or taxiway,
// a retune or a fresh leg must require a new position.
for(const reset of ["wrong runway","wrong taxiway","retune","leg"]){
  const s=atTower("hold","KSQX",1,320),{w,flight}=s;
  const wrong=s.position.replace(/right|left/,side=>side==="left"?"right":"left");
  const bad=[wrong+" "+id,"at Alpha "+ready,"at the ramp "+ready,"liberty tower "+ready,
    "summit ground "+ready,ready.replace("papa","tango"),"cleared for takeoff "+id];
  s.begin(s.station+" "+s.position+" northbound");
  for(const text of bad)assert.ok(w.preview(text,true).issue,text);
  assert.equal(w.preview("affirmative "+id,true).depart,"north");
  if(reset==="retune"){
    assert.ok(flight.changeStation("ground"));
    assert.ok(!departureCheck(w));
    assert.ok(flight.changeStation("tower"));
  }else if(reset==="leg"){
    w.resetLeg();
    assert.ok(!w.departureCheck);
  }else{
    s.send(bad[reset==="wrong runway"?0:1],{issue:true,voice:true});
    s.until(s.gap);
    assert.ok(!w.departureCheck);
  }
  assert.ok(!departureCheck(w));
  assert.ok(w.preview("affirmative "+id,true).issue);
  assert.equal(s.send(ready,{voice:true}).ask,"position");
  s.stopped();
}
console.log("Split Tower departures passed at Liberty and Summit, including late readiness, cancellations and new contacts.");
