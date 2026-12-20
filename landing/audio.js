// Web Audio runs entirely offline. One graph is reused across flights.
function createLandingAudio(ctx) {
  'use strict'
  function gain(to, level = 0) {
    const node = ctx.createGain()
    node.gain.value = level
    node.connect(to)
    return node
  }
  function filter(type, frequency, q, to) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = q
    node.connect(to)
    return node
  }
  function loop(buffer, to, offset = 0) {
    const node = ctx.createBufferSource()
    node.buffer = buffer
    node.loop = true
    node.connect(to)
    node.start(0, offset)
    return node
  }
  function pcm(encoded, sampleRate = LandingSamples.sampleRate) {
    // Raw signed PCM avoids codec and file:// restrictions on mobile.
    const bytes = atob(encoded)
    const buffer = ctx.createBuffer(1, bytes.length / 2, sampleRate)
    const channel = buffer.getChannelData(0)
    for (let i = 0; i < channel.length; ++i) {
      const word = bytes.charCodeAt(2*i) | (bytes.charCodeAt(2*i+1) << 8)
      channel[i] = (word >= 32768 ? word - 65536 : word) / 32768
    }
    return buffer
  }
  const output = ctx.createDynamicsCompressor()
  output.threshold.value = -7
  output.knee.value = 6
  output.ratio.value = 8
  output.attack.value = .003
  output.release.value = .18
  output.connect(gain(ctx.destination, .84))

  const cabin = gain(output), impacts = gain(output, 1)
  const approach = gain(cabin), idle = gain(cabin)
  let prop, tickover

  // The last few uneven firings and the prop coasting to a stop. Use flight
  // time so pause freezes the cut and taking over a demo never restarts it.
  const shutdown=[
    // seconds, sample rate multiplier, level
    [0,.79,.73],[.14,.75,.71],[.19,.68,.11],[.24,.72,.72],
    [.33,.66,.08],[.42,.63,.63],[.48,.56,.06],[.59,.52,.43],
    [.69,.46,.07],[.8,.4,.3],[.95,.31,.13],[1.28,.19,0]
  ]
  let firing=0, backup
  function runDown(f,t){
    if(f.time>=shutdown.at(-1)[0])return 0
    while(firing<shutdown.length && f.time>=shutdown[firing][0]){
      if(firing>=3 && firing%2 && f.time-shutdown[firing][0]<.1){
        const hit=noiseBurst(cabin,t)
        const level=shutdown[firing][2]
        hit(430,120,1.6,level*.48,.13,0)
        hit(139,62,1.4,level*1.8,.19,.008)
      }
      firing++
    }
    const [start,rate,level]=shutdown[firing-1], [end,nextRate,nextLevel]=shutdown[firing]
    const mix=(f.time-start)/(end-start)
    const rpm=rate+(nextRate-rate)*mix
    const volume=level+(nextLevel-level)*mix
    if(prop){
      prop.playbackRate.setTargetAtTime(rpm,t,.014)
    }else{
      // The first tap can arrive before the sample script. Give those
      // missing beats a low pulsing motor sound instead of delaying play.
      if(!backup){
        const source=ctx.createOscillator(), drive=gain(cabin)
        source.type='sawtooth'
        source.connect(filter('lowpass',360,.66,drive))
        source.start()
        backup={source,drive}
      }
      backup.source.frequency.setTargetAtTime(83*rpm,t,.012)
      backup.drive.gain.setTargetAtTime(volume*.29,t,.012)
    }
    return volume
  }

  // Separate stereo airflow from the low-frequency vibration of the tires.
  const noise = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
  for (let c = 0; c < 2; ++c) {
    const data = noise.getChannelData(c)
    for (let i = 0; i < data.length; ++i) data[i] = 2 * Math.random() - 1
  }
  const wind = gain(cabin), wheels = gain(cabin)
  const air = loop(noise, filter('bandpass', 330, .84, wind))
  air.connect(filter('bandpass', 1380, 1.15, gain(wind, .23)))
  // The low buffeting and brighter air wash share the actual gust
  // envelope. Let the whoosh trail the pressure peak by a few tenths.
  const gust=gain(cabin)
  const rush=filter('bandpass',580,.72,gain(gust,.54))
  air.connect(rush)
  air.connect(filter('bandpass',148,.86,gust))
  air.connect(filter('bandpass',1670,1.1,gain(gust,.13)))
  // Air across the left window grows brighter at the mesa rim or in a slip. Keep
  // this in the cabin path so pause, restart and mute affect it too.
  const slip=gain(cabin)
  const vent=filter('bandpass',840,3.1,slip)
  if(ctx.createStereoPanner){
    const pan=ctx.createStereoPanner()
    pan.pan.value=-.55
    air.connect(pan);pan.connect(vent)
  }else air.connect(vent)
  // Rain on the windshield and the low, rolling return from each flash.
  // Both follow simulation time and pass through the cabin mute envelope.
  const rain=gain(cabin), thunder=gain(cabin)
  air.connect(filter('bandpass',3100,.65,rain))
  air.connect(filter('lowpass',125,.65,thunder))
  air.connect(filter('bandpass',205,1.4,gain(thunder,.22)))
  const road = filter('bandpass', 100, .85, wheels)
  const rumble = loop(noise, road, 1)
  rumble.connect(filter('bandpass', 415, 1.2, gain(wheels, .12)))

  // Pine Hollow is turf. The Notch shares the rough-strip flag, but is
  // concrete with standing water that dries up past the wreck.
  const softness=f=>f.env.cliff ? Landing.wetness(f.s) : f.env.grass ? 1 : 0
  // Spin-up uses lateral speed at contact (ft/s). Once the chirp fades,
  // only ongoing slip under load can keep the tires squealing.
  let rubber
  function tireSound(f,hit,t) {
    const {clamp}=Landing
    const age=hit?f.time-hit.time:0
    const chirp=hit && age<.23 ? Math.sqrt(clamp((Math.abs(hit.scrub)-.8)/6.2,0,1))*(1-age/.23) : 0
    const skid=hit ? clamp((f.tireScrub-.08)/.92,0,1) : 0
    const level=Math.max(chirp,skid)
    if(!level){
      if(rubber?.active){
        rubber.volume.setTargetAtTime(0,t,hit ? .035 : .012)
        rubber.active=false
      }
      return
    }
    // Broaden the two resonances into a low scuff on turf or a higher
    // spray on wet concrete. Wider filters pass more noise, so trim gain.
    const soft=softness(f), width=1+32*soft
    if(!rubber){
      // Two uneven resonances in the existing road noise give rubber a
      // rough edge without a looping sample or a steady warning tone.
      const body=gain(cabin)
      const low=filter('bandpass',840,41/width,body)
      const high=filter('bandpass',1420,38/width,gain(body,.58))
      rumble.connect(low)
      rumble.connect(high)
      rubber={volume:body.gain,low,high,width}
    }
    if(rubber.width!==width){
      rubber.low.Q.setTargetAtTime(41/width,t,.012)
      rubber.high.Q.setTargetAtTime(38/width,t,.012)
      rubber.width=width
    }
    const tone=680+200*clamp(f.speed/Landing.TRIM,0,1)+135*skid+340*chirp
    const pitch=tone*(1-soft*(f.env.cliff ? .14 : .66))
    rubber.low.frequency.setTargetAtTime(pitch+64*Math.sin(93*age),t,.012)
    rubber.high.frequency.setTargetAtTime(pitch*1.68+75*Math.sin(56*age),t,.018)
    rubber.volume.setTargetAtTime(1.45*level/Math.sqrt(width),t,chirp>skid ? .023 : .045)
    rubber.active=true
  }

  // A continuous reed with a little breath and pitch movement as suction builds.
  const horn = gain(output)
  const reed = ctx.createOscillator()
  const harmonics = Float32Array.of(0, 1, .53, .36, .22, .09, .08, .04)
  reed.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(harmonics.length), harmonics))
  reed.frequency.value = 785
  reed.connect(horn)
  reed.start()
  const breath = loop(noise, filter('bandpass', 1560, 4, gain(horn, .55)), 2)
  breath.connect(filter('lowpass', 39, 0, gain(reed.frequency, 205)))
  const flutter = ctx.createOscillator()
  flutter.frequency.value = 11.4
  flutter.connect(gain(reed.frequency, 3.5))
  flutter.start()

  function warning(strength, t) {
    reed.frequency.setTargetAtTime(750 + 52 * strength, t, .092)
    horn.gain.setTargetAtTime(.105 * strength, t, strength ? .036 : .022)
  }

  function noiseBurst(source,t){
    return function burst(from, to, q, level, duration, delay) {
      const env = gain(source), start = t + delay
      const band = filter('bandpass', from, q, env)
      band.frequency.setValueAtTime(from, start)
      band.frequency.exponentialRampToValueAtTime(to, start + duration)
      env.gain.setValueAtTime(0, start)
      env.gain.linearRampToValueAtTime(level, start + .016)
      env.gain.exponentialRampToValueAtTime(.0001, start + duration)
      const src = ctx.createBufferSource()
      src.buffer = noise
      src.connect(band)
      src.start(start, Math.random(), duration)
    }
  }
  // A short tire spin-up followed by a slower suspension impact. The sink
  // rate changes the energy of the bump, not the volume of the whole mix.
  function touchdown(contact, nose, t, spinning, f) {
    const {clamp} = Landing
    const force = clamp(contact.sink / 440, .1, 1.5)
    const wheel = gain(impacts, nose ? .52 : .7)
    let source = wheel
    if (!nose && ctx.createStereoPanner) {
      source = ctx.createStereoPanner()
      source.pan.value = contact.key === 'left' ? -.37 : .37
      source.connect(wheel)
    }
    const speed = clamp(contact.speed / 56, 0, 1.35) * (spinning ? .28 : 1)
    const burst = noiseBurst(source, t)
    const soft=f.mesaV2?softness(f):0
    if(soft)burst(f.env.cliff ? 1400 : 480, f.env.cliff ? 520 : 154, 1.2, speed*soft*(nose ? .07 : .29), .36, 0)
    if(soft<1){
      burst(1530, 480, 22, speed * (1-soft) * (nose ? .31 : 1.18 + .6 * force), .43, 0)
      if (!nose) burst(1290, 375, 34, speed * (1-soft) * .91, .36, .032)
    }
    burst(142, 54, 1.1, .58 + 2.26 * force, .58, .022)
    burst(446, 145, 1.6, .09 + .68 * force, .26, .055)
    if (force > .6) burst(254, 88, 1.3, (force - .6) * 1.45, .32, .118)
  }
  // A short scrape that trails off as the branches release the wing.
  function branches(hit,t){
    let source=impacts
    if(ctx.createStereoPanner){
      source=ctx.createStereoPanner()
      source.pan.value=hit.side*.66
      source.connect(impacts)
    }
    const burst=noiseBurst(source,t), level=.26+.5*hit.depth
    burst(1800,490,1.15,level,.4,0)
    burst(530,180,1.35,.8*level,.32,.04)
  }
  let previousImpact, previousTouches, previousBrush, gustLevel=0, heard = 0, playing = false, strength = 0
  function update(f, on, t = ctx.currentTime) {
    const {clamp} = Landing
    const ratio = clamp(Landing.airspeed(f) / Landing.TRIM, 0, 1.4)
    const last = f.impacts.at(-1)
    const continuous = playing && on
    if(previousTouches!==f.touches)firing=0
    if (on !== playing) {
      cabin.gain.setTargetAtTime(on ? 1 : 0, t, on ? .06 : .016)
      playing = on
    }
    const tireContact=on && f.mesaV2 && !f.ended && f.contact
    if(tireContact || rubber?.active)tireSound(f,tireContact,t)
    if (strength !== (on ? f.warning : 0)) {
      strength = on ? f.warning : 0
      warning(strength, t)
    }
    // Let a hard impact decay naturally under the report. Muting, pausing
    // and restarting still silence all contact sounds.
    impacts.gain.setTargetAtTime(on || (f.ended && last && last === previousImpact) ? 1 : 0, t, .01)
    if (on) {
      const volume = 1 - .18 * strength
      // The picker can preview the horn before the flight recordings arrive.
      if(!prop && typeof LandingSamples!=='undefined'){
        prop=loop(pcm(LandingSamples.final),approach)
        tickover=loop(pcm(LandingSamples.idle),idle)
      }
      const engineOut=f.env.engineOut
      const finalLevel=engineOut?runDown(f,t):f.idle?0:volume*(.46+.23*f.power)
      const idleLevel=!engineOut && f.idle ? .41*volume : 0
      if(backup && (prop || !engineOut || !finalLevel)){
        backup.drive.gain.setTargetAtTime(0,t,.01)
        backup.source.stop(t+.06)
        backup=null
      }
      if (!continuous || previousTouches !== f.touches) {
        // A restart must not carry the last landing's idle into the next final.
        approach.gain.setValueAtTime(finalLevel,t)
        idle.gain.setValueAtTime(idleLevel,t)
      } else {
        approach.gain.setTargetAtTime(finalLevel,t,engineOut ? .012 : f.idle ? .105 : .18)
        idle.gain.setTargetAtTime(idleLevel,t,.065)
      }
      if(!engineOut){
        prop?.playbackRate.setTargetAtTime(.64 + .12 * f.power + .14 * (ratio-1), t, .23)
        tickover?.playbackRate.setTargetAtTime(.70 + .27 * ratio, t, .36)
      }
      wind.gain.setTargetAtTime((f.env.lake?.173:.217) * ratio ** 2, t, .13)
      const wash=f.env.mesa?clamp((f.wind.cross/Landing.KNOT-3)/5,0,1):
        engineOut && !f.contact?clamp(Math.abs(f.yaw-f.track)/16,0,1):0
      slip.gain.setTargetAtTime(.23*wash*ratio,t,.09)
      vent.frequency.setTargetAtTime(620+wash*480,t,.12)
      const burst=clamp((f.wind.burst||0)/4.5,0,1)
      const level=burst**1.4*1.55*ratio
      if(!continuous || previousTouches!==f.touches)gust.gain.setValueAtTime(level,t)
      else gust.gain.setTargetAtTime(level,t,level>gustLevel?.052:.29)
      rush.frequency.setTargetAtTime(390+640*burst,t,.095)
      gustLevel=level
      let roll=0
      if(f.env.storm)for(const flash of f.env.storm){
        const age=f.time-flash.time-(flash===f.directStrike?0:flash.delay)
        if(age<0 || age>5)continue
        roll+=Math.exp(-.84*age)*(2.3+.52*Math.sin(15*age)+.35*Math.cos(8*age))
      }
      thunder.gain.setTargetAtTime(roll,t,.048)
      rain.gain.setTargetAtTime(f.env.storm?.055+.009*Math.sin(f.time*2.4):0,t,.11)
      const load = f.wheels.left.flex + f.wheels.right.flex + f.wheels.nose.flex
      const rattle=f.env.grass && f.contact ? Math.min(1.5,Math.abs(f.suspensionRate)*.52):0
      wheels.gain.setTargetAtTime(f.contact ? clamp(load*9+rattle,0,2.4)*f.speed/Landing.TRIM : 0, t, rattle?.025:.085)
      const surface=f.env.mesa?122:f.env.lake?72:90
      road.frequency.setTargetAtTime(55 + surface * ratio + 58*rattle, t, .055)
      if (continuous && previousTouches === f.touches) {
        const brush=f.brushLog?.at(-1)
        if(brush && brush!==previousBrush && f.time-brush.time<.15)branches(brush,t)
        if(f.reason==='Lake impact' && last!==previousImpact){
          const splash=noiseBurst(impacts,t)
          const level=.65+clamp(last.sink/2200,0,.75)
          splash(320,68,.7,level*1.45,.55,0)
          splash(2900,640,.63,level*.84,.51,.015)
          splash(1120,240,.8,level*.67,.44,.102)
        }else for(let i=heard;i<f.touches.length;i++){
          const hit=f.touches[i]
          const spinning=f.touches.slice(0,i).some(e=>e.key===hit.key)
          touchdown(hit, hit.key==='nose', t+hit.time-f.touches[heard].time, spinning, f)
        }
      }
    }
    previousBrush = f.brushLog?.at(-1)
    previousImpact = last
    previousTouches = f.touches
    heard = f.touches.length
  }
  function preview() {
    stopPreview()
    const t = ctx.currentTime
    warning(.47, t)
    warning(.9, t + .32)
    warning(0, t + 1.55)
  }
  function stopPreview() {
    const t = ctx.currentTime
    horn.gain.cancelScheduledValues(t)
    reed.frequency.cancelScheduledValues(t)
    warning(0, t)
  }
  return {update, preview, stopPreview}
}
