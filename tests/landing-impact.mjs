// Run with node tests/landing-impact.mjs. No canvas or browser required.
import assert from "node:assert/strict";
import Landing from "../landing/flight.js";
import damage from "../landing/damage.js";
import impact from "../landing/impact.js";

function fly(course, stick) {
  const f = Landing.initial("final", Landing.practice(course));
  for (let n = 0; n < 20000 && !f.ended; n++) {
    Landing.advance(f, stick ?? Landing.demo(f), Landing.dt);
  }
  assert.ok(f.ended);
  return f;
}

function crash(f) {
  const event = damage.assess(f);
  assert.ok(event, f.reason);
  const pose = {...f, h:f.contact ? f.axle : f.h};
  const sim = impact.simulate(impact.build(pose, f.lightningHit, f.departure), f, pose, event);
  const {peakG} = sim.report;
  assert.ok(Number.isFinite(peakG) && peakG > 0);
  assert.ok(!('survival' in sim.report));
  assert.ok(sim.follow.every(Number.isFinite));
  return sim;
}

// Finishing the flight or failing to stay on course alone does not trigger a report.
for (const course of ["easy", "medium", "hard", "impossible"]) {
  const demo = fly(course);
  assert.equal(damage.assess(demo), null);
  assert.equal(damage.assess({...demo, reason:"Overrun"}), null);
  const abort = fly(course, {pull:.02, turn:.8});
  assert.equal(abort.reason, "Approach discontinued");
  assert.equal(damage.assess(abort), null);
}

const neutral = {pull:0, turn:0};
const tree = fly("hard", neutral);
assert.ok(tree.treeHit);
const strike = crash(tree);
assert.ok(strike.events.some(e => e.kind === "tear" && /wing|spar/.test(e.part)));
assert.deepEqual(crash(tree).report, strike.report);
const rock = fly("impossible", neutral);
assert.ok(rock.rockHit);
crash(rock);

// Same pose as the hard landing in the comparison lab. Keep both wings
// attached on a gear collapse and let the actual velocities drive the meter.
function hardLanding(sink) {
  const f = Landing.initial("flare", Landing.practice("easy"));
  Object.assign(f, {time:1.05, s:655, x:-4.2, speed:57*Landing.KNOT, sideSpeed:7,
    bank:11, pitch:1, yaw:4, rollRate:7, pitchRate:-2, suspensionRate:-sink/60,
    ended:true, reason:"Excessive impact",
    contact:{first:["right"], time:1.05, sink, pitch:1, bank:11}});
  f.axle = Landing.firstHeight(f);
  return f;
}

const hard = crash(hardLanding(1530));
assert.ok(!hard.events.some(e => e.kind === "tear" && /gear|main|cowl|Firewall/.test(e.part)));
assert.ok(!hard.events.some(e => e.kind === "tear" && /wing|spar/.test(e.part)));
// Mirror the bank so either main can take the initial load on its own.
const leftFirst = hardLanding(1530);
leftFirst.bank = leftFirst.contact.bank = -11;
leftFirst.rollRate = -7;
leftFirst.contact.first = ["left"];
leftFirst.axle = Landing.firstHeight(leftFirst);
for (const result of [hard, crash(leftFirst)]) {
  assert.ok(!result.events.some(e => e.kind === "tear" && /strut|main mount/.test(e.part)));
}
const severe = crash(hardLanding(2500));
assert.ok(severe.report.peakG > hard.report.peakG);

// Reproduce the shallow brush, deep snag and trunk hit on each wing.
// A brush slows the aircraft but steering and the landing run remain live.
function graze(offset) {
  const env = Landing.practice("easy");
  const f = Landing.initial("flare", env);
  Object.assign(f, {s:655, time:1.05, x:-9, h:4, pitch:1.5, bank:0, yaw:0, turn:0, pull:.088,
    speed:65.7*Landing.KNOT, vz:-356/60, pitchRate:0, rollRate:0, idle:true, power:0,
    wind:{cross:0, head:0, up:0, roll:0, burst:0}});
  f.gamma=Math.asin(f.vz/f.speed);
  env.trees=[{s:f.s+6.7,x:f.x+offset,h:41,r:6}];
  for(let i=0; i<40 && !f.ended; i++) Landing.advance(f,{pull:.12,turn:0},Landing.dt);
  return f;
}
for(const side of [-1,1]){
  const tip=graze(22.5*side),deep=graze(18.85*side),trunk=graze(12.6*side);
  assert.ok(!tip.ended && tip.brushLoss>0 && !deep.ended && deep.brushLoss>tip.brushLoss);
  assert.ok(side*deep.bank>side*tip.bank);
  assert.equal(damage.assess(deep), null);
  // A caught wing builds a pull over time with very little braking. The
  // pilot can counter it after the wingtip is clear of the branches.
  assert.ok(deep.branchPull*side>0 && deep.brushLoss<.35*Landing.KNOT);
  assert.ok(Math.abs(deep.yaw)<3 && Math.abs(deep.bank)<3);
  const initialBank=deep.bank, corrected=graze(18.85*side);
  for(let i=0;i<50;i++){
    Landing.advance(deep,{pull:.12,turn:0},Landing.dt);
    Landing.advance(corrected,{pull:.12,turn:-.45*side},Landing.dt);
  }
  assert.ok((deep.bank-initialBank)*side>1 && (deep.x+9)*side>.5);
  assert.ok(Math.abs(corrected.bank)<Math.abs(deep.bank) && !corrected.ended);
  assert.ok(trunk.ended && trunk.treeHit.side===side && trunk.treeHit.part==="wing");
}

