// Paved fields share the runway dimensions and paint polygons used in
// replay. The paving seams, repairs and rubber are fixed in runway coordinates.
window.LandingPavement = (()=>{
  'use strict'
  const {clamp}=Landing
  const valleyTurns=[350,1460,2860,4600].map(s=>({s,w:61,side:1}))
  valleyTurns.push({s:1460,w:61,side:-1})
  const mesaTurns=[260,3100].map(s=>({s,w:52,side:1}))
  const exits=mesa=>mesa?mesaTurns:valleyTurns
  function random(seed){
    return (lo=0,hi=1)=>lo+(hi-lo)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  }
  function layout(env){
    const {width,length,mesa,riverBend}=env
    const exit=Airfield.turnoff(env)
    const pick=random(exit?length:mesa?141:239), r=width/2
    const shoulders=[],turns=[],marks=[]
    // Leave the gravel open at the connecting taxiways.
    function shoulder(side,start,end) {
      const x=side*r, edge=side*(r+10)
      shoulders.push([[x,start],[edge,start],[edge,end],[x,end]])
      if(!mesa)return
      // More sand blows over the upwind shoulder. Keep the boundaries
      // wavy and irregular in runway coordinates all the way to the turn.
      const dust=random(783+side+start)
      for(let s=start;s<end;s+=160){
        const stop=Math.min(end,s+160)
        for(let k=0;k<3;k++){
          const pts=[[edge,s]]
          for(let z=s;;z=Math.min(z+6,stop)){
            const d=(1+Math.sin(z*.051)+.38*Math.sin(z*.247))*(side<0?1:.5)
            const drift=k*3+d*(k+1)+dust(1,3)
            pts.push([edge-side*drift,z])
            if(z===stop)break
          }
          pts.push([edge,stop])
          add(['#eeae6f38','#db945532','#e795541f'][k],pts)
        }
      }
    }
    function add(color,points){
      const s=points.map(p=>p[1])
      marks.push({color,points,start:Math.min(...s),end:Math.max(...s)})
    }
    // Slightly different paving passes, with a cold joint at the overlap.
    for(let x=-r;x<r;){
      const b=Math.min(r,x+pick(13,19))
      add(pick()<.5?'#2023370e':'#d4ccbe08',[[x,0],[b,0],[b,length],[x,length]])
      if(x>-r)add('#19182b4a',[[x,0],[x+.15,0],[x+.24,length],[x,length]])
      x=b
    }
    // Milled patches and narrow ribbons of bitumen sealing the seams.
    for(let s=pick(180,300);s<length;s+=pick(155,595)){
      const x=pick(-r,r-15), b=Math.min(r,x+pick(5,21)), a=s+pick(5,55)
      add(mesa?'#382d3038':'#171f332b',[[x,s],[b,s+.9],[b-.4,a],[x,a-.4]])
    }
    for(let s=mesa?195:480;s<length;s+=mesa?pick(106,285):pick(310,590)){
      let z=s
      const seam=[],end=pick(.2*r,r)
      for(let x=pick(-r,-.3*r);x<end;x+=pick(1.7,6)){
        z+=pick(-1.7,1.7)
        seam.push([x,z])
        if(pick()<.13)add('#302b3299',[[x,z],[x+1.2,z-4],[x-.5,z-9],[x+1.5,z-4],[x+.25,z]])
      }
      add(mesa?'#33292ea8':'#141b2d6b',seam.concat(seam.slice().reverse().map(([x,z])=>[x,z+pick(.11,.49)])))
    }
    if(exit){
      // A narrow gravel edge follows the mown verge. The two bands
      // overlap, so the surface frays into the grass instead of ending in
      // a tan rectangle. Stop both bands where the apron meets the strip.
      for(const side of [-1,1]){
        for(const [start,end] of side<0?[[0,length]]:[[0,exit.start],[exit.end,length]]){
          const x=side*r
          for(const span of [9,4]){
            const edge=[[x,start]]
            for(let z=start;z<end;z+=pick(5,18)){
              const w=span*(.7+.19*Math.cos(z*.055+side)+pick(-.11,.26))
              edge.push([x+side*w,z])
            }
            edge.push([x+side*span*.55,end],[x,end])
            add(riverBend?(span===9?'#a5987645':'#988d79a6'):(span===9?'#d7ae6966':'#a58b69b0'),edge)
          }
        }
      }
      // Light aircraft leave short, separate scuffs. Each pair shares a
      // track and direction, with a softer trace after the initial contact.
      for(let i=0;i<19;i++){
        const track=pick(3.5,5.4), center=pick(-4,4), drift=pick(-.85,.85)
        const station=env.aim+(pick()+pick()-.64)*340
        const len=pick(23,105)
        for(const sign of [-1,1]){
          const x=center+track*sign, s=station+pick(-14,14)
          const w=pick(.14,.31), point=(t,d)=>[x+drift*t+d*w,s+len*t]
          add('#1c1c241a',[point(0,0),point(.08,1),point(.44,.7),point(1,0),
            point(.38,-.53),point(.06,-1)])
          if(pick()<.7)add('#1918211d',[point(.01,0),point(.055,.73),point(.28,-.13),point(.085,-.57)])
        }
      }
      // Bend the taxi line out to the single apron. It stops clear of the
      // center stripe, just as on the longer paved runways.
      for(const sign of [-1,1]){
        const arc=radius=>Array.from({length:17},(_,i)=>{
          const a=i*Math.PI/32
          return [r-radius*Math.sin(a),exit.s+sign*(r-5-radius*Math.cos(a))]
        })
        turns.push(arc(r-4.6).concat(arc(r-5.4).reverse()))
      }
      return {turns,marks,exit,shoulders}
    }
    // Pairs of main tires leave a dark first contact and a longer, soft
    // trailing streak. Vary the track and drift together for each landing.
    for(let i=0;i<(mesa?40:78);i++){
      const track=pick(3.5,mesa?6:12), lateral=(pick()+pick()-1)*10
      const station=345+(pick()+pick())*525, drift=pick(-3.2,3.2)
      const len=pick(180,840), shade=pick()<.36?'#0a14232b':'#10162917'
      for(const sign of [-1,1]){
        const x=lateral+track*sign, s=station+pick(-28,28), w=pick(.28,1.45)
        add(shade,[[x,s],[x+w,s+5],[x+w*.75+drift*.32,s+len*.3],[x+drift,s+len],
          [x+drift*.32,s+len*.3]])
        add('#0d152314',[[x,s],[x+w,s],[x+w+drift*.1,s+len*.1],[x+drift*.1,s+len*.1]])
      }
    }
    // FAA AC 150/5340-1M §4.2.3.3. The yellow curve runs parallel to
    // the centerline for 200 ft with a clear gap of 3 ft between paints.
    function turn(s,sign,side){
      const radius=r-5
      function edge(d){
        const points=[]
        for(let i=0;i<=16;i++){
          const a=i*Math.PI/32
          points.push([side*(r-d*Math.sin(a)),s+sign*(radius-d*Math.cos(a))])
        }
        points.push([side*(r-d),s+sign*(radius+200)])
        return points
      }
      turns.push(edge(radius+.5).concat(edge(radius-.5).reverse()))
    }
    for(const side of [-1,1]){
      let start=0
      for(const exit of exits(mesa)){
        if(exit.side!==side)continue
        const {s,w}=exit
        shoulder(side,start,s)
        if(s<length-500)turn(s+w/2,1,side)
        if(s>500)turn(s+w/2,-1,side)
        start=s+w
      }
      shoulder(side,start,length)
    }
    return {shoulders,turns,marks}
  }

  // Tile fine aggregate and much broader bands of binder. Halve the texture
  // along the runway as the eye gets lower so grain can't strobe on rollout.
  const size=512
  function aggregate(){
    const pick=random(398)
    const grain=new Float32Array(size*size)
    for(const [cols,rows,contrast] of [[8,8,8],[64,16,10],[128,128,12],[512,512,30]]){
      const noise=new Float32Array(cols*rows)
      for(let k=0;k<noise.length;k++)noise[k]=pick(-contrast,contrast)
      for(let j=0;j<size;j++){
        const y=j*rows/size, a=Math.floor(y)*cols, b=(a+cols)%noise.length, t=y%1
        for(let i=0;i<size;i++){
          const x=i*cols/size, k=Math.floor(x), n=(k+1)%cols, u=x-k
          const v=noise[a+k]*(1-u)+noise[a+n]*u
          grain[j*size+i]+=v+(noise[b+k]*(1-u)+noise[b+n]*u-v)*t
        }
      }
    }
    const levels=[new Uint8Array(grain.length)]
    for(let k=0;k<grain.length;k++)levels[0][k]=Math.round(grain[k]+128)
    for(let h=size/2;h>=1;h/=2){
      const prev=levels.at(-1), next=new Uint8Array(h*size)
      for(let i=0;i<next.length;i++){
        const k=i+Math.floor(i/size)*size
        next[i]=(prev[k]+prev[k+size]+1)>>1
      }
      levels.push(next)
    }
    return levels
  }
  let levels
  function texture(){
    const tile=document.createElement('canvas').getContext('2d')
    const palette=new Uint8ClampedArray(256*4)
    for(let i=0;i<256;i++){
      const a=Math.abs(i-128)
      palette.set(i<128?[18,19,32,2.4*a]:[240,221,192,1.45*a],4*i)
    }
    const colors=new Uint32Array(palette.buffer)
    let frame,pixels
    return function draw(c,f,{eye,focal,ca,sa,cp,sp}){
      if(eye<=0 || ca<=0 || f.env.slope)return
      levels ||= aggregate()
      const inverse=c.getTransform().inverse()
      const w=c.canvas.width, h=c.canvas.height
      const left=inverse.e+Math.min(0,w*inverse.a)+Math.min(0,h*inverse.c)
      const right=inverse.e+Math.max(0,w*inverse.a)+Math.max(0,h*inverse.c)
      const bottom=inverse.f+Math.max(0,w*inverse.b)+Math.max(0,h*inverse.d)
      if(bottom<=0)return
      const scale=Math.min(1,960/(right-left),440/bottom)
      const cols=Math.ceil((right-left)*scale),rows=Math.ceil(bottom*scale)
      if(!frame || frame.width<cols || frame.height<rows){
        tile.canvas.width=Math.max(tile.canvas.width,128*Math.ceil(cols/128))
        tile.canvas.height=Math.max(tile.canvas.height,64*Math.ceil(rows/64))
        frame=tile.createImageData(tile.canvas.width,tile.canvas.height)
        pixels=new Uint32Array(frame.data.buffer)
      }
      // Invert the cockpit projection once per scanline, then advance in
      // uniform steps on the ground. The tile only spans visible pavement.
      const half=f.env.width/2+10, length=f.env.length
      let min=cols, max=0, first=rows, last=0
      for(let j=0;j<rows;j++){
        const depth=eye*focal*scale/((j+.5)*cp)
        const step=depth/(focal*scale)
        if(step>1)continue
        const along=(depth+eye*sp)/cp
        const x0=f.x+along*sa+(left*scale+.5)*step*ca
        const a=Math.max(0,Math.ceil((-half-x0)/(step*ca)))
        const b=Math.min(cols,Math.ceil((half-x0)/(step*ca)))
        if(a>=b)continue
        const s=f.s+along*ca-(left*scale+.5+a)*step*sa
        const ds=-step*sa
        if(Math.min(s,s+(b-a)*ds)>length || Math.max(s,s+(b-a)*ds)<0)continue
        const level=clamp(Math.floor(Math.log2(4*depth/((j+.5)*cp))),0,levels.length-1)
        const tex=levels[level], mask=(size>>level)-1, rate=4/(1<<level)
        const offset=j*frame.width, gain=Math.min(1,(1-step)*1.6)
        let x=(x0+a*step*ca)*8,z=s*rate
        for(let i=a;i<b;i++,x+=step*ca*8,z+=ds*rate){
          if(z<0 || z>=length*rate)continue
          const k=Math.floor(x), n=Math.floor(z), u=x-k, v=z-n
          const l=k&(size-1), r=(k+1)&(size-1), p=(n&mask)*size, q=((n+1)&mask)*size
          const t=tex[p+l]*(1-u)+tex[p+r]*u
          const value=t+(tex[q+l]*(1-u)+tex[q+r]*u-t)*v
          pixels[offset+i]=colors[Math.round(128+(value-128)*gain)]
        }
        min=Math.min(min,a); max=Math.max(max,b)
        first=Math.min(first,j); last=j+1
      }
      if(max<=min)return
      tile.putImageData(frame,0,0,min,first,max-min,last-first)
      c.drawImage(tile.canvas,min,first,max-min,last-first,left+min/scale,first/scale,(max-min)/scale,(last-first)/scale)
      pixels.fill(0,first*frame.width,last*frame.width)
    }
  }

  function create(){
    const grain=texture()
    let field,details
    return function draw(c,f,project,poly,paintLayout,camera){
      const {width,length,mesa}=f.env, r=width/2
      if(field!==f.env){field=f.env;details=layout(field)}
      const {exit}=details, river=f.env.riverBend
      for(const pts of details.shoulders)poly(pts,mesa?'#786354':'#373d4b')
      const light=c.createLinearGradient(0,0,0,camera.focal*.24)
      const hues=river?['#8a9091','#545e66','#444c55']:exit?['#a19683','#746d65','#585455']:
        mesa?['#a39381','#84796e','#726763']:['#806f74','#535463','#414654']
      light.addColorStop(0,hues[0])
      light.addColorStop(.37,hues[1])
      light.addColorStop(1,hues[2])
      poly([[-r,0],[r,0],[r,length],[-r,length]],light)
      for(const pts of details.turns)poly(pts,exit?'#e3b759b5':mesa?'#dfaa50':'#edae4f')
      for(const {kind,points} of paintLayout){
        const fresh=kind==='threshold'||kind==='number'
        if(exit)poly(points,kind==='edge'?'#ebe6c999':fresh?'#fff8ddcf':'#faf0d6be')
        else poly(points,mesa?(fresh?'#f1dfc4':'#e4d4c0'):(fresh?'#ffefd9':'#e8ded6'))
      }
      const alpha=c.globalAlpha
      for(const {color,points,start,end} of details.marks){
        if(end<f.s-50 || start>f.s+2100)continue
        c.globalAlpha=alpha*Math.min(1,(f.s+2100-start)/500)
        poly(points,color)
      }
      c.globalAlpha=alpha
      grain(c,f,camera)
    }
  }
  return {create,exits}
})()
