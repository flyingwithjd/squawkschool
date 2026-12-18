// One continuous pattern of exposed rock, sand and pockets of sage.
// Plant placement and ground color sample the same underlying drainage.
const MesaSoil=(()=>{
  'use strict'
  const size=512
  let field
  function bake(random){
    const rng=random(97)
    const texture=new Float32Array(size*size)
    for(const [cols,rows,amplitude] of [[4,6,.65],[10,12,.47],[22,24,.31],[48,33,.21],[96,98,.18],[384,310,.16]]){
      const n=Float32Array.from({length:rows*cols},()=>rng()-.5)
      for(let j=0;j<size;j++){
        const v=j*rows/size,t=v%1,r=Math.floor(v)*cols,next=(r+cols)%n.length
        for(let i=0;i<size;i++){
          const u=i*cols/size,a=Math.floor(u),b=(a+1)%cols
          const c=n[r+a]+(n[r+b]-n[r+a])*(u-a)
          const d=n[next+a]+(n[next+b]-n[next+a])*(u-a)
          texture[j*size+i]+=(c+(d-c)*t)*amplitude
        }
      }
    }
    return texture
  }
  function create(random){
    field ||= bake(random)
    const sample=(x,s)=>field[((Math.floor(s*.4)&511)<<9)+(Math.floor(x*.4)&511)]
    const density=(x,s)=>Math.max(.03,Math.min(1,.46+1.86*sample(x,s)))
    const tile=document.createElement('canvas').getContext('2d')
    const w=tile.canvas.width=496,h=tile.canvas.height=244
    const frame=tile.createImageData(w,h)
    const pixels=new Uint32Array(frame.data.buffer)
    const ramp=new Uint8ClampedArray(256*4)
    for(let i=0;i<256;i++){
      const v=i-100
      ramp.set(v>0?[61,60,33,Math.min(147,v*1.22)]:[255,203,108,-v*.93],i*4)
    }
    const colors=new Uint32Array(ramp.buffer)
    function paint(c,f,{eye,focal,ca,sa,cp,sp},drop){
      const altitude=eye+drop
      if(altitude<1)return
      const inv=c.getTransform().inverse(),W=c.canvas.width,H=c.canvas.height
      const left=inv.e+Math.min(0,W*inv.a)+Math.min(0,H*inv.c)
      const right=inv.e+Math.max(0,W*inv.a)+Math.max(0,H*inv.c)
      const bottom=inv.f+Math.max(0,W*inv.b)+Math.max(0,H*inv.d)
      if(bottom<1)return
      const dx=(right-left)/w
      // Stand the far rows down before individual texels are subpixel.
      for(let j=0;j<h;j++){
        const depth=altitude*focal/((j+.5)*bottom/h*cp)
        const texels=depth/focal
        const along=(depth+altitude*sp)/cp
        let x=.4*(f.x+along*sa+texels*left*ca)
        let s=.4*(f.s+along*ca-texels*left*sa)
        const u=texels*dx*ca*.4,v=texels*dx*sa*.4
        const contrast=143/(1+depth*depth*.0000000625)/(1+.032*depth/(j+1))
        let k=j*w
        for(let i=0;i<w;i++){
          const n=field[((Math.floor(s)&511)<<9)+(Math.floor(x)&511)]
          const grain=field[((Math.floor(s*7)&511)<<9)+(Math.floor(x*7)&511)]
          pixels[k++]=colors[Math.max(0,Math.min(255,(100+contrast*(n+.47*grain))|0))]
          x+=u;s-=v
        }
      }
      tile.putImageData(frame,0,0)
      c.drawImage(tile.canvas,left,0,right-left,bottom)
    }
    return {density,paint}
  }
  return {create}
})()
