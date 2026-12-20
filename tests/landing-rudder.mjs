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

// A/D alone move the pedal continuously. Releasing the key holds it,
// including presses that start and end between frames.
for(const side of [-1,1]){
  for(const [ticks,expected] of [[6,.015],[12,.03],[30,.081],[60,.259],[120,.804],[150,1]]){
    const keys=L.keyboardRudder()
    keys.press(side,0)
    let previous=0
    for(let i=1;i<=ticks;i++){
      if(i%4===0)keys.press(side,i*1000*L.dt)
      const value=side*keys.step()
      assert.ok(value>=previous && value-previous<1.11*L.dt)
      previous=value
    }
    assert.ok(Math.abs(previous-expected)<.001)
    keys.release()
    for(let i=0;i<240;i++)assert.equal(side*keys.step(),previous)
  }
  const keys=L.keyboardRudder()
  keys.press(side,101)
  assert.equal(keys.step(100),0,'No travel before keydown')
  keys.release(111)
  assert.ok(Math.abs(side*keys.step(116)-.003)<1e-6)
}

// Change direction from a nonzero position, cross neutral smoothly
// and stop at either limit. A new press resets the acceleration curve.
for(const side of [-1,1]){
  const keys=L.keyboardRudder(side*.273)
  for(let i=0;i<240;i++)assert.equal(keys.step(),side*.273)
  for(const direction of [-side,side]){
    let previous=keys.step()
    keys.press(direction,0)
    for(let i=0;i<260;i++){
      const value=keys.step(),delta=direction*(value-previous)
      assert.ok(delta>=0 && delta<1.11*L.dt)
      if(i===0)assert.ok(delta>0 && delta<.003)
      previous=value
    }
    keys.release()
    assert.equal(keys.step(),direction)
  }
  assert.equal(keys.holding,true)
  keys.center()
  assert.equal(keys.holding,false)
  for(let i=0;i<125;i++)keys.step()
  keys.press(side,12000)
  for(let i=0;i<30;i++)keys.step()
  assert.ok(Math.abs(keys.step()-side*.086)<.002,'Next press starts fresh')
}

// The first S press cancels a key still down. Extra resets during
// the return do not slow it down. Touch release has the same response.
for(const start of [-1,-.64,.27,1]){
  const touch=L.keyboardRudder(),keys=L.keyboardRudder()
  keys.press(Math.sign(start),0)
  keys.step()
  keys.center(start)
  touch.center(start)
  let prior=Math.abs(start)
  for(let i=0;i<120;i++){
    if(i===10)keys.center()
    const value=touch.step()
    assert.equal(value,keys.step())
    const next=Math.abs(value)
    assert.ok(value*start>=0 && next<=prior && prior-next<.021,'No overshoot or snap')
    if(i===5)assert.ok(next>=.95*Math.abs(start),'Begins gently')
    if(i===30)assert.ok(next>0 && next<Math.abs(start))
    prior=next
  }
  assert.equal(prior,0)
}

// A fresh command immediately interrupts centering. Subsequent taps
// build on the current position, even across the residual return time.
for(const side of [-1,1]){
  const keys=L.keyboardRudder()
  keys.center(side)
  for(let i=0;i<40;i++)keys.step()
  const before=side*keys.step()
  assert.ok(before>.4 && before<.9)
  for(let i=0;i<3;i++){
    keys.press(-side,500+i*300)
    for(let j=0;j<12;j++)keys.step()
    keys.release()
    for(let j=0;j<24;j++)assert.ok(Math.abs(side*keys.step()-(before-.03*(i+1)))<.0051)
  }
  assert.ok(keys.holding)
}

// Record the held pedal through the actual linkage, then center on S.
for(const side of [-1,1]){
  const keys=L.keyboardRudder(),f=L.initial('final',L.practice('medium'),true),tape=L.inputTape()
  const advance=()=>tape.step(f,{pull:0,turn:0,rudder:keys.step()})
  keys.press(side,0)
  for(let i=0;i<60;i++)advance()
  keys.release()
  const held=f.rudder
  assert.ok(Math.abs(side*held-.259)<.001)
  for(let i=0;i<180;i++){
    advance()
    assert.equal(f.rudder,held)
  }
  keys.center(f.rudder)
  for(let i=0;i<120;i++){
    const before=side*f.rudder
    advance()
    const after=side*f.rudder
    assert.ok(after>=0 && after<=before && before-after<.021)
  }
  assert.equal(f.rudder,0)
}

// Legacy recordings without the all-course flag only supported manual pedals on High Mesa.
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
console.log('High Mesa pedal hold and reset, pedal response, drift, alignment and rollout passed')
