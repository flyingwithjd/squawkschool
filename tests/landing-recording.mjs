import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import L from '../landing/flight.js'
import R from '../landing/replay.js'
import {encode,decode,fromToken,token,reconstruct,maxBytes} from '../landing/recording.js'

async function flight(course,kind,hz=0,{strike=false,pedalModel=true,manualRudder=pedalModel,
  slipModel=pedalModel,mesaV2=pedalModel,rolloutV2=pedalModel}={}){
  const f=L.initial('final',L.practice(course,479,rolloutV2?L.recordGeneration:0),slipModel,mesaV2,pedalModel)
  if(!rolloutV2){
    delete f.rolloutV2
    delete f.recordGeneration
  }
  if(manualRudder && !slipModel)f.manualRudder=true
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
  assert.equal(data.manualRudder,manualRudder)
  assert.equal(data.slipModel,slipModel)
  assert.equal(data.mesaV2,mesaV2)
  assert.equal(data.pedalModel,pedalModel)
  assert.equal(data.rolloutV2,rolloutV2)
  assert.equal(data.recordGeneration,rolloutV2?L.recordGeneration:undefined)
  assert.equal(data.steps,tape.steps)
  assert.equal(data.demoSteps,tape.demoSteps)
  const restored=reconstruct(data,L,R)
  assert.equal(restored.kind,kind)
  assert.equal(!!restored.f.manualRudder,manualRudder)
  assert.equal(!!restored.f.slipModel,slipModel)
  assert.equal(!!restored.f.mesaV2,mesaV2)
  assert.equal(!!restored.f.pedalModel,pedalModel)
  assert.equal(!!restored.f.rolloutV2,rolloutV2)
  assert.equal(restored.f.recordGeneration,data.recordGeneration)
  assert.deepEqual(restored.history,history)
  assert.deepEqual(restored.f.lightningHit,f.lightningHit)
  assert.deepEqual(restored.f.env.storm,f.env.storm)
  assert.deepEqual(L.report(restored.f),L.report(f))
  // A hot-loaded codec must not replay a new flight in an older simulator.
  if(rolloutV2 && kind==='demo'){
    await assert.rejects(encode({...f,recordGeneration:0},tape,kind),/incomplete/)
    assert.throws(()=>reconstruct({...data,recordGeneration:L.recordGeneration+1},L),/version/)
    const older={...L,initial(...args){
      const old=L.initial(...args)
      delete old.rolloutV2
      return old
    }}
    assert.throws(()=>reconstruct(data,older),/version/)
  }
  assert.throws(()=>reconstruct({...data,steps:data.steps+1},L,R),/version/)
  await assert.rejects(decode(bytes.slice(0,-1)),/incomplete/)
  const corrupt=bytes.slice()
  corrupt[corrupt.length-1]^=1
  await assert.rejects(decode(corrupt),/incomplete/)
  if(!hz)assert.ok(bytes.length<50)
  return bytes.length
}
for(const id of Object.keys(L.airports)){
  await flight(id,'manual',30,{rolloutV2:false})
  for(const pedalModel of [false,true]){
    await flight(id,'demo',0,{pedalModel})
    await flight(id,'assisted',30,{pedalModel})
    await flight(id,'manual',0,{pedalModel})
    await flight(id,'manual',30,{pedalModel})
  }
  const sizes=[]
  for(const hz of [10,30,60,120])sizes.push(await flight(id,'manual',hz))
  console.log(id,'scripted 10/30/60/120 Hz commands, bytes',sizes)
}
await flight('hard','manual',30,{strike:true})
await flight('hard','manual',30,{strike:true,pedalModel:false})
for(const [slipModel,mesaV2] of [[false,false],[true,false],[true,true]]){
  const legacy={pedalModel:false,manualRudder:true,slipModel,mesaV2}
  for(const kind of ['demo','assisted','manual'])await flight('medium',kind,30,legacy)
  await flight('medium','manual',0,legacy)
}