// Check leg compression directly in the recorded poses, then check the
// fastener sequence and rebound on a much steeper impact.
function drop(sink,pitch,bank,speed,rollRate=0){
  const f=hardLanding(sink);
  Object.assign(f,{pitch,bank,speed:speed*Landing.KNOT,yaw:0,sideSpeed:0,rollRate,pitchRate:0});
  Object.assign(f.contact,{pitch,bank,first:pitch<0?["nose"]:["left","right"]});
  const a=(pitch-Landing.REST_PITCH)*Math.PI/180;
  const tip=4.12-3.13*Math.abs(Math.cos(f.time*impact.PROP_RATE));
  f.axle=Math.max(Landing.firstHeight(f),-8.92*Math.sin(a)-tip*Math.cos(a)*Math.cos(bank*Math.PI/180));
  return {f,sim:crash(f)};
}
function meanY(sim,ring,n){
  return sim.follow[n*3+1]+ring.ids.reduce((v,id)=>v+sim.track[n*sim.P+id*3+1],0)/1024;
}
const short=drop(60*Math.sqrt(8*32.174),4.5,0,55);
const net=impact.build(short.f);
assert.equal(net.panels.length,2);
assert.equal(short.sim.events.filter(e=>e.kind==="tear").length,0);
const gap=n=>meanY(short.sim,net.mid,n)-meanY(short.sim,net.gear[0].rings[0],n);
assert.ok(gap(0)-gap(5)>.25, "the wheel should compress toward the airframe");
const nose=drop(794,-5.5,-1,56).sim;
assert.ok(!nose.events.some(e=>e.kind==="tear"));
const steep=drop(4320,-29,-10,89,-19).sim;
const gear=steep.events.filter(e=>e.kind==="tear" && /gear|main/.test(e.part));
assert.ok(gear.length && gear[0].time>.06, "a wheel cannot pop off on the first contact tick");
for(const loss of gear){
  const start=steep.events.find(e=>e.part===loss.part && e.kind==="first");
  assert.ok(start && loss.time>start.time);
}
const dive=drop(9120,-87.5,3,0,3).sim;
assert.ok(dive.events.filter(e=>e.kind==="tear").length>12);
let low=Infinity;
for(let n=0;n<=dive.frames;n++){
  const y=meanY(dive,net.mid,n);
  low=Math.min(low,y);
  assert.ok(y-low<2, "the crushed cabin should not spring back into the air");
}

// A near-vertical test alone misses the much shallower dives reachable with the yoke.
// Measure the four rails from the rear cabin posts to the firewall. Their lengths
// are independent of how far the whole aircraft slides, pitches or rolls.
function cabinShortening(sim) {
  const rear=net.cabin.rings[1].ids, fire=net.cabin.rings.at(-1).ids;
  const length=n=>rear.reduce((sum,id,i)=>{
    const a=n*sim.P+3*id, b=n*sim.P+3*fire[i], q=sim.track;
    return sum+Math.hypot(q[a]-q[b],q[a+1]-q[b+1],q[a+2]-q[b+2]);
  },0);
  return 1-length(sim.frames)/length(0);
}
function yokeImpact(course,seconds,pull,turn) {
  const env=Landing.practice(course);
  if(env.storm)env.storm=[]; // Keep the wind, omit random lightning.
  const f=Landing.initial("final",env);
  const forward={pull,turn}, handoff=Math.round(seconds/Landing.dt);
  for(let i=0;!f.ended && i<60/Landing.dt;i++){
    Landing.advance(f,i<handoff?Landing.demo(f):forward,Landing.dt);
  }
  assert.ok(f.ended);
  return {f,sim:crash(f)};
}
function valleyPush(seconds,pull=-1){
  const result=yokeImpact("easy",seconds,pull,0);
  assert.ok(result.f.contact);
  return result;
}
const fullImpact=valleyPush(0).sim;
const fullPush=cabinShortening(fullImpact), latePush=cabinShortening(valleyPush(20).sim);
assert.ok(fullPush>.60 && fullPush<.66, "full push should crush the cabin and leave a rear section");

