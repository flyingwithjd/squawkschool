// Answering a controller should not be a race against the next pilot.
// Use recorded airtime and real arrivals. Don't count the request,
// answer and readback as three different opportunities to interrupt.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {Receiver} from "../radio-live/receiver.js";

function crossing(seed=249,idle=0){
  const s=pilot({field:"KSQX",mission:"free",wind:320,tail:"N172SP",seed},idle);
  s.air.duration=q=>recordedSeconds(s.w,q,1);
  s.join();
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued?.cross);
  return s;
}

for(const [seed,idle] of [[249,0],[249,2],[7,0]]){
  const s=crossing(seed,idle),{air,w,heard}=s;
  const item=w.surfaceRoute.issued,last=air.lastOwn,ready=w.now;
  const from=heard.length;
  s.until(()=>air.active?.key==="ground.copyCross",65);
  const group=heard.slice(from,-1);
  assert.ok(group.length>=2&&group.length<=3,"Expected one other Ground exchange");
  const actors=new Set(group.map(q=>q.target||q.who?.id));
  assert.equal(actors.size,1);
  assert.ok(group.at(-1).who);
  assert.ok(group[0].time-ready>=9.99);
  assert.ok(w.now-group.at(-1).time-air.duration(group.at(-1))<2);
  s.until(()=>!air.busy);
  const end=w.now;
  assert.equal(air.lastOwn,last);
  assert.equal(w.surfaceRoute.reserved,item.cross);
  s.advance(9.75);
  assert.ok(!air.busy&&!w.own.track);
  assert.equal(heard.at(-1).key,"ground.copyCross");
  s.until(()=>air.active,50);
  assert.ok(w.now-end>=9.99);
  assert.ok(air.active.who||air.active.target);
  s.advance(60);
  assert.equal(heard.filter(q=>q.key==="ground.copyCross").length,1);
  assert.ok(!w.own.track);
}

// A pilot keying up near the end of the opening owns the mic until
// release. A queued pilot must not produce artificial overlap audio.
{
  const s=crossing(),{w,air,flight}=s;
  const words=flight.help().example,from=s.heard.length;
  s.advance(9.5);
  assert.ok(!air.busy);
  const rival=air.queue.find(q=>q.who&&q.station==="ground")||
    air.put([...air.book.values()].find(q=>q.who&&q.station==="ground").key,{priority:8});
  rival.at=w.now;rival.priority=8;rival.expires=w.now+1;
  assert.ok(!air.canStart(rival));
  const mic={w,flight,audio:{unlock(){}},prefs:{overlap:"busy"},gate(){assert.fail("Blocked protected reply");},ui:{alert(){}}};
  assert.ok(Receiver.prototype.key.call(mic));
  s.advance(11);
  assert.equal(s.heard.length,from);
  assert.equal(flight.send(words).act,"taxiCopy");
  assert.ok(w.surfaceRoute.moving);
  assert.ok(!air.queue.some(q=>q.key==="ground.copyCross"));
}
{
  const s=crossing(),{flight,w,air}=s;
  const words=flight.help().example,last=air.lastOwn;
  s.until(()=>air.active?.who&&air.active.priority===8,50);
  s.until(()=>!air.busy,20);
  assert.equal(air.lastOwn,last);
  assert.equal(s.send(words).act,"taxiCopy");
  s.advance(15);
  assert.ok(!s.heard.some(q=>q.key==="ground.copyCross"));
}
console.log("First reply, one intervening exchange, ten-second follow-up, long readback and cancellation passed.");
