// Check the original High Mesa trial, a pre-pedal recording and the current courses.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'
import L from '../landing/flight.js'
import R from '../landing/replay.js'
import {encode,token} from '../landing/recording.js'

const hub=new URL('landing/high-mesa/',process.env.BASE||'http://127.0.0.1:8765/')
const f=L.initial('final',L.practice('medium')),tape=L.inputTape(),history=[]
f.manualRudder=true
R.record(history,f)
while(!f.ended && f.time<60){
  tape.step(f,{pull:-.16,turn:0,rudder:f.time<2?-.6:f.time<3?.8:f.time<4?0:.25})
  R.record(history,f)
}
assert.equal(f.reason,'Canyon impact')
const flight=token(await encode(f,tape,'manual'))
const legacy='U1EBAQAAAKULAM1rmg6N97aaBAD1UQC_gr0D'

// Record opposite corrections on every course. Scrub back from Landing
// to Approach and check that the viewer shows exactly the recorded pedals.
const current=[]
for(const course of Object.keys(L.airports)){
  const run=L.initial('final',L.practice(course,479),true),inputs=L.inputTape()
  let controls
  while(!run.ended && run.time<60){
    if(inputs.steps%4===0){
      controls=L.demo(run)
      if(run.time<2)controls.rudder=run.time<.75?-.25:.25
    }
    inputs.step(run,controls)
  }
  const route=new URL('../'+run.env.slug+'/',hub)
  route.hash='replay='+token(await encode(run,inputs,'manual'))
  current.push(route.href)
}

await diagramTest(async({p})=>{
  await p.goto(hub.href+'#replay='+flight)
  await p.waitForFunction(()=>document.querySelector('#peakLoad')?.textContent.includes(' g'))
  const control=p.locator('.replayRudder'),slider=p.locator('.seek input')
  const seek=time=>slider.evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},time)
  // Measure the rendered footplates, including their transforms, in one frame.
  const pedals=()=>control.evaluate(svg=>{
    const box=el=>el.getBoundingClientRect()
    const r=box(svg),yoke=box(document.querySelector('.replayYoke'))
    const left=box(svg.querySelector('.replayLeftPedal')),right=box(svg.querySelector('.replayRightPedal'))
    const bar=box(svg.querySelector('.replayTravel')),dot=svg.querySelector('.replayTravel circle')
    const x=b=>b.left+b.width/2-r.left,y=b=>b.top+b.height/2-r.top
    return {
      beside:(r.right<=yoke.left+1 || yoke.right<=r.left+1) && r.top<yoke.bottom && yoke.top<r.bottom,
      below:bar.top>=Math.max(left.bottom,right.bottom)-1 && bar.bottom<=box(document.querySelector('.transport')).top+1,
      middle:(x(left)+x(right))/2,bar:x(bar),dot:x(box(dot)),cx:Number(dot.getAttribute('cx')),
      left:y(left),right:y(right)
    }
  })
  async function centered(){
    assert.ok(await control.isVisible())
    const frame=await pedals()
    assert.ok(frame.beside,'Pedals and yoke should sit side by side')
    assert.ok(frame.below && Math.abs(frame.bar-frame.middle)<1,'Travel scale centered under the pair')
    assert.ok(frame.cx===0 && Math.abs(frame.dot-frame.bar)<1,'Marker starts centered')
    assert.ok(Math.abs(frame.left-frame.right)<1,'Feet level at neutral')
    return frame
  }
  async function checkMotion(neutral,value){
    const frame=await pedals(),sign=Math.sign(value)
    assert.ok(Math.abs(frame.cx-23*value)<.001 && (frame.dot-neutral.dot)*sign>0,'Marker follows recorded rudder')
    assert.ok((frame.left-neutral.left)*sign>0 && (neutral.right-frame.right)*sign>0,
      'The pressed pedal moves away as the other comes back')
    assert.ok(frame.below,'Pedal travel must stay clear of the scale')
    return frame
  }
  await p.locator('[data-clip=approach]').click()
  const neutral=await centered()
  for(const t of [.1125,1,2.65]){
    await seek(t)
    await checkMotion(neutral,R.sample(history,t).rudder)
  }
  await seek(3.5)
  assert.deepEqual(await centered(),neutral)
  await seek(f.time+.05)
  const atImpact=await checkMotion(neutral,history.at(-1).rudder)
  await slider.press('End')
  assert.equal(await control.getAttribute('aria-label'),'Rudder at impact, 25% right')
  assert.deepEqual(await pedals(),atImpact)
  await p.locator('.cameraMode').click()
  assert.deepEqual(await pedals(),atImpact)
  // A replay saved under the old difficulty URL should route to the same field.
  await p.goto(new URL('../intermediate/?legacy=1#replay='+legacy,hub).href)
  await p.locator('.replayYoke').waitFor()
  assert.equal(p.url(),hub.href+'?legacy=1#replay='+legacy)
  assert.equal(await control.count(),0)
  for(const url of current){
    await p.goto(url)
    await control.waitFor()
    for(const wheel of ['#yoke', '.replayYoke .grips']){
      const bird=p.locator(wheel+' use[href="#squawk"]')
      assert.equal(await bird.count(),1)
      if(wheel.startsWith('.'))assert.ok((await bird.boundingBox())?.width>0,'Visible yoke badge')
    }
    await p.locator('[data-clip=approach]').click()
    const start=await centered()
    for(const [time,value] of [[.5,-.25],[1.5,.25]]){
      await seek(time)
      await checkMotion(start,value)
    }
  }
},{widths:'320,390,1366'})
