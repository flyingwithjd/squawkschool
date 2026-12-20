// Project an airport in runway coordinates onto the pilot's view. All scenery
// shares the aircraft camera, including the approach lights and pavement marks.
(function () {
  'use strict'
  const { runway, clamp } = Landing
  const PI = Math.PI, D = PI / 180
  const random = (seed) => () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
  function airport(canvas) {
    const main = canvas.getContext('2d', {alpha:false})
    let c=main, L, night, mesa, light, beam
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    let paintLayout, lightBar, fieldEnv, pineLamps
    let R, terrain, width, height, focal, reach, eye, ca, sa, cp, sp, f, sky, sunX
    function shape(pts, color, edge, weight = 1, pen = c) {
      pen.beginPath()
      for (let i=0; i<pts.length; i++) pen.lineTo(pts[i][0],pts[i][1])
      if (color) { pen.closePath(); pen.fillStyle = color; pen.fill() }
      if (edge) { pen.lineWidth = weight; pen.strokeStyle = edge; pen.stroke() }
    }
    function line(x1,y1,x2,y2,color,weight=1) {
      c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2)
      c.lineWidth = weight; c.strokeStyle = color; c.stroke()
    }
    function circle(x,y,r,color) {
      c.beginPath(); c.arc(x,y,r,0,PI*2); c.fillStyle = color; c.fill()
    }
    function gradient(a,b,colors,pen = c) {
      const g = pen.createLinearGradient(0,a,0,b)
      for (const [position, color] of colors) g.addColorStop(position,color)
      return g
    }
    function glow(x,y,r,inner,outer) {
      const g = c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,inner); g.addColorStop(1,outer)
      c.fillStyle = g; c.fillRect(x-r,y-r,2*r,2*r)
    }
    let mountains
    // Keep the ridge faces, contour lines and mesh in the same world frame.
    // Selecting every fourth point *after* viewport clipping used to shuffle
    // the shading each time the heading moved by a single vertex.
    function buildMountains(dpr) {
      const half = Math.hypot(width*.5,height*.55) + .64*focal
      const topEdge = Math.ceil(focal*.24)
      const strip = document.createElement('canvas')
      const scale = Math.min(Math.max(1.5,dpr),4096/(2*half))
      strip.width = Math.ceil(2*half*scale)
      strip.height = Math.ceil((topEdge+12)*scale)
      const pen = strip.getContext('2d')
      pen.setTransform(scale,0,0,scale,half*scale,topEdge*scale)
      // Fractal ridges in the distance. The closest ridge has survey mesh lines.
      const ridges = night ? [
        ['#1d2c4b','#253958',.051,.036],
        ['#121e34','#192b43',.041,.042],
        ['#0c1729','#102139',.032,.039],
        ['#080f19','#0a1523',.016,.038]
      ] : [
        ['#a37374','#c89378',.061,.042],
        ['#665876','#a27b7b',.046,.055],
        ['#394462','#74627a',.032,.042],
        ['#202f48','#414458',.016,.045]
      ]
      ridges.forEach(([top,bottom,base,amp],k) => {
        const profile = [], step = 1.35/440, n = 8*Math.ceil(half/(step*focal*8))
        for (let i=-n;i<=n;i++) {
          const a = i*step, x = a*focal
          const p = a*13 + 3.72*k
          const wave = .27*Math.sin(p*1.9)+.16*Math.cos(p*4.5)+.08*Math.sin(p*10.8)+.046*Math.sin(p*17.4)+.042*Math.cos(p*32)
          const size = .25 + .75 * Math.min(1,Math.abs(a)*3.9)
          const y = -.68*terrain*(base + amp*(.47+wave)*size - (.017-.004*k)*Math.exp(-a*a*38))*focal
          profile.push([x,y])
        }
        shape([[-half,12],...profile,[half,12]],gradient(-focal*.115,0,[[0,top],[1,bottom]],pen),null,1,pen)
        if(night){
          shape(profile,null,'#98caff2c',.7,pen)
          return
        }
        shape(profile,null,k===3?'#b1c5ed54':'#ffd7b640',.8,pen)
        for(let i=4;i<profile.length-5;i+=4) {
          const [x,y]=profile[i], [x2,y2]=profile[i+4]
          if (y<y2) shape([[x,y],[x2,y2],[x+y*.37,0]],k===3?'#14294043':'#412d5317',null,1,pen)
          if(k===3 && i%8===0) shape([[x,y],[x*1.06+16,0]],null,'#97b0d724',.75,pen)
        }
        if(k===3) for(let t=.23;t<1;t+=.23) {
          shape(profile.map(([x,y])=>[x*(1+.06*t)+16*t,y*(1-t)]),null,'#a1b3ce22',.7,pen)
        }
      })
      // A continuous distant treeline ties the projected trees to the
      // foothills across the whole valley, including the open margins.
      if(f.env.grass){
        const rng=random(912)
        for(let k=0;k<3;k++){
          const ridge=[[-half,12]]
          for(let x=-half;x<half+2;x+=1.7){
            const u=x/focal
            const rise=.009+.006*Math.cos(u*14+3*k)+.004*Math.sin(u*32+k)
            const y=-focal*(rise*(1-.27*k)+.003*rng())
            ridge.push([x,y])
          }
          ridge.push([half,12])
          shape(ridge,(night?['#16243a','#101d2f','#0d1928']:['#425061','#344659','#253b48'])[k],null,1,pen)
        }
      }
      return (heading, altitude) => {
        const rise = .68 * altitude * .000009 * focal
        c.drawImage(strip,-half-heading*focal,-topEdge-rise,strip.width/scale,strip.height/scale)
      }
    }
    // Soft ridgelines behind the clearing at Pine Hollow. Keep each on
    // its own depth plane, so they recede smoothly below the canopy.
    function distantWoodland(){
      const rng=random(812)
      for(let k=0;k<3;k++){
        const z=10500-k*2450-f.s, scale=focal/z
        const line=[]
        for(let i=-300;i<=300;i++){
          const x=i*44, u=x/z-f.yaw*D
          const crown=rng()*24
          if(Math.abs(u)>reach/focal+.08)continue
          const rise=17*Math.sin(.0016*x+k*5)+9*Math.sin(.004*x+k)+crown
          line.push([u*focal,(eye-24-rise)*scale])
        }
        const y=(eye+165)*scale
        const tint=['#485568','#354756','#233b40'][k]
        line.push([reach+50,y],[-reach-50,y])
        shape(line,gradient((eye-40)*scale,y,[[0,tint],[1,tint+'00']]))
      }
    }
    // Night fog closes in unevenly along the approach. Visibility is in
    // world feet. Nearby objects keep their contrast as distant ones vanish.
    let visibility
    const atmosphere=LandingWeather.renderer()
    const transmission=d=>Math.exp(-Math.max(0,d)/visibility)
    const fogColor='#485971'
    function landscape() {
      if(night){
        c.fillStyle=sky
        c.fillRect(-reach,-reach,reach*2,reach*2)
        return
      }
      c.fillStyle=sky;c.fillRect(-reach,-reach,2*reach,reach+1)
      c.globalAlpha=.45
      glow(sunX,-.071*focal,.31*focal,'#ffac5d98','#ff9b4600')
      glow(sunX,-.071*focal,.081*focal,'#ffca76e8','#ff934600')
      c.globalAlpha=1
      mountains(f.yaw * D, f.h)
      if(f.env.grass){
        c.fillStyle=gradient(0,.32*focal,[[0,'#405163'],[.3,'#273e40'],[1,'#162a2d']])
        c.fillRect(-reach,0,reach*2,reach)
        distantWoodland()
      }
      if(f.env.storm){
        atmosphere(c,f,eye,{focal,ca,sa,cp,sp},reduced.matches,true)
        if(!reduced.matches)for(const flash of f.env.storm){
          const age=f.time-flash.time
          if(age<0 || age>1.5)continue
          // The flash lights the underside of the deck. Branches sit
          // behind the near bank, treeline and ground at the horizon.
          const x=focal*Math.tan(flash.bearing-f.yaw*D)
          c.globalAlpha=(1-Math.exp(-age*32))*Math.exp(-age*3.5)
          glow(x,-.078*focal,.23*focal,'#dbe9ffed','#719cfe00')
          c.globalAlpha=1
          if(flash!==f.directStrike)
            LandingWeather.bolt(c,flash,age,x,0,.21*focal,clamp(focal*.0013,1.05,2.6),Math.sin(flash.seed)*.28)
        }
      }
    }
    function project(x,s,h=0) {
      const dx=x-f.x, ds=s-f.s
      h+=Landing.surfaceHeight(f.env,s)-Landing.surfaceHeight(f.env,f.s)
      const depth=(ds*ca+dx*sa)*cp-(eye-h)*sp
      const scale=focal/Math.max(.25,depth)
      return [(dx*ca-ds*sa)*scale,(eye-h)*scale/cp,scale,depth]
    }
    // Clip at the near plane so stripes and lights pass under the viewpoint.
    function projectedPolygon(pts) {
      let q = pts.map(v=>project(...v))
      if(q.some(p=>p[3]<1)) {
        const clipped=[]
        for(let i=0;i<pts.length;i++) {
          const j=(i+1)%pts.length, a=q[i][3], b=q[j][3]
          if(a>=1) clipped.push(q[i])
          if((a>=1)!==(b>=1)) {
            const t=(1-a)/(b-a)
            clipped.push(project(...pts[i].map((v,l)=>v+(pts[j][l]-v)*t)))
          }
        }
        q=clipped
      }
      if(q.length<3 || q.every(p=>p[0]<-reach) || q.every(p=>p[0]>reach) || q.every(p=>p[1]>reach)) return
      return q
    }
    function poly(pts,color,edge,weight) {
      const q=projectedPolygon(pts)
      if(q)shape(q,color,edge,weight)
    }
    function rect(x,s,w,l,color) {
      if(s+l<f.s-120 && Math.abs(x)<200) return
      poly([[x,s],[x+w,s],[x+w,s+l],[x,s+l]],color)
    }
    function lamp(x,s,type,scale=1,y=.55) {
      const [u,v,k,z]=project(x,s,y)
      if(z<1||Math.abs(u)>reach||v>reach)return
      const r=clamp(.47+.54*k,.45,3.3)*scale
      c.fillStyle=type[0]; c.globalAlpha=.065
      circle(u,v,3.85*r,type[0])
      circle(u,v,2.35*r,type[0])
      c.globalAlpha=.28
      circle(u,v,1.65*r,type[0])
      c.globalAlpha=1
      circle(u,v,r,type[1])
    }
    const white=['#ffce7a','#fff5d4'], blue=['#488dff','#83cffc'], green=['#3cf9ca','#9affcd'], red=['#ff5a32','#ff6548']
    const pavement=LandingPavement.create()
    const paved=LandingApproaches.create({pavement,c:main,shape,circle,gradient,glow,project,projectedPolygon,poly,rect,lamp,random,white,green,blue})
    // Evergreen silhouettes with layered boughs, cut once per palette
    // and reused at perspective scale. The trunk positions, crown radii
    // and heights are the same ones tested against the airplane.
    const sprites=new Map()
    function pineSprite(variant,lighting){
      const key=lighting+variant
      if(sprites.has(key))return sprites.get(key)
      const tile=document.createElement('canvas')
      tile.width=144;tile.height=384
      const pen=tile.getContext('2d'),rng=random(574+variant*17)
      const lit=lighting==='beam',dusk=lighting==='dusk'
      const tone=variant%4
      const deep=lit?'#172821':dusk?'#112530':'#040a11'
      const mid=lit?['#38583e','#485339','#49684a','#355247'][tone]:
        dusk?['#2e4a46','#203d47','#344850','#304749'][tone]:'#0b1922'
      const rim=lit?'#b1ac6b':dusk?'#bc8a6c':'#132334'
      const lean=rng()*26-13, center=y=>72+lean*(1-y/384)
      shape([[center(4),4],[68,384],[76,384]],lit?'#775137':dusk?'#352d2a':'#070d15',null,1,pen)
      const tiers=8+variant%7, base=dusk?270+rng()*83:246+rng()*98
      // Alternate clusters of boughs, leaving gaps near the lower trunk.
      // Keep the silhouette identical in the ambient and illuminated layers.
      for(let j=tiers;j>=0;j--){
        const t=j/tiers,y=base*t, x=center(y)
        const spread=dusk?5+variant%5+62*t**(.46+variant%5*.22):10+variant%5+56*t**(.64+variant%4*.15)
        for(const side of [-1,1]){
          const w=side*spread*(.72+.28*rng()), drop=18+30*rng()
          const outline=[[x-side*3,y-35]]
          for(let k=1;k<=7;k++){
            const q=k/7, u=x+w*q, v=y+drop*q**1.45
            outline.push([u,v-rng()*10],[u+side*(3+rng()*5),v+10*rng()])
          }
          for(let k=6;k>=1;k--){
            const q=k/7
            outline.push([x+w*q,y+18+drop*q],[x+w*q-side*3,y+8+drop*q])
          }
          outline.push([x-side*3,y+20])
          shape(outline,deep,null,1,pen)
          pen.globalAlpha=.5+.48*rng()
          shape([...outline.slice(0,15),[x+w*.58,y+drop*.52],[x-side*2,y+6]],mid,null,1,pen)
          pen.globalAlpha=(side<0?.46:.19)*rng()
          shape(outline.slice(1,15),null,rim,lit?2.4:1.3,pen)
          pen.globalAlpha=1
        }
      }
      sprites.set(key,tile)
      return tile
    }
    // Project once per frame. Reuse the visible list for the light pass.
    const visible=[]
    function drawPine(t,lighting){
      const sprite=pineSprite(t.tint,lighting)
      c.drawImage(sprite,0,sprite.height*t.start,sprite.width,sprite.height*(t.end-t.start),t.x,t.y,t.w,t.h)
    }
    // Wisps caught among the pines lining the valley. Project at a
    // fixed altitude on either side, leaving a gap over the strip.
    let mist
    function valleyMist(s){
      const d=s-f.s
      if(d<95 || d>3400)return
      mist ||= LandingWeather.mistTile()
      const phase=s*.061
      // Broad, sheltered banks drift more slowly than the wisps aloft.
      const drift=.38*LandingWeather.travel(f,reduced.matches)
      const fade=clamp((d-95)/285,0,1)*clamp((3400-d)/870,0,1)*clamp((f.env.cloud.base+26-eye)/25,0,1)
      for(const side of [-1,1]){
        const z=phase*side
        const x=side*(365+123*Math.cos(z+.6))+drift
        const [u,v,k,depth]=project(x,s,51+24*Math.sin(z))
        if(depth<40)continue
        const w=(885+136*Math.sin(3*z))*k,h=(157+43*Math.sin(z*2))*k
        if(Math.abs(u)>width*.75+w*.5)continue
        c.globalAlpha=fade*(.37+.12*Math.cos(z*7))
        c.drawImage(mist,u-w*.5,v-h*.5,w,h)
      }
      c.globalAlpha=1
    }
    function pines(lit,roll){
      // Insert the mast in the same back-to-front pass as the trees.
      let hangar=f.env.cloud && f.s<840
      let bank=2700
      let sock=!night && Airfield.windsock(f.env,f.time,reduced.matches)
      if(!lit){
        let count=0
        // Bound the rotated windshield about its optical center, then undo
        // pitch. In a dive the horizon itself can be well above the screen.
        const cr=Math.abs(Math.cos(roll)),sr=Math.abs(Math.sin(roll))
        const maxU=width*.5*cr+height*.55*sr+2
        const slope=(width*.5*sr+height*.55*cr+2)/focal
        const top=(-slope*cp-sp)/Math.max(.05,cp-slope*sp)
        const bottom=(slope*cp-sp)/Math.max(.05,cp+slope*sp)
        const side=maxU/focal/Math.max(.05,cp-slope*Math.abs(sp))
        const altitude=eye+Landing.surfaceHeight(f.env,f.s)
        for(const t of f.env.trees){
          const ds=t.s-f.s
          if(ds< -180)break
          const dx=t.x-f.x,z=ds*ca+dx*sa,lateral=dx*ca-ds*sa
          if(z<1 || z>(night?visibility*5.5:4500) || Math.abs(lateral)>z*side+t.r)continue
          // Clip the vertical span before projecting. Even if the crown
          // passes behind the camera, the lower branches can still be seen.
          const base=altitude-Landing.surfaceHeight(f.env,t.s),tip=base-t.h
          const high=Math.max(tip,z*top),low=Math.min(base,z*bottom)
          if(high>=low)continue
          const depth=z*cp-low*sp,k=focal/depth,scale=focal/(z*cp-high*sp)
          const r=t.r*(scale+k)*.5,x=lateral*(scale+k)*.5
          if(Math.abs(x)>maxU+r)continue
          const entry=visible[count] || (visible[count]={})
          entry.x=x-r
          entry.y=high*scale/cp
          entry.w=r*2
          entry.h=low*k/cp-entry.y
          entry.start=(high-tip)/t.h
          entry.end=(low-tip)/t.h
          entry.grounded=low===base
          entry.station=t.s
          entry.depth=depth
          entry.tint=t.tint
          entry.edge=clamp((1260-Math.abs(t.x))/490,0,1)
          count++
        }
        visible.length=count
      }
      for(const t of visible){
        if(!night)while(bank>t.station){valleyMist(bank);bank-=425}
        if(hangar && t.station<790){camp();hangar=false}
        if(sock && t.depth<sock.s-f.s){
          windsock(sock)
          sock=null
        }
        if(t.depth>(night?4500:3650) || !t.edge)continue
        if(lit)c.globalAlpha=t.edge*transmission(t.depth*1.4)
        else {
          // Aerial perspective follows each tree's range, never the
          // height of a horizontal strip painted across the windshield.
          c.globalAlpha=t.edge*(night?transmission(t.depth*1.22):clamp((3650-t.depth)/2950,0,1)/(1+(t.depth/1140)**2))
          if(t.grounded && t.w>5){
            // Spread the contact shadow across the uneven understory.
            c.fillStyle=night?'#01060c45':'#06171f46'
            for(const r of [.78,.42]){
              c.beginPath()
              c.ellipse(t.x+(.5+r*.19)*t.w,t.y+t.h,t.w*r,t.w*r*.12,0,0,2*PI)
              c.fill()
            }
          }
        }
        if(!night && t.grounded && t.w>6){
          const size=t.w*(1.22+.05*t.tint)
          c.drawImage(clumps[t.tint%5],t.x+.5*t.w-.5*size,t.y+t.h-.18*size,size,.228*size)
        }
        drawPine(t,lit?'beam':night?'dark':'dusk')
      }
      if(!night)while(bank>f.s){valleyMist(bank);bank-=425}
      if(hangar)camp()
      if(sock)windsock(sock)
      c.globalAlpha=1
    }
    // Bake the entire track once, using the wheel solver's height field.
    // Raking light picks up the compacted tracks on both rough strips.
    // Downsample along the runway so far corrugations merge into the turf.
    const tracks=new Map()
    function trackTexture(env){
      // Carry the wet grass beyond the markers. Fade the mown edge
      // into taller meadow grass instead of ending at a rectangular cut.
      const skirt=env.cloud?26:0, half=env.width/2+skirt, length=env.length+2*skirt
      const density=2, w=half*2*density+1, h=length*density
      const heights=new Float32Array(w*h), tone=new Float32Array(w*h)
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        heights[j*w+i]=Landing.relief(env,j/density-skirt,i/density-half)
      }
      const noise=random(935)
      for(let j=0;j<h;j++){
        const s=j/density-skirt, shift=.22*Math.sin(s*.036)+.08*Math.sin(s*.17)
        const wet=env.cliff?Landing.wetness(s):0
        // The cut wanders slightly, and the tracks build up around the
        // landing area. Bake the wear into the turf so it recedes with it.
        const swath=Math.sin(s*.046)*.42+Math.cos(s*.17)*.19
        const end=Math.min(s,env.length-s)
        const worn=skirt?clamp(end/160,0,1)*(.64+.36*clamp((s-310)/260,0,1)):0
        for(let i=0;i<w;i++){
          const x=i/density-half, k=j*w+i, y=heights[k]
          const slope=heights[Math.min(k+w,heights.length-1)]-heights[Math.max(k-w,0)]
          const across=heights[k+(i<w-1?1:0)]-heights[k-(i>0?1:0)]
          const rut=Math.abs(Math.abs(x-shift)-4.1)
          const wear=clamp(1.35-rut,0,1)
          const turf=5*Math.sin(.08*s+.42*x)+4*Math.cos(s*.16-.83*x)+5*Math.cos(3*x+.016*s)
          const grain=(noise()-.5)*17
          const shade=clamp(slope*265-across*66,-64,58)
          if(skirt){
            const patch=Math.sin(.42*x+.084*s)+.7*Math.cos(.81*x-.16*s)+.5*Math.sin(.69*s+.24*x)
            const rough=env.width/2-Math.abs(x-swath)+grain*.065+patch*.37
            const mown=clamp(rough*.31+.5,0,1)*clamp((end+patch)/12+.5,0,1)
            const furrow=clamp(1.45-rut*1.16+.22*patch,0,1)*worn
            const stripe=3.5*Math.sin(1.36*x+swath)
            const mottling=9*Math.sin(.142*x+.055*s)+7*patch
            const standing=clamp((-y-.025)*15+furrow*.4+grain*.014,0,1)
            const sheen=standing*(28+2.1*grain+clamp(shade*1.45,-32,48))
            const roughness=1-.44*mown
            tone[k]=57+66*mown+stripe+(turf*1.8+grain*2.9+mottling)*roughness+
              shade*(.44+.43*mown)+mown*sheen-furrow*(36+grain+6*Math.sin(.071*s+.35*x))
            continue
          }
          const verge=clamp((env.width/2-Math.abs(x))*.35,0,1)
          tone[k]=122+turf+grain+shade+27*y-24*wear-21*(1-verge)
          // Narrow streaks of reflected sky break up the wet surface.
          if(wet)tone[k]+=wet*(clamp(2.6*shade-41,0,43)-7)
        }
      }
      const levels=[tone]
      for(let n=h;n>8;n=Math.floor(n/2)){
        const prev=levels.at(-1), next=new Float32Array(Math.floor(n/2)*w)
        for(let i=0;i<next.length;i++){
          const k=i+Math.floor(i/w)*w
          next[i]=(prev[k]+prev[k+w])*.5
        }
        levels.push(next)
      }
      const colors=new Uint8ClampedArray((skirt?17:9)*256*4)
      for(let i=0;i<colors.length/4;i++){
        const shade=(i%256)/122, band=Math.floor(i/256)
        if(skirt){
          const sheen=Math.max(0,shade-1.16)
          const earth=Math.max(0,1-Math.abs(shade-.73)*4)
          colors.set([77*shade+9+11*earth,89*shade+15,46*shade+30+75*sheen,255*band/16],i*4)
          continue
        }
        const wet=band/8
        colors.set([142*shade+13,135*shade+11,122*shade+10,255],i*4)
        if(wet){
          colors[i*4]-=28*wet*shade
          colors[i*4+1]-=6*wet*shade
          colors[i*4+2]+=24*wet*shade
        }
      }
      return {w,levels,density,half,length,skirt,colors:new Uint32Array(colors.buffer)}
    }
    const surfaceTile=document.createElement('canvas').getContext('2d')
    let framePixels, pixels
    function roughField(){
      // Inverse perspective scanlines. Each row sees just the footprint
      // between the two edges, without a distance cutoff for any feature.
      const bounds=c.getTransform().inverse()
      const {width:w,height:h}=c.canvas
      const corners=[bounds.transformPoint({x:0,y:0}),bounds.transformPoint({x:w,y:0}),
        bounds.transformPoint({x:0,y:h}),bounds.transformPoint({x:w,y:h})]
      const left=Math.floor(Math.min(...corners.map(p=>p.x)))
      const right=Math.ceil(Math.max(...corners.map(p=>p.x)))
      const bottom=Math.ceil(Math.max(...corners.map(p=>p.y)))
      if(bottom<=0 || eye<=0)return
      const scale=Math.min(1,1200/(right-left),600/bottom)
      const cols=Math.ceil((right-left)*scale), rows=Math.ceil(bottom*scale)
      if(!framePixels || framePixels.width<cols || framePixels.height<rows){
        const tile=surfaceTile.canvas
        tile.width=128*Math.ceil(Math.max(tile.width,cols)/128)
        tile.height=128*Math.ceil(Math.max(tile.height,rows)/128)
        framePixels=surfaceTile.createImageData(tile.width,tile.height)
        pixels=new Uint32Array(framePixels.data.buffer)
      }
      const key=f.env.difficulty+'-'+f.env.length
      if(!tracks.has(key))tracks.set(key,trackTexture(f.env))
      const {w:stride,levels,density,half,length,skirt,colors}=tracks.get(key)
      const fade=skirt?16/(skirt*density):0
      let min=cols,max=0,first=rows,last=0
      for(let j=0;j<rows;j++){
        const depth=eye*focal*scale/((j+.5)*cp)
        const along=(depth+eye*sp)/cp, step=depth/(focal*scale)
        const x0=f.x+along*sa+(left*scale+.5)*step*ca
        const a=Math.max(0,Math.ceil((-half-x0)/(step*ca)))
        const b=Math.min(cols,Math.ceil((half-x0)/(step*ca)))
        if(a>=b)continue
        const station=f.s+along*ca-(left*scale+.5+a)*step*sa
        const ds=-step*sa
        const tint=night?256*Math.round(8*Landing.wetness(station+ds*(b-a)*.5)):0
        if(Math.min(station,station+(b-a)*ds)>L+skirt || Math.max(station,station+(b-a)*ds)<-skirt)continue
        const level=clamp(Math.floor(Math.log2(density*depth/((j+.5)*cp))),0,levels.length-1)
        const data=levels[level], rate=density/(1<<level)
        const offset=j*framePixels.width
        let x=(x0+a*step*ca+half)*density, z=(station+skirt)*rate
        for(let i=a;i<b;i++,x+=step*ca*density,z+=ds*rate){
          if(z<0 || z>=length*rate)continue
          const row=Math.min(Math.floor(z),data.length/stride-2)
          const col=Math.floor(x), frac=x-col, k=row*stride+col
          const v=data[k]+frac*(data[k+1]-data[k])
          const u=data[k+stride]+frac*(data[k+stride+1]-data[k+stride])
          // Pine Hollow uses the second palette axis to blend the verge
          // into the meadow. The Notch uses it for wet pavement.
          let edge=tint
          if(skirt){
            const margin=Math.min(x,stride-1-x,z*density/rate,(length-z/rate)*density)
            edge=256*clamp(Math.round(fade*margin),0,16)
          }
          pixels[offset+i]=colors[edge+clamp(Math.round(v+(u-v)*Math.min(1,z-row)),0,255)]
        }
        min=Math.min(min,a); max=Math.max(max,b)
        first=Math.min(first,j); last=j+1
      }
      if(max<=min)return
      surfaceTile.putImageData(framePixels,0,0,min,first,max-min,last-first)
      c.drawImage(surfaceTile.canvas,min,first,max-min,last-first,
        left+min/scale,first/scale,(max-min)/scale,(last-first)/scale)
      pixels.fill(0,first*framePixels.width,last*framePixels.width)
    }
    // The fog hides the valley floor. Keep the near face visible,
    // following the ragged edge where the runway has given way.
    function shelf(lit,atEnd){
      // Light cannot illuminate the void beyond the outer shoulder.
      const edge=[], inside=[]
      const far=Math.ceil((f.s+visibility*6)/20)*20
      const lip=Landing.endLip
      for(let s=far;s>f.s-200;s-=s>0 && s<=L+140 && s-f.s<520?4:20){
        // Follow the entire fracture, including the return into the
        // hillside beside the last painted panel.
        if(s>lip[0][1] || s<lip.at(-1)[1])edge.push([Landing.rim(s),s])
        else if(!edge.length || edge.at(-1)[1]>lip[0][1])edge.push(...lip)
        inside.push([-Landing.cliffEdge(s)-8,s])
      }
      if(!lit){
        const cuts=[0,1,2,5,6,10]
        for(let j=1;j<edge.length;j++){
          const a=edge[j],b=edge[j-1]
          if(b[1]<f.s-100)break
          // Along the runway the rock retreats under the concrete.
          // Only the approach and runway end expose a slope to the pilot.
          if(a[1]>=0 && a[1]<lip.at(-1)[1])continue
          const near=Landing.cliffSection(a[1]),far=Landing.cliffSection(b[1])
          let u=[...a,0],v=[...b,0]
          for(const i of cuts){
            const [d,y]=near[i], [offset,drop]=far[i]
            c.globalAlpha=transmission((a[1]-f.s)*.65+d*1.55)
            const p=[a[0]+d,a[1],-y],q=[b[0]+offset,b[1],-drop]
            poly([u,v,q,p],i===1||i===5?'#293951':'#101c2b')
            poly([u,v,p],Math.cos(d+a[1])>0?'#7891ad12':'#01051140')
            u=p; v=q
          }
        }
        // Let the fallen panels and their lamps fade together into the
        // valley fog as the pilot's eye descends to runway level.
        const lower=clamp((eye-9)/28,0,1)
        if(lower){
          c.globalAlpha=lower
          for(const panel of Airfield.brokenConcrete()){
            if(panel.start>f.s+visibility*3.5)continue
            if(panel.end<f.s-12)break
            for(const face of panel.faces)poly(face.points,face.replay)
          }
          damagedLights(true,lower)
        }
      }
      c.globalAlpha=1
      // From the seat only the torn ends facing the pilot are visible.
      // Draw them far to near, behind the flat roadway. No strip of
      // concrete runs diagonally down across a missing section.
      for(const {near,far,dx,ds,faces} of Airfield.deckEdge()){
        const [x,s]=near.top
        if(s>f.s+visibility*4)continue
        if(far.top[1]<f.s-12)break
        if((f.x-x)*ds+(s-f.s)*dx<=0)continue
        for(const face of faces)poly(face.points,lit?face.color:face.shadow)
      }
      if(atEnd)for(const face of Airfield.endSlab().rock)poly(face.points,face.color)
      if(atEnd)for(const wall of Airfield.endSlab().walls){
        const [x,s]=wall.points[0],[u,v]=wall.points[3]
        if((f.x-x)*(v-s)+(s-f.s)*(u-x)<=0)continue
        poly(wall.points,lit?wall.color:wall.shadow)
        poly(wall.cap,lit?'#393434':'#151d26')
      }
      const top=projectedPolygon([...edge,...inside.reverse()])
      shape(top || [],lit?'#574e39':'#162231')
      // Mask the road texture and markings once, with the same cut
      // vertices as the outside wall, even before the end is in sight.
      c.clip()
      if(atEnd){
        // Bare rock on the far left is in shadow. End the warm headlight
        // spill with the asphalt, leaving only fog straight ahead.
        if(lit)rect(-190,L,190,far-L,'#19222e')
        rect(-R,L,2*R,lip[0][1]-L,lit?'#898780':'#111d23')
      }
      if(!lit)for(let j=1;j<edge.length;j++){
        const [x,s]=edge[j], [x2,s2]=edge[j-1]
        poly([[x-2,s],[x2-2,s2],[x2,s2],[x,s]],'#293e53')
      }
    }
    function rockWall(lit){
      // Irregular buttresses and sloping shelves share the terrain profile.
      const wall=f.env.wall
      for(let i=1;i<wall.length;i++){
        const near=wall[i], far=wall[i-1], s=near[0][1], d=s-f.s
        if(d< -220)break
        if(d>visibility*(lit?4:6))continue
        const through=transmission(Math.hypot(d,near[0][0]-f.x)*.78)
        const light=Math.sin(.086*s)+Math.cos(.29*s)*.45
        c.globalAlpha=lit?.8*through**1.6:through
        // Draw the mass behind the near escarpment first. The broad
        // slopes and the short rock faces meet along the same crest.
        if(!lit){
          for(let j=near.length-2;j>=5;j--){
            const a=near[j], b=far[j], e=near[j+1], g=far[j+1]
            c.globalAlpha=through*transmission((j-5)*95)
            const hue=['#1c3048','#15253b','#20324b','#172a43'][j-5]
            poly([a,b,g,e],hue,hue,.7)
            const slope=g[2]-e[2]
            poly([a,b,slope<0?e:g],slope<0?'#030c1a6b':'#7eacd526')
          }
        }
        if(!lit)c.globalAlpha=through
        for(let j=4;j>=0;j--){
          const band=j===2||j===4
          const a=near[j], b=far[j], e=near[j+1], g=far[j+1]
          const shade=lit?(band?'#766d55':'#514f48'):
            band?'#2b405b':light>0?'#1b2c43':'#132034'
          poly([a,b,g,e],shade,lit?null:shade,.65)
          poly([a,b,light<0?e:g],light<0?'#060c1980':'#9fbee21e')
          if(!lit && band){
            const p=project(...g), q=project(...e)
            if(p[3]>5 && q[3]>5)line(p[0],p[1],q[0],q[1],'#8ab1d359',.86)
          }
        }
      }
      c.globalAlpha=1
    }
    // Seed low bracken and grass in clumps. Reuse a few small transparent
    // sprites, including the shadow underneath, rather than drawing every
    // blade every frame. All of it stays below the tree collision geometry.
    const brush=[],clumps=[]
    function growBrush(){
      const rng=random(278)
      for(let n=0;n<9;n++){
        const tile=document.createElement('canvas')
        tile.width=192;tile.height=72
        const pen=tile.getContext('2d')
        const fern=n<5
        const colors=fern?['#0f202a','#1b302e','#2c4335','#5a5540']:['#1b2a2b','#344237','#4e5b3f','#938758']
        pen.fillStyle='#0c182c66'
        pen.beginPath();pen.ellipse(95,58,89,10,0,0,2*PI);pen.fill()
        for(let i=0;i<20;i++){
          const x=16+156*rng(),y=48+14*rng()
          const h=(10+40*rng())*(1-Math.abs(x-96)*.006)
          for(let j=0;j<15;j++){
            const lean=(rng()-.57)*h*1.5, tip=x+lean, rise=h*(.26+.74*rng())
            const blade=fern?4+rng()*8:1+rng()*2
            shape([[x-blade,y],[tip,y-rise],[x+blade*.22,y-rise*.47],[x+blade,y+1]],
              colors[Math.floor(rng()*3)],null,1,pen)
            if(rng()<.32)shape([[tip,y-rise],[tip*.6+x*.4,y-rise*.53]],null,colors[3],1.7,pen)
          }
        }
        clumps.push(tile)
      }
      for(let j=0;j<970;j++){
        const s=-810+rng()*(L+990), side=rng()<.5?-1:1
        const offset=Math.abs(4*Math.sin(.07*s)+2*Math.cos(.21*s))
        const x=side*(18+offset+135*rng()**2)
        if((x>0 && x<158 && s>640 && s<849)||Math.abs(s-Landing.creekBed(x))<26)continue
        brush.push({x,s,w:3+rng()*Math.min(19,Math.abs(x)*.22),tile:Math.floor(rng()*9)})
      }
      // Reeds hug both banks, leaving an open band of reflected sky.
      for(let j=0;j<290;j++){
        const x=rng()*680-340,s=Landing.creekBed(x)+(rng()<.5?-1:1)*(23+rng()*14)
        brush.push({x,s,w:5+13*rng(),tile:Math.floor(rng()*8)})
      }
      // Small tufts left by the mower. Leave the turnoff to the shed clear.
      for(const side of [-1,1]){
        for(let s=0;s<L;s+=2+12*rng()){
          if(side>0 && s>660 && s<719)continue
          const x=side*(R+.9+3*rng())
          brush.push({x,s,w:1.4+2.6*rng(),tile:5+Math.floor(rng()*4)})
        }
      }
      brush.sort((a,b)=>b.s-a.s)
    }
    function verge(){
      if(!clumps.length)growBrush()
      for(const t of brush){
        if(t.s<f.s)break
        const ds=t.s-f.s
        if(ds>900||Math.abs(t.x-f.x-ds*sa)>ds*.64+t.w)continue
        const [x,y,k,z]=project(t.x,t.s)
        const w=k*t.w
        if(z<2||Math.abs(x)>width*.67+w||y>height+w*.4||w<1)continue
        c.globalAlpha=clamp((900-ds)/800,0,.74)
        c.drawImage(clumps[t.tile],x-.5*w,y-.23*w,w,.28*w)
      }
      c.globalAlpha=1
    }
    function camp(){
      const dist=790-f.s
      if(dist<0 || dist>3000 || project(59,847)[0]>reach)return
      const {faces,lights}=Airfield.pineCamp()
      c.globalAlpha=clamp((3000-dist)/2080,0,1)
      for(const face of faces)poly(face.points,face.color)
      for(const {x,s,h,size,color} of lights){
        const [u,v,k,z]=project(x,s,h)
        if(z<=1||Math.abs(u)>reach+size*k)continue
        const r=Math.max(4,k*size)
        glow(u,v,r,color+'ad',color+'00')
        circle(u,v,Math.max(.85,k*.36),'#fff0c6')
      }
      c.globalAlpha=1
    }
    // A shallow gravel apron and a pair of curved wheel tracks leading
    // from the hangar door to the runway. No painted taxiway on the turf.
    function apron(){
      if(f.s>850)return
      poly([[16,675],[51,692],[56,663],[146,682],[171,742],[163,845],[62,851],[55,747],[15,705]],'#3c4740')
      for(const offset of [-4,4]){
        const rut=[]
        for(let j=0;j<=14;j++){
          const a=j*PI/28
          rut.push([19+(106+offset)*Math.sin(a),787-(96+offset)*Math.cos(a)])
        }
        poly(rut.concat(rut.map(([x,s])=>[x+1.3,s-1.3]).reverse()),'#202d2ea3')
      }
    }
    // Narrow ripples reflect the warm gap in the storm. Anchor their
    // positions to the gravel bars so they stay put through a bank.
    const ripples=[]
    function creek(){
      if(f.s> -40)return
      if(!ripples.length){
        const rng=random(882)
        for(let j=0;j<400;j++){
          const x=730*(rng()-.5)
          ripples.push([x,Landing.creekBed(x)+(rng()-.5)*19,1+rng()*12,rng()])
        }
      }
      const colors=['#192d32','#595645','#283e4c','#4c6576','#61788a']
      Airfield.pineCreek().forEach((pts,j)=>poly(pts,colors[j]))
      for(const [x,s,len,t] of ripples){
        if(s<f.s+15)continue
        const [u,v,k,z]=project(x,s)
        if(z<5||Math.abs(u)>width*.7||v>height)continue
        const gleam=clamp(1-Math.abs((x-f.x)/(s-f.s)+.16)*7,0,1)
        line(u,v,u+k*len,v,k*.35+t>.8?(gleam>t*.55?'#ffcb9887':'#c2e1ff73'):'#0e283850',clamp(k*.37,.54,1.9))
      }
    }
    function stripLights(){
      for(const {x,s,color} of pineLamps){
        const [u,v,k,z]=project(x,s,1.05)
        if(z<4||Math.abs(u)>width*.8||v>height)continue
        const r=clamp(.45+k*.22,.72,4)
        c.globalAlpha=clamp(1.36-z/3000,.14,1)
        if(k>.85){
          line(u,v,u,v+k,'#1a2326',Math.max(1,k*.37))
          line(u,v+k*.32,u,v+k*.63,'#e3974b',Math.max(1,k*.41))
          const [a,b]=project(x,s)
          // Broken streak on the wet grass in front of the lamp.
          for(let j=0;j<4;j++){
            const [l,t]=project(x+.04*Math.sin(s+j),s-(j+1)*.67)
            line(a,b,l,t,color+'25',k*(.38-.05*j))
          }
        }
        const halo=clamp(4.8+3.2*k,5,30)
        glow(u,v,halo,color+'54',color+'00')
        glow(u,v,halo*.4,color+'ae',color+'00')
        circle(u,v,r,s>0&&s<L?'#fff5d4':color)
      }
      c.globalAlpha=1
    }
    function meadow(lit){
      const dark=night&&!lit
      const atEnd=night && f.s+visibility*6>Landing.endLip.at(-1)[1]
      if(night)c.save()
      if(night)shelf(lit,atEnd)
      else {creek();apron()}
      // The meadow extends out to the tree line with a ragged verge.
      for(const side of [-1,1]){
        if(night && side>0)continue
        const fringe=[[side*R,0],[side*R,L]]
        for(let s=L;s>0;s-=8){
          const verge=5+2.5*Math.sin(.052*s+side*2)+1.2*Math.cos(.19*s+side)+Math.cos(.7*s)
          fringe.push([side*(R+verge),s])
        }
        poly(fringe,dark?'#101920':lit?'#71643c':'#314a49')
      }
      if(dark)rect(-R,0,2*R,L,'#111d23')
      if(!dark){
        roughField()
        for(const {kind,points} of paintLayout){
          if(kind==='oldCenter' && points[0][1]<f.s-60)continue
          poly(points,kind==='oldCenter'?'#fff6d87a':'#fffae1')
        }
      }
      if(night){
        c.restore()
        // The projecting slab is beyond the rock mask. Light it in both
        // passes before the runway disappears into the valley fog.
        if(atEnd){
          const {lid,fixed,rift}=Airfield.endSlab()
          for(const face of lid)poly(face.points,lit?face.color:face.shadow)
          for(const face of fixed)poly(face.points,lit?face.color:face.shadow)
          for(const face of rift)poly(face.points,lit?face.color:face.shadow)
        }
        // Raised concrete and cracks sit on top of the pavement.
        if(dark)c.globalAlpha=.48
        for(const face of f.env.fractures){
          if(face.s>f.s+visibility*4)continue
          if(face.s<f.s-30)break
          poly(face.points,face.color)
        }
        // Draw the displaced blocks over the cracks and the torn shoulder.
        for(let i=f.env.seams.length-1;i>=0;i--){
          const block=f.env.seams[i]
          if(block.a[1]>f.s+visibility*4)continue
          if(block.b[1]<f.s-12)break
          for(const face of block.panels)poly(face.points,face.color)
        }
        // Both passes use the road's own fog and headlight masks.
        if(f.env.wreck)for(const patch of f.env.wreck.trail){
          if(patch.s>=f.s-12 && (patch.start??patch.s)<f.s+visibility*4)poly(patch.points,patch.color)
        }
        c.globalAlpha=1
        // In the ground plane, distance is inversely proportional to
        // the projected ordinate. Evaluate this before drawing trees.
        const unit=eye*focal/(visibility*cp)
        if(dark){
          c.fillStyle=gradient(0,unit*5,[[0,fogColor],[.035,fogColor],[.07,fogColor+'f2'],
            [.1,fogColor+'dd'],[.19,fogColor+'a6'],[.4,fogColor+'60'],[1,fogColor+'28']])
          c.fillRect(-reach,0,reach*2,reach)
        }
        return
      }
      verge()
      stripLights()
    }
    const blockers=[]
    function wreckage(model){
      const dist=model.station-f.s
      if(dist>570 || dist< -30)return
      // All panels and the drifting plume lie within 44 ft of their
      // station. Bound the projected sphere at its nearest depth, so
      // trees at the sides of the screen don't trigger a mask pass.
      if(!visible.length || visible.at(-1).station>=model.station)return drawWreck(model,dist)
      const [u,v,,depth]=project(0,model.station)
      const radius=44*(focal+Math.hypot(u,v+focal*sp/cp))/Math.max(1,depth-44)+2
      blockers.length=0
      for(let i=visible.length-1;i>=0 && visible[i].station<model.station;i--){
        const t=visible[i]
        if(t.x<u+radius && t.x+t.w>u-radius && t.y<v+radius && t.y+t.h>v-radius)blockers.push(t)
      }
      if(!blockers.length)return drawWreck(model,dist)
      // Fog reduces tree contrast, but branches are still opaque. Reuse
      // the finished headlight buffer to remove the exact foreground
      // silhouettes from this wreck and its smoke, keeping gaps visible.
      const m=main.getTransform()
      const x=m.a*u+m.c*v+m.e, y=m.b*u+m.d*v+m.f, r=radius*Math.hypot(m.a,m.b)
      const left=Math.max(0,Math.floor(x-r)), top=Math.max(0,Math.floor(y-r))
      const w=Math.min(canvas.width,Math.ceil(x+r))-left, h=Math.min(canvas.height,Math.ceil(y+r))-top
      if(w<=0 || h<=0)return
      c=light
      c.setTransform(1,0,0,1,0,0)
      c.clearRect(left,top,w,h)
      c.setTransform(m)
      drawWreck(model,dist)
      c.globalCompositeOperation='destination-out'
      for(const t of blockers)drawPine(t,'dark')
      c.globalCompositeOperation='source-over'
      c=main
      c.save()
      c.setTransform(1,0,0,1,0,0)
      c.drawImage(light.canvas,left,top,w,h,left,top,w,h)
      c.restore()
    }
    // Draw the far wreck first, reusing its panel colors and centroids
    // on retry. Only the brief overlap in sight lines needs both models.
    const panelCache=new WeakMap()
    function drawWreck(model,dist){
      let panels=panelCache.get(model)
      if(!panels){
        panels=model.faces.map(({points,color})=>{
          const center=points.reduce((t,v)=>[t[0]+v[0],t[1]+v[1],t[2]+v[2]],[0,0,0])
          const [x,s,h]=center.map(n=>n/points.length)
          const rgb=parseInt(color.slice(1),16)
          return {points,x,s,h,r:rgb>>16,g:(rgb>>8)&255,b:rgb&255}
        })
        panelCache.set(model,panels)
      }
      const light=transmission(dist*.61)
      c.globalAlpha=clamp((570-dist)/210,0,1)
      for(const panel of panels){
        const dx=panel.x-f.x, ds=panel.s-f.s
        panel.depth=dx*dx+ds*ds+(panel.h-eye)**2
      }
      panels.sort((a,b)=>b.depth-a.depth)
      for(const a of panels){
        const fog=1-light
        const color='rgb('+Math.round(a.r*light+68*fog)+','+Math.round(a.g*light+81*fog)+','+Math.round(a.b*light+101*fog)+')'
        poly(a.points,color,color,.42)
      }
      if(model.smoke && dist>8){
        c.globalAlpha*=light*clamp((dist-8)/16,0,1)
        Airfield.wreckSmoke(c,model.smoke,project,f.time,reduced.matches,f.env)
      }
      c.globalAlpha=1
    }
    function damagedLights(belowShelf,opacity=1){
      for(const lamp of Airfield.shelfLights){
        const {s,x,state}=lamp
        if((lamp.head[2]<0)!==belowShelf)continue
        const [u,v,k,d]=project(...lamp.base)
        if(d<2 || d>visibility*7 || Math.abs(u)>reach+40 || v>reach+64)continue
        const fallen=state==='fallen'
        const [a,b]=project(...lamp.head)
        const strength=Airfield.power(lamp,f.time,reduced.matches)
        const post=transmission(d)*opacity
        c.globalAlpha=post
        line(u,v,a,b,'#141821',Math.max(.6,k*.22))
        line(u+.04*k,v,a+.04*k,b,lamp.struck?'#f3c588':'#8e8271',Math.max(.4,k*.07))
        line(a,b,a,b+.29*k,'#101825',Math.max(1.35,k*.46))
        if(fallen){
          // Broken stub, detached lens and two pieces of the old casing.
          line(u,v,u,v-.35*k,'#151d22',Math.max(1,k*.27))
          line(u,v-.34*k,u+.14*k,v-.49*k,'#ddad70',Math.max(.9,k*.1))
          if(lamp.struck){
            for(const [j,shard] of lamp.shards.entries())poly(shard,j%2?'#f8ddb3':'#a48c69','#27232b',.7)
            circle(a,b,.32*k,'#342721')
            circle(a+.09*k,b-.05*k,.18*k,'#d6ad7a')
          }else circle(a-.27*k,b+.1*k,.11*k,'#b18463')
        }
        if(strength<=0)continue
        const size=clamp(.21*k,1.15,10)
        const light=clamp(1.95*transmission(.65*d)-.022,0,1)*strength*opacity
        c.globalAlpha=light
        const spread=clamp(k*3.2,8,46)
        glow(a,b,spread*1.85,'#ffd38230','#ffb96e00')
        glow(a,b,spread,'#ffd493a0','#ffb35300')
        circle(a,b,size,'#fff5db')
        if(post>.12 && lamp.head[2]>0){
          c.save()
          c.translate(u,v); c.scale(1,.22)
          glow(0,0,k*2.45,'#ffc76539','#ffb77300')
          c.restore()
          // Mirror the lamp below the surface and break its reflection
          // into small glints. Clip glints to the surviving pavement.
          const reflection=eye/(eye+lamp.head[2])
          for(let j=-5;j<=5;j++){
            const t=reflection+j*.028
            const xw=f.x+t*(x-f.x), sw=f.s+t*(s-f.s)
            if(sw<0 || sw>915 || xw< -R+.3 || xw>Landing.rim(sw)-.3)continue
            const [px,py,sz]=project(xw,sw)
            const w=sz*(.19+.12*Math.sin(3*s+5*j))
            c.globalAlpha=light*Landing.wetness(sw)*(.46-.073*Math.abs(j))
            line(px-w,py,px+w,py,'#ffdc94',clamp(sz*.065,.55,2.1))
          }
        }
      }
      c.globalAlpha=1
    }
    // Two layers of short, wind-blown streaks in the landing lights.
    // Batch each layer into a single stroke, with no per-drop allocation.
    const rain=random(771), drops=Array.from({length:300},()=>[rain(),rain(),rain()])
    function rainStreaks(dpr,roll,light){
      if(reduced.matches)return
      c.save()
      c.setTransform(dpr,0,0,dpr,0,0)
      c.translate(width*.5,height*.5)
      c.rotate(roll)
      const cross=f.wind.cross, travel=LandingWeather.travel(f,false)
      const span=width+height*.38, fall=height+width*.32
      const count=Math.min(150,Math.round(width*height/2250))
      const squall=LandingWeather.gust(f)
      for(let layer=0;layer<2;layer++){
        c.beginPath()
        for(let i=0;i<count;i++){
          const [u,v,z]=drops[layer*150+i]
          // Position follows accumulated travel. Tilt follows instantaneous
          // velocity, so changing wind doesn't pivot the whole rain field.
          const speed=23+7*z, scale=height*(.052+.028*z+layer*.029)
          const x=u+travel*scale/span
          const px=span*(x-Math.floor(x)-.5)
          const py=fall*((v+f.time*speed*scale/fall)%1-.5)
          const len=(4+5*z+layer*4)*clamp(height/340,.74,1.3)*(1+.26*squall)
          c.moveTo(px,py)
          c.lineTo(px+len*cross/speed,py+len)
        }
        c.strokeStyle=light>0?'rgba(211,238,255,'+(.17+light*(layer?.56:.25))+')':
          'rgba(180,214,250,'+((layer?.23:.14)+squall*.14)+')'
        c.lineWidth=layer?.95:.7
        c.stroke()
      }
      c.restore()
    }
    function landingLights(dpr){
      // World projection gives the lit terrain depth and occlusion. The
      // elliptical beam is fixed to the nose, so pitch sweeps the spot and
      // yaw moves it off the strip without moving the camera independently.
      c=light
      c.setTransform(1,0,0,1,0,0)
      c.clearRect(0,0,c.canvas.width,c.canvas.height)
      c.setTransform(main.getTransform())
      meadow(true)
      // The landing beam loses contrast on both the outward and return path.
      c.save()
      c.globalCompositeOperation='destination-in'
      c.fillStyle=gradient(0,eye*focal/visibility*3,[[0,'#0000'],[.085,'#0000'],[.17,'#0004'],
        [.31,'#0009'],[.55,'#000d'],[1,'#000f']])
      c.fillRect(-reach,-reach,2*reach,2*reach)
      c.restore()
      rockWall(true)
      pines(true)
      c.save()
      c.globalCompositeOperation='destination-in'
      c.setTransform(dpr,0,0,dpr,width*.5*dpr,(height*.456+focal*.075)*dpr)
      c.scale(focal*.43,focal*.255)
      c.fillStyle=beam
      c.fillRect(-6,-6,12,12)
      c.restore()
      c=main
      c.save()
      c.setTransform(1,0,0,1,0,0)
      c.drawImage(light.canvas,0,0)
      c.restore()
    }
    function tumbleweeds(){
      for(const weed of Airfield.tumbleweeds(f.env,f.time)){
        const {x,s,r,hop}=weed
        const [u,v,k,depth]=project(x,s,r+hop)
        if(depth<6 || depth>1600 || Math.abs(u)>width*.65+r*k || v>height+r*k)continue
        const [a,b]=project(x,s)
        c.globalAlpha=clamp((1600-depth)/850,0,1)
        c.beginPath()
        c.ellipse(a-r*k*.32,b,r*k*1.28,r*k*.2,0,0,2*PI)
        c.fillStyle=hop>.45?'#20100840':'#20100870'
        c.fill()
        Airfield.drawTumbleweed(c,weed,u,v,r*k)
      }
      c.globalAlpha=1
    }
    function windsock(sock){
      if(!sock)return
      const {x,s,height:h,rings}=sock
      const [u,v,k,depth]=project(x,s)
      if(depth<22 || Math.abs(u)>reach+18*k)return
      const [a,b]=project(x,s,h)
      c.save()
      c.globalAlpha=1
      const shaft=Math.max(.9,k*.29)
      if(f.env.engineOut){
        const [x0,y0]=project(...rings[0][0])
        line(a,b,x0,y0,'#dce2de',shaft)
      }
      line(u,v,a,b,'#131c28c9',shaft*2.1)
      line(u,v,a,b,'#dce2de',shaft)
      circle(u,v,shaft*1.8,'#242b2e')
      const edge=clamp(1.45-k,.08,1)
      const pairs=rings.map(pair=>pair.map(pt=>project(...pt)))
      for(let i=1;i<pairs.length;i++){
        const [a,b]=pairs[i-1],[d,e]=pairs[i]
        const orange=(i-1)%4<2
        shape([a,d,e,b],orange?'#ff6c29':'#fff4dc',orange?'#ff6c29':'#fff4dc',edge)
        if(k>1)line(b[0],b[1],e[0],e[1],'#42190f6b',k*.44)
      }
      line(...pairs[0][0].slice(0,2),...pairs[0][1].slice(0,2),'#ffce8a',shaft)
      c.restore()
    }
    // River Bend. Precompute the strip of terrain and its groves once, then
    // paint away from the skyline in river order so each spur hides the next.
    let bend
    function buildBend(){
      const rnd=random(983713), rows=[], forests=[]
      const pick=list=>list[Math.floor(rnd()*list.length)]
      const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'
      // The whole skyline scrolls with yaw. Bake the rock faces, distant
      // forest and valley haze once instead of redrawing every facet.
      const art=random(8044), sky=document.createElement('canvas')
      sky.width=4320;sky.height=212
      const brush=sky.getContext('2d')
      brush.translate(2160,172)
      const paint=(p,color)=>shape(p,color,null,1,brush)
      for(const [i,base,light] of [
        [0,'#ac8790','#ffc99e'],[1,'#6f687d','#d49682'],[2,'#40596b','#9a8782'],[3,'#46594b','#768050']
      ]){
        const edge=[],scale=[1,.69,.42,.2][i]
        let x=-2180, y=52
        while(x<2180){
          const dx=32+art()*102, peak=46+art()*78
          const dy=peak-y
          for(let j=0;j<20;j++){
            const u=x+dx*j/20
            const height=y+dy*j/20+5*Math.sin(u*.099)+5*Math.sin(u*.18)+art()*6
            const pass=1-.57*Math.exp(-(((u+136)/84)**2))-.33*Math.exp(-((u/146)**2))
            edge.push([u,-height*scale*pass-(i===3?-2:5)])
          }
          x+=dx;y=peak
        }
        const foot=brush.createLinearGradient(0,-96*scale,0,22)
        foot.addColorStop(0,base);foot.addColorStop(1,i===3?'#76734b':'#aaa39b')
        brush.save()
        paint([...edge,[2180,50],[-2180,50]],foot)
        brush.clip()
        for(let j=0;j<edge.length-10;){
          const n=3+Math.floor(art()*8),[x,y]=edge[j],end=edge[j+n]
          if(i<3){
            const crest=edge.slice(j,j+n+1)
            const lit=(end[1]-y)*(x+140)<0
            const dx=art()*52-26,drop=-Math.min(y,end[1])*(.24+.44*art())
            const toe=[x+dx,y+drop],ridge=[end[0]+dx*.5,end[1]+drop*.43]
            paint([...crest,ridge,toe],lit?light+(i===0?'74':'42'):'#2f334f23')
            if(i===0 && lit && end[1]<-85)paint([...crest,[end[0]-4,end[1]+6],[x+5,y+4]],'#ffe8ca9c')
          }
          if(i===3)for(let a=0;a<10;a++){
            const u=x+art()*(end[0]-x),v=y+art()*6
            paint([[u-2,v+7],[u,v-4],[u+2,v+7]],'#213e3944')
          }
          j+=n
        }
        brush.restore()
      }
      const fade=brush.createLinearGradient(0,10,0,40)
      fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0')
      brush.globalCompositeOperation='destination-in'
      brush.fillStyle=fade;brush.fillRect(-2160,-172,4320,212)
      // Stagger conifer limbs and use clustered crowns for the maples.
      for(const tone of [
        ['#754326','#b4652d','#e5aa4f'],['#613726','#994427','#db7033'],
        ['#122e31','#244337','#597045'],['#203434','#364f3d','#89904f']
      ]){
        const broad=forests.length<4
        for(let i=0;i<2;i++){
          const tile=document.createElement('canvas')
          tile.width=60;tile.height=96
          const pen=tile.getContext('2d')
          pen.fillStyle='#443829';pen.fillRect(28,45,4,51)
          if(broad){
            const clump=(x,y,r,col)=>shape([[x-r,y],[x-r*.68,y-r*.8],[x+r*.28,y-r],[x+r,y-r*.24],
              [x+r*.73,y+r*.67],[x-r*.16,y+r],[x-r*.74,y+r*.52]],col,null,1,pen)
            clump(30,49,26,tone[0])
            for(let j=0;j<9;j++){
              const y=65-j*6,x=30+(j%2?1:-1)*(18-j*1.8)*art()
              clump(x,y,13,tone[j<3?0:1])
              clump(x-5,y-4,9,tone[j<4?1:2])
            }
          }else for(let j=0;j<6;j++){
            const y=85-j*12,w=(26-j*3)*(.75+art()*.24),x=30+art()*4-2
            shape([[30,y-31],[x-w,y-5],[x,y],[x+w,y-3]],tone[0],null,1,pen)
            shape([[30,y-31],[x-w,y-5],[x-1,y-11],[x+w,y-3]],tone[1],null,1,pen)
            shape([[30,y-31],[x-w,y-5],[x-4,y-14]],tone[2],null,1,pen)
          }
          forests.push(tile)
        }
      }
      // Stream banks are cut into the same shoulders used by the collision solver.
      const ridge=(s,side,d)=>Landing.riverPath(s).x+side*d
      const ground=(s,x)=>[x,s,Landing.riverTerrain(s,x)]
      const section=(s,side)=>[105,168,208,252,328,434,580,820,1300,2300].map(d=>ground(s,ridge(s,side,d)))
      const step=80
      // Keep the waterline on the impact boundary. Vary the gravel bars,
      // shelf and deeper current on either side of it through each bend.
      function bank(z){
        const p=Landing.riverWater(z),side=dir=>{
          const wave=Math.sin(.025*z+dir)+.54*Math.cos(.053*z+dir*12)
          const width=10+wave*5+art()*3
          return [106,74+width,63+.73*width,62.5,59-art()*3,49+wave*5,28+wave*8].map(d=>p+dir*d)
        }
        return [side(-1),side(1)]
      }
      let lastBank=bank(3000)
      for(let s=5400;s>=-4400;s-=step){
        const far=s+step,row={s,faces:[],trees:[],ripples:[],stones:[]}
        const water=Landing.riverWater(s), next=Landing.riverWater(far)
        if(s<3000){
          const sections=[bank(s),bank(s+20),bank(s+40),bank(s+60),lastBank]
          lastBank=sections[0]
          const shore=side=>sections.map((b,j)=>[b[side],s+20*j])
          const left=shore(0),right=shore(1).reverse()
          const layers=['#756b45','#988359','#c3a976','#70a09a','#438b91','#307786','#225c73']
          layers.forEach((color,k)=>{
            const strip=([x,z])=>[x[k],z]
            // Overlap the deepest channel by one pixel on each bank tile
            // so antialiasing can't expose a seam of sand across the water.
            row.faces.push([[...left.map(strip),...right.map(strip)],color,k===layers.length-1?2:.56])
          })
          for(let i=0;i<5;i++){
            const z=s+art()*step
            const side=art()<.5?-1:1
            const x=Landing.riverWater(z)+side*(62+art()*10)
            row.stones.push([x,z,.55+art()*2])
          }
          for(let i=0;i<22;i++){
            const t=rnd(),x=water+(next-water)*t+(rnd()-.5)*112,y=s+t*step
            row.ripples.push([x,y,rnd()*8+2,pick(['#c1f7e768','#ffe3ad99','#97daca54','#b6eaf266'])])
          }
        }
        const streamCount=row.faces.length, rim=s<0?1:0
        for(const side of [-1,1]){
          const a=section(s,side),b=section(far,side)
          if(rim)for(let k=a.length-2;k>=0;k--){
            const high=(a[k+1][2]+b[k+1][2])*.5
            const exposed=(side>0?1:0)+.6*Math.sin(s*.009)
            const dark=high>76?[41,61,70]:[54,66,50]
            const lit=high>76?[163,133,102]:[148,122,61]
            const tint=val=>mix(dark,lit,clamp(.19*exposed+.16*val+.16*rnd(),0,.9))
            const sun=clamp((a[k][2]-b[k][2])/45,-1,1)
            const color=(high<5&&s> -850)?'#747249':tint(sun)
            row.faces.push([[a[k],a[k+1],b[k+1],b[k]],color],
              [[a[k],a[k+1],b[k+1]],tint(sun+.36)])
          }
          const count=rim?54:27
          for(let j=0;j<count;j++){
            const station=s+rnd()*step
            const d=118+Math.pow(rnd(),1.6)*(rim?730:1160)
            const x=ridge(station,side,d)
            if(Math.abs(x-Landing.riverWater(station))<74 || (station>0 && (Math.abs(x)<(x<0?222:144)+36*Math.sin(station*.007)||x>0 && x<350&&station>740&&station<1630)))continue
            const y=Landing.riverTerrain(station,x)
            const group=Math.sin(x*.034+station*.017)+Math.cos(x*.014-station*.021)
            const tint=(y>120||group<.2)?4+Math.floor(rnd()*4):Math.floor(rnd()*4)
            const height=(tint<4?19:32)*(.68+.9*rnd())
            if(y>260 && rnd()<.55)continue
            row.trees.push([x,station,y,height,tint])
          }
        }
        if(s> -1200)row.faces.push(...row.faces.splice(0,streamCount))
        row.trees.sort((a,b)=>b[1]-a[1])
        rows.push(row)
      }
      return {rows,forests,sky}
    }
    // Account for the intervening ridgeline before painting tiny light
    // sprites. A beam must not leak through an antialiased triangle edge.
    function visibleOverBend(x,s,h){
      if(f.s>=-900)return true
      for(let y=f.s+50;y< -300;y+=50){
        const t=(y-f.s)/(s-f.s)
        const ridge=Landing.riverTerrain(y,f.x+t*(x-f.x))
        if(ridge>0 && ridge+18>eye+t*(h-eye))return false
      }
      return true
    }
    function drawRiver(pilotHeight){
      bend??=buildBend()
      const span=reach*1.6,yaw=f.yaw*D
      c.fillStyle=gradient(-.32*focal,.01*focal,[[0,'#37729a'],[.45,'#85b6c7'],[.83,'#ffcf92'],[1,'#f9b478']])
      c.fillRect(-span,-span,span*2,span)
      const sun=Math.tan(-.18-yaw)*focal
      glow(sun,-.115*focal,.33*focal,'#ffd8a6be','#ffb27600')
      circle(sun,-.115*focal,.024*focal,'#fff4c8')
      c.fillStyle=gradient(0,.22*focal,[[0,'#6e7560'],[1,'#797349']])
      c.fillRect(-span,0,2*span,span)
      c.drawImage(bend.sky,(-2.7-yaw)*focal,-.215*focal,5.4*focal,.265*focal)
      // The mill and apron sit on the east side, away from the floodplain.
      // Break up the grass around the clearing without introducing false
      // aiming points or drawing a sharp boundary at the runway threshold.
      const rnd=random(7235)
      for(let i=0;i<150;i++){
        const s=rnd()*3850-700
        const x=(rnd()-.5)*710
        const l=30+rnd()*95
        const w=3+rnd()*20
        if(s>f.s-50 && Math.abs(x)>R)poly([[x,s],[x+w,s+2],[x+w,s+l],[x+4,s+l+7]],rnd()<.5?'#ddb16b1a':'#3936221a')
      }
      if(visibleOverBend(0,0,0))drawStrip()
      for(let j=2;j>=0;j--){
        const s=1080+105*j
        poly([[170,s,0],[260,s,0],[260,s,24],[215,s,34],[170,s,24]],'#d2ba8c')
        rect(150,s-5,130,5,'#3a4144')
        poly([[179,s,0],[250,s,0],[250,s,20],[179,s,20]],'#484c54')
        for(const x of [170,260])poly([[x,s,24],[215,s,34],[215,s+80,34],[x,s+80,24]],x===170?'#ae4b2e':'#7c3428')
      }
      // Draw fixtures in the runway plane before the valley walls, never
      // on top of the intervening terrain. Each bank reveals them naturally.
      if(visibleOverBend(lightBar.units[1].x, lightBar.s, lightBar.h))approachSlopeLights(pilotHeight)
      const sock=Airfield.windsock(f.env,f.time,reduced.matches)
      if(sock && visibleOverBend(sock.x,sock.s,sock.height))windsock(sock)
      for(const {s,faces,trees,ripples,stones} of bend.rows){
        if(s<f.s-660)break
        if(s>f.s+5100)continue
        for(const [p,tint,overlap=.56] of faces)poly(p,tint,tint,overlap)
        if(s<f.s+1750)for(const [x,y,r] of stones){
          const [u,v,k,z]=project(x,y)
          if(z<2 || Math.abs(u)>width*.76)continue
          const w=r*k
          shape([[u-w,v],[u-w*.25,v-w*.78],[u+w*.53,v-w*.45],[u+w,v]],'#544e41')
          shape([[u-w,v],[u-w*.25,v-w*.78],[u+w*.53,v-w*.45]],'#c2ae89')
        }
        if(s<f.s+2500)for(const [x,y,d,color] of ripples)rect(x-d*.5,y,d,.8,color)
        for(const [x,z,h,size,tint] of trees){
          const [u,v,k,depth]=project(x,z,h)
          if(depth<8 || Math.abs(u)>width*.72+size*k*.32 || v-size*k>reach*.73)continue
          const high=size*k
          if(high>8){
            c.fillStyle=h<20?'#161e264c':'#101c263d'
            c.beginPath();c.ellipse(u+high*.1,v,high*.29,high*.065,.08,0,PI*2);c.fill()
          }
          const w=high*(tint<4?.72:.52)
          c.drawImage(bend.forests[tint],u-w*.5,v-high,w,high)
        }
      }
      c.fillStyle=gradient(-focal*.14,focal*.092,[[0,'#ffd2a200'],[.52,'#fcd9b843'],[1,'#ffb86200']])
      c.fillRect(-span,-focal*.14,2*span,.232*focal)
    }

    let turnoff
    function drawStrip(){
      const {apron,line,s,start,end}=turnoff
      poly(apron,f.env.riverBend?'#78766b':'#938270')
      rect(R,s-.4,line[1][0]-R,.8,'#e3b759b5')
      pavement(c,f,project,poly,paintLayout,{eye,focal,ca,sa,cp,sp})
      for(let z=45;z<L;z+=180){
        lamp(-R-2,z,white,.65)
        if(z<start || z>end)lamp(R+2,z,white,.65)
      }
      for(let x=-R;x<=R;x+=R/5)lamp(x,0,green,.86)
    }
    function approachSlopeLights(eyeElevation) {
      const {s,h,units}=lightBar
      const signals=Airfield.signal(lightBar,f.x,f.s,eyeElevation)
      if(!signals.length)return
      c.save()
      for(let i=0;i<units.length;i++){
        const {x}=units[i], {white,intensity}=signals[i]
        const [u,v,k,depth]=project(x,s,h)
        if(depth<1 || Math.abs(u)>reach+8 || v>reach+8)continue
        // Keep the boxes on the ground as the airplane leaves the beams.
        if(k>.56){
          rect(x-2,s-1,4,4,'#343d49')
          poly([[x-1.5,s,.35],[x+1.5,s,.35],[x+1.5,s,1.65],[x-1.5,s,1.65]],'#20232c')
          poly([[x-1.5,s,1.65],[x+1.5,s,1.65],[x+1.5,s+2,1.65],[x-1.5,s+2,1.65]],'#a29a92')
        }
        if(!intensity)continue
        // Bright cores must remain individually readable on small screens.
        const r=Math.min(8*k,clamp(1.8+.87*k,1.8,4.4))
        c.globalAlpha=intensity
        const color='rgb(255,'+Math.round(33+222*white)+','+Math.round(29+226*white)+')'
        glow(u,v,r*3.1,white>.5?'#fff6dca8':'#ff2400ca','#ff552200')
        circle(u,v,r+.65,'#301d29b8')
        circle(u,v,r,color)
        c.globalAlpha=1
      }
      c.restore()
    }
    function edgeMarkers(flight) {
      const s=Landing.projectedStation(flight)
      if (s===null) return
      // Project each tick on the ground outside the edge stripe. Keep it
      // legible at a distance and fade before idle or at either runway end.
      const clear=LandingWeather.belowCloud(f.env,eye)
      const fade=clamp(Math.min(clear,(f.h-runway.idleHeight)/6,s/60,(L-s)/120),0,1)
      if (!fade) return
      c.save()
      c.globalAlpha=fade*fade*(3-2*fade)
      c.lineCap='round'
      for (const side of [-1,1]) {
        const [x,y,k,z]=project(side*(R+2),s)
        if (z<1) continue
        // Leave space between the gold tick and the inboard PAPI box
        // even when the whole runway spans only a few pixels on a phone.
        const length=Math.min(22*k,clamp(13*k,10,22))
        const [u,v]=project(side*(R+2+length/k),s)
        const weight=clamp(2*k,2.2,3.4)
        line(x,y,u,v,'#0a111cb3',weight+2)
        line(x,y,u,v,'#ffcf59',weight)
      }
      c.restore()
    }
    return function render(flight, markers) {
      f=flight
      if(fieldEnv!==f.env) {
        fieldEnv=f.env
        R=fieldEnv.width/2
        L=fieldEnv.length
        night=fieldEnv.night
        mesa=fieldEnv.mesa
        paintLayout=Airfield.markings(fieldEnv.width,L,fieldEnv)
        turnoff=Airfield.turnoff(fieldEnv)
        lightBar=Airfield.papi(fieldEnv)
        if(fieldEnv.cloud)pineLamps=Airfield.pineLights(fieldEnv)
      }
      const w=canvas.clientWidth,h=canvas.clientHeight
      if (!w||!h) return
      const dpr=Math.min(window.devicePixelRatio||1,2)
      if (terrain!==f.env.ridges||w!==width||h!==height||canvas.width!==Math.round(w*dpr)) {
        terrain=f.env.ridges; width=w; height=h
        canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr)
        focal=f.env.riverBend?clamp(width*1.04,height*1.36,height*2.28):clamp(width*1.29,height*1.78,height*2.87)
        reach=Math.hypot(w*.5,h*.55)+.52*focal+4
        mountains=f.env.cloud?buildMountains(dpr):null
        if(night){
          if(!light)light=document.createElement('canvas').getContext('2d')
          light.canvas.width=canvas.width;light.canvas.height=canvas.height
          sky=gradient(-.42*focal,.36*focal,[[0,'#0b1426'],[.41,'#334661'],[.54,fogColor],[1,'#23314b']])
          beam=light.createRadialGradient(0,0,0,0,0,1)
          for(const [r,alpha] of [[0,1],[.16,.94],[.34,.59],[.56,.28],[.8,.067],[1,0]]){
            beam.addColorStop(r,'rgba(0,0,0,'+alpha+')')
          }
            }else if(f.env.storm){
          sky=gradient(-.19*focal,0,[[0,'#0d182c'],[.43,'#384765'],[.74,'#886074'],[1,'#f19a60']])
        }
      }
      if(night)visibility=LandingWeather.fogRange(f)
      const last=f.touches.at(-1)
      const age=last ? f.time-last.time : 0
      const bump=last ? -.8*Math.exp(-age*6)*Math.sin(age*20)*Math.min(1.8,last.sink/340) : 0
      // Subtle inertial lag, strut response and breathing of the airframe.
      const motion=reduced.matches?0:1
      const taxi=f.contact?Math.min(1,f.speed/90)*Math.sin(f.s*.38):0
      const nod=clamp(-f.pitchRate*.026-f.buffet*.011,-.62,.62)
      // The pilot view and exterior share the three-wheel reference. The
      // eye is slightly ahead of the mains and rises as the nose rotates.
      const body=(f.pitch-Landing.REST_PITCH)*D
      const bendLook=f.env.riverBend?clamp((-f.s-350)/1100,0,1)*.053:0
      const pitch=body+(motion*(bump+nod+taxi*.028))*D-bendLook
      cp=Math.cos(pitch); sp=Math.sin(pitch); ca=Math.cos(f.yaw*D); sa=Math.sin(f.yaw*D)
      const pilotHeight=(f.contact?f.axle:f.h)+5.25*Math.cos(body)*Math.cos(f.bank*D)+1.5*Math.sin(body)
      eye=pilotHeight+motion*clamp(f.buffet*.004,-.09,.09)
      // The pilot leans opposite the filtered side load, up to about two
      // inches and half a degree. Shift the eye along the aircraft's lateral
      // axis so nearby paint moves more than the distant runway and sky.
      const sideG=motion && f.mesaV2?clamp(f.sideG||0,-.5,.5):0
      if(sideG){
        const sway=-.36*sideG, right=sway*Math.cos(f.bank*D)
        f={...flight,x:f.x+right*ca,s:f.s-right*sa}
        eye-=sway*Math.sin(f.bank*D)
      }
      sunX= -(Math.min(.158,width*.244/focal) + f.yaw*D)*focal
      c.setTransform(dpr,0,0,dpr,0,0)
      c.save()
      c.translate(width*.5,height*.456)
      const roll=(-f.bank+motion*f.rollRate*.033+sideG)*D
      c.rotate(roll)
      c.translate(0,focal*Math.tan(pitch))
      if(f.env.grass){
        landscape()
        // Prepare the cached terrain on the ready screen. Skip hidden
        // ground while all sightlines through the deck are opaque.
        const steep=pitch< -2*D || Math.abs(roll)>5*D || Math.abs(f.yaw)>9 || height/focal>.4
        if(!f.env.cloud || !f.time || steep || eye<f.env.cloud.base+35){
          meadow(false)
          if(night)rockWall(false)
          pines(false,roll)
        }
        if(night){
          landingLights(dpr)
          if(f.env.wreck)for(const site of f.env.wreck.sites)wreckage(site)
          atmosphere(c,f,eye,{focal,ca,sa,cp,sp},reduced.matches)
          glow(0,.085*focal,.26*focal,'#ecdab123','#eedebb00')
          damagedLights(false)
        }
        if(f.env.storm){
          atmosphere(c,f,eye,{focal,ca,sa,cp,sp},reduced.matches)
          rainStreaks(dpr,roll,f.directStrike?LandingWeather.strikeLight(f.time-f.directStrike.time):0)
        }
      }else{
        if(f.env.engineOut)drawEngineField({f,c,poly,project,shape,line,gradient,circle,glow,focal,eye,width,height,reach,drawStrip})
        else if(f.env.riverBend)drawRiver(pilotHeight)
        else paved(flight,paintLayout,{view:f,eye,focal,ca,sa,cp,sp,width,height,reach,dpr,reduced:reduced.matches})
        // The mesa hides the runway and its lights from below the rim.
        if(!f.env.riverBend && (!mesa || eye>0)){
          if(!f.env.engineOut)approachSlopeLights(pilotHeight+Landing.surfaceHeight(f.env,f.s))
          windsock(Airfield.windsock(f.env,f.time,reduced.matches))
          if(mesa && !reduced.matches)tumbleweeds()
        }
      }
      if (markers && !night && (!mesa || eye>0) && (!f.env.riverBend || f.s> -1280)) edgeMarkers(flight)
      c.restore()
      const shade=gradient(0,h,[[0,'#07112091'],[.25,'#07091400'],[.65,'#050d1800'],[1,'#01051082']])
      c.fillStyle=shade;c.fillRect(0,0,w,h)
      if(f.directStrike && !reduced.matches && f.time>=f.directStrike.time){
        // The wing is just outside the windshield. Unlike a distant bolt,
        // the near arc crosses in front of the trees and the rain.
        const flash=f.directStrike, side=Math.sign(flash.bearing)
        const size=Math.min(w,h*1.9)
        LandingWeather.bolt(c,flash,f.time-flash.time,side>0?w+3:-3,h*.66,h*.82,
          clamp(size*.009,3.6,9),-side*.34*w/h,size*.57)
      }
    }
  }
  window.airport=airport
})()
