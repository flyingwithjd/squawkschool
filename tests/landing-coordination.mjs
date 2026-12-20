import assert from 'node:assert/strict'
import L from '../landing/flight.js'
import {decode,fromToken,reconstruct} from '../landing/recording.js'

// A half-second roll in calm air isolates adverse yaw from a crosswind.
// Changing direction must reverse all the lateral effects.
function roll(sign, pedal, generation=L.recordGeneration){
  const f=L.initial('final',L.practice('engine',479,generation),true)
  f.recordGeneration=generation
  for(let n=0;n<60;n++)L.advance(f,{pull:0,turn:sign,rudder:sign*pedal},L.dt)
  return {bank:f.bank*sign,slip:(f.yaw-f.track)*sign,side:f.sideG*sign}
}
for(const sign of [-1,1]){
  const free=roll(sign,0), old=roll(sign,0,5), coordinated=roll(sign,.45)
  assert.ok(free.bank>7 && free.slip<old.slip-2 && free.side<-.025)
  assert.ok(coordinated.bank>7 && Math.abs(coordinated.slip)<.5 && Math.abs(coordinated.side)<.005)
}

// Change only the use of rudder on the bends. The subsequent crosswind
// correction should never count as an uncoordinated turn.
function approach(hz,gain){
  const f=L.initial('final',L.practice('river',479),true), tape=L.inputTape()
  let input, peak=0, left=0, right=0, bendTime
  while(!f.ended && !f.contact && f.time<60){
    if(tape.steps%(120/hz)===0){
      input=L.demo(f)
      if(f.s< -550)input.rudder*=gain
    }
    if(f.s< -680){
      left=Math.min(left,f.rudder)
      right=Math.max(right,f.rudder)
      peak=Math.max(peak,Math.abs(f.yaw-f.track))
    }else bendTime??=f.approach.coordination
    tape.step(f,input)
  }
  assert.ok(f.contact && f.approach.idle)
  assert.equal(f.approach.coordination,bendTime)
  return {peak,left,right,bendTime,grade:L.report(f).approach}
}
for(const hz of [30,60,120]){
  const good=approach(hz,1), neutral=approach(hz,0), excess=approach(hz,2)
  assert.ok(good.left<-.3 && good.right>.1 && good.peak<1)
  assert.equal(good.grade.letter,'A+')
  assert.equal(good.bendTime,0)
  for(const run of [neutral,excess]){
    assert.ok(run.peak>5 && run.bendTime>2)
    assert.ok(run.grade.points<good.grade.points-30)
    assert.match(run.grade.text,/coordination/)
  }
}

// Replay from before the change, with centered pedals on the bends.
const old=await decode(fromToken('U1EBBQE-BQCJMIkwzNMBBsW78ogIA9kRnA'))
const result=L.report(reconstruct(old,L).f)
assert.deepEqual([result.approach.points,result.landing.points],[988,991])
console.log('Adverse yaw, coordinated bends, crosswind and legacy River Bend replay passed')
