import {encode,fromToken,maxBytes,token,version} from './recording.js?v=2a3b30f62e'

const total=score=>score ? score.approach+score.landing : 0
const points=score=>total(score).toLocaleString('en-US')
const split=score=>'Approach '+score.approach+' · Landing '+score.landing
const medals=['Gold','Silver','Bronze']
const boardTitle='Top '+medals.length
const pilotKeys=new Map()

export function createRecords(base,fields,storage,watch,pause){
  // Only the claim form uploads a flight. Keep the best complete flight
  // per field on this browser, with an in-session fallback if storage fails.
  const key=(id,suffix=id==='medium'?'.mesaV2':'')=>'landing-lab.best.v'+version+'.'+id+suffix
  const memory=new Map()
  function best(id,suffix){
    const local=suffix===undefined?memory.get(id):null
    try{
      const saved=JSON.parse(storage?.getItem(key(id,suffix)))
      if(saved?.course===id && typeof saved.token==='string' &&
        [saved.approach,saved.landing].every(n=>Number.isInteger(n) && n>0 && n<=1000) &&
        (total(saved)>total(local) || (saved.publishedId && saved.token===local?.token)))return saved
    }catch{ /* Storage unavailable. */ }
    return local
  }

  function save(flight){
    memory.set(flight.course,flight)
    try{storage?.setItem(key(flight.course),JSON.stringify(flight))}catch{ /* Session only. */ }
  }
  // Publish a better flight into the same slot without treating display
  // names as identities. This per-course key never goes into the replay.
  function pilotKey(id){
    const name='landing-lab.pilot.'+id
    let value=pilotKeys.get(id)
    try{value??=storage?.getItem(name)}catch{}
    if(!value){
      value=crypto.randomUUID()
      try{storage?.setItem(name,value)}catch{}
    }
    pilotKeys.set(id,value)
    return value
  }

  let request,leaders,review,playing,origin
  const dialog=document.createElement('dialog')
  dialog.id='records-dialog'
  dialog.setAttribute('aria-labelledby','records-title')
  function close(){
    request?.abort()
    dismiss()
    review=null
  }
  dialog.oncancel=event=>{event.preventDefault();dismiss()}
  function dismiss(){
    playing?.abort()
    dialog.close()
    dialog.remove()
    if(origin && !origin.trigger.isConnected)origin.panel.querySelector('.top-places')?.focus({preventScroll:true})
    origin=null
  }
  function show(id,title,content,trigger){
    playing?.abort()
    pause()
    origin={trigger,panel:trigger.parentElement}
    dialog.innerHTML='<button class="icon" aria-label="Close">×</button>'+
      '<div class="eyebrow"></div><h2 id="records-title"></h2>'+content+'<p role="status"></p>'
    dialog.querySelector('.icon').onclick=dismiss
    dialog.querySelector('.eyebrow').textContent=fields.find(([course])=>course===id)[1].name
    dialog.querySelector('h2').textContent=title
    document.body.append(dialog)
    dialog.showModal()
    dialog.scrollTop=0
  }
  async function fetchRecord(path,options){
    const response=await fetch(base+path,{...options,credentials:'omit',cache:'no-store',
      signal:AbortSignal.any([options?.signal??request.signal,AbortSignal.timeout(12000)])})
    if(!response.ok && !(options?.method==='POST' && [409,429].includes(response.status)))throw new Error('Records unavailable')
    return response
  }
  async function play(button,id,mine,row){
    playing?.abort()
    playing=new AbortController()
    const {signal}=playing
    button.disabled=true
    pause()
    try{
      if(mine)return watch(id,mine.token,{label:'Your best · '+points(mine),source:'personal'})
      const response=await fetchRecord('/'+id+(row?'/'+row.id:''),{signal})
      const bytes=new Uint8Array(await response.arrayBuffer())
      if(!bytes.length || bytes.length>maxBytes)throw new Error()
      const pilot=decodeURIComponent(response.headers.get('X-Pilot')||'ANON')
      const label=row && row.rank>1?medals[row.rank-1]+' medal':'Global record'
      if(!signal.aborted)watch(id,token(bytes),{label:label+' · '+pilot,source:'leaderboard'})
    }catch{
      if(signal.aborted)return
      if(row){
        const status=dialog.querySelector('[role=status]')
        status.textContent='This replay is unavailable. Close and reopen the '+boardTitle+' to try again.'
        status.scrollIntoView({block:'nearest'})
        await refresh(true)
      }else button.querySelector('b').textContent='Retry'
    }finally{button.disabled=false}
  }

  function standings(id,trigger){
    const board=leaders.get(id)
    show(id,boardTitle,'<p>Approach + Landing · 2,000 points</p><ol></ol>',trigger)
    const list=dialog.querySelector('ol')
    for(const [index,medal] of medals.entries()){
      const rank=index+1
      const entry=document.createElement('li')
      const row=board[index]
      entry.className='record-rank'
      entry.dataset.rank=rank
      entry.innerHTML='<span class="record-medal"><i aria-hidden="true">'+rank+'</i>'+medal+'</span>'
      if(row){
        entry.innerHTML+='<strong dir="auto"></strong><small></small><b></b>'+
          '<button aria-label="Watch replay"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg></button>'
        entry.querySelector('strong').textContent=row.pilot
        entry.querySelector('small').textContent=split(row)
        entry.querySelector('b').textContent=points(row)
        const button=entry.querySelector('button')
        button.setAttribute('aria-label','Watch '+medal.toLowerCase()+' medal replay · '+row.pilot)
        button.onclick=()=>play(button,id,null,row)
      }else entry.insertAdjacentHTML('beforeend','<span class="record-open">Open spot</span>')
      list.append(entry)
    }
  }

  function claim(mine,rank,trigger){
    const id=mine.course,leader=leaders.get(id)[0]
    const inputs=id==='medium'?'yoke and rudder':'yoke'
    const {signal}=request
    show(id,rank===1?'Claim the global record':'Join the '+boardTitle,
      '<div class="record-mine"><strong></strong><small></small></div><p></p>'+
      '<form><label>Display name<input name="pilot" placeholder="Your pilot name" maxlength="24" required '+
      'autocomplete="off" autocapitalize="words" autofocus></label>'+
      '<p>Your name and replay, including '+inputs+' inputs, will be public. A nickname works too.</p>'+
      '<button type="submit" class="primary">Publish replay</button></form>',trigger)
    const note=dialog.querySelector('p'),form=dialog.querySelector('form')
    const status=dialog.querySelector('[role=status]'),input=form.elements.pilot
    dialog.querySelector('strong').textContent=points(mine)+' / 2,000'
    dialog.querySelector('small').textContent=split(mine)
    const margin=total(mine)-total(leader)
    note.textContent=rank>1?'Your best qualifies for '+medals[rank-1].toLowerCase()+' on this course.':
      leader?'You beat '+leader.pilot+' by '+margin+(margin===1?' point.':' points.'):'You could set the first record here.'
    input.oninput=()=>input.setCustomValidity('')
    form.onsubmit=async event=>{
      event.preventDefault()
      const pilot=input.value.normalize('NFC').trim()
      if(!/^[\p{L}\p{M}\p{N} .'’-]+$/u.test(pilot) || !/[\p{L}\p{N}]/u.test(pilot)){
        input.setCustomValidity('Use letters or numbers. Spaces, periods, apostrophes and hyphens are fine.')
        input.reportValidity()
        return
      }
      const button=form.querySelector('button')
      if(button.disabled)return
      input.disabled=button.disabled=true
      status.textContent='Verifying your flight…'
      try{
        const response=await fetchRecord('/'+id,{method:'POST',body:fromToken(mine.token),
          headers:{'Content-Type':'application/octet-stream','X-Pilot':encodeURIComponent(pilot),'X-Pilot-ID':pilotKey(id)}})
        if(response.status===429){
          status.textContent='Too many submissions. Wait a minute and try again.'
          input.disabled=button.disabled=false
          return
        }
        const current=await response.json()
        if(signal.aborted)return
        if(response.status===201 && best(id)?.token===mine.token)save({...mine,publishedId:current.id})
        await refresh(true)
        if(!form.isConnected)return
        status.textContent=''
        dialog.querySelector('h2').textContent=response.status===409?'Leaderboard update':
          current.rank===1?'Global record set!':'You earned '+medals[current.rank-1].toLowerCase()+'!'
        note.textContent=response.status===409?current.error:current.pilot+' is #'+current.rank+' with '+points(current)+' points.'
        form.remove()
        dialog.querySelector('button').focus()
      }catch{
        if(signal.aborted)return
        status.textContent='Couldn’t confirm publication. Check your connection and try again.'
        input.disabled=button.disabled=false
      }
    }
  }

  function render(){
    for(const [id,field] of fields){
      if(review && review.id!==id)continue
      const mine=best(id),board=leaders?.get(id),record=board?.[0]
      const panel=review?.panel??document.getElementById('records-'+id)
      panel.innerHTML='<div class="record-pair"></div>'
      const pair=panel.firstChild
      function cell(label,score,detail,action){
        const button=document.createElement('button')
        button.innerHTML='<span></span><b></b><small dir="auto"></small>'
        button.querySelector('span').textContent=label
        button.querySelector('b').textContent=score?points(score):'—'
        button.querySelector('small').textContent=detail
        if(score){
          button.title=field.name+' · '+split(score)+' · '+points(score)+' / 2,000'
          button.setAttribute('aria-label','Watch '+field.name+' · '+label+' · '+points(score)+' '+detail)
        }
        if(action)button.onclick=()=>action(button)
        else button.disabled=true
        pair.append(button)
        return button
      }
      // Show the latest available High Mesa best. Earlier physics can
      // still be watched but can't be submitted or block a new best.
      const previous=!mine && id==='medium' && (best(id,'.slip') || best(id,'.rudder'))
      const watchable=mine || previous || (id==='medium' && best(id,''))
      const detail=mine?'On this device':previous?'Earlier model':watchable?'Auto rudder':''
      cell('Your best',watchable,detail,watchable && (b=>play(b,id,watchable)))
      const global=cell('Global record',record,record?.pilot||'',record && (b=>play(b,id)))
      if(leaders===null){
        global.querySelector('b').textContent='Retry'
        global.disabled=false
        global.onclick=refresh
      }
      const top=document.createElement('button')
      // An open tab can still have the original stylesheet when this lazy module loads.
      top.className='top-places top-five'
      top.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5m-5 3v5m-4 1h8"/></svg>'+boardTitle
      top.setAttribute('aria-label',field.name+' '+boardTitle)
      top.disabled=!board
      top.onclick=()=>standings(id,top)
      panel.append(top)
      if(board && mine && !board.some(r=>r.id===mine.publishedId && total(r)===total(mine))){
        const rank=1+board.filter(r=>total(r)>=total(mine)).length
        if(rank>medals.length)continue
        const publish=document.createElement('button')
        publish.className='offer-record'
        publish.textContent=rank===1?'Claim record':'Publish for '+medals[rank-1].toLowerCase()
        publish.onclick=()=>claim(mine,rank,publish)
        panel.append(publish)
      }
    }
  }
  async function refresh(keep=false){
    request?.abort()
    const current=request=new AbortController()
    if(!keep){leaders=undefined;render()}
    try{
      const list=await (await fetchRecord('')).json()
      if(current.signal.aborted)return
      leaders=new Map(fields.map(([id])=>[id,list.filter(row=>row.course===id && row.rank<=medals.length)]))
    }catch{
      if(current.signal.aborted)return
      leaders=null
    }
    const focused=document.activeElement
    const parent=focused.closest('.course-records,.personal-record')
    render()
    if(parent)parent.querySelector('.top-places')?.focus({preventScroll:true})
  }
  async function personal(panel,f,controls,approach,landing){
    const course=f.env.difficulty,flight={course,approach,landing}
    // An older open tab can lazy-load this module after the update. Don't
    // put its old flight into the new model's personal best slot.
    if(course==='medium' && !f.mesaV2){
      panel.textContent='High Mesa has changed. Use Share replay to save this flight, then refresh to compete.'
      return
    }
    if(total(flight)>total(best(course))){
      const bytes=await encode(f,controls,'manual')
      if(bytes.length>maxBytes)throw new Error()
      if(total(flight)>total(best(course))){
        flight.token=token(bytes)
        save(flight)
      }
    }
    if(!panel.isConnected)return
    panel.className='personal-record'
    review={panel,id:course}
    await refresh()
  }
  return {refresh,close,personal,get active(){return dialog.open}}
}
