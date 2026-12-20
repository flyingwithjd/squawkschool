// Check the original High Mesa trial, a pre-pedal recording and the current courses.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'
import L from '../landing/flight.js'
import R from '../landing/replay.js'
import {encode,token} from '../landing/recording.js'

const hub=new URL('landing/intermediate/',process.env.BASE||'http://127.0.0.1:8765/')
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
  const route=new URL('../'+run.env.label.toLowerCase()+'/',hub)
  route.hash='replay='+token(await encode(run,inputs,'manual'))
  current.push(route.href)
}

await diagramTest(async({p})=>{
  await p.goto(hub.href+'#replay='+flight)
  await p.waitForFunction(()=>document.querySelector('#peakLoad')?.textContent.includes(' g'))
  const control=p.locator('.replayRudder'),slider=p.locator('.seek input')
  const cx=async()=>Number(await control.locator('circle').getAttribute('cx'))
  assert.ok(await control.isVisible())
  assert.ok(await control.evaluate(el=>{
    const r=el.getBoundingClientRect()
    return r.top>=document.querySelector('.replayYoke').getBoundingClientRect().bottom-1 &&
      r.bottom<=document.querySelector('.transport').getBoundingClientRect().top+1
  }))
  await p.locator('[data-clip=approach]').click()
  for(const t of [0,.1125,1,2.65,3.5]){
    await slider.evaluate((el,time)=>{el.value=time;el.dispatchEvent(new Event('input'))},t)
    assert.ok(Math.abs(await cx()-23*R.sample(history,t).rudder)<1e-4)
  }
  await slider.press('End')
  assert.equal(await control.getAttribute('aria-label'),'Rudder at impact, 25% right')
  const atImpact=await cx()
  await p.locator('.cameraMode').click()
  assert.equal(await cx(),atImpact)
  await p.goto(hub.href+'?legacy#replay='+legacy)
  await p.locator('.replayYoke').waitFor()
  assert.equal(await control.count(),0)
  for(const url of current){
    await p.goto(url)
    await control.waitFor()
    await p.locator('[data-clip=approach]').click()
    for(const [time,value] of [[.5,-.25],[1.5,.25]]){
      await slider.evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},time)
      assert.ok(Math.abs(await cx()-23*value)<.001)
    }
  }
},{widths:'320,390,1366'})
