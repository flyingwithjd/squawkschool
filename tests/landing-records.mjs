// Use a disposable DB with empty current standings. This test publishes scripted flights.
// RECORDS_URL=http://127.0.0.1:8797/records node tests/landing-records.mjs
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {writeSync} from 'node:fs'
import L from '../landing/flight.js'
import {encode,decode,maxBytes} from '../landing/recording.js'

const courses=Object.keys(L.airports)
const originals=['easy','medium','hard','impossible']
const recordOffset=2_000_000_000,expansionOffset=3_000_000_000
const offsetFor=course=>originals.includes(course)?recordOffset:expansionOffset
const archives=[
  ['course_records',0],
  ['pedal_records',1_000_000_000],
  ['landing_records',recordOffset]
]
// Generate optional fixtures for each archived table and a prior generation.
// No network calls or writes in fixture mode. See the service README.
if(process.argv.includes('--legacy-fixtures')){
  for(const [i,course] of originals.entries()){
    for(const [table] of archives){
      const {record,bytes}=await legacyFlight(course,table)
      const scoped=table==='landing_records'
      writeSync(1,`INSERT INTO ${table}(id,${scoped?'generation,':''}course,approach,landing,pilot,pilot_key,fingerprint,replay)
        VALUES(${i+1},${scoped?L.recordGeneration-1+',':''}'${course}',${record.approach},${record.landing},'Legacy',zeroblob(32),zeroblob(32),X'${Buffer.from(bytes).toString('hex')}');\n`)
    }
  }
  process.exit(0)
}

const url=new URL(process.env.RECORDS_URL||'about:blank')
assert.ok(url.protocol==='http:' && ['127.0.0.1','[::1]'].includes(url.hostname) &&
  url.pathname==='/records' && !url.search && !url.hash,
  'Set RECORDS_URL to the loopback URL of an empty, disposable records service.')
const origin='http://127.0.0.1:8894'
function request(path='',{bytes,pilot,device,headers={}}={}){
  if(bytes){
    headers['Content-Type']='application/octet-stream'
    if(device!=null)headers['X-Pilot-ID']=device
    if(pilot!=null)headers['X-Pilot']=encodeURIComponent(pilot)
  }
  return fetch(path?url+'/'+path:url,{headers:{Origin:origin,...headers},method:bytes?'POST':'GET',body:bytes,redirect:'error'})
}
async function list(){
  const res=await request()
  assert.equal(res.status,200)
  return res.json()
}
assert.deepEqual(await list(),[],'Expected an empty local records service')
const localhost='http://localhost:8894'
const allowed=await request('',{headers:{Origin:localhost}})
assert.equal(allowed.status,200)
assert.equal(allowed.headers.get('access-control-allow-origin'),localhost)
const cors=await fetch(url+'/easy',{method:'OPTIONS',headers:{Origin:localhost,
  'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,x-pilot,x-pilot-id'},redirect:'error'})
assert.ok(cors.ok)
assert.match(cors.headers.get('access-control-allow-headers'),/x-pilot-id/i)

function legacyFlight(course,table){
  if(table==='course_records')return flight(course,'Legacy',{manualRudder:course==='medium',pedalModel:false})
  if(table==='pedal_records')return flight(course,'Legacy',{rolloutV2:false})
  return flight(course,'Legacy',{generation:L.recordGeneration-1})
}

