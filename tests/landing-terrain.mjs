import assert from 'node:assert/strict'
import L from '../landing/flight.js'
import I from '../landing/impact.js'
import damage from '../landing/damage.js'

const lake=L.practice('easy'),mesa=L.practice('medium')
assert.deepEqual([lake.width,lake.length,mesa.width,mesa.length],[150,5800,100,3600])
for(const env of [lake,mesa]){
  for(let s=-450;s<env.length+125;s+=20){
    for(const x of [-270,-env.width/2,0,env.width/2,470])
      assert.ok(Math.abs(L.relief(env,s,x))<1e-6,'pavement and safety area stay flat')
  }
  const f=L.initial('final',env)
  assert.ok(Math.abs(L.clearance(f)-155)<2,'pilot height uses runway datum')
  const shade=L.shadow({...f,h:6,s:500},env).flat()
  assert.ok(shade.length>10 && shade.every(([x,s,h])=>h===0))
  assert.ok(shade.some(([x,s])=>env.mesa?s>510:s<450))
  while(!f.ended)L.advance(f,L.demo(f),L.dt)
  assert.equal(f.reason,'')
  assert.equal(L.report(f).landing.letter,'A+')
}

// Both renderers use the same closed contours as the crash surface.
for(const row of L.mesaLedges()){
  assert.deepEqual(row.at(-1),row[0])
  for(const [x,s,h] of row)
    assert.ok(Math.abs(L.relief(mesa,s,x)-h)<.01,'ledge and collision elevation disagree')
}
assert.equal(L.relief(lake,-1500,0),-6)
assert.ok(L.relief(mesa,-1000,0)<-180)

function fly(env,pull,turn){
  const f=L.initial('final',env)
  while(!f.ended && f.time<90)L.advance(f,{pull:typeof pull==='function'?pull(f):pull,turn},L.dt)
  assert.ok(f.ended)
  assert.equal(L.report(f).failure.letter,'F')
  assert.ok(damage.assess(f))
  const pose={...f,h:f.contact?f.axle:f.h}
  const data=I.simulate(I.build(pose),f,pose)
  assert.ok(data.settled && data.follow.every(Number.isFinite))
  return {f,pose,data}
}
const water=fly(lake,-1,0)
const skim=fly(lake,f=>f.time<5?-.3:.27,0)
for(const {f,pose,data} of [water,skim]){
  assert.equal(f.reason,'Lake impact')
  assert.equal(data.report.surface,'water')
  assert.ok(pose.h<0 && f.s<L.valleyShore(f.x))
  assert.equal(data.report.prop.reason,'Water drag')
  assert.ok(data.bursts.some(m=>m.kind==='splash'))
  assert.ok(!data.bursts.some(m=>m.kind==='spark'||m.kind==='tire'))
  assert.equal(data.marks.length,0)
  assert.ok(data.follow.at(-2)<-2,'the cabin must settle into the water')
  assert.ok(data.follow.at(-3)<145 && data.duration<10,'water drag arrests the skid')
  assert.ok(data.report.tears.some(name=>/gear mount|cowl/.test(name)))
}
assert.ok(water.data.report.tears.some(name=>/tip rib/.test(name)))
assert.ok(water.data.report.tears.length>skim.data.report.tears.length)
// Slow, nose-high water entry should not guarantee a broken joint.
const gentle={...skim.f,speed:80,pitch:5,suspensionRate:-2}
const pose={...gentle,h:gentle.axle}
const slow=I.simulate(I.build(pose),gentle,pose)
assert.ok(slow.settled && slow.report.tears.length===0)
// Only the parts that actually reach the bank can leave a ground scar.
const beach=fly(lake,-.13,0)
assert.ok(beach.data.marks.length)
for(const m of beach.data.marks)
  assert.ok(beach.f.s+m.x>=L.valleyShore(beach.f.x+m.z))

const rim=fly(mesa,-.16,0)
assert.equal(rim.f.reason,'Canyon impact')
assert.equal(rim.data.report.surface,'rock')
assert.ok(rim.pose.h< -30 && rim.pose.s<L.mesaRim(rim.pose.x))
// A severe left excursion can roll off the lip. The cabin remains in
// motion long after it crosses the runway reference elevation.
const tumble=fly(mesa,0,-.038)
assert.ok(tumble.f.x< -350 && tumble.data.follow.at(-2)< -120)
assert.ok(tumble.data.report.tears.length>3)
console.log('Paved runway safety areas, shared topography, water contact and canyon falls passed')
