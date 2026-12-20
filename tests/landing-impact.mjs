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
  const sim = impact.simulate(impact.build(pose, f.lightningHit, f.departure), f, pose);
  const {peakG} = sim.report;
  assert.ok(Number.isFinite(peakG) && peakG > 0);
  assert.ok(!('survival' in sim.report));
  assert.ok(sim.follow.every(Number.isFinite));
  assert.equal(sim.duration,sim.frames/sim.hz);
  assert.equal(sim.report.duration,sim.duration);
  assert.ok(sim.settled && sim.report.settled && sim.duration<=impact.MAX_DURATION);
  assert.equal(sim.track.length,(sim.frames+1)*sim.P);
  assert.equal(sim.follow.length,(sim.frames+1)*3);
  assert.equal(sim.report.bytes,sim.track.buffer.byteLength+sim.follow.buffer.byteLength);
  // A frozen camera-relative mesh can conceal a cabin sliding at speed.
  // Check the world translation throughout the entire cabin rest interval.
  const a=sim.follow, anchor=3*(sim.frames-1.25*sim.hz);
  assert.ok(anchor>=0);
  for(let i=anchor+3;i<a.length;i+=3){
    assert.ok(Math.hypot(a[i]-a[anchor],a[i+1]-a[anchor+1],a[i+2]-a[anchor+2])<.25,
      "cabin should be at rest for the final 1.25 seconds");
  }
  return sim;
}

// Keep the ground out of reach throughout the clip to exercise the
// safety cap. An aircraft still falling must not be reported as settled.
const high=Landing.initial("final",Landing.practice("easy"));
Object.assign(high,{s:200,x:0,h:9000,vz:-20});
const falling=impact.simulate(impact.build(high),high,high);
assert.equal(falling.duration,impact.MAX_DURATION);
assert.equal(falling.settled,false);
assert.equal(falling.marks.length,0,"no skid marks in free fall");
assert.ok(falling.follow.at(-2)<falling.follow.at(-5));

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
// Average both posts or both crossbeams in the recorded frame. Measuring
// world height here would mistake an intact cabin on its side for a dent.
function cabinCrush(sim,ring,n=sim.frames) {
  function span(a,b,frame) {
    const i=frame*sim.P+3*ring.ids[a],j=frame*sim.P+3*ring.ids[b],q=sim.track;
    return Math.hypot(q[i]-q[j],q[i+1]-q[j+1],q[i+2]-q[j+2]);
  }
  const height=k=>span(0,1,k)+span(2,3,k);
  const width=k=>span(0,2,k)+span(1,3,k);
  return {height:1-height(n)/height(0),width:1-width(n)/width(0)};
}
function yokeImpact(course,seconds,pull,turn,overrides,generation) {
  const env=Object.assign(Landing.practice(course,undefined,generation),overrides);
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
  // Keep the dry undershoot fixture for the soil, rollover and cabin tests.
  // The actual lakeshore and ditching response have their own coverage.
  const result=yokeImpact("easy",seconds,pull,0,{lake:false});
  assert.ok(result.f.contact);
  return result;
}

// Push the nose down late on a real approach. Attached, bent gear used
// to freewheel for as long as 25 seconds after the handoff to replay.
for(const [course,station,pull] of [["medium",450,-.14],["medium",450,-.46],["easy",150,-.1]]){
  const f=Landing.initial("final",Landing.practice(course));
  while(!f.ended && f.time<60){
    const stick=Landing.demo(f);
    if(f.s>station)stick.pull=pull;
    Landing.advance(f,stick,Landing.dt);
  }
  assert.equal(f.reason,"Excessive impact");
  const sim=crash(f);
  assert.equal(sim.report.surface,"concrete");
  assert.ok(sim.events.some(e=>e.kind==="bend" && /main|gear/.test(e.part)));
  const travel=sim.follow.at(-3)-sim.follow[0];
  assert.ok(travel>180 && travel<420,"allow a skid, then stop under load");
  assert.ok(sim.duration<10,"braked wheels should settle well before the safety cap");
  assert.ok(sim.marks.some(m=>m.tire && m.time>3),"preserve skid marks during braking");
}

const fullImpact=valleyPush(0).sim;
assert.equal(fullImpact.report.surface,"soil");
// Detached pieces keep tumbling for several seconds after the cabin stops.
assert.ok(fullImpact.duration<4, "debris should not extend the crash replay");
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
const lightCrush=cabinCrush(short.sim,net.mid);
assert.ok(Math.abs(lightCrush.height)<.03 && Math.abs(lightCrush.width)<.01, "a short drop should spare the door frames");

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
// This regression needs the specific trunk in the original clearing.
const pinned=yokeImpact("hard",0,-.975,0,{},4);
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
const rotor=yokeImpact("hard",17.5,0,-.2,{},4).sim.report.prop;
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
// Isolate recovery from the washout. The threshold wreck now blocks
// this test's rollout immediately after the wheel regains support.
delete washout.env.wreck;
let unsupported = 0, recovered = false;
for (let i = 0; i < 2000 && !washout.ended; i++) {
  Landing.advance(washout, neutral, Landing.dt);
  if (washout.x + 4.1 > Landing.rim(washout.s) + .24 && !washout.wheels.right.down) unsupported++;
  if (unsupported && washout.wheels.right.down) recovered = true;
}
assert.ok(unsupported > 20 && recovered, "right tire should unload and regain contact");
assert.ok(washout.ended && !washout.reason && washout.speed === 0);
assert.equal(damage.assess(washout), null);

