// Run with node tests/landing-notch.mjs. Check both the demo controller
// and fixed yoke inputs without any feedback from the demo.
import assert from "node:assert/strict";
import L from "../landing/flight.js";
import airfield from "../landing/airfield.js";
import damage from "../landing/damage.js";
import impact from "../landing/impact.js";
import replay from "../landing/replay.js";

function approach(offset, reason) {
  const f=L.initial("final",L.practice("impossible"));
  const history=[];
  for(let i=0;i<8000 && !f.ended;i++){
    L.advance(f,L.demo({...f,x:f.x-offset}),L.dt);
    replay.record(history,f);
  }
  assert.ok(f.ended);
  assert.equal(f.reason,reason);
  if(reason){
    assert.equal(L.grade(f).letter,"F");
    assert.ok(replay.events(f,history).some(e=>e.label===reason && e.time===f.time));
  }
  return {f,pose:history.at(-1)};
}

function crash({f,pose}) {
  const net=impact.build(pose,f.lightningHit,f.departure);
  const sim=impact.simulate(net,f,pose,damage.assess(f));
  assert.ok(sim.follow.every(Number.isFinite));
  return sim;
}

const center=approach(0,"").f;
assert.equal(center.env.length,1370);
assert.equal(center.speed,0);
assert.equal(L.grade(center).letter,"A+");
assert.equal(damage.assess(center),null);
assert.equal(center.bounces,0);
// Measure to the actual broken edge. A nominal runway length ignores
// the right main approaching the diagonal cut before the nose reaches it.
const remaining=Math.min(...["nose","right"].map(key=>{
  const wheel=L.tire(center,key);
  return L.endRim(wheel.x)-wheel.s;
}));
assert.ok(remaining>15 && remaining<30, "Keep a small margin for a precision stop");

// One phone-sized drag (160 px control, 88 px travel). Each row gives the
// start time and target displacement in whole pixels. Move over 150 ms
// and hold until the next change. Compare releasing at touchdown with
// maintaining light back pressure for the first few seconds of rollout.
const drag=[
  [0,44,11],[1.5,-17,11],[5,8,11],[10,8,0],[17,49,0],[19.5,-14,6],
  [21,42,6],[23.5,-16,31],[25.5,16,42],[27,16,48],[27.5,0,31]
];
for(const hz of [30,60])for(const release of [27.5,31]){
  const f=L.initial("final",L.practice("impossible"));
  const ticks=Math.round(1/(hz*L.dt));
  let index=0;
  for(let frame=0;frame<60*hz && !f.ended;frame++){
    const t=frame/hz;
    if(index+1<drag.length && t>=drag[index+1][0])index++;
    const [start,x,y]=drag[index];
    const [,prevX,prevY]=drag[index-1] || [0,0,0];
    const fraction=Math.min(1,(t+1/hz-start)/.15);
    const dx=Math.round(prevX+(x-prevX)*fraction);
    const dy=Math.round(prevY+(y-prevY)*fraction);
    const input=t>=release ? {turn:0,pull:0} : L.yoke(dx,dy,88);
    for(let tick=0;tick<ticks;tick++)L.advance(f,input,L.dt);
  }
  assert.ok(f.ended);
  if(release===27.5)assert.equal(f.reason,"Overrun");
  else assert.ok(!f.reason && f.speed===0 && L.score(f)>=500);
}

