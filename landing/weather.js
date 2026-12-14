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
      if(age>=0 && age<1.5)return (1-Math.exp(-age*22))*Math.exp(-age*3.3)
    }
    return 0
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
  function paint(frame,f,eye,camera,reduced,ceiling=false){
    noise ||= turbulence()
    const {width,height,data}=frame, {ca,sa,cp,sp,inv}=camera
    const night=f.env.night
    const flash=lightning(f,reduced)
    const advect=f.x-(reduced || f.start==='flare'?0:f.time*f.env.cross*KNOT)
    const slices=ceiling?[]:layers(f,eye,advect)
    const gap=night?0:f.env.cloud.base-eye
    const below=ease(gap/21)
    // inv includes roll and the off-centre horizon. It maps one weather
    // pixel to the scenery's projected plane in units of focal length.
    let i=0
    for(let j=0;j<height;j++){
      let u=inv.e+(j+.5)*inv.c+.5*inv.a
      let v=inv.f+(j+.5)*inv.d+.5*inv.b
      for(let p=0;p<width;p++,u+=inv.a,v+=inv.b){
        const forward=1/cp+v*sp
        const depth=1/Math.max(.2,forward*ca-u*sa)
        const dx=(u*ca+forward*sa)*depth, dh=-v*cp*depth
        // Downward rays can see deeper fog past the crumbling right edge.
        const ground=dh<0?-eye/dh:Infinity
        const drop=night && ground<264?unit((f.x+dx*ground-rim(f.s+ground))/4):0
        let light=0, alpha=0
        for(let n=0;n<slices.length;n++){
          const layer=slices[n]
          const h=eye+dh*layer.d
          if(!night && dh<=0 && h<f.env.cloud.base-31)break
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
            const curl=reduced?0:24*a
            const body=ease((edge+12+curl)/24)
            opacity=layer.weight*body*(reduced?.9:unit(.81+a))
            brightness=70+ease((h-layer.base)/48)*65+82*a-below*12
          }
          const lit=opacity*(1-alpha)
          alpha+=lit
          light+=brightness*lit
        }
        // Beyond the near slices, intersect the same low deck in world
        // space. Feather the far edge into the sunset, keeping the ragged
        // underside visible above the trees through touchdown.
        if(ceiling && dh>-.04){
          const x=dx*410+advect*.064
          const y=dh*1540+f.s*.043+eye*.32
          const a=sample(x,y), b=sample(x*.43+150,y*.48+.012*f.s)
          alpha=ease((dh+.001+.032*a+.024*b)/.061)
          const dusk=1-ease((dh-.025)/.09)
          light=alpha*(52+29*b+37*a+18*dusk)
          if(below){
            const d=gap/Math.max(.012,dh)
            const u=advect+dx*d, v=f.s+d
            const near=1-ease((d-660)/2100)
            const billow=sample(u*.14,v*.14)+near*.42*sample(u*.53,v*.53)
            const edge=dh+.017*b+.014*a+.013*billow-.004
            const cover=below*ease(edge/.024)
            const shade=65+32*b+16*a+near*42*billow+23*(1-ease(edge/.065))
            light+=cover*(shade-light)
            alpha+=cover*(1-alpha)
          }
        }
        // The landing light scatters more in dense wisps. Distant sheet
        // lightning also lights the inside of the low clouds.
        const luminance=light/Math.max(alpha,.0001)
        const beam=night?unit(1-7*u*u-20*(v-.072)**2):0
        const value=luminance+flash*51+beam*13
        data[i++]=value+beam*9
        data[i++]=value+(night?19:12)-beam*3+flash*6
        data[i++]=value+(night?40:32)-beam*16+flash*19
        data[i++]=255*alpha
      }
    }
  }
  function renderer(){
    const pen=document.createElement('canvas').getContext('2d')
    let frame
    return (ctx,f,eye,camera,reduced,ceiling=false)=>{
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
  return {renderer,paint,cloudCover}
})()
if(typeof module!=='undefined')module.exports=LandingWeather
