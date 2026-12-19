// Compare a manual High Mesa recording with the assisted replay layout.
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
},{widths:'320,390,1366'})
