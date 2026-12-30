// node tests/radio-live-departure-queue.mjs
// Test the same key-down snapshot, receiver clock and departure locks as the UI.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {nextStep} from "../radio-live/guidance.js";
import {moreCalls} from "../radio-live/cues.js";
import {exampleParts} from "../radio-live/example.js";
import {queuedAhead} from "../radio-live/departure-queue.js";
import {speakRunway} from "../radio/js/callsign.js";

const id="November Eight One Six Charlie Mike";
function create(opts={},rate=1){
  const s=pilot({field:"KSQM",mission:"delay",start:"hold",wind:320,seed:4,tail:"N816CM",direction:"north",...opts});
  s.air.duration=q=>recordedSeconds(s.w,q,rate);
  s.gap=()=>!s.air.busy&&!s.w.pending&&!s.air.pendingCorrection();
  s.wait=need=>s.until(()=>s.w.need===need&&s.gap());
  s.held=()=>{
    assert.equal(s.w.own.phase,"hold");
    assert.ok(!s.w.own.track&&s.w.runway!=="own"&&s.w.slot!=="own");
  };
  return s;
}
let words=0;
function check(w,act,messages){
  for(const voice of [false,true])for(const x of messages){
    const r=w.preview(id+", "+x,voice);
    if(act)assert.equal(r.act,act,x+" / "+r.hint);
    else assert.ok(r.issue,x+" / "+r.act);
    words++;
  }
}
const questions=["what number are we for departure","what number am I for takeoff","what's our sequence",
  "how many planes ahead of us","where are we in line","where am I in the queue","are we next",
  "what position are we in","are we still number two","how many departures in front of us",
  "can you advise our departure sequence","can you let us know where we are in line",
  "any idea when we can expect departure","when can we expect to go","will there be a delay",
  "can we get an update on the delay","any idea how much longer","how long is the wait",
  "what's the expected departure time","are we number two","say our departure number"];
{
  const s=create(),{w,flight,air}=s;
  const ready=flight.help().example;
  for(const x of ["what number are we for departure?","any idea how long the delay will be?"])
    assert.equal(w.preview(ready+" "+x).act,"depart");
  assert.ok(w.preview("Liberty Tower, November Six Charlie Mike, how long is the delay?").issue);
  s.send(ready,{voice:true});
  s.wait("hold");s.held();
  check(w,"repeat",["what number are we for departure"]);
  assert.equal(s.send(id+", are we cleared for takeoff?").act,"checkDeparture");
  s.until(()=>s.gap()&&s.heard.at(-1).repeat);
  s.held();
  assert.equal(w.need,"hold");
  assert.match(s.heard.at(-1).text,new RegExp("hold short of runway "+speakRunway(w.field.rw),"i"));
  s.send();
  assert.ok(flight.help().title.includes("Holding short of Runway "+w.field.rw));
  assert.doesNotMatch(flight.help().detail,/moving/);
  s.wait("sequenceQuery");s.held();
  check(w,"queue",questions);
  check(w,null,["how long is the runway","how long to taxi","how long is the delay, crossing runway three two",
    "how long is our runway","what's our number for landing","ready to go",
    "what's our sequence holding short of runway one four","cleared for takeoff"]);
  assert.ok(w.preview("November Eight One Five Charlie Mike, are we next?").issue);
  assert.ok(!w.departureQuery&&!w.checkedReady);
  s.send();
  s.wait("sequenceReady");s.held();
  check(w,"queueReady",["affirmative","we can","ready now","we'll be ready when you call","yes, ready for departure",
    "we will","we’ll be ready","we can do that","we're all set","yes, no problem","no problem, we're ready",
    "ready for "+speakRunway(w.field.rw),"ready on "+w.field.rw,"ready when called","ready to go if you are"]);
  check(w,"askTime",["negative","not ready","no","we need a little more time","unable","not yet",
    "we will need a little longer","I will need a little bit","we can use more time","we need to finish our checks",
    "we're not ready yet, how long is the wait","no problem, we won't be ready","we're ready except for the run-up",
    "ready pending our final checks","ready for departure, but only after our run-up"]);
  check(w,"more",["stand by","about a minute","ready in thirty seconds","we'll advise when ready",
    "ready after our run-up","we need another five minutes","give us two minutes","we will advise",
    "we will call back","we can let you know","we can call you back","we need another minute, are we next"]);
  check(w,null,["roger","ready to copy","ready for instructions","cleared for takeoff",
    "we might be ready","we can wait","we will hold","are you ready for us","we'd like to know when to be ready",
    "will you call us when you're ready","we're ready for our run-up","ready if there's time",
    "ready on 14","ready for one four","ready one four","ready three two "+(w.field.side==="left"?"right":"left"),
    "ready for three two","ready on 32",
    "we’re ready as long as you can wait","we are waiting to be ready","we should be ready when called",
    "affirmative, holding short of runway one four","we need a minute holding short runway one four"]);
  assert.ok(w.preview("November Eight One Five Charlie Mike, affirmative").issue);
  assert.equal(s.send(flight.help().alternative).act,"askTime");
  s.wait("timeNeeded");s.held();
  assert.match(air.lastOwn.text,/how much time/i);
  assert.ok(exampleParts(flight.help().example)?.length);
  check(w,"more",["two minutes","about two minutes, we'll advise when ready","thirty seconds",
    "give us a minute","we need another five minutes"]);
  check(w,"queueReady",["ready now","right away","we're good to go now","all set now"]);
  check(w,null,["affirmative","roger","about two minutes, rolling","thirty seconds runway one four"]);
  assert.equal(s.send().act,"more");
  s.wait("departure");
  assert.match(air.lastOwn.text,/(?:advise when ready|let me know when you’re ready)/i);
  s.advance(125);s.held();
  assert.equal(w.need,"departure");
  assert.equal(w.waiting,false);
  s.complete();
  assert.equal(flight.goalResult,"met");
}

