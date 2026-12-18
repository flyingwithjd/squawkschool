// Run with node tests/landing-notch.mjs. Check both the demo controller
// and fixed yoke inputs without any feedback from the demo.
import assert from "node:assert/strict";
import L from "../landing/flight.js";
import airfield from "../landing/airfield.js";
import damage from "../landing/damage.js";
import impact from "../landing/impact.js";
import replay from "../landing/replay.js";
import flightLog from "../landing/sessions.js";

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

function crash({f,pose},net=impact.build(pose,f.lightningHit,f.departure)) {
  const sim=impact.simulate(net,f,pose,damage.assess(f));
  assert.ok(sim.follow.every(Number.isFinite));
  return sim;
}

const center=approach(0,"").f;
assert.equal(center.env.length,1360);
assert.equal(center.env.width,20);
assert.equal(center.speed,0);
assert.equal(L.grade(center).letter,"A+");
assert.equal(damage.assess(center),null);
assert.equal(center.bounces,0);
// Measure to the first tire to run out of pavement on the irregular slab.
const remaining=Math.min(...["nose","left","right"].map(key=>{
  const wheel=L.tire(center,key);
  return L.endPanel.reach(wheel.x)-wheel.s;
}));
assert.ok(remaining>20 && remaining<21, "Keep a small margin for a precision stop");

// Reproduce the right-main landing at the washout. The wing drops below
// runway elevation as the strut compresses, with only air underneath it.
function bankedLanding(bank,{x=1,s=301.3,speed=50,rollRate=0,sink=150}={}){
  const f=L.initial("final",center.env);
  Object.assign(f,{s,x,pitch:5.3,bank:bank-rollRate*L.dt,rollRate,time:15.05,
    speed:speed*L.KNOT,idle:true,power:0,turn:Math.sign(rollRate),vz:-sink/60});
  f.h=L.firstHeight(f)+.003;
  f.wind=L.wind(f.start,f.s,f.time,f.h,f.env,f.x);
  f.gamma=Math.asin((f.vz-f.wind.up)/f.speed);
  for(let i=0;i<3&&!f.ended;i++)L.advance(f,{turn:Math.sign(rollRate),pull:.175},L.dt);
  assert.ok(f.contact);
  return f;
}
const dipping=bankedLanding(24.7,{speed:63.9,rollRate:20,sink:110});
assert.deepEqual(dipping.contact.first,["right"]);
assert.equal(Math.round(dipping.contact.s),302);
assert.equal(Math.round(dipping.contact.sink),158);
for(let i=3;i<130&&!dipping.ended;i++)L.advance(dipping,{turn:-1,pull:.175},L.dt);
assert.ok(!dipping.ended && !dipping.strike && dipping.s>400 && Math.abs(dipping.bank)<5);

// Same bank toward solid dirt must still hit. A tip past the edge can
// also leave part of the underside in contact with the pavement.
assert.equal(bankedLanding(-27).reason,"Wing strike");
assert.equal(bankedLanding(34,{s:244,x:-7.5}).reason,"Wing strike");
assert.equal(bankedLanding(34,{s:244,x:-2}).reason,"");
const saved=bankedLanding(27), overDirt=bankedLanding(-19,{x:4});
for(const f of [saved,overDirt]){
  for(let i=0;i<4000&&!f.ended;i++)L.advance(f,L.demo(f),L.dt);
  assert.ok(f.ended && !f.reason && !f.speed);
  assert.equal(damage.assess(f),null);
}
assert.equal(L.grade(saved).letter,"D-");
assert.equal(L.grade(overDirt).letter,"F");

