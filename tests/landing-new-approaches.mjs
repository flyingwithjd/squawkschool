// Run in the local preview. Both pilots use normal, quantized game inputs.
import assert from 'node:assert/strict'
import L from '../landing/flight.js'
import {encode,decode,reconstruct} from '../landing/recording.js'
function run(course,pilot) {
  const f=L.initial('final',L.practice(course,479),true), tape=L.inputTape()
  let deepSlip=0, minCross=Infinity, maxCross=-Infinity
  let threshold, offset=0, biggestBank=0, maxSlip=0
  if(f.env.engineOut){
    assert.equal(f.x,0)
    assert.equal(Math.abs(f.yaw),0)
    assert.equal(f.h,620)
    assert.equal(f.wind.cross,0)
  }
  while(!f.ended && f.time<72){
    tape.step(f,pilot?pilot(f):null)
    if(f.env.engineOut){
      assert.equal(f.power,0)
      assert.equal(f.wind.cross,0)
      assert.equal(L.guide(f).x,0)
    }
    if(f.h>75 && Math.abs(f.rudder)>.95 && f.bank*f.rudder<0)deepSlip+=L.dt
    if(f.env.riverBend && f.s>=0){
      minCross=Math.min(minCross,-f.wind.cross/L.KNOT)
      maxCross=Math.max(maxCross,-f.wind.cross/L.KNOT)
    }
    offset=Math.max(offset,Math.abs(f.x))
    biggestBank=Math.max(biggestBank,Math.abs(f.bank))
    maxSlip=Math.max(maxSlip,Math.abs(f.yaw-f.track))
    if(f.s>=0)threshold??=f.h
  }
  assert.ok(f.ended)
  return {f,deepSlip,minCross,maxCross,threshold,offset,biggestBank,maxSlip,tape}
}
async function checkReplay({f,tape},kind){
  const rec=await decode(await encode(f,tape,kind))
  const copy=reconstruct(rec,L).f
  assert.deepEqual(L.report(copy),L.report(f))
  assert.equal(copy.s,f.s)
  assert.equal(copy.x,f.x)
}
for(const key of Object.keys(L.airports)){
  const result=run(key)
  const {f}=result
  const g=L.report(f)
  assert.equal(g.approach?.letter,'A+',key)
  assert.equal(g.landing?.letter,'A+',key)
  await checkReplay(result,'demo')
  console.log(key,g.approach.points,g.landing.points)
}
const left=run('engine',L.demo)
const reverse=f=>{
  const ctl=L.demo({...f,x:-f.x,bank:-f.bank,rollRate:-f.rollRate,yaw:-f.yaw,track:-f.track,sideSpeed:-f.sideSpeed})
  return {...ctl,rudder:-ctl.rudder,turn:-ctl.turn}
}
const right=run('engine',reverse)
for(const r of [left,right]){
  assert.ok(r.deepSlip>18 && r.threshold>34 && r.threshold<41)
  assert.ok(Math.abs(r.f.approach.idle.yaw)<1)
  assert.ok(r.maxSlip>9 && r.offset<3)
  assert.ok(r.f.speed===0 && r.f.s<r.f.env.length)
  await checkReplay(r,'manual')
}
assert.equal(left.threshold,right.threshold)
assert.equal(left.f.s,right.f.s)
assert.equal(left.f.x,-right.f.x)
assert.deepEqual(L.report(left.f),L.report(right.f))
const straight=run('engine',f=>({pull:L.demo(f).pull,turn:0,rudder:0}))
assert.ok(straight.threshold>left.threshold+100)
assert.equal(straight.f.reason,'Approach discontinued')
assert.ok(straight.f.s>straight.f.env.length && straight.f.h>45)
await checkReplay(straight,'manual')
const shallow=run('engine',f=>{
  const input=L.demo(f)
  return {...input,rudder:input.rudder*.9}
})
assert.ok(shallow.threshold>left.threshold+10)
assert.ok((L.report(shallow.f).approach?.points??0)<900)
// Use the keyboard's actual travel and centering rate, with the same yoke
// controller on each run. Unwinding early leaves too much energy. Holding
// the slip into the flare leaves too little time to line up.
function centerAt(height){
  const pedal=L.keyboardRudder()
  let pressed=false,centered=false
  const {f}=run('engine',f=>{
    const ms=f.time*1000
    if(!pressed && ms>650){pedal.press(1,ms);pressed=true}
    if(!centered && f.h<=height){pedal.center(f.rudder);centered=true}
    return {...L.demo(f),rudder:pedal.step(ms)}
  })
  return L.report(f)
}
const onTime=centerAt(65)
assert.ok(onTime.approach.points>950 && onTime.landing.points>950)
assert.ok((centerAt(120).approach?.points??0)<850)
assert.ok((centerAt(40).landing?.points??0)<850)
const bend=run('river',L.demo)
assert.ok(bend.minCross>7.3 && bend.maxCross<8.7)
assert.deepEqual(bend.f.contact.first,['right'])
assert.ok(bend.f.rollOffset<3)
const oldRiver=L.practice('river',479,3)
for(const s of [-3970,-2500,-1580,-890,-200,0,900,1400]){
  const cross=env=>L.wind('final',s,15,10,env).cross/L.KNOT
  const extra=cross(oldRiver)-cross(bend.f.env)
  assert.ok(Math.abs(extra-(s<=-1580?0:s===-890?1.5:3))<.001)
}
await checkReplay(bend,'manual')
const uncorrected=run('river',f=>({...L.demo(f),rudder:0}))
assert.ok(uncorrected.f.contact && uncorrected.f.rollOffset>10)
const ridge=run('river',()=>({pull:0,turn:0,rudder:0}))
assert.equal(ridge.f.reason,'Ridge strike')
await checkReplay(ridge,'manual')
const water=run('river',f=>({...L.demo(f),pull:-.2}))
assert.equal(water.f.reason,'Lake impact')
assert.equal(L.grade(water.f).title,'River impact')
await checkReplay(water,'manual')
console.log('Mirrored slips, centerline, power off, flyover, ridge, crosswind and replay checks passed')
