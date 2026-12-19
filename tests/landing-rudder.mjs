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

// Only distinct presses add pressure. A tap between frames, a long
// hold and repeated OS keydown events all start with the same nudge.
for(const side of [-1,1]){
  for(const duration of [0,12,360]){
    const keys=L.keyboardRudder()
    let peak=0
    keys.press(side,0)
    for(let i=0;i<duration+120;i++){
      if(i===duration)keys.release()
      if(i>0 && i<duration && i%4===0)keys.press(side,i*1000*L.dt)
      const pressure=side*keys.step()
      assert.ok(pressure>=0)
      peak=Math.max(peak,pressure)
    }
    assert.equal(peak,.04)
    assert.equal(keys.step(),0)
  }
  const pair=L.keyboardRudder()
  pair.press(side,0)
  pair.release()
  for(let i=0;i<12;i++)pair.step()
  pair.press(side,100)
  const burst=Array.from({length:180},()=>side*pair.step())
  assert.ok(Math.max(...burst)<=.16)
  assert.equal(burst.at(-1),.04,'Holding the last tap eases back to light pressure')
}

// A steady tapping rate should hold a steady pedal even when individual
// presses vary in length or arrive entirely between animation frames.
for(const side of [-1,1]){
  for(const [hz,amount] of [[2,.11],[3,.25],[4,.44],[5,.69],[6,1],[8,1]]){
    const keys=L.keyboardRudder(),f=L.initial('final',L.practice('medium'),true),tape=L.inputTape()
    const gap=120/hz
    for(let tap=0;tap<9;tap++){
      keys.press(side,1000*tap/hz)
      const duration=[0,8,Math.min(24,Math.floor(gap*.6))][tap%3]
      for(let i=0;i<gap;i++){
        if(i===duration)keys.release()
        tape.step(f,{pull:0,turn:0,rudder:keys.step()})
        if(tap>=7)assert.ok(Math.abs(f.rudder-side*amount)<.01,hz+' taps/s at '+tape.steps)
      }
    }
    for(let i=0;i<120;i++){
      const before=side*f.rudder
      tape.step(f,{pull:0,turn:0,rudder:keys.step()})
      const after=side*f.rudder
      assert.ok(after>=0 && after<=before && before-after<.021,'Gentle, monotonic return')
      if(i===36 && amount===1)assert.ok(after>.5 && after<.9)
    }
    assert.equal(f.rudder,0)
  }
}

// Small variations in timing are filtered. Changing direction starts
// a fresh rhythm, with no leftover pressure on the opposite pedal.
{
  const keys=L.keyboardRudder()
  let tick=0
  for(const gap of [30,33,28,31,30,28,31,28,29,30,34,33,31]){
    keys.press(1,tick*1000*L.dt)
    keys.release()
    for(let i=0;i<gap;i++,tick++){
      const value=keys.step()
      if(tick>=100)assert.ok(value>=.36 && value<=.52)
    }
  }
  keys.press(-1,tick*1000*L.dt)
  for(let i=0;i<120;i++){
    const value=keys.step()
    if(i===24)assert.ok(Math.abs(value)<.1)
    if(i===119)assert.equal(value,-.04)
  }
  keys.release()
  for(let i=0;i<70;i++)keys.step()
  assert.equal(keys.step(),0)
}

// Pressing both keys cancels a burst smoothly, including at full travel.
{
  const keys=L.keyboardRudder()
  for(let i=0;i<180;i++){
    if(i%20===0){
      keys.press(1,i*1000*L.dt)
      keys.release()
    }
    keys.step()
  }
  keys.center()
  assert.equal(keys.step(),1)
  for(let i=0;i<120;i++)keys.step()
  assert.equal(keys.step(),0)
  keys.press(-1,2600)
  for(let i=0;i<40;i++)keys.step()
  assert.equal(keys.step(),-.04)
}

// With Shift, travel depends on how long the key is down, including
// presses that start and end between frames. Key repeat has no effect.
for(const side of [-1,1]){
  for(const [ticks,expected] of [[6,.015],[12,.03],[30,.081],[60,.259],[120,.804],[150,1]]){
    const keys=L.keyboardRudder()
    keys.hold(0)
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
  keys.hold(0)
  keys.press(side,101)
  assert.equal(keys.step(100),0,'No travel before keydown')
  keys.release(111)
  assert.ok(Math.abs(side*keys.step(116)-.003)<1e-6)
}

// Capture the current position even between beats. Change direction
// with fine control, cross neutral smoothly and stop at either limit.
for(const side of [-1,1]){
  const keys=L.keyboardRudder()
  keys.press(side,0)
  keys.hold(side*.273)
  keys.release()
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
  assert.equal(keys.step(),side*.04,'Next press starts fresh')
}

// A thumb may lift while a pedal is still moving. Release from the
// measured travel, with the same easing as releasing a keyboard hold.
for(const start of [-1,-.64,.27,1]){
  const touch=L.keyboardRudder(),keys=L.keyboardRudder()
  keys.hold(Math.sign(start))
  keys.center(start)
  touch.center(start)
  let prior=Math.abs(start)
  for(let i=0;i<120;i++){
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
console.log('High Mesa keyboard cadence, pedal response, drift, alignment and rollout passed')
