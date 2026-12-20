// Run in the local preview. Both pilots use normal, quantized game inputs.
import assert from 'node:assert/strict'
import L from '../landing/flight.js'
import {encode,decode,reconstruct} from '../landing/recording.js'
function run(course,pilot) {
  const f=L.initial('final',L.practice(course,479),true), tape=L.inputTape()
  let threshold, offset=0, biggestBank=0, maxSlip=0
  if(f.env.engineOut){
    assert.equal(f.x,0)
    assert.equal(Math.abs(f.yaw),0)
    assert.equal(f.h,510)
    assert.equal(f.wind.cross,0)
  }
  while(!f.ended && f.time<72){
    tape.step(f,pilot?pilot(f):null)
    if(f.env.engineOut){
      assert.equal(f.power,0)
      assert.equal(f.wind.cross,0)
      assert.equal(L.guide(f).x,0)
    }
    offset=Math.max(offset,Math.abs(f.x))
    biggestBank=Math.max(biggestBank,Math.abs(f.bank))
    maxSlip=Math.max(maxSlip,Math.abs(f.yaw-f.track))
    if(f.s>=0)threshold??=f.h
  }
  assert.ok(f.ended)
  return {f,threshold,offset,biggestBank,maxSlip,tape}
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
assert.equal(straight.f.reason,'Overrun')
await checkReplay(straight,'manual')
const ridge=run('river',()=>({pull:0,turn:0,rudder:0}))
assert.equal(ridge.f.reason,'Ridge strike')
await checkReplay(ridge,'manual')
const water=run('river',f=>({...L.demo(f),pull:-.2}))
assert.equal(water.f.reason,'Lake impact')
assert.equal(L.grade(water.f).title,'River impact')
await checkReplay(water,'manual')
console.log('Mirrored slips, centerline, power off, overrun, ridge, river and replay checks passed')
