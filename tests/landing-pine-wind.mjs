import assert from 'node:assert/strict'
import L from '../landing/flight.js'

// Fly the same approach twice. Leave the ailerons centered through the
// last gap on the second pass, then resume corrections at the threshold.
function approach(late,shortField=false) {
  // Preserve the original yoke-only regression and its seeded trees.
  const f=L.initial('final',L.practice('hard',479,shortField?L.recordGeneration:4),shortField)
  const drift=L.groundVelocity(f).x/f.wind.cross
  if(shortField)assert.ok(Math.abs(drift)<.01, 'start crabbed onto the centerline')
  else assert.ok(drift>.5 && drift<.9, 'partial wind correction at entry')
  let squall=0, gap=0, bank=0, sheltered=0, samples=0
  while(!f.ended && f.time<60){
    const input=L.demo(f)
    if(late && f.s>=-275 && f.s<0)input.turn=0
    L.advance(f,input,L.dt)
    const fromRight=-f.wind.cross/L.KNOT
    if(f.s>=-1000 && f.s<-600)squall=Math.max(squall,fromRight)
    if(f.s>=-275 && f.s<0){
      gap=Math.max(gap,fromRight)
      bank=Math.max(bank,-f.bank)
    }
    if(f.s>=50 && f.s<210){
      // The shorter clearing exposes a brief gap between stands.
      sheltered=shortField?sheltered+fromRight:Math.max(sheltered,fromRight)
      samples++
    }
  }
  assert.ok(squall>10 && gap>8 && gap<squall, 'a second, milder gust over the gap')
  if(shortField)assert.ok(sheltered/samples>0 && sheltered/samples<5, 'reduced average wind in the flare')
  else assert.ok(sheltered>0 && sheltered<3, 'shelter inside the tree line')
  assert.ok(f.ended && !f.reason && f.contact, 'the gust is recoverable')
  return bank
}
approach(false,true)
assert.ok(approach(false)<2, 'a timely correction can keep the wings level')
assert.ok(approach(true)>4, 'missing the correction should roll the airplane left')
console.log('Pine Hollow entry, squall, gap gust and recovery passed')