// Checksum-valid invalid headers: missing pedal axis, slip on Valley,
// revised yaw without slip, unsupported physics bit and a High Mesa strike.
for(const link of ['U1EBAQAEAIQYAOpsoCWwotmiAovnfwc','U1EBAAAGAIQYAOpsoCWwotmiArAZhIo',
  'U1EBAQAKAIQYAOpsoCWwotmiAik0o5I','U1EBAQAQAIQYAOpsoCWwotmiAk8W-14',
  'U1EBAQAWAIQYAOpsoCWwotmiAq02-Xc','U1EBAQAuAIQYAOpsoCWwotmiAuUM9xE',
  'U1EBAQBeAIQYAOpsoCWwotmiAvWpIRc',
  'U1EBAQAIAIQYAOpsoCWwotmiAmfhbfw','U1EBAQAHAIQYAOpsoCWwotmiAhiwzmE']){
  await assert.rejects(decode(fromToken(link)),/incomplete/)
}

// Generation 5 demos use the original rollout cutoff and tire forces.
// The final link captures a takeover at River Bend with a one-inch bounce.
// Its score must remain the original one even after bounce grading changes.
for(const [course,link,approach,landing] of [
  ['easy','U1EBAAE-BQCPII8glOoBHsW78ogIL_3lRg',999,991],
  ['medium','U1EBAQE-BQDKIMogzuEBKMW78ogIZVCVgQ',991,990],
  ['river','U1EBBQE-BQCJMIkwzNMBBsW78ogIA9kRnA',988,991],
  ['engine','U1EBBAE-BQDRKtEq7NsBAMW78ogIgDCm6g',999,993],
  ['hard','U1EBAgE-Bd8D5CPkI-ykAQ3Fu_KICDoooyU',995,992],
  ['impossible','U1EBAwE-BQDIJsgmoNEBAsW78ogIb-LiGw',994,992],
  ['river','U1EBBQI-BQCFMbkq7t4BEMW78ogI81Q004CAAb4Uzy-agA',988,299]
]){
  const data=await decode(fromToken(link))
  const {f}=reconstruct(data,L)
  assert.equal(f.env.difficulty,course)
  assert.equal(f.recordGeneration,5)
  assert.equal(f.bounces,data.kind==='assisted'?1:0)
  const report=L.report(f)
  assert.deepEqual([report.approach.points,report.landing.points],[approach,landing])
  if(data.kind==='demo')assert.equal(token(await encode(f,data,data.kind)),link)
}

// The 1,520 ft strip has a different forest, shelter, glide and demo.
{
  const data=await decode(fromToken('U1EBAgE-BN8DrCWsJfzEAQXFu_KICIdbAE8'))
  const {f}=reconstruct(data,L)
  const report=L.report(f)
  assert.equal(f.env.length,1520)
  assert.deepEqual([report.approach.points,report.landing.points],[986,989])
}

// Captured at Harvest Field's original 510 ft start and in River Bend's
// original 5 kt wind. Demos are re-flown, so both schedules must survive.
for(const [link,approach,landing] of [
  ['U1EBBAE-AwCxK7ErmvcBAMW78ogIcKqUPg',998,994],
  ['U1EBBQE-AwDpMOkw2t0BE8W78ogIkF1gGQ',993,990]
]){
  const data=await decode(fromToken(link))
  assert.equal(data.recordGeneration,3)
  const {f}=reconstruct(data,L)
  const report=L.report(f)
  assert.deepEqual([report.approach.points,report.landing.points],[approach,landing])
  assert.equal(token(await encode(f,{...data,changes:[]},data.kind)),link)
}

// These flights have manual pedals but predate the new rollout and grades.
for(const [link,approach,landing] of [
  ['U1EBAAEeAI8gjyCU6gEgxbvyiAhw6hv3',997,990],
  ['U1EBAQEeAMogyiDO4QEuxbvyiAjAz1FO',988,987],
  ['U1EBAgEe3wOrJasl-sQBCcW78ogI9234yA',985,986],
  ['U1EBAwEeAMsmyyac0QEAxbvyiAiq0xDl',986,991]
]){
  const data=await decode(fromToken(link))
  assert.ok(data.pedalModel && !data.rolloutV2)
  const {f}=reconstruct(data,L)
  assert.ok(!f.rolloutV2)
  assert.equal(f.recordGeneration,undefined)
  const report=L.report(f)
  assert.deepEqual([report.approach.points,report.landing.points],[approach,landing])
  const tape={steps:data.steps,demoSteps:data.demoSteps,changes:[]}
  assert.equal(token(await encode(f,tape,data.kind)),link)
}

