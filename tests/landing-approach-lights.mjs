// Hold the camera still and track the bright white flash up the lake.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'

await diagramTest(async ({p,width})=>{
  await p.goto(new URL('landing/intro/',process.env.BASE||'http://127.0.0.1:8765/').href)
  await p.locator('#fly').waitFor()
  for(const reducedMotion of ['no-preference','reduce']){
    await p.emulateMedia({reducedMotion})
    const peaks=await p.evaluate(width=>{
      const canvas=document.createElement('canvas')
      const w=Math.min(width,1000),h=Math.round(w*.76)
      canvas.style.cssText='position:fixed;inset:0;width:'+w+'px;height:'+h+'px'
      document.body.append(canvas)
      const ctx=canvas.getContext('2d',{willReadFrequently:true}),draw=window.airport(canvas)
      const f=Landing.initial('final',Landing.practice('easy'))
      Object.assign(f,{x:0,h:128,pitch:Landing.REST_PITCH})
      function frame(time){
        f.time=time
        draw(f,false)
        return ctx.getImageData(w/2-6,0,12,h).data
      }
      const steady=frame(0)
      const result=[1,2,3,4,5,6,7,8,9,13,16].map(step=>{
        const pixels=frame(step/30)
        let peak=0,row=-1
        for(let y=Math.round(h*.57);y<h;y++){
          let gain=0
          for(let k=y*48+2;k<(y+1)*48;k+=4)gain+=pixels[k]-steady[k]
          if(gain>peak){peak=gain;row=y}
        }
        return peak>200?row:-1
      })
      canvas.remove()
      return result
    },width)
    if(reducedMotion==='reduce'){
      assert.ok(peaks.every(y=>y===-1),'reduced motion should leave the lights steady')
    }else{
      assert.ok(peaks.slice(0,9).every((y,i)=>y>0 && (!i || y<peaks[i-1])),
        'flashes should advance toward the runway '+peaks)
      assert.equal(peaks[9],-1,'leave a gap between sweeps')
      assert.equal(peaks[10],peaks[0],'repeat after half a second')
    }
  }
},{widths:'390,1366'})
