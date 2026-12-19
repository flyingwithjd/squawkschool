// Fly along both High Mesa flanks. Switching the basin floor color
// must change the view beyond the spurs, never the rock faces.
import assert from 'node:assert/strict'
import { diagramTest } from './viz-driver.mjs'

await diagramTest(async ({p})=>{
  await p.goto(new URL('landing/intermediate/',process.env.BASE||'http://127.0.0.1:8765/').href)
  await p.locator('#fly').waitFor()
  const samples=await p.evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.style='display:block;width:1000px;height:500px'
    document.body.replaceChildren(canvas)
    const draw=window.airport(canvas),ctx=canvas.getContext('2d')
    const f=Landing.initial('final',Landing.practice('medium'))
    Object.assign(f,{h:29.75,bank:0,pitch:Landing.REST_PITCH,yaw:0,rollRate:0,pitchRate:0})
    const fill=ctx.fillRect
    function frame(color){
      ctx.fillRect=function(x,y,w,h){
        if(y===0 && w===2*h){
          this.fillStyle=color
          this.fillRect=fill
        }
        fill.call(this,x,y,w,h)
      }
      draw(f,false)
      return ctx.getImageData(0,0,canvas.width,canvas.height).data
    }
    const result=[]
    for(const [x,start] of [[-500,-140],[750,-610]]){
      f.x=x
      for(const s of [start,start+24]){
        f.s=s
        const a=frame('#00ff00'),b=frame('#ff00ff')
        const contrast=(u,v)=>{
          let sum=0
          for(let j=v-3;j<=v+3;j++)for(let i=u-3;i<=u+3;i++){
            const k=4*(j*canvas.width+i)
            sum+=Math.abs(a[k]-b[k])
          }
          return sum/49
        }
        // Look straight ahead at a rock point 25 feet below the lip.
        // At level pitch the eye is 35 feet above the runway datum.
        let hit=s
        while(hit<s+800 && Landing.relief(f.env,hit,x)< -25)hit++
        const y=Math.round(canvas.height*.456+canvas.width*1.29*60/(hit-s))
        result.push({x,s,face:contrast(canvas.width/2,y),basin:contrast(x<0?65:935,y)})
      }
    }
    return result
  })
  for(const q of samples){
    assert.ok(q.basin>20,'Basin color missing '+JSON.stringify(q))
    assert.ok(q.face<1,'Basin visible through cliff '+JSON.stringify(q))
  }

  // The airframe can hit a wall without recording a wheel touchdown.
  // Keep the approach in view both before and after the worker finishes.
  await p.emulateMedia({reducedMotion:'no-preference'})
  for(const pull of [-.16,-1]){
    const result=await p.evaluate(async pull=>{
      const f=Landing.initial('final',Landing.practice('medium')),history=[]
      while(!f.ended && f.time<60){
        Landing.advance(f,{pull,turn:0},Landing.dt)
        LandingReplay.record(history,f)
      }
      if(f.reason!=='Canyon impact')throw Error(f.reason||'No canyon strike')
      const panel=document.createElement('div')
      document.body.replaceChildren(panel)
      let stop
      const ready=new Promise(resolve=>{
        stop=LandingReplay.open(f,history,panel,LandingDamage.assess(f),resolve)
      })
      stop.pause()
      const lead=()=>f.time-panel.querySelector('input').valueAsNumber
      const initial=lead()
      await ready
      const loaded=lead()
      // After the initial pullback the cinematic shot stays wide through breakup.
      const seek=panel.querySelector('.seek input')
      const ctx=panel.querySelector('.film canvas').getContext('2d')
      const scales=[f.time+1.5,Number(seek.max)].map(time=>{
        seek.valueAsNumber=time
        seek.dispatchEvent(new Event('input'))
        return ctx.getTransform().a
      })
      stop()
      return {wheels:f.impacts.length,initial,loaded,scales}
    },pull)
    assert.equal(result.wheels,pull===-1?1:0)
    assert.ok(Math.abs(result.initial-3.5)<.001,'Canyon replay lead-in '+result.initial)
    assert.equal(result.loaded,result.initial)
    const [wide,end]=result.scales
    assert.ok(wide>0 && end<=wide*1.01,'Unexpected cabin zoom '+result.scales)
  }
},{widths:'1366'})
