import assert from 'node:assert/strict'
import L from '../landing/flight.js'

function start(course='medium',manual=true){
  const f=L.initial('final',L.practice(course,479))
  f.manualRudder=manual
  return f
}

function step(f,rudder,ticks){
  for(let i=0;i<ticks;i++)L.advance(f,{turn:0,pull:0,rudder},L.dt)
}

// Ignore pedal commands outside the trial and in assisted High Mesa runs.
for(const course of Object.keys(L.airports)){
  const reference=start(course,false),test=start(course,course!=='medium')
  step(reference,0,120)
  step(test,1,120)
  for(const key of ['rudder','yaw','track','x','s','bank','pitch'])assert.equal(test[key],reference[key],course+' '+key)
}

// A 100 ms tap gives a small nudge. Turning the nose cannot instantly
// change the path or spring the airplane back to its old position.
for(const side of [-1,1]){
  const tap=start(),held=start(),neutral=start()
  step(tap,side,1)
  step(neutral,0,1)
  assert.equal(tap.track,neutral.track)
  assert.equal(tap.x,neutral.x)
  step(tap,side,11)
  step(neutral,0,11)
  const yaw=side*(tap.yaw-neutral.yaw)
  assert.ok(yaw>.1 && yaw<.75)
  step(tap,0,108)
  step(neutral,0,108)
  step(held,side,120)
  assert.equal(tap.rudder,0)
  assert.equal(held.rudder,side)
  assert.ok(side*(held.yaw-neutral.yaw)>6)
  assert.ok(side*(held.track-neutral.track)>0)
  assert.ok(side*(held.x-neutral.x)>side*(tap.x-neutral.x))
  assert.equal(held.turn,0)
  assert.ok(Math.abs(held.bank-neutral.bank)<.01)
  step(held,0,31)
  assert.equal(held.rudder,0)
}

function fly(pedals){
  const f=start()
  while(!f.ended && f.time<60){
    const input=L.demo(f)
    if(pedals)input.rudder=pedals(f,input.rudder)
    L.advance(f,input,L.dt)
  }
  assert.ok(f.ended && f.contact && !f.reason,f.reason)
  return f
}

// The manual demo actually uses opposite pedal to align in the flare.
const aligned=fly(),neutral=fly(()=>0)
assert.equal(L.report(aligned).landing.letter,'A+')
assert.ok(Math.abs(aligned.contact.drift)<.65)
assert.ok(neutral.contact.drift < -3)
assert.ok(L.score(neutral)<L.score(aligned))

// Changing pedal pressure after the nose touches can correct a rollout
// without changing the touchdown, and sustained steering costs points.
for(const side of [-1,1]){
  const steered=fly((f,pedal)=>f.wheels.nose.touched?side:pedal)
  assert.deepEqual(steered.contact,aligned.contact)
  assert.ok(side*(steered.x-aligned.x)>8)
  assert.ok(steered.rollOffset<steered.env.width/2)
  assert.ok(L.score(steered)<L.score(aligned))
}
console.log('High Mesa pedal response, drift, alignment and rollout passed')
