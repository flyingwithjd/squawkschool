import assert from 'node:assert/strict'
import L from '../landing/flight.js'

const knots=f=>Math.hypot(f.speed,f.sideSpeed)/L.KNOT
function fly(course,change){
  const f=L.initial('final',L.practice(course,479),true), tape=L.inputTape()
  let atSix
  while(!f.ended && f.time<75){
    const controls=L.demo(f)
    if(f.contact && change)change(f,controls)
    tape.step(f,controls)
    if(f.rollTime>=6)atSix??=knots(f)
  }
  assert.ok(f.ended)
  return {f,atSix}
}

// All six are still moving at the old six-second cutoff. Require a
// settled nosewheel at taxi speed, or a complete stop on the short strips.
for(const id of Object.keys(L.airports)){
  const {f,atSix}=fly(id)
  assert.ok(atSix>30 && f.rollTime>8 && f.settledTime>=1,id)
  assert.ok(f.wheels.nose.down && !f.reason,id)
  if(['easy','medium','river'].includes(id)){
    assert.ok(knots(f)>7.8 && knots(f)<=8,id)
  }else{
    assert.equal(knots(f),0,id)
    assert.ok(f.s+L.wheelbase<=f.env.length,id)
  }
}

// After the same aligned touchdown, wind correction helps keep weight on
// the upwind wheel. A big held pedal can still ruin a landing after 6 s.
const aligned=fly('medium').f
const downwind=fly('medium',(f,c)=>{c.turn=.3}).f
assert.ok(downwind.rollOffset>aligned.rollOffset+2)
const wide=fly('medium',(f,c)=>{c.rudder=.4}).f
assert.equal(wide.reason,'Left the runway')
assert.ok(wide.rollTime>6 && wide.x>0 && knots(wide)>8)

// Probe both mains along the winding tracks and compare the soft edges.
const grass=L.airports.hard,cliff=L.airports.impossible
for(const s of [290,545,800])for(const side of [-1,1]){
  const track=L.tireSurface(grass,s,L.trackShift(s)+side*4.1,40*L.KNOT)
  const edge=L.tireSurface(grass,s,side*10,40*L.KNOT)
  assert.ok(track.corner>edge.corner && track.braking>edge.braking && track.rolling<edge.rolling)
}
const wet=L.tireSurface(cliff,570,0,45*L.KNOT)
const slow=L.tireSurface(cliff,570,0,20*L.KNOT)
const dry=L.tireSurface(cliff,980,0,45*L.KNOT)
for(const key of ['corner','braking'])assert.ok(wet[key]<slow[key] && slow[key]<dry[key])

// Start with identical rolling state, full automatic braking, no steering
// and equal initial speed. Check the forces actually reach the airplane.
function deceleration(s){
  const f=L.initial('final',L.practice('impossible',479),true), tape=L.inputTape()
  while(!f.ended && f.time<60 && f.rollTime<4)tape.step(f,null)
  Object.assign(f,{s,x:0,speed:45*L.KNOT,turn:0,pull:0,sideSpeed:0,yawRate:0,yaw:0,rudder:0})
  const start=knots(f)
  for(let i=0;i<60;i++)L.advance(f,{turn:0,pull:0,rudder:0},L.dt)
  assert.ok(!f.ended && f.brakeLoad>0)
  return start-knots(f)
}
assert.ok(deceleration(980)>deceleration(570)+.5)
console.log('Taxi speed, full stops, wind correction, late excursion and surface grip passed')
