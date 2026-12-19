// A right drift on rollout catches the broken concrete around station 812.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'

await diagramTest(async ({p,press})=>{
  await p.goto(new URL('landing/extreme/',process.env.BASE||'http://127.0.0.1:8765/').href)
  await p.locator('#fly').waitFor()
  const hit=await p.evaluate(()=>{
    const container=document.createElement('div')
    container.style.width='min(680px,88vw)'
    document.body.replaceChildren(container)
    const f=Landing.initial('final',Landing.practice('impossible')),history=[]
    while(!f.ended && f.time<65){
      Landing.advance(f,Landing.demo({...f,x:f.x-2.4}),Landing.dt)
      LandingReplay.record(history,f)
    }
    const draw=CanvasRenderingContext2D.prototype.fillText
    const scale=CanvasRenderingContext2D.prototype.scale
    CanvasRenderingContext2D.prototype.scale=function(x,y){
      if(x===y && this.canvas.closest('.film'))window.replayScale=x
      return scale.call(this,x,y)
    }
    CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...args){
      if(text==='RAISED SLAB'){
        const {width}=this.measureText(text)
        const m=this.getTransform()
        window.labelFits=x>=0 && (x+width)*m.a<this.canvas.width && y>0 && y*m.d<this.canvas.height
      }
      return draw.call(this,text,x,y,...args)
    }
    window.closeReplay=LandingReplay.open(f,history,container,LandingDamage.assess(f),()=>window.ready=true)
    return f.fracture
  })
  assert.equal(Math.round(hit.s),812)
  await p.waitForFunction(()=>window.ready)
  const button=name=>p.getByRole('button',{name,exact:true})
  const jump=button('Slab strike')
  await press(jump)
  assert.equal(await button('Off runway').count(),0)
  assert.equal(await button('Replay edge').count(),0)
  const seek=p.locator('.seek input')
  const scale=()=>p.evaluate(()=>window.replayScale)
  const scrub=offset=>seek.evaluate((slider,time)=>{
    window.labelFits=false
    slider.value=time
    slider.dispatchEvent(new Event('input'))
    return window.replayScale
  },hit.time+offset)
  assert.ok(Math.abs(Number(await seek.inputValue())-hit.time)<.001)
  assert.equal(await p.locator('.flightTag').textContent(),'Right gear collapse')
  assert.equal(await p.evaluate(()=>window.labelFits),true)
  const atContact=await scale()
  const wheelScale=await p.locator('.film canvas').evaluate(c=>Math.min(c.clientHeight/4.55,c.clientWidth/7.8))
  assert.ok(Math.abs(atContact-wheelScale)<.01,'Match the off-runway close-up')
  const wide=await scrub(-2)
  assert.ok(atContact>3*wide)
  const approach=await scrub(-1)
  assert.ok(approach>wide && approach<atContact)
  assert.ok(Math.abs(await scrub(.12)-atContact)<.01,'Hold through the gear fold')
  assert.ok(await scrub(1)<wide,'Pull back to show the crash')
  assert.equal(await p.evaluate(()=>window.labelFits),false)
  await press(button('Full aircraft'))
  const after=await scale()
  assert.equal(await scrub(0),wide)
  await press(button('Wheel view'))
  assert.equal(await scale(),atContact)
  assert.equal(await scrub(1),after,'Wide framing is restored after the strike')
  await press(jump)
  assert.equal(await scale(),atContact)
  assert.equal(await p.evaluate(()=>window.labelFits),true)
  assert.ok(await p.locator('.jumps').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await press(button('Replay strike'))
  await p.waitForFunction(t=>+document.querySelector('.seek input').value<t-1.9,hit.time)
  await p.evaluate(()=>window.closeReplay())
},{widths:'320,1366'})
