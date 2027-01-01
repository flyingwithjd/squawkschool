// Summit 23R, free-flight seed 112. A student requesting a return was
// told to fly present heading. The next departure ran through the student
// as it reached 2,000 ft. Exercise both clocks without depending on the
// duration of that particular recording or a gap in the Tower channel.
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {trackHeading} from "../radio-live/radar.js";
import {beginReturn,returningEntry} from "../radio-live/routes.js";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

let samples=0,scenarios=0;
function follow(field,wind,{initial=false,advance=1.8,offset=0,altitude=2000}={}){
  const {world:w}=new Flight({field,wind,mission:"free",start:"hold",seed:112});
  const {frame:f,own,traffic}=w;
  w.planes.clear();
  own.p={...f.climbOut,u:f.climbOut.u-advance*f.nm,v:f.center+offset*f.nm,ft:initial?1325:altitude};
  own.hdg=f.hdg;
  w.radar={heading:f.hdg,altitude};
  if(initial)trackHeading(w,"initialClimb",f.hdg,altitude,{rate:29,speed:5.2});
  else trackHeading(w,"vectors",f.hdg,altitude);
  const next=traffic.spawn(w.fleet[1],{...f.hold},"hold");
  next.direction="straight";
  traffic.launch(next);
  const nominal=f.outboundSeconds(f.climbOut,f.flyOut("straight"),37);
  let airborne=0,off=0,gap;
  for(let i=1;i<=2400&&next.track;i++){
    w.now=i/10;
    own.update(.1);
    if(initial&&i===350)trackHeading(w,"vectors",f.hdg,altitude);
    const prev=next.p;
    next.update(.1);
    if(!["outbound","leaving"].includes(next.phase))continue;
    if(next.phase==="outbound")airborne++;
    else off++;
    assert.ok(Math.abs(next.p.v-f.center)<.01&&Math.abs(next.hdg-f.hdg)<.1);
    assert.ok(next.p.u<prev.u&&prev.u-next.p.u<.015*f.nm,"Discontinuous departure");
    if(!offset&&altitude===2000){
      const interval=(next.p.u-own.p.u)/f.nm;
      gap??=interval;
      // Protect the gap established at climb-out even if the pilot
      // never turns. This is a simulation check, not a pilot minimum.
      assert.ok(interval>gap-.05,field+" "+wind+" closed from "+gap+" to "+interval+" NM");
    }
    samples++;
  }
  assert.ok(!next.track&&off>=550&&airborne>0);
  if(offset||altitude>2500)assert.ok(Math.abs(airborne/10-nominal)<.11,"Unrelated traffic delayed departure");
  scenarios++;
}
for(const [field,winds] of [["KSQX",[50,140,230,320]],["KSQM",[140,320]]]){
  for(const wind of winds){
    follow(field,wind);
    follow(field,wind,{initial:true,advance:1.2});
    follow(field,wind,{advance:4.5}); // Would catch up only after leaving Tower.
    follow(field,wind,{offset:2});
    follow(field,wind,{altitude:3500});
  }
}

