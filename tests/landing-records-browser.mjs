// Use a fresh local records DB. Never send scripted flights to a live board.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'
import L from '../landing/flight.js'
const medals=['Gold','Silver','Bronze']
const bestKey=id=>'landing-lab.best.v1.'+id+'.g'+L.recordGeneration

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
  assert.equal(await page.locator('.course-records .top-places').count(),Object.keys(L.airports).length)
  for(const [id,field] of Object.entries(L.airports)){
    assert.equal(await page.locator('#records-'+id+' .top-places').getAttribute('aria-label'),field.name+' Top 3')
  }
}

async function land(p,bias,oldTab=false){
  // Deliver repeatable test yoke movements through the manual input path.
  await p.evaluate(([bias,oldTab])=>{
    const raf=window.requestAnimationFrame,queue=[]
    const create=Landing.inputTape
    Landing.inputTape=()=>{
      const tape=create(),step=tape.step.bind(tape)
      let input
      tape.step=f=>{
        if(oldTab)f.recordGeneration=Landing.recordGeneration-1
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
  },[bias,oldTab])
}
let round=0
await diagramTest(async({p,press,width})=>{
  // Fill all three medal positions, then displace bronze from other browsers.
  const rank=Math.min(round+1,3)
  const medal=medals[rank-1]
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
  await land(p,[2,6,19,18,17][round])
  assert.equal(await p.locator('.cameraMode').getAttribute('aria-pressed'),'false')
  // Check the opening layout before a tap on Retry scrolls the sheet.
  if(width<=600)assert.ok(await p.locator('.film canvas').evaluate(el=>{
    const rect=el.getBoundingClientRect()
    return rect.top>=0 && rect.bottom<=document.querySelector('#options').getBoundingClientRect().top+1
  }),'The replay must be visible above the retry button when a result opens')
  if(!round){
    const retry=p.locator('.personal-record button').filter({hasText:'Retry'})
    await retry.waitFor()
    assert.ok(await p.locator('.personal-record .record-pair button').first().isEnabled())
    assert.equal(await p.locator('.personal-record .offer-record').count(),0)
    await press(retry)
  }
  const claim=p.locator('.personal-record .offer-record')
  await claim.waitFor()
  assert.equal(await claim.textContent(),round?'Publish for '+medal.toLowerCase():'Claim record')
  await snap(p,'record-win')
  await press(claim)
  assert.match(await p.locator('#records-dialog form').textContent(),/yoke and rudder inputs/)
  const input=p.locator('#records-dialog input')
  await input.fill('<test>')
  await input.press('Enter')
  assert.ok(await input.evaluate(e=>!e.validity.valid))
  await input.fill(pilot)
  await snap(p,'record-claim')
  assert.deepEqual(posted,[])
  await input.press('Escape')
  assert.ok(await claim.isVisible())
  // A cold visit to Courses must find the unclaimed best without loading
  // the flight engine. A previous generation's best must stay archived.
  await p.evaluate(([key,oldKey])=>{
    const old={...JSON.parse(localStorage.getItem(key)),course:'river'}
    localStorage.setItem(oldKey,JSON.stringify(old))
  },[bestKey('easy'),'landing-lab.best.v1.river.g'+(L.recordGeneration-1)])
  await p.goto(hub.href)
  await p.locator('#records-easy .offer-record').waitFor()
  assert.equal(await p.evaluate(()=>typeof Landing),'undefined')
  assert.equal(await p.locator('#records-river .record-pair button:first-child b').innerText(),'—')
  await snap(p,'unclaimed')
  await press(p.locator('#records-easy .offer-record'))
  await input.fill(pilot)
  assert.deepEqual(posted,[])
  await press(p.locator('#records-dialog form button'))
  await p.locator('#records-title').filter({hasText:round?'You earned '+medal.toLowerCase():'Global record set'}).waitFor()
  assert.deepEqual(posted,[api.href+'/easy'])
  await press(p.locator('#records-dialog .icon'))
  assert.equal(await p.locator('#records-easy .offer-record').count(),0)
  const score=await p.locator('#records-easy b').first().innerText()
  const board=(await (await fetch(api,{redirect:'error'})).json()).filter(row=>row.course==='easy')
  assert.equal(board.length,rank)
  const current=board.at(-1)
  assert.ok(current.id>2_000_000_000)
  assert.ok(await p.evaluate(key=>localStorage.getItem(key),bestKey('easy')))
  assert.equal(current.pilot,pilot)
  assert.equal(current.rank,rank)
  const total=row=>(row.approach+row.landing).toLocaleString('en-US')
  assert.equal(score,total(current))
  await winner.locator('small').filter({hasText:'Léa Ríos'}).waitFor()
  assert.equal(await winner.locator('b').innerText(),total(board[0]))
  await press(p.locator('#records-easy .top-places'))
  await p.locator('#records-dialog .record-rank[data-rank="1"] button').waitFor()
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('#records-dialog').isHidden())
  assert.ok(await p.locator('#records-easy .top-places').evaluate(el=>el===document.activeElement))
  await snap(p,'claimed')
  await press(p.locator('#records-easy .record-pair button').first())
  await p.locator('#overlay[data-shared]').waitFor()
  assert.match(await p.locator('#title').textContent(),/Your best/)
  assert.equal(await p.locator('.cameraMode').getAttribute('aria-pressed'),'false')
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
    const camera=page.locator('.cameraMode')
    assert.equal(await camera.getAttribute('aria-pressed'),'true')
    assert.equal(await page.locator('[data-clip=landing]').getAttribute('aria-pressed'),'true')
    assert.equal(await page.locator('.personal-record').count(),0)
    assert.ok(await page.locator('.replayYoke').isVisible())
    assert.ok(await page.locator('.replayWind').isVisible())
    await snap(page,'watch-win')
    await page.locator('[data-clip=approach]').click()
    assert.equal(await page.locator('.seek input').inputValue(),'0')
    assert.equal(await camera.getAttribute('aria-pressed'),'true')
    assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('landing-lab.best.'))),false)
    await page.goBack()
    await page.locator('#records-easy .top-places:enabled').click()
    const dialog=page.locator('#records-dialog')
    await dialog.locator('.record-rank[data-rank="1"] button').waitFor()
    assert.deepEqual(await dialog.locator('.record-medal').allTextContents(),['1Gold','2Silver','3Bronze'])
    assert.equal(await dialog.locator('.record-open').count(),3-board.length)
    assert.equal(await dialog.locator('.record-rank button').count(),board.length)
    for(const row of board){
      const item=dialog.locator('.record-rank[data-rank="'+row.rank+'"]')
      assert.equal(await item.locator('button').getAttribute('aria-label'),'Watch '+medals[row.rank-1].toLowerCase()+' medal replay · '+row.pilot)
      assert.ok((await item.textContent()).includes(row.pilot))
      assert.ok((await item.textContent()).includes(total(row)))
    }
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await snap(page,'top-three')
    const chosen=dialog.locator('.record-rank[data-rank="'+current.rank+'"] button')
    await chosen.scrollIntoViewIfNeeded()
    await chosen.click()
    await page.locator('#overlay[data-shared]').waitFor()
    assert.equal(await camera.getAttribute('aria-pressed'),'true')
    const title=await page.locator('#title').textContent()
    assert.equal(title,(round?medal+' medal':'Global record')+' · '+pilot)
    const grades=await page.locator('#grades .phase-score').allTextContents()
    assert.deepEqual(grades.map(s=>Number(s.split('/')[0].trim().replace(',',''))),[current.approach,current.landing])
    await page.goBack()
    await page.locator('#records-easy .record-pair').waitFor()
    assert.ok(await page.locator('#records-easy .record-pair button').first().isDisabled())
    if(!round){
      // The same flight can be viewed from history or opened as an ordinary link.
      await page.goForward()
      await page.locator('#overlay[data-shared]').waitFor()
      assert.equal(await camera.getAttribute('aria-pressed'),'true')
      await page.reload()
      await page.locator('#overlay[data-shared]').waitFor()
      assert.equal(await camera.getAttribute('aria-pressed'),'true')
      assert.equal(await page.locator('#title').textContent(),title)
      const copied=await viewer.newPage()
      await copied.goto(page.url())
      await copied.locator('#overlay[data-shared]').waitFor()
      assert.equal(await copied.locator('#title').textContent(),'Shared replay')
      assert.equal(await copied.locator('.cameraMode').getAttribute('aria-pressed'),'false')
      await copied.close()

      // All old personal scores must disappear, including the earlier
      // pedal trials. An existing replay link must still play independently.
      const oldReplay='U1EBAQEeAMogyiDO4QEuxbvyiAjAz1FO'
      await page.evaluate(token=>{
        for(const course of Object.keys(Landing.airports)){
          for(const suffix of ['','.rudder','.slip','.mesaV2','.pedals','.pedalsV2','.g'+(Landing.recordGeneration-1)]){
            localStorage.setItem('landing-lab.best.v1.'+course+suffix,JSON.stringify({
              course,approach:1000,landing:1000,token
            }))
          }
        }
      },oldReplay)
      await page.goto(new URL('intermediate/#replay='+oldReplay,hub).href)
      await page.locator('#overlay[data-shared] .replayRudder').waitFor()
      const oldGrades=await page.locator('#grades .phase-score').allTextContents()
      assert.deepEqual(oldGrades.map(s=>Number(s.split('/')[0].trim())),[988,987])
      await page.goto(hub.href)
      for(const id of Object.keys(L.airports)){
        const panel=page.locator('#records-'+id)
        await panel.locator('.top-places:enabled').waitFor()
        assert.ok(await panel.locator('.record-pair button').first().isDisabled())
        assert.equal(await panel.locator('.record-pair b').first().innerText(),'—')
        assert.equal(await panel.locator('.offer-record').count(),0)
      }
      await page.locator('.course-card[data-field=medium]').click()
      await page.locator('#rudder').waitFor()
      // An old flight can finish after the browser has fetched records.js
      // from the new release. It must never save into the new score slot.
      await land(page,2,true)
      await page.getByText(/leaderboard has reset/).waitFor()
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),bestKey('medium')),null)
      await page.reload()
      await page.locator('#rudder').waitFor()
      await land(page,2)
      await page.locator('.replayRudder').waitFor()
      await page.locator('.personal-record .offer-record').click()
      await page.locator('#records-dialog input').fill('Mesa pilot')
      await page.locator('#records-dialog form button').click()
      await page.locator('#records-title').filter({hasText:'Global record set'}).waitFor()
      await page.locator('#records-dialog .icon').click()
      await page.locator('.personal-record .record-pair button').nth(1).click()
      await page.locator('#overlay[data-shared] .replayRudder').waitFor()
      assert.equal(await camera.getAttribute('aria-pressed'),'true')
      assert.ok(await page.evaluate(key=>localStorage.getItem(key),bestKey('medium')))
    }
    if(rank===3){
      // A fourth place still saves locally, but cannot be published.
      await page.locator('.course-card[data-field=easy]').click()
      await page.locator('#fly').waitFor()
      await land(page,24)
      const personal=page.locator('.personal-record')
      await personal.locator('.top-places:enabled').waitFor()
      assert.ok(await personal.locator('.record-pair button').first().isEnabled())
      assert.equal(await personal.locator('.offer-record').count(),0)
      await personal.locator('.record-pair button').nth(1).click()
      await page.locator('#overlay[data-shared]').waitFor()
      assert.equal(await camera.getAttribute('aria-pressed'),'true')
    }
  }finally{await viewer.close()}
  round++
},{widths:'1366,390,320'})
