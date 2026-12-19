// Exercise both lenses, reverse seeking and crash precedence in the actual replay renderer.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'
await diagramTest(async ({p,width,press})=>{
  await p.goto(new URL('landing/intermediate/',process.env.BASE||'http://localhost:8765/').href)
  await p.locator('#fly').waitFor()
  await p.evaluate(()=>{
    // Pin the test canvas to the CPU. Chromium otherwise changes its
    // anti-aliasing backend after several consecutive pixel reads.
    const native=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,opts){
      return native.call(this,type,type==='2d'?{...opts,willReadFrequently:true}:opts)
    }
    const container=document.createElement('div')
    container.id='replayPanel'
    container.style.width='min(680px,88vw)'
    document.body.replaceChildren(container)
    let dispose
    window.flySample=(offset,turn=0,pull=0,from=100)=>{
      dispose?.()
      const f=Landing.initial('final',Landing.practice('medium')),history=[]
      while(!f.ended && f.time<65){
        Landing.advance(f,f.time>=from?{turn,pull}:Landing.demo({...f,x:f.x-offset}),Landing.dt)
        LandingReplay.record(history,f)
      }
      dispose=LandingReplay.open(f,history,container)
      return f.excursion
    }
    window.snapshot=()=>{
      const canvas=container.querySelector('canvas')
      const {width:w,height:h}=canvas
      const data=canvas.getContext('2d').getImageData(0,0,w,h).data
      let hash=0, gold=0, dot=0, edge=0
      for(let i=0;i<data.length;i+=4){
        const r=data[i],g=data[i+1],b=data[i+2]
        hash=(Math.imul(hash,16777619)^((r<<16)+(g<<8)+b))|0
        if(r>219 && g>142 && b<120)gold++
        if(r>245 && g>140 && g<171 && b>116 && b<137)dot++
        if(r>=164 && r<193 && g>=199 && b>230)edge++
      }
      return {hash,gold,dot,edge}
    }
  })
  const button=name=>p.getByRole('button',{name,exact:true})
  const view=()=>p.evaluate(()=>window.snapshot())
  for(const [params,label] of [[[-47.9],'Left main'],[[43.9,.02,.16,24],'Right main'],[[50.9,.02,.16,24],'Nosewheel']]){
    const hit=await p.evaluate(args=>window.flySample(...args),params)
    // Let the replay reach the crossing without selecting a camera or event.
    await p.waitForFunction(t=>+document.querySelector('.seek input').value>=t-1e-6,hit.time)
    assert.equal(await button('Full aircraft').count(),1,'The replay automatically follows the wheel')
    const zoom=await view()
    assert.ok(zoom.gold>50 && zoom.dot>5 && zoom.edge>5,JSON.stringify({zoom,width}))
    assert.equal(await p.locator('.legend span').first().innerText(),label)
    assert.ok((await p.locator('canvas').getAttribute('aria-label')).includes(label))
    assert.match(await p.locator('.legend b').innerText(),/outside/)
    assert.ok(Math.abs(Number(await p.locator('.seek input').inputValue())-hit.time)<1e-4)
    await press(button('Full aircraft'))
    const overview=await view()
    assert.notEqual(overview.hash,zoom.hash)
    assert.ok(overview.gold<zoom.gold && overview.dot>5)
    await press(button('Wheel view'))
    assert.deepEqual(await view(),zoom,label)
    await p.locator('canvas').press('ArrowRight')
    await p.waitForFunction(hash=>window.snapshot().hash!==hash,zoom.hash)
    await press(button('Reset view'))
    await p.waitForFunction(hash=>window.snapshot().hash===hash,zoom.hash)
    await p.locator('.seek input').press('Home')
    assert.equal((await view()).dot,0)
    await p.locator('.seek input').press('End')
    assert.equal((await view()).hash,zoom.hash)
    await press(button('Full aircraft'))
    await press(button('Off runway'))
    assert.equal((await view()).hash,zoom.hash)
    await press(button('Full aircraft'))
    await press(button('Replay edge'))
    await p.waitForFunction(t=>+document.querySelector('.seek input').value<t-1,hit.time)
    assert.equal(await button('Full aircraft').count(),1)
    await press(button('Off runway'))
    assert.equal((await view()).hash,zoom.hash)
    assert.ok(await p.evaluate(()=>document.querySelector('#replayPanel').scrollWidth<=document.querySelector('#replayPanel').clientWidth+1))
  }
  await p.evaluate(()=>window.flySample(50.9,0,-.22,23))
  assert.equal(await button('Replay impact').count(),1)
  assert.equal(await button('Replay edge').count(),0)
  assert.equal(await button('Off runway').count(),0)
  assert.equal(await p.locator('.legend span').first().innerText(),'Your height')
})
