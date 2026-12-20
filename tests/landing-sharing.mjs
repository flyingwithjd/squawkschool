// Exercise both handoffs in a browser with a separate viewer profile.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'
import L from '../landing/flight.js'
import {encode,fromToken} from '../landing/recording.js'
import {readFile} from 'node:fs/promises'

const hub=new URL('landing/',process.env.BASE||'http://127.0.0.1:8765/')
const f=L.initial('final',L.practice('impossible')),tape=L.inputTape()
let controls,sample
while(!f.ended && tape.steps<120*60){
  if(tape.steps%4===0)controls=L.demo(f)
  tape.step(f,controls)
  if(tape.steps===22*120)sample={pull:f.pull,turn:f.turn,wind:Math.round(f.wind.cross/L.KNOT)}
}
assert.ok(!f.reason && f.speed===0)
const good=await encode(f,tape,'manual')
assert.deepEqual([...good.slice(0,2)],[31,139])

await diagramTest(async({p,width,press})=>{
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:v=>window.sharedLink=v}}))
  await p.goto(new URL('intro/',hub).href)
  await p.locator('#fly').waitFor()
  await p.evaluate(()=>{
    const raf=window.requestAnimationFrame,queue=[]
    try{
      window.requestAnimationFrame=fn=>queue.push(fn)
      document.querySelector('#sound').click()
      document.querySelector('#fly').click()
      const start=performance.now()
      for(let i=0;i<600 && document.getElementById('overlay').hidden;i++){
        // Hold the right pedal late on final for a repeatable crash replay.
        if(i===170)window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}))
        for(const action of queue.splice(0))action(start+i*100)
      }
    }finally{
      window.requestAnimationFrame=raf
      queue.forEach(action=>raf(action))
    }
  })
  const outcome=await p.locator('.flight-failure').innerText()
  const start=Number(await p.locator('.seek input').getAttribute('min'))
  assert.ok(start>0)
  assert.ok(await p.locator('.replayYoke').isVisible())
  assert.ok(await p.locator('.replayWind').isVisible())
  assert.ok(await p.locator('.replayRudder').isVisible())
  await press(p.locator('#share-replay'))
  await press(p.locator('#copy-replay'))
  const url=await p.evaluate(()=>window.sharedLink)
  assert.ok(url.startsWith(new URL('valley/#replay=',hub).href))
  const [download]=await Promise.all([p.waitForEvent('download'),press(p.locator('#save-replay'))])
  assert.ok(download.suggestedFilename().endsWith('.squawk'))
  const saved=await readFile(await download.path())
  assert.deepEqual(saved,Buffer.from(fromToken(new URL(url).hash.slice(8))))
  await press(p.locator('#cancel-share'))
  await press(p.locator('#options .primary'))
  await p.locator('#fly').waitFor()

  const viewer=await p.context().browser().newContext({viewport:{width,height:width<390?640:844},isMobile:width<700,reducedMotion:'reduce'})
  try{
    const page=await viewer.newPage()
    page.setDefaultTimeout(8000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(url)
    await page.locator('#gate-code').waitFor()
    assert.ok(await page.locator('#replayPanel').isHidden())
    await page.evaluate(()=>{
      localStorage.setItem('sqs.access','1')
      localStorage.setItem('landing-lab.notch.best','998')
    })
    await page.reload()
    await page.locator('#share-replay').waitFor()
    assert.equal(await page.locator('#title').textContent(),'Shared replay')
    assert.equal(await page.locator('.flight-failure').innerText(),outcome)
    await page.waitForFunction(()=>document.querySelector('#peakLoad')?.textContent.includes(' g'))
    const wind=page.locator('.replayWind')
    const checkWind=async (knots,source)=>{
      assert.equal(await wind.locator('span:not(.windFrom)').textContent(),knots+' kt')
      assert.equal(await wind.locator('.windFrom').textContent(),'From '+source)
      assert.ok(await wind.locator('.windFrom').isVisible())
      assert.ok((await wind.getAttribute('aria-label')).startsWith('Crosswind '+knots+' knots from the '+source+','))
    }
    const seek=page.locator('.seek input')
    const approach=page.locator('[data-clip=approach]'),landing=page.locator('[data-clip=landing]')
    assert.equal(await landing.getAttribute('aria-pressed'),'true')
    assert.ok(Math.abs(Number(await seek.inputValue())-start)<.001)
    await seek.press('End')
    assert.ok(await page.locator('.replayWind').getByText('At impact').isVisible())
    assert.equal(await page.locator('.replayRudder').getAttribute('aria-label'),'Rudder at impact, 100% right')
    await approach.click()
    assert.equal(await seek.inputValue(),'0')
    assert.equal(await page.locator('.play').getAttribute('aria-label'),'Play replay')
    assert.ok(await wind.getByText('Gust').isVisible())
    await checkWind(2,'left')
    await page.locator('#dismiss').click()
    await page.locator('#fly').waitFor()
    assert.equal(new URL(page.url()).hash,'')
    await page.locator('#landing-home').click()
    await page.locator('#open-replay').waitFor()
    await page.locator('#replay-file').setInputFiles({name:'close.squawk',mimeType:'application/octet-stream',buffer:Buffer.from(good)})
    await page.locator('.phase-grade').first().waitFor()
    assert.equal(await page.locator('#kicker').textContent(),'The Notch')
    assert.equal(await page.locator('#best').textContent(),'','A retired Notch star stays off the viewer’s footer')
    assert.deepEqual(await page.evaluate(()=>Object.entries(localStorage).filter(([key])=>key.startsWith('landing-lab.notch.best'))),
      [['landing-lab.notch.best','998']],'Watching a replay never earns or overwrites a star')
    const landingTime=Number(await seek.inputValue())
    assert.ok(Math.abs(landingTime-(f.impacts[0].time-10))<.001)
    assert.equal(await landing.getAttribute('aria-pressed'),'true')
    assert.ok(await page.locator('.replayInputs').evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.top>=0 && r.left>=0 && r.right<=innerWidth && r.bottom<=document.querySelector('#options').getBoundingClientRect().top
    }),'The pilot inputs and wind must be in view when a shared replay opens')
    const inputs=()=>page.locator('.replayYoke,.replayWind').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')))
    const touchdown=await inputs()
    const camera=page.locator('.cameraMode')
    assert.equal(await camera.getAttribute('aria-pressed'),'false')
    assert.equal(await camera.textContent(),'Chase')
    assert.equal(await camera.getAttribute('aria-label'),'Chase view. Switch to rear view')
    const frame=()=>page.locator('.film canvas').evaluate(el=>el.toDataURL())
    const chase=await frame()
    await camera.click()
    assert.equal(await camera.getAttribute('aria-pressed'),'true')
    assert.equal(await camera.textContent(),'Rear')
    assert.equal(await camera.getAttribute('aria-label'),'Rear view. Switch to chase view')
    assert.ok(chase!==await frame(),'Rear and Chase must frame the aircraft differently')
    assert.equal(Number(await seek.inputValue()),landingTime)
    assert.equal(await page.locator('.play').getAttribute('aria-label'),'Play replay')
    assert.deepEqual(await inputs(),touchdown)
    await approach.click()
    assert.equal(await camera.getAttribute('aria-pressed'),'true')
    assert.equal(await approach.getAttribute('aria-pressed'),'true')
    assert.equal(await seek.inputValue(),'0')
    const first=await inputs()
    await seek.evaluate(e=>{e.value=22;e.dispatchEvent(new Event('input'))})
    const next=await inputs()
    assert.notEqual(first[0],next[0])
    assert.notEqual(first[1],next[1])
    const yoke=await page.locator('.replayYoke').evaluate(el=>({
      angle:el.querySelector('.grips').transform.baseVal.getItem(1).angle,
      pull:el.querySelector('.pullMark').transform.baseVal.getItem(0).matrix.f
    }))
    assert.ok(Math.abs(yoke.angle-sample.turn*30)<.001)
    assert.ok(Math.abs(yoke.pull-sample.pull*16)<.001)
    assert.ok(sample.wind<0)
    await checkWind(-sample.wind,'right')
    await seek.press('Home')
    assert.deepEqual(await inputs(),first)
    await page.locator('.film canvas').press('ArrowLeft')
    assert.ok(await page.locator('.resetView').isVisible())
    await landing.click()
    assert.ok(await page.locator('.resetView').isVisible())
    assert.equal(await camera.getAttribute('aria-pressed'),'true')
    await page.locator('.resetView').click()
    assert.ok(await page.locator('.resetView').isHidden())
    await camera.click()
    assert.ok(chase===await frame(),'Returning to Chase must restore the shot at the same time')
    assert.equal(Number(await seek.inputValue()),landingTime)
    assert.deepEqual(await inputs(),touchdown)
    assert.ok(await page.locator('.sheet').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
    await page.goBack()
    await page.locator('#open-replay').waitFor()
    await page.goto(url.slice(0,-3))
    await page.locator('#overlay[data-page=notice]').waitFor()
    await page.locator('#dismiss').click()
    await page.locator('#fly').waitFor()
    assert.deepEqual(errors,[])
  }finally{await viewer.close()}
},{widths:'390,1366'})
