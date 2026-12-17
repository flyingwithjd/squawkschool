// Runway coordinates in feet. x is positive right and s increases from the
// approach threshold. The pilot and replay cameras project the same paint.
const Airfield = (() => {
  'use strict'
  const rad = Math.PI / 180
  const {wind,KNOT,rim,endLip,downslope,slabs,slabEdge}=typeof module!=='undefined'?require('./flight.js'):globalThis.Landing

  // Sample the air at the mast, including local gusts and tree shelter.
  // The pilot may still be in stronger wind above the clearing.
  function windsock(env,time,reduced=false){
    if(!env.difficulty || env.night)return null
    const x=env.grass?-36:env.width/2+64, s=env.grass?490:680, height=22
    const {cross,head}=wind('final',s,time,height,env,x)
    const speed=Math.hypot(cross,head), length=15
    const extension=Math.min(1,speed/(8*KNOT))
    const dx=cross/Math.max(.01,speed), ds=-head/Math.max(.01,speed)
    const rings=[]
    let u=x,v=s,h=height
    for(let i=0;i<=10;i++){
      const t=i/10
      const ripple=reduced?0:.08*extension*Math.sin(8*time-7*t)
      const angle=Math.min(Math.PI/2,(1-extension)*(.7+1.38*t)+ripple)
      const reach=length*.1*Math.cos(angle)
      if(i){
        u+=dx*reach
        v+=ds*reach
        h-=length*.1*Math.sin(angle)
      }
      const r=2.15-1.4*t, offset=r*Math.sin(angle), rise=r*Math.cos(angle)
      rings.push([[u+dx*offset,v+ds*offset,h+rise],[u-dx*offset,v-ds*offset,h-rise]])
    }
    return {x,s,height,rings}
  }

  // Integrate the local crosswind in half-second steps once per field.
  // Both cameras can seek to a time without advancing a particle system.
  const drifts=new WeakMap()
  function tumbleweeds(env,time){
    if(!env.mesa)return []
    if(!drifts.has(env)){
      const seeds=[
        // Station, starting offset, radius and fraction of the wind speed.
        [1625,-254,1.7,.9],[1270,-163,2,.83],[1075,-285,1.45,.75],
        [923,-129,2.18,.86],[789,-210,1.58,.72],[628,-171,2.08,.8],
        [492,-48,1.65,.76],[355,-205,1.96,.84],[238,-118,1.7,.85],
        [127,-234,1.5,.79],[-95,-27,1.72,.65]
      ]
      drifts.set(env,seeds.map(([s,x,r,drag])=>{
        const travel=[0]
        for(let i=0;i<120;i++)
          travel.push(travel[i]+.5*drag*wind('final',s,i*.5+.25,r,env).cross)
        return {s,x,r,travel}
      }))
    }
    const k=Math.min(time*2,120),i=Math.min(119,Math.floor(k))
    return drifts.get(env).map(({s,x,r,travel})=>{
      const distance=travel[i]+(travel[i+1]-travel[i])*(k-i)
      const angle=distance/r
      // Short ballistic hops over the dirt, smaller skips on the pavement.
      const phase=angle*.67+s, t=phase-Math.floor(phase)
      const rough=.24+.65*Math.min(1,Math.max(0,(Math.abs(x+distance)-env.width/2)/6))
      const hop=4*t*(1-t)*rough*(.68+.31*Math.sin(angle*.58))
      return {x:x+distance,s:s+1.4*Math.sin(angle*.22),r,angle:angle+s,hop}
    })
  }

  // Small transparent sprites keep the tangled twigs cheap on phones.
  const shrubs=[]
  function drawTumbleweed(c,weed,x,y,r){
    const key=Math.floor(weed.r*10)%4
    if(!shrubs[key]){
      const tile=shrubs[key]=document.createElement('canvas')
      tile.width=tile.height=120
      const g=tile.getContext('2d')
      g.translate(60,60)
      let seed=75+key
      const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
      for(let j=0;j<58;j++){
        g.rotate(2.4+rand()*.3)
        g.strokeStyle=['#603521','#a7602d','#d9944d','#ffcf82','#6c4126'][j%5]
        g.lineWidth=1+rand()*2.8
        const a=25+rand()*24,b=5+rand()*11
        g.beginPath()
        g.moveTo(-15,10-rand()*20)
        g.quadraticCurveTo(a*.7,-b,a,0)
        g.lineTo(a+rand()*7,b*.5)
        g.moveTo(a*.75,-b*.35)
        g.lineTo(a*.88,-b);g.lineTo(a+3,-b-3)
        g.moveTo(a*.36,-b*.4);g.lineTo(a*.63,b);g.lineTo(a*.59,b+6)
        g.stroke()
      }
    }
    c.save()
    c.translate(x,y);c.rotate(weed.angle)
    c.drawImage(shrubs[key],-1.2*r,-1.2*r,2.4*r,2.4*r)
    c.restore()
  }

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
      if(cliff){
        // The original strip ran from -10 to +18. Its paint is offset
        // from the middle of the surviving strip and ends at the tear.
        const center=(18-half)/2
        for(let s=46;s<length-16;s+=72){
          const chalk=(x,z)=>[center+x,Math.min(s+z,length-14)]
          const split=13+6*Math.sin(s), wear=.14+.13*Math.cos(s)
          // Worn ends and a break in the paint, fixed in runway coordinates.
          marks.push({kind:'oldCenter',points:[chalk(-.58,1.4),chalk(-.14,0),chalk(.1,1.1),
            chalk(.58,.3),chalk(.58,split),chalk(-.24,split+2),chalk(-.58,split+1)]})
          if(s+split+5>=length-14)continue
          marks.push({kind:'oldCenter',points:[chalk(-.58,split+2.1),chalk(.58,split+.6),
            chalk(.58,30),chalk(.58-wear,31.7),chalk(.58,35),chalk(.58,42),chalk(.1,41.3),
            chalk(-.58,43),chalk(-.58,31),chalk(-.46,28),chalk(-.58,27)]})
        }
      }
      for(const sign of [-1,1]){
        // The old right-side paint follows the displaced concrete below.
        if(cliff && sign>0)continue
        const x=sign*(half-1)-1
        for(let s=0;s<length-50;s+=100)bar('edge',x,s,2,10)
        bar('threshold',x,0,2,32)
        if(!cliff)bar('threshold',x,length-32,2,32)
        else {
          // The right end panel went over the cliff. The left one split.
          const s=length-32
          bar('threshold',x,s,2,10)
          marks.push({kind:'threshold',points:[[x,s+11],[x+2,s+10.5],
            [x+2,s+26],[x+.8,s+22],[x,s+23]]})
        }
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

  // The exposed end of each surviving pour is vertical. Only the rock
  // below it retreats inland. Tie both views to the tire-support boundary.
  let deck
  function deckEdge(){
    if(deck)return deck
    deck=[]
    function section(s){
      const x=rim(s)
      const depth=1.13+.13*Math.sin(s*.68)+.08*Math.cos(s*.29)
      const inset=2.9+1.2*Math.sin(s*.072)+.48*Math.cos(s*.34)
      const drop=4.6+.9*Math.sin(s*.16)+.65*Math.cos(s*.55)
      return {top:[x,s,0],cap:[x,s,-.22],bottom:[x,s,-depth],
        root:[x-inset,s,-depth-.08],rock:[x-inset-.4,s,-drop]}
    }
    let far=section(endLip.at(-1)[1])
    for(let s=Math.floor((far.top[1]-1)/4)*4;s>=0;s-=4){
      const near=section(s)
      const [x,z]=near.top,[u,v]=far.top
      const dx=u-x,ds=v-z
      const faces=[]
      // Local fractures are fixed in world space. The broad torn faces
      // reveal aggregate below the dark wearing course.
      const point=(t,y)=>[x+t*dx,z+t*ds,y]
      const chip=.5+.3*Math.sin(s*.93)
      const split=point(chip,-.38-.16*Math.cos(s*.39))
      faces.push({points:[near.top,far.top,far.bottom,near.bottom],color:'#776a5c',shadow:'#35343a'})
      faces.push({points:[near.cap,split,far.cap,far.top,near.top],color:'#343237',shadow:'#171c24'})
      if(dx>.28){
        faces.push({points:[near.cap,split,point(chip-.11,-.62),near.bottom],color:'#9b886f',shadow:'#514a43'})
      }
      if(dx<-.28 || Math.sin(s*1.71)>.42){
        faces.push({points:[far.bottom,point(chip,-.64),far.cap],color:'#53483e',shadow:'#27282d'})
      }
      deck.push({near,far,dx,ds,faces})
      far=near
    }
    return deck
  }

  // Build the loose concrete once, outside the tire-support and scoring
  // boundaries. The cockpit, replay and impact solver share its height.
  const ground=(x,s,lift=0)=>[x,s,downslope(s,x)+lift]
  let concrete
  function brokenConcrete(){
    if(concrete)return concrete
    concrete=[]
    for(const slab of slabs){
      const [start,end,outer]=slab
      const faces=[]
      const add=(color,replay,...points)=>faces.push({color,replay,points})
      // Clip paint and narrow cracks at the tapered ends. A vertex
      // sampled beyond the slab would draw a spike down the cliff face.
      const top=(x,s,lift)=>ground(Math.max(rim(s),Math.min(x,slabEdge(slab,s))),s,lift)
      const cross=s=>{
        const x=rim(s)
        const z=Math.min(end,Math.max(start,s+1.7*Math.cos(.74*s)))
        const far=Math.max(rim(z),slabEdge(slab,z))
        const inner=Math.min(Math.max(x,slabEdge(slab,s)),x+1.35+.37*Math.cos(s*.82))
        const v=ground(far,z)
        return [[x,s,0],ground(inner,s),v,[far,z,v[2]-.68-.24*Math.sin(s)]]
      }
      // Vary the size and angle of the exposed ends. A few long slabs
      // still carry the old edge paint, split at each missing section.
      const n=Math.ceil((end-start)/8)
      let last=cross(start)
      const inside=[last[0]],outside=last.slice(1)
      for(let j=1;j<=n;j++){
        const s=start+(end-start)*j/n+(j===n?0:1.6*Math.sin(start+j*8.1))
        const next=cross(s)
        const [a,b,c,d]=last,[e,g,h,k]=next
        inside.push(e)
        outside.push(k)
        const wave=Math.sin(s*1.81)
        add('#302b27','#282b32',a,b,g,e)
        add('#ad9275','#87735f',a,[a[0]+.24,a[1],-.22],e)
        add(wave>0?'#5e5147':'#403a36','#3b3940',c,d,k,h)
        add(wave>.4?'#968779':'#82766b',wave>.4?'#596270':'#4a5360',b,c,h,g)
        if(outer===18 && j<n && (start===0 || j===2)){
          const z=b[1]+.4
          add('#dfd6bd','#91a2b4',top(14.78,z),top(15.38,z+.68),
            top(16.35,z+.22),top(16.35,s),top(15.52,s-.52),top(14.78,s-.12))
        }
        if(j<n){
          const x=(g[0]+h[0])*.5+wave*.6, z=s+wave*1.25
          const cut=top(x,z), chip=top(x+.31,z-.78), kink=top(x-.21,z-1.42)
          add('#181818','#121d2a',g,cut,h,chip,top(g[0],s-.15))
          add('#c3a483','#998570',cut,h,top(x+.45,z+.21))
          add('#272422','#1d2632',cut,kink,top(x+.41,z-3.2),chip)
          add('#ac9275','#6d727d',chip,kink,top(x+.55,z-1,.21))
        }
        // Chunks sheared off the outside fascia, exposing dark aggregate.
        const z=(c[1]+h[1])*.5, x=(c[0]+h[0])*.5, y=(c[2]+h[2])*.5
        const corner=[x-.32,z,y-.23], breakOut=[x+.31,z+.64,y-.81]
        add('#363133','#1a2531',c,corner,h,breakOut)
        add('#a28c70','#626774',breakOut,h,k)
        last=next
      }
      // One solid backing keeps the sky out of anti-aliased seams
      // between the individual top and side facets at grazing angles.
      faces.unshift({color:'#3b3431',replay:'#282b32',
        points:[...outside,last[2],last[1],...inside.reverse()]})
      concrete.push({start,end,faces})
    }
    return concrete.reverse()
  }

  // Remnants of the original two rows. Several posts were torn away
  // with the shoulder. Others have toppled or are still getting power.
  const shelfLights=[]
  // The last left post (1,350 ft) is buried under the wreck at the drop.
  for(let s=0;s<1350;s+=75){
    // Knocked down by the skid and the final slide into the shoulder.
    const struck=s===675 || s===750 || s===825
    shelfLights.push({s,x:-10.7,struck,state:struck||s===75||s===225?'fallen':s===375 || s===900?'dark':'on'})
  }
  for(const [s,state] of [[0,'on'],[88,'fallen'],[225,'dark'],[278,'fault'],
      [378,'fallen'],[513,'fallen'],[625,'fault'],[705,'dark'],[804,'fallen'],
      [924,'fault'],[1100,'fallen'],[1215,'dark']]){
    shelfLights.push({s,x:17.25,state})
  }
  shelfLights.sort((a,b)=>b.s-a.s)
  for(const lamp of shelfLights){
    const {x,s,state,struck}=lamp
    const fallen=state==='fallen', fault=state==='fault'
    lamp.base=ground(x,s)
    lamp.head=s===675 ? ground(x-1.23,s+1.22,.57)
      : fallen ? ground(x+(struck?1.27:-1.47),s+(struck?1.14:.74),.16)
      : [x+(fault?-.45:0),s,lamp.base[2]+(fault?1.05:1.65)]
    if(!struck)continue
    // A sheared post at the skid crossing, with the lamp housing carried
    // forward by the sliding airplane. The lens is never powered.
    const sign=s===825?-1:1
    lamp.shards=[]
    for(const [dx,ds,size] of [[.9,1.9,.48],[1.72,2.65,.34],[.43,3.35,.2],[-.58,1.68,.27],[2.2,3.94,.21]]){
      const l=x+(s===675?-dx:dx), t=s+ds*sign
      lamp.shards.push([[l-size,t,0],[l+.52*size,t-size,.03],[l,t+.34*size,size*.56],[l+size,t+size,.01]])
    }
  }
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

  // Sample the plume in world space so it drifts left with the crosswind
  // in either view. Flight time alone determines its shape on replay seek.
  function wreckSmoke(c,[x,s,h],project,time,reduced){
    const t=reduced?0:time
    const alpha=c.globalAlpha
    for(let i=0;i<16;i++){
      const age=(t*.31+i/16)%1
      const curl=age*Math.sin(14*age-2*t)
      const [u,v,k]=project(x-21*age**1.42+1.55*curl,s+1.85*curl,h+21*age)
      if(k<=0)continue
      const r=(1.52+age*(5.9+1.3*Math.sin(16*age-3*t)))*k
      const haze=c.createRadialGradient(u,v,0,u,v,r)
      haze.addColorStop(0,'#17191e')
      haze.addColorStop(.46,'#292c32ae')
      haze.addColorStop(1,'#43474e00')
      c.globalAlpha=alpha*.75*(1-age*age)*Math.min(1,age*21)
      c.fillStyle=haze
      c.fillRect(u-r,v-r,2*r,2*r)
    }
    c.globalAlpha=alpha
  }

  return {thresholdCount,markings,papi,signal,shelfLights,power,deckEdge,brokenConcrete,wreckSmoke,windsock,tumbleweeds,drawTumbleweed}
})()
if (typeof module!=='undefined') module.exports = Airfield