// The trainer can know a position in line but cannot predict an
// exact takeoff time. Answer the question the pilot actually asked.
{
  const s=create(),{w,air}=s;
  s.drive(w=>w.need==="sequenceQuery");
  assert.equal(s.send(id+", any idea how long the delay will be?").estimate,true);
  s.wait("sequenceReady");s.held();
  assert.match(air.lastOwn.text,/estimate yet.*ready when I call/i);
  assert.equal(s.send(id+", what number are we for departure?").estimate,false);
  s.wait("sequenceReady");s.held();
  assert.match(air.lastOwn.text,/number (one|two) for departure/i);
  s.send();
  s.until(()=>w.waiting&&s.gap());
  assert.equal(s.send(id+", how much longer?").estimate,true);
  s.until(()=>w.waiting&&s.gap());
  s.held();
  assert.match(air.lastOwn.text,/estimate yet.*call you/i);
  s.complete();
}

// Normal-paced pilots can be first *or* second. The number is evaluated
// when Tower keys, including repeats after the leading pilot lifts off.
{
  const s=create(),{w,air,flight}=s;
  s.drive(w=>w.need==="sequenceReady");
  assert.equal(queuedAhead(w),true);
  assert.match(air.lastOwn.text,/number two for departure/i);
  s.until(()=>s.gap()&&w.departingLead.phase==="climb");
  s.held();
  assert.equal(queuedAhead(w),false);
  const last=air.lastOwn;
  assert.equal(s.send(id+", say again").act,"repeat");
  s.until(()=>s.gap()&&s.heard.at(-1).repeatOf===last.serial);
  assert.match(s.heard.at(-1).text,/number one for departure/i);
  assert.equal(s.send(flight.help().example).act,"queueReady");
  s.until(()=>s.gap()&&w.waiting);
  s.held();
  check(w,"queueAck",["roger","standing by","roger we'll stand by","holding short of runway "+speakRunway(w.field.rw),
    "roger we'll wait","we'll hold short","we'll hold short of "+speakRunway(w.field.rw)+" at "+w.field.hold]);
  check(w,null,["holding short of runway one four","holding short of 32 at "+w.field.hold,
    "holding short of "+w.field.rw+" at Whiskey","roger rolling","roger cleared for takeoff"]);
  assert.equal(s.send("Standing by, "+id).act,"queueAck");
  assert.equal(w.waiting,true);
  s.held();
  s.complete();
}
// Asking about the wait and requesting extra time in the same call
// must release the slot. Tower needs a new ready call to restart.
{
  const s=create(),{w}=s;
  s.drive(w=>w.need==="sequenceReady");
  s.send();
  s.until(()=>s.gap()&&w.waiting);
  assert.equal(s.send("We need another minute, how long is the delay, "+id,{voice:true}).act,"more");
  s.wait("departure");
  s.advance(100);s.held();
  assert.equal(w.waiting,false);
  assert.equal(w.need,"departure");
  s.complete();
  assert.equal(s.flight.goalResult,"met");
}
// Asking for time cannot also accept a clearance. An airplane already
// lined up keeps the runway occupied until it reports ready again.
for(const [field,seed,lined] of [["KSQX",9,false],["KSQM",8,true],["KSQM",12,true]]){
  const s=create({field,seed}),{w,flight,air}=s;
  s.drive(w=>w.need==="sequenceReady");
  if(field==="KSQX"){
    check(w,"queueReady",["ready for three two left"]);
    check(w,null,["ready for three two right","ready on three two","ready three two right"]);
  }
  s.drive(w=>w.need==="takeoff");
  assert.equal(w.own.phase,lined?"lined":"hold");
  const clearance=flight.help().example.split(", Skyhawk")[0];
  for(const voice of [false,true])for(const reason of [
    "we have to wait","but we need a few more seconds","we need to finish the runup",
    "just give us a few","but we're still finishing our checklist"]){
    const tx=clearance+", "+reason+", "+id;
    assert.ok(w.preview(tx,voice).issue,tx);
    words++;
  }
  check(w,"more",["unable to accept that clearance","we need to finish the runup","we have to wait"]);
  assert.equal(s.send(id+", give us another thirty seconds",{voice:true}).act,"more");
  s.wait(lined?"inPosition":"hold");
  assert.match(air.lastOwn.text,/cancel takeoff clearance/i);
  assert.ok(w.standby&&!w.takingOff);
  if(lined)assert.equal(w.runway,"own");
  else s.held();
  s.send();s.wait(lined?"readyAgain":"departure");
  s.complete();
  assert.equal(flight.goalResult,"met");
}
{
  const s=create({seed:3}),{flight,w}=s;
  s.send(flight.help().example.replace("northbound","southbound"));
  s.wait("hold");s.send();
  s.until(()=>w.need==="sequenceQuery"&&s.gap());
  if(w.now<w.air.gapUntil&&w.air.queue.some(q=>q.station===w.station&&q.priority>=7&&q.at<=w.air.gapUntil))
    assert.equal(nextStep(flight)[0],"Listen");
  s.send();
  s.wait("sequenceReady");
  assert.equal(s.send(id+", give us two minutes").act,"more");
  s.wait("departure");
  assert.match(flight.help().example,/southbound/);
  assert.ok(!w.depart);
  // A student can still choose an entirely new direction.
  s.send(flight.help().example.replace("southbound","westbound"));
  assert.equal(w.depart,"west");
  s.complete();
}

