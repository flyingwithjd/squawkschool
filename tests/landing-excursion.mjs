// The same recorded tire position must drive scoring, the edge marker and the timeline.
import assert from 'node:assert/strict'
import L from '../landing/flight.js'
import R from '../landing/replay.js'
import damage from '../landing/damage.js'

function fly(field,offset,turn=0,pull=0,from=100){
  const env=L.practice(field)
  const f=L.initial('final',env,env.engineOut || env.riverBend || env.shortPine), history=[]
  R.record(history,f)
  while(!f.ended && f.time<80){
    L.advance(f,f.time>=from?{turn,pull}:L.demo({...f,x:f.x-offset}),L.dt)
    R.record(history,f)
  }
  assert.ok(f.ended)
  return {f,history}
}
for(const [args,key,side,touchdown] of [
  [['medium',-47.9],'left',-1,true],
  [['medium',45.9],'right',1,true], // left touches first, right is still airborne
  [['medium',50.9,.02,.16,24],'nose',1,true],
  [['medium',43.9,.02,.16,24],'right',1,false],
  [['medium',-43.9,-.08,.12,24],'left',-1,false],
  [['medium',45.9,.18,.07,23],'right',1,true],
  [['hard',12.9],'right',1,true]
]){
  const {f,history}=fly(...args), hit=f.excursion
  assert.equal(damage.assess(f),null)
  assert.equal(L.grade(f).letter,'F')
  const report=L.report(f)
  assert.deepEqual(Object.keys(report),['failure'])
  assert.equal(report.failure.letter,'F')
  assert.equal(report.failure.title,touchdown?'Landed off runway':'Drifted off runway')
  assert.equal(L.score(f),0)
  assert.equal(hit.key,key)
  assert.equal(hit.time,history.at(-1).time)
  assert.equal(hit.touchdown,touchdown)
  assert.equal(hit.side,side)
  assert.equal(hit.edge,side*f.env.width/2)
  const wheel=L.tire(R.sample(history,hit.time),key)
  assert.equal(wheel.x,hit.x)
  assert.equal(wheel.s,hit.s)
  assert.equal(hit.outside,(wheel.x-hit.edge)*side)
  assert.ok(hit.outside>0)
  if(args[1]===45.9 && args.length===2){
    const first=f.impacts[0]
    assert.deepEqual(first.first,['left'])
    assert.ok(L.tire(R.sample(history,first.time),'right').x>hit.edge)
    assert.ok(hit.time>first.time+1,'Airborne outside wheel must not end the flight')
    assert.ok(f.touches.some(t=>t.time===hit.time && t.key==='right'))
  }
  if(!touchdown){
    assert.ok(f.impacts[0].time<hit.time)
    assert.ok((L.tire(history.at(-2),key).x-hit.edge)*side<=0)
    assert.equal(R.distanceOut(hit.outside),'under 1 in')
  }
}
assert.equal(R.distanceOut(.4),'5 in')
assert.equal(R.distanceOut(12.41),'12.4 ft')
for(const field of Object.keys(L.airports)){
  const {f}=fly(field,0)
  assert.equal(f.reason,'')
  assert.ok(!f.excursion)
}
const crash=fly('medium',50.9,0,-.22,23).f
assert.ok(crash.x>crash.env.width/2)
assert.ok(!crash.excursion)
assert.equal(damage.assess(crash)?.kind,'nose')
assert.equal(L.grade(crash).title,'Excessive impact')
console.log('Wheel contact, rollout, airborne wheel and crash precedence passed')