// Replay the actual handoff and amendment, including traffic still on
// Tower while the student is working Departure.
for(const rate of [.9,1.1]){
  const s=pilot({field:"KSQX",mission:"free",start:"hold",wind:230,seed:112,direction:"south"});
  const {w,air,flight}=s;
  air.duration=q=>recordedSeconds(w,q,rate);
  s.drive(w=>w.own.phase==="vectors",(w,h)=>{
    if(w.need==="departure")return h.alternative.replace("northbound","southbound");
    if(w.need==="vector")return w.cs.fullSpoken+", request return to Summit for landing";
  });
  assert.ok(s.heard.some(q=>q.key==="departure.unableVector"));
  assert.equal(w.radar.heading,w.frame.hdg);
  const id=w.fleet[1].id;
  s.until(()=>flight.traffic.get(id)?.phase==="outbound");
  const interval=()=> (flight.traffic.get(id).p.u-w.own.p.u)/w.frame.nm;
  const initial=interval();
  assert.ok(initial>1);
  for(let i=0;i<48;i++){
    s.advance(1);
    assert.ok(interval()>initial-.05,"Departure overtook student on amended heading");
  }
}
// Summit 23L, seed 54. The on-course turn after a slow repeat used to
// pass through a Mooney's orbit at the six-mile reporting point. Exercise
// the actual delayed turn as well as the geometry at every towered field.
for(const rate of [.8,.9,1,1.1]){
  const s=pilot({field:"KSQX",mission:"depart-ramp",wind:250,seed:54,direction:"north"});
  const {w,air,flight}=s;
  air.duration=q=>recordedSeconds(w,q,rate);
  const tick=flight.tick.bind(flight),asked=new Set();
  flight.tick=dt=>{
    tick(dt);
    if(w.own.phase!=="climb"&&w.own.phase!=="outbound")return;
    const p=w.own.p;
    for(const a of w.planes.values()){
      if(a.phase!=="arriving"||Math.abs(a.p.ft-p.ft)>170)continue;
      assert.ok(Math.hypot(a.p.u-p.u,a.p.v-p.v)>.22*w.frame.nm,"Turned through an inbound visitor");
    }
  };
  s.drive(w=>w.done&&!w.done.incomplete,(w,h)=>{
    const q=air.lastOwn;
    if(q&&q.station===w.station&&w.need!=="listen"&&!asked.has(q.instruction)){
      asked.add(q.instruction);
      return w.cs.fullSpoken+", say again slowly";
    }
    return h.example;
  },2650);
  assert.equal(flight.goalResult,"met");
}
let entryGates=0;
for(const [field,wind] of [["KSQM",140],["KSQM",320],...[50,140,230,320].map(d=>["KSQX",d])]){
  for(const seed of [0,7]){
    const {world:w}=new Flight({field,wind,mission:"departure",seed});
    const {frame:f,own,traffic}=w;
    w.planes.clear();
    const gate=traffic.inboundCall(w.fleet[0]).p;
    w.planes.clear();
    own.p={...gate,u:gate.u-2*f.nm};
    own.hdg=(f.angle+90)%360;
    own.move("outbound",[{...gate,u:gate.u+4*f.nm}],60);
    let retry;
    w.after=(sec,fn)=>{if(sec===12)retry=fn;};
    const next=w.fleet[1];
    traffic.inboundCall(next);
    assert.ok(retry&&!w.planes.has(next.id),w.field.rw);
    w.now+=50;
    own.update(.1);
    retry();
    assert.equal(w.planes.get(next.id)?.phase,"arriving");
    entryGates++;
  }
}
// Liberty free flight 72. A fresh request used to put an airplane
// almost directly on top of the student at the six-mile reporting point.
// Reserve both sides, including a planned crossing and a visitor still
// visible after the previous release. Keep unrelated traffic flowing.
let transitGates=0;
for(const [field,wind] of [["KSQM",140],["KSQX",320]]){
  for(const north of [false,true])for(const mode of ["now","later","departed","low","clear"]){
    const {world:w}=new Flight({field,wind,mission:"free",start:"ramp",seed:72});
    const {frame:f,own,traffic}=w,actor=w.fleet[2];
    w.planes.clear();
    const gate=(x,ft=2500)=>f.fromField(x*f.nm,(north?-6.35:6.35)*f.nm,ft);
    if(north)traffic.visits.set(actor.id,{north,ready:0,parked:false,count:1});
    if(mode==="departed")traffic.offFrequency.set("previous",{southbound:!north,p:gate(0)});
    own.p=gate(mode==="later"?2:mode==="clear"||mode==="departed"?-2:.14,mode==="low"?2000:2500);
    own.hdg=270;
    own.move("outbound",[gate(-4,own.p.ft)],60);
    let retry;
    w.after=(sec,fn)=>{if(sec===12)retry=fn;};
    traffic.crossField(actor);
    if(mode==="low"||mode==="clear")assert.ok(!retry);
    else{
      assert.ok(retry&&!w.planes.has(actor.id),[field,north,mode].join(" "));
      w.now=48;
      own.update(.1);
      traffic.offFrequency.delete("previous");
      retry();
    }
    const a=w.planes.get(actor.id);
    assert.equal(a?.phase,"request");
    assert.equal(a.southbound,north);
    transitGates++;
  }
}

