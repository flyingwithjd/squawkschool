// Runway coordinates in feet. x is positive right and s increases from the
// approach threshold. The pilot and replay cameras project the same paint.
const Airfield = (() => {
  'use strict'
  const rad = Math.PI / 180

  // FAA AC 150/5340-1M §2.5.5, Table 2-2. For other widths, continue the
  // pattern in pairs while leaving at least 4 ft to each pavement edge.
  function thresholdCount(width) {
    if (width === 75) return 6
    return 2 * Math.max(0, Math.min(8, Math.floor((width / 2 - 4) / 11.5)))
  }

  function markings(width, length, {grass,cliff,aim=850}={}) {
    const marks = []
    const half = width / 2, edge = width >= 100 ? 3 : 1.5
    const scale = Math.min(width / 150, 1)
    function bar(kind, x, s, w, l) {
      marks.push({kind, points:[[x,s],[x+w,s],[x+w,s+l],[x,s+l]]})
    }
    // Grass strips have flush boundary panels and a paired landing
    // target. At night these are reflectors with no light of their own.
    if(grass){
      for(const sign of [-1,1]){
        const x=sign*(half-1)-1
        if(!cliff || sign<0)for(let s=0;s<length-50;s+=100)bar('edge',x,s,2,10)
        bar('threshold',x,0,2,32)
        bar('threshold',x,length-32,2,32)
        const target=width<30?2:4
        bar('aim',sign*(half-1-target/2)-target/2,aim+170,target,45)
      }
      return marks
    }
    // Both ends of the 5,800 ft strip use Figure A-1. Table 2-4 leaves the
    // first two touchdown-zone groups on each end, outside the central gap.
    const perSide = thresholdCount(width) / 2
    for (const sign of [-1,1]) {
      const offset = (inner, w) => sign > 0 ? inner : -inner - w
      bar('edge', offset(half-edge,edge), 20, edge, length-40)
      function pair(kind, inner, s, w, l) {
        const x = offset(inner,w)
        bar(kind, x, s, w, l)
        bar(kind, x, length-s-l, w, l)
      }
      for (let i=0; i<perSide; i++) pair('threshold',5.75+i*11.5,20,5.75,150)
      pair('aim',36*scale,aim+170,30*scale,150)
      if(length<5800)continue
      for (const [s,n] of [[520,3],[1520,2]]) {
        for (let i=0; i<n; i++) pair('zone',(36+i*11)*scale,s,6*scale,75)
      }
    }
    // 120 ft stripes and 80 ft gaps. Absorb the remainder at midfield.
    const stripes=Math.floor((length/2-500)/200)
    for (let i=0; i<stripes; i++) {
      const s=310+i*200
      bar('center',-1.5,s,3,120)
      bar('center',-1.5,length-s-120,3,120)
    }
    for (let i=-1; i<=1; i++) bar('center',-1.5,length/2-50+i*160,3,100)

    // 60 ft numerals, 40 ft beyond the threshold stripes (Figure A-6).
    function digit(x, outline, reverse=false) {
      const points = outline.map(([u,v]) => reverse ? [-x-u,length-210-v] : [x+u,210+v])
      marks.push({kind:'number',points})
    }
    const gap = width-2*edge-4 < 58 ? 10 : 15
    const left = -(20+gap+23)/2
    digit(left, [[0,0],[20,0],[20,10],[5,10],[5,18],[20,36],[20,60],[0,60],[0,43],[5,43],[5,50],[15,50],[15,38],[0,20]])
    digit(left+20+gap, [[2,0],[7.5,0],[23,50],[23,60],[0,60],[0,50],[17.5,50]])
    const zero = -(40+gap)/2, nine = gap/2
    for (const x of [zero,nine]) {
      digit(x, [[0,50],[20,50],[20,60],[0,60]], true)
      digit(x, [[0,22],[5,22],[5,50],[0,50]], true)
      digit(x, [[15,22],[20,22],[20,50],[15,50]], true)
    }
    digit(zero, [[0,22],[5,22],[5,10],[15,10],[15,22],[20,22],[20,0],[0,0]], true)
    digit(nine, [[0,22],[20,22],[20,13],[5,-3],[5,4],[13,12],[0,12]], true)
    return marks
  }

  // FAA AC 150/5340-30J §7.5.4. Standard four-box L-880, left of 27.
  // Keep the lowest on-course beam at 45 ft over the threshold even when
  // the pavement rises or falls between the threshold and the light bar.
  function papi(env) {
    const h = 1
    const s = env.length<5800 ? env.aim+(5.25-h)/Math.tan(3*rad) : (45-h) / (Math.tan((3-10/60)*rad) + env.slope)
    const elevation = s*env.slope+h
    const units = [-30,-10,10,30].map((minutes,i) => ({
      x: -env.width/2-50-(3-i)*30, angle: 3+minutes/60
    }))
    return {s,h,elevation,units}
  }

  // The beam split is horizontal. It responds to the pilot's position,
  // independent of where the nose points or where the aircraft will land.
  function signal(row, x, s, eyeElevation) {
    const distance = row.s-s
    if (distance <= 0) return []
    const elevation = Math.atan2(eyeElevation-row.elevation,distance)/rad
    const limit = v => Math.max(0, Math.min(1,v))
    // Fade the bar as a unit outside the approach sector so the last lights
    // visible beside the cockpit cannot suggest a different glide path.
    const center = (row.units[0].x+row.units[3].x)/2
    const azimuth = Math.atan2(Math.abs(x-center),distance)/rad
    const intensity = limit((15-azimuth)/5)*limit((4-Math.abs(elevation-3))/2)
    return row.units.map(unit => {
      const delta = elevation-unit.angle
      // Three arcminutes of red-to-white transition at the beam center.
      const white = limit(.5+delta*20)
      return {white,intensity}
    })
  }

  // Remnants of the original two rows. Several posts were torn away
  // with the shoulder. Others have toppled or are still getting power.
  const shelfLights=[]
  for(let s=0;s<=1350;s+=75){
    shelfLights.push({s,x:-10.7,state:s===375 || s===900?'dark':'on'})
  }
  for(const [s,state] of [[0,'on'],[88,'fallen'],[225,'dark'],[278,'fault'],
      [378,'fallen'],[513,'fallen'],[625,'fault'],[705,'dark'],[804,'fallen'],
      [924,'fault'],[1100,'fallen'],[1215,'dark'],[1344,'fault']]){
    shelfLights.push({s,x:9.35,state})
  }
  shelfLights.sort((a,b)=>b.s-a.s)
  function power(light,time,reduced){
    if(light.state==='on')return 1
    if(light.state!=='fault')return 0
    if(reduced)return .33
    // Loose connections cut in and out. Stagger each post and derive the
    // whole burst from flight time so seeking in replay gives the same light.
    const period=1.38+(light.s%11)*.06
    const t=time+(light.s%23)*.21
    const cycle=Math.floor(t/period)
    const seed=Math.imul(light.s+cycle,0x9e3779b1)>>>0
    // A brief spark, a gap, then a longer stretch of full power.
    const elapsed=t-cycle*period-(seed&255)*.001
    const spark=.09+((seed>>>8)&63)*.001
    const reconnect=spark+.095+((seed>>>14)&63)*.002
    const cutout=reconnect+.22+((seed>>>20)&255)*.002
    return (elapsed>=0 && elapsed<spark) || (elapsed>=reconnect && elapsed<cutout)?1:0
  }

  return {thresholdCount,markings,papi,signal,shelfLights,power}
})()
if (typeof module!=='undefined') module.exports = Airfield
