// node tests/radio-live-free.mjs
// Exercise the public microphone/keyboard boundary. The simulation keeps
// moving during readbacks and tests never set a clearance or move an airplane.
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {audioFile} from "../radio/js/voice-pack.js";
import {speakRunway} from "../radio/js/callsign.js";
import {createHash} from "node:crypto";
import {pilot} from "./radio-live-driver.mjs";
import {Flight,frequencyFields,locationOf} from "../radio-live/flight.js";
import {moreCalls} from "../radio-live/cues.js";
import {extraLines} from "../radio-live/lines.js";
import {liveTakes} from "../radio-live/takes.js";
import {takeFor} from "../radio-live/channel.js";
import {distanceNM} from "../radio-live/routes.js";

const track=(s,n,choice)=>s.drive(w=>w.need===n,choice);
// Exercise both Liberty strips in the 320° configuration, including
// exact assigned vectors. Vary wind in the all-field sweeps.
const free=(seed=0,start="ramp",field="KSQM")=>pilot({field,mission:"free",seed,start,wind:field==="KSQM"?320:undefined});
const departure=(seed=32)=>pilot({field:"KSQM",mission:"vectors",seed,wind:320,direction:"north"});
const id="Skyhawk One Seven Two Sierra Papa";
const ack=t=>t+", "+id;
const bad=(w,...texts)=>{
  for(const t of texts)for(const voice of [false,true]){
    const result=w.preview(ack(t),voice);
    assert.ok(result.issue,JSON.stringify([w.need,t,result,voice]));
  }
};
const nextCall=(s,regex)=>{
  const since=s.heard.length;
  s.until(()=>s.heard.slice(since).some(q=>q.own&&regex.test(q.instruction??q.key))&&!s.air.busy,90);
  return s.heard.slice(since).find(q=>q.own&&regex.test(q.instruction??q.key));
};
const diff=(a,b)=>(b-a+540)%360-180;
const inventory=new Set();
for(const field of frequencyFields){
  if(field.metro)for(let i=0;i<3;i++){
    const k=field.id+"/atis."+i;
    inventory.add(k);
    const id=takeFor(field,"atis."+i);
    const data=readFileSync(new URL("../radio/audio/"+audioFile(id),import.meta.url));
    assert.ok(data.length>24000&&id==="takes/op"+createHash("sha256").update(data).digest("hex").slice(0,16));
  }
  for(const line of extraLines(field).values()){
    const key=field.id+"/"+line.key;
    inventory.add(key);
    const id=takeFor(field,line.key);
    assert.ok(id&&id===liveTakes[key],key);
    const file=new URL("../radio/audio/"+audioFile(id),import.meta.url);
    assert.ok(existsSync(file),key);
    const bytes=readFileSync(file);
    assert.ok(bytes.length>=700&&id==="takes/op"+createHash("sha256").update(bytes).digest("hex").slice(0,16),key);
    if(!field.tower)assert.ok(line.who&&!line.own&&line.station==="ctaf");
    else if(!line.who)assert.equal(line.voice,{ground:"af_kore",tower:"James",departure:"Greggy"}[line.station]);
  }
}
assert.deepEqual(inventory,new Set(Object.keys(liveTakes)));
console.log("Verified",inventory.size,"local recordings and speakers");

