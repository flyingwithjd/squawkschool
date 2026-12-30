// What a pilot actually says can differ from the Help example.
// Check changed positions and repeats on the live half-duplex channel.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

let checks=0;
// Keep the original position-specific regressions on their known
// pavement. The reciprocals are exercised separately.
function setup(field,mission,seed,need,wind=field==="KSQA"?240:320){
  const s=pilot({field,mission,seed,wind,direction:"north"});
  s.drive(w=>w.need===need);
  s.check=(from,to,reason)=>{
    const example=s.flight.help().example;
    assert.ok(example.includes(from),example+" / "+from);
    const text=example.replace(from,to);
    const q=s.w.preview(text);
    if(reason){
      assert.ok(q.issue,text);
      assert.match(q.hint,reason,text);
    }else assert.ok(!q.issue&&q.act,text+" / "+q.hint);
    checks++;
  };
  return s;
}
function again(s){
  s.send(s.w.cs.fullSpoken+", say again");
  s.until(()=>s.air.active?.own,48);
  return s.air.active;
}
function longCall(s,text,act){
  const {air,w}=s;
  assert.ok(air.key());
  const miles=w.frame.finalMiles(w.own.p);
  // A busy CTAF final runs nearer to real time. Exercise a real
  // change of position on both approaches before releasing the mic.
  s.advance(11);
  s.until(()=>Math.abs(w.frame.finalMiles(w.own.p)-miles)>.3,10);
  assert.ok(!w.done&&w.own.phase==="final");
  assert.equal(s.flight.send(text).act,act);
  assert.equal(w.retries,0);
}

{
  const s=setup("KSQA","arrival",4,"report");
  s.check("midfield","overhead",/downwind/);
  s.check("midfield","at three thousand midfield",/altitude/);
  s.check("midfield","two miles north",/southeast/);
  s.check("midfield","one mile southeast");
  s.check("midfield","abeam the numbers",/approach end/);
  assert.equal(s.w.ahead.actor.short,"Mooney");
  s.check("full stop","full stop, following the Mooney on final");
  s.check("full stop","full stop, following the Mooney on two mile final");
  s.check("full stop","full stop, following the Cherokee on final",/Mooney/);
  s.drive(w=>w.need==="final");
  s.check("final","one mile final");
  s.check("final","three mile final",/approach end/);
  s.check("final","at three thousand on final",/altitude/);
  longCall(s,s.flight.help().example.replace("final","one mile final"),"final");
  s.drive(w=>w.need==="clear");
  s.check("Alpha Two","Foxtrot",/Alpha Two/);
  s.check("Alpha Two","Alpha Four",/Alpha Two/);
  s.complete();
}
{
  const s=setup("KSQA","arrival",11,"base");
  s.check("turning left base","turning left base to final");
  s.check("turning left base","left base, traffic on final in sight");
  assert.equal(s.w.ahead.actor.short,"Bonanza");
  s.check("turning left base","left base following Bonanza, short final");
  s.check("turning left base","left base following Bonanza, three mile final",/Bonanza/);
  s.check("turning left base","on final turning left base",/on base/);
}
{
  const s=setup("KSQA","midfield",3,"direct");
  s.check("making","two miles northwest, making");
  s.check("making","eight miles south, making",/northwest/);
  s.check("making","on left downwind, making",/approaching midfield/);
  s.send();
  assert.ok(!s.w.notes.some(n=>n.title==="Direct midfield"));
  s.until(()=>s.w.own.phase==="downwind");
  assert.ok(s.w.notes.some(n=>n.title==="Direct midfield"));
}
{
  const s=setup("KSQA","overfly",3,"overhead");
  s.check("crossing","five miles east, crossing",/over the field/);
  s.check("crossing","on left downwind, crossing",/above midfield/);
  s.drive(w=>w.need==="on45");
  s.check("on the","midfield left downwind, on the",/on the 45/);
  s.check("for left","for midfield left");
}