// Captured before pedals launched on every course, including the last
// High Mesa trial. Both the old approach and landing must be identical.
for(const [link,approach,landing] of [
  ['U1EBAAEAAMggyCCy7wEOxbvyiAgzVhSS',998,994],
  ['U1EBAQEOAMogyiDO4QEuxbvyiAhQ1ZrB',988,987],
  ['U1EBAgEA3wPNJc0lpMgBIcW78ogI63kgbQ',981,987],
  ['U1EBAwEAAL8mvya00QEDxbvyiAj_PZGq',991,991]
]){
  const data=await decode(fromToken(link))
  assert.equal(data.pedalModel,false)
  const {f}=reconstruct(data,L)
  assert.ok(!f.pedalModel)
  const report=L.report(f)
  assert.deepEqual([report.approach.points,report.landing.points],[approach,landing])
}

// Pre-rudder High Mesa links must still play, including stored bests and
// the zero-command demo. Re-encoding the same actions keeps the same bytes.
for(const link of ['U1EBAQEAANUg1SC-4wEexbvyiAhweYqQ','U1EBAQAAAKULAM1rmg6N97aaBAD1UQC_gr0D']){
  const data=await decode(fromToken(link))
  assert.equal(data.manualRudder,false)
  assert.equal(data.slipModel,false)
  const {f}=reconstruct(data,L)
  const live=L.initial('final',L.practice('medium')),tape=L.inputTape()
  while(!live.ended && tape.steps<data.steps)tape.step(live,data.kind==='demo'?null:{pull:-.16,turn:0})
  assert.deepEqual(L.report(live),L.report(f))
  assert.equal(token(await encode(live,tape,data.kind)),link)
}

// The earlier manual demo flies the old trajectory and earns the same grades.
{
  const data=await decode(fromToken('U1EBAQECANUg1SC64wEkxbvyiAjkem3s'))
  assert.ok(data.manualRudder && !data.slipModel)
  const report=L.report(reconstruct(data,L).f)
  assert.deepEqual([report.approach.points,report.landing.points],[990,990])
}

// Captured before the yaw and tire update. Both flights must preserve the
// old physics, including the demo's internal control inputs and grades.
for(const link of ['U1EBAQEGAMEgwSDo4AEwxbvyiAid_AF5','U1EBAQAGANcWAPROjxywotmiAikBgAAAhQL_fwAAPQAAAAAOZKAB']){
  const data=await decode(fromToken(link))
  assert.ok(data.manualRudder && data.slipModel && !data.mesaV2)
  const {f}=reconstruct(data,L)
  assert.ok(!f.mesaV2)
  if(data.kind==='demo'){
    const report=L.report(f)
    assert.deepEqual([report.approach.points,report.landing.points],[988,987])
  }
}

// Keep the yoke fixed. The pedal alone has to create a command on press,
// reversal and release, even when it was held for many ticks.
{
  const f=L.initial('final',L.practice('medium')),tape=L.inputTape()
  f.manualRudder=true
  while(!f.ended && tape.steps<120*60){
    const t=tape.steps
    tape.step(f,{pull:0,turn:0,rudder:t<20?0:t<150?-1:t<180?1:0})
  }
  const bytes=await encode(f,tape,'manual')
  assert.equal(token(bytes),'U1EBAQACAP0XAOBr_iCwotmiAikBgAAAhQL_fwAAPQAAAAAp77N5')
  const data=await decode(bytes)
  assert.deepEqual(data.changes.map(({tick,rudder})=>[tick,rudder]),[[20,-1],[150,1],[180,0]])
  assert.deepEqual(reconstruct(data,L).f,f)
  await assert.rejects(encode({...f,env:L.practice('easy')},tape,'manual'),/incomplete/)
  await assert.rejects(encode({...f,manualRudder:false,slipModel:true},tape,'manual'),/incomplete/)
  await assert.rejects(encode({...f,mesaV2:true},tape,'manual'),/incomplete/)
  await assert.rejects(encode({...f,slipModel:true,pedalModel:true},tape,'manual'),/incomplete/)
  await assert.rejects(encode({...f,slipModel:true,mesaV2:true,rolloutV2:true},tape,'manual'),/incomplete/)
  await assert.rejects(encode({...f,directStrike:true,slipModel:true},tape,'manual'),/incomplete/)
}
await assert.rejects(decode(gzipSync(new Uint8Array(maxBytes+1))),/incomplete/)
assert.throws(()=>fromToken('%%%'))
assert.throws(()=>fromToken('x'.repeat(maxBytes*2)))
console.log('All flight samples, grades, weather, takeover and corrupt-file checks passed')
