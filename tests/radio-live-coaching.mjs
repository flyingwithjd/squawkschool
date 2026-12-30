// Check the short hint, Help and the actual radio action at the same
// instant. Keep the simulated receiver running through each handoff.
import assert from "node:assert/strict";
import {nextStep,firstCallTip} from "../radio-live/guidance.js";
import {pilot} from "./radio-live-driver.mjs";

const step=s=>nextStep(s.flight);
const example=s=>s.flight.help().example;
function spoken(s){
  const text=example(s);
  const typed=s.w.preview(text);
  assert.ok(typed.act&&!typed.issue,text);
  const result=s.send(text,{voice:true});
  assert.equal(result.act,typed.act);
  return result.act;
}
function handoff(s,target,expected){
  const {flight,w}=s;
  assert.equal(w.need,"tune");
  assert.equal(step(s),undefined);
  assert.equal(w.handoff,target);
  assert.ok(flight.changeStation(target));
  assert.equal(w.need,expected);
  assert.equal(w.station,target);
  assert.ok(example(s).includes(w.cs.fullSpoken));
}

// ATIS can be played before starting, cut off, or heard in full. Only
// confirming the information letter gets the original request moving.
for(const [field,mission] of [["KSQM","free"],["KSQX","inbound"]]){
  const s=pilot({field,mission,seed:0}),{w,flight,air}=s;
  function listen(complete){
    assert.ok(flight.weather());
    assert.equal(step(s),undefined);
    flight.tick(.5);
    const q=air.take();
    assert.equal(q?.key,"weather.atis");
    assert.ok(!flight.help().example);
    if(complete)air.finish(q.serial);
    assert.ok(flight.weather());
    assert.equal(w.tuned,w.station);
  }
  if(mission==="free"){
    assert.deepEqual(step(s),["Weather","Listen to ATIS for the letter"]);
    assert.match(firstCallTip(w),/Listen to ATIS/);
    listen(true);
    assert.doesNotMatch(firstCallTip(w),/Listen to ATIS/);
    assert.deepEqual(step(s),["Your turn","Request taxi"]);
  }
  const word=w.weather.atisWord;
  const first=example(s).replace(" with information "+word,"").replace(" with "+word,"");
  s.send(first);
  s.until(()=>!w.pending&&!air.busy&&!!air.lastOwn);
  assert.equal(w.need,mission==="free"?"atis":"entryWeather");
  s.send("Negative, we don’t have the ATIS, "+w.cs.fullSpoken);
  s.until(()=>!w.pending&&!air.busy&&!!air.lastOwn);
  assert.equal(step(s)[0],"Weather");
  listen(false);
  assert.equal(step(s)[0],"Weather");
  assert.ok(!example(s));
  listen(true);
  assert.deepEqual(step(s),["Your turn","Confirm the ATIS letter"]);
  assert.match(flight.help().detail,new RegExp(w.label+".*"+word));
  assert.ok(w.gettingWeather);
  assert.ok(w.preview(example(s).replace(word,"Zulu")).issue);
  spoken(s);
  assert.equal(w.gettingWeather,false);
}

// At a busy hold point, an incorrect departure call must not invite
// another attempt while the runway is still blocked.
for(const field of ["KSQA","KSQT"]){
  const s=pilot({field,mission:"free",start:"hold",seed:1}),{w,air}=s;
  const depart=example(s).replace(/holding short of (Runway .+?) at [^,]+ for traffic/i,
    "departing $1, staying in "+w.field.side+" traffic");
  assert.equal(w.preview(depart).act,"depart");
  s.send(depart,{issue:true});
  assert.equal(w.own.phase,"hold");
  assert.deepEqual(step(s),["Listen","Check runway traffic"]);
  s.until(()=>!w.ahead&&!w.blocked&&!air.busy);
  assert.match(step(s)[1],/Announce your departure/);
  assert.equal(spoken(s),"depart");

  const bay=pilot({field,mission:"pattern",seed:0});
  bay.send(bay.flight.help().alternative);
  bay.drive(w=>w.need==="runupReady");
  assert.match(step(bay)[1],/Announce taxi/);
  assert.equal(bay.send().act,"leaveBay");
}

