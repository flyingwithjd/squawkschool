// Visual effects for the replay only. The grading and contact solver are
// independent of these game thresholds and never consume debris positions.
const LandingDamage=(()=>{
  'use strict'
  const {noseImpact,clamp,surfaceHeight,endPanel,panelPoint}=typeof module!=='undefined'?require('./flight.js'):globalThis.Landing
  const solver=typeof module!=='undefined'?require('./impact.js'):LandingImpact
  const sat=x=>clamp(x,0,1)
  function assess(f){
    if(f.env.riverBend && (f.reason==='Ridge strike'||f.reason==='Lake impact'))
      return {kind:'breakup',label:f.reason==='Lake impact'?'River impact':f.reason,
        side:Math.sign(f.x),time:f.time,duration:5.5}
    if(f.reason==='Canyon impact' || f.reason==='Lake impact')
      return {kind:'breakup',label:f.reason,side:Math.sign(f.x),time:f.time,duration:5.5}
    if(f.lightningHit){
      if(!f.ended || !(f.treeHit || f.contact || f.reason==='Wing strike'))return null
      const label=f.treeHit?'Tree impact':'Ground impact'
      return {kind:'breakup',label,side:f.treeHit?.side || Math.sign(f.bank),time:f.time,duration:5.5}
    }
    if(f.departure){
      const label=f.fracture?'Right wheel hit raised concrete':f.departure.end?'Overrun':'Cliff descent'
      return {kind:'breakup',label,side:1,time:f.time,duration:7.5}
    }
    if(f.treeHit || f.rockHit || f.wreckHit){
      const {side,part}=f.treeHit || f.rockHit || f.wreckHit
      const gear={nose:'Nosewheel strike',left:'Left main gear strike',right:'Right main gear strike'}
      const label=gear[part] || (part==='wing'?(side<0?'Left':'Right')+' wing strike':part==='tail'?'Tail strike':'Fuselage strike')
      return {kind:'breakup',label,side,time:f.time,duration:f.rockHit?5.8:4.4}
    }
    const hit=f.contact
    if(!f.ended || !f.reason || !hit)return null
    const side=f.bank<0?-1:1, impact=hit.time===f.time
    const event=(kind,label,duration)=>({kind,label,side,time:f.time,duration})
    if(impact && (hit.sink>1150 || hit.pitch<-10))return event('breakup','Severe impact',3.6)
    const strike=f.strike || f.reason
    if(strike==='Wing strike')return event('wing',side<0?'Left wing damage':'Right wing damage',3)
    if(strike==='Tail strike')return event('tail','Tail damage',3)
    if(!impact)return null
    if(noseImpact(hit))
      return event('nose','Nose gear collapse',2.6)
    if(hit.sink>900)return event('gear','Gear collapse',2.6)
    return null
  }

// Bind real wire vertices to braced sections once. Each sample interpolates
// the two adjacent frames. The same weights drive the depth mask.
function bind(g,x,y,z,ids,weights,i){
  const w=g.axis===0?x:g.axis===2?z:g.spin?(y-4.12)*g.c+z*g.s:y
  const u=g.axis===0?y:x,v=g.axis===2?y:g.spin?z*g.c-(y-4.12)*g.s:z
  const rings=g.rings
  let j=0
  while(j<rings.length-2&&(w-rings[j+1].w)*(rings[j+1].w-rings[j].w)>0)j++
  if(g.tire&&y<1.7)j=0
  const t=(w-rings[j].w)/(rings[j+1].w-rings[j].w)
  for(let k=0;k<2;k++){
    const r=rings[j+k],a=(u-r.u)/r.du,b=(v-r.v)/r.dv
    for(let n=0;n<4;n++){
      const m=i+k*4+n
      ids[m]=r.ids[n]*3
      weights[m]=(k?t:1-t)*.25*(1+(n&1?a:-a)+(n&2?b:-b))
    }
  }
}
function skin(net,wires,shells,exposed,ripped){
  const {cabin,boom,props,engine,fin,gear,stabs,wings,struts}=net
  const parts=[],meshes=[],all=[],cut=-6.498
  function add(g,part,mesh){
    const p=mesh?part.points:part.pts,unit=mesh?.001:1
    const ids=new Uint16Array(p.length/3*8),weights=new Float32Array(ids.length)
    for(let i=0,n=0;i<p.length;i+=3,n+=8)bind(g,p[i]*unit,p[i+1]*unit,p[i+2]*unit,ids,weights,n)
    const xyz=new Float32Array(p.length)
    Object.assign(part,{ids,weights,g,body:g.name})
    if(mesh){part.xyz=xyz;meshes.push(part)}
    else{part.coords=xyz;parts.push(part)}
    all.push(part)
  }
  const panelAt=y=>net.panels[+(y>=3.82)]
  // Cut crossing wires at the seam before binding. No line should join
  // separate cowl panels after a fastening breaks.
  function cowlSegments(v){
    const chunks=new Map(net.panels.map(g=>[g,[]]))
    for(let i=0;i<v.length;i+=6){
      const a=v.subarray(i,i+3),b=v.subarray(i+3,i+6)
      const lo=panelAt(a[1]),hi=panelAt(b[1])
      if(lo===hi){chunks.get(lo).push(...a,...b);continue}
      const t=(3.82-a[1])/(b[1]-a[1])
      const x=a[0]+t*(b[0]-a[0]),z=a[2]+t*(b[2]-a[2])
      if(t>0)chunks.get(lo).push(...a,x,3.82,z)
      if(t<1)chunks.get(hi).push(x,3.82,z,...b)
    }
    for(const [g,buf] of chunks)add(g,{pts:new Float32Array(buf),name:'cowling',gold:false},false)
  }
  function cowlMesh(cowl){
    const chunks=new Map(net.panels.map(g=>[g,{points:[],indices:[],map:new Map()}]))
    const {points:v,rows,steps}=cowl
    for(let r=0;r<rows-1;r++)for(let k=0;k<steps;k++){
      const a=r*steps+k,b=r*steps+(k+1)%steps,c=a+steps,d=b+steps
      const id=panelAt((v[a*3+1]+v[d*3+1])/2000)
      const {points,indices,map}=chunks.get(id)
      for(const j of [a,b,d,a,d,c]){
        if(!map.has(j)){
          map.set(j,points.length/3)
          points.push(v[j*3],v[j*3+1],v[j*3+2])
        }
        indices.push(map.get(j))
      }
    }
    for(const [g,{points,indices}] of chunks)add(g,{points,indices,name:'cowling'},true)
  }
  const wingAt=(z)=>wings[z<0?0:1][Math.abs(z)<9.5?0:Math.abs(z)<13.5?1:Math.abs(z)<15.5?2:3]
  const ground={gearNose:gear[1],gearLeft:gear[0],gearRight:gear[2],propeller:props,
    rudder:fin,fin,fairing:cabin}
  // Split long fuselage wires at each frame so they follow the crushed rails.
  const cabinCuts=cabin.rings.map(r=>r.w)
  for(const {name,coords:v,gold} of wires){
    if(name==='cowling'){cowlSegments(v);continue}
    const wing=['wing','flaps','ailerons','pitot'].includes(name)
    const fuse=name==='fuselage'
    const buckets=new Map()
    const cuts=wing?[-15.5,-13.5,-9.5,0,9.5,13.5,15.5]:fuse?cabinCuts:[0]
    function append(x,y,z,u,b,c){
      const w=(z+c)*.5,side=w<0?0:1
      const g=ground[name]||(fuse?((x+u)*.5<cut?boom:cabin):wing?wingAt(w):
        name==='struts'?struts[side]:stabs[side])
      let buf=buckets.get(g)
      if(!buf){buf=[];buckets.set(g,buf)}
      buf.push(x,y,z,u,b,c)
    }
    for(let j=0;j<v.length;j+=6){
      const x=v[j],y=v[j+1],z=v[j+2],a=v[j+3],b=v[j+4],c=v[j+5]
      const lo=fuse?x:z,hi=fuse?a:c
      let u=x,h=y,w=z
      for(let l=0;l<cuts.length;l++){
        const q=cuts[hi>lo?l:cuts.length-1-l]
        if((q-lo)*(q-hi)>=-1e-6)continue
        const t=(q-lo)/(hi-lo),X=x+t*(a-x),Y=y+t*(b-y),Z=z+t*(c-z)
        append(u,h,w,X,Y,Z)
        u=X;h=Y;w=Z
      }
      append(u,h,w,a,b,c)
    }
    for(const [g,buf] of buckets)add(g,{pts:new Float32Array(buf),name,gold},false)
  }
  const [fuselage,cowl,...rest]=shells
  const row=26,step=fuselage.steps*3
  add(cabin,{...fuselage,rows:row+1,points:fuselage.points.slice(0,(row+1)*step)},true)
  add(boom,{...fuselage,rows:fuselage.rows-row,points:fuselage.points.slice(row*step)},true)
  cowlMesh(cowl)
  if(ripped){
    // Show the two broken bulkhead edges only after the seam opens.
    // All endpoints ride the existing frame. No line can stretch between
    // the separated parts. Cutouts alternate along the exposed lip.
    for(const g of [boom,cabin]){
      const rim=[],axis=g===boom?-1:1
      const point=(i,stepBack)=>{
        const k=row*step+(i%fuselage.steps)*3
        return [cut+stepBack*axis,fuselage.points[k+1]*.001,fuselage.points[k+2]*.001]
      }
      for(let i=0;i<fuselage.steps;i++){
        const a=point(i,.06),b=point(i+1,.06)
        rim.push(...a,...b)
        if(i%3===0){
          const j=point(i,-.1-(i%5)*.045)
          rim.push(...a,...j,...j,...b)
        }
        if(i%5===2)rim.push(...a,...point(i,.54))
      }
      add(g,{name:'split',pts:new Float32Array(rim),gold:false},false)
    }
  }
  // Bind the course's wire engine only when damage opens the cowling.
  if(exposed&&globalThis.SkyhawkMotor){
    add(engine,{name:'motor',pts:Float32Array.from(globalThis.SkyhawkMotor,n=>n*.001),gold:false},false)
  }
  rest.forEach((m,j)=>{
    if(j===4){add(fin,{...m},true);return}
    if(j<4&&j%2===1){add(wings[j<2?1:0][0],{...m},true);return}
    const pieces=new Map()
    const n=m.indices?m.indices.length:m.points.length/3
    for(let i=0;i<n;i+=3){
      const a=m.indices?m.indices[i]:i,b=m.indices?m.indices[i+1]:i+1,c=m.indices?m.indices[i+2]:i+2
      const z=(m.points[3*a+2]+m.points[3*b+2]+m.points[3*c+2])/3000
      const g=j<4?wingAt(z):stabs[z<0?0:1]
      let chunk=pieces.get(g)
      if(!chunk){chunk={map:new Map(),points:[],indices:[]};pieces.set(g,chunk)}
      for(const idx of [a,b,c]){
        if(!chunk.map.has(idx)){
          chunk.map.set(idx,chunk.points.length/3)
          chunk.points.push(m.points[3*idx],m.points[3*idx+1],m.points[3*idx+2])
        }
        chunk.indices.push(chunk.map.get(idx))
      }
    }
    for(const [g,m] of pieces)add(g,{points:m.points,indices:m.indices},true)
  })
  return {all,meshes,parts}
}
// Preserve the cross section of a slender lift strut. Averaging the twists
// of three tiny end fittings used to make the rod appear to stretch. Use
// the actual separation of the two fittings, and the roll of the lower one.
function strutFrame(g,pos,vertices){
  const foot=g.rings[0],end=g.rings[2]
  const A=new Float64Array(3),B=A.slice(),u=A.slice(),v=A.slice(),w=A.slice()
  function axes(){
    for(let d=0;d<3;d++)w[d]=B[d]-A[d]
    const length=Math.hypot(...w)
    if(length<1e-5)return 0
    for(let d=0;d<3;d++)w[d]/=length
    v[0]=w[1]*u[2]-w[2]*u[1];v[1]=w[2]*u[0]-w[0]*u[2];v[2]=w[0]*u[1]-w[1]*u[0]
    const len=Math.hypot(...v)
    if(len<1e-6)return 0
    for(let d=0;d<3;d++)v[d]/=len
    u[0]=v[1]*w[2]-v[2]*w[1];u[1]=v[2]*w[0]-v[0]*w[2];u[2]=v[0]*w[1]-v[1]*w[0]
    return length
  }
  A.set([foot.u,foot.v,foot.w]);B.set([end.u,end.v,end.w]);u[0]=1
  const length=axes()
  const local=g.nodes.map(i=>{
    const p=vertices[i]
    const dot=a=>(p.x-A[0])*a[0]+(p.y-A[1])*a[1]+(p.z-A[2])*a[2]
    return [dot(u),dot(v),dot(w)]
  })
  return ()=>{
    for(let d=0;d<3;d++){
      A[d]=B[d]=u[d]=0
      for(let k=0;k<4;k++){
        const a=pos[3*foot.ids[k]+d]
        A[d]+=a*.25;B[d]+=pos[3*end.ids[k]+d]*.25
        u[d]+=k&1?a:-a
      }
    }
    const span=axes()
    if(!span)return
    const s=clamp(span/length,.94,1.025)
    for(let j=0;j<g.nodes.length;j++){
      const [a,b,c]=local[j]
      for(let d=0;d<3;d++)pos[g.nodes[j]*3+d]=A[d]+a*u[d]+b*v[d]+s*c*w[d]
    }
  }
}

// Wheel pants and tires rotate with the hub. Blending them between the
// hub and the collapsing gear leg used to pull the rims into ovals.
// Use both wheel rings for a local orientation and leave the top of the
// leg attached to its independent mount.
function wheelFrames(net,pos){
  const x=new Float64Array(3),y=x.slice(),z=x.slice(),center=x.slice()
  function cross(a,b,c){
    c[0]=a[1]*b[2]-a[2]*b[1];c[1]=a[2]*b[0]-a[0]*b[2];c[2]=a[0]*b[1]-a[1]*b[0]
  }
  function unit(v){
    const s=Math.hypot(v[0],v[1],v[2])
    if(s<1e-6)return false
    for(let i=0;i<3;i++)v[i]/=s
    return true
  }
  return ()=>{
    for(const gear of net.gear){
      const hub=gear.rings[0]
      x.fill(0);z.fill(0);center.fill(0)
      for(let r=0;r<=1;r++)for(let k=0;k<4;k++){
        const j=gear.rings[r].ids[k]*3
        for(let d=0;d<3;d++){
          const a=pos[j+d]
          if(!r)center[d]+=a*.25
          x[d]+=k&1?a:-a
          z[d]+=k&2?a:-a
        }
      }
      cross(z,x,y)
      if(!unit(x)||!unit(y))continue
      cross(x,y,z)
      for(let r=0;r<=1;r++)for(const i of gear.rings[r].ids){
        const v=net.vertices[i],X=v.x-hub.u,Y=v.y-hub.w,Z=v.z-hub.v
        for(let d=0;d<3;d++)pos[3*i+d]=center[d]+X*x[d]+Y*y[d]+Z*z[d]
      }
    }
  }
}

// Frame a nose-over from the recorded motion. Keep the entire connected
// tail in shot, ignoring panels and chips that leave the airframe.
function trackTail(net,data){
  const {track,hz,frames,P,events}=data
  const tilt=new Float32Array(frames+1)
  const split=events.find(e=>e.kind==='tear'&&e.part==='Tail joint')?.time??Infinity
  const ids=[...net.boom.nodes,...net.fin.nodes,...net.stabs.flatMap(g=>g.nodes)]
  for(let n=0;n<=frames;n++){
    let top=9
    for(const i of ids)top=Math.max(top,track[n*P+3*i+1]/256)
    tilt[n]=clamp(top-9,0,15)*clamp((split-n/hz+.48)/.48,0,1)
  }
  if(!tilt.some(x=>x>1))return null
  const curve=new Float32Array(tilt.length+hz)
  for(let n=-hz;n<=frames;n++){
    let peak=0
    for(let k=-15;k<=15;k++)peak=Math.max(peak,(tilt[clamp(n+k,0,frames)]||0)*(1-k*k/225))
    curve[n+hz]=peak
  }
  return t=>{
    const i=clamp((t+1)*hz,0,curve.length-1),k=Math.min(curve.length-2,Math.floor(i))
    return curve[k]+(i-k)*(curve[k+1]-curve[k])
  }
}

function prepare(f,p,event,wires,shells,baked){
  const net=solver.build(p,f.lightningHit,f.departure)
  const data=baked||solver.simulate(net,f,p,event)
  const {frames,hz,P,track,follow,failure,marks,bursts,events,report,chips,panelTrack}=data
  const terrain=data.height||solver.terrain(f,p)
  const moving=panelTrack && new Float64Array(12)
  let panelPose
  const height=f.env.cliff?(x,z)=>!panelPose && endPanel.contains(p.s+x,p.x+z)?
    endPanel.height(p.s+x,p.x+z)-p.h:terrain(x,z):terrain
  const exposeAt=events.find(e=>e.kind==='tear'&&/cowl|Firewall/.test(e.part))?.time??Infinity
  const splitAt=events.find(e=>e.part==='Tail joint'&&e.kind==='first')?.time??Infinity
  const geo=skin(net,wires,shells,Number.isFinite(exposeAt),Number.isFinite(splitAt))
  const pos=new Float32Array(P)
  let camera,dx,dy,dz
  const ground=(x,z)=>height(x+dx,z+dz)-dy
  const splash=report.surface==='water' || f.env.riverBend && bursts.some(m=>m.kind==='splash')
  const {level:lakeLevel,inLake:overLake}=solver.waterSurface(f,p)
  const rockFace=f.reason==='Canyon impact'||f.reason==='Ridge strike'
  const {vertices,groups}=net
  const fittings=[wheelFrames(net,pos),...net.struts.map(g=>strutFrame(g,pos,vertices))]
  for(const part of geo.all){
    const {ids,weights}=part
    const water=splash && (part.water=new Float32Array((part.coords||part.xyz).length/3))
    part.project=(x,y,z,out,i)=>{
      const end=i/3*8+8
      let X=0,Y=0,Z=0
      for(let t=end-8;t<end;t++){
        const j=ids[t],s=weights[t]
        X+=s*pos[j];Y+=s*pos[j+1];Z+=s*pos[j+2]
      }
      // On the steep shelf the nodes already follow the rock face. Lifting
      // wire vertices independently stretches the wheels and wing panels.
      if(water){
        const afloat=overLake(X+dx,Z+dz)
        camera(X,afloat||rockFace?Y:Math.max(ground(X,Z),Y),Z,out,i)
        // Signed clearance times inverse camera depth interpolates linearly
        // on the screen, even for a long diagonal wire crossing the water.
        water[i/3]=afloat?(p.h+dy+Y-lakeLevel)*out[i+2]:0
      }else camera(X,f.departure||f.env.cliff&&dy< -3||rockFace?Y:Math.max(ground(X,Z),Y),Z,out,i)
    }
  }
  function frame(t,project){
    camera=project
    const a=clamp(t*hz,0,frames),n=Math.min(frames-1,Math.floor(a)),mix=a-n
    panelPose=panelTrack && t>=report.panelRelease?moving:undefined
    if(panelPose)for(let i=0,j=12*n;i<12;i++,j++)
      panelPose[i]=panelTrack[j]+mix*(panelTrack[j+12]-panelTrack[j])
    for(let k=0,j=n*P;k<P;k++,j++)pos[k]=(track[j]+(track[j+P]-track[j])*mix)/256
    for(const align of fittings)align()
    const shift=i=>follow[n*3+i]+(follow[n*3+i+3]-follow[n*3+i])*mix
    dx=shift(0);dy=shift(1);dz=shift(2)
    for(const g of groups){
      const i=g.nodes[0]*3
      g.hide=pos[i]**2+pos[i+1]**2+pos[i+2]**2>solver.VISIBLE_RADIUS**2
    }
    for(const a of geo.all)a.culled=a.g.hide||a.name==='split'&&t<splitAt||a.name==='motor'&&t<exposeAt
    return {...p,s:p.s+dx,h:p.h+dy+surfaceHeight(f.env,p.s)-surfaceHeight(f.env,p.s+dx),x:p.x+dz,panelPose}
  }
  const a=[],b=[]
  // A fall can scrape pavement and dig into the slope at the same time.
  const allSoil=report.surface==='soil'||splash
  const materials=[allSoil]
  if(!allSoil&&(bursts.some(m=>m.soil)||marks.some(m=>m.soil)))materials.push(true)
  // Bake short launch vectors once. Evaluating from contact time keeps
  // every particle in the same place when orbiting or scrubbing backward.
  const spray=[],ripples=[],foam=[]
  {
    let seed=673
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
    for(const m of bursts){
      if(m.kind==='splash'){
        const range=()=>10*rand()-5
        const load=sat(.15+m.energy/74)*(m.tire?.68:1)
        const grains=[],speed=Math.hypot(m.vx,m.vz)
        const ux=speed>.1?m.vx/speed:1,uz=speed>.1?m.vz/speed:0
        // A pair of lateral sheets fans out from each entering part. The
        // first droplets keep some of the wreck's forward momentum.
        for(let i=0;i<Math.round(48*load);i++){
          const side=(i%2?1:-1)*(4+rand()*22)*(.46+load)
          const drift=speed*(.07+rand()*.52)+range()
          const vy=3+rand()*(8+20*load)
          grains.push({vx:ux*drift-uz*side,vz:uz*drift+ux*side,vy,lifetime:vy/16.087})
        }
        spray.push({m,material:'water',origin:m.y,grains,load,drift:range(),duration:.48+.57*load})
        // Contacts on adjacent nodes feed the same expanding wave front.
        const nearby=ripples.find(r=>m.time-r.time<.24 && (r.x-m.x)**2+(r.z-m.z)**2<64)
        if(nearby)nearby.load=Math.max(nearby.load,load)
        else ripples.push({x:m.x,z:m.z,time:m.time,load,angle:rand()*6.28})
        continue
      }
      const soil=allSoil||!!m.soil,plow=m.kind==='earth'
      if(m.kind!=='spark'&&m.kind!=='tire'&&!plow)continue
      const tire=m.kind==='tire',speed=Math.hypot(m.vx,m.vz)
      const push=sat(Math.sqrt(m.energy/65)),slip=sat(speed/80)
      if(speed<6&&push<.22)continue
      const load=plow?1:soil?(.34+.66*slip)*(.26+.74*push):slip*(.22+.78*push)
      const floor=height(m.x,m.z)
      const plume=(soil||tire)&&load>.16
      const count=plow?32:soil?Math.round((tire?9:13)*load):
        tire||speed<12?0:Math.ceil(10*load)
      if(!plume&&!count)continue
      const origin=soil||tire?floor+.04:Math.max(floor+.04,m.y)
      const grains=[]
      const inv=1/Math.max(1,speed)
      for(let j=0;j<count;j++){
        const spill=(rand()-.5)*(soil?22:14)*(.5+load)
        const carry=plow?.01+rand()*.31:soil?.04+rand()*.42:.18+rand()*.66
        // A raking impact throws soil out to the sides. Abraded metal
        // carries more of the slide velocity and cools near the ground.
        const vx=m.vx*carry-m.vz*inv*spill
        const vz=m.vz*carry+m.vx*inv*spill
        const vy=plow?5+rand()*19:soil?2+(5+16*load)*rand():1+(2+6*load)*rand()
        grains.push({vx,vy,vz,lifetime:soil?vy/16.087:.135+.185*rand()})
      }
      spray.push({m,material:soil?'soil':'hard',origin,grains,load,drift:(rand()-.5)*5,
        duration:plow?1.4:plume?soil?.78+load*1.25:.32+.34*load:0})
    }
    // Draw a continuous wake along the actual track, widening as it ages.
    // Sample by distance so the foam thins out as the cabin slows.
    if(splash)for(let i=1;i<=frames;i++){
      const time=i/hz,k=i*3,x=follow[k],z=follow[k+2]
      const vx=x-follow[k-3],vz=z-follow[k-1],distance=Math.hypot(vx,vz)
      if(distance*hz<9 || !overLake(x,z))continue
      const grains=[]
      for(let j=0;j<distance*13;j++){
        const f=rand(),side=(rand()-.5)*2
        grains.push({x:x-vx*f,z:z-vz*f,side,length:.1+rand()*.85})
      }
      foam.push({time,grains})
    }
  }
  const sprayMaterials=new Set(spray.map(s=>s.material))
  // Short broken crests spread from the individual splashes and follow
  // the moving waterline. World-space origins also work in reverse replay.
  function wake(c,t,scale){
    const level=lakeLevel-p.h-dy
    function ring(x,z,r,angle,alpha,pen){
      c.beginPath()
      for(let i=0;i<=48;i++){
        const u=i*Math.PI/24,h=r*(1+.013*Math.sin(u*5+angle)+.009*Math.sin(9*u-angle))
        const X=x+h*Math.cos(u),Z=z+h*Math.sin(u)
        camera(X-dx,level,Z-dz,a,0)
        if(!i || a[2]<.2 || !overLake(X,Z) || Math.sin(u*3+angle)>.32)c.moveTo(a[0],a[1])
        else c.lineTo(a[0],a[1])
      }
      c.globalAlpha=alpha*.22
      c.strokeStyle='#78c6e4';c.lineWidth=pen*4/scale;c.stroke()
      c.globalAlpha=alpha
      c.strokeStyle='#c2e8f9';c.lineWidth=pen/scale;c.stroke()
    }
    for(const m of ripples){
      const age=t-m.time
      if(age<0)break
      if(age>2.8 || Math.abs(m.x-dx)>75)continue
      const fade=m.load*(1-age/2.8)**2
      ring(m.x,m.z,.6+(5+4*m.load)*age,m.angle,.4*fade,1.15)
    }
    for(const m of foam){
      const age=t-m.time
      if(age<0)break
      if(age>2.1)continue
      const fade=(1-age/2.1)**2
      c.beginPath()
      for(const {x,z:start,side,length} of m.grains){
        const z=start+side*(2.8+age*8)
        if(!overLake(x,z))continue
        camera(x-dx,level,z-dz,a,0)
        if(a[2]<.2)continue
        c.moveTo(a[0],a[1]);c.lineTo(a[0]+length,a[1]+.06*side)
      }
      c.globalAlpha=.23*fade;c.strokeStyle='#7bdefd';c.lineWidth=4/scale;c.stroke()
      c.globalAlpha=.65*fade;c.strokeStyle='#c9ebfa';c.lineWidth=1.17/scale;c.stroke()
    }
    // Trace smaller disturbances where parts are still breaking the surface.
    for(const g of groups){
      if(g.hide)continue
      let best=1.25,near
      for(const id of g.nodes){
        const k=3*id,d=Math.abs(pos[k+1]-level)
        if(d<best){best=d;near=k}
      }
      if(near==null)continue
      const phase=(t*.67+.38*g.id)%1
      ring(pos[near]+dx,pos[near+2]+dz,.65+3.5*phase,g.id,.24*Math.sin(Math.PI*phase)*(1-best/1.25),1.12)
    }
    c.globalAlpha=1
  }
  const brushes={}
  function wisps(c,t){
    // Draw the low dust behind the aircraft so the wireframe stays sharp.
    // Reuse one soft brush per surface.
    for(const s of spray){
      const {m,material,duration,load,origin,drift}=s,age=t-m.time
      if(age<0)break
      if(age>=duration||Math.abs(m.x-dx)>55||Math.abs(m.z-dz)>55)continue
      const water=material==='water',soft=material!=='hard'
      let haze=brushes[material]
      if(!haze){
        haze=brushes[material]=c.createRadialGradient(0,0,0,0,0,1)
        haze.addColorStop(0,water?'#cbe9ff':soft?'#d5b597':'#b5cde4')
        haze.addColorStop(.47,water?'#8bc8f9a1':soft?'#b8ac9d91':'#a4b9cd91')
        haze.addColorStop(1,'#93adca00')
      }
      const u=age/duration,travel=age/(1+age*2)
      const r=(m.kind==="earth"?1.14+4.5*u:soft?.50+4.4*u:.25+1.5*u)*(.65+.85*load)
      const x=m.x-dx+m.vx*(m.kind==="earth"?.12:.25)*travel,z=m.z-dz+(m.vz*.25+drift)*travel
      const y=origin-dy+r*(soft?.46+u:.41+u*.3)
      camera(x,y,z,a,0)
      if(a[2]<=0)continue
      c.save()
      c.globalAlpha=load*(m.kind==="earth"?.51:soft?.39:.26)*sat(14*u)*(1-u)*(1-u)
      c.translate(a[0],a[1]);c.scale(1.8*r*a[2],r*a[2])
      c.fillStyle=haze;c.fillRect(-1,-1,2,2)
      c.restore()
    }
  }
  function particles(c,t,scale){
    // Two strokes per material regardless of the number of contacts.
    for(const material of sprayMaterials)for(let pen=0;pen<2;pen++){
      const soft=material!=='hard'
      c.beginPath()
      for(const s of spray){
        const {m,origin,grains}=s,age=t-m.time
        if(age<0)break
        if(s.material!==material)continue
        if(age>(soft?1.5:.32)||Math.abs(m.x-dx)>55||Math.abs(m.z-dz)>55)continue
        const drag=1/(1+age*(soft?1.05:.58))
        const travel=age*drag
        for(let i=pen;i<grains.length;i+=2){
          const {vx,vy,vz,lifetime}=grains[i]
          if(age>=lifetime)continue
          const x=m.x-dx+vx*travel,z=m.z-dz+vz*travel
          const y=origin-dy+age*(vy-16.087*age)
          const min=ground(x,z)
          if(y<min)continue
          const d=Math.min(age,soft?.009:.024)*(1-age/lifetime)
          camera(x,y,z,a,0)
          camera(x-vx*d*drag*drag,Math.max(min,y-d*(vy-32.174*age)),z-vz*d*drag*drag,b,0)
          c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])
        }
      }
      c.strokeStyle=material==='water'?(pen?'#e5f4ffcf':'#93cfebaf'):soft?(pen?'#c4a47dc9':'#8e745bd1'):(pen?'#ffdc93ed':'#efa34bcb')
      c.lineWidth=(soft?(pen?1.36:1.95):1.16)/scale
      c.stroke()
    }
  }
  function markPoint(x,z,at,out){
    if(panelPose && at<report.panelRelease && endPanel.contains(p.s+x,p.x+z)){
      const [X,S,H]=panelPoint([p.x+z,p.s+x,endPanel.height(p.s+x,p.x+z)],panelPose)
      camera(S-p.s-dx,H-p.h-dy,X-p.x-dz,out,0)
    }else camera(x-dx,height(x,z)-dy,z-dz,out,0)
  }
  function shadows(c,t,scale){
    c.save()
    for(const soil of materials)for(let pen=0;pen<2;pen++){
      c.beginPath()
      for(const m of marks){
        if(m.time>t)break
        if((allSoil||!!m.soil)!==soil)continue
        if(Number(!!m.tire)!==pen||Math.abs(m.x-dx)>120||Math.abs(m.z-dz)>120)continue
        // Stop each line right at its contact point, even while seeking
        // backward through a segment that spans multiple replay frames.
        const u=t>=m.end?1:(t-m.time)/(m.end-m.time)
        const x=m.a+(m.x-m.a)*u,z=m.b+(m.z-m.b)*u
        markPoint(m.a,m.b,m.time,a);markPoint(x,z,m.end,b)
        if(a[2]<=0||b[2]<=0)continue
        c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])
      }
      // Tire tracks are broad and dark. On soil the mound on either
      // side of a furrow catches more light than the compressed center.
      // A scrape on pavement leaves a fine exposed edge.
      c.strokeStyle=soil?'#94775934':pen?'#070e206b':'#09101b87'
      c.lineWidth=soil?(pen?.40:.27):pen?.24:.14
      c.stroke()
      c.strokeStyle=soil?'#0f0b09ae':pen?'#0409147a':'#9db8cb63'
      c.lineWidth=soil?(pen?.28:.17):pen?.16:.75/scale
      c.stroke()
    }
    // Low-cost projected contact shadows, one polygon per station pair.
    if(splash)wake(c,t,scale)
    c.fillStyle='#030915'
    for(const g of groups){
      if(g.hide)continue
      if(splash && overLake(pos[3*g.nodes[0]]+dx,pos[3*g.nodes[0]+2]+dz))continue
      for(let r=1;r<g.rings.length;r++){
        const first=g.rings[r-1].ids,second=g.rings[r].ids,edge=g.axis===0?2:1
        c.beginPath()
        let alt=0
        for(let i=0;i<4;i++){
          const id=(i<2?first:second)[i===1||i===2?edge:0]*3
          const x=pos[id],y=pos[id+1],z=pos[id+2]
          const floor=ground(x,z)
          alt+=Math.max(0,y-floor)
          camera(x,floor,z,a,0)
          if(!i)c.moveTo(a[0],a[1]);else c.lineTo(a[0],a[1])
        }
        c.closePath();c.globalAlpha=.35/(1+alt*.11);c.fill()
      }
    }
    c.restore()
    wisps(c,t)
  }
  function sparks(c,t,scale){
    c.save()
    // Leave the exposed ends on their own panels after a broken fastening.
    c.beginPath()
    for(const joint of net.joints)for(const link of joint.links){
      if(t<failure[link.index])continue
      for(const i of [link.i,link.j]){
        const k=i*3,v=vertices[i],g=groups[v.owner]
        if(g.hide)continue
        const other=g.nodes[(g.nodes.indexOf(i)+5)%g.nodes.length]*3
        const x=pos[k],y=pos[k+1],z=pos[k+2],s=.07+.066*(i%3)
        if(splash && y<lakeLevel-p.h-dy)continue
        camera(x,y,z,a,0);c.moveTo(a[0],a[1])
        camera(x+(x-pos[other])*s,Math.max(ground(x,z),y+(y-pos[other+1])*s+.13*Math.sin(i)),z+(z-pos[other+2])*s,b,0)
        c.lineTo(b[0],b[1])
      }
    }
    c.lineWidth=1.1/scale;c.strokeStyle='#c4d9f2cc';c.stroke()
    if(chips.length){
      c.beginPath()
      for(const m of chips){
        const age=t-m.time
        if(age<0)break
        const h=Math.max(0,m.y-height(m.x,m.z)),fall=(m.vy+Math.sqrt(m.vy*m.vy+64.348*h))/32.174
        const free=Math.min(age,fall),slide=Math.max(0,age-fall)
        const travel=(1-Math.exp(-.59*free))/.59+Math.exp(-.59*free)*(1-Math.exp(-4*slide))/4
        const x=m.x-dx+m.vx*travel,z=m.z-dz+m.vz*travel
        if(Math.abs(x)>65||Math.abs(z)>65)continue
        const floor=ground(x,z)
        if(splash && age>=fall && overLake(x+dx,z+dz))continue
        const y=Math.max(floor+.018,m.y-dy+free*(m.vy-16.087*free))
        const a0=m.theta+m.spin*travel,X=m.len*Math.cos(a0),Z=m.len*Math.sin(a0)
        const J=Math.sin(a0*.56)*m.len*Math.min(1,Math.max(0,y-floor))
        camera(x,y,z,a,0)
        camera(x+X,Math.max(floor, y+J),z+Z,b,0)
        c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])
        camera(x+.39*X-.42*Z,Math.max(floor,y-.3*J),z+.39*Z+.42*X,b,0)
        c.lineTo(b[0],b[1]);c.lineTo(a[0],a[1])
      }
      c.lineWidth=.83/scale;c.strokeStyle='#b7d0ebbd';c.stroke()
    }
    particles(c,t,scale)
    for(const m of bursts){
      if(m.kind==='spark'||m.kind==='tire'||m.kind==='splash')continue
      const age=t-m.time
      if(age<0)break
      if(age>.64||Math.abs(m.x-dx)>55)continue
      const wood=m.kind==='wood',metal=m.kind==='metal'
      const count=wood?19:Math.min(13,3+m.energy*.62)
      for(let i=0;i<count;i++){
        const seed=18.1*i+170*m.time,rand=.5+.5*Math.cos(seed*7.23)
        const vx=m.vx*(.18+.64*rand),vz=m.vz*.63+Math.sin(seed)*(wood?19:9)
        const x=m.x-dx+vx*age,z=m.z-dz+vz*age
        const vy=1+rand*(wood?13:7),y=m.y-dy+age*(vy-16.1*age)
        if(y<ground(x,z))continue
        const d=Math.min(age,wood||metal?.008:.017)
        camera(x,y,z,a,0);camera(x-vx*d,y-(vy-32*age)*d,z-vz*d,b,0)
        c.globalAlpha=sat(1-age/(wood?.64:.45))
        c.strokeStyle=wood?'#b2c9b3':metal?'#d4e7f9':i%4?'#ffb943':'#fff1bf'
        c.lineWidth=(wood||metal?1.54:1.08)/scale
        c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()
      }
    }
    c.globalAlpha=1
    c.restore()
  }
  const tailRise=f.departure?null:trackTail(net,data)
  return {parts:geo.parts,meshes:geo.meshes,frame,shadows,sparks,report,events,tailRise}
}
// Only failed landings start a solver. Run it while the normal flight
// lead-in is playing. Reuse the solver on this thread if workers are blocked.
const script=typeof document==='undefined'?null:document.currentScript?.src
function bake(f,pose,event,ready){
  let worker,timeout,done=false
  function cancel(){
    done=true
    clearTimeout(timeout)
    worker?.terminate()
  }
  function finish(data){
    if(done)return
    cancel()
    ready(data)
  }
  try{
    const url=new URL(script)
    url.pathname=url.pathname.replace(/damage\.js$/,'impact-worker.js')
    worker=new Worker(url)
    worker.onmessage=e=>finish(e.data)
    worker.onmessageerror=()=>finish()
    worker.onerror=e=>{e.preventDefault();finish()}
    timeout=setTimeout(()=>finish(),8000)
    // Keep distant scenery out of the structured clone. Preserve object
    // identity between the struck tree and its entry in the nearby list.
    const env={...f.env,trees:solver.nearbyTrees(f,pose)}
    // The solver uses only the wreck's solid bounds, never its painted panels.
    if(env.wreck)env.wreck={boxes:env.wreck.boxes}
    delete env.fractures
    delete env.seams
    worker.postMessage({f:{...f,env,brushLog:undefined},pose,event})
  }catch{
    clearTimeout(timeout)
    timeout=setTimeout(()=>finish(),0)
  }
  return cancel
}
return {assess,prepare,bake}
})()
if(typeof module!=='undefined')module.exports=LandingDamage
