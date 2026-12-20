// Run with node tests/landing-sessions.mjs. A scoring reset only retires scores.
import assert from 'node:assert/strict'
import Landing from '../landing/flight.js'
import flightLog from '../landing/sessions.js'

const generation=Landing.recordGeneration
assert.ok(Number.isInteger(generation))
const saved=new Map([
  ['landing-lab.notch.best','999'],
  ['landing-lab.daily.today','{"used":3,"best":998}'],
  ['landing-lab.runway-markers','off'],
  ['landing-lab.pilot.impossible','pilot-key'],
  ['sqs.access','1']
])
const before=new Map(saved)
const storage={getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)}
const log=flightLog(storage,generation)
assert.equal(log.nightBest(),0)
assert.deepEqual(log.read('today'),{used:0,best:0})
assert.equal(log.begin('today'),1)
assert.equal(log.finish('today',622),622)
const stop={env:{night:true},start:'final',ended:true,speed:0,settledTime:2,
  wheels:{left:{down:true},right:{down:true},nose:{down:true}}}
assert.equal(log.finishNight(stop,995,true),false)
assert.ok(log.finishNight(stop,650,false))
assert.ok(log.finishNight(stop,540,false))
const reload=flightLog(storage,generation)
assert.equal(reload.nightBest(),650)
assert.deepEqual(reload.read('today'),{used:1,best:622})
const next=flightLog(storage,generation+1)
assert.equal(next.nightBest(),0)
assert.deepEqual(next.read('today'),{used:0,best:0})
for(const [key,value] of before)assert.equal(saved.get(key),value)
console.log('Landing score generations, Notch star and preserved settings passed')