// Track both inner wing chords in side view, unwrapping the angle so a
// second flip cannot hide behind a similar final orientation.
for (const [inner] of net.wings) {
  let previous=0, turn=0;
  for (let n=0; n<=fullImpact.frames; n++) {
    let dx=0, dy=0;
    for (const ring of inner.rings) {
      for (const [k,id] of ring.ids.entries()) {
        const i=n*fullImpact.P+3*id, sign=k%2?1:-1;
        dx+=sign*fullImpact.track[i];
        dy+=sign*fullImpact.track[i+1];
      }
    }
    const angle=Math.atan2(dy,dx)*180/Math.PI;
    if (n) turn+=(angle-previous+540)%360-180;
    previous=angle;
    assert.ok(Math.abs(turn)<210, "a grounded wing should not flip again");
  }
  assert.ok(Math.abs(turn)>120, "the initial overturn should still occur");
}
assert.ok(latePush>.10 && latePush<.30, "a later push should leave less permanent damage");
assert.ok(Math.abs(cabinShortening(short.sim))<.02, "a short drop should load the gear and spare the cabin");

// Full forward from the start of The Notch clips the trees, then buries
// the nose. Check actual frame orientation as well as the break log.
const notch=yokeImpact("impossible",0,-1,0);
assert.ok(notch.f.treeHit && notch.f.s<0);
assert.equal(notch.sim.report.surface,"soil");
assert.ok(cabinShortening(notch.sim)>.5);
for(const part of ["Left strut foot","Right strut foot","Left wing root","Right wing root","Firewall","Tail joint"]){
  const tear=notch.sim.events.find(e=>e.kind==="tear" && e.part===part);
  assert.ok(tear && tear.time>.15 && tear.time<.65, part+" should fail during the ground impact");
}
for(let n=0;n<=notch.sim.frames;n++){
  const [leftLow,leftHigh,rightLow,rightHigh]=net.mid.ids;
  const y=id=>notch.sim.track[n*notch.sim.P+id*3+1]/256;
  const rise=(y(rightLow)+y(rightHigh)-y(leftLow)-y(leftHigh))/2;
  assert.ok(Math.abs(rise)<1.25, "a torn lift strut must not lever the cabin onto its side");
}

// A trunk through a cabin bay used to keep rotating the wreck indefinitely
// even after the velocity solver had removed the last of its kinetic energy.
const pinned=yokeImpact("hard",0,-.975,0);
assert.ok(pinned.f.treeHit);
for(const id of net.mid.ids){
  const {track,P,frames,hz}=pinned.sim;
  let travel=0;
  for(let n=frames-hz+1;n<=frames;n++){
    const i=n*P+3*id;
    travel+=Math.hypot(track[i]-track[i-P],track[i+1]-track[i+1-P],track[i+2]-track[i+2-P])/256;
  }
  assert.ok(travel<.5, "the trapped cabin should settle in the last second");
}

// Check the baked blade positions, since the replay can show a frozen prop
// even if the impact report says the shaft is still turning.
const scrape=yokeImpact("medium",25,.15,1).sim;
assert.equal(scrape.report.prop.hit,null);
assert.equal(scrape.report.prop.stop,null);
function bladeVector(n){
  const rings=net.props.rings, q=scrape.track;
  return [0,1,2].map(d=>{
    const start=n*scrape.P+d;
    const tip=ring=>ring.ids.reduce((sum,id)=>sum+q[start+3*id],0);
    return tip(rings.at(-1))-tip(rings[0]);
  });
}
for(const n of [0,scrape.frames-3]){
  const a=bladeVector(n), b=bladeVector(n+3);
  const cosine=a.reduce((sum,x,i)=>sum+x*b[i],0)/(Math.hypot(...a)*Math.hypot(...b));
  assert.ok(Math.abs(cosine-Math.cos(3*impact.PROP_RATE/scrape.hz))<.1,
    "the undamaged prop should keep spinning through a wingtip scrape");
}
const rotor=yokeImpact("hard",17.5,0,-.2).sim.report.prop;
assert.ok(rotor.hit>.4 && rotor.stop>rotor.hit && rotor.stop<rotor.hit+.31,
  "a tree strike on the wing should allow rotation until the prop takes damage");
assert.ok(dive.report.prop.stop!=null && dive.report.prop.stop<.2,
  "a direct nose impact should stop the prop promptly");

