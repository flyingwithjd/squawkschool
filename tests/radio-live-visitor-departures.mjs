// Keep listening through a landing, parking and the pilot's next request.
// Join during the return, then copy a separate taxi route as the student.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {locationOf} from "../radio-live/flight.js";
import {pilotIDs} from "../radio-live/contacts.js";
import {visitorInstructions} from "../radio-live/visitor-routes.js";
import {speakRunway} from "../radio/js/callsign.js";

const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
let sessions=0,returns=0,crossings=0;
for(const wind of [140,50,230])for(const seed of [1,3])for(const listen of [true,false]){
  const s=pilot({field:"KSQX",mission:"free",start:"ramp",wind,seed},Number(listen));
  const {w,air,flight}=s,ground=w.traffic;
  air.duration=q=>recordedSeconds(w,q,listen?.8:1.1);
  const commands=visitorInstructions(w.field.ops);
  assert.ok(commands.length);
  const parked=new Map(),departing=new Set();
  const leave=ground.leave.bind(ground),spawn=ground.spawn.bind(ground);
  ground.leave=(a,...args)=>{
    if(a.phase==="parking")parked.set(a.id,{...a.p});
    return leave(a,...args);
  };
  ground.spawn=(actor,p,phase)=>{
    if(parked.has(actor.id)){
      assert.equal(phase,"ramp");
      assert.ok(distance(p,parked.get(actor.id))<.01,"Parked tail moved to a different apron");
      parked.delete(actor.id);
      returns++;
    }
    return spawn(actor,p,phase);
  };
  const begin=air.begin.bind(air);
  let observed,previous,done=0,watching=listen;
  const called=[];
  air.begin=q=>{
    begin(q);
    const a=w.planes.get(q.who?.id||q.target);
    if(!watching||!a?.fromMetro||observed&&a!==observed)return;
    if(!observed&&!q.key.endsWith(".toGround.standCall"))return;
    if(q.station==="tower"&&q.who&&!departing.has(a)){
      assert.ok(q.text.includes(pilotIDs(a.actor).full),q.text);
      assert.equal(done,commands.length);
      departing.add(a);
    }
    if(!q.key.includes("Ground.stand"))return;
    observed=a;
    const key=q.key.split(".").at(-1),{at,legs,reserved}=a.fromMetro;
    called.push(key);
    assert.ok(!a.track,"Ground exchange before arriving at the stop");
    if(key==="standCall"){
      assert.equal(a.phase,"ramp");
      assert.ok(q.text.includes(pilotIDs(a.actor).full),q.text);
      assert.ok(q.text.includes("off "+legs[0].via[0]),q.text);
      return;
    }
    if(key==="standTower"){
      assert.equal(at,legs.length);
      assert.ok(distance(a.p,w.frame.hold)<.01);
      assert.ok(locationOf(w,a).includes(w.field.rw));
      return;
    }
    assert.equal(key,"stand"+at);
    const {text,cross,limit}=commands[at];
    assert.equal(legs[at].cross,reserved);
    assert.ok(q.text.includes(text.slice(0,-1)),q.text);
    assert.ok(q.text.includes("hold short of Runway "+speakRunway(limit)));
    if(cross){
      assert.ok(distance(a.p,legs[at-1].points.at(-1))<.01);
      assert.ok(locationOf(w,a).includes("short of "+cross));
      assert.notEqual(w.surfaceRoute?.reserved,cross);
      assert.notEqual(w.stripTraffic?.gate.rw,cross);
      if(q.who)crossings++;
    }
    if(!q.who){previous=q;return;}
    assert.equal(previous?.target,a.id);
    assert.equal(previous.shortID,q.shortID);
    previous=null;
    const complete=q.end;
    q.end=()=>{
      assert.equal(done,at);
      assert.ok(!a.track);
      complete();
      assert.ok(a.track,"Visitor never taxied after reading back");
      done++;
    };
  };
  if(!listen){
    // Long after the initial jet departures there must still be
    // position-backed traffic when the student stays on Ground.
    s.advance(2800);
    assert.equal(w.calls,0);
    assert.ok(s.heard.some(q=>q.who&&q.time>w.now-550));
    watching=true;
  }
  s.until(()=>observed&&!air.busy&&!w.pending,1800);
  if(listen)s.join();
  assert.equal(w.own.phase,"ramp");
  assert.equal(s.send(flight.help().example).act,"groundStart");
  s.drive(w=>w.need==="departure",undefined,1200);
  assert.equal(w.own.phase,"hold");
  assert.equal(w.retries,0);
  assert.ok(departing.has(observed));
  assert.deepEqual(called,["standCall",...commands.flatMap((_,i)=>["stand"+i,"stand"+i]),"standTower","standTower"]);
  sessions++;
}
// A Mooney from the terminal needs Delta and Kilo. Alpha is still
// usable. End the first clearance at Delta even on a normal request,
// and do not let the student taxi past that limit behind a readback.
{
  const s=pilot({field:"KSQX",mission:"free",start:"ramp",wind:140,seed:4});
  const {w,air,flight}=s;
  air.duration=q=>recordedSeconds(w,q,.8);
  const quiet=()=>!air.busy&&!w.pending&&!air.pendingCorrection();
  s.until(()=>quiet()&&[...w.planes.values()].some(a=>a.fromMetro&&a.phase==="ramp"),1400);
  const asked=w.now;
  const call=flight.help().example.replace(/request taxi.*/i,"request taxi, no run-up.");
  assert.equal(s.send(call,{voice:true}).act,"groundStart");
  s.until(()=>w.need==="taxiRead"&&quiet(),40);
  assert.ok(w.now-asked<40);
  const r=w.surfaceRoute,first=r.issued;
  assert.equal(first.route,"A");
  assert.equal(first.hold,"D");
  assert.ok(!w.progressive);
  const words=flight.help().example;
  assert.ok(w.preview(words.replace("Delta","Charlie"),true).issue);
  s.send(words);
  s.until(()=>w.own.phase==="junction"&&r.waiting==="D",80);
  assert.ok(distance(w.own.p,r.legs[0].stop)<.01);
  assert.match(flight.help().title,/short of Delta/);
  const stopped={...w.own.p};
  s.until(()=>w.need==="taxiRead"&&quiet(),320);
  assert.deepEqual(w.own.p,stopped);
  assert.equal(r.issued.route[0],"D");
  assert.ok(!w.progressive);
  s.drive(w=>w.need==="departure",undefined,900);
  assert.equal(w.own.phase,"hold");
  assert.equal(w.retries,0);
}
console.log({sessions,returns,crossings});
