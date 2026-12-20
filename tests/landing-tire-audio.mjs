// Render identical seeded mixes offline with and without the High Mesa
// tire model. Their difference isolates the scrub from normal road noise.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
const {chromium,webkit}=createRequire(import.meta.url)('playwright-core')
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined)
})
try{
  const p=await browser.newPage()
  for(const file of ['fields','flight','audio']){
    await p.addScriptTag({path:fileURLToPath(new URL('../landing/'+file+'.js',import.meta.url))})
  }
  const levels=await p.evaluate(async()=>{
    const rate=48000
    async function render(enabled){
      let seed=1
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      const ctx=new OfflineAudioContext(1,rate*3,rate)
      const mix=createLandingAudio(ctx)
      let f=Landing.initial('final',Landing.practice('medium'),true)
      f.mesaV2=enabled
      f.idle=true
      for(let i=0;i<180;i++){
        const t=i/60
        if(i===144)f=Landing.initial('final',Landing.practice('easy'))
        f.time=t
        if(i===12 || i===36){
          f.contact={scrub:i===12?.3:-2.5,time:t}
          f.impacts.push(f.contact)
        }
        if(i===72)f.tireScrub=.75
        if(i===96)f.contact=null
        if(i===108 || i===150)f.contact={scrub:5,time:t}
        mix.update(f,i<120 || i>=132,t)
      }
      return (await ctx.startRendering()).getChannelData(0)
    }
    const base=await render(false),test=await render(true)
    function rms(start,end){
      let sum=0
      for(let i=Math.round(rate*start);i<Math.round(rate*end);i++)sum+=(base[i]-test[i])**2
      return Math.sqrt(sum/((end-start)*rate))
    }
    return {straight:rms(.25,.5),chirp:rms(.63,.74),quiet:rms(1.09,1.18),
      skid:rms(1.38,1.55),unloaded:rms(1.72,1.78),muted:rms(2.12,2.18),
      resumed:rms(2.31,2.39),nextCourse:rms(2.6,2.9)}
  })
  for(const key of ['straight','quiet','unloaded','muted','nextCourse'])assert.ok(levels[key]<.0003,key)
  assert.ok(levels.chirp>.002 && levels.skid>levels.chirp && levels.resumed>.002)
  console.log('High Mesa touchdown chirp, sustained scrub, release, mute and restart passed')
}finally{await browser.close()}