// A quarter push just before the threshold can bury the nosewheel. The
// same input four seconds later should slide along the paved runway.
// Check the actual orientation, independent of camera translation.
function roofAboveFloor(sim,n) {
  const y=net.mid.ids.map(id=>sim.track[n*sim.P+3*id+1]/256);
  return ((y[1]-y[0])+(y[3]-y[2]))/2;
}
const field=valleyPush(12,-.25),paved=valleyPush(16,-.25),skim=valleyPush(6,-.09);
assert.ok(field.f.s<0 && paved.f.s>0 && skim.f.s<0);
assert.equal(field.sim.report.surface,"soil");
assert.equal(paved.sim.report.surface,"concrete");
assert.equal(skim.sim.report.surface,"soil");
const rut=field.sim.bursts.find(e=>e.kind==="earth");
const buckle=field.sim.events.find(e=>e.part==="Tail joint" && e.kind==="first");
assert.ok(rut && rut.time>0 && buckle && buckle.time>rut.time, "dig in before bending the tail");
assert.ok(roofAboveFloor(field.sim,Math.floor(buckle.time*field.sim.hz))>0);
assert.ok(roofAboveFloor(field.sim,field.sim.frames)<-2, "the caught airplane should finish inverted");
for(const {sim} of [paved,skim]){
  assert.ok(!sim.bursts.some(e=>e.kind==="earth"), "a glancing hit or pavement should not dig a furrow");
  assert.ok(sim.follow.at(-3)>2*field.sim.follow.at(-3), "no catch should leave more forward travel");
  for(let n=0;n<=sim.frames;n++)assert.ok(roofAboveFloor(sim,n)>0, "the cabin should stay upright");
}

// A crossing is a change in tire support, not a structural impact. Start
// on three wheels and let the live rollout decide whether to hand off.
function rollout(s, x, speed, sideSpeed) {
  const f = Landing.initial("flare", Landing.practice("impossible"));
  Object.assign(f, {s, x, speed, sideSpeed, time:3, axle:-.07, h:0, pitch:Landing.REST_PITCH,
    contact:{time:1, first:["right"], sink:145, pitch:4, bank:1}, idle:true, power:0});
  f.impacts.push(f.contact);
  for (const leg of Object.values(f.wheels)) {
    Object.assign(leg, {down:true, touched:true, flex:.07});
  }
  return f;
}

const washout = rollout(130, 4.15, 50, 0);
let unsupported = 0, recovered = false;
for (let i = 0; i < 2000 && !washout.ended; i++) {
  Landing.advance(washout, neutral, Landing.dt);
  if (washout.x + 4.1 > Landing.rim(washout.s) + .24 && !washout.wheels.right.down) unsupported++;
  if (unsupported && washout.wheels.right.down) recovered = true;
}
assert.ok(unsupported > 20 && recovered, "right tire should unload and regain contact");
assert.ok(washout.ended && !washout.reason && washout.speed === 0);
assert.equal(damage.assess(washout), null);

const rolling = rollout(430, 4, 71, 7);
let crossing;
while (!rolling.ended && rolling.time < 5) {
  Landing.advance(rolling, neutral, Landing.dt);
  if (rolling.x + 4.1 > Landing.rim(rolling.s)) crossing ??= rolling.time;
}
assert.ok(rolling.departure && rolling.time - crossing > .25);
assert.ok(rolling.bank > 3 && rolling.rollRate > 0 && !rolling.wheels.right.down);
const tumble = crash(rolling);
assert.ok(tumble.follow.at(-2) < -100);
assert.ok(tumble.events.some(e => e.kind === "tear"));
assert.ok(tumble.events.every(e => e.time > .5), "the lip alone must not tear any fittings");

const airborne = Landing.initial("flare", Landing.practice("impossible"));
Object.assign(airborne, {s:655, x:6.6, h:.04, pitch:4, bank:3, speed:65, vz:-2, gamma:-.03});
for (let i = 0; i < 60 && !airborne.contact && !airborne.ended; i++) {
  Landing.advance(airborne, neutral, Landing.dt);
}
assert.ok(airborne.contact && !airborne.contact.first.includes("right"));
assert.ok(!airborne.ended, "an overhanging tire cannot be the first touchdown");

// At The Notch the worst load can happen well after crossing the rim.
const cliff = hardLanding(60);
Object.assign(cliff, {env:Landing.practice("impossible"), x:7.9, sideSpeed:5, departure:{}});
const fall = crash(cliff);
assert.ok(fall.follow.at(-2) < -100);
assert.ok(fall.report.peakG > 5);
console.log("Landing impact and crash report checks passed");
