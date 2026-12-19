// Fly with the mouse and keyboard together, and with two independent touches.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'

const base=new URL('landing/',process.env.BASE||'http://127.0.0.1:8765/')
await diagramTest(async({p,width,touch,press})=>{
  const ready=p.locator('#fly'),pedals=p.locator('#rudder')
  const mode=state=>p.locator('.sim[data-mode='+state+']').waitFor()
  const deflection=async (sign,min=3)=>p.waitForFunction(([sign,min])=>{
    const angle=Number(document.querySelector('#rudder').getAttribute('aria-valuenow'))
    return sign?angle*sign>=min:angle===0
  },[sign,min])
  const center=async selector=>{
    const r=await p.locator(selector).boundingBox()
    return {x:r.x+r.width/2,y:r.y+r.height/2}
  }
  // Measure both pedals on the same frame, including their SVG transforms.
  const pedalCenters=async()=>{
    const [pad,left,right]=await pedals.evaluate(el=>
      [el,el.querySelector('#pedal-left'),el.querySelector('#pedal-right')].map(node=>node.getBoundingClientRect().toJSON()))
    assert.ok(left.x<right.x && [left,right].every(r=>
      r.width>0 && r.height>0 && r.left>=pad.left-1 && r.right<=pad.right+1),'Pedals fit the rudder column')
    return [left.y+left.height/2,right.y+right.height/2]
  }
  if(touch)await p.setViewportSize({width,height:width<650?320:390})
  await p.goto(new URL('intermediate/',base).href)
  await ready.waitFor()
  assert.ok(await pedals.isVisible())
  const track=p.locator('#ground-track')
  assert.ok(await track.isVisible())
  assert.ok((await center('#ground-track')).x>(await center('#heading')).x+10,'Crabbed into wind on runway track')
  assert.ok(Math.abs((await center('#ground-track')).x-(await center('#tape')).x)<1)
  const [neutralLeft,neutralRight]=await pedalCenters()
  assert.ok(Math.abs(neutralLeft-neutralRight)<1)
  const checkPedals=async side=>{
    const [left,right]=await pedalCenters()
    if(side)assert.ok((left-neutralLeft)*side>0 && (neutralRight-right)*side>0,'Pressed pedal advances and opposite pedal returns')
    else assert.ok(Math.abs(left-neutralLeft)<1 && Math.abs(right-neutralRight)<1,'Both pedals recenter')
  }
  if(touch){
    assert.ok(await p.locator('.instructions').isHidden())
    const wind=await p.locator('.window').boundingBox()
    assert.ok(wind.height>=(width<650?190:244))
    const yoke=await p.locator('#yoke').boundingBox()
    assert.ok(yoke.width>=width*.21 && yoke.x>width*.66)
    assert.ok(await ready.evaluate(el=>el.closest('header')!==null))
  }
  const yoke=await center('#control')
  await p.mouse.move(yoke.x,yoke.y)
  await p.mouse.down()
  await p.mouse.move(yoke.x-25,yoke.y+14)
  await mode('fly')
  await p.keyboard.down('a')
  await deflection(-1)
  await checkPedals(-1)
  await p.mouse.up()
  assert.ok(await p.locator('#rudder.active').isVisible())
  await p.keyboard.down('a') // Auto-repeat is not another tap.
  await p.waitForTimeout(750)
  assert.equal(await pedals.getAttribute('aria-valuenow'),'-4')
  await p.keyboard.up('a')
  await deflection(0)
  await checkPedals(0)
  await p.keyboard.down('d')
  await deflection(1)
  await checkPedals(1)
  await press(p.locator('#pause'))
  await p.keyboard.up('d')
  await press(p.getByRole('button',{name:'Resume'}))
  await deflection(0)
  await checkPedals(0)
  await press(p.locator('#restart'))
  await ready.waitFor()
  await p.keyboard.press('d')
  await deflection(1)
  await deflection(0)
  await press(p.locator('#restart'))
  if(touch && !process.env.WEBKIT){
    const client=await p.context().newCDPSession(p)
    const send=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
    const left={id:4,...await center('#rudder')},right={id:7,...await center('#control')}
    left.x-=16
    const pushed={...left,x:left.x+45},pulled={...right,y:right.y+22,x:right.x+16}
    await send('touchStart',right)
    await send('touchStart',right,left)
    await deflection(0)
    await send('touchMove',pulled,pushed)
    await deflection(1,20)
    await checkPedals(1)
    await p.waitForFunction(()=>parseFloat(document.querySelector('#deflection').style.top)>51)
    await send('touchEnd',pushed)
    await deflection(0)
    await checkPedals(0)
    assert.ok(await p.locator('#control.active').isVisible())
    await send('touchEnd')
    await p.locator('#control.active').waitFor({state:'hidden'})
    await send('touchStart',left)
    await send('touchStart',left,right)
    await send('touchMove',pushed,pulled)
    await deflection(1,20)
    await send('touchEnd',pulled)
    await p.locator('#control.active').waitFor({state:'hidden'})
    assert.ok(await p.locator('#rudder.active').isVisible())
    await send('touchCancel')
    await deflection(0)
    await client.detach()
    await press(p.locator('#restart'))
  }
  if(touch){
    await p.setViewportSize({width:390,height:844})
    await p.locator('.sim .rail #fly').waitFor()
    const l=await pedals.boundingBox(),r=await p.locator('#control').boundingBox()
    assert.ok(l.x+l.width<=r.x+1 && l.height>=90)
    await pedalCenters()
    await p.setViewportSize({width,height:width<650?320:390})
    await p.locator('header #fly').waitFor()
  }
  await press(p.locator('#watch'))
  await mode('demo')
  await press(p.locator('#take'))
  await mode('fly')
  await p.keyboard.down('a')
  await deflection(-1)
  await p.keyboard.up('a')
  await press(p.locator('#landing-home'))
  await p.locator('.course-card[data-field=easy]').waitFor()
  for(const id of ['easy','hard','impossible']){
    await press(p.locator('.course-card[data-field='+id+']'))
    await ready.waitFor()
    assert.ok(await pedals.isHidden())
    assert.ok(await track.isHidden())
    await p.keyboard.press('d')
    await mode('ready')
    await press(ready)
    await mode('fly')
    await press(p.locator('#restart'))
    await press(p.locator('#landing-home'))
  }
},{widths:'568,844,1366'})