// One phone-sized drag (160 px control, 88 px travel). Each row gives the
// start time and target displacement in whole pixels. Move over 150 ms
// and hold until the next change. Vary how long the pilot maintains
// light back pressure through rollout.
const drag=[
  [0,44,11],[1.5,-17,11],[5,8,11],[10,8,0],[17,49,0],[19.5,-14,6],
  [21,42,6],[23.5,-16,31],[25.5,16,42],[27,16,48],[27.5,0,36]
];
for(const hz of [30,60])for(const release of [28.5,28.7,33,35]){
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
  const nose=L.tire(f,"nose"),spare=L.endPanel.reach(nose.x)-nose.s;
  // Two tenths of a second on the same drag separate a nose overrun
  // from stopping on the slab with less than a foot left.
  if(release===28.5){
    assert.ok(f.ended && f.reason==="Overrun" && spare<=0 && spare>-.1);
    assert.equal(flightLog().finishNight(f,L.score(f),false),false);
    continue;
  }
  assert.ok(f.ended && !f.reason && f.speed===0 && L.score(f)>=500);
  if(release===28.7)assert.ok(spare>0 && spare<1);
  else assert.ok(spare>10);
  for(const key of ["left","right","nose"]){
    const wheel=L.tire(f,key);
    assert.equal(L.endPanel.contains(wheel.s,wheel.x),release===28.7);
    assert.ok(f.wheels[key].down);
  }
}

// The same detachable piece supports all three tires on a close stop.
const end=center.env.length, panel=L.endPanel;
assert.ok(panel.end>end+6 && panel.end<end+6.5);
// The fracture runs forward to the left. Rock supports the heel of the
// panel, while its forward lip hangs well above the mountainside.
assert.ok(L.endRim(-2.5)-L.endRim(1.8)>1.3);
assert.equal(L.downslope(L.endRim(0)+.25,0),-panel.thickness);
assert.ok(L.downslope(panel.end-.5,0)<-8);
// The lip continues left from the nosewheel to the shoulder. There is
// rock under the left corner, with open air under the right overhang.
for(let x=-10;x<=0;x+=.25){
  assert.ok(panel.reach(x)>end+5.5);
  assert.ok(L.endRim(x)>=end+5.5 || panel.contains(end+5.5,x));
}
assert.ok(L.endRim(-9)>end+4);
assert.equal(L.downslope(end+4,-8),-panel.thickness);
assert.ok(panel.reach(4)<end+3);
// Even after release the slab's four ground contacts must lie on it.
for(const x of [-panel.halfWidth,panel.halfWidth])
  for(const s of [-panel.halfLength,panel.halfLength])
    assert.ok(panel.contains(panel.center[1]+s,panel.center[0]+x));
const slabMesh=airfield.endSlab();
assert.deepEqual(slabMesh.rim.slice(0,slabMesh.tear.length),slabMesh.tear);
assert.ok(slabMesh.tear.some(([,s],i,line)=>i && s>line[i-1][1]+.2));
for(const faces of [slabMesh.rock,slabMesh.lid,slabMesh.fixed,slabMesh.rift])
  assert.ok(faces.length && faces.every(face=>face.points.flat().every(Number.isFinite)));
