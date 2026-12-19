import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import L from '../landing/flight.js'
import R from '../landing/replay.js'
import {encode,decode,fromToken,token,reconstruct,maxBytes} from '../landing/recording.js'

async function flight(course,kind,hz=0,strike=false){
  const f=L.initial('final',L.practice(course,479))
  if(strike)f.directStrike=L.directStrike(f.env.storm,0)
  const tape=L.inputTape(),history=[]
  R.record(history,f)
  let input={pull:0,turn:0}
  while(!f.ended && tape.steps<120*90){
    const demo=kind==='demo'||kind==='assisted' && tape.steps<1207
    if(hz && tape.steps%(120/hz)===0)input=L.demo(f)
    tape.step(f,demo?null:input)
    R.record(history,f)
  }
  assert.ok(f.ended)
  const bytes=await encode(f,tape,kind)
  assert.ok(bytes.length<maxBytes)
  const data=await decode(fromToken(token(bytes)))
  assert.equal(data.steps,tape.steps)
  assert.equal(data.demoSteps,tape.demoSteps)
  const restored=reconstruct(data,L,R)
  assert.equal(restored.kind,kind)
  assert.deepEqual(restored.history,history)
  assert.deepEqual(restored.f.lightningHit,f.lightningHit)
  assert.deepEqual(restored.f.env.storm,f.env.storm)
  assert.deepEqual(L.report(restored.f),L.report(f))
  assert.throws(()=>reconstruct({...data,steps:data.steps+1},L,R),/version/)
  await assert.rejects(decode(bytes.slice(0,-1)),/incomplete/)
  const corrupt=bytes.slice()
  corrupt[corrupt.length-1]^=1
  await assert.rejects(decode(corrupt),/incomplete/)
  if(!hz)assert.ok(bytes.length<50)
  return bytes.length
}
for(const id of Object.keys(L.airports)){
  await flight(id,'demo')
  await flight(id,'assisted',30)
  await flight(id,'manual')
  const sizes=[]
  for(const hz of [10,30,60,120])sizes.push(await flight(id,'manual',hz))
  console.log(id,'scripted 10/30/60/120 Hz commands, bytes',sizes)
}
await flight('hard','manual',30,true)
await assert.rejects(decode(gzipSync(new Uint8Array(maxBytes+1))),/incomplete/)
assert.throws(()=>fromToken('%%%'))
assert.throws(()=>fromToken('x'.repeat(maxBytes*2)))
console.log('All flight samples, grades, weather, takeover and corrupt-file checks passed')
