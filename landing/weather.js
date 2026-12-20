// Atmosphere for the two forest approaches. Use the camera rays from the
// scenery pass, but work at a much coarser resolution than the runway.
const LandingWeather = (() => {
  'use strict'
  const {KNOT,rim}=typeof module!=='undefined'?require('./flight.js'):globalThis.Landing
  const unit=x=>Math.max(0,Math.min(1,x))
  const ease=x=>{x=unit(x);return x*x*(3-2*x)}
  let noise
  function turbulence(){
    const field=new Float32Array(256*256)
    let seed=318
    for(let r=4;r<=128;r*=2){
      const values=Float32Array.from({length:r*r},()=>{
        seed=Math.imul(1664525,seed)+1013904223>>>0
        return (seed/4294967296-.5)*Math.pow(4/r,.6)
      })
      const at=(x,y)=>values[(y%r)*r+x%r]
      for(let y=0;y<256;y++)for(let x=0;x<256;x++){
        const u=x*r/256,v=y*r/256,i=Math.floor(u),j=Math.floor(v)
        const a=ease(u-i), b=ease(v-j)
        const top=at(i,j)*(1-a)+at(i+1,j)*a, low=at(i,j+1)*(1-a)+at(i+1,j+1)*a
        field[y*256+x]+=top*(1-b)+low*b
      }
    }
    return field
  }
  function sample(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
    const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8
    return (noise[c+a]*(1-u)+noise[c+b]*u)*(1-v)+(noise[d+a]*(1-u)+noise[d+b]*u)*v
  }
  // Soft layers of scud can be interleaved with actual stands of trees.
  // Generate their density once. The camera only moves the billboards.
  function mistTile(){
    noise ||= turbulence()
    const pen=document.createElement('canvas').getContext('2d')
    const w=pen.canvas.width=256,h=pen.canvas.height=64
    const frame=pen.createImageData(w,h)
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const k=(j*w+i)*4,u=i/w,v=j/h
      const a=sample(i,1.6*j)+.4*sample(2.5*i,3*j)
      const body=ease(1-((u-.5)*2)**2-((v-.51)*2.25)**2+.84*a)
      const l=99+37*v+53*a
      frame.data[k]=l
      frame.data[k+1]=l+17
      frame.data[k+2]=l+38
      frame.data[k+3]=255*body*ease(Math.min(u,1-u,v,1-v)*7)
    }
    pen.putImageData(frame,0,0)
    return pen.canvas
  }
  const fogRange=({env,s})=>env.fog+17*Math.sin(.009*s)+12*Math.cos(.014*s+.8)
  const belowCloud=(env,eye)=>env.cloud?unit((env.cloud.base-eye)/14):1
  const travel=(f,reduced)=>reduced||f.start==='flare'?0:f.windTravel
  // The simulation stores airflow toward the right as positive. Report
  // the side it comes from, in runway coordinates, in both views.
  function windReading(knots){
    const speed=Math.round(Math.abs(knots))
    if(!speed)return {speed:'Calm',from:'',label:'Crosswind calm'}
    const side=knots>0?'left':'right'
    return {speed:speed+' kt',from:'From '+side,
      label:'Crosswind '+speed+(speed===1?' knot':' knots')+' from the '+side}
  }
  // Burst also includes lift and roll. Only draw wind-swept mist when
  // there is enough lateral flow to carry it across the flight path.
  function gust(f){
    if(f.start==='flare')return 0
    const speed=Math.abs(f.wind.cross)/KNOT
    // Subtract the changing baseline in wind(). Only the gust component
    // should pulse the meter as the plane leaves the sheltered turns.
    if(f.env.riverBend)return ease(f.wind.burst/2.5)
    if(f.env.mesa)return ease((speed-4.6)/3.2)*(.45+.55*unit(f.wind.burst/3))
    if(!f.env.grass)return 0
    return ease((speed-5.8)/4.6)*(.34+.66*unit(f.wind.burst/7))
  }
  function approachOpacity(f){
    if(f.s>=0 || f.contact || f.ended)return 0
    // At The Notch, wait for pavement contrast beyond the first faint lights.
    if(f.env.cliff)return ease((-f.s/fogRange(f)-1)/1.5)
    // On clear finals hand off to visual cues 300–100 ft before the threshold.
    // At Pine Hollow the runway markers emerge earlier, below the cloud base.
    const final=ease((-f.s-100)/200)
    return f.env.cloud?Math.min(final,1-ease(belowCloud(f.env,f.h+5.25))):final
  }
  // The deck extends across the field, including the rollout. Climbing
  // back into it obscures the runway again, even past the threshold.
  function cloudCover(f){
    if(!f.env.cloud)return 0
    const {base,top}=f.env.cloud
    const eye=f.h+5.25
    return ease((top+18-eye)/16)*ease((eye-base+11)/18)
  }
  function lightning(f,reduced){
    if(reduced || !f.env.storm)return 0
    for(const flash of f.env.storm){
      const age=f.time-flash.time
      if(age>=0 && age<1.5)return (1-Math.exp(-age*30))*Math.exp(-age*3.3)
    }
    return 0
  }
  // A seeded channel stays still throughout the discharge and on replay.
  // Draw the diffuse sheath first, then the thinner, hotter core.
  function strikeLight(age){
    return ease(age/.036)*(1-ease((age-.105)/.355))
  }
  function bolt(c,flash,age,x,y,height,width,lean,contactRadius=0){
    if(age<0 || age>.8)return
    let seed=flash.seed
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const trunk=new Path2D(),forks=new Path2D()
    trunk.moveTo(x,y)
    let drift=0
    for(let i=1;i<=32;i++){
      drift=.73*drift+(rand()-.5)*(contactRadius?.091:.046)
      const u=i/32
      const a=x+(lean*u+drift)*height, b=y-u*height
      trunk.lineTo(a,b)
      if(i<5 || i>28 || rand()>(contactRadius?.34:.2))continue
      forks.moveTo(a,b)
      const side=rand()<.5?-1:1
      for(let k=1;k<=7;k++)
        forks.lineTo(a+side*(k*.021+rand()*.024)*height,b+(k*.018+rand()*.026)*height)
    }
    c.save()
    c.lineJoin=c.lineCap='round'
    c.globalAlpha=contactRadius?strikeLight(age):Math.min(1,age*38)*Math.exp(-Math.max(0,age-.13)*5.1)
    if(contactRadius){
      // The arc terminates on the airplane. Add spill to the existing
      // surfaces around the contact, retaining detail away from the hit.
      c.globalCompositeOperation='lighter'
      const r=contactRadius
      const light=c.createRadialGradient(x,y,0,x,y,r)
      light.addColorStop(0,'#ffffff')
      light.addColorStop(.065,'#e8f9ffef')
      light.addColorStop(.24,'#80bcff9e')
      light.addColorStop(.58,'#597aff48')
      light.addColorStop(1,'#536eff00')
      c.fillStyle=light
      c.fillRect(x-r,y-r,2*r,2*r)
      c.beginPath()
      for(let i=0;i<19;i++){
        const angle=rand()*2*Math.PI,radius=r*(.025+rand()*.29)
        c.moveTo(x,y)
        c.lineTo(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius)
      }
      c.strokeStyle='#ceeaff91';c.lineWidth=width*.26;c.stroke()
    }
    const layers=contactRadius
      ? [[3.4,'#699dff5c',8],[1.8,'#9cddffae',3],[1,'#fff',.8]]
      : [[10,'#789aff22'],[4,'#95c6ff55'],[1,'#f2faff']]
    for(const [size,color,blur] of layers){
      if(contactRadius){
        c.shadowColor='#6198ff'
        c.shadowBlur=Math.min(88,blur*width*c.getTransform().a)
      }
      c.strokeStyle=color
      c.lineWidth=width*size
      c.stroke(trunk)
      c.lineWidth*=contactRadius?.29:.44
      c.stroke(forks)
    }
    c.restore()
  }
  // Sample at fixed stations along the flight path. As a wisp approaches,
  // its detail expands about the direction of travel, then fades before
  // passing the eye. There is no frame counter or moving screen texture.
  function layers(f,eye,x){
    const night=f.env.night, step=night?24:38, count=night?11:15
    const list=[]
    const first=Math.floor(f.s/step)+1
    for(let j=first;j<first+count;j++){
      const s=j*step, d=s-f.s
      const k=night?3.45:1.48
      const weight=ease((d-6)/step)*ease((count-d/step)*.32)
      const scale=k/(.82+.21*Math.sin(j*17))
      const base=night?0:f.env.cloud.base+6*Math.sin(s*.014)+3*Math.cos(s*.023)
      const top=night?0:f.env.cloud.top+5*Math.cos(s*.016)
      const density=night?.18/(1+.000096*d*d):.46
      list.push({d,weight:weight*density,base,top,
        x:x*scale+113*j,y:eye*scale*1.53+73*j,scale:d*scale})
    }
    return list
  }
  // The high storm front sits behind the ridges. From below, a second
  // layer at the actual cloud base sweeps overhead in runway coordinates.
  // Limit detail near the horizon, where one pixel spans hundreds of feet.
  function stormSky(data,i,dx,dh,advect,s,gap,flash){
    if(dh<-.08){data[i+3]=0;return}
    const x=dx*172+advect*.032, y=dh*346+s*.009
    const swell=sample(x,y), billow=sample(x*2.46+83,y*2.1+142)
    const curl=sample(x*6,y*4)
    const edge=dh-.056+.083*swell+.048*billow+.018*curl
    const low=ease((edge+.035)/.068)
    const glow=1/(1+29*(dx+.16)**2)
    const rim=(1-ease((edge+.017)/.075))*(.26+.74*glow)
    const breakLight=unit(1-low+.38*rim)*glow
    const depth=gap/Math.max(.035,dh)
    const near=ease(gap/28)*(1-ease((depth-480)/1820))
    let plume=0
    if(near){
      const u=(advect+dx*depth)*.166, v=(s+depth)*.166
      plume=near*(sample(u,v)+.33*sample(u*2.7,v*2.7))
    }
    const dark=45+42*swell+53*billow+26*curl+63*plume
    const light=dark+flash*54+19*rim
    const red=light+119*rim+breakLight*47
    const green=light+14+61*rim+breakLight*22+flash*6
    const blue=light+33+23*rim+flash*18
    if(low===1){
      data[i]=red;data[i+1]=green;data[i+2]=blue;data[i+3]=255
      return
    }
    // Wind-torn mist against the shoulders of the valley. Vertical
    // streaks shear to the left as the rain falls out of the squall.
    const rain=sample(2.8*x-140*dh,dh*43)+.32*sample(9*x-430*dh,y*.5)
    const ragged=sample(x*1.4,y*2.4)+.36*curl
    const band=dh+.036*ragged+.011*billow
    const mist=ease((band+.066)/.058)*(1-ease((band-.008)/.043))
    const sheet=ease((.075-dh)/.05)*ease((dh+.05)/.06)
    const veil=unit(.59*mist+sheet*(.38+.89*rain))
    const a=low+veil*(1-low)
    const tint=low/Math.max(.001,a)
    const bank=81+36*ragged+23*rain+flash*55
    data[i]=red*tint+(bank+56*glow)*(1-tint)
    data[i+1]=green*tint+(bank+21+19*glow)*(1-tint)
    data[i+2]=blue*tint+(bank+42)*(1-tint)
    data[i+3]=255*a
  }
  // A shallow veil of spray and torn fog in the near field. Sample
  // across the wind much more finely than along it to form streamers.
  function spindrift(x,h,s){
    const curl=sample(x*.67+82,h*1.5+s*.03)
    const u=x*2.15,v=(h+2.7*curl)*15+s*.025
    const strand=sample(u,v)+.58*sample(u*1.66+31,v*2.1)
    return ease((strand+.17)*1.54)*ease((curl+.44)*1.71)
  }
  function paint(frame,f,eye,camera,reduced,ceiling=false){
    noise ||= turbulence()
    const {width,height,data}=frame, {ca,sa,cp,sp,inv}=camera
    const night=f.env.night
    const flash=lightning(f,reduced)
    // Sampling a moving texture requires the inverse displacement.
    const advect=f.x-travel(f,reduced)
    const strength=ceiling || reduced?0:gust(f)
    const {base,top}=f.env.cloud||{}
    const gap=night?0:base-eye
    const below=ease(gap/25),above=night?0:ease((eye-top+12)/28)
    const slices=ceiling || below===1?[]:layers(f,eye,advect)
    let i=0
    for(let j=0;j<height;j++){
      let u=inv.e+(j+.5)*inv.c+.5*inv.a
      let v=inv.f+(j+.5)*inv.d+.5*inv.b
      for(let p=0;p<width;p++,u+=inv.a,v+=inv.b,i+=4){
        // One weather pixel in the scenery camera, including roll and pitch.
        const forward=1/cp+v*sp
        const depth=1/Math.max(.2,forward*ca-u*sa)
        const dx=(u*ca+forward*sa)*depth, dh=-v*cp*depth
        if(ceiling){
          stormSky(data,i,dx,dh,advect,f.s,gap,flash)
          continue
        }
        if(below===1 && !strength){data[i+3]=0;continue}
        const ground=dh<0?-eye/dh:Infinity
        const drop=night && ground<264?unit((f.x+dx*ground-rim(f.s+ground))/4):0
        let light=0, alpha=0
        for(let n=0;n<slices.length;n++){
          const layer=slices[n]
          const h=eye+dh*layer.d
          if(!night && dh<=0 && h<base-31)break
          if(h<0 && !drop)break
          if(!night && (h<layer.base-22 || h>layer.top+22))continue
          const a=reduced?0:sample(layer.x+dx*layer.scale,layer.y+dh*layer.scale*1.53)
          let opacity, brightness
          if(night){
            const mist=reduced?.39:ease(.28+1.58*a)
            opacity=layer.weight*mist*Math.max(drop,unit(h/4))
            brightness=reduced?135:78+mist*98
          }else{
            const edge=Math.min(h-layer.base,layer.top-h)
            const body=ease((edge+10+23*a)/24)
            opacity=layer.weight*body*unit(.86+a)
            brightness=69+ease((h-layer.base)/47)*72+104*a-below*18
          }
          const lit=opacity*(1-alpha)
          alpha+=lit
          light+=brightness*lit
          if(!night && alpha>.994)break
        }
        let warm=0
        if(!night && below<1){
          // The finite wisp samples alone cannot block shallow rays all
          // the way to the strip. Intersect the continuous deck too. A
          // full traversal is opaque, even if entry is miles away.
          const down=dh<0
          const thickness=unit((down?eye-base:top-eye)/(top-base))*(top-base)
          const path=thickness/Math.max(.002,Math.abs(dh))
          const air=ease((eye-base+10)/21)
          const body=ease(path/91)
          // A grazing ray meets the billows at the far side of the
          // valley. Soften that horizon rather than drawing a waterline.
          const bearing=dx+advect/1600
          const crest=dh>0 && above>0?
            .008+.039*sample(bearing*226+17,dh*491+f.s*.016)+.021*sample(bearing*635,dh*691):0
          const horizon=ease((.031+Math.max(0,crest)-dh)/.031)
          const veil=air*(body+(1-body)*above*horizon)
          const weight=(1-alpha)*veil
          if(weight>0){
            const u=dx*393+advect*.24, v=dh*719+f.s*.061
            const detail=sample(u,v)+.42*sample(2.6*u,2.6*v)
            light+=weight*(86+above*(37+95*detail))
            alpha+=weight
          }
          // Amber light grazes the cloud tops. Let the distant ceiling
          // take over behind nearby trees as the eye exits the base.
          warm=above*(1-ease((-dh-.012)/.17))/(1+31*(dx+.16)**2)
          if(below){light*=1-below;alpha*=1-below}
        }
        if(strength && ground>72){
          const h=eye+dh*72
          const wisp=spindrift(advect+dx*72,h,f.s)*strength*ease(h/6)
          // Keep the runway sightline clear even in the strongest gust.
          const edge=ease(Math.abs(dx)*4.6+Math.max(0,dh)*8)
          const a=wisp*(.045+(night?.36:.29)*edge)
          light=light*(1-a)+a*(night?184:186)
          alpha+=(1-alpha)*a
        }
        const beam=night?unit(1-7*u*u-20*(v-.072)**2):0
        const value=light/Math.max(alpha,.0001)+flash*51+beam*13
        data[i]=value+beam*9+71*warm
        data[i+1]=value+(night?19:12)-beam*3+flash*6+18*warm
        data[i+2]=value+(night?40:32)-beam*16+flash*19-24*warm
        data[i+3]=255*alpha
      }
    }
  }
  function renderer(){
    const pen=document.createElement('canvas').getContext('2d')
    let frame
    return (ctx,f,eye,camera,reduced,ceiling=false)=>{
      if(!ceiling && f.env.cloud && eye<=f.env.cloud.base-25 && (reduced || !gust(f)))return
      const {width:w,height:h}=ctx.canvas
      const scale=Math.min(1,206/w,Math.sqrt(18100/(w*h)))
      const width=Math.ceil(w*scale),height=Math.ceil(h*scale)
      if(!frame || frame.width!==width || frame.height!==height){
        pen.canvas.width=width;pen.canvas.height=height
        frame=pen.createImageData(width,height)
      }
      const inv=ctx.getTransform().inverse().scale(w/width,h/height)
      for(const key of ['a','b','c','d','e','f'])inv[key]/=camera.focal
      paint(frame,f,eye,{...camera,inv},reduced,ceiling)
      pen.putImageData(frame,0,0)
      ctx.save()
      ctx.setTransform(1,0,0,1,0,0)
      ctx.drawImage(pen.canvas,0,0,w,h)
      ctx.restore()
    }
  }
  return {renderer,paint,travel,gust,windReading,mistTile,fogRange,belowCloud,approachOpacity,cloudCover,bolt,strikeLight}
})()
if(typeof module!=='undefined')module.exports=LandingWeather