for(const x of [-1.5,0,1.5]){
  const joint=L.endRim(x),tip=panel.reach(x);
  assert.ok(tip>end+6 && tip<=panel.end);
  // All three tires only fit together in the final foot or so.
  const lastMain=Math.max(L.endRim(x-4.1),L.endRim(x+4.1));
  const room=tip-lastMain-L.wheelbase;
  assert.ok(room>.5 && room<1.5);
  for(const side of [-4.1,4.1]){
    assert.ok(panel.contains(tip-L.wheelbase,x+side));
    assert.ok(L.downslope(tip-L.wheelbase,x+side)<-5);
  }
  assert.ok(!panel.contains(joint-.1,x) && !panel.contains(tip+.1,x));
  for(const s of [joint+1,tip-.1]){
    assert.ok(panel.contains(s,x));
    assert.equal(L.relief(center.env,s,x),panel.height(s,x));
  }
  assert.ok(panel.height(joint+panel.crest,x)>.1 && panel.height(tip-.1,x)<.1);
}
assert.ok(center.env.trees.every(t=>t.s+t.r<end));
assert.ok(L.endRim(4)<L.endRim(0) && L.endRim(0)<L.endRim(-4));
assert.equal(L.downslope(end,-12),0);
// The visible shelves and the contact surface agree along the strip,
// including between survey rows. The deepest falls vary by station.
const drops=[];
for(let s=0;s<end;s+=4){
  const row=L.cliffSection(s), rim=L.rim(s);
  for(let j=1;j<row.length;j++){
    const [out,drop]=row[j];
    assert.ok(out>row[j-1][0]);
    if(out>=19)assert.ok(Math.abs(L.downslope(s,rim+out)+drop)<1e-6);
  }
  drops.push(row[2][1]-row[1][1]);
  assert.equal(L.downslope(s,rim+210),-172);
}
assert.ok(Math.max(...drops)>35 && Math.min(...drops)<20);
for(let x=-10;x<=10;x+=.25){
  const station=L.endRim(x);
  assert.ok(Math.abs(L.rim(station)-x)<1e-7);
  assert.equal(L.downslope(station-.1,x),0);
  assert.ok(L.downslope(panel.end,x)<0);
}
for(const {points} of center.env.fractures){
  for(const [x,s] of points)assert.ok(x<=L.rim(s)+1e-6);
}
// Original runway center, halfway between the old edges at -10 and +18.
const paint=airfield.markings(center.env.width,end,center.env);
const faded=paint.filter(m=>m.kind==="oldCenter").flatMap(m=>m.points);
assert.ok(faded.length && faded.every(([x,s])=>Math.abs(x-4)<.61 && x<L.rim(s)));
assert.ok(!airfield.markings(30,2200,L.practice("hard")).some(m=>m.kind==="oldCenter"));
// Only two pieces of the old pavement protrude above the road. The
// painted leading edge and the collider must agree at both corners.
const {seams,slabLips}=center.env;
assert.equal(slabLips.length,2);
assert.equal(seams.length,slabLips.length);
assert.ok(slabLips[1].s-slabLips[0].s>100);
assert.ok(slabLips[1].width>slabLips[0].width*2);
for(const [i,{a,b,ridge,panels}] of seams.entries()){
  const slab=slabLips[i];
  assert.deepEqual(ridge[0],[slab.x,slab.s,slab.h]);
  const vertices=panels.flatMap(face=>face.points);
  assert.ok(vertices.some(([x,s,h])=>x===slab.x+slab.width && s===slab.s+slab.width*slab.skew
    && h===L.slabHeight(slab,1,0)));
  for(const [x,s,h] of vertices)assert.ok(x<=L.rim(s) && h>=0 && h<=slab.h);
  assert.ok(a[1]<b[1]);
  for(const [x,s,h] of ridge){
    assert.ok(h>=0 && x<=L.rim(s));
    assert.ok(x>=L.fractureEdge(center.env,s)-1e-6);
  }
}
for(const s of [675,750,825]){
  const lamp=airfield.shelfLights.find(l=>l.s===s && l.x<0);
  assert.equal(lamp.state,"fallen");
  assert.ok(lamp.struck && lamp.shards.length>0);
  assert.equal(airfield.power(lamp,4,false),0);
  assert.ok(center.env.wreck.trail.some(({points})=>{
    const crossing=points.filter(([,z])=>z===s);
    return crossing.some(([x])=>x<lamp.x) && crossing.some(([x])=>x>lamp.x)
      && points.some(([x,z])=>z<s && x>lamp.x) && points.some(([x,z])=>z>s && x<lamp.x);
  }),`Skid should pass through the light at ${s} ft`);
}

// The last airplane clipped the torn wing. Follow its two tire marks
// past the first bounce and out toward the wreck on the left shoulder.
const skids=center.env.wreck.trail.filter(m=>m.start>=832 && m.s-m.start>15);
const atStation=s=>skids.filter(m=>m.start<s && m.s>s)
  .flatMap(m=>m.points.filter(([,z])=>Math.abs(z-s)<3).map(([x])=>x));
const skipped=atStation(864), paired=atStation(1036), exit=atStation(1347);
assert.ok(skipped.length && skipped.every(x=>x>0));
assert.ok(paired.some(x=>x< -4) && paired.some(x=>x>2));
assert.ok(exit.length && exit.every(x=>x< -10));
assert.ok(skids.every(m=>m.points.every(([x,s])=>x<=L.rim(s))));

