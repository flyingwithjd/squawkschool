// A small replay-only rigid body solver. Coordinates are feet in the runway
// frame, with +x down the runway, +y up, +z to the right. Masses, friction
// and failure loads are game tuning, not aircraft engineering data.
const LandingImpact=(()=>{
  'use strict'
  const {clamp,surfaceHeight,downslope,rockLimit,groundVelocity,REST_PITCH}=typeof module!=='undefined'?require('./flight.js'):globalThis.Landing
  const D=Math.PI/180, hz=50, dt=1/(2*hz)
  const vec=(x=0,y=0,z=0)=>({x,y,z})
  const sub=(a,b)=>vec(a.x-b.x,a.y-b.y,a.z-b.z)
  const add=(a,b,k=1)=>vec(a.x+k*b.x,a.y+k*b.y,a.z+k*b.z)
  const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z
  const cross=(a,b)=>vec(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x)
  const length=a=>Math.sqrt(dot(a,a))
  const scale=(a,k)=>vec(k*a.x,k*a.y,k*a.z)
  const unit=a=>scale(a,1/(length(a)||1))
  const xyz=[vec(1),vec(0,1),vec(0,0,1)]
  function rotate(b,r){
    return vec(b.i.x*r.x+b.j.x*r.y+b.k.x*r.z,
      b.i.y*r.x+b.j.y*r.y+b.k.y*r.z,b.i.z*r.x+b.j.z*r.y+b.k.z*r.z)
  }
  function attitude(p){
    const pitch=(p.pitch-REST_PITCH)*D, roll=p.bank*D, yaw=p.yaw*D
    const cp=Math.cos(pitch),sp=Math.sin(pitch),cb=Math.cos(roll),sb=Math.sin(roll)
    const cy=Math.cos(yaw),sy=Math.sin(yaw)
    return {i:vec(cp*cy,sp,cp*sy),j:vec(-sp*cb*cy-sb*sy,cp*cb,-sp*cb*sy+sb*cy),
      k:vec(sp*sb*cy-cb*sy,-cp*sb,sp*sb*sy+cb*cy)}
  }
  // Apply a world-space torque using the body's own principal axes.
  function inverseInertia(b,r){
    const x=dot(b.i,r)*b.invI.x,y=dot(b.j,r)*b.invI.y,z=dot(b.k,r)*b.invI.z
    return vec(b.i.x*x+b.j.x*y+b.k.x*z,b.i.y*x+b.j.y*y+b.k.y*z,b.i.z*x+b.j.z*y+b.k.z*z)
  }
  function kick(b,r,n,j){
    b.v=add(b.v,n,j*b.invMass)
    b.w=add(b.w,inverseInertia(b,cross(r,n)),j)
  }
  function resistance(b,r,n){
    const torque=cross(r,n)
    return b.invMass+dot(torque,inverseInertia(b,torque))
  }
  function along(b,r,n){
    return dot(b.v,n)+dot(b.w,cross(r,n))
  }
  // Positive impulse separates A from B. The stationary runway has infinite mass.
  function impulse(a,b,r,s,n,target,min,max){
    const diff=target-along(a,r,n)+(b?along(b,s,n):0)
    if(diff<=0 && min===0)return 0
    const j=clamp(diff/(resistance(a,r,n)+(b?resistance(b,s,n):0)),min,max)
    kick(a,r,n,j)
    if(b)kick(b,s,n,-j)
    return j
  }
  function advance(b){
    // Semi-implicit Euler with a short fixed step. Rebuild an orthonormal
    // basis after each turn to avoid stretching the wireframe.
    b.v.y-=32.174*dt
    b.v=scale(b.v,1/(1+dt*b.drag*length(b.v)))
    b.pos=add(b.pos,b.v,dt)
    const rate=length(b.w)
    b.w=scale(b.w,Math.min(1,21/(rate||1))/(1+dt*(.35+.07*rate)))
    b.i=unit(add(b.i,cross(b.w,b.i),dt))
    b.k=unit(cross(b.i,add(b.j,cross(b.w,b.j),dt)))
    b.j=cross(b.k,b.i)
    b.bend+=Math.min(b.yield-b.bend,dt*5)
  }
  // Use support points from the actual wire geometry. Sample once in a
  // set of directions instead of hitting the full model on every substep.
  function support(parts,center){
    const result=[],seen=new Set()
    const directions=[]
    for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)
      if(x||y||z)directions.push(vec(x,y,z))
    for(const {pts,buckle} of parts){
      for(const n of directions){
        let best=-Infinity,index=0
        for(let i=0;i<pts.length;i+=3){
          const value=n.x*pts[i]+n.y*pts[i+1]+n.z*pts[i+2]
          if(value>best){best=value;index=i}
        }
        const q=vec(pts[index],pts[index+1],pts[index+2])
        const code=Math.round(q.x*16)*1000000+Math.round(q.y*16)*1000+Math.round(q.z*16)
        if(seen.has(code))continue
        seen.add(code)
        result.push({r:sub(q,center),fold:vec(buckle[index],buckle[index+1],buckle[index+2])})
      }
    }
    return result
  }
  // Small overlapping spheres approximate the bulky parts for secondary
  // collisions. Long wings use a chain along the spar, not a giant ball.
  function proxies(group,center){
    const shapes=[]
    const ball=(x,y,z,r)=>shapes.push({offset:sub(vec(x,y,z),center),r})
    for(const part of group){
      switch(part.name){
        case 'fuselage':
          if(part.body!=='tail')for(const x of [-3,0,3])ball(x,4.06,0,1.98)
          if(part.body==='tail'||part.pts.some((x,i)=>i%3===0&&x< -10))
            for(const x of [-8,-11,-14])ball(x,4.4,0,x===-8?1.34:.88)
          break
        case 'cowling':ball(6.46,3.62,0,1.48);break
        case 'wing':
          for(let z=3;z<18;z+=2.7)ball(.3,6.85,z*(part.body==='wingL'?-1:part.body==='wingR'?1:Math.sign(part.pts[2]||part.pts[5])),.69)
          break
        case 'gearLeft':ball(0,.64,-4.1,.57);break
        case 'gearRight':ball(0,.64,4.1,.57);break
        case 'gearNose':ball(5.42,.64,0,.57);break
        case 'propeller':ball(8.85,4.12,0,.48);break
        case 'struts':
          if(part.body!=='cabin')ball(center.x,center.y,center.z,.22)
          break
      }
    }
    return shapes
  }
  const mass={cabin:1050,engine:342,tail:158,wingL:176,wingR:176,braceL:13,braceR:13,
    gearLeft:53,gearRight:53,gearNose:39,prop:35}
  function body(key,parts,f,p,frames,axes){
    const group=parts.filter(part=>part.body===key)
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
    for(const {pts} of group)for(let i=0;i<pts.length;i++){
      const j=i%3
      lo[j]=Math.min(lo[j],pts[i]);hi[j]=Math.max(hi[j],pts[i])
    }
    const center=key==='cabin'?vec(.32,4.05,0):vec(...lo.map((u,i)=>(u+hi[i])/2))
    const size=hi.map((u,i)=>(u-lo[i])**2)
    // Weight the cabin more heavily than the long, thin parts attached to it.
    const cabin=key==='cabin', invMass=1/(mass[key]+(cabin?(f.env.weight-2300)*.65:0))
    const inertia=j=>invMass*12/Math.max(3,(size[(j+1)%3]+size[(j+2)%3])*(cabin ? .45 : 1))
    const invI=vec(inertia(0),inertia(1),inertia(2))
    const pos=rotate(axes,center)
    let w=add(scale(axes.i,(f.rollRate||0)*D),vec(-Math.sin(p.yaw*D),0,Math.cos(p.yaw*D)),(f.pitchRate||0)*D)
    const vertical=f.contact ? f.suspensionRate??-f.contact.sink/60 : f.vz
    const velocity=groundVelocity(f)
    const v=add(vec(velocity.s,vertical+(p.s>0?velocity.s*f.env.slope:0),velocity.x),cross(w,pos))
    if(key==='prop')w=add(w,axes.i,17)
    const feet=[]
    for(const {name} of group){
      if(name==='gearNose')feet.push([5.42,0,0,1.35,.83])
      if(name==='gearLeft'||name==='gearRight')feet.push([0,0,name==='gearLeft'?-4.1:4.1,1.4,.83])
    }
    if(!feet.length){
      const wing=key.startsWith('wing')
      feet.push([center.x,center.y,center.z,wing?1.57:Math.min(4,(hi[0]-lo[0])*.42),
        wing?7:Math.min(2,(hi[2]-lo[2])*.42)])
    }
    return {key,center,...axes,pos,w,v,invMass,invI,group,feet,bend:0,yield:0,
      drag:cabin ? .0017 : key==='engine' ? .0021 : key.startsWith('wing') ? .0026 : .0029,
      supports:support(group,center),spheres:proxies(group,center),track:new Float32Array((frames+1)*13)}
  }

  // Multiple anchors keep the mount rigid until a load pulls a connection
  // apart. A surviving anchor acts as a hinge. No part has a release time.
  function mounts(bodies){
    const joints=[]
    function link(aKey,bKey,x,y,z,limit){
      const a=bodies.get(aKey),b=bodies.get(bKey)||bodies.get('cabin')
      if(!a||a===b)return
      const point=vec(x,y,z)
      joints.push({a,b,ra:sub(point,a.center),rb:sub(point,b.center),limit,broken:false})
    }
    for(const sign of [-1,1]){
      const wing=sign===1?'wingR':'wingL',brace=sign===1?'braceR':'braceL'
      link(wing,'cabin',1.83,6.8,1.8*sign,2350)
      link(wing,'cabin',-1.5,6.64,1.8*sign,1070)
      link(brace,wing,1.72,6.6,8.5*sign,466)
      link(brace,'cabin',3,2.48,1.79*sign,298)
      link('tail','cabin',-6.5,4.26,sign*1.32,2910)
      link('engine','cabin',4.83,3.55,sign*1.45,3700)
      link(sign===1?'gearRight':'gearLeft','cabin',.08,2.27,sign*1.63,320)
    }
    link('engine','cabin',4.83,5,0,1440)
    link('tail','cabin',-6.5,5.78,0,980)
    link('gearNose','engine',5.17,2.74,0,228)
    link('prop','engine',8.55,4.12,0,452)
    return joints
  }
  function constrain(joint,time){
    const {a,b,r,s,bias,limit}=joint
    for(const n of xyz){
      const j=impulse(a,b,r,s,n,dot(bias,n),-limit,limit)
      joint.load+=Math.abs(j)
      if(joint.load>=limit){
        joint.broken=time
        a.yield=Math.max(a.yield,.56)
        b.yield=Math.max(b.yield,.28)
        return
      }
    }
  }
  function collide(hit){
    const {a,b,r,s,n}=hit
    const j=impulse(a,b,r,s,n,hit.target,0,Infinity)
    if(!j)return
    const va=add(a.v,cross(a.w,r))
    const v=b?sub(va,add(b.v,cross(b.w,s))):va
    const tangent=add(v,n,-dot(v,n))
    const speed=length(tangent)
    if(speed>.01){
      const friction=j*(b ? .34 : hit.loose ? .29 : hit.tire ? .53 : .78)
      impulse(a,b,r,s,scale(tangent,1/speed),0,-friction,friction)
    }
    hit.load+=j
    if(hit.peak && hit.load>hit.peak.force){
      hit.peak.force=hit.load
      hit.peak.point=add(a.pos,r)
      hit.peak.speed=speed
      hit.peak.tire=hit.tire
    }
  }
  function pairs(all,contacts){
    for(let i=0;i<all.length;i++){
      const a=all[i]
      for(let j=0;j<i;j++){
        const b=all[j]
        if(Math.abs(a.pos.x-b.pos.x)>36 || Math.abs(a.pos.z-b.pos.z)>36)continue
        let best=0,point,normal
        for(const u of a.spheres)for(const v of b.spheres){
          const x=u.p.x-v.p.x,y=u.p.y-v.p.y,z=u.p.z-v.p.z
          const d2=x*x+y*y+z*z, radii=u.r+v.r
          if(d2>=radii*radii || d2<1e-8)continue
          const depth=radii-Math.sqrt(d2)
          if(depth<=best)continue
          best=depth;normal=scale(vec(x,y,z),1/Math.sqrt(d2))
          point=add(u.p,normal,.5*depth-u.r)
        }
        if(best){
          const r=sub(point,a.pos),s=sub(point,b.pos)
          const close=along(b,s,normal)-along(a,r,normal)
          contacts.push({a,b,r,s,n:normal,load:0,target:Math.min(7,best*.16/dt+Math.max(0,close)*.13)})
        }
      }
    }
  }
  function simulate(f,p,event,parts){
    const frames=Math.round(event.duration*hz),axes=attitude(p)
    const bodies=new Map()
    for(const {body:key} of parts)if(!bodies.has(key))bodies.set(key,body(key,parts,f,p,frames,axes))
    const all=[...bodies.values()],joints=mounts(bodies)
    const cliff=f.env.cliff
    const height=cliff ? (x,z=0)=>downslope(p.s+x,p.x+z)-p.h :
      x=>surfaceHeight(f.env,p.s+x)-surfaceHeight(f.env,p.s)-p.h
    const up=unit(vec(-f.env.slope,1,0))
    const origin=bodies.get('cabin'),start=origin.pos
    const obstacle=f.treeHit || f.rockHit
    const follow=new Float32Array((frames+1)*3),marks=[],bursts=[]
    function store(frame){
      const offset=sub(origin.pos,start)
      // A strike above the runway needs a vertical camera track as the
      // cabin falls. Stop tracking vertically when it reaches the ground.
      if(!f.departure)offset.y=obstacle || f.lightningHit ? Math.max(height(offset.x,offset.z),offset.y) : 0
      follow.set([offset.x,offset.y,offset.z],3*frame)
      for(const a of all){
        const {i,j,k,track,bend}=a, pos=sub(sub(a.pos,offset),rotate(a,a.center))
        // Correct the drawn envelope against the runway as well as the
        // cheaper collision samples. A bent blade still rests on its tip.
        let depth=0
        if(frame)for(const {pts,buckle} of a.group){
          for(let n=0;n<pts.length;n+=3){
            const u=pts[n]+bend*buckle[n],v=pts[n+1]+bend*buckle[n+1],w=pts[n+2]+bend*buckle[n+2]
            const x=pos.x+i.x*u+j.x*v+k.x*w
            const z=pos.z+i.z*u+j.z*v+k.z*w
            const h=height(x+offset.x,z+offset.z)-offset.y-(pos.y+i.y*u+j.y*v+k.y*w)
            depth=Math.max(depth,h)
          }
        }
        track.set([i.x,j.x,k.x,i.y,j.y,k.y,i.z,j.z,k.z,pos.x,pos.y+depth,pos.z,bend],13*frame)
      }
    }
    store(0)
    // A wheel caught on the lip decelerates at its contact patch. The
    // off-center force pitches or rolls the attached airplane through the
    // mounts. The existing break loads govern how far damage spreads.
    if(f.snag){
      const {key,shock}=f.snag
      const a=bodies.get({nose:'gearNose',left:'gearLeft',right:'gearRight'}[key])
      const wheel=vec(key==='nose'?5.42:0,0,key==='nose'?0:key==='left'?-4.1:4.1)
      const r=sub(rotate(axes,wheel),a.pos)
      const n=unit(vec(-1,.24,0))
      const j=clamp(shock/22,.42,1)*Math.max(0,-along(a,r,n))/a.invMass
      kick(a,r,n,j)
      a.yield=1
      // The tire and axle drag the frame down at the mount before release.
      const arm=sub(rotate(axes,vec(wheel.x,2.27,wheel.z*.4)),origin.pos)
      // The strut shears before the entire wheel impulse can reach the
      // fuselage. The remaining pull acts at the attachment, not the hub.
      kick(origin,arm,unit(vec(-1,-.23,0)),Math.min(j*.46,1550))
    }
    // Branches load the point of contact. The trunk cylinders can then
    // catch any parts that continue through the canopy.
    const trunks=[]
    if(obstacle){
      const hit=obstacle
      const gear={nose:'gearNose',left:'gearLeft',right:'gearRight'}
      const key=gear[hit.part] || (hit.part==='wing'?(hit.side<0?'wingL':'wingR'):
        hit.part==='tail'?'tail':hit.along>4.8?'engine':'cabin')
      const a=bodies.get(key)
      const point=rotate(axes,vec(hit.along,hit.y,hit.span))
      const r=sub(point,a.pos)
      const n=f.rockHit?unit(vec(-.44,.14,1)):unit(vec(-1,0,-.25*hit.side))
      impulse(a,null,r,null,n,0,0,Infinity)
      a.yield=1
    }
    if(obstacle || f.lightningHit){
      for(const tree of f.env.trees){
        const x=tree.s-p.s
        if(x> -65 && x<600)trunks.push({x,z:tree.x-p.x,top:height(x)+tree.h})
      }
    }
    for(let step=1;step<=frames*2;step++){
      const contacts=[]
      for(const a of all){
        advance(a)
        for(const sphere of a.spheres)sphere.p=add(a.pos,rotate(a,sphere.offset))
        const peak=a.peak={force:0}
        let worst=0
        for(const vertex of a.supports){
          const r=rotate(a,add(vertex.r,vertex.fold,a.bend))
          const x=a.pos.x+r.x, z=a.pos.z+r.z
          let depth=height(x,z)-a.pos.y-r.y
          if(depth<-.012)continue
          let n=p.s+x>0?up:xyz[1]
          if(cliff && p.x+z>9.8){
            // Resolve against the normal of the rock at each contact.
            // Parts beyond the edge can tumble while others still slide.
            n=unit(vec(height(x-.2,z)-height(x+.2,z),.4,height(x,z-.2)-height(x,z+.2)))
            depth*=n.y
          }
          const incoming=-along(a,r,n)
          const tire=(a.key.startsWith('gear') && a.bend<.5 || a.key==='cabin') && vertex.r.y+a.center.y<1
          const bounce=incoming>3?incoming*(tire ? .27 : .145):0
          worst=Math.max(worst,depth*n.y)
          const loose=f.departure && p.x+z>5
          contacts.push({a,r,n,peak,tire,loose,load:0,target:Math.min(13,bounce+Math.max(0,depth-.04)*.06/dt)})
        }
        a.pos.y+=worst*.8
      }
      if(f.rockHit)for(const a of all){
        for(const {p:q,r} of a.spheres){
          const s=p.s+q.x,h=q.y+p.h
          const limit=rockLimit(f.env.wall,s,h), depth=limit-(q.z+p.x-r)
          if(depth<=0)continue
          const next=rockLimit(f.env.wall,s+1,h)
          const below=rockLimit(f.env.wall,s,h-1)
          const n=unit(vec(Number.isFinite(next)?limit-next:0,below-limit,1))
          contacts.push({a,r:add(sub(q,a.pos),n,-r),n,load:0,target:Math.min(9,depth*.14/dt)})
        }
      }
      if(trunks.length)for(const a of all){
        for(const tree of trunks){
          if(Math.abs(tree.x-a.pos.x)>20 || Math.abs(tree.z-a.pos.z)>20)continue
          for(const sphere of a.spheres){
            const {p:q,r}=sphere
            if(q.y>tree.top)continue
            const dx=q.x-tree.x, dz=q.z-tree.z
            const dist=Math.hypot(dx,dz), depth=.6+r-dist
            if(depth<=0 || !dist)continue
            const n=vec(dx/dist,0,dz/dist)
            contacts.push({a,r:add(sub(q,a.pos),n,-r),n,load:0,target:Math.min(7,depth*.14/dt)})
          }
        }
      }
      pairs(all,contacts)
      for(const link of joints){
        if(link.broken)continue
        const {a,b}=link
        link.r=rotate(a,link.ra);link.s=rotate(b,link.rb)
        const error=sub(add(b.pos,link.s),add(a.pos,link.r))
        link.bias=scale(error,.2/dt)
        link.load=0
      }
      for(let pass=0;pass<4;pass++){
        for(const contact of contacts)collide(contact)
        for(const link of joints)if(!link.broken)constrain(link,step*dt)
      }
      for(const a of all){
        const hit=a.peak, load=hit.force*a.invMass
        if(!load)continue
        a.yield=Math.max(a.yield,clamp((load-2.5)/11,0,1))
        a.w=scale(a.w,1/(1+.046*load))
        const time=step*dt
        if(hit.speed>4 && load>.045){
          const last=a.last
          if(last && time-last.time<.055 && length(sub(last.point,hit.point))<3)
            marks.push({from:last.point,to:hit.point,time})
          a.last={point:hit.point,time}
          if(!hit.tire && load>1.25 && time-(a.lastSpark??-1)>.11 && bursts.length<22){
            bursts.push({time,point:hit.point,v:a.v,load})
            a.lastSpark=time
          }
        }else a.last=null
      }
      if(step%2===0)store(step/2)
    }
    const breaks=joints.filter(j=>j.broken).map(({a,b,ra,broken})=>({
      a:a.key,b:b.key,time:broken,anchor:add(a.center,ra)
    }))
    return {frames,hz,bodies,follow,marks,bursts,breaks}
  }
  return {simulate}
})()
if(typeof module!=='undefined')module.exports=LandingImpact
