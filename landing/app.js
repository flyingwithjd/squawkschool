import { whenUnlocked } from '../js/gate.js?v=f4b4ce1520'

whenUnlocked(() => {
  document.getElementById('gate-style').remove()
  const {initial, advance, grade, demo, clamp, KNOT, dt, path} = Landing
  const $ = id => document.getElementById(id)
  const sim = document.querySelector('.sim'), scene = airport($('view'))
  const signed = value => value < 0 ? '−' + Math.abs(value) : value > 0 ? '+' + value : '0'
  const courses=$('courses')
  // Resolve against the module so links work from the picker and each course.
  const hub=new URL('./',import.meta.url)
  const fields=Object.entries(Landing.airports)
  const route=id=>new URL(Landing.airports[id].label.toLowerCase()+'/',hub)
  function readCourse(){
    const url=new URL(location.href)
    const legacy=url.searchParams.get('field')
    const path=url.pathname.replace(/index\.html$/,'')
    const id=fields.find(([key])=>route(key).pathname===path)?.[0]
      ?? (Object.hasOwn(Landing.airports,legacy)?legacy:null)
    if(legacy!==null || url.pathname!==path){
      url.searchParams.delete('field')
      url.pathname=id?route(id).pathname:hub.pathname
      window.history.replaceState(window.history.state,'',url)
    }
    return id
  }
  let course=readCourse()
  let picking=!course
  const conditions=e=>e.night?'Dense fog':e.grass?'Thunderstorms':e.mesa?'Day · Paved':'Sunset · Paved'
  const dimensions=e=>e.length.toLocaleString('en-US')+' × '+e.width+' ft'
  for(const [id,field] of fields){
    const card=document.createElement('a')
    card.href=route(id)
    card.className='course-card'
    card.dataset.field=id
    card.innerHTML=`<span class="course-image"></span>
      <span class="course-info"><strong>${field.name}</strong><span class="difficulty">${field.label}</span>
      <span class="course-details">${conditions(field)}<span>${dimensions(field)}</span></span></span>
      <svg class="enter" aria-hidden="true"><use href="#arrow"/></svg>`
    card.onclick=event=>{
      if(event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
      event.preventDefault()
      window.history.pushState({fromPicker:true},'',card.href)
      showCourse(id)
    }
    courses.append(card)
  }
  let f = initial(), mode = 'ready', dialog = '', previousFocus, lastCue
  let history = [], best = null, previousTime, carry = 0, frame, drag
  let sound, assisted = false
  let game='practice', level=1, challenge, attempt=0, disposeReplay
  let storage
  try { storage=localStorage } catch { /* Keep scores in memory. */ }
  const log=flightLog(storage)
  const choices=[...document.querySelectorAll('[data-choice]')]
  function nextField(){
    let env, seed=Math.floor(Math.random()*4294967296)
    do {
      env=Landing.scenario('challenge',seed++,level)
    } while(challenge?.name===env.name)
    challenge=env
  }
  function choose(next) {
    game=next
    picking=game==='practice'
    if(game==='challenge' && !challenge)nextField()
    reset()
  }
  function showCourse(id){
    const previous=course
    course=id
    game='practice'
    picking=!course
    reset()
    const focus=course?$('fly'):courses.querySelector('[data-field="'+previous+'"]')
    focus?.focus({preventScroll:true})
  }
  window.addEventListener('popstate',()=>{
    const id=readCourse()
    if(id!==course)showCourse(id)
  })
  $('landing-home').onclick=()=>{
    if(!course)return choose('practice')
    if(window.history.state?.fromPicker)return window.history.back()
    window.history.replaceState(null,'',hub)
    showCourse(null)
  }
  for(const b of choices)b.onclick=()=>choose(b.dataset.choice)
  $('shuffle').onclick=()=>{ nextField(); reset() }
  const dailyBest=n=>n?'Daily best · '+Landing.scoreLetter(n)+' · '+n+' / 1,000':'Daily best · 0 / 1,000'
  function setControls(){
    document.body.dataset.game=game
    document.body.toggleAttribute('data-active',mode!=='ready')
    for(const b of choices) {
      b.setAttribute('aria-pressed',String(b.dataset.choice===game))
      b.disabled=mode!=='ready'
    }
    $('shuffle').hidden=game!=='challenge' || mode!=='ready'
    courses.hidden=!picking
    sim.toggleAttribute('data-picking',picking)
    for(const area of sim.querySelectorAll('.window,.panel,.rail'))area.hidden=picking
    $('restart').hidden=mode==='ready'
    markerButton.hidden=picking || game!=='practice' || !!f.env.night
    const daily=game==='daily'?log.read(f.env.day):null
    control.inert=mode==='ready' && daily?.used===3
    $('launch').textContent=daily?(daily.used===3?'Back to practice':'Start attempt '+(daily.used+1)):'Start approach'
    const nightBest=f.env.night && log.nightBest()
    $('best').textContent=daily?dailyBest(daily.best):
      nightBest?'★ The Notch · '+Landing.scoreLetter(nightBest)+' · '+nightBest+' / 1,000':
      best?'Session best · '+best.letter+' · '+best.score+' / 1,000':''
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
    if(game!=='practice' || f.env.night)return
    markers=!markers
    showMarkerState()
    try { localStorage.setItem(markerKey,markers?'on':'off') } catch { /* Keep this session's choice. */ }
    scene(f,markers && game==='practice')
  }
  markerButton.onclick=toggleMarkers
  showMarkerState()
  const control = $('control')
  const panel=document.querySelector('.panel')
  const stick = { pull:0, turn:0 }
  const active = () => ['fly','demo'].includes(mode) && !dialog
  for(let i=-48;i<=48;i+=2) {
    const span=document.createElement('span')
    span.style.left='calc(50% + '+(i*6.9)+'px)'
    if(i%10===0) {span.className='major';span.textContent=270+i}
    $('tape').append(span)
  }
  function instruments() {
    const kt = Landing.kias(f)
    $('speed').textContent=Math.round(kt)
    const height=Landing.clearance(f)
    $('height').textContent=height>0 && height<9.95 ? Math.max(.1,height).toFixed(1) : Math.round(height)
    $('vsread').textContent=signed(Math.round(f.vz*12)*5)
    $('pitch').textContent=signed(Math.round(f.pitch*10)/10)+'°'
    $('speedMark').style.left=clamp((kt-30)*100/60,0,100)+'%'
    $('heightMark').style.left=clamp(height/1.6,0,100)+'%'
    const cross = Math.round(f.wind.cross/KNOT)
    $('runway').textContent=f.idle?'Auto idle':f.power<1?'Power ↓':'RWY 27'
    $('runway').parentElement.classList.toggle('power',f.idle || f.power<1)
    $('windRead').textContent=cross ? Math.abs(cross)+' kt '+(cross>0?'→':'←') : 'Calm'
    const {pull,turn}=f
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
    $('tape').style.transform='translateX('+(-f.yaw*6.9)+'px)'
    $('heading').textContent=Math.round(270+f.yaw)+'°'
    // With no visible horizon, keep one roll reference beneath the compass.
    const cloud=LandingWeather.cloudCover(f)
    $('bank').style.opacity=f.stalled || f.warning?0:cloud
    if(cloud)$('bankWings').setAttribute('transform','rotate('+f.bank+')')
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
  function runwayLeft(){
    if(!f.env.cliff)return f.env.length-f.s-Landing.wheelbase
    const nose=Landing.tire(f,'nose'), right=Landing.tire(f,'right')
    return Math.max(0,Math.min(f.env.length-nose.s,Landing.endRim(nose.x)-nose.s,
      Landing.endRim(right.x)-right.s))
  }
  function coach() {
    if(f.lightningHit)return cue('Lightning strike',f.lightningHit.bearing<0?'Left wing damaged':'Right wing damaged','This approach is unscored.','Wing damage')
    const brush=f.brushLog?.at(-1)
    if(brush&&!f.ended&&!f.stalled&&!f.warning&&f.time-brush.last<1.35){
      const side=brush.side<0?'Left':'Right'
      const part=brush.part==='wing'?side+' wing':brush.part==='tail'?'Tail':'Airframe'
      return cue('Brush',part+' caught branches.','Correct the pull and level the wings.','Branch contact')
    }
    if(game!=='practice'){
      const e=f.env, daily=game==='daily', ready=mode==='ready'
      const used=daily && ready?log.read(e.day).used:attempt
      const label=daily?'Daily · '+(ready?3-used+' left':used+' / 3'):'Challenge · Level '+e.level
      const slope=e.slope?(e.slope<0?'Downhill ':'Uphill ')+Math.abs(e.slope*100).toFixed(1)+'%':'Level'
      const field=e.name+' · '+e.width+' ft wide · '+slope
      const load=e.weight.toLocaleString('en-US')+' lb · '+(e.head?e.head+' kt headwind':'No headwind')
      if(ready && daily && used===3) return cue('Daily complete', dailyBest(log.read(e.day).best), 'A new field and three more attempts at 00:00 UTC.')
      const alert=f.stalled?'Stall':f.warning?'Stall warning':''
      return cue(label,field,load+(ready?(daily?' · Starting uses one attempt.':' · Earn a C to advance.'):''),alert)
    }
    const drift = f.x + 4*Landing.groundVelocity(f).x
    if(mode==='ready') {
      const e=f.env
      cue(e.name,dimensions(e)+' · '+conditions(e),e.cliff?'Fly over the first wreck. Two more are on the left.':'Grab the yoke or select Start approach to fly.')
    } else if(f.reason) {
      cue('Approach ended',f.reason,'See the landing report for details.')
    } else if(f.contact && f.env.cliff && Landing.wetness(f.s)>.5) {
      cue('Touchdown','Wet runway.','Hold light back pressure. Braking is automatic.',f.rollTime<1?'Touchdown':'')
    } else if(f.contact && f.rollTime<.35) {
      cue('Touchdown','Keep flying the yoke.','Watch the centerline as the wheels take the load.','Touchdown')
    } else if(f.contact) {
      const left=Math.max(0,Math.round(runwayLeft()))
      const tip=f.env.grass?left+(f.env.cliff?' ft of runway left.':' ft of grass left.'):'Hold the centerline.'
      cue('Rollout',f.wheels.nose.touched?tip:'Ease the nose down.',
        f.env.cliff?'Rough pavement. Braking is automatic.':f.env.grass?'Watch the ruts. Braking is automatic.':'Keep flying the yoke against the wind. Braking is automatic.', f.rollTime<1?'Touchdown':'')
    } else if(f.stalled) {
      cue('Stall','The wing has lost lift.', 'Ease the yoke forward to reduce the angle of attack.', 'Stall')
    } else if(f.warning) {
      cue('Stall warning','The angle of attack is high.', 'Ease off the back pressure and watch your speed.', 'Stall warning')
    } else if(f.bounces) {
      cue('Bounce','You’re airborne again.', 'Keep the wings level. A severe bounce calls for a go-around.', 'Bounce')
    } else if(f.idle) {
      if(f.vz>1.1 || f.h>22) cue('Balloon','The airplane is rising.', 'Ease the pull a little and watch the speed.', 'Rising')
      else if(f.roundout===null) cue('Roundout','Look farther down the runway.', 'Use peripheral vision to judge height from the runway edges.', 'Power to idle')
      else if(f.pull<.09 || (f.time-f.roundout<.7 && f.pull<.2)) cue('Flare','Ease the yoke back.', 'Pull down gently. Keep your gaze down the runway.', 'Flare')
      else if(f.vz < -3.4 && f.h<6) cue('Flare','The descent is still fast.', 'Ease back a little more to soften contact.', 'Sink rate')
      else cue('Ground effect','Look down the runway.', 'Use the edges to judge height as the airplane settles.')
    } else if(LandingWeather.cloudCover(f)>.3) {
      cue('In cloud','Watch your heading and bank.', 'The gold wings show your bank. Watch for the clearing below the clouds.')
    } else if(f.env.cloud && f.s< -1250 && f.h>f.env.cloud.top-5) {
      cue('Final','Low clouds ahead.', 'Watch the compass as the runway disappears.')
    } else if(f.env.cloud && f.s< -540) {
      cue('Final','Find the strip between the trees.', 'Watch for a strong gust from the right before the last pines.')
    } else if(f.env.cliff && f.s>=-820 && f.s< -150) {
      cue('Final','Crosswind from the right.', 'It eases after the trees, then builds again at the runway.')
    } else if(f.env.grass && f.s<(f.env.night?-150:-250)) {
      cue('Final','Clear the treetops.', f.env.night?'Watch for the left lights through the fog. The right edge has collapsed.':'Watch for a change in wind as you enter the clearing.')
    } else if(f.env.night) {
      cue('Final','Aim for the center of the strip.', 'Wreck on the left. Broken pavement on the right.')
    } else if(Landing.kias(f)>70) {
      cue('Fast','The nose is low.', 'Extra speed can make the airplane float in ground effect.', 'High speed')
    } else if(Landing.kias(f)<58) {
      cue('Low speed','Watch your airspeed.', 'Ease back pressure. Trying to stretch the glide can lead to a stall.', 'Low speed')
    } else if(f.power<1) {
      cue('Final','Power is easing back.', 'Watch the airspeed and look down the runway. Idle at 20 ft.')
    } else if(Math.abs(f.bank)>7) {
      cue('Bank',f.bank>0?'Roll left to level.':'Roll right to level.', 'Centering the yoke leaves you in a bank.')
    } else if(f.h - path(f.s,f.env) > 8 || f.vz>=0) {
      cue('High','Lower the nose slightly.', 'Push up gently and watch your airspeed.')
    } else if(f.h - path(f.s,f.env) < -8 || f.vz < -10) {
      cue('Low','Check your descent rate.', 'Avoid pushing the nose down. Keep an eye on your airspeed.')
    } else if(Math.abs(drift)>13) {
      cue('Line up',drift<0?'Bank slightly right.':'Bank slightly left.', 'Correct the drift, then roll back to level.')
    } else {
      cue('Final',f.env.grass?'Stay between the rows of stakes.':'Track the centerline.', 'Watch for drift and make small corrections with the yoke.')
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
      sound ||= createLandingAudio(ctx, LandingSamples)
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
    sound?.update(f,on)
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
  function clearInput() {
    stick.turn=stick.pull=0
    drag=null
    control.classList.remove('active')
  }
  function render() {
    if(picking)return
    scene(f,markers && game==='practice');instruments();coach()
  }
  function run(time) {
    if(!active()) return
    if(previousTime!==undefined)carry+=Math.min(.1,(time-previousTime)/1000)
    previousTime=time
    while(carry>=dt && !f.ended) {
      advance(f, mode==='demo'?demo(f):stick,dt)
      LandingReplay.record(history,f)
      carry-=dt
    }
    render()
    if(audible && ctx?.state==='running')sound?.update(f,true)
    if(f.ended) result()
    else frame=requestAnimationFrame(run)
  }
  function launch() {
    if(picking || dialog || mode!=='ready')return
    if(game==='daily'){
      if(f.env.day!==Landing.daily().day)return reset()
      if(log.read(f.env.day).used===3)return choose('practice')
      attempt=log.begin(f.env.day)
      if(!attempt)return reset()
    }
    // Only a fresh approach can trigger a strike. Resumes and demo takeovers skip this.
    if(f.env.storm)f.directStrike=Landing.directStrike(f.env.storm)
    start('fly')
  }
  function start(kind) {
    if(picking && kind!=='ready')return
    if(kind==='demo' && game!=='practice')return
    if(mode==='demo' && kind==='fly') assisted=true
    mode=kind;sim.dataset.mode=kind
    $('take').hidden=false
    previousTime=undefined;carry=0
    cancelAnimationFrame(frame)
    if(kind==='ready') {
      assisted=false
      const env=game==='daily'?Landing.daily():game==='challenge'?challenge:Landing.practice(course || 'easy')
      document.title=course?env.name+' · '+env.label+' · Landing Challenge':'Landing Challenge · Cessna 172S'
      f=initial('final',env)
      history=[]
      LandingReplay.record(history,f)
      $('view').setAttribute('aria-label','Pilot’s view of '+env.name+(env.night?' in dense fog on a damaged mountain strip':env.grass?' in low clouds and rain at dusk':env.mesa?' in daylight':' at sunset'))
      clearInput()
    } else {
      document.activeElement.blur()
      frame=requestAnimationFrame(run)
    }
    setControls()
    render()
    syncSound()
  }
  function sheet(type, kicker, title, body, actions) {
    if(!dialog)previousFocus=document.activeElement
    dialog=type
    $('overlay').dataset.page=type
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
    for (const area of document.querySelectorAll('header nav,#courses,.window,.panel,.rail'))area.inert=true
  }
  function close() {
    if(disposeReplay){
      disposeReplay()
      disposeReplay=null
      $('replayPanel').replaceChildren()
      $('replayPanel').hidden=true
      $('crashReport')?.remove()
      document.querySelector('.grade').hidden=true
    }
    if(dialog==='help' && sound) {
      sound.stopPreview()
      sleepAfter(180)
    }
    dialog=''
    $('overlay').hidden=true
    for (const area of document.querySelectorAll('header nav,#courses,.window,.panel,.rail'))area.inert=false
    if(previousFocus && previousFocus!==document.body)previousFocus.focus({preventScroll:true})
    previousFocus=null
  }
  function reset() {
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
    sheet('pause',f.env.name,'Paused',game==='daily'?
      '<p>Resume attempt '+attempt+' of 3. Restarting ends this attempt.</p>':'<p>Resume this approach or reset to the starting position.</p>',
      [['Restart',()=>reset()],['Resume',resume,true]])
  }
  function help() {
    sheet('help','Cessna 172S · Runway 27','How to fly',
      '<p><strong>1 &nbsp; Fly the yoke.</strong> Choose a course to see the cockpit. Grab the yoke or press Start to fly immediately. Pull down to raise the nose, push up to lower it, and move sideways to bank. Release to center the yoke. Bank the other way to level out. The arrow shows wind drift at the airplane. The windsock at Valley, High Mesa and Pine Hollow shows the wind at the runway. With sound on, listen for a rush of air as a gust hits.</p>'+
      '<p><strong>2 &nbsp; Track the centerline.</strong> Watch the runway markings for sideways drift. Make small corrections and level the wings as you line up.</p>'+
      '<p><strong>Pine Hollow.</strong> Descend through low clouds in a dusk storm. A rare lightning hit can end a flight without a grade. Gold wings beneath the compass show your bank in cloud. Watch for a gust from the right as the trees come into view. Gusts ease below the treetops.</p>'+
      '<p><strong>The Notch.</strong> Expect gusts from the right over the trees and near the runway. Clear the smoking wreck about 215 ft past the threshold. The faded stripe marks the old runway center. Aim just left of it, between the second wreck’s wing and the raised concrete. The pavement is wet up to that wreck, then buckled. A third wreck blocks the left shoulder where the runway breaks away. Hold light back pressure and let the nose settle. Earn a star by stopping on the runway with a passing grade on your own.</p>'+
      '<p><strong>Tree contact.</strong> Branches pull you toward the side that caught them. Keep flying and correct the drift. A trunk strike ends the run.</p>'+
      '<p><strong>Read the PAPI on paved runways.</strong> Look for four lights to the left of the runway on final. Two white and two red mean you’re on the glide path. More white means high. More red means low. The lights fade out of view as you pass the threshold and approach the flare.</p>'+
      '<p><strong>Runway width.</strong> Count the long white stripes at the threshold. A 100 ft runway has eight and a 150 ft runway has twelve. A narrow runway can make you feel higher than you are.</p>'+
      '<p><strong>Practice markers.</strong> These are off at The Notch. The gold ticks show how far down the runway your current descent would take you before flaring. Use the centerline to judge drift. The ticks fade at idle and stay hidden above the cloud base at Pine Hollow. Tap the runway icon or press M to hide or show them.</p>'+
      '<p><strong>Manage speed.</strong> The display shows indicated airspeed in knots (KIAS). Lowering the nose trades height for speed. Pulling too far can cause a climb, loss of speed and a stall. A stall depends on the angle of attack.</p>'+
      '<p><strong>Stall warning.</strong> Listen for the horn as the angle of attack increases. In a gradual slowdown it starts about 5–10 knots before the stall.</p>'+
      (audible?'<button id="listen"><svg aria-hidden="true"><use href="#audio"/></svg>Hear stall horn</button>':'')+
      '<p><strong>3 &nbsp; Power and flare.</strong> Power eases back automatically below 56 ft and reaches idle at 20 ft over the runway. Look farther down the runway and use the edges to judge height. In Practice, look for the flare cue. Extra speed can make you float.</p>'+
      '<p><strong>4 &nbsp; Touchdown.</strong> A hard arrival can put you back in the air. Use the yoke through rollout. Lower the nose gently and keep the wings under control. The hardest impact counts. Bounces lower your grade. Keep flying until all three wheels settle. Choose <strong>Try again</strong> to reset, then grab the yoke when you’re ready.</p>'+
      '<p><strong>Modes.</strong> Choose a course in Practice. Each flight starts on final with wind and gusts. Challenge removes the cues. Earn a C or better to advance through five levels. Daily gives you three starts per UTC day on this browser. Restarting forfeits a run.</p>'+
      '<p><strong>A+ in Practice</strong> &nbsp; Touch down '+(f.env.aim+50).toLocaleString('en-US')+'–'+(f.env.aim+400).toLocaleString('en-US')+' ft past the threshold at 44–51 KIAS and 40 ft/min or less. Stay within 4 ft of center with 6–9.5° nose up and heading within 0.65° of the runway. The game allows 1° of bank plus 0.2° per knot of crosswind when banking into the wind, up to 3° total. Stay close to the glide path and centerline before idle. Avoid stalls, ballooning and bounces. Keep drift below 1.2 ft/s at contact and nosewheel sink at or below 25 ft/min. During rollout, stay within 7 ft of center and below 3° of bank.</p>'+
      '<p class="fine">These are game targets. Speed targets vary with weight. Pitch reads about 2.5° with all three wheels on level pavement. This simplified simulator assists with rudder, power and braking. Height shows wheel clearance. Grades are for this experiment only. See the <a target="_blank" rel="noopener" href="https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/10_afh_ch9.pdf">FAA Airplane Flying Handbook, chapter 9</a>.</p>',
      mode==='ready'?[['Back',resume,true]]:[['Resume',resume,true]])
    if($('listen')) $('listen').onclick=()=>{
      wakeSound()
      sound?.preview()
      sleepAfter(2050)
    }
  }
  function result() {
    const damage=LandingDamage.assess(f)
    const g=grade(f), c=Landing.hardestImpact(f), example=mode==='demo'
    const points=Landing.score(f), daily=game==='daily', ranked=game==='challenge'
    const distance=v=>Math.round(v).toLocaleString('en-US')
    const wheel={left:'Left main',right:'Right main',nose:'Nosewheel'}
    let body=''
    if(c && (!f.excursion || damage)) {
      const stat=(label,value,unit)=>'<div>'+label+'<b>'+value+' <small>'+unit+'</small></b></div>'
      const first=f.impacts[0].first.map(k=>wheel[k]).join(' + ')
      const actual=f.impacts[0]
      body='<div class="metrics">'+stat('Peak sink',distance(Math.max(c.sink,Landing.mainSink(f),f.noseSink)),'FPM')+
        stat('Offset',distance(Math.abs(c.x)),'FT')+stat('Speed',distance(Landing.indicated(c.speed)),'KIAS')+'</div>'+
        (f.bounces?'<p><strong>'+f.impacts.map(hit=>distance(hit.sink)).join(' → ')+' ft/min</strong> · Peak rebound '+f.bounceHeight.toFixed(1)+' ft</p>':'')+
        '<p class="fine">'+first+' first · '+distance(Math.abs(actual.s))+' ft '+(actual.s>=0?'past':'before')+' the threshold · '+signed(Math.round(actual.pitch*10)/10)+'° pitch · '+Math.abs(actual.bank).toFixed(1)+'° bank</p>'
      if(f.rollTime>0)body+='<p class="fine">Rollout · Peak offset '+distance(f.rollOffset)+' ft · '+(f.wheels.nose.touched?'Nosewheel '+distance(f.noseSink)+' ft/min':'Nosewheel still up')+'</p>'
    }
    if(f.excursion && !damage){
      const hit=f.excursion, side=hit.side<0?'left':'right'
      const location=hit.s<0?distance(-hit.s)+' ft before the threshold':distance(hit.s)+' ft down the runway'
      const crossing=hit.touchdown?'touched down <b>'+LandingReplay.distanceOut(hit.outside)+'</b> beyond the '+side+' edge':
        'crossed the '+side+' edge <b>'+distance(Math.max(0,hit.s-f.impacts[0].s))+' ft</b> after touchdown'
      body='<p class="edgeReport"><strong>'+wheel[hit.key]+'</strong> '+crossing+', '+location+'.</p>'+
        '<p class="fine">The dot marks the tire’s center. The blue line marks the runway edge.</p>'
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
      body+='<p class="fine">Broken runway end · '+distance(f.s)+' ft down the strip · '+distance(Landing.kias(f))+' KIAS</p>'
    }else if(f.departure)body+='<p class="fine">Right edge · '+distance(f.s)+' ft down the strip · '+distance(Landing.kias(f))+' KIAS</p>'
    if(f.env.grass && !f.reason && !f.speed){
      const remaining=distance(runwayLeft())
      const cleared=log.finishNight(f,points,example||assisted)
      if(cleared)g.title='The Notch conquered'
      body+='<p class="stopDistance">'+(cleared?'★ ':'')+'Full stop · '+remaining+' ft to spare</p>'
    }
    if(damage)body='<section id="crashReport" aria-label="Crash report">'+
      '<span class="damageLabel">'+damage.label+'</span><span>Peak cabin load <strong id="peakLoad">—</strong></span></section>'+body
    if(!example && !assisted && !daily && points && (!best || points>best.score))best={letter:g.letter,score:points}
    if(f.unstable && !f.reason && !f.bounces)body+='<p class="fine">Unstable final · Best possible grade B. Check path, speed and alignment before idle.</p>'
    if(f.hadStall)body+='<p class="fine">Stall recorded · Lowest airspeed '+distance(Landing.indicated(f.minSpeed/KNOT))+' KIAS</p>'
    body+='<p>'+(example?'Your turn. Stay centered and ease back gradually as the airplane settles.':g.text)+'</p>'
    const pass=ranked && points>=500
    if(pass)level=Math.min(5,level+1)
    if(daily){
      const high=log.finish(f.env.day,points)
      body+='<p class="fine">'+dailyBest(high)+' · '+(3-log.read(f.env.day).used)+' attempts left</p>'
    }else if(ranked){
      body+='<p class="fine">'+(pass?(f.env.level===5?'Top level complete.':'Level '+level+' unlocked.'):'Earn a C or better to advance.')+'</p>'
    }
    const label=example?'Demo':assisted?'Assisted':daily?'Daily '+attempt+'/3':ranked?'Level '+f.env.level:f.env.name
    const done=daily && log.read(f.env.day).used>=3
    const again=done?'Practice':pass?'Next field':example?'Fly it yourself':daily?'Next attempt':'Try again'
    function next(){
      if(done)return choose('practice')
      reset()
    }
    if(pass)nextField()
    setControls()
    sheet('result',label+(f.lightningHit?' · Unscored':' · '+points+' / 1,000'),g.title,body,
      [[again,next,true]])
    const badge=document.querySelector('.grade')
    badge.textContent=g.letter
    if(f.lightningHit)badge.innerHTML='<svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M20 2 3 25h13l-3 17 18-24H18Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>'
    badge.hidden=false
    $('replayPanel').hidden=false
    disposeReplay=LandingReplay.open(f,history,$('replayPanel'),damage,({peakG})=>{
      $('peakLoad').textContent=peakG.toFixed(1)+' g'
    })
  }
  $('dismiss').onclick=resume
  $('guide').onclick=help
  $('watch').onclick=()=>start('demo')
  $('take').onclick=()=>start('fly')
  $('fly').onclick=launch
  $('pause').onclick=pause
  function restart(){
    if(game==='daily' && active())pause()
    else reset()
  }
  $('restart').onclick=restart

  function move(e) {
    if(drag?.id!==e.pointerId)return
    Object.assign(stick,Landing.yoke(e.clientX-drag.x,e.clientY-drag.y,drag.travel))
  }
  function release(e) {
    if(drag?.id!==e.pointerId)return
    clearInput()
  }
  control.addEventListener('pointerdown',e=>{
    if(dialog||drag||e.button!==0)return
    e.preventDefault()
    if(mode==='ready')launch()
    else if(mode==='demo')start('fly')
    else restoreOutput()
    // Daily can return to setup if the date or attempt count changed.
    if(mode!=='fly')return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,travel:clamp(control.clientWidth*.55,72,180)}
    control.setPointerCapture(e.pointerId)
    control.classList.add('active')
  })
  control.addEventListener('pointermove',move)
  for(const event of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(event,release)
  window.addEventListener('keydown',e=>{
    if(dialog) {
      if(e.target.closest?.('header') && e.key!=='Escape')return
      if(e.key==='Escape'|| (dialog==='pause' && e.code==='Space' && e.target===$('title'))) {e.preventDefault();resume()}
      else if(dialog==='result' && e.code==='Space' && !e.metaKey && !e.ctrlKey && !e.altKey){
        e.preventDefault()
        if(!e.repeat)disposeReplay.toggle()
      }
      else if(e.code==='KeyR'&&!e.metaKey&&!e.ctrlKey)reset()
      return
    }
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Space'&&e.target.tagName==='BUTTON')return
    if(picking)return
    if(!e.repeat) {
      if(e.code==='Space'){e.preventDefault();mode==='ready'?launch():pause()}
      if(e.key==='Escape')pause()
      if(e.code==='KeyR')restart()
      if(e.code==='KeyM')toggleMarkers()
    }
  })
  window.addEventListener('blur',()=>{ if(active())pause(); else if(drag)release({pointerId:drag.id}) })
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)return restoreOutput()
    setPlayback(false)
    if(dialog==='help')sound?.stopPreview()
    if(disposeReplay)disposeReplay.pause()
    pause()
  })
  new ResizeObserver(()=>{if(!picking){scene(f,markers && game==='practice');coach()}}).observe($('view'))
  start('ready')
})