// A previous pilot is clear of the runway and already headed to
// parking. CTAF doesn't issue a landing clearance. On Tower the final
// readback can span the normal decision point during a long wind call.
for(const [field,mission,seed,rate] of [["KSQA","arrival",1,.8],["KSQT","arrival",2,1.1],["KSQM","return",21,.8],["KSQM","return",29,.9]]){
  const s=pilot({field,mission,seed,direction:"north"});
  const {w,air}=s;
  air.duration=q=>recordedSeconds(w,q,rate);
  s.complete();
  assert.equal(s.flight.goalResult,"met");
  assert.ok(!s.phases.has("around"),JSON.stringify(w.notes));
  if(!w.field.tower)assert.doesNotMatch(JSON.stringify(w.notes),/landing clearance/);
}
setup("KSQA","touch",4,"departure").check("Alpha Four","Alpha Two",/Alpha Four/);
setup("KSQM","touch",3,"departure").check("Mike","Bravo",/at Mike/);

{
  const s=setup("KSQM","straight",3,"threeFinal");
  s.check("three mile final","at nine thousand on three mile final",/altitude/);
  longCall(s,s.flight.help().example,"threeFinal");
  s.drive(w=>w.need==="oneFinal");
  assert.ok(Math.abs(s.w.frame.finalMiles(s.w.own.p)-1)<.5);
  s.complete();
}
{
  const s=setup("KSQM","transit",3,"crossReport");
  s.check("overhead the field","eight miles north of the field",/over the field/);
  s.check("overhead the field","approaching the field",/present position/);
  s.advance(11);
  s.until(()=>!s.air.busy);
  s.check("one mile northwest","overhead the field",/northwest/);
  s.check("one mile northwest","five miles northwest",/northwest/);
  s.drive(w=>w.need==="clearDelta");
  s.check("northwestbound","southeastbound",/direction/);
  s.check("northwestbound","five miles east",/northwest/);
  s.check("northwestbound","overhead the field",/outside the Delta/);
  s.check("northwestbound","at three thousand five hundred",/altitude/);
  s.complete();
}
// The airplane can leave during an overdue position call or before
// acknowledging the request to report leaving. Don't ask for a future
// exit once Tower has a position beyond the boundary.
for(const [need,delay] of [["crossReport",52],["crossReport",110],["outboundRead",75]]){
  const s=setup("KSQM","transit",3,need),{w,air}=s;
  s.advance(delay);s.until(()=>!air.busy);
  if(need==="outboundRead")assert.equal(w.need,"clearDelta");
  if(delay>=75)assert.match(s.flight.help().example,/miles northwest/);
  s.send();
  s.until(()=>air.active?.own);
  assert.ok(w.frame.outside(w.own.p));
  assert.match(air.active.text,/frequency change approved/);
  s.complete();
}
{
  const s=setup("KSQM","pattern",2,"extendUp");
  s.drive(w=>w.need==="cross");
  s.advance(12);
  assert.equal(s.w.own.phase,"climb");
  s.until(()=>!s.air.busy);
  s.send();
  assert.equal(s.w.own.phase,"crosswind");
  s.drive(w=>w.need==="report");
  s.advance(21);
  s.until(()=>!s.air.busy);
  const side=s.w.field.side;
  s.check(side+" downwind","midfield "+side+" downwind",/past midfield/);
  s.complete();
}

// Address the aircraft that was on the leg at key-down. The person's
// identity remains the same when their leg or distance changes.
for(const [seed,leg,remaining,reply] of [[0,"base",18,"fullOnBase"],[1,"base",18,"touchOnBase"],
    [1,"base",3,"shortTouch"],[0,"final",5,"rollout"]]){
  const s=pilot({field:"KSQA",mission:"touch",seed});
  const {w,air}=s;
  const target=()=>[...w.planes.values()].find(a=>a.phase===leg&&a.remaining<=remaining&&(!seed||a.touch));
  s.until(()=>target()&&!air.busy,300);
  const a=target();
  const prompt=leg==="base"?"say your intentions":"how far out are you";
  const text="Butler County traffic, aircraft on "+leg+", "+prompt+", "+w.cs.fullSpoken+", Butler County.";
  assert.ok(air.key());
  s.advance(leg==="final"?6:4);
  const sent=s.flight.send(text);
  assert.equal(sent.recipient,a.id);
  s.until(()=>air.active?.positionReply,8);
  assert.equal(air.active.who,a.actor);
  assert.equal(air.active.key,a.id+"."+reply);
  if(leg==="base")assert.match(air.active.text,a.touch?/touch and go/:/full stop/);
  else assert.equal(a.phase,"rollout");
  assert.ok(!air.queue.some(q=>q.who===a.actor&&q.key===air.active.key));
}