// Liberty free flight 40. The student reversed toward home after the
// transit had already crossed midfield. Exercise the real turn and the
// follow-on inbound leg, independent of the sign-off recording duration.
let releases=0;
// With the longer return at 15.6 NM the tracks stay more than 1.6 NM
// apart on the original heading. Only the first pair converges.
for(const north of [false,true])for(const [radius,delay,offset,turn] of [[12.6,40,1.17,18],[15.6,47,1.17,0],[12.6,40,3.9,0]]){
  const flight=new Flight({field:"KSQM",wind:140,mission:"free",start:"ramp",seed:40});
  const w=flight.world,{frame:f,own,traffic}=w,sign=north?-1:1,heading=north?0:180;
  w.planes.clear();
  own.p=f.fromField(sign*offset*f.nm,sign*radius*f.nm,2500);
  own.hdg=heading;
  beginReturn(w);
  for(let i=1;i<=delay*10;i++){w.now=i/10;own.update(.1);}
  const a=traffic.spawn(w.fleet[2],f.fromField(0,sign*5.75*f.nm,2500),"overhead");
  a.southbound=!north;
  a.hdg=heading;
  traffic.leave(a,false);
  assert.ok(!w.planes.has(a.id)&&flight.traffic.has(a.id));
  for(let i=1;i<=550;i++){
    const last=a.p,bearing=a.hdg;
    w.now=delay+i/10;
    own.update(.1);
    a.update(.1);
    assert.ok(Math.abs((a.hdg-bearing+540)%360-180)<1,"Abrupt turn after release");
    assert.ok(Math.hypot(a.p.u-last.u,a.p.v-last.v)<.013*f.nm,"Abrupt jump after release");
    assert.ok(Math.hypot(own.p.u-a.p.u,own.p.v-a.p.v)>1.6*f.nm,"Head-on with returning student");
    assert.equal(a.p.ft,2500);
  }
  assert.ok(!flight.traffic.has(a.id));
  assert.equal(Math.round(a.hdg)%360,heading+turn);
  releases++;
}

// Liberty free flight 213. A new vector can turn across the path of
// traffic that has already signed off. The other airplane should turn
// smoothly and should still leave the map at the original deadline.
for(const sign of [-1,1]){
  const flight=new Flight({field:"KSQM",wind:140,mission:"free",start:"ramp",seed:213});
  const w=flight.world,{frame:f,own,traffic}=w;
  const at=(x,z)=>f.fromField(x*f.nm,(z+5.75)*f.nm,2000);
  w.planes.clear();
  own.p=at(-sign*2.5,5.28);
  own.move("vectors",[at(-sign*2.5,-.72)],60);
  const a=traffic.spawn(w.fleet[1],at(0,0),"overhead");
  a.hdg=180;
  traffic.leave(a,false);
  for(let i=1;i<=550;i++){
    w.now=i/10;
    const last=a.p,bearing=a.hdg;
    own.update(.1);
    if(i===100)own.move("outbound",[at(sign*3.5,4.28)],60);
    traffic.update();
    assert.ok(Math.hypot(own.p.u-a.p.u,own.p.v-a.p.v)>.45*f.nm,"Crossed a released aircraft");
    assert.ok(Math.abs((a.hdg-bearing+540)%360-180)<1,"Abrupt turn on a new vector");
    assert.ok(Math.hypot(a.p.u-last.u,a.p.v-last.v)<.013*f.nm,"Jumped at vector change");
    assert.equal(flight.traffic.has(a.id),i<550);
    if(i===100)assert.ok(a.turnUntil>w.now);
  }
}

// Summit free flight 84. An inbound turn around the Delta crossed a
// northbound Mooney before its frequency-change readback. Vary that
// readback independently of the actual audio, mirror both courses, and
// verify that traffic on the far side doesn't delay the student.
let returns=0;
for(const field of ["KSQM","KSQX"])for(const wind of [320,140]){
  for(const seed of field==="KSQM"?[84,0]:[84])for(const release of [5,18,24.4])for(const opposite of [false,true]){
    const {world:w}=new Flight({field,wind,mission:"free",start:"ramp",seed});
    const {own,frame:f,traffic}=w;
    w.planes.clear();w.air.queue=[];w.timers=[];
    const at=(miles,heading)=>{
      const theta=heading*Math.PI/180;
      return f.fromField(f.nm*miles*Math.sin(theta),-f.nm*miles*Math.cos(theta),2500);
    };
    // The inbound 45 moves to the opposite side when Liberty assigns
    // the other strip. Put the oncoming transit in the actual turn.
    const side=(wind===320)===(f.side===-1)?0:180;
    own.place("inbound");
    own.p=at(7.27,side-28.9);
    own.hdg=side+61;
    own.trail=[own.p];
    w.entry={returning:true};
    const heading=opposite?180-side:side;
    const a=traffic.spawn(w.fleet[2],at(5.62,heading),"overhead");
    a.hdg=heading;a.southbound=heading===180;
    a.move("overhead",[at(8.6,heading)],(8.6-5.62)*9);
    returningEntry(w);
    assert.equal(own.phase,"reposition");
    const initial=own.remaining;
    traffic.update();
    if(opposite)assert.equal(own.remaining,initial);
    else assert.ok(own.remaining>initial);
    assert.ok(own.remaining<initial*1.6);
    const finish=own.until;
    let nearest=Infinity;
    for(let i=1;i<=Math.ceil(finish*10)+1&&own.phase==="reposition";i++){
      w.now=i/10;
      const prev=own.p;
      own.update(.1);
      if(w.planes.has(a.id))a.update(.1);
      traffic.update();
      if(w.now===release)traffic.leave(a,false);
      assert.ok(Math.hypot(own.p.u-prev.u,own.p.v-prev.v)<.02*f.nm);
      assert.equal(own.p.ft,2500);
      if(!a.track)continue;
      assert.equal(a.p.ft,2500);
      if(a.phase==="overhead")assert.ok(Math.abs((a.hdg-heading+540)%360-180)<.5);
      nearest=Math.min(nearest,Math.hypot(own.p.u-a.p.u,own.p.v-a.p.v)/f.nm);
    }
    assert.ok(nearest>.75,[field,wind,release,nearest].join(" "));
    assert.equal(own.phase,"approaching");
    assert.ok(Math.abs(w.now-finish)<.11);
    returns++;
  }
}

