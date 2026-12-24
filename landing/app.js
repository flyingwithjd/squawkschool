import { whenUnlocked, watchStartup, retryStartup } from '../js/gate.js?v=0307e35d86'

whenUnlocked(() => {
  const $ = id => document.getElementById(id)
  const sim = document.querySelector('.sim')
  const signed = value => value < 0 ? '−' + Math.abs(value) : value > 0 ? '+' + value : '0'
  const courses=$('courses')
  // Resolve against the module so links work from the picker and each course.
  const hub=new URL('./',import.meta.url)
  const fields=Object.entries(LandingFields)
  // Static builds can omit data-records and keep the self-contained game.
  const endpoint=$('landing-app').dataset.records
  // Local copies use their own test board, never the public leaderboard.
  const recordsUrl=endpoint && (location.origin==='https://squawkschool.com' ||
    location.origin==='https://www.squawkschool.com' || new URL(endpoint,hub).hostname===location.hostname)
    ? endpoint : ''
  const route=id=>new URL(LandingFields[id].slug+'/',hub)
  function readCourse(){
    const url=new URL(location.href)
    const legacy=url.searchParams.get('field')
    const path=url.pathname.replace(/index\.html$/,'')
    const id=fields.find(([key,field])=>route(key).pathname===path ||
      (field.legacySlug && new URL(field.legacySlug+'/',hub).pathname===path))?.[0]
      ?? (Object.hasOwn(LandingFields,legacy)?legacy:null)
    // Keep bookmarks and replay fragments from the difficulty-based URLs.
    if(legacy!==null || url.pathname!==path || (id && route(id).pathname!==path)){
      if(legacy!==null)url.searchParams.delete('field')
      url.pathname=id?route(id).pathname:hub.pathname
      window.history.replaceState(window.history.state,'',url)
    }
    return id
  }
  let course=null, picking=true, fromLesson=null
  const lessonKey=new URLSearchParams(location.search).get('lesson')
  const lessonTarget=lessonKey ? import('../js/core/lesson-return.js?v=0307e35d86')
    .then(m=>m.lessonReturn(lessonKey)).catch(()=>null) : null
  const returnToLesson=()=>{location.href=fromLesson.href}
  const conditions=e=>e.engineOut?'Calm winds':e.riverBend?'8 kt crosswind':
    e.night?'Dense fog':e.grass?'Thunderstorms':e.mesa?'Gusty crosswind':'Lakeside sunset'
  const dimensions=e=>e.length.toLocaleString('en-US')+' × '+(e.cliff?'?':e.width+' ft')
  for(const [id,field] of fields){
    const card=document.createElement('a')
    card.href=route(id)
    card.className='course-card'
    card.dataset.field=id
    card.dataset.level=field.label
    card.innerHTML=`<span class="course-image"></span>
      <span class="course-info"><strong>${field.name}</strong><span class="difficulty">${field.label}${field.engineOut?' · Engine Out':''}</span>
      <span class="course-details">${conditions(field)}<span>${dimensions(field)}</span></span></span>
      <svg class="enter" aria-hidden="true"><use href="#arrow"/></svg>`
    card.onclick=event=>{
      if(event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
      event.preventDefault()
      const selected=readCourse()
      if(selected===id)return
      // A second tap can change the pending choice without adding a
      // second history entry or fetching the simulation twice.
      if(selected)window.history.replaceState({fromPicker:true},'',card.href)
      else window.history.pushState({fromPicker:true},'',card.href)
      navigate()
    }
    if(recordsUrl){
      const slot=document.createElement('div'),scores=document.createElement('div')
      slot.className='course-slot'
      scores.className='course-records'
      scores.id='records-'+id
      slot.append(card,scores)
      courses.append(slot)
    }else courses.append(card)
  }
  let f, mode = 'ready', dialog = '', previousFocus, lastCue
  const sessionBests=new Map()
  let history = [], previousTime, carry = 0, frame, drag
  let tape, shared
  const recording=()=>import('./recording.js?v=0307e35d86')
  let book
  async function records(){
    const {createRecords}=await import('./records.js?v=0307e35d86')
    return book??=createRecords(recordsUrl,fields,storage,watchReplay,()=>disposeReplay?.pause())
  }
  let sound, assisted = false
  let disposeReplay
  let storage
  try { storage=localStorage } catch { /* Keep scores in memory. */ }
  // Downloads run in parallel. Only execute each classic script if
  // all its prerequisites succeeded, including after a connection drops.
  function script(name) {
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script')
      tag.src=landingAssets.src(name)
      tag.onload=resolve
      tag.onerror=()=>reject(new Error('Could not load '+name+'.js'))
      document.head.append(tag)
    })
  }
  let scene, log, preparing
  async function prepareFlight() {
    landingAssets.preload()
    const tasks={}
    for(const [name,dependencies] of Object.entries(landingAssets.files)){
      tasks[name]=Promise.all(dependencies.map(dep=>tasks[dep])).then(()=>script(name))
    }
    await Promise.all(Object.values(tasks))
    loadEngine()
    log=flightLog(storage,Landing.recordGeneration)
    scene=airport($('view'))
  }
  function showCourse(id,focus=true,lesson=null){
    const previous=course
    if(fromLesson!==lesson){
      fromLesson=lesson
      const back=$('landing-home')
      back.lastChild.textContent=fromLesson?'Lesson':'Courses'
      back.title=fromLesson?'Return to '+fromLesson.title:'Back to courses'
      back.setAttribute('aria-label',back.title)
    }
    shared=null
    course=id
    picking=!course
    reset()
    if(picking && recordsUrl)records().then(board=>{if(picking)return board.refresh()})
      .catch(()=>{for(const panel of courses.querySelectorAll('.course-records'))panel.textContent='Records offline'})
    if(focus){
      const target=course?$('fly'):courses.querySelector('[data-field="'+previous+'"]')
      target?.focus({preventScroll:true})
    }
  }
  let pending
  async function navigate(initial=false){
    book?.close()
    // Back or a new choice can arrive before the first download finishes.
    if(pending){
      pending.card.removeAttribute('aria-busy')
      pending.done?.()
      pending=null
    }
    const id=readCourse()
    const replay=location.hash.startsWith('#replay=')
    const lessonLaunch=id && !replay && lessonTarget && new URLSearchParams(location.search).get('lesson')===lessonKey
    if(!id || (scene && !replay && !lessonLaunch)){
      if(initial || id!==course || shared || fromLesson)showCourse(id,!initial)
      return
    }
    const card=courses.querySelector('[data-field="'+id+'"]')
    const request=pending={card,done:initial?null:watchStartup()}
    card.setAttribute('aria-busy','true')
    try{
      preparing??=prepareFlight()
      await preparing
      const lesson=lessonLaunch ? await lessonTarget : null
      if(pending!==request)return
      if(replay){
        const record=window.history.state?.replayRecord
        const data=await recording()
        if(pending!==request)return
        try{
          const bytes=data.fromToken(location.hash.slice(8))
          const flight=await data.decode(bytes)
          if(pending!==request)return
          if(flight.course!==id)throw new Error('This replay is for a different course.')
          if(record && flight.kind!=='manual')throw new Error('This flight isn’t eligible for a record.')
          const restored=data.reconstruct(flight,Landing,LandingReplay)
          showCourse(id,false)
          // Keep the spectator's cockpit and local log on their own start state.
          shared={bytes,kind:restored.kind,record}
          result(restored.f,restored.history)
        }catch(error){
          if(pending!==request)return
          leaveReplay(id)
          showCourse(id,false)
          replayError(error)
        }
      }else showCourse(id,!initial,lesson)
      request.done?.()
    }catch(error){
      if(pending!==request)return
      if(initial)throw error
      retryStartup(error)
    }finally{
      if(pending===request){
        card.removeAttribute('aria-busy')
        pending=null
      }
    }
  }
  window.addEventListener('popstate',()=>navigate())
  function replayError(error){
    sheet('notice','Landing Challenge','Can’t open replay','<p></p>',[['Close',close,true]])
    $('content').firstChild.textContent=error.message
  }
  $('open-replay').onclick=()=>$('replay-file').click()
  function leaveReplay(id){
    const state={...window.history.state}
    delete state.replayRecord
    window.history.replaceState(state,'',route(id))
  }
  function watchReplay(id,token,record){
    const reviewing=dialog==='result' && course===id && record
    if(pending || (!reviewing && (!picking || dialog)))return
    const url=route(id)
    url.hash='replay='+token
    // Keep the source on this history entry across reloads and back/forward.
    // A copied link or file contains only the flight, never its leaderboard rank.
    if(reviewing)window.history.replaceState({...window.history.state,replayRecord:record},'',url)
    else window.history.pushState({fromPicker:true,replayRecord:record},'',url)
    navigate()
  }
  $('replay-file').onchange=async event=>{
    const file=event.target.files[0]
    event.target.value=''
    if(!file)return
    try{
      const data=await recording()
      if(file.size>data.maxBytes)throw new Error('Choose a .squawk replay smaller than 128 KB.')
      const bytes=new Uint8Array(await file.arrayBuffer())
      const {course:id}=await data.decode(bytes)
      watchReplay(id,data.token(bytes))
    }catch(error){if(picking && !pending && !dialog)replayError(error)}
  }
  $('landing-home').onclick=()=>{
    if(!course)return
    if(fromLesson)return returnToLesson()
    if(window.history.state?.fromPicker)return window.history.back()
    window.history.replaceState(null,'',hub)
    showCourse(null)
  }
  // Short landscape screens use the navigation row for flight actions.
  // Keep the same buttons, focus and event handlers through rotation.
  const rail=sim.querySelector('.rail')
  const landscape=matchMedia('(orientation:landscape) and (max-height:570px), (orientation:landscape) and (pointer:coarse) and (max-height:850px)')
  function placeActions(){
    if(landscape.matches)$('flight-tools').before(rail)
    else $('overlay').before(rail)
  }
  landscape.addEventListener('change',placeActions)
  placeActions()
  function setControls(){
    document.body.toggleAttribute('data-picking',picking)
    const tools=$(picking?'course-tools':'flight-tools')
    if($('sim-tools').parentElement!==tools){
      tools.append($('sim-tools'))
      window.scrollTo(0,0)
    }
    $('flight-context').textContent=picking?'':f.env.name+' · '+f.env.label
    courses.hidden=!picking
    sim.toggleAttribute('data-picking',picking)
    for(const area of sim.querySelectorAll('.window,.panel'))area.hidden=picking
    rail.hidden=picking
    rail.dataset.mode=mode
    const pedals=!picking && !!f.manualRudder
    sim.toggleAttribute('data-pedals',pedals)
    sim.toggleAttribute('data-route',!picking && (f.env.engineOut || f.env.riverBend))
    rudder.hidden=!pedals
    $('restart').hidden=mode==='ready'
    markerButton.hidden=picking || !!f.env.night
    const best=sessionBests.get(course)
    const nightBest=!picking && f.env.night && log.nightBest()
    $('best').textContent=picking && recordsUrl?'Records · Approach + Landing / 2,000':
      nightBest?'★ Best landing · '+Landing.scoreLetter(nightBest)+' · '+nightBest+' / 1,000':
      best?'Best landing · '+best.letter+' · '+best.score+' / 1,000':''
  }
  const markerButton = $('markers')
  const markerKey = 'landing-lab.runway-markers'
  let markers = true
  try { markers = localStorage.getItem(markerKey) !== 'off' } catch { /* Storage is optional offline. */ }
  function showMarkerState() {
    markerButton.setAttribute('aria-pressed',String(markers))
    markerButton.title=(markers?'Hide':'Show')+' runway markers (M)'
  }
  function toggleMarkers() {
    if(picking || f.env.night)return
    markers=!markers
    showMarkerState()
    try { localStorage.setItem(markerKey,markers?'on':'off') } catch { /* Keep this session's choice. */ }
    scene(f,markers)
  }
  markerButton.onclick=toggleMarkers
  showMarkerState()
  const control = $('control')
  const panel=document.querySelector('.panel')
  const stick = { pull:0, turn:0, rudder:0 }
  const rudder=$('rudder')
  const leftPedal=$('pedal-left'),rightPedal=$('pedal-right'),pedalArms=$('pedal-arms')
  let pedalDrag,pedalInput
  const pedalKeys=new Set()
  function showPedals(value){
    // Project the two footplates from the pilot's seat. The far pedal
    // recedes toward the center and the lower arms stay pinned to the floor.
    const travel=value/100, rise=24*travel, arc=2*travel*travel
    const left=1/(1-.10*travel),right=1/(1+.10*travel)
    leftPedal.setAttribute('transform',`translate(${-55*left} ${arc+rise}) scale(${-left} ${left})`)
    rightPedal.setAttribute('transform',`translate(${55*right} ${arc-rise}) scale(${right})`)
    pedalArms.setAttribute('d',`M-55 67L${-55*left} ${arc+rise+24*left} M55 67L${55*right} ${arc-rise+24*right}`)
    const side=value<0?'left':value>0?'right':''
    if(rudder.dataset.side!==side)rudder.dataset.side=side
    rudder.setAttribute('aria-valuenow',value)
    const held=!!(value && pedalInput?.holding)
    rudder.toggleAttribute('data-hold',held)
    if(held)$('hold-pressure').textContent=Math.abs(value)+'%'+(value?' '+side[0].toUpperCase():'')
    rudder.setAttribute('aria-valuetext',(held?'Held · ':'')+(value?Math.abs(value)+'% '+side:'Centered'))
  }
  const active = () => ['fly','demo'].includes(mode) && !dialog
  const tapeScale=6.9, bearings=[]
  for(let i=-84;i<=84;i+=2) {
    const span=document.createElement('span')
    span.style.left='calc(50% + '+(i*tapeScale)+'px)'
    if(i%10===0) {
      span.className='major'
      span.textContent=270+i
      bearings.push({span,angle:i})
    }
    $('tape').append(span)
  }
  const needle=(error,fullScale)=>26*Landing.clamp(error/fullScale,-1,1)
  // Most readouts keep the same rounded value across many rendered frames.
  // Avoid replacing text nodes and invalidating panel layout every tick.
  function readout(id,value) {
    const node=$(id), text=String(value)
    if(node.textContent!==text)node.textContent=text
  }
  function instruments() {
    const {clamp,KNOT}=Landing
    const guide=Landing.guide(f)
    const kt = Landing.kias(f)
    readout('speed',Math.round(kt))
    const height=Landing.clearance(f)
    readout('height',height>0 && height<9.95 ? Math.max(.1,height).toFixed(1) : Math.round(height))
    readout('vsread',signed(Math.round(f.vz*12)*5))
    readout('pitch',signed(Math.round(f.pitch*10)/10)+'°')
    $('speedMark').style.left=clamp((kt-30)*100/60,0,100)+'%'
    $('heightMark').style.left=clamp(height/(f.env.engineOut?6.2:f.env.riverBend?2.5:1.6),0,100)+'%'
    const wind=LandingWeather.windReading(f.wind.cross/KNOT)
    const rolling=f.contact && f.rollTime>=.35
    $('power').hidden=!rolling && !f.env.engineOut && !f.idle && f.power>=1
    readout('power',rolling ? Math.round(Math.hypot(f.speed,f.sideSpeed)/KNOT)+' kt GS' : f.env.engineOut?'Engine out':f.idle?'Auto idle':'Power ↓')
    readout('windRead',wind.speed)
    readout('windFrom',wind.from)
    if($('status').getAttribute('aria-label')!==wind.label)$('status').setAttribute('aria-label',wind.label)
    $('status').style.setProperty('--gust',LandingWeather.gust(f).toFixed(2))
    const {pull,turn}=f
    if(f.manualRudder){
      const value=Math.round(f.rudder*100)
      rudder.classList.toggle('active',!!pedalDrag || !!(pedalInput && value))
      if(rudder.getAttribute('aria-valuenow')!==String(value))showPedals(value)
    }
    $('deflection').style.top=(50+50*pull)+'%'
    control.classList.toggle('active',!!drag || (mode==='demo' && Math.abs(f.pull)+Math.abs(f.turn)>.01))
    sim.toggleAttribute('data-warning',f.warning > 0)
    if(f.directStrike && f.time>=f.directStrike.time){
      panel.style.setProperty('--strike-side',f.directStrike.bearing>0?'100%':'0%')
      panel.style.setProperty('--spill',LandingWeather.strikeLight(f.time-f.directStrike.time))
    }else if(panel.style.getPropertyValue('--spill')){
      panel.style.removeProperty('--spill')
      panel.style.removeProperty('--strike-side')
    }
    $('tape').style.setProperty('--guide-heading',guide.heading*tapeScale+'px')
    $('tape').style.transform='translateX('+(-f.yaw*tapeScale)+'px)'
    const marker=$('ground-track')
    marker.hidden=!f.slipModel || f.speed<5
    if(!marker.hidden){
      const v=Landing.groundVelocity(f)
      const track=Math.atan2(v.x,v.s)*180/Math.PI
      marker.style.transform='translateX('+(track*tapeScale)+'px) rotate(45deg)'
      // Keep half-hidden numerals from peeking out beside the nose index.
      for(const {span,angle} of bearings)span.classList.toggle('covered',Math.abs(angle-f.yaw)<6)
    }
    readout('heading',Math.round(270+f.yaw)+'°')
    const ils=LandingWeather.approachOpacity(f)
    $('ils').hidden=!ils
    if(ils){
      // Harvest Field and River Bend use their own reference line and descent.
      // Keep the regular courses on the existing centerline and 3° glide.
      const lateralRange=(f.env.length-f.s)/50
      const verticalRange=Math.max(24,(f.env.aim-f.s)/70)
      $('ils').style.opacity=ils
      $('loc').setAttribute('transform','translate('+needle(guide.x-f.x,lateralRange)+' 0)')
      $('gs').setAttribute('transform','translate(0 '+needle(f.h-guide.h,verticalRange)+')')
    }
    // With no visible horizon, keep one roll reference beneath the compass.
    const obscured=f.env.cliff || f.env.engineOut || f.env.riverBend ? ils : LandingWeather.cloudCover(f)
    $('bank').style.opacity=f.stalled || f.warning?0:obscured
    if(obscured)$('bankWings').setAttribute('transform','rotate('+f.bank+')')
    // A pull brings the grips closer. Bank input turns the wheel around the hub.
    // Leave room below the lower grip when the wheel is turned and pulled.
    const travel = pull*20 - Math.max(0,Math.abs(turn)-.45)*Math.max(pull,0)*33
    $('yoke').style.transform='translateY('+travel+'%) rotate('+turn*30+'deg) scale('+(1+pull*.06)+')'
  }
  function cue(phase, tip, detail, alert='') {
    const label = mode==='demo'?'Demo · '+phase:phase
    if(lastCue===label+tip+detail+alert) return
    lastCue=label+tip+detail+alert
    $('phase').textContent=label
    $('tip').textContent=tip
    $('detail').textContent=detail
    $('callout').textContent=alert
    $('callout').hidden=!alert
  }
  function runwayLeft(f){
    if(!f.env.cliff)return f.env.length-f.s-Landing.wheelbase
    const nose=Landing.tire(f,'nose'),left=Landing.tire(f,'left'),right=Landing.tire(f,'right')
    return Math.max(0,Math.min(Landing.endPanel.reach(nose.x)-nose.s,
      Landing.endPanel.reach(left.x)-left.s,Landing.endPanel.reach(right.x)-right.s))
  }
  function coach() {
    const {path}=Landing
    if(f.lightningHit)return cue('Lightning strike',f.lightningHit.bearing<0?'Left wing damaged':'Right wing damaged','This approach is unscored.','Wing damage')
    const brush=f.brushLog?.at(-1)
    if(brush&&!f.ended&&!f.stalled&&!f.warning&&f.time-brush.last<1.35){
      const side=brush.side<0?'Left':'Right'
      const part=brush.part==='wing'?side+' wing':brush.part==='tail'?'Tail':'Airframe'
      return cue('Brush',part+' caught branches.','Counter the pull and stop the drift.','Branch contact')
    }
    const drift = f.x + 4*Landing.groundVelocity(f).x
    if(mode==='ready') {
      const e=f.env
      if(e.engineOut)return cue(e.name,'High on centerline. No power.',
        'Bank either way with opposite rudder. Hold a deep slip to about 75 ft.',landscape.matches?'Bank + opposite rudder':'')
      if(e.riverBend)return cue(e.name,'Follow the river to the runway.',
        'Left, right, then left onto final. Expect 8 kt from the right.',landscape.matches?'Follow the river left':'')
      const brief=e.cliff?'The needles lead to the faded stripe. Land just left of it.':
        e.shortPine?'Slip after cloud breakout. Lower the right wing and press the left pedal.':
        matchMedia('(pointer:coarse)').matches?'Slide the pedals to steer. Lift your thumb to ease back to center.':
        'A / D adjust the rudder. Release to hold. S to center.'
      cue(e.name,dimensions(e)+' · '+conditions(e),brief,
        e.shortPine && landscape.matches?'Slip after breakout':'')
    } else if(f.reason) {
      cue('Approach ended',f.reason,'Let’s roll the replay.')
    } else if(f.contact && f.rollTime<.35) {
      cue('Touchdown','Keep flying the yoke.','Watch the centerline as the wheels take the load.','Touchdown')
    } else if(f.contact) {
      const left=Math.max(0,Math.round(runwayLeft(f)))
      const tip=f.env.grass?left+(f.env.cliff?' ft of runway left.':' ft of grass left.'):
        f.env.engineOut?'Stay centered to a full stop.':'Hold the centerline to '+Math.round(Landing.taxiSpeed/Landing.KNOT)+' kt.'
      const intoWind=f.wind.cross>0?'left':'right'
      const detail=f.env.cliff?(Landing.wetness(f.s)>.5?'Easy on the pedals. Wet pavement means less grip.':'Rough pavement. Braking is automatic.'):
        f.env.grass?'Keep the nose light. Soft grass outside the tracks adds drag.':
        f.env.engineOut?'Brakes are automatic. Steer with small pedal inputs.':
        'Steer gently. Add '+intoWind+' yoke into the wind as you slow.'
      cue('Rollout',f.wheels.nose.touched?tip:'Ease the nose down.',detail,f.rollTime<1?'Touchdown':'')
    } else if(f.stalled) {
      cue('Stall','The wing has lost lift.', 'Ease the yoke forward to reduce the angle of attack.', 'Stall')
    } else if(f.warning) {
      cue('Stall warning','The angle of attack is high.', 'Ease off the back pressure and watch your speed.', 'Stall warning')
    } else if(f.bounces) {
      cue('Bounce','Back for an encore!', 'Hold your wind correction and keep the nose lined up.', 'Bounce')
    } else if(f.env.engineOut && !f.idle) {
      const target=Landing.guide(f)
      const low=f.h<target.h-28
      if(f.h>90 && Landing.kias(f)<56)cue('Glide','Watch your airspeed.', 'Ease off the pull and reduce the slip to cut drag.', 'Low speed')
      else if(f.h<=30)cue('Short final','Line up with the stripe.', 'Straighten the nose and level the wings for the flare.')
      else if(low || f.h<=75)cue('Glide','Ease out of the slip.', 'Center the pedals as you level the wings. Look ahead to the runway.',landscape.matches?'Ease out of the slip':'')
      else if(f.h<=105)cue('Glide','Get ready to straighten.', 'Ease back gently. Start unwinding the slip around 75 ft.',landscape.matches?'Straighten at 75 ft':'')
      else if(Math.abs(f.x)>55)cue('Glide',f.x>0?'Drifting right of the runway.':'Drifting left of the runway.',
        'Bring the blue track diamond back toward the gold marks.')
      else if(Math.abs(f.bank)<2 && Math.abs(f.rudder)<.12)cue('Glide','Pick either wing to lower.',
        'Add opposite rudder to lose height without turning away from the runway.',landscape.matches?'Bank + opposite rudder':'')
      else if(f.bank*f.rudder>=0 || Math.abs(f.rudder)<.15)cue('Glide','Cross the controls.',
        'Bank one way and press the opposite pedal. Keep tracking the stripe.',landscape.matches?'Opposite pedal':'')
      else cue('Forward slip','Hold a deep slip to about 75 ft.',
        'Adjust bank to stop drift. Use pitch to manage airspeed.')
    } else if(f.env.shortPine && !f.idle && f.s>=-1160) {
      const slipping=Math.abs(f.rudder)>.2 || Math.abs(f.yaw-f.track)>4
      const low=f.h<path(f.s,f.env)-7 || Landing.kias(f)<54
      if(f.s>=-90 || (f.s>=-350 && !slipping))cue('Short final','Aim between the wheel tracks.',
        'Line up the nose with the pedals. Keep a little right bank to stop drift.')
      else if(low && !slipping)cue('Glide','Keep clear of the treetops.',
        'Stay on the glide path. You don’t need the extra drag right now.')
      else if(low || f.s>=-350)cue('Glide','Ease out of the slip.',
        'Reduce the bank and pedal together. Keep a little correction for the wind.', 'Ease the slip')
      else if(f.s< -980)cue('Breakout','Get ready to slip.',
        'The strip is short. Watch the last row of treetops beyond the mist.')
      else if(f.bank>2 && f.rudder<-.35)cue('Forward slip','Hold the runway in sight.',
        'Adjust bank to stop drift. Start easing out around 45 ft, just before the creek.')
      else cue('Forward slip','Right wing low, left pedal.',
        'Use about three quarters left pedal. Keep the blue diamond between the gold marks.',
        landscape.matches?'Bank right · Left pedal':'')
    } else if(f.slipModel && Math.abs(f.yaw-f.track)>9) {
      cue('Deep slip','Watch the sink rate.', 'Ease the pedals and unwind the bank together to reduce drag.', 'Deep slip')
    } else if(f.idle) {
      const pedalCue=f.slipModel && Math.abs(f.yaw)>1.5?
        (f.rudder*f.yaw>0?'Ease rudder':f.yaw<0?'Right rudder':'Left rudder'):''
      if(f.vz>1.1 || f.h>22) cue('Balloon','Going up?', 'Ease the pull a little and watch your speed.', 'Rising')
      else if(f.roundout===null) cue('Roundout','Look farther down the runway.', 'Use peripheral vision to judge height from the runway edges.', f.env.engineOut?'Roundout':'Power to idle')
      else if(f.pull<.09 || (f.time-f.roundout<.7 && f.pull<.2)) cue('Flare','Ease the yoke back.', 'Pull down gently. Keep your gaze down the runway.',pedalCue?'Flare · '+pedalCue:'Flare')
      else if(f.vz < -3.4 && f.h<6) cue('Flare','The descent is still fast.', 'Ease back a little more to soften contact.', 'Sink rate')
      else if(pedalCue) cue('Flare',pedalCue+' to straighten the nose.', 'Hold just enough bank into the wind to stop drift.',pedalCue)
      else cue('Ground effect','Look down the runway.', 'Use the edges to judge height as the airplane settles.')
    } else if(LandingWeather.cloudCover(f)>.3) {
      cue('In cloud','Keep the gold cross centered.', 'The gold wings show your bank. Watch for the green threshold lights.')
    } else if(f.env.cloud && f.s< -1250 && f.h>f.env.cloud.top-5) {
      cue('Above cloud','The strip is under the clouds.', 'Follow the needles. Expect a crosswind from the right.')
    } else if(f.env.cloud && f.s<0) {
      cue('Final','Find the green lights beyond the creek.', 'Watch for a strong gust from the right over the pines.')
    } else if(f.env.cliff && f.s< -820) {
      cue('ILS','Fly toward the needles.', 'Keep the gold cross inside the white ring.')
    } else if(f.env.cliff && f.s< -150) {
      cue('Final','Crosswind from the right.', 'When the runway appears, aim just left of the faded stripe.')
    } else if(f.env.night) {
      cue('Final','Aim just left of the faded stripe.', 'Clear the first wreck. Watch for broken pavement on the right.')
    } else if(f.env.grass && f.s< -250) {
      cue('Final','Clear the treetops.', 'Watch for a change in wind as you enter the clearing.')
    } else if(Landing.kias(f)>70) {
      cue('Fast','A little speedy!', 'Extra speed can keep you floating down the runway.', 'High speed')
    } else if(Landing.kias(f)<58) {
      cue('Low speed','Watch your airspeed.', 'Ease back pressure. Trying to stretch the glide can lead to a stall.', 'Low speed')
    } else if(f.env.riverBend && f.s< -760) {
      const ahead=Landing.guide({env:f.env,s:f.s+240})
      const right=ahead.heading>Landing.guide(f).heading
      const turn=right?'Sweep right':f.s< -2740?'Turn gently left':'Roll left onto final'
      cue(f.env.name,turn+'.', 'Add rudder as you roll. Ease it as the bank settles.',landscape.matches?turn:'')
    } else if(f.env.riverBend && f.h>=45) {
      cue('Final','Stronger wind from the right.', 'Keep the blue diamond on runway heading. Watch for drift to the left.')
    } else if(f.slipModel && f.h<45) {
      cue('Short final','Line up the nose with the pedals.', 'Bank just enough to stop drift. In a crosswind, let the upwind main touch first.')
    } else if(f.power<1) {
      cue('Final','Power is easing back.', 'Watch the airspeed and look down the runway. Idle at 20 ft.')
    } else if(Math.abs(f.bank)>7) {
      cue('Bank',f.bank>0?'Roll left a little.':'Roll right a little.', 'Keep just enough bank to stop drift.')
    } else if(f.h - path(f.s,f.env) > 8 || f.vz>=0) {
      cue('High','Lower the nose slightly.', 'Push up gently and watch your airspeed.')
    } else if(f.h - path(f.s,f.env) < -8 || f.vz < -10) {
      cue('Low','Check your descent rate.', 'Avoid pushing the nose down. Keep an eye on your airspeed.')
    } else if(Math.abs(drift)>13) {
      cue('Line up',drift<0?'Bank slightly right.':'Bank slightly left.', 'Ease off the bank as you reach the centerline.')
    } else if(f.env.mesa && f.s< -430) {
      cue('Final','Watch for drift to the right.', 'The blue diamond shows your path. Bank to keep it between the gold runway marks.')
    } else if(f.env.lake && f.s< -550) {
      cue('Final','Follow the lights across the lake.', 'Keep the gold cross centered. The green lights mark the runway threshold.')
    } else {
      cue('Final',f.env.grass?'Aim between the wheel tracks.':'Track the centerline.', 'Watch for drift and make small corrections with the yoke.')
    }
  }

  // Create and resume audio only from a user gesture. Keep the same graph
  // for retries, but let the device sleep when there's nothing to play.
  const AudioEngine = window.AudioContext || window.webkitAudioContext
  // Match Radio Trainer's playback route, including desktop-mode iPadOS.
  const appleMobile = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
  function setPlayback(on) {
    if(!appleMobile)return
    try {
      const session=navigator.audioSession
      const type=on && !document.hidden?'playback':'auto'
      if(session && session.type!==type)session.type=type
    } catch { /* The session API is optional on older devices. */ }
  }
  const toggle = $('sound')
  let ctx, sleepTimer, audible = !!AudioEngine
  function showSoundState() {
    toggle.setAttribute('aria-pressed',String(audible))
    toggle.title=toggle.disabled?'Sound unavailable':audible?'Mute sound':'Enable sound'
    toggle.querySelector('use').setAttribute('href',audible?'#audio':'#mute')
  }
  function unavailable() {
    audible = false
    toggle.disabled = !AudioEngine
    setPlayback(false)
    showSoundState()
    ctx?.close().catch(()=>{})
    ctx = sound = null
    if($('listen')) $('listen').hidden = true
  }
  if(!AudioEngine) unavailable()
  // The synthesized stall horn works on the picker without the engine
  // recordings. Slow or unavailable audio should never block a flight.
  let recordings
  function loadEngine(){
    if(!audible || recordings)return
    recordings=script('engine-samples').catch(error=>{
      recordings=null
      console.warn(error)
    })
  }
  function wakeSound() {
    if(!audible || document.hidden)return
    clearTimeout(sleepTimer)
    setPlayback(true)
    if(ctx?.state==='closed')ctx=sound=null
    try {
      const prime=!ctx || ctx.state!=='running'
      ctx ||= new AudioEngine()
      // A touch may be accepted only on release. Keep the graph and retry
      // on the next gesture instead of permanently disabling the button.
      if(prime){
        try { ctx.resume().catch(()=>{}) } catch {}
        if(appleMobile){
          const source=ctx.createBufferSource()
          source.buffer=ctx.createBuffer(1,1,ctx.sampleRate)
          source.connect(ctx.destination)
          source.start()
        }
      }
      if(!picking)loadEngine()
      sound ||= createLandingAudio(ctx)
    } catch {
      unavailable()
    }
  }
  function sleepAfter(ms) {
    clearTimeout(sleepTimer)
    sleepTimer=setTimeout(()=>{
      ctx?.suspend().catch(()=>{})
      setPlayback(false)
    },ms)
  }
  function syncSound() {
    const on = audible && active()
    if(on)wakeSound()
    if(f)sound?.update(f,on)
    if(ctx && !on)sleepAfter(dialog==='result'?600:180)
  }
  function restoreOutput() {
    if(!audible || !active() || document.hidden)return
    if(ctx?.state!=='running')syncSound()
    else setPlayback(true)
  }
  // Reuse the same gesture that flies the airplane. Safari can treat touch
  // events differently from pointerdown, especially on a press and hold.
  control.addEventListener('touchstart',restoreOutput,{passive:true})
  control.addEventListener('touchend',restoreOutput,{passive:true})
  window.addEventListener('focus',restoreOutput)
  window.addEventListener('pageshow',restoreOutput)
  toggle.onclick=()=>{
    audible = !audible
    showSoundState()
    syncSound()
  }
  function clearYoke() {
    if(drag && control.hasPointerCapture(drag.id))control.releasePointerCapture(drag.id)
    stick.turn=stick.pull=0
    drag=null
    control.classList.remove('active')
  }
  function updatePedalKeys(time){
    const left=pedalKeys.has('KeyA') || pedalKeys.has('ArrowLeft')
    const right=pedalKeys.has('KeyD') || pedalKeys.has('ArrowRight')
    if(left!==right){
      pedalInput??=Landing.keyboardRudder(f.rudder)
      pedalInput.press(left?-1:1,time)
      showPedals(Math.round(f.rudder*100))
    }else pedalInput?.release(time)
  }
  function clearPedalKeys(){
    pedalKeys.clear()
    pedalInput=null
    if(rudder.hasAttribute('data-hold'))showPedals(Number(rudder.getAttribute('aria-valuenow')))
  }
  function releasePedals(){
    const pointer=pedalDrag?.id
    pedalDrag=null
    if(pointer!=null && rudder.hasPointerCapture(pointer))rudder.releasePointerCapture(pointer)
  }
  function clearInput(){
    clearYoke()
    clearPedalKeys()
    releasePedals()
    stick.rudder=0
    rudder.classList.remove('active')
  }
  function render() {
    if(picking)return
    scene(f,markers);instruments();coach()
  }
  function run(time) {
    if(!active()) return
    if(previousTime!==undefined)carry+=Math.min(.1,(time-previousTime)/1000)
    previousTime=time
    const {dt}=Landing
    while(carry>=dt && !f.ended) {
      if(f.manualRudder)stick.rudder=pedalDrag?.value??pedalInput?.step(time-(carry-dt)*1000)??0
      tape.step(f,mode==='demo'?null:stick)
      LandingReplay.record(history,f)
      carry-=dt
    }
    render()
    if(audible && ctx?.state==='running')sound?.update(f,true)
    if(f.ended) result(f,history)
    else frame=requestAnimationFrame(run)
  }
  function launch() {
    if(picking || dialog || mode!=='ready')return
    // Only a fresh approach can trigger a strike. Resumes and demo takeovers skip this.
    if(f.env.storm)f.directStrike=Landing.directStrike(f.env.storm)
    start('fly')
  }
  function start(kind) {
    if(picking && kind!=='ready')return
    if(mode==='demo' && kind==='fly') assisted=true
    mode=kind;sim.dataset.mode=kind
    $('take').hidden=false
    previousTime=undefined;carry=0
    cancelAnimationFrame(frame)
    if(kind==='ready') {
      assisted=false
      history=[]
      tape=picking?null:Landing.inputTape()
      if(picking){
        document.title='Landing Challenge · Cessna 172S'
      }else{
        const env=Landing.practice(course)
        document.title=env.name+' · '+env.label+' · Landing Challenge'
        f=Landing.initial('final',env,true)
        LandingReplay.record(history,f)
        $('view').setAttribute('aria-label','Pilot’s view of '+env.name+(env.engineOut?' gliding with the engine out':env.riverBend?' following the river to the runway':env.night?' in dense fog on a damaged mountain strip':env.grass?' in low clouds and rain at dusk':env.mesa?' across a red rock canyon in a crosswind':' across the lake at sunset'))
      }
      clearInput()
    } else {
      document.activeElement.blur()
      frame=requestAnimationFrame(run)
    }
    setControls()
    render()
    syncSound()
    if(picking)f=null
  }
  function sheet(type, kicker, title, body, actions) {
    if(!dialog)previousFocus=document.activeElement
    dialog=type
    $('overlay').dataset.page=type
    $('overlay').toggleAttribute('data-shared',!!shared)
    cancelAnimationFrame(frame)
    clearInput()
    syncSound()
    $('kicker').textContent=kicker
    $('title').textContent=title
    $('content').innerHTML=body
    $('options').replaceChildren()
    for(const [text,action,primary] of actions) {
      const b=document.createElement('button')
      if(primary)b.className='primary'
      b.textContent=text;b.onclick=action
      $('options').append(b)
    }
    $('overlay').hidden=false
    document.querySelector('.sheet').scrollTop=0
    $('title').focus({preventScroll:true})
    for (const area of document.querySelectorAll('#sim-tools,#courses,.window,.panel,.rail'))area.inert=true
  }
  function close() {
    if(disposeReplay){
      book?.close()
      disposeReplay()
      disposeReplay=null
      $('replayPanel').replaceChildren()
      $('replayPanel').hidden=true
      $('crashReport')?.remove()
      $('grades').hidden=true
      $('grades').replaceChildren()
    }
    if(dialog==='help' && sound) {
      sound.stopPreview()
      sleepAfter(180)
    }
    dialog=''
    $('overlay').hidden=true
    for (const area of document.querySelectorAll('#sim-tools,#courses,.window,.panel,.rail'))area.inert=false
    if(previousFocus && previousFocus!==document.body)previousFocus.focus({preventScroll:true})
    previousFocus=null
  }
  function reset() {
    if(shared){
      shared=null
      leaveReplay(course)
    }
    if(dialog)close()
    start('ready')
  }
  function resume() {
    if(dialog==='result')return reset()
    close()
    if(mode!=='ready')start(mode)
  }
  function pause() {
    if(!active())return
    sheet('pause',f.env.name,'Paused','<p>Resume this approach or reset to the starting position.</p>',
      [['Restart',restart],['Resume',resume,true]])
  }
  function help() {
    const aim=picking?LandingFields.easy.aim:Landing.landingAim(f.env)
    sheet('help','Cessna 172S','How to fly',
      '<p><strong>1 &nbsp; Fly the yoke.</strong> Choose a course to see the cockpit. Grab the yoke or press Start to fly immediately. Pull down to raise the nose, push up to lower it, and move sideways to bank. Release to center the yoke. Turn the yoke the other way to reduce bank. The wind display shows where the crosswind comes from as you face down the runway. The windsock at every course except The Notch shows the wind at the runway. With sound on, listen for a rush of air as a gust hits.</p>'+
      '<p><strong>Manual rudder.</strong> Press A for left rudder or D for right. Tap for a small correction or hold to move faster. Release the key to keep that position. Press S to ease back to center.</p>'+
      '<p><strong>Touch controls.</strong> Slide your left thumb across the pedals while flying the yoke with your right. Lift your left thumb to ease the pedals back to center.</p>'+
      '<p><strong>2 &nbsp; Track the centerline.</strong> Watch the runway edges for sideways drift. At Pine Hollow, line up between the wheel tracks in the grass. Make small corrections and keep just enough bank into the wind to cancel drift.</p>'+
      '<p><strong>Heading and drift.</strong> The blue diamond shows your path over the ground. The gold marks show runway heading. At River Bend, they follow the river before lining up with the runway. Use the yoke to keep the diamond between the marks. In the flare, use the pedals to bring the marks under the nose pointer. A deep slip adds drag and steepens the descent.</p>'+
      '<p><strong>ILS-style guidance.</strong> Fly toward the gold cross in the upper left. The vertical needle tracks the approach path at Harvest Field and River Bend. Elsewhere it follows the runway centerline, including the faded stripe at The Notch. The horizontal needle tracks the glide path. If the cross is low and left, you’re high and right. Aim for the center of the white ring. The needles respond more gently farther out. The gauge fades as you clear the fog or clouds, or just before the threshold on clear days.</p>'+
      '<p><strong>Valley.</strong> Follow the white approach lights across the lake to the green threshold lights. The runway is long and wide, so take your time with the flare.</p>'+
      '<p><strong>River Bend.</strong> Follow the river left, then sweep right through the valley. Roll left onto final. Use rudder in the direction of each roll, easing off as the bank settles. The right crosswind builds from 5 to 8 kt on final and stays with you through rollout. Watch for drift to the left.</p>'+
      '<p><strong>High Mesa.</strong> Expect gusts from the left over the canyon. As you flare, bank slightly left to stop drift and ease in right rudder to straighten the nose. Height is measured from runway elevation across the canyon.</p>'+
      '<p><strong>Harvest Field.</strong> The engine cuts at 620 ft over the extended centerline in calm air. Lower either wing and add opposite rudder right away. Hold a deep slip, keeping the blue diamond between the gold marks. If the horizontal needle rises above center, ease the slip to save height. Around 75 ft, center the pedals as you level the wings for the flare. There’s no power for a go-around.</p>'+
      '<p><strong>Pine Hollow.</strong> Follow the needles through the clouds. After breakout, around 80 ft, lower the right wing and use about three quarters left pedal to slip. Keep the blue diamond between the gold marks. Clear the pines, then ease out around 45 ft as you approach the creek. Aim between the wheel tracks before the hangar. The wind eases over the grass. The compacted tracks give the tires more grip than the soft edges. A rare lightning hit can end a flight without a grade.</p>'+
      '<p><strong>The Notch.</strong> Expect gusts from the right over the trees and near the runway. Clear the smoking wreck about 215 ft past the threshold. The faded stripe marks the old runway center. Aim just left of it, between the second wreck’s wing and the raised concrete. Wet pavement reduces grip most at high speed. Past the wreck the concrete buckles. A third wreck blocks the left shoulder where the runway breaks away. Hold light back pressure and let the nose settle. Earn a star by stopping on the runway with a passing grade on your own.</p>'+
      '<p><strong>Tree contact.</strong> Branches pull you toward the side that caught them. Keep flying and correct the drift. A trunk strike ends the run.</p>'+
      '<p><strong>Read the PAPI at Valley, River Bend and High Mesa.</strong> Look for four lights to the left of the runway on final. Two white and two red mean you’re on the glide path. More white means high. More red means low. The lights fade out of view as you pass the threshold and approach the flare.</p>'+
      '<p><strong>Runway width.</strong> On paved runways, count the long white stripes at the threshold. A 100 ft runway has eight and a 150 ft runway has twelve. A narrow runway can make you feel higher than you are.</p>'+
      '<p><strong>Runway markers.</strong> These are off at The Notch. The gold ticks show how far down the runway your current descent would take you before flaring. Use the centerline to judge drift. The ticks fade at idle and stay hidden above the cloud base at Pine Hollow. Tap the runway icon or press M to hide or show them.</p>'+
      '<p><strong>Manage speed.</strong> The display shows indicated airspeed in knots (KIAS). Lowering the nose trades height for speed. Pulling too far can cause a climb, loss of speed and a stall. A stall depends on the angle of attack.</p>'+
      '<p><strong>Stall warning.</strong> Listen for the horn as the angle of attack increases. In a gradual slowdown it starts about 5–10 knots before the stall.</p>'+
      (audible?'<button id="listen"><svg aria-hidden="true"><use href="#audio"/></svg>Hear stall horn</button>':'')+
      '<p><strong>3 &nbsp; Power and flare.</strong> On powered approaches, power eases back below 56 ft and reaches idle at 20 ft over the runway. Look farther down the runway and use the edges to judge height. Look for the flare cue. Extra speed can make you float.</p>'+
      '<p><strong>4 &nbsp; Touchdown.</strong> In a crosswind, bank just enough into the wind to stop drift. Use opposite rudder to point the nose down the runway. Let the upwind main wheel touch first. With wind from the right, that’s the right main. Let the other main settle, then lower the nose gently. A little skip costs less than a big bounce. The hardest impact and how straight you land again both count.</p>'+
      '<p><strong>5 &nbsp; Rollout.</strong> Keep the yoke into the wind and steer with small pedal inputs as the nosewheel takes the load. Braking is automatic. Watch ground speed (GS). Valley, River Bend and High Mesa finish at 8 kt. The other courses require a full stop.</p>'+
      '<p><strong>Start over.</strong> Select Restart or press R to reset the approach, even during rollout. Choose Courses to switch runways.</p>'+
      '<p><strong>Approach grade.</strong> After you have time to line up, the simulator tracks your glide path, speed, bank and distance from center. It also checks your ground track and descent at about 20 ft over the runway. At River Bend it scores coordination through the bends. At Harvest Field it checks that you’ve straightened the nose by then.</p>'+
      '<p><strong>Landing grade.</strong> The flare, touchdown and rollout earn a separate score out of 1,000. Both scores appear in your flight review. A crash or runway departure gives the whole flight an F and shows what happened.</p>'+
      '<p><strong>A+ landing</strong> &nbsp; Touch down '+(aim+50).toLocaleString('en-US')+'–'+(aim+400).toLocaleString('en-US')+' ft past the threshold at 44–51 KIAS and 40 ft/min or less. Stay within 4 ft of center with 6–9.5° nose up. Avoid stalls, ballooning and bounces. Settle the nosewheel at 25 ft/min or less. Stay within 7 ft of center on rollout.</p>'+
      '<p><strong>A+ alignment.</strong> In a crosswind, aim for the upwind main first. Both mains touching together can still earn A+. Keep the nose within 0.65° of runway heading. Limit drift to 1.2 ft/s and tire scrub (sideways speed across the wheels) to 1.5 ft/s at contact. The bank limit is 1° plus 0.4° per knot when banking into the wind, up to 4° total. On rollout, stay below 3° of bank or the upwind limit if higher.</p>'+
      '<p class="fine">These are game targets. Speed targets vary with weight. Pitch reads about 2.5° with all three wheels on level pavement. Power and braking are automatic. You control the rudder on every course. Height shows wheel clearance. Grades are for this experiment only. See the <a target="_blank" rel="noopener" href="https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/10_afh_ch9.pdf">FAA Airplane Flying Handbook, chapter 9</a>.</p>',
      mode==='ready'?[['Back',resume,true]]:[['Resume',resume,true]])
    if($('listen')) $('listen').onclick=()=>{
      wakeSound()
      sound?.preview()
      sleepAfter(2050)
    }
  }
  function phaseGrade(id,label,phase) {
    const rated=phase.points!==null
    const points=rated?phase.points.toLocaleString('en-US')+' / 1,000':'Unscored'
    return '<section class="phase-grade" aria-labelledby="'+id+'-label">'+
      '<h3 id="'+id+'-label">'+label+'</h3>'+
      '<b class="grade'+(rated?'':' unrated')+'">'+phase.letter+'</b>'+
      '<span class="phase-score">'+points+'</span>'+
      '<strong>'+phase.title+'</strong><p>'+phase.text+'</p></section>'
  }
  function result(f,history) {
    const damage=LandingDamage.assess(f)
    const {failure,approach,landing}=Landing.report(f)
    const c=Landing.hardestImpact(f), example=mode==='demo'||shared?.kind==='demo'
    const points=landing?.points
    const personal=!shared && !example && !assisted && f.rolloutV2 && f.recordGeneration===Landing.recordGeneration
    const distance=v=>Math.round(v).toLocaleString('en-US')
    const wheel={left:'Left main',right:'Right main',nose:'Nosewheel'}
    let body=''
    if(c && (!f.excursion || damage)) {
      const stat=(label,value,unit)=>'<div>'+label+'<b>'+value+' <small>'+unit+'</small></b></div>'
      const actual=f.impacts[0], wind=Landing.crosswindTouchdown(f)
      const first=wind?.order==='together'?'Mains together (wind from '+wind.side+')':
        actual.first.map(k=>wheel[k]).join(' + ')+' first'+(wind?' ('+wind.order+')':'')
      body='<div class="metrics">'+stat('Peak sink',distance(Math.max(c.sink,Landing.mainSink(f),f.noseSink)),'FPM')+
        stat('Offset',distance(Math.abs(c.x)),'FT')+stat('Speed',distance(Landing.indicated(c.speed)),'KIAS')+'</div>'+
        (f.bounces?'<p><strong>'+f.impacts.map(hit=>distance(hit.sink)).join(' → ')+' ft/min</strong> · Highest hop '+(f.bounceHeight<1?(f.bounceHeight*12).toFixed(1)+' in':f.bounceHeight.toFixed(1)+' ft')+'</p>':'')+
        '<p class="fine">'+first+' · '+distance(Math.abs(actual.s))+' ft '+(actual.s>=0?'past':'before')+' the threshold · '+signed(Math.round(actual.pitch*10)/10)+'° pitch · '+Math.abs(actual.bank).toFixed(1)+'° bank</p>'
      if(f.slipModel){
        const direction=value=>Math.abs(value)<.05?'':value<0?' left':' right'
        body+='<p class="fine">Nose '+Math.abs(actual.drift).toFixed(1)+'°'+direction(actual.drift)+' · Drift '+Math.abs(actual.lateral).toFixed(1)+' ft/s'+direction(actual.lateral)+'</p>'
      }
      if(f.rollTime>0)body+='<p class="fine">Rollout · Peak offset '+distance(f.rollOffset)+' ft · '+(f.wheels.nose.touched?'Nosewheel '+distance(f.noseSink)+' ft/min':'Nosewheel still up')+'</p>'
    }
    if(f.excursion && !damage){
      const hit=f.excursion, side=hit.side<0?'left':'right'
      const location=hit.s<0?distance(-hit.s)+' ft before the threshold':distance(hit.s)+' ft down the runway'
      const crossing=hit.touchdown?'touched down <b>'+LandingReplay.distanceOut(hit.outside)+'</b> beyond the '+side+' edge':
        'crossed the '+side+' edge <b>'+distance(Math.max(0,hit.s-f.impacts[0].s))+' ft</b> after touchdown'
      body='<p class="edgeReport"><strong>'+wheel[hit.key]+'</strong> '+crossing+', '+location+'.</p>'+
        '<p class="fine">'+(hit.touchdown && hit.outside<1?'We checked the tape. ':'')+'The dot marks the tire’s center. The blue line marks the runway edge.</p>'
    }
    if(f.treeHit || f.rockHit){
      const h=Landing.clearance(f)
      body+='<p class="fine">'+(f.rockHit?'Rock':'Tree')+' contact · '+h.toFixed(1)+' ft above ground · '+distance(Landing.kias(f))+' KIAS · '+distance(Math.abs(f.x))+' ft '+(f.x<0?'left':'right')+' of center</p>'
    }
    if(f.fracture || f.wreckHit){
      const hit=f.fracture || f.wreckHit
      const part=wheel[hit.part] || ({wing:'Wing',body:'Fuselage',tail:'Tail'})[hit.part]
      const contact=f.fracture?'Slab strike':part+' hit wreckage'
      body+='<p class="fine">'+contact+' · '+distance(hit.s)+' ft down the runway · '+Math.abs(hit.x).toFixed(1)+' ft '+(hit.x<0?'left':'right')+' of center</p>'
    }else if(f.departure?.end){
      body+='<p class="fine">Out of runway · '+distance(f.s)+' ft down the strip · '+distance(Landing.kias(f))+' KIAS</p>'
    }else if(f.departure)body+='<p class="fine">Right edge · '+distance(f.s)+' ft down the strip · '+distance(Landing.kias(f))+' KIAS</p>'
    if(landing && (f.env.grass || f.env.engineOut) && !f.speed){
      const left=runwayLeft(f)
      const remaining=f.onPanel && left<10?left.toFixed(1):distance(left)
      const cleared=personal && log.finishNight(f,points,false)
      if(cleared)landing.title='The Notch conquered'
      body+='<p class="stopDistance">'+(cleared?'★ ':'')+'Full stop · '+remaining+' ft to spare'+(points && left<10?' · Nobody sneeze!':'')+'</p>'
    }
    if(damage)body='<section id="crashReport" aria-label="Crash report">'+
      (damage.label===failure?.title?'':'<span class="damageLabel">'+damage.label+'</span>')+
      '<span>Peak cabin load <strong id="peakLoad">—</strong></span></section>'+body
    if(personal && points>(sessionBests.get(course)?.score??0))sessionBests.set(course,{letter:landing.letter,score:points})
    const eligible=recordsUrl && !shared && !example && !assisted && approach?.points && points
    const label=shared?.record?.label || (shared?(example?'Shared demo':shared.kind==='assisted'?'Shared assisted flight':'Shared replay'):
      example?'Demo':assisted?'Assisted flight':eligible?'Combined · '+distance(approach.points+points)+' / 2,000':'Flight review')
    const again=example||shared?'Fly it yourself':'Try again'
    setControls()
    const actions=[['Share replay',shareReplay]]
    if(fromLesson)actions.push(['Back to lesson',returnToLesson])
    actions.push([again,restart,true])
    sheet('result',f.env.name,label,body,actions)
    $('options').firstChild.id='share-replay'
    if(failure){
      const grade=failure.letter==='—'?'<span class="phase-score">Unscored</span>':
        '<b class="grade">'+failure.letter+'</b>'
      $('grades').innerHTML='<h3 class="flight-failure">'+grade+' '+failure.title+'</h3>'+
        (failure.text?'<p>'+failure.text+'</p>':'')
    }else{
      $('grades').innerHTML=phaseGrade('approach','Approach',approach)+phaseGrade('landing','Landing',landing)
      if(eligible){
        const panel=document.createElement('div'),controls=tape
        $('grades').append(panel)
        records().then(board=>board.personal(panel,f,controls,approach.points,points))
          .catch(()=>{panel.textContent='Couldn’t save this replay. Use Share replay to save a copy.'})
      }
    }
    $('grades').hidden=false
    $('replayPanel').hidden=false
    disposeReplay=LandingReplay.open(f,history,$('replayPanel'),damage,({peakG})=>{
      $('peakLoad').textContent=peakG.toFixed(1)+' g'
    },{shared:!!shared,rear:shared?.record?.source==='leaderboard'})
  }
  async function shareReplay(){
    const button=$('share-replay')
    button.disabled=true
    try{
      const data=await recording()
      if(!button.isConnected || dialog!=='result')return
      const bytes=shared?.bytes??await data.encode(f,tape,mode==='demo'?'demo':assisted?'assisted':'manual')
      if(!button.isConnected || dialog!=='result')return
      data.shareActions(button,bytes,route(course),f.env.name)
    }catch{
      button.textContent='Retry sharing'
    }finally{button.disabled=false}
  }
  $('dismiss').onclick=resume
  $('guide').onclick=help
  $('watch').onclick=()=>start('demo')
  $('take').onclick=()=>start('fly')
  $('fly').onclick=launch
  $('pause').onclick=pause
  function restart(){
    if(picking)return
    reset()
    $('fly').focus({preventScroll:true})
  }
  $('restart').onclick=restart

  function move(e) {
    if(drag?.id!==e.pointerId)return
    Object.assign(stick,Landing.yoke(e.clientX-drag.x,e.clientY-drag.y,drag.travel))
  }
  function release(e) {
    if(drag?.id!==e.pointerId)return
    clearYoke()
  }
  control.addEventListener('pointerdown',e=>{
    if(dialog||drag||e.button!==0)return
    e.preventDefault()
    if(mode==='ready')launch()
    else if(mode==='demo')start('fly')
    else restoreOutput()
    if(mode!=='fly')return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,travel:Landing.clamp($('yoke').clientWidth*.55,72,180)}
    control.setPointerCapture(e.pointerId)
    control.classList.add('active')
  })
  control.addEventListener('pointermove',move)
  for(const event of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(event,release)
  function flyWithPedals(){
    if(dialog || picking || !f?.manualRudder)return false
    if(mode==='ready')launch()
    else if(mode==='demo')start('fly')
    return mode==='fly'
  }
  // Each thumb owns its pointer. Touching off center sets the local neutral
  // point, so resting a thumb on the pad never commands a sudden turn.
  rudder.addEventListener('pointerdown',e=>{
    if(pedalDrag || e.button!==0 || !flyWithPedals())return
    e.preventDefault()
    restoreOutput()
    clearPedalKeys()
    pedalDrag={id:e.pointerId,x:e.clientX,travel:Landing.clamp(rudder.clientWidth*.34,42,92),value:0}
    rudder.setPointerCapture(e.pointerId)
  })
  rudder.addEventListener('pointermove',e=>{
    if(pedalDrag?.id!==e.pointerId)return
    pedalDrag.value=Landing.yoke(e.clientX-pedalDrag.x,0,pedalDrag.travel).turn
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture'])rudder.addEventListener(event,e=>{
    if(pedalDrag?.id!==e.pointerId)return
    releasePedals()
    pedalInput=Landing.keyboardRudder()
    pedalInput.center(f.rudder)
  })
  window.addEventListener('keyup',e=>{
    if(pedalKeys.delete(e.code))updatePedalKeys(e.timeStamp)
  })
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented || book?.active)return
    if(dialog) {
      if(e.key==='Escape' && $('cancel-share')){
        e.preventDefault()
        $('cancel-share').click()
        return
      }
      if(e.target.tagName==='INPUT' && e.target.readOnly)return
      if(e.target.closest?.('header') && e.key!=='Escape')return
      if(e.key==='Escape'|| (dialog==='pause' && e.code==='Space' && e.target===$('title'))) {e.preventDefault();resume()}
      else if(dialog==='result' && e.code==='Space' && e.target.tagName!=='BUTTON' && !e.metaKey && !e.ctrlKey && !e.altKey){
        e.preventDefault()
        if(!e.repeat)disposeReplay.toggle()
      }
      else if(e.code==='KeyR'&&!picking&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey)restart()
      return
    }
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Space'&&e.target.tagName==='BUTTON')return
    if(picking)return
    if(!e.repeat) {
      if(e.code==='KeyS' && mode==='fly' && f?.manualRudder && !pedalDrag){
        // Ignore keys still down at reset until a fresh press.
        pedalKeys.clear()
        pedalInput?.center(f.rudder)
        showPedals(Math.round(f.rudder*100))
        return
      }
      if((e.code==='KeyA'||e.code==='KeyD'||e.code==='ArrowLeft'||e.code==='ArrowRight') && flyWithPedals()){
        e.preventDefault()
        if(!pedalDrag){
          pedalKeys.add(e.code)
          updatePedalKeys(e.timeStamp)
        }
        return
      }
      if(e.code==='Space'){e.preventDefault();mode==='ready'?launch():pause()}
      if(e.key==='Escape')pause()
      if(e.code==='KeyR')restart()
      if(e.code==='KeyM')toggleMarkers()
    }
  })
  window.addEventListener('blur',()=>{ if(active())pause(); else clearInput() })
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)return restoreOutput()
    setPlayback(false)
    if(dialog==='help')sound?.stopPreview()
    if(disposeReplay)disposeReplay.pause()
    pause()
  })
  new ResizeObserver(()=>{if(!picking){scene(f,markers);coach()}}).observe($('view'))
  return navigate(true)
})