{
  const s=pilot({field:"KSQA",mission:"touch",seed:0});
  const {w,air}=s;
  const a=w.ahead;
  s.until(()=>a.phase==="rollout"&&a.remaining>9&&!air.busy);
  const text="Butler County traffic, aircraft on the runway, are you clear, "+w.cs.fullSpoken+", Butler County.";
  assert.ok(w.preview(text.replace("the runway","runway two six")).issue);
  assert.equal(s.send(text).recipient,a.id);
  s.until(()=>air.active?.positionReply,7);
  assert.equal(air.active.who,a.actor);
  assert.equal(w.runway,a.id);
  assert.match(air.active.text,/still on/);
}

// The preceding departure is gone by the time we ask. Tower must
// repeat a usable lineup instruction without inventing nearby traffic.
{
  const s=setup("KSQM","departure",0,"lineup");
  assert.match(s.air.lastOwn.key,/^tower\.lineup-tr-/);
  s.until(()=>s.w.now>=s.w.departureUntil&&!s.air.busy);
  const q=again(s);
  assert.equal(q.key,"tower.lineup");
  assert.equal(s.w.own.phase,"hold");
  s.until(()=>!s.air.busy);
  s.send();
  assert.equal(s.w.own.phase,"entering");
  s.until(()=>s.w.own.phase==="lined");
  assert.equal(s.w.runway,"own");
  s.complete();
}

// Keep the channel occupied until the Bonanza has entered its orbit.
// Approval at the far side must never flip its heading to point inbound.
{
  const s=pilot({field:"KSQM",mission:"vectors",direction:"north",seed:32},1);
  const {air,w}=s;
  air.duration=q=>recordedSeconds(w,q);
  assert.ok(air.key());
  s.advance(49);
  const a=w.planes.get("tr-bonanza");
  assert.equal(a.phase,"request");
  air.unkey();
  let previous=a.hdg;
  for(let i=0;i<400&&a.phase==="request";i++){
    assert.ok(w.frame.outside(a.p));
    s.advance(.25);
    assert.ok(Math.abs((a.hdg-previous+540)%360-180)<5);
    previous=a.hdg;
  }
  assert.equal(a.phase,"transit");
  assert.ok(s.heard.some(q=>q.key==="tr-bonanza.toTower.enter"));
  s.until(()=>s.heard.some(q=>q.key==="tr-bonanza.toTower.overhead"));
  assert.ok(w.frame.range(a.p)<.5);
  checks++;
}