{
  const s=free(),{w}=s;
  assert.equal(new Flight().mission.id,"free");
  assert.ok(moreCalls(s.flight,s.flight.help()).some(t=>/run-up/.test(t)));
  s.send("Liberty Ground, "+id+", radio check");
  nextCall(s,/ground.radio/);
  assert.equal(w.need,"ramp");
  track(s,"bayQuery");
  assert.equal(w.own.phase,"ramp");
  track(s,"bay");
  const stopped=w.own.phase;
  assert.ok(["ramp","foxtrot"].includes(stopped));
  const {taxiway,hold,rw}=w.field;
  bad(w,(taxiway==="Alpha"?"Bravo":"Alpha")+" to the run-up area",taxiway+" to the runway, cleared for takeoff");
  assert.equal(w.own.phase,stopped);
  s.send(ack("taxi via "+taxiway+" to the run-up area"));
  track(s,"runupReady");
  const here={...w.own.p};
  s.send(ack("need another minute"));
  nextCall(s,/ground.bayWait/);
  assert.deepEqual(w.own.p,here);
  track(s,"bayExit");
  const route="runway "+speakRunway(rw)+" via "+taxiway+" "+hold;
  bad(w,route,route+" hold short of runway two three",route+" hold short of runway three two");
  s.send(ack("request progressive taxi"));
  track(s,"second");
  assert.equal(w.own.phase,"runup");
  track(s,"last");
  assert.equal(w.own.phase,"mike");
  track(s,"departure");
  assert.equal(w.station,"tower");
  assert.equal(w.own.phase,"hold");
  assert.ok(s.phases.has("runup")&&s.phases.has("taxi"));
  assert.equal(w.runway==="own",false);
}
{
  const s=free(),{w}=s;
  track(s,"bayQuery");
  s.send(ack("negative, run-up complete"));
  track(s,"departure");
  assert.ok(!s.phases.has("runup"));
  assert.equal(w.own.phase,"hold");
  s.send("Liberty Tower, "+id+", ready at "+w.field.hold+" runway "+speakRunway(w.field.rw)+", request "+w.field.side+" closed traffic");
  track(s,"takeoff");
  s.send(ack("request westbound departure instead"));
  track(s,"takeoff",w=>w.need==="radarOffer"?ack("negative"):undefined);
  assert.equal(w.depart,"west");
  assert.equal(w.own.phase,"hold");
}
{
  const s=departure(),{w,flight}=s;
  track(s,"radarCode");
  const code=w.radar.assigned;
  bad(w,"Departure 125.2 squawk 1234","Departure 125.3 squawk "+code,"squawk "+code,
    "Departure 125.2 squawk "+code+" and 1234","Departure 125.2 squawk "+code+" heading 220");
  assert.ok(!w.radar.set);
  assert.ok(flight.changeStation("departure"));
  assert.equal(w.tuned,"departure");
  assert.equal(w.station,"tower");
  assert.equal(w.need,"radarCode");
  assert.ok(!w.radar.set);
  assert.ok(flight.changeStation("tower"));
  track(s,"takeoff");
  assert.equal(w.code,code);
  assert.equal(w.station,"tower");
  const strip="runway "+w.field.rw;
  bad(w,strip+" cleared for takeoff",strip+" fly runway heading maintain VFR at or above 2000 cleared for takeoff",
    strip+" fly runway heading maintain VFR at or below 2500 cleared for takeoff",
    "fly runway heading maintain VFR at or below 2000 "+strip+" cleared for takeoff heading 040",
    "fly runway heading maintain VFR at or below 2000 runway 32 cleared for takeoff");
  assert.ok(!s.phases.has("rolling"));
  track(s,"toDeparture");
  assert.ok(!w.frame.outside(w.own.p),"A controller handoff is available while still inside the Delta");
  bad(w,"monitor 125.2","Tower 125.2","Departure 125.1");
  track(s,"radarContact");
  assert.equal(w.station,"departure");
  bad(w,"Liberty Tower 1600 for 2000","Departure 4500 for 2000","Squawk Departure 1600 for 3500");
  assert.equal(w.preview("Squawk Departure, "+id+", passing "+Math.round(w.own.p.ft/100)*100+" for two thousand").act,"checkInRadar");
  track(s,"vector");
  assert.deepEqual(w.radar.order,{side:"right",heading:20,change:"up",altitude:2500});
  bad(w,"turn left heading 020 climb 2500","turn right heading 030 climb 2500","turn right heading 020 climb 3500",
    "right heading 020 descend 2500","right heading 020","Liberty Tower right heading 020 climb 2500","roger",
    "climb to 2500 then turn right heading 020","right heading 020 climb to 2500 then 3500");
  const q=w.air.lastOwn;
  s.send(ack("right heading zero three zero, climb and maintain two thousand five hundred"),{issue:true});
  assert.equal(w.radar.heading,320);
  assert.equal(w.radar.altitude,2000);
  nextCall(s,/departure\.repeatHeading/);
  assert.equal(w.readbackTurn?.part,"heading");
  assert.equal(w.radar.altitude,2000,"The correctly read part stays pending");
  assert.equal(w.preview(ack("right heading zero two zero")).act,"vector");
  s.send(ack("say again slowly"));
  const repeat=nextCall(s,/departure.initial/);
  assert.equal(q.key,repeat.key);
  assert.ok(repeat.slow);
  s.send(ack("stand by"));
  track(s,"resumeCopy");
  const hold=w.own.hdg;
  s.advance(6);
  assert.ok(Math.abs(diff(hold,w.own.hdg))<1);
  track(s,"vector");
  assert.equal(w.air.lastOwn.key,q.key);
  const accepted=s.send(ack("right zero two zero, going to twenty five hundred"));
  assert.equal(accepted.act,"vector");
  assert.equal(w.radar.heading,20);
  assert.equal(w.radar.altitude,2500);
  let previous=w.own.hdg,feet=w.own.p.ft;
  for(let i=0;i<72;i++){
    s.advance(.25);
    const d=diff(previous,w.own.hdg);
    assert.ok(d>=-.1&&d<2.5,"Reverse turn or snap through north");
    assert.ok(w.own.p.ft>=feet-.05&&w.own.p.ft<2501);
    previous=w.own.hdg;feet=w.own.p.ft;
  }
  assert.ok(Math.abs(diff(w.own.hdg,20))<3);
  track(s,"radarTraffic");
  const t=w.radar.target;
  assert.ok(w.planes.has(t.id)&&w.radar.past>w.now);
  assert.equal(t.p.ft,4500);
  bad(w,"traffic in sight on the display","airport in sight");
  s.send(ack("negative contact"));
  nextCall(s,/departure.(look|looking)/);
  s.send(ack("now we have the traffic in sight"));
  nextCall(s,/departure.thanks/);
  assert.equal(w.radar.watching,false);
  s.complete();
  assert.equal(flight.goalResult,"met");
  assert.equal(w.code,"1200");
  assert.ok(s.stations.has("departure"));
}
{
  const s=departure(),{w}=s;
  track(s,"vector");
  s.send(ack("unable due to clouds, request three thousand five hundred"));
  track(s,"vector");
  assert.equal(w.radar.order.altitude,3500);
  assert.equal(w.radar.altitude,2000);
  s.send();
  assert.equal(w.radar.altitude,3500);
  assert.equal(w.preview(ack("request a climb to five thousand")).act,"unavailable");
  assert.equal(w.preview(ack("request heading 050 and climb to 4500")).act,"unavailable");
  s.send(ack("request heading two seven zero"));
  track(s,"vector");
  assert.deepEqual(w.radar.order,{side:"left",heading:270});
  bad(w,"turn right heading two seven zero","turn left heading two seven zero climb four thousand");
  s.send();
  assert.equal(w.radar.heading,270);
  s.send(ack("cancel flight following"));
  track(s,"resumeNav");
  track(s,"radarEnd");
  bad(w,"squawk 1234 frequency change approved");
  s.complete();
  assert.equal(w.code,"1200");
}
console.log("Ground, runway protection, radar readbacks, traffic calls and amended instructions passed");