// No flat continuation past the end. A wheel on the right loses ground
// first, and the hillside beside the left shoulder is still there.
const end=center.env.length;
assert.ok(center.env.trees.every(t=>t.s+t.r<end));
assert.ok(L.endRim(4)<L.endRim(0) && L.endRim(0)<L.endRim(-4));
assert.equal(L.downslope(end,-12),0);
for(let x=-10;x<=10;x+=.25){
  const station=L.endRim(x);
  assert.ok(Math.abs(L.rim(station)-x)<1e-7);
  assert.equal(L.downslope(station-.1,x),0);
  assert.ok(L.downslope(end+2,x)<0);
}
for(const {points} of center.env.fractures){
  for(const [x,s] of points)assert.ok(x<=L.rim(s)+1e-6);
}
for(const s of [750,825]){
  const lamp=airfield.shelfLights.find(l=>l.s===s && l.x<0);
  assert.equal(lamp.state,"fallen");
  assert.equal(airfield.power(lamp,4,false),0);
  assert.ok(center.env.wreck.trail.some(mark=>mark.points.some(
    p=>p[1]===s && Math.abs(p[0]-lamp.x)<.5)));
}

// Play the same inputs on a fresh field. Feedback from the demo controller
// could otherwise hide a change in weather or trajectory between attempts.
const firstRun=L.initial("final",L.practice("impossible"));
const retry=L.initial("final",L.practice("impossible"));
let traveled=0,heave=0;
for(let n=0;n<8000 && !firstRun.ended;n++){
  const input=L.demo(firstRun);
  L.advance(firstRun,input,L.dt);
  L.advance(retry,input,L.dt);
  assert.deepEqual(retry.wind,firstRun.wind);
  assert.ok(firstRun.wind.cross<=0 && firstRun.wind.roll<=0);
  assert.equal(retry.x,firstRun.x);
  assert.equal(retry.s,firstRun.s);
  assert.equal(retry.h,firstRun.h);
  assert.equal(retry.suspensionRate,firstRun.suspensionRate);
  if(firstRun.contact && firstRun.s>905 && firstRun.speed>4){
    heave+=firstRun.suspensionRate**2;
    traveled++;
  }
}
assert.ok(firstRun.ended && retry.ended);
assert.equal(L.score(retry),L.score(firstRun));
// The old surface measured 0.33 ft/s RMS here. The gear should work
// harder without turning every little skip into a scored bounce.
assert.ok(Math.sqrt(heave/traveled)>.45);

// Two exposed sections on final, separated by a sheltered stretch.
const crossAt=s=>L.wind("final",s,22,30,center.env).cross/L.KNOT;
assert.ok(crossAt(-394)<-10 && crossAt(-5)<-10);
assert.ok(crossAt(-174)>-7 && crossAt(-174)<0);
// Early and late arrivals encounter different eddies. The gap between
// gusts must never apply a roll impulse from the opposite direction.
for(let t=12;t<35;t+=.25){
  for(const s of [-394,-174,-5]){
    const w=L.wind("final",s,t,30,center.env);
    assert.ok(w.cross<0 && w.roll<=0);
  }
}
assert.ok(L.wetness(650)>L.wetness(875) && L.wetness(930)===0);

function touchdown(flareScale){
  const f=L.initial("final",L.practice("impossible"));
  for(let n=0;n<6000 && !f.contact && !f.ended;n++){
    const input=L.demo(f);
    if(f.roundout!==null)input.pull*=flareScale;
    L.advance(f,input,L.dt);
  }
  assert.ok(f.contact);
  return f;
}

// Identical touchdown. The yoke still controls bank, but moving it
// sideways on the pavement must not steer the nose like a car.
const mains=touchdown(1);
for(const turn of [-1,1]){
  const f=structuredClone(mains);
  for(let i=0;i<120;i++)L.advance(f,{turn,pull:.2},L.dt);
  assert.ok(f.contact && !f.ended && turn*f.bank>1);
  assert.ok(Math.abs(f.yaw)<.1);
}
// A well placed landing can stop even after releasing the yoke. Float
// past the wreck or pull back into a bounce and the cliff is still in play.
const long=touchdown(1.04);
assert.ok(long.s>mains.s+150);
for(const [start,pull,stops] of [[mains,0,true],[mains,.2,true],[mains,.45,false],[long,0,false]]){
  const f=structuredClone(start);
  const history=[];
  for(let i=0;i<2500 && !f.ended;i++){
    L.advance(f,{turn:0,pull},L.dt);
    replay.record(history,f);
  }
  assert.ok(f.ended);
  if(stops){
    assert.ok(f.speed===0 && L.score(f)>=500 && !f.departure);
    continue;
  }
  assert.equal(f.reason,"Overrun");
  assert.ok(f.departure.end && !f.treeHit && !f.excursion);
  const right=L.tire(f,"right"),left=L.tire(f,"left");
  assert.ok(right.x>L.rim(right.s) && left.x<L.rim(left.s));
  const fall=crash({f,pose:history.at(-1)});
  assert.ok(fall.follow.at(-2)<-30 && fall.follow.at(-1)>10);
  assert.ok(fall.bursts.some(b=>b.soil));
  assert.ok(fall.report.tears.length>0);
}

