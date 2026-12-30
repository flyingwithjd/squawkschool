import assert from "node:assert/strict";
import {speakRunway} from "../radio/js/callsign.js";
import {pilot} from "./radio-live-driver.mjs";
import {headingWords,levels} from "../radio-live/radar-lines.js";
import {recordedSeconds} from "./radio-live-duration.mjs";
const turn=(from,to)=>(to-from+540)%360-180;
const wrap=n=>((n+360)%360||360);
const field="KSQM",direction="north";
const counts={fly:0,left:0,right:0};
// Establish a real track first. Request the next heading as the previous
// turn finishes, including both directions across 360 and holding course.
for(let head=10;head<=360;head+=10)for(const side of ["fly","left","right"]){
  const s=pilot({field,direction,mission:"vectors",seed:0}),{air,w}=s;
  const call=words=>w.cs.fullSpoken+", "+words;
  const say=n=>call("request heading "+headingWords(n));
  const from=wrap(head+(side==="fly"?0:side==="left"?30:-30));
  try{
    s.drive(w=>w.need==="vector");
    const counter=s.send(call("unable, request heading "+headingWords(from)));
    assert.equal(counter.counter.heading,from);
    s.drive(w=>w.need==="vector");
    assert.equal(w.radar.order.heading,from);
    s.send();
    s.until(()=>Math.abs(turn(w.own.hdg,from))<=6.5&&!air.busy,60);
    assert.equal(w.need,"listen");assert.ok(!w.pending);
    s.send(say(head));
    s.drive(w=>w.need==="vector");
    assert.equal(air.lastOwn.key,"departure."+side+head);
    assert.equal(w.radar.heading,from);
    assert.equal(w.radar.order.heading,head);
    assert.ok(Math.abs(turn(w.own.hdg,from))<1);
    if(side!=="fly")assert.ok(w.preview(call("turn "+(side==="left"?"right":"left")+" heading "+headingWords(head))).issue);
    const prev=w.own.hdg;
    s.send();
    assert.equal(w.radar.heading,head);
    s.advance(2);
    const actual=turn(prev,w.own.hdg);
    if(side==="fly")assert.ok(Math.abs(actual)<2);
    else assert.ok(actual*(side==="left"?-1:1)>1);
    s.until(()=>Math.abs(turn(w.own.hdg,head))<.5,14);
    s.complete();
    counts[side]++;
  }catch(cause){throw Error([side,from,head,w.now,w.need,air.lastOwn?.key].join(" / "),{cause});}
}
assert.deepEqual(counts,{fly:36,left:36,right:36});

// Approach a requested altitude from both directions and from level flight.
// The last assignment stays in effect until the pilot accepts the new one.
const byHeight={down:0,up:0,hold:0};
for(const alt of levels)for(const way of ["hold","up","down"]){
  const from=alt+(way==="hold"?0:way==="up"?-500:500);
  if(from>4500||from<2000)continue;
  const s=pilot({field,direction,mission:"vectors",seed:0}),{air,w}=s;
  const call=words=>w.cs.fullSpoken+", "+words;
  try{
    s.drive(w=>w.need==="vector");
    const change=s.send(call("unable, request "+from+" feet"));
    assert.equal(change.counter.altitude,from);
    s.drive(w=>w.need==="vector");
    s.send();
    s.until(()=>Math.abs(w.own.p.ft-from)<35&&!air.busy,155);
    assert.equal(w.need,"listen");assert.ok(!w.pending);
    s.send(call("request "+alt+" feet"));
    s.drive(w=>w.need==="vector");
    assert.equal(air.lastOwn.key,"departure."+way+alt);
    assert.equal(w.radar.altitude,from);
    assert.ok(Math.abs(w.own.p.ft-from)<10);
    const wrong=way==="up"?"descend":"climb";
    assert.ok(w.preview(call(wrong+" and maintain "+alt)).issue);
    s.send();
    assert.equal(w.radar.altitude,alt);
    s.advance(4);
    if(way==="hold")assert.equal(w.own.p.ft,from);
    else assert.ok((w.own.p.ft-from)*(alt-from)>0);
    s.until(()=>Math.abs(w.own.p.ft-alt)<3,36);
    s.complete();
    byHeight[way]++;
  }catch(cause){throw Error([way,alt,w.now,w.need,air.lastOwn?.key].join(" / "),{cause});}
}
assert.deepEqual(byHeight,{down:5,up:5,hold:6});