// Delay the actual position report past midfield. The same pilot should
// still acknowledge the release, with no report of being over the field.
{
  const s=pilot({field:"KSQM",mission:"vectors",direction:"north",seed:32},1);
  const {air,w}=s;
  air.duration=q=>recordedSeconds(w,q);
  s.until(()=>s.heard.some(q=>q.key==="tr-bonanza.toTower.transit"));
  const a=w.planes.get("tr-bonanza");
  const distance=w.frame.range(a.p);
  s.advance(8);
  assert.ok(Math.abs(distance-w.frame.range(a.p)-.2)<.02);
  s.until(()=>!air.busy&&a.phase==="transit"&&a.remaining<9);
  assert.ok(air.key());
  s.advance(56);
  air.unkey();
  s.until(()=>air.active?.who?.id===a.id);
  assert.equal(air.active.key,"tr-bonanza.toTower.pastMidfield");
  assert.ok(w.frame.relative(a.p).z<-.48*w.frame.nm);
  s.until(()=>air.active?.key==="tr-bonanza.toTower.out");
  assert.ok(w.frame.outside(a.p));
  checks++;
}
// A student switches to Ground just as Tower finishes telling another
// airplane to continue. Tower's release gap still belongs to that pilot.
for(const wind of [320,140]){
  const s=pilot({field:"KSQM",mission:"departure",seed:0,wind,direction:"east"},1);
  const {w,air,flight}=s,begin=air.begin.bind(air),tower=[];
  air.duration=q=>recordedSeconds(w,q,.8);
  air.begin=q=>{
    begin(q);
    if(q.station==="tower")tower.push([q.instruction,w.tuned]);
  };
  // The lead departure starts its roll. Introduce a following pilot on
  // final who will go around. Tune away while Tower has the mic.
  s.until(()=>[...w.planes.values()].some(a=>a.phase==="rolling"));
  const actor=w.fleet.findLast(b=>w.traffic.available(b));
  const f=w.frame;
  const traffic=w.traffic.spawn(actor,{u:f.end+f.nm,v:f.center,hdg:f.hdg,ft:365},"final");
  traffic.balk=true;
  w.traffic.final(traffic,42);
  const id=actor.id+".";
  s.until(()=>air.active?.instruction===id+"fromTower.continue",24);
  const q=air.active;
  const index=tower.length-1;
  s.advance(air.duration(q)-.35);
  assert.equal(air.active,q);
  assert.ok(flight.changeStation("ground"));
  s.until(()=>tower.length>=index+2,6);
  assert.deepEqual(tower[index+1],[id+"toTower.continue","ground"]);
  s.until(()=>tower.slice(index+2).some(([k])=>k===id+"toTower.around"),70);
  checks++;
}

// Join a real traffic sequence, with a slow arrival still on the
// runway. A delay at the mic or a different pilot voice should not
// decide whether this regression reaches the intended turnoff.
function behindLanding(seed,seconds,wind=320){
  const s=pilot({field:"KSQM",mission:"arrival",seed,wind,direction:"north"},1);
  s.until(()=>[...s.w.planes.values()].some(a=>a.phase==="rollout"&&a.remaining<=seconds));
  s.join();
  s.drive(w=>w.need==="continue");
  return s;
}
// A request to clarify is a response. Tower should never end the
// approach for silence while still repeating the current instruction.
{
  const s=behindLanding(8,19);
  s.until(()=>s.w.hadOpening&&s.w.replyTime>=12&&!s.air.busy,46);
  assert.equal(s.w.need,"continue");
  assert.equal(s.send(s.w.cs.fullSpoken+", say again slowly").act,"repeat");
  s.until(()=>s.air.active?.own);
  assert.ok(s.air.active.repeat);
  assert.equal(s.w.replyTime,0);
  assert.ok(!s.w.hadOpening);
  s.complete();
  checks++;
}

// On a slow readback Tower can resolve a previous "continue" with an
// actual landing clearance as the lead clears. Silence never accepts it.
// A second call must still address our aircraft, with the same runway.
{
  const s=behindLanding(21,16);
  const {air,w}=s;
  assert.equal(air.lastOwn.key,"tower.exiting");
  assert.ok(w.runway&&w.runway!=="own");
  s.until(()=>air.active?.own);
  const order=air.active;
  assert.equal(w.need,"land");
  assert.match(order.text,/cleared to land/i);
  assert.equal(w.runway,null);
  assert.equal(w.slot,"own");
  assert.ok(!w.accepted);
  s.until(()=>air.active?.own&&air.active!==order);
  assert.equal(air.active.key,order.key);
  assert.ok(air.active.repeat);
  assert.ok(!w.accepted);
  s.complete();
  checks++;
}

// A repeat cannot send a pilot back for an exit already taken. The
// appropriate continuation depends on whether Tower retained the aircraft.
for(const [seed,need] of [[1,"exit"],[2,"exitOnly"]]){
  const s=setup("KSQM","arrival",seed,need);
  s.until(()=>s.w.own.phase==="clear"&&!s.air.busy);
  assert.match(again(s).key,need==="exit"?/^tower\.handoff/:/^tower\.parkQuery/);
  assert.ok(!s.w.exitTurn);
  s.complete();
}

