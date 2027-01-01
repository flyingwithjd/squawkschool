// Check the short hint, Help and the actual radio action at the same
// instant. Keep the simulated receiver running through each handoff.
import assert from "node:assert/strict";
import {nextStep,firstCallTip} from "../radio-live/guidance.js";
import {pilot} from "./radio-live-driver.mjs";
import {moreCalls} from "../radio-live/cues.js";
import {recordedSeconds} from "./radio-live-duration.mjs";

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
  assert.equal(w.observation.received,false);
  assert.equal(w.observation.leftEarly,true);
  assert.deepEqual(step(s),["Your turn","Confirm the ATIS letter"]);
  assert.match(flight.help().detail,/If you have the current report/);
  assert.ok(example(s).includes(word));
  assert.ok(w.preview(example(s).replace(word,"Zulu")).issue);
  listen(true);
  assert.deepEqual(step(s),["Your turn","Confirm the ATIS letter"]);
  assert.match(flight.help().detail,new RegExp(w.label+".*"+word));
  assert.ok(w.gettingWeather);
  assert.ok(w.preview(example(s).replace(word,"Zulu")).issue);
  spoken(s);
  assert.equal(w.gettingWeather,false);
}

// A runway expectation does not give us a route or prove that we
// copied ATIS. Ask first, listen to ATIS, then request taxi.
for(const field of ["KSQM","KSQX"])for(const start of ["ramp","inbound"]){
  const s=pilot({field,mission:"free",start,wind:320,seed:1}),{w,flight,air}=s;
  const ramp=start==="ramp";
  const question=()=>moreCalls(flight,flight.help()).find(t=>t.includes("which runway should I expect"));
  assert.ok(question()?.endsWith(ramp?"departure?":"landing?"));
  const prefix=w.field.short+" Ground, "+w.cs.fullSpoken+", at the "+(w.northRamp?"north":"FBO")+" ramp with information Bravo, ";
  if(ramp){
    for(const voice of [true,false]){
      const request=prefix+"request taxi to the active runway";
      for(const suffix of [""," for departure"," three two right",", northbound"]){
        const taxi=w.preview(request+suffix,voice);
        assert.ok(taxi.act==="groundStart"&&taxi.atRamp&&taxi.atis,JSON.stringify(taxi));
      }
      assert.equal(w.preview(prefix+"request taxi to the runway in use",voice).act,"groundStart");
      for(const suffix of [" three two left"," three two"," left"," two three right"," four for departure"])
        assert.ok(w.preview(request+suffix,voice).issue,request+suffix);
      assert.equal(w.preview(prefix+"what runway should we expect for departure?",voice).line,"active");
    }
  }
  if(!ramp)for(const voice of [false,true]){
    const report=flight.help().example.slice(0,-1);
    const partial=report.replace(" full stop","");
    const request=", which runway should I expect for landing?";
    assert.equal(w.preview(partial+request,voice).line,"active");
    for(const extra of [request,", say runway in use",", say the active runway"]){
      const combined=w.preview(report+extra,voice);
      assert.equal(combined.act,"inbound");
      assert.equal(combined.plan,"full");
      assert.equal(combined.atis,true);
      assert.ok(w.preview(report.replace("southeast","west")+extra,voice).issue);
      assert.ok(w.preview(report.replace("two thousand","three thousand")+extra,voice).issue);
      assert.ok(w.preview(report+" Runway three two left"+extra,voice).issue);
    }
  }
  const here={...w.own.p};
  assert.equal(s.send(question(),{voice:true}).line,"active");
  assert.deepEqual(step(s),["Listen","Wait for "+w.label]);
  s.until(()=>air.active?.own);
  assert.match(air.active.text,ramp?/expect runway three two right for departure/i:/runway three two right for arrivals/i);
  s.until(()=>!air.busy);
  assert.ok(!air.lastOwn&&!question());
  assert.equal(w.need,start);
  assert.ok(!w.observation.received);
  if(ramp){
    assert.deepEqual(w.own.p,here);
    assert.ok(!w.own.track);
    assert.deepEqual(step(s),["Weather","Listen to ATIS for the letter"]);
    assert.match(firstCallTip(w),/Wait for a taxi clearance/);
    assert.ok(flight.weather());
    flight.tick(.5);
    const q=air.take();
    assert.equal(q.key,"weather.atis");
    air.finish(q.serial);
    assert.ok(flight.weather());
    assert.deepEqual(step(s),["Your turn","Request taxi"]);
    assert.ok(!question());
    assert.equal(s.send(prefix+"request taxi to the active runway",{voice:true}).act,"groundStart");
    assert.ok(!w.own.track);
  }else{
    assert.ok(!w.accepted);
    assert.equal(w.preview(example(s)).act,"inbound");
  }
}

// A competing Ground exchange can outlast an entire short-answer
// timeout. The answer is still valid until we change frequency or
// transmit a new request. Test estimated and actual recording times.
for(const real of [false,true]){
  let delayed=0;
  for(const seed of [1,9,24])for(const mode of ["wait","retune","replace"]){
    const s=pilot({field:"KSQX",mission:"free",start:"ramp",seed}),{w,air,flight}=s;
    if(real)air.duration=q=>recordedSeconds(w,q);
    assert.ok(flight.weather());
    s.until(()=>w.observation.received);
    assert.ok(flight.weather());
    s.until(()=>!air.busy);
    assert.equal(flight.situation,"At the north ramp");
    const call="Summit Ground, "+w.cs.fullSpoken+", ";
    s.send(call+"which runway should I expect for departure?",{voice:true});
    const start=w.now,reply=air.pendingCorrection();
    assert.equal(reply.key,"ground.active");
    if(mode==="wait"){
      s.until(()=>air.active?.serial===reply.serial,50);
      if(w.now-start>13)delayed++;
      assert.equal(air.active.key,"ground.active");
      s.until(()=>!air.busy);
    }else{
      if(mode==="retune"){
        assert.ok(flight.weather());
        assert.ok(flight.weather());
      }else s.send(call+"radio check");
      s.advance(50);
      assert.ok(!air.queue.includes(reply));
    }
    assert.equal(air.received.filter(q=>q.serial===reply.serial).length,Number(mode==="wait"));
    assert.ok(!w.own.track&&!air.lastOwn&&w.need==="ramp");
  }
  assert.ok(delayed>0);
}

// At a busy hold point, an incorrect departure call must not invite
// another attempt while the runway is still blocked.
for(const field of ["KSQA","KSQT"]){
  const s=pilot({field,mission:"free",start:"hold",seed:1}),{w,air}=s;
  const depart=example(s).replace(/holding short of (Runway .+?) at [^,]+ for traffic/i,
    "departing $1, staying in "+w.field.side+" traffic");
  const unsafe=pilot({field,mission:"free",start:"hold",seed:1});
  assert.equal(w.preview(depart).incursion,"ctaf");
  unsafe.send(depart,{issue:true});
  assert.equal(unsafe.w.incursion.kind,"ctaf");
  assert.equal(step(unsafe)[0],"Stop");
  assert.match(step(unsafe)[1],/final/);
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