// The old light row sits lower than the remaining road. Keep its sockets
// on actual concrete even where the breaks taper away near the ends.
const oldRow=airfield.shelfLights.filter(l=>l.x>0);
assert.ok(oldRow.some(l=>l.state==="fault"));
for(const {x,s,base} of oldRow){
  const slab=L.slabs.find(([start,end])=>s>=start && s<end);
  assert.ok(slab && x>center.env.width/2 && x<=L.slabEdge(slab,s));
  assert.equal(base[2],L.downslope(s,x));
  assert.ok(base[2]<0);
}
// The exposed slab stays above a recessed hillside. Its top must meet
// the modeled tire boundary, including the short section at the end.
let lastStation=L.endLip.at(-1)[1];
for(const {near,far,faces} of airfield.deckEdge()){
  assert.equal(far.top[1],lastStation);
  assert.ok(near.top[1]<lastStation);
  lastStation=near.top[1];
  for(const {top,bottom,root,rock} of [near,far]){
    assert.deepEqual(top,[L.rim(top[1]),top[1],0]);
    assert.equal(bottom[0],top[0]);
    assert.ok(bottom[2]<-.9 && bottom[2]>-1.4);
    assert.ok(root[0]<top[0]-1 && rock[2]<root[2]);
  }
  for(const face of faces)for(const point of face.points)assert.ok(point.every(Number.isFinite));
}
assert.equal(lastStation,0);
for(const panel of airfield.brokenConcrete()){
  for(const face of panel.faces)for(const point of face.points){
    const [x,s,y]=point;
    // The center stretch now has up to .95 ft of additional crossfall
    // per foot of failed pavement. Keep checking for cliff-face spikes.
    const tilt=s>=500 && s<=1350?.95*Math.max(0,x-L.rim(s)):0;
    assert.ok(point.every(Number.isFinite) && y<=0 && y+tilt>-6);
  }
}