// A future report does not say the airplane is already off the runway.
// If still on Tower after exiting, make one current report, never two.
for(const [seed,need] of [[1,"exit"],[2,"exitOnly"]]){
  const s=setup("KSQM","arrival",seed,need);
  assert.equal(s.w.own.phase,"rollout");
  const turn=s.w.field.ops.hand,rw=s.w.field.rw;
  s.check(turn+" at","clear of runway "+rw+" at",/still on/);
  s.check(turn+" at","turning "+turn+" off runway "+rw+" at");
  s.check(turn+" at","will report clear at");
  s.until(()=>s.w.own.phase==="clear"&&!s.air.busy);
  const h=s.flight.help();
  assert.match(h.example,new RegExp("clear .*"+s.w.field.exit));
  assert.doesNotMatch(h.example,/will report|(?:^|, )(?:left|right) at/);
  if(need==="exit")s.check("clear at","clear of runway one six at",/three two/);
  s.send();
  assert.notEqual(s.w.need,"clearTower");
  s.drive(w=>w.need==="clear");
  s.check("clear of","will be clear of",/already clear/);
  s.complete();
}
{
  const s=setup("KSQM","vectors",4,"departure");
  s.check("holding short","at the ramp",new RegExp("holding short at "+s.w.field.hold));
}
// Repeating a traffic advisory must follow the same target. Compute the
// relative bearing independently of the recording selector.
for(const seed of [0,1,5,7]){
  const s=setup("KSQM","vectors",seed,"radarTraffic");
  const {w,air}=s,b=w.radar.target,f=w.frame;
  air.duration=q=>recordedSeconds(w,q);
  const reported=new Set();
  for(let i=0;i<3&&w.need==="radarTraffic";i++){
    const q=again(s);
    if(q.key==="departure.noFactor")break;
    assert.equal(w.radar.target,b);
    assert.equal(w.planes.get(b.id),b);
    const own=f.world(w.own.p),p=f.world(b.p);
    const dx=p.x-own.x,dz=p.z-own.z,d=Math.hypot(dx,dz)/f.nm;
    const relative=Math.atan2(dx,-dz)*180/Math.PI-w.own.hdg;
    const hour=Math.round((relative+720)/30)%12||12;
    const miles=d<.9?0:Math.round(d);
    assert.equal(q.key,"departure.update"+hour+"-"+miles);
    reported.add(q.key);
    s.until(()=>!air.busy);
  }
  assert.ok(reported.size>=2);
  s.complete();
}

// When the crossing ends during a transmission the controller
// should close the advisory once, without asking us to keep looking.
for(const message of ["negative contact","say again","traffic in sight"]){
  const s=setup("KSQM","vectors",7,"radarTraffic");
  const {w,air}=s;
  const past=w.radar.past;
  s.until(()=>w.now>=past-6&&!air.busy);
  const before=s.heard.length;
  assert.ok(air.key());
  s.advance(8);
  s.flight.send(w.cs.fullSpoken+", "+message);
  s.advance(15);
  const replies=s.heard.slice(before).filter(q=>q.own);
  assert.equal(replies[0].key,"departure.noFactor");
  assert.equal(replies.filter(q=>q.key==="departure.noFactor").length,1);
  assert.ok(!w.radar.watching);
  s.complete();
}

