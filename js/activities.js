// One launcher, four independent destinations. Keep Radio's return-to-hub
// handler by reusing its existing link in the dialog.
(() => {
  const host=document.querySelector('.train-nav')
  const [flight,radio]=host.querySelectorAll('a')
  const root=new URL('../',document.currentScript.src)
  const icon=paths=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+paths+'</svg>'
  const grid=icon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>')
  const runway=icon('<path d="m3 21 5-18h8l5 18M12 3v2m0 3v2m0 3v3m0 3v2"/>')
  const checks=icon('<rect x="4.5" y="4" width="15" height="17.5" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1.3" fill="var(--surface)"/><path d="m8 13 2.6 2.6 5.5-5.6"/>')
  const next=icon('<path d="m9 6 6 6-6 6"/>')
  const trigger=document.createElement('button')
  trigger.type='button'
  trigger.id='activities'
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.setAttribute('aria-expanded','false')
  trigger.setAttribute('aria-controls','activity-list')
  trigger.innerHTML=grid+'Activities'+icon('<path d="m6 9 6 6 6-6"/>')
  host.replaceChildren(trigger)
  const sheet=document.createElement('dialog')
  sheet.id='activity-list'
  sheet.setAttribute('aria-label','Activities')
  sheet.innerHTML='<div class="activity-title">Activities<button type="button" aria-label="Close activities">'+icon('<path d="m6 6 12 12M6 18 18 6"/>')+'</button></div>'
  function row(link,label,description,art){
    if(typeof link==='string'){
      const a=document.createElement('a')
      a.href=new URL(link,root)
      link=a
    }
    const symbol=art||link.querySelector('svg').outerHTML
    link.innerHTML=symbol+'<span><strong>'+label+'</strong><small>'+description+'</small></span>'+next
    sheet.append(link)
    return link
  }
  row(flight,'Flight Lab','Read the weather and fly a practice circuit')
  const landing=row('landing/','Landing Challenge','Fly an approach and replay your landing',runway)
  const onLanding=host.dataset.current==='landing'
  if(onLanding)landing.setAttribute('aria-current','page')
  row(radio,'Radio Trainer','Practice calls with ATC and traffic')
  const checklist=row('/procedures','Checklists','Practice each phase of flight',checks)
  flight.autofocus=true
  document.body.append(sheet)
  function current(){
    const procedures=!radio.id && /^\/procedures(?:\/|$)/.test(location.pathname)
    if(procedures)checklist.setAttribute('aria-current','page')
    else checklist.removeAttribute('aria-current')
    trigger.classList.toggle('active',onLanding || !!radio.id || procedures || /^\/flight(?:\/|$)/.test(location.pathname))
  }
  function place(){
    const r=trigger.getBoundingClientRect()
    sheet.style.setProperty('--anchor-right',Math.round(innerWidth-r.right)+'px')
    sheet.style.setProperty('--anchor-top',Math.round(r.bottom+10)+'px')
  }
  trigger.addEventListener('click',event=>{
    place()
    // Safari skips focus on pointer clicks. Give the native dialog a return target.
    trigger.focus({preventScroll:true})
    sheet.toggleAttribute('data-pointer',event.detail>0)
    trigger.setAttribute('aria-expanded','true')
    sheet.showModal()
  })
  sheet.addEventListener('click',e=>{
    const r=sheet.getBoundingClientRect()
    if(e.target.closest('a,button') || e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)sheet.close()
  })
  sheet.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'))
  sheet.addEventListener('keydown',event=>{
    sheet.removeAttribute('data-pointer')
    event.stopPropagation()
  })
  addEventListener('sqs:route',()=>{sheet.close();current()})
  addEventListener('resize',()=>{if(sheet.open)place()})
  addEventListener('pagehide',()=>sheet.close())
  current()
})()