const left=approach(-3,"Wreck strike");
assert.equal(left.f.wreckHit.part,"left");
assert.ok(left.f.wreckHit.x>-10 && left.f.wreckHit.x<0);
assert.ok(crash(left).events.some(e=>e.kind==="wreck"));

// Isolate a late drift after clearing the first wreck. The low tail of
// the second airplane should block the left tire in flight and replay.
const late=structuredClone(long);
while(late.s<1300 && !late.ended && late.time<65)L.advance(late,L.demo(late),L.dt);
assert.ok(late.contact && !late.ended);
late.x=-4;
const lateHistory=[];
for(let n=0;n<900 && !late.ended;n++){
  L.advance(late,L.demo(late),L.dt);
  replay.record(lateHistory,late);
}
assert.equal(late.reason,"Wreck strike");
assert.equal(late.wreckHit.part,"left");
assert.ok(late.wreckHit.s>1330 && late.wreckHit.s<end);
assert.ok(crash({f:late,pose:lateHistory.at(-1)}).events.some(e=>e.kind==="wreck"));

const right=approach(3,"Right gear collapse");
const hit=right.f.fracture;
assert.ok(hit.time>right.f.contact.time);
assert.equal(hit.edge,L.fractureEdge(right.f.env,hit.s));
assert.ok(hit.x>=hit.edge && hit.x<=L.rim(hit.s));
const fall=crash(right);
const first=fall.events.find(e=>e.kind==="tear");
assert.equal(first.part,"Right main mount");
assert.ok(first.time>0 && first.time<.5);
assert.ok(fall.follow.at(-2)<-30);

// A tire touching down directly on a slab should catch on the first frame.
const wide=approach(5,"Right gear collapse").f;
assert.equal(wide.fracture.time,wide.contact.time);

// Crossing above the obstruction is safe.
const over=L.initial("flare",L.practice("impossible"));
Object.assign(over,{s:812,x:-3,h:15});
for(let n=0;n<60;n++)L.advance(over,{turn:0,pull:0},L.dt);
assert.ok(over.s>851 && !over.ended && !over.wreckHit);

// At a slow roll the same pavement can be ridden over without a collapse.
const slow=L.initial("flare",L.practice("impossible"));
Object.assign(slow,{s:812,x:2.6,speed:12*L.KNOT,sideSpeed:0,time:3,axle:-.07,h:0,
  pitch:L.REST_PITCH,contact:{time:1,first:["right"],sink:145,pitch:4,bank:1},idle:true,power:0});
slow.impacts.push(slow.contact);
for(const leg of Object.values(slow.wheels))Object.assign(leg,{down:true,touched:true,flex:.07});
for(let n=0;n<100;n++)L.advance(slow,{turn:0,pull:0},L.dt);
const tire=L.tire(slow,"right");
assert.ok(tire.x>L.fractureEdge(slow.env,tire.s) && !slow.ended && !slow.fracture);
console.log("The Notch: gusts, timed yoke inputs, rollout, lights, overrun, wreck, slab, fall and overflight passed.");