// In free flight a position check is always optional. A short courtesy
// acknowledgement leaves the runway lock and the clock alone.
{
  const s=create({mission:"free"}),{flight,w}=s;
  s.drive(w=>w.need==="hold");
  s.send();
  assert.ok(moreCalls(flight,flight.help()).some(x=>/what number/i.test(x)));
  s.send(id+", where are we in line?");
  s.until(()=>s.air.active?.own&&w.need==="sequenceReady");
  const runway=w.planes.get(w.runway);
  const position=runway?.phase==="rolling"?"two":"one";
  assert.match(s.air.active.text,new RegExp("number "+position+" for departure","i"));
  s.wait("sequenceReady");
  s.send();
  s.until(()=>s.gap()&&w.waiting);s.held();
  assert.ok(!moreCalls(flight,flight.help()).some(x=>/what number/i.test(x)));
  assert.equal(s.send(id+", roger").act,"queueAck");
  s.drive(w=>w.need==="takeoff");
  assert.ok(!w.takingOff);
  s.send();
  assert.ok(w.takingOff);
}
{
  const s=create({mission:"free",field:"KSQX",seed:9});
  s.drive(w=>w.need==="takeoff");
  assert.ok(!s.w.departureQuery);
  assert.ok(!s.heard.some(q=>q.key.startsWith("tower.queue")));
}
console.log("Departure wait, live sequence, fresh readiness, directions and optional free-flight calls passed,",words,"phrase checks.");