// Play the same inputs on a fresh field. Feedback from the demo controller
// could otherwise hide a change in weather or trajectory between attempts.
const firstRun=L.initial("final",L.practice("impossible"));
const retry=L.initial("final",L.practice("impossible"));
let traveled=0,heave=0;
let firstPeak=0,secondPeak=0,secondRise=0,secondRoll=0;
for(let n=0;n<8000 && !firstRun.ended;n++){
  const input=L.demo(firstRun);
  const previousCross=firstRun.wind.cross;
  L.advance(firstRun,input,L.dt);
  L.advance(retry,input,L.dt);
  assert.deepEqual(retry.wind,firstRun.wind);
  assert.ok(firstRun.wind.cross<=0 && firstRun.wind.roll<=0);
  assert.equal(retry.x,firstRun.x);
  assert.equal(retry.s,firstRun.s);
  assert.equal(retry.h,firstRun.h);
  assert.equal(retry.suspensionRate,firstRun.suspensionRate);
  if(firstRun.s>=-560 && firstRun.s<=155){
    const {cross,roll}=firstRun.wind;
    if(firstRun.s< -174)firstPeak=Math.max(firstPeak,-cross/L.KNOT);
    else{
      secondPeak=Math.max(secondPeak,-cross/L.KNOT);
      secondRise=Math.max(secondRise,(previousCross-cross)/L.KNOT/L.dt);
      secondRoll=Math.max(secondRoll,-roll);
    }
  }
  if(firstRun.contact && firstRun.s>905 && firstRun.speed>4){
    heave+=firstRun.suspensionRate**2;
    traveled++;
  }
}
assert.ok(firstRun.ended && retry.ended);
assert.equal(L.score(retry),L.score(firstRun));
// Keep the first gust strong. The second used to reach 11.48 kt
// at 6.48 kt/s and apply a peak roll input of 12.47.
assert.ok(firstPeak>13 && firstPeak<14);
assert.ok(secondPeak>10 && secondPeak<11.2 && secondRise<6 && secondRoll<12);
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
// A nose overrun starts the fall. Only contact with the airframe
// releases the slab. A high, fast bounce can clear it altogether.
const long=touchdown(1.04),fast=touchdown(1.15);
assert.ok(long.s>mains.s+150);
for(const [start,pull,stops,strike] of [[mains,0,true],[mains,.2,true],[mains,-.01,true],[mains,-.018,true],
  [mains,-.025,true],[mains,-.05,true],[mains,-.095,true],
  [mains,-.096,false,"Belly"],[mains,-.1,false,"Belly"],[mains,.45,false,"Tail"],
  [long,0,false,"Tail"],[fast,0,false,null],[fast,1,false,"Tail"]]){
  const f=structuredClone(start);
  const history=[];
  for(let i=0;i<2500 && !f.ended;i++){
    L.advance(f,{turn:0,pull},L.dt);
    replay.record(history,f);
  }
  assert.ok(f.ended);
  const right=L.tire(f,"right"),left=L.tire(f,"left"),nose=L.tire(f,"nose");
  assert.equal(flightLog().finishNight(f,L.score(f),false),stops);
  for(const main of [left,right]){
    assert.ok(main.x<=L.rim(main.s) || panel.contains(main.s,main.x));
    if(!stops || pull===-.095)assert.ok(panel.contains(main.s,main.x));
  }
  if(stops){
    assert.ok(f.speed===0 && L.score(f)>=500 && !f.departure);
    assert.ok(f.wheels.left.down && f.wheels.nose.down && f.wheels.right.down && f.settledTime>=1);
    if(pull===-.095){
      assert.ok(panel.contains(nose.s,nose.x));
      assert.ok(Math.abs(f.bank)<1 && Math.abs(f.rollRate)<1);
      assert.equal(L.grade(f).title,'Stopped on the last slab');
      assert.ok(panel.reach(nose.x)-nose.s<.5);
      assert.equal(damage.assess(f),null);
      const tipped=structuredClone(f);
      tipped.wheels.right.down=false;
      assert.equal(flightLog().finishNight(tipped,L.score(f),false),false);
      // Even a stale all-wheels-down sample must fail on the step a
      // main passes the broken shoulder while the nose is still supported.
      const drifting=structuredClone(f);
      Object.assign(drifting,{s:f.s-1,x:1.85,ended:false,sideSpeed:0});
      const front=L.tire(drifting,"nose"),outboard=L.tire(drifting,"right");
      assert.ok(panel.contains(front.s,front.x) && outboard.x>L.rim(outboard.s));
      assert.ok(!panel.contains(outboard.s,outboard.x));
      L.advance(drifting,{turn:0,pull:0},L.dt);
      assert.equal(drifting.reason,"Overrun");
      assert.ok(!drifting.departure.panel);
      assert.equal(L.report(drifting).failure.letter,"F");
      assert.equal(flightLog().finishNight(drifting,L.score(f),false),false);
    }
    continue;
  }
  assert.equal(f.reason,"Overrun");
  assert.equal(damage.assess(f).label,"Overrun");
  // The faster of these two runs has the nose high enough to clip
  // the lip with the tail. Speed alone cannot predict the break.
  if(start===fast)assert.ok(pull===1 ? f.speed>30*L.KNOT : f.speed<30*L.KNOT);
  assert.ok(f.departure.end && f.departure.panel && !f.treeHit && !f.excursion);
  assert.ok(nose.s>=panel.reach(nose.x));
  assert.equal(L.report(f).failure.letter,"F");
  const pose=history.at(-1),net=impact.build(pose,f.lightningHit,f.departure);
  const fall=crash({f,pose},net);
  const releases=fall.events.filter(e=>e.kind==="release");
  assert.equal(fall.report.panelStrike,strike);
  if(strike){
    assert.equal(releases.length,1);
    const {time,s,x}=releases[0];
    assert.ok(time>0 && time===fall.report.panelRelease && panel.contains(s,x));
    assert.equal(releases[0].strike,strike==="Tail"?"Tail boom":"Cabin");
    if(strike==="Tail"){
      // Check the physics frame before the tail catches. The entire
      // contact patch of both mains must already be past the tip.
      const frame=Math.ceil(time*fall.hz)-1;
      for(const leg of [net.gear[0],net.gear[2]])for(const node of leg.rings[0].ids){
        const station=pose.s+fall.follow[3*frame]+fall.track[fall.P*frame+3*node]/256;
        assert.ok(station>panel.end);
      }
    }
    assert.equal(fall.panelTrack.length,(fall.frames+1)*12);
    assert.ok(fall.panelTrack.every(Number.isFinite));
    const lastPose=fall.panelTrack.subarray(-12);
    assert.ok(lastPose[2]<-2,"Concrete should fall below the runway");
  }else{
    assert.ok(f.speed>15*L.KNOT);
    assert.equal(releases.length,0);
    assert.equal(fall.report.panelRelease,null);
    assert.ok(!fall.panelTrack);
  }
  assert.ok(fall.follow.at(-2)<-30 && fall.follow.at(-1)>10);
  assert.ok(fall.bursts.some(b=>b.soil));
  assert.ok(fall.report.tears.length>0);
}

