// Visual effects for the replay only. The grading and contact solver are
// independent of these game thresholds and never consume debris positions.
const LandingDamage=(()=>{
  'use strict'
  const {REST_PITCH,clamp,surfaceHeight,downslope,wingDrop}=typeof module!=='undefined'?require('./flight.js'):globalThis.Landing
  const solver=typeof module!=='undefined'?require('./impact.js'):LandingImpact
  function assess(f){
    if(f.lightningHit){
      if(!f.ended || !(f.treeHit || f.contact || f.reason==='Wing strike'))return null
      const label=f.treeHit?'Tree impact':'Ground impact'
      return {kind:'breakup',label,side:f.treeHit?.side || Math.sign(f.bank),time:f.time,duration:5.5}
    }
    if(f.departure)return {kind:'breakup',label:'Cliff descent',side:1,time:f.time,duration:7.5}
    if(f.snag){
      const {key,shock,speed}=f.snag
      const label={left:'Left main gear failure',right:'Right main gear failure',nose:'Nose gear failure'}[key]
      // Severe catches load the whole airframe. At lower energy only the
      // landing gear and, for a nose strike, the prop can come loose.
      const full=shock*speed>920
      return {kind:full?'breakup':key==='nose'?'nose':'gear',label,
        side:key==='left'?-1:1,time:f.time,duration:full?4.2:3}
    }
    if(f.treeHit || f.rockHit){
      const {side,part}=f.treeHit || f.rockHit
      const gear={nose:'Nosewheel strike',left:'Left main gear strike',right:'Right main gear strike'}
      const label=gear[part] || (part==='wing'?(side<0?'Left':'Right')+' wing strike':part==='tail'?'Tail strike':'Fuselage strike')
      return {kind:'breakup',label,side,time:f.time,duration:f.rockHit?5.8:4.4}
    }
    const hit=f.contact
    if(!f.ended || !f.reason || !hit)return null
    const side=f.bank<0?-1:1, impact=hit.time===f.time
    const event=(kind,label,duration)=>({kind,label,side,time:f.time,duration})
    if(impact && (hit.sink>1150 || hit.pitch<-10))return event('breakup','Airframe breakup',3.6)
    const strike=f.strike || f.reason
    if(strike==='Wing strike')return event('wing',side<0?'Left wing damage':'Right wing damage',3)
    if(strike==='Tail strike')return event('tail','Tail damage',3)
    if(!impact)return null
    if(hit.first.includes('nose') && (hit.sink>500 || hit.pitch<REST_PITCH-7))
      return event('nose','Nose gear collapse',2.6)
    if(hit.sink>900)return event('gear','Gear collapse',2.6)
    return null
  }

  // The wire model stores both wings in one group. Split by segment, then
  // cut the aft fuselage at an existing shell ring so its depth mask follows.
  function split(event,wires,shells){
    const full=event.kind==='breakup', tail=full || event.kind==='tail'
    const wing=side=>full || (event.kind==='wing' && event.side===side)
    const [tube,cowl,...rest]=shells
    const cutRow=26, stride=3*tube.steps, cut=Math.fround(tube.points[cutRow*stride]*.001)
    const parts=[], meshes=[]
    function add(name,gold,body,pts){
      if(!pts.length)return
      parts.push({name,gold,body,pts:new Float32Array(pts),coords:new Float32Array(pts.length)})
    }
    for(const {name,gold,coords:v} of wires){
      if(['wing','flaps','ailerons','struts','pitot'].includes(name)){
        const left=[],right=[]
        for(let i=0;i<v.length;i+=6){
          const list=v[i+2]+v[i+5]<0?left:right
          list.push(v[i],v[i+1],v[i+2],v[i+3],v[i+4],v[i+5])
        }
        const key=name==='struts'?'brace':'wing'
        add(name,gold,wing(-1)?key+'L':'cabin',left)
        add(name,gold,wing(1)?key+'R':'cabin',right)
      }else if(name==='fuselage' && tail){
        const fore=[],aft=[]
        for(let i=0;i<v.length;i+=6){
          const [x,y,z,u,w,r]=v.subarray(i,i+6)
          const first=x<cut?aft:fore, last=u<cut?aft:fore
          first.push(x,y,z)
          if(first!==last){
            const k=(cut-x)/(u-x), b=y+k*(w-y), c=z+k*(r-z)
            first.push(cut,b,c)
            last.push(cut,b,c)
          }
          last.push(u,w,r)
        }
        for(let i=0;i<stride;i+=3){
          const j=cutRow*stride+i,k=cutRow*stride+(i+3)%stride
          for(const dst of [fore,aft])dst.push(cut,tube.points[j+1]*.001,tube.points[j+2]*.001,
            cut,tube.points[k+1]*.001,tube.points[k+2]*.001)
        }
        add(name,gold,'cabin',fore)
        add(name,gold,'tail',aft)
      }else{
        let body='cabin'
        if(tail && ['fin','hstab','rudder','elevator','trimtab'].includes(name))body='tail'
        if(full && name==='cowling')body='engine'
        if((full || event.kind==='nose') && name==='propeller')body='prop'
        if(name.startsWith('gear') && (full || event.kind==='gear' ||
          (event.kind==='nose' && name==='gearNose')))body=name
        add(name,gold,body,v)
      }
    }
    function mesh(src,body,name){
      meshes.push({...src,body,name,xyz:new Float32Array(src.points.length)})
    }
    if(tail){
      mesh({...tube,rows:cutRow+1,points:tube.points.slice(0,(cutRow+1)*stride)},'cabin')
      mesh({...tube,rows:tube.rows-cutRow,points:tube.points.slice(cutRow*stride)},'tail')
    }else mesh(tube,'cabin')
    mesh(cowl,full?'engine':'cabin','cowling')
    // Shell order in skyhawk.js is starboard pair, port pair, fin, stabilizer.
    rest.forEach((m,i)=>mesh(m,i<2?(wing(1)?'wingR':'cabin'):
      i<4?(wing(-1)?'wingL':'cabin'):(tail?'tail':'cabin')))
    return {parts,meshes}
  }

  // Plastic deformation at the failure points. A load from the solver
  // drives both the wire and the corresponding hidden-surface mask.
  function buckle(part,event,p){
    const pts=part.pts||part.points,unit=part.pts?1:.001
    const delta=new Float32Array(pts.length),key=part.body
    const severity=event.kind==='breakup'?1:.74
    const phase=p.yaw*.33+p.bank*.14+p.pitch*.2
    for(let n=0;n<pts.length;n+=3){
      const x=pts[n]*unit,y=pts[n+1]*unit,z=pts[n+2]*unit
      const ripple=Math.sin(3.5*y+2.4*z+phase)*.21+Math.cos(3*z-2*y)*.12
      const side=key==='wingL'||z<0?-1:1
      let dx=0,dy=0,dz=0
      if(key==='prop'){
        const r=Math.hypot(y-4.12,z)
        const d=Math.max(0,r-.95)**1.55
        dx=-d*(.44+.12*side)
        dy=-(y-4.12)*.096*d;dz=-z*.096*d
      }else if(key==='engine' || (part.name==='cowling' && event.kind==='nose')){
        const crumple=clamp((x-4.8)/3.6,0,1)
        dx=(-1.7+ripple*2)*crumple
        dy=crumple*(.52+ripple);dz=crumple*(event.side*.39+ripple)
      }else if(key.startsWith('wing')){
        const tip=clamp((Math.abs(z)-13.7)/4.35,0,1)
        const edge=clamp((3.8-Math.abs(z))/2.6,0,1)
        const hit=event.side===(key==='wingL'?-1:1)?1:.25
        // Buckle at the spar and crease near the tip instead of curving
        // the entire wing uniformly.
        const kink=Math.max(0,1-Math.abs(Math.abs(z)-13.7)/1.65)
        dx=(-1.44*tip+.49*kink)*hit+edge*ripple
        dy=((2.44+.79*Math.cos(phase+x))*tip-.56*kink)*hit+edge*(ripple-.82)
        dz=side*(edge*(.93+ripple*1.65)-1.76*tip*hit)
      }else if(key.startsWith('brace')){
        dx=-1.12*Math.sin(Math.PI*clamp((y-2.4)/4.3,0,1))
      }else if(key.startsWith('gear')){
        const root=clamp((y-.48)/1.86,0,1)
        dx=.65*root;dy=-.84*root;dz=.32*root*side
      }else if(key==='cabin'||key==='tail'){
        const tear=event.kind==='breakup'||event.kind==='tail'
        if(tear){
          const edge=Math.max(0,1-Math.abs(x+6.498)/2.8)
          dx=edge*(key==='tail'?-1:1)*(.34+ripple*2.3)
          dy=edge*(-.44+ripple);dz=-z*edge*.17
        }
        if(event.kind==='breakup'){
          const crush=clamp((x-1.9)/3,0,1)
          dx+=crush*(-1.18+ripple);dy+=crush*(3.9-y)*.32
          dz+=crush*(.47*event.side+ripple)
        }
      }
      delta[n]=dx*severity;delta[n+1]=dy*severity;delta[n+2]=dz*severity
    }
    part.buckle=delta
  }
  // Use actual wire vertices on both sides of a failed mount. Stretched
  // edges part as the gap opens, leaving short bent ends on the panels.
  function tornEdges(bodies,breaks){
    function nearest(key,anchor){
      let closest=Infinity,point
      for(const {pts,buckle} of bodies.get(key).group){
        for(let i=0;i<pts.length;i+=3){
          const x=pts[i]-anchor.x,y=pts[i+1]-anchor.y,z=pts[i+2]-anchor.z
          const d=x*x+y*y+z*z
          if(d<closest){
            closest=d
            point={m:bodies.get(key).m,raw:pts.subarray(i,i+3),d:buckle.subarray(i,i+3)}
          }
        }
      }
      return point
    }
    function vertex({m,raw,d}){
      const x=raw[0]+d[0]*m[12],y=raw[1]+d[1]*m[12],z=raw[2]+d[2]*m[12]
      return [m[0]*x+m[1]*y+m[2]*z+m[9],m[3]*x+m[4]*y+m[5]*z+m[10],m[6]*x+m[7]*y+m[8]*z+m[11]]
    }
    const torn=breaks.filter(e=>e.a==='tail'||e.a==='engine'||e.a.startsWith('wing'))
      .map(({a,b,time,anchor})=>({ends:[nearest(a,anchor),nearest(b,anchor)],time}))
    return function draw(c,t,scale,project,ground){
      const q=[]
      function stroke(x,y,z,move){
        project(x,Math.max(y,ground(x,z)),z,q,0)
        if(move)c.moveTo(q[0],q[1])
        else c.lineTo(q[0],q[1])
      }
      c.beginPath()
      for(const {ends,time} of torn){
        if(time>=t)continue
        const points=ends.map(vertex)
        const gap=Math.hypot(points[0][0]-points[1][0],points[0][1]-points[1][1],points[0][2]-points[1][2])
        for(let i=0;i<2;i++){
          const [x,y,z]=points[i]
          if(x*x+y*y+z*z>60*60)continue
          const len=Math.min(gap*.7,(t-time)*12,1)
          const m=ends[i].m
          for(let j=0;j<3;j++){
            const k=(1.7+j*5.1+time*73+i)*1.31
            const u=.55*Math.sin(k),v=.45*Math.sin(k*4),w=.55*Math.cos(k)
            const drag=.48/Math.max(1,gap)
            const dx=len*(m[0]*u+m[1]*v+m[2]*w+drag*(points[1-i][0]-x))
            const dy=len*(m[3]*u+m[4]*v+m[5]*w+drag*(points[1-i][1]-y))
            const dz=len*(m[6]*u+m[7]*v+m[8]*w+drag*(points[1-i][2]-z))
            stroke(x,y,z,true)
            stroke(x+dx*.44,y+dy*.35+len*.18,z+dz*.39,false)
            stroke(x+dx,y+dy-len*.18,z+dz,false)
          }
        }
      }
      c.strokeStyle='#c5daf1a3';c.lineWidth=.95/scale;c.stroke()
    }
  }
  function prepare(f,p,event,wires,shells){
    const {parts,meshes}=split(event,wires,shells)
    const geometry=[...parts,...meshes]
    // Start contact with the same folded tip as the last airborne frame.
    // The shell is shared across flights, so deform a private copy.
    if(f.lightningHit)for(const part of geometry){
      if(!part.body.startsWith('wing'))continue
      const pts=part.pts || (part.points=part.points.slice())
      const unit=part.pts?1:.001
      for(let i=0;i<pts.length;i+=3){
        const drop=wingDrop(f.lightningHit,p.time,pts[i]*unit,pts[i+2]*unit)/unit
        pts[i+1]-=drop
        pts[i+2]-=Math.sign(pts[i+2])*.21*drop
      }
    }
    for(const part of geometry)buckle(part,event,p)
    const {bodies,hz,frames,follow,marks,bursts,breaks}=solver.simulate(f,p,event,parts)
    let camera,forward,lateral,base
    for(const body of bodies.values())body.m=new Float64Array(13)
    const drawEdges=tornEdges(bodies,breaks)
    for(const part of geometry){
      const {m}=bodies.get(part.body),d=part.buckle
      part.project=(x,y,z,out,i)=>{
        x+=d[i]*m[12];y+=d[i+1]*m[12];z+=d[i+2]*m[12]
        camera(m[0]*x+m[1]*y+m[2]*z+m[9],
          m[3]*x+m[4]*y+m[5]*z+m[10],m[6]*x+m[7]*y+m[8]*z+m[11],out,i)
      }
    }
    function frame(time,project){
      camera=project
      const index=clamp(time*hz,0,frames),n=Math.min(frames-1,Math.floor(index))
      const k=index-n
      for(const {m,track} of bodies.values()){
        for(let j=0;j<13;j++){
          const a=13*n+j
          m[j]=track[a]+(track[a+13]-track[a])*k
        }
      }
      // Geometry beyond the tracked scene can cross the camera plane.
      for(const part of geometry){
        const {m}=bodies.get(part.body)
        part.culled=m[9]*m[9]+m[10]*m[10]+m[11]*m[11]>65*65
      }
      const shift=i=>follow[3*n+i]*(1-k)+follow[3*n+3+i]*k
      forward=shift(0);base=shift(1);lateral=shift(2)
      return {...p,s:p.s+forward,x:p.x+lateral,
        h:p.h+base+surfaceHeight(f.env,p.s)-surfaceHeight(f.env,p.s+forward)}
    }
    const ground=(x,z)=>surfaceHeight(f.env,p.s+forward+x)-surfaceHeight(f.env,p.s)-p.h-base+
      (f.env.cliff?downslope(p.s+forward+x,p.x+lateral+z):0)
    function shadows(c,t,scale){
      const pos=[]
      // Scuff segments exist only where a sliding contact carried load.
      c.beginPath()
      for(const {from,to,time} of marks){
        if(time>t)break
        if(Math.abs(to.x-forward)>52 || Math.abs(to.z-lateral)>45)continue
        camera(from.x-forward,ground(from.x-forward,from.z-lateral),from.z-lateral,pos,0)
        c.moveTo(pos[0],pos[1])
        camera(to.x-forward,ground(to.x-forward,to.z-lateral),to.z-lateral,pos,0)
        c.lineTo(pos[0],pos[1])
      }
      c.strokeStyle='#040b1580';c.lineWidth=.21+1/scale;c.stroke()
      c.fillStyle='#03091660';c.beginPath()
      for(const {m,feet} of bodies.values()){
        for(const [cx,cy,cz,rx,rz] of feet){
          const x=m[0]*cx+m[1]*cy+m[2]*cz+m[9],z=m[6]*cx+m[7]*cy+m[8]*cz+m[11]
          if(x*x+z*z>60*60)continue
          for(let j=0;j<16;j++){
            const a=j*Math.PI/8,u=rx*Math.cos(a),v=rz*Math.sin(a)
            const X=x+m[0]*u+m[2]*v,Z=z+m[6]*u+m[8]*v
            camera(X,ground(X,Z),Z,pos,0)
            if(j)c.lineTo(pos[0],pos[1])
            else c.moveTo(pos[0],pos[1])
          }
          c.closePath()
        }
      }
      c.fill()
    }
    function sparks(c,t,scale){
      drawEdges(c,t,scale,camera,ground)
      const a=[],b=[]
      c.lineWidth=1.3/scale
      for(const {time,point,v,load} of bursts){
        const age=t-time
        if(age<0 || age>.57 || Math.abs(point.x-forward)>50 || Math.abs(point.z-lateral)>40)continue
        for(let j=0;j<Math.min(18,4+load);j++){
          const launch=2+(j*7+time*47)%8
          const dx=v.x*(.3+.53*Math.abs(Math.sin(31*time+j))),dz=v.z+Math.cos(j*3.7+time)*10
          if(age>launch/16.1)continue
          function spark(s,out){
            camera(point.x-forward+dx*s,point.y-base+s*(launch-16.1*s),point.z-lateral+dz*s,out,0)
          }
          spark(age,a);spark(Math.max(0,age-.021),b)
          c.globalAlpha=1-age*16.1/launch
          c.strokeStyle=j%3?'#ffc254':'#fff4c8'
          c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()
        }
      }
      c.globalAlpha=1
    }
    return {parts,meshes,frame,shadows,sparks,breaks}
  }
  return {assess,prepare}
})()
if(typeof module!=='undefined')module.exports=LandingDamage
