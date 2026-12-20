import assert from 'node:assert/strict'
import L from '../landing/flight.js'

const start=()=>L.initial('final',L.practice('medium'),true)

// Compare mirror pedal inputs from the same state to cancel the crosswind
// bias. Air rudder response fades with speed, loaded nose steering increases.
function response(base,speed){
  const rates=[-.1,.1].map(rudder=>{
    const f=structuredClone(base)
    Object.assign(f,{yaw:0,yawRate:0,rudder:0,track:0,sideSpeed:0,speed})
    const duration=f.contact?.15:.35
    for(let i=0;i<duration/L.dt;i++)L.advance(f,{pull:0,turn:0,rudder},L.dt)
    return f.yawRate
  })
  return (rates[1]-rates[0])/2
}
const air=start()
assert.ok(air.mesaV2)
const slow=response(air,.8*air.env.trim)
assert.ok(slow>0 && response(air,air.env.trim)>1.15*slow)

// Let the airplane touch down still crabbed, then watch its individual
// wheels take the load. Crosswind must continue even during braking.
const f=start()
let partial=false,loaded=false,maxScrub=0,sideLoad=0,windMin=Infinity,windMax=0
while(!f.ended && f.time<60){
  L.advance(f,{...L.demo(f),rudder:0},L.dt)
  if(!f.contact)continue
  const {left,right,nose}=f.grip
  for(const grip of [left,right,nose])assert.ok(grip>=0 && grip<=1)
  if(f.rollTime<.105){
    assert.ok(Math.abs(f.yaw-f.contact.drift)<.25,'No abrupt heading change on first contact')
    if(left>right && left<1 && !nose)partial=true
  }
  if(f.rollTime>4 && left===1 && right===1 && nose===1 && !loaded){
    assert.ok(response(f,45)>response(f,90)*1.25)
    loaded=true
  }
  maxScrub=Math.max(maxScrub,f.tireScrub)
  sideLoad=Math.max(sideLoad,-f.sideG)
  windMin=Math.min(windMin,f.wind.cross/L.KNOT)
  windMax=Math.max(windMax,f.wind.cross/L.KNOT)
}
assert.ok(f.ended && !f.reason && f.rollTime>=6)
assert.ok(partial && loaded)
assert.ok(maxScrub>.5 && sideLoad>.05 && f.tireScrub===0)
assert.ok(windMin>2 && windMax-windMin>1,'Wind and gusts persist through rollout')
assert.ok(f.x<-15,'Leaving the pedals neutral should have consequences')

// A hard touchdown can bounce clear of the runway. Grip and squeal must
// reset but the airplane should keep its angular velocity.
const bounce=start()
while(!bounce.ended && !bounce.bounces && bounce.time<60){
  const c=L.demo(bounce)
  if(bounce.h<12 && !bounce.contact)c.pull=0
  L.advance(bounce,{...c,rudder:0},L.dt)
}
assert.ok(bounce.bounces && !bounce.contact)
assert.deepEqual(bounce.grip,{left:0,right:0,nose:0})
assert.equal(bounce.tireScrub,0)
assert.ok(Math.abs(bounce.yawRate)>.1)
console.log('High Mesa yaw inertia, wind, tire loading, steering and bounce checks passed')