// A go-around during someone else's departure readback closes the gap.
// With Tower, both cancellation and readback must be heard. On CTAF,
// the pilot stays short and updates traffic without an ATC instruction.
for(const field of ["KSQM","KSQA"]){
  // Use a primary-strip visitor. The other strip has its own slot.
  const s=pilot({field,mission:field==="KSQM"?"vectors":"touch",seed:field==="KSQM"?5:32},1);
  const {w,air}=s;
  s.until(()=>air.active?.who&&((air.active.station==="tower"&&air.active.text.includes("cleared for takeoff"))||
     air.active.station==="ctaf"&&/departing Runway|taking Runway/.test(air.active.text))&&
     w.planes.get(air.active.who.id)?.phase==="ready",730);
  const a=w.planes.get(air.active.who.id);
  const newcomer=w.fleet.find(b=>w.traffic.available(b));
  w.traffic.spawn(newcomer,{...w.frame.climbOut},"around");
  const i=s.heard.length;
  s.advance(24);
  assert.equal(a.phase,"hold");
  assert.notEqual(w.runway,a.id);
  const calls=s.heard.slice(i).filter(q=>q.who===a.actor||q.target===a.id);
  if(w.field.tower){
    assert.match(calls[0].text,/cancel takeoff clearance for traffic/i);
    assert.match(calls[1].text,/hold(?:ing)? short/i);
  }else{
    assert.equal(calls[0].station,"ctaf");
    assert.match(calls[0].text,/holding short/i);
  }
}

// In an unfinished turn the old vector can sweep through the requested
// heading before the pilot can read it back. Verify the final track too.
for(const [seed,heading] of [[0,330],[3,310]]){
  const s=setup("KSQM","vectors",seed,"vector");
  const {w,air}=s;
  s.send();
  const prior=w.radar.heading;
  assert.notEqual(prior,heading);
  s.send(w.cs.fullSpoken+", request heading "+heading);
  s.drive(w=>w.need==="vector");
  assert.equal(air.lastOwn.key,"departure.fly"+heading);
  assert.match(s.flight.help().example,/fly heading/);
  assert.equal(w.radar.heading,prior);
  s.send();
  assert.equal(w.radar.heading,heading);
  s.until(()=>Math.abs(w.own.hdg-heading)<1,20);
  s.complete();
}

// The last accepted climb continues through a delayed readback. When
// the pilot next hears the assignment, 2,500 may already be below us.
for(const defer of [false,true]){
  const s=setup("KSQM","vectors",5,"vector");
  const {w,air}=s;
  s.send();
  s.send(w.cs.fullSpoken+", request two thousand five hundred");
  s.drive(w=>w.need==="vector");
  assert.equal(air.lastOwn.key,"departure.up2500");
  assert.equal(w.radar.altitude,3500);
  if(defer){
    s.send(w.cs.fullSpoken+", stand by");
    s.drive(w=>w.need==="resumeCopy");
    s.until(()=>w.own.p.ft>2660&&!air.busy);
    s.send();
  }else s.until(()=>w.own.p.ft>2550);
  s.until(()=>w.need==="vector"&&!air.busy&&air.lastOwn?.key==="departure.down2500");
  assert.match(s.flight.help().example,/descend and maintain/);
  assert.equal(w.radar.altitude,3500);
  s.send();
  assert.equal(w.radar.altitude,2500);
  s.until(()=>Math.abs(w.own.p.ft-2500)<2,62);
  s.complete();
}
// Use the actual speech lengths. A readback that started on one leg
// may still be on the air when the plane turns to the next leg.
for(const [mission,seed,start,end,bad] of [
  ["touch",2,"downwind","base",false],["stop",1,"base","final",false],
  ["touch",2,"downwind","base",true],["stop",1,"base","final",true]
]){
  const s=pilot({field:"KSQM",mission,wind:320,seed,direction:"north"});
  const {w,air,flight}=s;
  air.duration=q=>recordedSeconds(w,q,1);
  s.drive(w=>w.need==="land"&&w.continuing);
  // A crossing pilot may be reporting overhead during the last
  // seconds of base. Start on an actual gap in the same leg.
  s.advance(Math.max(0,w.own.remaining-8));
  s.until(()=>!air.busy,8);
  assert.equal(w.own.phase,start);
  const good=flight.help().example;
  const duration=Math.max(5,w.own.remaining+.75);
  assert.ok(duration<=8.76&&air.key());
  s.advance(duration);
  assert.equal(w.own.phase,end);
  const result=flight.send(bad?good.replace(/runway three two/i,"runway one eight"):good);
  if(bad){
    assert.ok(result.issue);
    assert.match(result.hint,/three two/);
    assert.equal(w.need,"land");
    assert.ok(!w.accepted);
    s.send(good);
  }else assert.equal(result.act,"land");
  assert.ok(w.accepted);
  s.complete();
  checks++;
}

