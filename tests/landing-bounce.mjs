// Reproduce the pair of one-percent-apart roll inputs at River Bend with
// the old controls. Regrade those same impacts to isolate scoring changes.
import assert from 'node:assert/strict'
import L from '../landing/flight.js'

function river(turn,generation){
  const f=L.initial('final',L.practice('river',479,generation),true)
  f.recordGeneration=generation
  const tape=L.inputTape()
  while(!f.ended && f.time<72){
    const stick=L.demo(f)
    if(f.contact)stick.turn=turn
    tape.step(f,stick)
  }
  assert.ok(f.ended && !f.reason)
  return f
}
const jump=river(.04,5), smooth=river(.05,5)
assert.equal(jump.impacts[0].sink,smooth.impacts[0].sink)
assert.equal(jump.bounces,1)
assert.ok(jump.bounceHeight>1/12 && jump.bounceHeight<.09)
assert.ok(Math.abs(jump.impacts[1].scrub)>5)
assert.equal(L.score(jump),300)
assert.equal(L.score(smooth),990)
assert.equal(jump.brakeTime,undefined)

const current=[river(.04,6),river(.05,6)]
assert.ok(current.every(f=>L.score(f)>=700))
assert.ok(Math.abs(L.score(current[0])-L.score(current[1]))<250)

const rerated={...jump,recordGeneration:6}
assert.ok(L.score(rerated)>=700)
assert.match(L.grade(rerated).text,/sideways/)
assert.deepEqual(L.report(rerated).approach,L.report(jump).approach)
const aligned={...jump.impacts[1],scrub:0,lateral:0,drift:0}
function recovery(height,changes={},extra=[]){
  const impacts=[jump.impacts[0],{...aligned,...changes},...extra]
  const f={...rerated,impacts,contact:impacts.at(-1),bounces:impacts.length-1,bounceHeight:height}
  const g=L.report(f).landing
  assert.equal(g.points,L.score(f))
  assert.equal(g.letter,L.scoreLetter(g.points))
  return g
}
const skip=recovery(jump.bounceHeight)
assert.equal(skip.letter,'A')
assert.ok(L.score(rerated)<skip.points && skip.points<L.score(smooth))
let previous=skip.points
for(const height of [.4,.9,2,3,4.1]){
  const {points}=recovery(height)
  assert.ok(points<previous)
  previous=points
}
assert.equal(previous,0)
assert.ok(recovery(.4,{sink:200}).points<recovery(.4).points)
assert.ok(recovery(.4,{sink:10,drift:3}).points<recovery(.4).points)
assert.equal(recovery(.4,{sink:510}).letter,'F')
assert.equal(recovery(.4,{first:['nose']},[aligned]).letter,'F')
const repeat=recovery(.1,{},[aligned])
assert.ok(repeat.points>0 && repeat.points<skip.points)

// The brakes never apply in the air. A short skip preserves the timer
// while a long rebound restarts the delay. Both must register two hits.
function brakeAfterBounce(pull){
  const f=L.initial('final',L.practice('easy',479),true)
  let atRelease
  while(!f.ended && f.impacts.length<2 && f.time<60){
    const stick=L.demo(f)
    if(!f.contact && f.h<12)stick.pull=pull
    L.advance(f,stick,L.dt)
    if(f.bounces && !f.contact){
      atRelease??=f.brakeTime
      assert.equal(f.brakeTime,atRelease)
      assert.equal(f.grip.left+f.grip.right+f.grip.nose,0)
    }
  }
  assert.equal(f.impacts.length,2)
  assert.ok(atRelease>0)
  assert.equal(f.rollTime,0)
  return f.brakeTime/atRelease
}
assert.ok(brakeAfterBounce(.4)>.75)
assert.equal(brakeAfterBounce(0),0)
console.log('Rebound grading, recovery, brake timing and original River Bend scores passed')