// Feed scripted yoke commands through the same quantization as a manual
// flight. Never send grades in the request.
async function flight(course,pilot,{bias=0,approachBias=bias,interval=4,kind='manual',
  manualRudder=true,slipModel=manualRudder,mesaV2=slipModel,pedalModel=true,rolloutV2=pedalModel,
  generation=L.recordGeneration,pedals,crash=false,badEnd=false,device=randomUUID()}={}){
  const f=L.initial('final',L.practice(course,479,rolloutV2?generation:0),slipModel,mesaV2,pedalModel),tape=L.inputTape()
  if(rolloutV2)f.recordGeneration=generation
  else{
    delete f.rolloutV2
    delete f.recordGeneration
  }
  if(manualRudder && !slipModel)f.manualRudder=true
  let controls={pull:crash?-.5:0,turn:0}
  while(!f.ended && tape.steps<120*60){
    if(!crash && tape.steps%interval===0)controls=L.demo({...f,x:f.x+(f.h>70?approachBias:bias)})
    // Include a pedal-only tap between yoke updates. The verifier must
    // preserve it when normalizing commands for a spectator's download.
    if(pedals==='tap' && tape.steps===145)controls.rudder=1
    if(pedals==='tap' && tape.steps===146 || pedals==='centered')controls.rudder=0
    const auto=kind==='demo'||kind==='assisted' && tape.steps<240
    tape.step(f,auto?null:controls)
  }
  const {approach,landing,failure}=L.report(f)
  assert.equal(!!failure,crash)
  // A valid checksum alone cannot catch a forged end point.
  const bytes=await encode(badEnd?{...f,s:f.s+2}:f,tape,kind)
  const record={course,pilot:pilot??'ANON',approach:approach?.points,landing:landing?.points}
  return {record,bytes,pilot,device}
}
const sum=({record:r})=>r.approach+r.landing
async function submit(run,rank){
  const res=await request(run.record.course,run)
  assert.equal(res.status,rank?201:409,run.pilot)
  const row=await res.json()
  if(!rank){
    assert.ok(typeof row.error==='string' && row.error.length)
    return
  }
  assert.ok(Number.isSafeInteger(row.id) && row.id>offsetFor(row.course))
  assert.deepEqual(row,{...run.record,id:row.id,rank})
  run.id=row.id
}
async function checkReplay(path,run){
  const res=await request(path)
  assert.equal(res.status,200,path)
  assert.match(res.headers.get('content-type'),/^application\/octet-stream/)
  assert.match(res.headers.get('access-control-expose-headers'),/x-pilot/i)
  assert.equal(res.headers.get('x-pilot'),encodeURIComponent(run.record.pilot))
  assert.equal(res.headers.get('x-pilot-id'),null)
  assert.deepEqual(await decode(new Uint8Array(await res.arrayBuffer())),await decode(run.bytes))
}
async function checkBoard(course,expected){
  const rows=(await list()).filter(row=>row.course===course)
  assert.equal(rows.length,expected.length)
  assert.equal(new Set(rows.map(r=>r.id)).size,expected.length)
  for(const [i,row] of rows.entries()){
    assert.ok(Number.isSafeInteger(row.id) && row.id>offsetFor(row.course))
    const run=expected[i]
    assert.deepEqual(row,{...run.record,id:run.id??row.id,rank:i+1})
    await checkReplay(course+'/'+row.id,run)
  }
  await checkReplay(course,expected[0])
}

const first=await flight('easy',undefined,{bias:10})
const demo=await flight('easy','DEMO',{kind:'demo'})
const aided=await flight('easy','AID',{kind:'assisted'})
const failed=await flight('easy','FAIL',{crash:true})
const forged=await flight('easy','END',{badEnd:true})
for(const [i,course] of originals.entries()){
  for(const [table,offset] of archives){
    const legacy=await legacyFlight(course,table)
    const stale=await request(course,legacy)
    assert.equal(stale.status,409)
    assert.match((await stale.json()).error,/leaderboard.*refresh/i)
    if(process.env.RECORDS_LEGACY)await checkReplay(course+'/'+(offset+i+1),legacy)
  }
  assert.equal((await request(course)).status,404)
}
for(const [manualRudder,slipModel] of [[false,false],[true,false],[true,true]]){
  const legacy=await flight('medium','Legacy',{manualRudder,slipModel,mesaV2:false,pedalModel:false})
  assert.equal((await request('medium',legacy)).status,409)
}
for(const kind of ['demo','assisted']){
  const run=await flight('medium','Test',{kind})
  assert.equal((await request('medium',run)).status,422)
}
assert.equal((await request('easy',{...first,headers:{Origin:'http://example.org'}})).status,403)
for(const device of [null,'','123','not-a-uuid','12345678-1234-1234-1234-123456789012']){
  assert.equal((await request('easy',{...first,device})).status,400,JSON.stringify(device))
}
for(const pilot of ['', '   ', '.’ -', 'A'.repeat(25), '<b>Eve</b>', 'A&B', 'A\u202eB', '\tAce', 'Joe\n', 'Jo\0e']){
  assert.equal((await request('easy',{...first,pilot})).status,400,JSON.stringify(pilot))
}
for(const header of ['%','A%C0%AF']){
  assert.equal((await request('easy',{...first,headers:{'X-Pilot':header}})).status,400)
}
for(const [course,bytes] of [
  ['medium',first.bytes],['easy',first.bytes.slice(0,-1)],['easy',new Uint8Array(maxBytes+1)],
  ['easy',demo.bytes],['easy',aided.bytes],['easy',failed.bytes],['easy',forged.bytes]
]){
  const res=await request(course,{...first,bytes})
  assert.ok(res.status>=400 && res.status<500,`Invalid recording returned ${res.status}`)
}
assert.deepEqual(await list(),[])

// A device can improve its flight and change its display name. A second
// device cannot submit the same replay under a different name.
await submit(first,1)
await submit({...first,pilot:'Copy',device:randomUUID()},0)
const better=await flight('easy','Léa O’Neill-Sr. 2',{bias:5,device:first.device})
better.pilot='  Le\u0301a O’Neill-Sr. 2 '
await submit(better,1)
await submit(first,0)
await checkBoard('easy',[better])