// Exiting the runway or rolling into crosswind does not invalidate
// a handoff or a request to report midfield downwind.
for(const [mission,need,to,act] of [["laps","exit","clear","exit"],["stop","reportNext","crosswind","pattern"]]){
  // With the recorded voices this stop-and-go has an open crosswind,
  // so Tower asks for midfield before the pilot reaches the turn.
  const s=setup("KSQM",mission,mission==="laps"?0:18,need);
  if(need==="reportNext")assert.equal(s.w.own.phase,"climb");
  const {w,air,flight}=s;
  s.advance(Math.max(0,w.own.remaining-3));
  const good=flight.help().example;
  assert.ok(air.key());
  s.advance(6);
  assert.equal(w.own.phase,to);
  assert.equal(flight.send(good).act,act);
  assert.notEqual(w.need,need);
  s.complete();
  checks++;
}

{
  // Verify is a question. Preserve the departure instructions and the
  // stopped airplane, then occupy the channel past the old order timeout.
  const s=setup("KSQM","vectors",2,"takeoff");
  const {air,w}=s;
  const order=air.lastOwn;
  assert.equal(s.send(w.cs.fullSpoken+", verify our takeoff clearance").act,"checkDeparture");
  s.until(()=>air.active?.own);
  assert.equal(air.active.key,order.key);
  assert.ok(air.active.repeat);
  assert.equal(w.own.phase,"hold");
  assert.equal(w.need,"takeoff");
  s.until(()=>!air.busy);
  s.send();
  s.until(()=>w.own.phase==="climb"&&!air.busy);
  assert.ok(air.key());
  s.advance(51);
  assert.equal(w.pending?.instruction,"tower.radarRelease");
  air.unkey();
  s.drive(w=>w.need==="toDeparture");
  assert.equal(w.own.phase,"initialClimb");
  s.complete();
  assert.equal(s.flight.goalResult,"met");
  checks++;
}
for(const wait of [false,true]){
  const s=setup("KSQM","vectors",4,"reportReaching");
  const {air,w}=s;
  s.send(w.cs.fullSpoken+", stand by");
  s.drive(w=>w.need==="resumeCopy");
  assert.equal(air.lastOwn.key,"departure.ready");
  if(wait)s.until(()=>Math.abs(w.own.p.ft-w.radar.altitude)<5&&!air.busy);
  s.send();
  s.until(()=>!w.pending&&!air.busy&&w.need!=="listen");
  assert.equal(w.need,wait?"altitudeCheck":"reportReaching");
  if(wait)assert.match(s.flight.help().example,/level at/);
  s.complete();
  checks++;
}
// A touch-and-go announcement and the later short-final report
// describe two positions. A delayed first report can cover both.
for(const field of ["KSQA","KSQT"])for(const late of [true,false]){
  const {w,air}=pilot({field,mission:"arrival",seed:1});
  const f=w.frame,t=w.traffic;
  air.queue=[];w.planes.clear();
  const at=miles=>({u:f.end+miles*f.nm,v:f.center,ft:350});
  const a=t.spawn(w.fleet[0],at(late?.41:1.3),"final");
  a.touch=true;
  t.offer(a,"","final",{delay:0});
  const first=air.take();
  assert.ok(first?.key.endsWith(".touchFinal"));
  assert.match(first.text,/touch and go/i);
  air.finish(first.serial);
  w.now+=late?6:14;
  a.p=at(.25);
  t.offer(a,"","short",{delay:0});
  const short=air.take();
  if(late)assert.equal(short,null);
  else{
    assert.ok(short?.key.endsWith(".shortTouch"));
    assert.match(short.text,/short final/i);
    assert.notEqual(first.text,short.text);
  }
  checks++;
}
console.log(checks+" position variants, moving reports, delayed readbacks, interrupted departures and amended vectors passed.");