// Replay both complete departures through the first return to Tower.
for(const [seed,direction,rate] of [[40,"south",1],[72,"north",1.1]]){
  const s=pilot({field:"KSQM",wind:140,mission:"free",start:"ramp",seed,direction});
  const {w,air,flight}=s,tick=flight.tick.bind(flight);
  air.duration=q=>recordedSeconds(w,q,rate);
  flight.tick=dt=>{
    tick(dt);
    const p=w.own.p;
    for(const a of flight.traffic.values()){
      if(typeof a.southbound!=="boolean"||Math.abs(a.p.ft-p.ft)>170)continue;
      assert.ok(Math.hypot(a.p.u-p.u,a.p.v-p.v)>.25*w.frame.nm,"Intersected "+a.phase+" at "+w.now);
    }
  };
  s.drive(w=>w.visitedOutside&&w.own.phase==="approaching",(w,h)=>{
    if(w.need==="bayQuery"&&seed===72)return h.alternative;
    if(seed===40&&!w.progressive&&["bay","bayExit","via","limit","taxiLimit"].includes(w.need))
      return w.cs.fullSpoken+", request progressive taxi";
    if(w.need==="departure"){
      const request=h.alternative?.includes("closed traffic")?h.example:h.alternative||h.example;
      return request.replace(/northbound|straight out/g,direction+"bound");
    }
  });
  assert.ok(s.phases.has("returning"));
}

// At Liberty (free arrival 359), a transition approval occupied final
// while a landing clearance was due. The go-around then displaced the
// transit readback. Protect both a new request and an answer still due
// after the request. Use the real queue and holding orbit in both flows.
let transitWaits=0;
for(const north of [false,true])for(const alreadyCalled of [false,true]){
  const {world:w}=new Flight({field:"KSQM",mission:"free",start:"arrival",seed:359,wind:140});
  const {frame:f,air,own,traffic}=w,actor=w.fleet[2];
  w.planes.clear();
  air.queue=[];
  air.duration=q=>recordedSeconds(w,q,.9);
  if(north)traffic.visits.set(actor.id,{north,ready:0,parked:false,count:1});
  traffic.crossField(actor);
  const a=w.planes.get(actor.id);
  const next=limit=>{
    const until=w.now+limit;
    while(w.now<until){
      w.now+=.1;
      a.update(.1);
      if(a.phase==="request")assert.ok(f.outside(a.p));
      if(air.active&&air.remaining(air.active)<=0)air.finish(air.active.serial);
      const q=air.take();
      if(q)return q;
    }
  };
  const request=()=>{
    const q=next(3);
    assert.equal(q?.key,actor.id+(north?".toTower.fromNorth":".toTower.transit"));
    assert.ok(Math.abs(f.range(a.p)-6)<.5);
  };
  if(alreadyCalled)request();
  own.place("base");
  w.accepted=false;
  assert.equal(next(20),undefined);
  own.place("final");
  assert.equal(next(32),undefined);
  assert.equal(a.phase,"request");
  w.accepted=true;
  if(!alreadyCalled)request();
  const clearance=next(18);
  assert.equal(clearance?.key,actor.id+(north?".fromTower.enterSouth":".fromTower.enter"));
  assert.equal(next(air.duration(clearance)+2)?.key,actor.id+".toTower.enter");
  assert.equal(next(130)?.key,actor.id+".toTower.overhead");
  assert.ok(f.range(a.p)<.5);
  transitWaits++;
}
console.log({scenarios,samples,amendments:2,entryGates,transitGates,releases,returns,transitWaits});
