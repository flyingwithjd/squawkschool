// Use a fresh local records DB. Never send scripted flights to a live board.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'

const hub=new URL('landing/',process.env.BASE||'http://127.0.0.1:8894/')
const api=new URL(process.env.RECORDS_URL||'about:blank')
for(const url of [hub,api])assert.ok(url.protocol==='http:' && url.hostname==='127.0.0.1')
assert.equal(api.pathname,'/records')
assert.ok(!api.search && !api.hash)
assert.deepEqual(await (await fetch(api,{redirect:'error'})).json(),[],'Use a fresh test DB')
async function setup(page){
  await page.addInitScript(url=>{
    const identify=new MutationObserver(()=>{
      const entry=document.getElementById('landing-app')
      if(entry){
        entry.dataset.records=url
        identify.disconnect()
      }
    })
    identify.observe(document,{childList:true,subtree:true})
  },api.href)
  await page.goto(hub.href)
  await page.locator('#records-easy .record-pair button').first().waitFor()
}
let round=0
await diagramTest(async({p,press,width})=>{
  // First win, then enter at successively lower ranks from other browsers.
  const pilot=['Léa Ríos','J. O’Neill','Alex','Casey','Riley'][round]
  assert.ok(pilot,'Use at most five viewport sizes with a fresh database')
  const posted=[]
  p.on('request',r=>{if(r.method()==='POST')posted.push(r.url())})
  const snap=async(page,label)=>{
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+width+'-'+label+'.png'})
  }
  // Losing the service must not prevent flying or saving the local result.
  if(!round)await p.route(api.href,route=>route.abort(),{times:2})
  await setup(p)
  const winner=p.locator('#records-easy .record-pair button').nth(1)
  assert.equal(await p.locator('#records-easy .record-pair button').first().isDisabled(),true)
  if(round)await winner.locator('small').filter({hasText:'Léa Ríos'}).waitFor()
  else await winner.filter({hasText:'Retry'}).waitFor()
  await press(p.locator('.course-card[data-field=easy]'))
  await p.locator('#fly').waitFor()
  // Deliver repeatable test yoke movements through the manual input path.
  await p.evaluate(bias=>{
    const raf=window.requestAnimationFrame,queue=[]
    const create=Landing.inputTape
    Landing.inputTape=()=>{
      const tape=create(),step=tape.step.bind(tape)
      let input
      tape.step=f=>{
        if(tape.steps%6===0)input=Landing.demo({...f,x:f.x+bias})
        step(f,input)
      }
      return tape
    }
    try{
      window.requestAnimationFrame=fn=>queue.push(fn)
      document.getElementById('sound').click()
      document.getElementById('restart').click()
      document.getElementById('fly').click()
      for(let i=0;i<650 && document.getElementById('overlay').hidden;i++){
        for(const action of queue.splice(0))action(i*100)
      }
    }finally{
      Landing.inputTape=create
      window.requestAnimationFrame=raf
      queue.forEach(action=>raf(action))
    }
  },2+round*2)
  if(!round){
    const retry=p.locator('.personal-record button').filter({hasText:'Retry'})
    await retry.waitFor()
    assert.ok(await p.locator('.personal-record .record-pair button').first().isEnabled())
    assert.equal(await p.locator('.personal-record .offer-record').count(),0)
    await press(retry)
  }
  const claim=p.locator('.personal-record .offer-record')
  await claim.waitFor()
  await snap(p,'record-win')
  await press(claim)
  const input=p.locator('#records-dialog input')
  await input.fill('<test>')
  await input.press('Enter')
  assert.ok(await input.evaluate(e=>!e.validity.valid))
  await input.fill(pilot)
  await snap(p,'record-claim')
  assert.deepEqual(posted,[])
  await input.press('Escape')
  assert.ok(await claim.isVisible())
  // The best is still available after leaving the flight without claiming it.
  await p.reload()
  await p.locator('#fly').waitFor()
  await press(p.locator('#landing-home'))
  await p.locator('#records-easy .offer-record').waitFor()
  await snap(p,'unclaimed')
  await press(p.locator('#records-easy .offer-record'))
  await input.fill(pilot)
  assert.deepEqual(posted,[])
  await press(p.locator('#records-dialog form button'))
  await p.locator('#records-title').filter({hasText:round?'You made the Top 5':'Global record set'}).waitFor()
  assert.deepEqual(posted,[api.href+'/easy'])
  await press(p.locator('#records-dialog .icon'))
  assert.equal(await p.locator('#records-easy .offer-record').count(),0)
  const score=await p.locator('#records-easy b').first().innerText()
  const board=(await (await fetch(api,{redirect:'error'})).json()).filter(row=>row.course==='easy')
  assert.equal(board.length,round+1)
  const current=board[round]
  assert.equal(current.pilot,pilot)
  assert.equal(current.rank,round+1)
  const total=row=>(row.approach+row.landing).toLocaleString('en-US')
  assert.equal(score,total(current))
  await winner.locator('small').filter({hasText:'Léa Ríos'}).waitFor()
  assert.equal(await winner.locator('b').innerText(),total(board[0]))
  await press(p.locator('#records-easy .top-five'))
  await p.locator('#records-dialog .record-rank[data-rank="1"] button').waitFor()
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('#records-dialog').isHidden())
  await snap(p,'claimed')
  await press(p.locator('#records-easy .record-pair button').first())
  await p.locator('#overlay[data-shared]').waitFor()
  assert.match(await p.locator('#title').textContent(),/Your best/)
  const viewer=await p.context().browser().newContext({viewport:{width,height:width<390?640:844},isMobile:width<700})
  try{
    const page=await viewer.newPage()
    page.setDefaultTimeout(8000)
    await page.addInitScript(()=>localStorage.setItem('sqs.access','1'))
    await setup(page)
    const other=page.locator('#records-easy .record-pair button').nth(1)
    await other.locator('small').filter({hasText:'Léa Ríos'}).waitFor()
    assert.equal(await other.locator('b').innerText(),total(board[0]))
    assert.ok(await page.locator('#records-easy .record-pair button').first().isDisabled())
    await other.click()
    await page.locator('#overlay[data-shared]').waitFor()
    assert.match(await page.locator('#title').textContent(),/Global record · Léa Ríos/)
    assert.equal(await page.locator('[data-clip=landing]').getAttribute('aria-pressed'),'true')
    assert.equal(await page.locator('.personal-record').count(),0)
    assert.ok(await page.locator('.replayYoke').isVisible())
    assert.ok(await page.locator('.replayWind').isVisible())
    await snap(page,'watch-win')
    await page.locator('[data-clip=approach]').click()
    assert.equal(await page.locator('.seek input').inputValue(),'0')
    assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('landing-lab.best.'))),false)
    await page.goBack()
    await page.locator('#records-easy .top-five:enabled').click()
    const dialog=page.locator('#records-dialog')
    await dialog.locator('.record-rank[data-rank="1"] button').waitFor()
    assert.equal(await dialog.locator('.record-rank').count(),5)
    assert.equal(await dialog.locator('.record-rank button').count(),board.length)
    for(const row of board){
      const item=dialog.locator('.record-rank[data-rank="'+row.rank+'"]')
      assert.ok((await item.textContent()).includes(row.pilot))
      assert.ok((await item.textContent()).includes(total(row)))
    }
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await snap(page,'top-five')
    const chosen=dialog.locator('.record-rank[data-rank="'+current.rank+'"] button')
    await chosen.click()
    await page.locator('#overlay[data-shared]').waitFor()
    const title=await page.locator('#title').textContent()
    assert.equal(title,round?'Top 5 · #'+current.rank+' · '+pilot:'Global record · '+pilot)
    const grades=await page.locator('#grades .phase-score').allTextContents()
    assert.deepEqual(grades.map(s=>Number(s.split('/')[0].trim().replace(',',''))),[current.approach,current.landing])
    await page.goBack()
    await page.locator('#records-easy .record-pair').waitFor()
    assert.ok(await page.locator('#records-easy .record-pair button').first().isDisabled())
  }finally{await viewer.close()}
  round++
},{widths:'390,1366'})
