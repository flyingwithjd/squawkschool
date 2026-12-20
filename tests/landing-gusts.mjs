import assert from 'node:assert/strict'
import L from '../landing/flight.js'
import weather from '../landing/weather.js'

// Hold the camera still to separate wind drift from banking, yaw and
// forward motion. Compare brightness inside the opaque cloud deck and
// opacity in the thinner mist beneath it.
const width=140, height=32
const camera={ca:1,sa:0,sp:0,cp:1,inv:{a:1/200,b:0,c:0,d:1/200,e:-.35,f:-.14}}
function fog(f,reduced=false){
  const frame={width,height,data:new Uint8ClampedArray(width*height*4)}
  weather.paint(frame,f,f.h+5.25,camera,reduced)
  const channel=f.env.cloud && f.h+5.25>f.env.cloud.base ? 1 : 3
  return frame.data.filter((_,i)=>i%4===channel)
}
function difference(before,after,shift){
  let total=0
  for(let y=0;y<height;y++)for(let x=6;x<width-6;x++){
    const i=x+y*width
    total+=Math.abs(before[i]-after[i+shift])
  }
  return total
}
for(const [course,peak,lull,second] of [['hard',14.3,16.3,20],['impossible',18.5,20,22]]){
  const f=L.initial('final',L.practice(course))
  assert.equal(f.windTravel,0)
  function advanceTo(time){
    while(f.time<time){
      assert.ok(!f.ended)
      const x=f.windTravel
      L.advance(f,L.demo(f),L.dt)
      assert.ok(f.windTravel<x,'wind from the right must keep moving left as a gust subsides')
    }
    return weather.gust(f)
  }
  if(f.env.cloud){
    advanceTo(5)
    assert.ok(f.h+5.25>f.env.cloud.base)
    const deck=fog(f), drift=fog({...f,windTravel:f.windTravel-1.8})
    assert.ok(difference(deck,drift,-3)<difference(deck,drift,3)*.75,
      'Pine Hollow cloud texture should move left during descent')
  }
  const first=advanceTo(peak)
  const x=f.windTravel
  advanceTo(peak+.08)
  const after=fog(f)
  assert.ok(f.windTravel<x-1.3,'travel must reflect the stronger wind at the peak')
  // Freeze the projection at the second frame and rewind only the air.
  const oldAir={...f,windTravel:x}
  const reference=fog(oldAir)
  assert.ok(difference(reference,after,-4)<difference(reference,after,4)*.75,
    course+' should carry the mist to the left')
  assert.deepEqual(fog(oldAir,true),fog(f,true),'reduced motion suppresses drift')
  assert.notDeepEqual(after,fog(f,true))
  const quiet=advanceTo(lull)
  const next=advanceTo(second)
  assert.ok(first>next && next>.25 && quiet<.1,'two distinct gusts with a lull between')
}

// A stronger steady river wind changes the speed readout, not the gust bar.
const river=L.initial('final',L.practice('river'),true)
river.wind={...river.wind,cross:-8*L.KNOT,burst:0}
assert.equal(weather.gust(river),0)
river.wind.burst=1.5
assert.ok(weather.gust(river)>.5 && weather.gust(river)<1)
