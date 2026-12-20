// A side load moves the pilot's eye. Nearby paint should move more than
// distant paint, and a centered load should restore the original view.
import assert from 'node:assert/strict'
import {diagramTest} from './viz-driver.mjs'

await diagramTest(async ({p})=>{
  await p.goto(new URL('landing/intermediate/',process.env.BASE||'http://127.0.0.1:8765/').href)
  await p.locator('#fly').waitFor()
  for(const reducedMotion of ['no-preference','reduce'])for(const course of ['easy','medium','river','engine','hard','impossible']){
    await p.emulateMedia({reducedMotion})
    const [left,center,right,limit,legacy,reset]=await p.evaluate(course=>{
      const canvas=document.createElement('canvas')
      canvas.style.cssText='position:fixed;inset:0;width:840px;height:300px'
      document.body.append(canvas)
      const ctx=canvas.getContext('2d',{willReadFrequently:true}),draw=window.airport(canvas)
      const f=Landing.initial('flare',Landing.practice(course,83),true)
      Object.assign(f,{x:0,s:310,h:0,yaw:0,pitch:Landing.REST_PITCH,bank:0})
      function stripe(y){
        const row=ctx.getImageData(canvas.width/2-50,canvas.height*y,100,1).data
        const light=Array.from({length:100},(_,i)=>row[4*i]+row[4*i+1]+row[4*i+2])
        const cutoff=(Math.min(...light)+Math.max(...light))/2
        return (light.findIndex(v=>v>cutoff)+light.findLastIndex(v=>v>cutoff))/2
      }
      function frame(sideG,mesaV2=f.mesaV2){
        draw(Object.freeze({...f,sideG,mesaV2}),false)
        // Grass and broken concrete have no continuous stripe to track.
        if(course==='medium')return [stripe(.63),stripe(.925)]
        const pixels=ctx.getImageData(0,canvas.height*.78,canvas.width,5).data
        return pixels.reduce((hash,v)=>Math.imul(hash^v,16777619),2166136261)
      }
      frame(0) // Warm up terrain caches before comparing frames.
      const result=[frame(-.5),frame(0),frame(.5),frame(2),frame(.5,false),frame(0)]
      canvas.remove()
      return result
    },course)
    assert.deepEqual(legacy,center,course)
    assert.deepEqual(reset,center)
    assert.deepEqual(limit,right)
    if(reducedMotion==='reduce'){
      assert.deepEqual(left,center,course)
      assert.deepEqual(right,center)
    }else if(course!=='medium'){
      assert.notEqual(left,center,course)
      assert.notEqual(right,center,course)
      assert.notEqual(left,right,course)
    }else{
      assert.ok(left[1]<center[1] && right[1]>center[1],'paint should move with the side load')
      const near=right[1]-left[1],far=right[0]-left[0]
      assert.ok(far>0 && near>far && near<10,'small parallax in pixels '+[far,near])
    }
  }
},{widths:'1366'})
