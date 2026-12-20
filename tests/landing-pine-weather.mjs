import assert from 'node:assert/strict'
import L from '../landing/flight.js'
import W from '../landing/weather.js'
import field from '../landing/airfield.js'

const f=L.initial('final',L.practice('hard'),true)
f.env.storm=[]
const frame={width:1,height:1,data:new Uint8ClampedArray(4)}
// Sample the actual camera ray toward a runway station, including rays
// which don't enter the deck until beyond the last nearby cloud sample.
function opacity(station,reduced,sky=false){
  const eye=f.h+5.25
  const inv={a:0,b:0,c:0,d:0,e:0,f:sky?-.16:eye/(station-f.s)}
  W.paint(frame,f,eye,{ca:1,sa:0,cp:1,sp:0,inv},reduced,sky)
  return frame.data[3]/255
}
for(const time of [0,3,6,10,14,20]){
  while(f.time<time)L.advance(f,L.demo(f),L.dt)
  for(const reduced of [false,true]){
    const visible=[0,f.env.aim,f.env.length].map(s=>1-opacity(s,reduced))
    if(time<10){
      assert.ok(visible.every(v=>v===0),'runway hidden through cloud entry')
      assert.equal(W.approachOpacity(f),1)
    }else if(time===10){
      assert.ok(visible[0]>0 && visible[0]<1,'partial visibility at breakout')
      assert.ok(visible[0]>visible[2],'near lights emerge before runway end')
    }else{
      assert.ok(visible.every(v=>v>.95),'clear view of the strip below cloud')
      assert.ok(opacity(null,reduced,true)>.8,'ceiling stays above the clearing')
      assert.equal(W.approachOpacity(f),0)
    }
  }
}
assert.deepEqual(field.markings(f.env.width,f.env.length,f.env),[],'Pine Hollow grass stays unpainted')
const lights=field.pineLights(f.env)
assert.ok(lights.every(({x})=>Math.abs(x)>f.env.width/2))
assert.equal(lights.filter(({s})=>s===0).length,6)
assert.equal(lights.filter(({s})=>s===f.env.length).length,6)
assert.ok(f.env.trees.every(t=>Math.abs(t.x)>=620 || Math.abs(t.s-L.creekBed(t.x))>33+t.r))
console.log('Pine Hollow cloud entry, breakout, storm ceiling, lights and creek passed')
