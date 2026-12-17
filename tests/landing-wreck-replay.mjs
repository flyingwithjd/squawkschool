// Run the same camera through all three wrecks, including airborne
// impacts where there is no tire at the point of contact.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'

await diagramTest(async ({p,press})=>{
  await p.goto(new URL('landing/',process.env.BASE||'http://127.0.0.1:8765/').href)
  await p.locator('#courses').waitFor()
  await p.evaluate(()=>{
    const container=document.createElement('div')
    container.style.width='min(680px,88vw)'
    document.body.replaceChildren(container)
    const context=CanvasRenderingContext2D.prototype
    const {scale,fillText}=context
    context.scale=function(x,y){
      if(x===y && this.canvas.closest('.film'))window.zoom=x
      return scale.call(this,x,y)
    }
    context.fillText=function(text,...args){
      if(this.canvas.closest('.film'))window.part=text
      return fillText.call(this,text,...args)
    }
    window.fly=station=>{
      const f=Landing.initial('final',Landing.practice('impossible')),history=[]
      while(!f.ended && f.time<65){
        const input=Landing.demo({...f,x:f.x+(station===832?3:station===1352?4:0)})
        if(station===216 && f.s>=0)input.pull=-.25
        if(station===1352){
          if(f.contact)Object.assign(input,{pull:0,turn:-1})
          else if(f.roundout!=null)input.pull*=1.1
        }
        Landing.advance(f,input,Landing.dt)
        LandingReplay.record(history,f)
      }
      window.ready=false
      window.closeReplay=LandingReplay.open(f,history,container,LandingDamage.assess(f),()=>window.ready=true)
      return f.wreckHit
    }
  })
  const button=name=>p.getByRole('button',{name,exact:true})
  for(const [station,part,label] of [[216,'body','FUSELAGE'],[832,'left','LEFT MAIN'],[1352,'wing','LEFT WING']]){
    const hit=await p.evaluate(s=>window.fly(s),station)
    assert.equal(hit.station,station)
    assert.equal(hit.part,part)
    await p.waitForFunction(()=>window.ready)
    const jump=button('Wreck strike')
    await press(jump)
    const seek=p.locator('.seek input')
    assert.ok(Math.abs(Number(await seek.inputValue())-hit.time)<.001)
    const expected=await p.locator('.film canvas').evaluate((c,wheel)=>
      Math.min(c.clientHeight/(wheel?4.55:6.5),c.clientWidth/(wheel?7.8:11)),part==='left')
    const scrub=offset=>seek.evaluate((slider,t)=>{
      window.part=null
      slider.value=t
      slider.dispatchEvent(new Event('input'))
      return {zoom:window.zoom,part:window.part}
    },hit.time+offset)
    const wide=await scrub(-2)
    const approaching=await scrub(-1)
    const contact=await scrub(0)
    assert.equal(contact.part,label)
    assert.ok(wide.zoom<approaching.zoom && approaching.zoom<contact.zoom)
    assert.ok(Math.abs(contact.zoom-expected)<.01)
    assert.ok(Math.abs((await scrub(.12)).zoom-expected)<.01)
    const after=await scrub(1)
    assert.ok(after.zoom<contact.zoom/2)
    await press(button('Full aircraft'))
    assert.ok((await scrub(0)).zoom<contact.zoom/2)
    await press(button(part==='left'?'Wheel view':'Impact view'))
    assert.equal(await p.evaluate(()=>window.zoom),contact.zoom)
    assert.deepEqual(await scrub(1),after,'Scrubbing restores the wide shot')
    await press(jump)
    assert.equal(await p.evaluate(()=>window.zoom),contact.zoom)
    assert.ok(await p.locator('.jumps').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await press(button('Replay strike'))
    await p.waitForFunction(t=>+document.querySelector('.seek input').value<t-1.9,hit.time)
    await p.evaluate(()=>window.closeReplay())
  }
},{widths:'320,1366'})