// Two distinct pilots can share a display name without overwriting each
// other. Fill the remaining slots and replace bronze with a fourth pilot.
const slow=await flight('easy','Alex',{bias:12})
const cutoff=await flight('easy','Alex',{bias:8})
for(const contender of [slow,cutoff])await submit(contender,2)
await checkBoard('easy',[better,cutoff,slow])
const leader=await flight('easy','Riley',{bias:4})
await submit(leader,1)
await checkReplay('easy/'+slow.id,slow)
assert.equal((await request('medium/'+leader.id)).status,404)
await submit(slow,0)
await submit(await flight('easy','Fourth',{bias:9}),0)
const cutoffTie=await flight('easy','Sam',{bias:8,interval:6})
assert.equal(sum(cutoff),sum(cutoffTie))
assert.notDeepEqual(cutoff.bytes,cutoffTie.bytes)
await submit(cutoffTie,0)
await checkBoard('easy',[leader,better,cutoff])

// Two simultaneous submissions should both displace the two lowest
// remaining flights, independent of which write reaches storage first.
const [a,b]=await Promise.all([flight('easy','Jack',{bias:3}),flight('easy','Jill',{bias:1})])
const raced=await Promise.all([a,b].map(run=>request('easy',run)))
for(const res of raced)assert.equal(res.status,201)
await checkBoard('easy',[b,a,leader])
await checkReplay('easy/'+cutoff.id,cutoff)
assert.equal((await request('easy/'+slow.id)).status,404)

// High Mesa improves the approach by more than it loses on landing.
// Pine Hollow does the opposite. Neither phase alone can decide the winner.
// M1 recovers from a wide approach. D'Arcy tracks center but never decrabs.
const mesa=await flight('medium','M1',{approachBias:55,pedals:'tap'})
const betterMesa=await flight('medium',"D'Arcy",{pedals:'centered'})
const centered=await decode(betterMesa.bytes)
assert.ok(centered.manualRudder && centered.slipModel && centered.mesaV2 && centered.pedalModel && centered.rolloutV2)
assert.equal(centered.recordGeneration,L.recordGeneration)
assert.ok(centered.changes.every(move=>!move.rudder))
const pine=await flight('hard','P1',{approachBias:0,bias:-3}),betterPine=await flight('hard','𐐀'.repeat(24))
assert.ok(mesa.record.landing>betterMesa.record.landing && pine.record.approach>betterPine.record.approach)
assert.ok(sum(betterMesa)>sum(mesa) && sum(betterPine)>sum(pine))
for(const run of [mesa,betterMesa,pine,betterPine])await submit(run,1)
await checkBoard('medium',[betterMesa,mesa])
await checkBoard('hard',[betterPine,pine])

// Earlier submissions win ties even with different splits between phases.
const notch=await flight('impossible','N1',{approachBias:.8,bias:.02,interval:2}),lower=await flight('impossible','N2',{bias:1})
const tie=await flight('impossible','N3',{bias:.4,interval:2})
assert.equal(sum(notch),sum(tie))
assert.notEqual(notch.record.approach,tie.record.approach)
await submit(lower,1)
await submit(notch,1)
await submit({...tie,device:notch.device},0)
await submit(tie,2)
await checkBoard('impossible',[notch,tie,lower])

// Fill all remaining podiums and check every medal's replay.
for(const course of courses){
  if(course==='easy' || course==='impossible')continue
  const board=course==='medium'?[betterMesa,mesa]:course==='hard'?[betterPine,pine]:[]
  for(let i=1;board.length<3;i++){
    const run=await flight(course,'Pilot '+i,{bias:i/50})
    const rank=1+board.filter(r=>sum(r)>=sum(run)).length
    await submit(run,rank)
    board.splice(rank-1,0,run)
  }
  await checkBoard(course,board)
}
const medals=await list()
assert.equal(medals.length,courses.length*3)
assert.equal(new Set(medals.map(row=>row.id)).size,medals.length)
for(const course of ['river','engine']){
  const winner=medals.find(row=>row.course===course && row.rank===1)
  assert.ok(winner.id>expansionOffset)
  assert.equal((await request(course+'/'+leader.id)).status,404)
  assert.equal((await request('easy/'+winner.id)).status,404)
  const duplicate=await flight(course,'Pilot 1',{bias:1/50})
  await submit(duplicate,0)
  assert.equal((await request(course==='river'?'engine':'river',duplicate)).status,422)
}
assert.deepEqual(await list(),medals)
if(process.env.RECORDS_LEGACY){
  for(const [i,course] of originals.entries()){
    for(const [table,offset] of archives)await checkReplay(course+'/'+(offset+i+1),await legacyFlight(course,table))
  }
}
console.log('Verified',courses.length,'Top 3 boards, combined scores, tie order, evictions, concurrent writes, invalid submissions and replay downloads.')