// A correct route with a missing hold point needs just that limit.
for(const options of [{mission:"taxi",seed:0},{mission:"taxi-in",seed:3,wind:140}]){
  const s=pilot({field:"KSQX",...options}),{w,air}=s;
  s.drive(w=>w.need==="taxiRead");
  assert.match(step(s)[1],/route and hold point/);
  const position=w.own.phase;
  s.send(example(s).replace(/, hold short of [^,]+,/i,","),{issue:true});
  assert.deepEqual(step(s),["Listen","Wait for the correction"]);
  s.until(()=>!air.busy&&air.received.at(-1)?.own);
  assert.equal(w.own.phase,position);
  assert.deepEqual(step(s),["Try again","Read back the hold point"]);
  assert.match(example(s),/^Hold short of Runway/i);
  assert.equal(spoken(s),"taxiCopy");
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued.cross);
  assert.match(step(s)[1],/crossing and hold point/);
  s.complete();
}

for(const field of ["KSQA","KSQT","KSQM","KSQX"]){
  const s=pilot({field,mission:"around",seed:0}),{w,flight,air}=s;
  // Hold a landing readback until final to overlap the two instructions.
  if(w.field.tower)s.drive(w=>w.need==="land");
  else s.drive(w=>w.need==="final");
  s.until(()=>w.own.phase==="final"&&!air.busy&&!w.pending);
  assert.equal(w.need,w.field.tower?"land":"final");
  assert.deepEqual(step(s),["Your turn","Report the go-around"]);
  assert.match(example(s),/going around/i);
  assert.equal(spoken(s),"go");
  assert.ok(flight.pilotFinalGo);
  s.complete();
  assert.equal(flight.goalResult,"met");
}

// Tower can extend downwind for lost visual contact. On base that
// example would fail, and the pilot must still wait for clearance.
{
  const s=pilot({field:"KSQM",mission:"arrival",seed:0}),{w,flight}=s;
  s.drive(w=>w.following&&w.need==="listen"&&w.own.phase==="downwind");
  assert.equal(w.preview(example(s)).act,"search");
  s.drive(w=>w.following&&w.need==="listen"&&w.own.phase==="base");
  assert.match(flight.help().title,/landing clearance/i);
  assert.ok(!example(s));
  s.drive(w=>w.need==="exit");
  assert.match(step(s)[1],/exit and frequency/);
  s.send();
  s.complete();
}
{
  const s=pilot({field:"KSQM",mission:"arrival",seed:2});
  s.drive(w=>w.need==="exitOnly");
  assert.match(step(s)[1],/exit/);
  s.send();
  s.drive(w=>w.need==="exit");
  assert.match(step(s)[1],/Ground.*frequency/);
  s.send();
  handoff(s,"ground","clear");
}
{
  const s=pilot({field:"KSQM",mission:"pattern",seed:1});
  s.drive(w=>w.need==="switch");
  assert.match(step(s)[1],/code and frequency/);
  s.send();
  handoff(s,"tower","departure");
}
{
  const s=pilot({field:"KSQM",mission:"vectors",seed:0}),{w,flight}=s;
  s.drive(w=>w.need==="toDeparture");
  // A traffic call can already be in progress when we reach the handoff.
  s.until(()=>!s.air.busy&&w.now>=s.air.gapUntil);
  assert.match(step(s)[1],/Read back Departure.*frequency/);
  assert.ok(flight.changeStation("departure"));
  assert.deepEqual(step(s),["Check COM","Return to Tower"]);
  assert.ok(flight.changeStation("tower"));
  spoken(s);
  handoff(s,"departure","radarContact");
  s.drive(w=>w.need==="vector");
  s.send(w.cs.fullSpoken+", request return to Liberty for landing.");
  s.drive(w=>w.need==="fromRadar");
  assert.match(step(s)[1],/Read back Tower.*frequency/);
  s.send();
  handoff(s,"tower","inbound");
}
console.log("Live coaching passed ATIS, CTAF, hold limits, go-arounds, following traffic and handoffs.");