const left=approach(-3,"Wreck strike");
assert.equal(left.f.wreckHit.part,"left");
assert.ok(left.f.wreckHit.x>-10 && left.f.wreckHit.x<0);
assert.ok(crash(left).events.some(e=>e.kind==="wreck"));

// Same rollout past the folded wing. The right main is loaded in both
// cases. Lifting the left tire a couple more inches clears the metal.
for(const turn of [1,.8]){
  const f=L.initial("final",L.practice("impossible"));
  while(!f.ended && f.s<850){
    const input=L.demo({...f,x:f.x+5.8});
    if(f.s>=620)input.turn=turn;
    L.advance(f,input,L.dt);
  }
  if(turn===1){
    assert.ok(f.s>=850 && !f.ended && !f.wreckHit);
  }else{
    assert.equal(f.reason,"Wreck strike");
    const hit=f.wreckHit;
    assert.equal(hit.part,"left");
    assert.equal(hit.station,832);
    // Pin the visible sloping edge, not the 1.54 ft high corner of its box.
    assert.ok(hit.x< -8.8 && hit.x> -9.2 && hit.h>1 && hit.h<1.15);
    assert.ok(hit.s>830.1 && hit.s<830.4);
  }
}

// A low nosewheel clears the sloping roof of the threshold wreck.
const glancing=L.initial("final",L.practice("impossible"));
while(!glancing.ended && glancing.s<230){
  const input=L.demo(glancing);
  if(glancing.s>=-50)input.pull=-.1;
  L.advance(glancing,input,L.dt);
}
assert.ok(glancing.s>=230 && !glancing.wreckHit);

// Isolate a late drift after clearing the skid marks. The low tail of
// the last airplane should block the left tire in flight and replay.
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
const slab=right.f.env.seams.find(({a,b})=>a[1]<=hit.s && hit.s<=b[1]);
assert.ok(slab.ridge.some(p=>p[2]>.5));
assert.match(damage.assess(right.f).label,/raised concrete/i);
assert.match(L.grade(right.f).text,/old runway center/i);
assert.ok(hit.time>right.f.contact.time);
assert.equal(hit.edge,L.fractureEdge(right.f.env,hit.s));
assert.ok(hit.x>=hit.edge && hit.x<=L.rim(hit.s));
const net=impact.build(right.pose,null,right.f.departure);
const fall=crash(right,net);
const contact=fall.events.find(e=>e.kind==="slab");
assert.equal(contact.part,"Right main");
assert.ok(contact.time<=1/fall.hz);
const first=fall.events.find(e=>e.kind==="tear");
assert.equal(first.part,"Right main mount");
assert.ok(first.time>contact.time && first.time<.5);
// Compare the hub to its own mount, before any replay camera motion.
// The fixed obstacle should load the leg before the bolts give way.
const [hub,,mount]=net.gear[2].rings;
const forward=(ring,n)=>ring.ids.reduce((sum,i)=>sum+fall.track[n*fall.P+3*i],0)/(256*ring.ids.length);
const trailing=n=>forward(mount,n)-forward(hub,n);
const bent=Math.floor((first.time-.001)*fall.hz);
assert.ok(bent>=2 && trailing(bent)>trailing(0)+1.4);
assert.ok(trailing(1)>trailing(0)+.8);
// Measure separation after the mount tears. The first contact is now
// tied to the actual tire surface and can occur between physics ticks.
const later=Math.round((first.time+.4)*fall.hz);
assert.ok(forward(hub,later)<forward(net.mid,later)-4);
assert.ok(fall.follow.at(-2)<-30);