// Pilots sometimes just say "ready to go". With a gap, Tower can ask for
// the departure direction in the clearance. With other traffic to sequence,
// resolve the plan first. Either way, no launch from just the question.
const plans=new Set();
for(const open of [false,true])for(let seed=0;seed<24;seed++){
  const s=pilot({field,direction,mission:"departure",seed}),{w,air}=s;
  air.duration=q=>recordedSeconds(w,q,[1,.8,1.1][seed%3]);
  if(open)s.until(()=>!w.blocked&&!w.arrivalSoon()&&w.now>=(w.departureUntil||0)&&!air.busy);
  const id=w.cs.fullSpoken;
  const rw=speakRunway(w.field.rw);
  const tx=s.send("Liberty Tower, good evening, "+id+", holding short of "+rw+" at "+w.field.hold+", ready to go.");
  assert.equal(tx.act,"depart");
  s.until(()=>!air.busy&&!w.pending&&w.need!=="listen");
  assert.equal(w.own.phase,"hold");
  if(w.need==="direction"){
    plans.add("direction");
    assert.notEqual(w.runway,"own");
    s.send(id+", we’ll be northbound.");
  }else if(w.askDeparture&&w.need==="takeoff"){
    plans.add("combined");
    assert.ok(open);
    assert.equal(w.runway,null);
    assert.match(air.lastOwn.text,/cleared for takeoff.*say direction/i);
    assert.ok(w.preview("Runway "+rw+" cleared for takeoff, "+id).issue);
    const answer=s.send("Cleared for takeoff for "+rw+", we’ll be northbound, "+id);
    assert.equal(answer.act,"takeoff");
    assert.equal(w.depart,"north");
  }else assert.ok(["immediate","hold","lineup"].includes(w.need),w.need);
  s.complete();
  assert.equal(s.flight.goalResult,"met");
  assert.ok(w.frame.outside(w.own.p));
}
assert.deepEqual([...plans].sort(),["combined","direction"]);
console.log("108 heading requests, 16 altitude changes and 48 ready calls verified.");

// Do not infer a ramp location or start taxiing from a radio check.
// A prompt about run-up status is also only a question.
for(let seed=0;seed<12;seed++){
  const s=pilot({field,direction,mission:"depart-ramp",seed}),{w,air}=s;
  const id=w.cs.fullSpoken;
  s.send("Liberty Ground, "+id+", with a request");
  s.until(()=>air.active?.own);
  assert.equal(air.active.instruction,"ground.goAhead");
  s.until(()=>!air.busy);
  s.send("Liberty Ground, "+id+", request taxi to the run-up area");
  s.until(()=>w.need==="spot"&&!air.busy);
  assert.equal(w.own.phase,"ramp");
  s.drive(w=>w.need==="runupReady");
  const bay={...w.own.p};
  assert.equal(w.own.phase,"runup");
  s.until(()=>air.active?.instruction==="ground.verifyReady");
  assert.deepEqual(w.own.p,bay);
  s.until(()=>!air.busy);
  s.send(id+", need another minute");
  s.until(()=>air.active?.instruction==="ground.bayWait");
  assert.deepEqual(w.own.p,bay);
  s.complete();
  assert.equal(s.flight.goalResult,"met");
}

// A busy CTAF can legitimately be silent. When there is a reply, it
// has to be a real pilot still on frequency and available to answer.
let replies=0;
for(const local of ["KSQA","KSQT"])for(let seed=0;seed<30;seed++){
  const s=pilot({field:local,direction,mission:"depart-ramp",seed});
  const {w,air}=s,ap=w.field.short;
  const begin=air.begin.bind(air);
  air.begin=q=>{
    begin(q);
    if(!/\.radio(?:Alt)?$/.test(q.key))return;
    const a=w.planes.get(q.who.id);
    assert.equal(q.station,"ctaf");
    assert.equal(a.actor,q.who);
    assert.ok(!["parking","request","entering","rolling","rollout","final"].includes(a.phase));
    replies++;
  };
  s.advance(8+(seed%8)*16);
  s.until(()=>!air.busy);
  const pos={...w.own.p};
  const result=s.send(ap+" traffic, "+w.cs.fullSpoken+", radio check, "+ap);
  assert.equal(result.act,"radioCheck");
  s.advance(13);
  assert.equal(w.need,"ramp");
  assert.deepEqual(w.own.p,pos);
  s.complete();
}
assert.ok(replies>0);
console.log("12 run-up stops and 60 CTAF radio checks verified with "+replies+" replies.");