const rolling = rollout(617, 4, 71, 8);
let crossing;
while (!rolling.ended && rolling.time < 5) {
  Landing.advance(rolling, neutral, Landing.dt);
  if (rolling.x + 4.1 > Landing.rim(rolling.s)) crossing ??= rolling.time;
}
assert.ok(rolling.departure && rolling.time - crossing > .25);
assert.ok(rolling.bank > 3 && rolling.rollRate > 0 && !rolling.wheels.right.down);
// The falling cabin catches the narrow slab near 683 ft even though
// this flight never triggered a right-main collapse.
assert.ok(!rolling.fracture);
const cabinScrape=crash(rolling);
assert.ok(cabinScrape.events.some(e=>e.kind==="slab" && e.part==="Cabin"));
assert.ok(cabinScrape.follow.at(-2)<-60);
assert.ok(cabinScrape.report.tears.some(name=>/spar|wing root/.test(name)));
// Isolate the bare cliff for the original long-tumble regression.
const tumble = crash({...rolling,env:{...rolling.env,slabLips:[]}});
// This rollout is still tumbling at the old 7.5-second cutoff.
assert.ok(tumble.duration>7.5);
assert.ok(tumble.follow.at(-2)<tumble.follow[3*7.5*tumble.hz+1]-5);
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

// The Notch has a dirt shoulder to the left. Compare the same impact
// on each surface, then slide from pavement onto dirt during the replay.
function notchSlide(x, sideSpeed = 0, s = 320) {
  const f = hardLanding(1170);
  Object.assign(f, {env:Landing.practice("impossible"), s, x, sideSpeed, bank:0, rollRate:0, yaw:0});
  Object.assign(f.contact, {first:["left", "right"], bank:0});
  f.axle = Landing.firstHeight(f);
  return crash(f);
}
const centerSlide = notchSlide(0), shoulderSlide = notchSlide(-19), crossingSlide = notchSlide(0, -10);
assert.equal(centerSlide.report.surface, "concrete");
// The first rebound lifts all three tires. Once back on the pavement,
// this 477 ft slide used to exhaust the mark budget after only 142 ft.
const skidding=t=>centerSlide.marks.some(m=>m.tire && m.time<=t && m.end>t);
assert.ok(!skidding(.45),"the tire tracks must break during the bounce");
assert.ok(centerSlide.follow.at(-3)>450);
for(let n=centerSlide.hz;n<=centerSlide.frames;n++){
  const speed=(centerSlide.follow[n*3]-centerSlide.follow[n*3-3])*centerSlide.hz;
  if(speed>1.5)assert.ok(skidding(n/centerSlide.hz),"missing skid at frame "+n);
}
assert.ok(centerSlide.marks.every((m,i)=>m.time<m.end && (!i || m.time>=centerSlide.marks[i-1].time)),
  "marks must remain ordered for seeking");
assert.equal(shoulderSlide.report.surface, "soil");
assert.equal(crossingSlide.report.surface, "mixed");
assert.ok(shoulderSlide.follow.at(-3) < centerSlide.follow.at(-3) * .5, "dirt should arrest the slide sooner");
assert.ok(!centerSlide.bursts.some(e => e.soil));
assert.ok(shoulderSlide.bursts.some(e => e.soil), "the shoulder should throw dust");
assert.ok(crossingSlide.follow.at(-3) < centerSlide.follow.at(-3) * .85);
assert.ok(crossingSlide.marks.some(m => !m.soil && m.z > -9));
assert.ok(crossingSlide.marks.some(m => m.soil && m.z < -11));
assert.ok(crossingSlide.marks.every(m => m.soil ? m.z < -9.9 : m.z > -10.1), "track material follows the contact");

// Initial impact on the runway, followed by a separate fall. There is
// no departure flag to tell the camera how far the cabin will descend.
const secondFall = notchSlide(0, 14, 660);
assert.ok(secondFall.events.some(e=>e.kind==="slab" && e.part==="Right main" && e.time>.1));
assert.ok(secondFall.follow.at(-2) < -135);
assert.ok(secondFall.duration > 7.5);
const halfway=secondFall.follow.findIndex((v,i)=>i%3===1 && v < -100);
assert.ok(halfway>0);
const early=cabinCrush(secondFall,net.mid,(halfway-1)/3);
const late=cabinCrush(secondFall,net.mid);
assert.ok(early.height<.1 && Math.abs(early.width)<.02, "going over the edge alone should not crush the cabin");
assert.ok(late.height>.25 && late.width>.08, "the later rock strike should leave the cabin lower and narrower");

// A full rollout over the end brings the rear roof down on the rocks.
// The old nose-biased crush left the rear posts almost their original size.
const overrun=Landing.initial("final",Landing.practice("impossible"));
for(let n=0;!overrun.ended && n<60/Landing.dt;n++){
  const input=Landing.demo(overrun);
  if(overrun.s>=660)input.turn=0;
  if(overrun.contact)input.pull=.6;
  Landing.advance(overrun,input,Landing.dt);
}
assert.ok(overrun.departure?.end);
const roof=crash(overrun);
const rearCrush=cabinCrush(roof,net.cabin.rings[1]);
assert.ok(rearCrush.height>.2 && rearCrush.width>.2, "rear corner hit must fold the roof and wall together");
assert.ok(rearCrush.width>cabinCrush(roof,net.cabin.front).width+.08, "the struck end should buckle most");

// At The Notch the worst load can happen well after crossing the rim.
const cliff = hardLanding(60);
Object.assign(cliff, {env:Landing.practice("impossible"), x:7.9, sideSpeed:5, departure:{}});
const fall = crash(cliff);
assert.ok(fall.follow.at(-2) < -100);
assert.ok(fall.report.peakG > 5);
console.log("Landing impact and crash report checks passed");
