// Only a direct hit that tears off the struck gear earns a close-up.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'

await diagramTest(async ({p,press})=>{
  await p.goto(new URL('landing/extreme/',process.env.BASE||'http://127.0.0.1:8765/').href)
  await p.locator('#fly').waitFor()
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
    window.fly=({station,part})=>{
      const f=Landing.initial('final',Landing.practice('impossible')),history=[]
      let touchedDown=false
      while(!f.ended && f.time<65){
        touchedDown ||= !!f.contact
        // The old centered nose-wheel pass clears the real tilted roof.
        // Shift six inches right for a glancing hit without a broken mount.
        const offset=station===832?3:station===1352?4:part==='nose'?-.5:0
        const input=Landing.demo({...f,x:f.x+offset})
        if(part==='body' && f.s>=0)input.pull=-.25
        if(part==='nose' && f.s>=-50)input.pull=-.11
        if(part==='tail' && touchedDown)Object.assign(input,{pull:1,turn:-1})
        if(station===1352){
          if(f.contact)Object.assign(input,{pull:0,turn:-1})
          else if(f.roundout!=null)input.pull*=1.1
        }
        Landing.advance(f,input,Landing.dt)
        LandingReplay.record(history,f)
      }
      window.tears=null
      window.closeReplay=LandingReplay.open(f,history,container,LandingDamage.assess(f),report=>window.tears=report.tears)
      return f.wreckHit
    }
  })
  const button=name=>p.getByRole('button',{name,exact:true})
  for(const [station,part] of [[216,'body'],[216,'nose'],[832,'left'],[832,'tail'],[1352,'wing']]){
    const hit=await p.evaluate(args=>window.fly(args),{station,part})
    assert.equal(hit.station,station)
    assert.equal(hit.part,part)
    await p.waitForFunction(()=>window.tears)
    const tears=await p.evaluate(()=>window.tears)
    if(part==='nose')assert.ok(!tears.includes('Nose gear mount'))
    else assert.ok(tears.includes('Left main mount'),'Even non-wheel impacts can shed gear later')
    const jump=button('Wreck strike')
    await press(jump)
    const seek=p.locator('.seek input')
    assert.ok(Math.abs(Number(await seek.inputValue())-hit.time)<.001)
    const expected=await p.locator('.film canvas').evaluate(c=>Math.min(c.clientHeight/4.55,c.clientWidth/7.8))
    const scrub=offset=>seek.evaluate((slider,t)=>{
      window.part=null
      slider.value=t
      slider.dispatchEvent(new Event('input'))
      return {zoom:window.zoom,part:window.part}
    },hit.time+offset)
    const wide=await scrub(-2)
    const approaching=await scrub(-1)
    const contact=await scrub(0)
    if(part==='left'){
      assert.equal(contact.part,'LEFT MAIN')
      assert.ok(wide.zoom<approaching.zoom && approaching.zoom<contact.zoom)
      assert.ok(Math.abs(contact.zoom-expected)<.01)
      assert.ok(Math.abs((await scrub(.12)).zoom-expected)<.01)
      const after=await scrub(1)
      assert.ok(after.zoom<contact.zoom/2)
      await press(button('Full aircraft'))
      assert.ok((await scrub(0)).zoom<contact.zoom/2)
      await press(button('Wheel view'))
      assert.equal(await p.evaluate(()=>window.zoom),contact.zoom)
      assert.deepEqual(await scrub(1),after,'Scrubbing restores the wide shot')
    }else{
      assert.equal(await p.locator('.lens').count(),0)
      for(const frame of [approaching,contact,await scrub(.12),await scrub(.45)]){
        assert.ok(frame.zoom<=wide.zoom+.01,part+' stays wide')
        assert.equal(frame.part,null)
      }
    }
    await press(jump)
    assert.equal(await p.evaluate(()=>window.zoom),contact.zoom)
    assert.ok(await p.locator('.jumps').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await press(button('Replay strike'))
    await p.waitForFunction(t=>+document.querySelector('.seek input').value<t-1.9,hit.time)
    await p.evaluate(()=>window.closeReplay())
  }
},{widths:'320,1366'})
