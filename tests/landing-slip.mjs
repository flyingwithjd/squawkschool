import assert from 'node:assert/strict'
import L from '../landing/flight.js'

const start=()=>L.initial('final',L.practice('medium'),true)
const entry=start()
assert.ok(entry.manualRudder && entry.slipModel)
assert.ok(entry.yaw<-2 && entry.yaw===entry.track)
assert.ok(Math.abs(L.groundVelocity(entry).x)<.001,'Approach starts tracking the centerline')
// The pedals must work on every course, in both wind directions. New
// demos use the same physics and controls available to a manual pilot.
for(const field of Object.keys(L.airports)){
  const env=L.practice(field,479)
  const fresh=()=>L.initial('final',env,true)
  const f=fresh(),left=fresh(),right=fresh(),neutral=fresh()
  assert.ok(f.pedalModel && f.manualRudder && f.slipModel && f.mesaV2)
  assert.ok(Math.abs(L.groundVelocity(f).x)<.001)
  for(let i=0;i<60;i++){
    L.advance(left,{turn:0,pull:0,rudder:-.3},L.dt)
    L.advance(right,{turn:0,pull:0,rudder:.3},L.dt)
    L.advance(neutral,{turn:0,pull:0,rudder:0},L.dt)
  }
  assert.ok(left.yaw<neutral.yaw-1 && right.yaw>neutral.yaw+1)
  assert.equal(neutral.rudder,0)
  const tape=L.inputTape()
  while(!f.ended && f.time<80){
    tape.step(f,null)
    if(env.engineOut)assert.equal(f.wind.cross,0,'Calm air through rollout')
    else if(f.contact)assert.ok(f.wind.cross*env.cross>0,field+' rollout crosswind')
  }
  assert.ok(f.ended && !f.reason,field+' demo')
  assert.equal(L.report(f).landing.letter,'A+',field)
  assert.ok(Math.abs(f.impacts[0].drift)<.65 && f.rollOffset<4)
  if(env.grass || env.engineOut)assert.ok(f.speed===0 && f.s+L.wheelbase<env.length)
  const old=L.initial('final',env,false,false,false)
  assert.ok(!old.manualRudder && !old.pedalModel)
}

// Far enough ahead of the rim for still air and constant approach power.
// Use a simple bank controller to compare a turn with a cross-controlled slip.
function measure(rudder,bank,pull=0){
  const f=start()
  f.env={...f.env,cross:0,gust:0}
  f.yaw=f.track=0
  f.s-=1500
  f.h=L.path(f.s,f.env)
  f.wind=L.wind(f.start,f.s,0,f.h,f.env)
  for(let i=0;i<4/L.dt;i++){
    const turn=L.clamp((2.6*(bank-f.bank)+.22*f.bank-.22*(f.yaw-f.track))/32,-1,1)
    L.advance(f,{pull,rudder,turn},L.dt)
  }
  return f
}
const trim=measure(0,0)
for(const sign of [-1,1]){
  const bank=-9*sign
  const turn=measure(0,bank),deep=measure(sign,bank),mild=measure(.3*sign,-2.5*sign)
  assert.ok(Math.abs(turn.track)>6 && Math.abs(deep.track)<1)
  assert.ok((deep.yaw-deep.track)*sign>13)
  assert.ok(L.kias(deep)<L.kias(turn)-4 && deep.h<turn.h-10 && -deep.vz*60>800)
  assert.ok(L.kias(mild)>L.kias(trim)-1 && mild.h>trim.h-3)
  const lower=measure(sign,bank,-.05)
  assert.ok(lower.h<deep.h-5 && L.kias(lower)>L.kias(deep)+1,'Pitch trades height for speed')
  // A pedal deflection alone must not instantly change velocity.
  const first=start(),neutral=start()
  L.advance(first,{pull:0,turn:0,rudder:sign},L.dt)
  L.advance(neutral,{pull:0,turn:0,rudder:0},L.dt)
  assert.equal(first.speed,neutral.speed)
  assert.equal(first.track,neutral.track)
  assert.ok((first.yaw-neutral.yaw)*sign>0)
}

function fly(kind,hz=120){
  const f=start(),tape=L.inputTape()
  let controls
  while(!f.ended && tape.steps<60/L.dt){
    if(tape.steps%(120/hz)===0){
      controls=L.demo(f)
      if(kind==='neutral')controls.rudder=0
      // With the longer rollout, a held 15% pedal takes us well off center.
      if(kind==='hold' && f.contact)controls.rudder=.15
    }
    tape.step(f,controls)
  }
  assert.ok(f.ended && !f.reason)
  return f
}
for(const hz of [30,60,120]){
  const f=fly('aligned',hz),hit=f.impacts[0],report=L.report(f)
  assert.equal(report.approach.letter,'A+')
  assert.equal(report.landing.letter,'A+')
  assert.ok(hit.bank<-1 && Math.abs(hit.drift)<.5 && Math.abs(hit.scrub)<.5)
  assert.ok(f.rollOffset<4)
}
const crab=fly('neutral'),held=fly('hold')
assert.ok(crab.impacts[0].drift<-3 && Math.abs(crab.impacts[0].scrub)>5)
assert.ok(crab.rollOffset>15 && crab.x<0 && held.x>15,'No automatic runway alignment on rollout')
assert.ok(L.report(crab).approach.points>950,'A crab with good ground track is valid on approach')
assert.match(L.report(crab).landing.text,/right rudder/)
assert.match(L.report(held).landing.text,/steer/)
// Opposite half-second pedal corrections should still change heading on
// the mains alone, with a smooth increase as the nose tire gains traction.
function pulse(field,when,delta,previous=false){
  const f=L.initial('final',L.practice(field,479),true)
  if(previous){delete f.rolloutV2;delete f.recordGeneration}
  while(!f.ended && f.time<65 && f.rollTime<when+.5){
    const stick=L.demo(f)
    if(f.rollTime>=when)stick.rudder+=delta
    L.advance(f,stick,L.dt)
  }
  assert.ok(!f.ended && f.wheels.left.touched && f.wheels.right.touched)
  assert.equal(f.wheels.nose.touched,when>3)
  return f.yaw
}
for(const field of Object.keys(L.airports)){
  const change=(at,previous)=>pulse(field,at,.15,previous)-pulse(field,at,-.15,previous)
  const mains=change(2),steering=change(3.5)
  assert.ok(mains>.4 && mains<1.5 && steering>.3 && steering<1.5,field)
  assert.ok(mains>change(2,true)+.2,field+' keeps the rudder responsive before the nose settles')
  assert.ok(steering<2*mains,field+' no sudden grab on nosewheel contact')
}
console.log('All-course pedals and demo flights, High Mesa slip energy, bank, pitch tradeoff, touchdown alignment and nosewheel steering passed')