// The aircraft can turn through north while the pilot is transmitting.
// Tower must use the heading on which it receives the request.
for(const phase of ["climb","crosswind","joiningDownwind","downwind"]){
  const s=free(0,"hold"),{w}=s,words=ack("request a northbound departure");
  s.drive(w=>w.own.phase===phase&&w.own.remaining>3&&w.preview(words).act==="reroute");
  s.send(words);
  const receivedOn=w.own.hdg;
  s.until(()=>!s.air.busy&&!w.pending);
  assert.equal(w.need,"amendRoute");
  const side=w.changeSide;
  assert.equal(side,diff(receivedOn,0)<0?"left":"right",[phase,receivedOn].join(" "));
  bad(w,side==="right"?"left turnout":"right turnout");
  s.advance(8);
  s.until(()=>!s.air.busy);
  assert.equal(w.need,"amendRoute","Earlier leg replaced the amendment");
  const heading=w.own.hdg;
  s.send();
  s.advance(5);
  const turn=diff(heading,w.own.hdg);
  assert.ok(side==="left"?turn<0:turn>0,[phase,side,heading,w.own.hdg]);
  assert.equal(w.depart,"north");
  assert.equal(w.changeTo,null);
  s.drive(w=>w.parkings>0,undefined,2100);
  assert.ok(w.visitedOutside&&s.stations.has("tower"));
}
{
  const s=free(0,"hold"),{w}=s;
  track(s,"takeoff",(w,h)=>w.need==="departure"?h.alternative:h.example);
  assert.equal(w.radarClearance,"heading");
  s.send(ack("request "+w.field.side+" closed traffic instead"));
  track(s,"takeoff");
  assert.equal(w.own.phase,"hold");
  assert.equal(w.radarClearance,"pattern");
  bad(w,w.field.side+" closed traffic runway "+speakRunway(w.field.rw)+" cleared for takeoff");
  s.send();
  assert.equal(w.own.phase,"entering");
  assert.equal(w.radar,null);
  assert.equal(w.code,"1200");
}
for(const accept of [true,false]){
  const s=free(0),{w}=s;
  s.send(s.flight.help().example.slice(0,-1)+", northbound.");
  track(s,"radarOffer");
  assert.equal(w.station,"ground");
  s.send(accept?ack("affirmative, flight following please"):ack("negative, thanks"));
  if(accept){
    track(s,"radarCode");
    assert.equal(w.radar.direction,"north");
    s.send();
    assert.equal(w.code,w.radar.assigned);
  }
  track(s,"departure");
  assert.equal(!!w.radar?.set,accept);
  if(!accept){
    s.send("Liberty Tower, "+id+", holding short runway "+speakRunway(w.field.rw)+" at "+w.field.hold+" ready for departure northbound.");
    track(s,"takeoff");
    assert.ok(!w.radar);
  }
}
{
  // A delayed position call must stay open even after the initial
  // outbound track ends. Tower must hear that report before releasing.
  const s=free(2,"hold"),{w}=s;
  track(s,"departure");
  s.send("Liberty Tower, "+id+", holding short runway "+speakRunway(w.field.rw)+" at "+w.field.hold+" ready for departure northbound.");
  track(s,"outboundRead",(w,h)=>w.need==="radarOffer"?ack("negative, thanks"):h.example);
  assert.ok(!w.frame.outside(w.own.p));
  s.send();
  s.advance(64);
  assert.equal(w.need,"clearDelta");
  assert.ok(w.frame.outside(w.own.p));
  assert.ok(Math.abs(diff(w.own.hdg,0))<.1);
  assert.ok(!s.heard.some(q=>q.own&&q.instruction==="tower.released"));
  s.until(()=>!s.air.busy);
  s.send();
  track(s,"released");
  assert.ok(s.heard.some(q=>q.own&&q.instruction==="tower.released"));
}
{
  const s=free(0,"inbound","KSQX"),{w}=s;
  const {frame:f,field:{delta:{radius,top}}}=w;
  const {u,v}=f.deltaCenter;
  assert.equal(f.range(f.fromField(0,0,0)),0);
  assert.equal(f.outside({u:u+radius*f.nm,v,ft:top}),false);
  assert.equal(f.outside({u:u+radius*f.nm+.01,v,ft:top}),true);
  assert.equal(f.outside({u,v,ft:top+1}),true);
  s.send(s.flight.help().example.replace(/inbound.*/,"request a southbound transition over the field."));
  track(s,"outsideAck");
  assert.equal(w.own.phase,"inbound");
  assert.ok(distanceNM(w.own)>5);
  track(s,"crossLimit");
  bad(w,"at or below two thousand five hundred, will report midfield","two thousand five hundred, report midfield",
    "at or above two thousand five hundred","at or above one thousand five hundred, will report overhead");
  s.send(ack("at or above two thousand five hundred, will report midfield"));
  assert.equal(w.own.phase,"transition");
  track(s,"crossReport");
  assert.ok(distanceNM(w.own)<1);
  bad(w,"will report overhead","overhead three thousand five hundred");
  s.send(ack("over midfield, two thousand five hundred"));
  track(s,"clearDelta");
  assert.ok(distanceNM(w.own)>w.field.delta.radius&&w.frame.outside(w.own.p));
  s.drive(w=>w.parkings===1);
  assert.equal(w.crossings,1);
  assert.equal(w.own.phase,"ramp");
  assert.ok(!w.done);
  const earlier=w.now;
  s.drive(w=>w.parkings===2,undefined,2200);
  assert.ok(w.now>earlier+90&&w.legs>=2);
}
for(const field of ["KSQA","KSQT"]){
  for(const give of [false,true]){
    // Here a straight-out departure is still at Alpha Four at midfield.
    // Twin Star has longer gaps. Join during the next departure wave.
    const s=pilot({field,mission:"free",seed:5,start:"hold"},field==="KSQT"?560:0),{w,flight}=s;
    s.join();
    s.drive(w=>w.question?.kind==="space");
    const other=w.question.actor;
    assert.equal(other.phase,"hold");
    const {example,alternative}=flight.help();
    const decision=s.send(give?example:alternative);
    assert.equal(decision.act,"coordinate");assert.equal(decision.give,give);
    assert.ok(give?w.extra>=30:other.yielded);
    s.drive(w=>w.parkings>0);
    assert.ok(s.heard.every(q=>q.who&&!q.own));
  }
  // This inbound meets traffic established on the 45 at both fields.
  const s=free(2,"inbound",field),{w}=s;
  s.drive(w=>w.question?.kind==="merge");
  const other=w.question.actor;
  assert.equal(other.phase,"arriving");
  assert.equal(s.flight.help().title,"Report to "+other.actor.call);
  for(const kind of ["intent","position"]){
    w.question.kind=kind;
    assert.equal(s.flight.help().title,"Answer "+other.actor.call);
  }
  w.question.kind="merge";
  s.send();
  s.drive(w=>w.parkings>0);
  assert.ok(s.heard.some(q=>q.key===other.id+".passFirst"));
}
console.log("Amending a live departure, changing radar plans, CTAF coordination, Delta transition and a second flight passed.");
