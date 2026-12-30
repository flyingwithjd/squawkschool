// Answering a controller should not be a race against the next pilot.
// Use recorded airtime and real arrivals. Don't count the request,
// answer and readback as three different opportunities to interrupt.
import assert from "node:assert/strict";
import {nextStep} from "../radio-live/guidance.js";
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

for(const [seed,idle,copyThenRepeat] of [[249,0],[249,2],[7,0],[249,0,true]]){
  const s=crossing(seed,idle),{air,w,heard}=s;
  const item=w.surfaceRoute.issued,last=air.lastOwn;
  if(copyThenRepeat){
    // Requesting the clearance anew ends the previous "stand by"
    // only when Ground has finished restating this same instruction.
    s.advance(1);
    assert.equal(s.send(w.cs.abbrevSpoken+", stand by.").act,"copyTime");
    s.advance(.4);
    assert.equal(s.send(w.cs.abbrevSpoken+", say again slowly.").act,"repeat");
    s.until(()=>air.active?.repeat,2);
    assert.equal(air.active.repeatOf,last.serial);
    assert.equal(w.surfaceRoute.copying,item);
    s.until(()=>!air.busy);
    assert.ok(!w.surfaceRoute.copying);
  }
  const ready=w.now;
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

// A clipped repeat does not count as hearing the instruction again.
{
  const s=crossing(),{air,w,flight}=s;
  const item=w.surfaceRoute.issued;
  s.send(w.cs.abbrevSpoken+", stand by.");
  s.send(w.cs.abbrevSpoken+", say again slowly.");
  s.until(()=>air.active?.repeat,2);
  s.advance(1);
  assert.ok(flight.changeStation("tower"));
  s.advance(1);
  assert.ok(flight.changeStation("ground"));
  s.until(()=>air.active?.repeat,2);
  assert.ok(air.active.offset>0);
  s.until(()=>!air.busy);
  assert.equal(w.surfaceRoute.copying,item);
  assert.ok(!w.own.track);
}

// A partial readback needs a prompt correction. A routine runway exit
// must not squeeze into Ground's key-up delay and split both exchanges.
{
  const s=crossing(),{air,w,flight}=s;
  s.advance(6.5);
  s.send(flight.help().example.replace(/, hold short of [^,]+/i,""),{issue:true});
  assert.equal(w.surfaceRoute.holdDue,w.surfaceRoute.issued);
  assert.ok(!air.repeatDue(),"A correction is not a requested repeat");
  const exit=air.queue.find(q=>q.who&&q.station==="ground"&&q.priority===5&&q.at<=w.now);
  assert.ok(exit&&!air.canStart(exit));
  assert.ok(air.canStart({...exit,priority:7}));
  assert.ok(air.canStart({...exit,priority:9}));
  s.until(()=>air.active,1);
  assert.equal(air.active.key,"ground.repeatHold");
  s.until(()=>!air.busy);
  s.advance(9.5);
  assert.ok(!air.busy&&!w.own.track);
  assert.equal(s.send().act,"taxiCopy");
  assert.ok(w.surfaceRoute.moving);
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
// A COM switch changes only what the pilot hears. Ground still knows
// it's waiting for a readback even when Tower is selected briefly.
for(const away of [0,1,8.75]){
  const s=crossing(7),{w,air,flight}=s;
  const end=air.reply.until;
  if(away){
    assert.ok(flight.changeStation("tower"));
    s.advance(away);
    assert.ok(!air.inProgress.has("ground"));
    assert.ok(flight.changeStation("ground"));
  }
  s.advance(end-w.now-.2);
  assert.ok(!air.busy&&!air.inProgress.has("ground"));
  assert.equal(s.send().act,"taxiCopy");
  assert.ok(w.surfaceRoute.moving);
}
// A routine pilot must not start while the controller is about to
// repeat a crossing. Preserve a real readback and a safety call.
{
  const s=crossing(249,2),{w,air,flight}=s;
  s.advance(1);
  assert.equal(s.send(w.cs.abbrevSpoken+", say again slowly.").act,"repeat");
  assert.equal(nextStep(flight)[0],"Listen");
  const visitor={key:"visitor",station:"ground",priority:5};
  assert.ok(!air.canStart(visitor));
  assert.ok(air.canStart({...visitor,priority:9}));
  s.until(()=>air.active,2);
  assert.ok(air.active.own&&air.active.repeat&&air.active.slow);
  s.until(()=>!air.busy);
  assert.equal(nextStep(flight)[0],"Your turn");
  s.advance(9.5);
  assert.equal(s.send().act,"taxiCopy");
}
console.log("First reply, one intervening exchange, ten-second follow-up, long readback and cancellation passed.");