// The event label alone cannot apply a force or break a mount.
const flat=crash({...right,f:{...right.f,env:{...right.f.env,slabLips:[]}}});
assert.ok(!flat.events.some(e=>e.time<.5 && (e.kind==="slab" || e.part==="Right main mount")));

// Here the tire touches pavement just before reaching the raised face.
const wide=approach(5,"Right gear collapse").f;
assert.ok(wide.fracture.time>wide.contact.time && wide.fracture.time-wide.contact.time<=L.dt+1e-6);

// The right tire can strike either slab with no weight on the strut.
// Sweep actual approaches through the front face and over its top.
function passSlab(offset,turn,onset,flare=1){
  const f=L.initial("final",L.practice("impossible")),history=[];
  const lip=f.env.slabLips[turn==null?0:1];
  const beyond=lip.s+lip.length+lip.skew*lip.width+2;
  while(!f.ended && f.s<beyond){
    const input=L.demo({...f,x:f.x-offset});
    if(f.roundout!=null && !f.contact)input.pull*=flare;
    if(turn!=null && f.s>=onset)input.turn=turn;
    L.advance(f,input,L.dt);
    replay.record(history,f);
  }
  if(f.fracture){
    assert.equal(f.reason,"Right gear collapse");
    assert.equal(f.fracture.lip,lip);
    assert.equal(f.wheels.right.down,false);
    const {x,s,h}=f.fracture,dx=x-lip.x;
    assert.ok(dx>=-1e-6 && dx<=lip.width+1e-6);
    // The contact search bisects a one-inch interval eight times.
    assert.ok(Math.abs(s-lip.s-dx*lip.skew)<.0004);
    assert.ok(h>0 && h<=L.slabHeight(lip,dx/lip.width,0)+1e-5);
  }else assert.ok(!f.ended && f.s>=beyond);
  return {f,pose:history.at(-1)};
}
// The right main skips down the runway a fraction of an inch above it.
const skip=passSlab(3,0,620);
assert.ok(skip.f.contact && skip.f.fracture);
const skippedImpact=crash(skip);
assert.ok(skippedImpact.events.some(e=>e.kind==="slab" && e.part==="Right main"));
assert.ok(skippedImpact.events.some(e=>e.kind==="tear" && e.part==="Right main mount" && e.time<.55));
// Just under an inch of overlap vs just over half an inch of clearance.
assert.ok(passSlab(3.5,-.60,660).f.fracture);
assert.ok(!passSlab(3.5,-.65,660).f.fracture);
// Clear the narrow lip or hit it before the first runway touchdown.
const airborne=passSlab(4.5,null,null,1.02);
assert.ok(airborne.f.fracture && !airborne.f.contact && !airborne.f.impacts.length);
assert.equal(L.report(airborne.f).failure.letter,"F");
assert.ok(crash(airborne).events.some(e=>e.kind==="slab" && e.part==="Right main"));
assert.ok(!passSlab(4.5,null,null,1.04).f.fracture);
// The tire's shoulder can catch the corner even with its center inboard.
const graze=passSlab(3.8,null,null,1.015).f;
assert.ok(graze.fracture && L.tire(graze,"right").x<graze.fracture.lip.x);
assert.ok(!passSlab(3.5,null,null,1.015).f.fracture);

// This wider drift used to stop on a nearly horizontal slab about
// eight feet down. A secondary rock strike should load the airframe.
const slide=crash(approach(5.4,"Right gear collapse"));
assert.ok(slide.settled && slide.follow.at(-2)<-60);
assert.ok(slide.events.some(e=>e.kind==="tear" && /spar|wing root|Tail joint/.test(e.part)
  && slide.follow[3*Math.floor(e.time*slide.hz)+1]<-10));

// Crossing above the obstruction is safe.
const over=L.initial("flare",L.practice("impossible"));
Object.assign(over,{s:812,x:-3,h:15});
for(let n=0;n<60;n++)L.advance(over,{turn:0,pull:0},L.dt);
assert.ok(over.s>851 && !over.ended && !over.wreckHit);

function rolling(s,x,knots){
  const f=L.initial("flare",center.env);
  Object.assign(f,{s,x,speed:knots*L.KNOT,sideSpeed:0,time:3,axle:-.07,h:0,
    pitch:L.REST_PITCH,contact:{time:1,first:["right"],sink:145,pitch:4,bank:1},idle:true,power:0});
  f.impacts.push(f.contact);
  for(const leg of Object.values(f.wheels))Object.assign(leg,{down:true,touched:true,flex:.07});
  return f;
}

// The big missing section has no hidden concrete. First the tire hangs
// in air, then the airplane rolls right. A centered pass stays supported.
for(const x of [0,2.9]){
  const f=rolling(1116,x,38);
  let unsupported=0;
  for(let n=0;n<240 && !f.ended && f.s<1194;n++){
    L.advance(f,{turn:0,pull:0},L.dt);
    const right=L.tire(f,"right");
    if(right.x>L.rim(right.s)+.25 && !f.wheels.right.down)unsupported++;
  }
  assert.ok(!f.fracture);
  if(x){
    assert.ok(unsupported>40 && f.bank>4 && f.departure);
    assert.equal(f.reason,"Over the edge");
  }else{
    assert.ok(!unsupported && !f.ended && f.s>=1194);
  }
}

// No route through the threshold wreck on wheels. Flying over it is safe.
const threshold=center.env.wreck.sites.find(site=>site.smoke);
const station=threshold.station;
assert.ok(station>200 && station<300);
assert.ok(Math.abs(threshold.smoke[0])<1 && Math.abs(threshold.smoke[1]-station)<2);
const points=threshold.faces.flatMap(face=>face.points);
assert.ok(points.every(([,s])=>Math.abs(s-station)<20));
assert.ok(threshold.trail.every(mark=>mark.points.every(([,s])=>Math.abs(s-station)<20)));
assert.ok(threshold.boxes.every(box=>Math.abs(box.s-station)+box.rs<20));
assert.ok(points.some(([x])=>x<-10) && points.some(([x,s])=>x>=L.rim(s)));
// The buckled cabin is higher than either wing. The tail has settled
// on the road so neither the mesh nor its collision boxes stand upright.
assert.ok(points.some(([x,,h])=>Math.abs(x)<5 && h>4));
assert.ok(points.every(([,,h])=>h>=0 && h<7));
assert.ok(threshold.boxes.every(box=>box.h+box.rh<7));
for(let x=-5.5;x<=5;x+=.5){
  const f=rolling(station-32,x,47);
  const frames=[];
  for(let n=0;n<100 && !f.ended;n++){
    L.advance(f,{turn:0,pull:0},L.dt);
    replay.record(frames,f);
  }
  assert.equal(f.reason,"Wreck strike");
  assert.equal(f.wreckHit.station,station);
  if(x===0){
    assert.ok(crash({f,pose:frames.at(-1)}).events.some(e=>e.kind==="wreck"));
    assert.match(L.grade(f).text,/smoking wreck/i);
  }
}
for(const x of [-5,0,5]){
  const f=L.initial("flare",center.env);
  Object.assign(f,{s:station-32,x,h:10,gamma:0,speed:47*L.KNOT,idle:true,power:0});
  for(let n=0;n<200 && !f.ended && f.s<station+38;n++)L.advance(f,{turn:0,pull:0},L.dt);
  assert.ok(f.s>=station+38 && !f.ended && !f.wreckHit);
}

// At a slow roll the same pavement can be ridden over without a collapse.
const slow=rolling(812,2.6,12);
for(let n=0;n<100;n++)L.advance(slow,{turn:0,pull:0},L.dt);
const tire=L.tire(slow,"right");
assert.ok(tire.x>L.fractureEdge(slow.env,tire.s) && !slow.ended && !slow.fracture);
console.log("The Notch: gusts, timed yoke inputs, rollout, lights, overrun, wreck, slab, fall and overflight passed.");
