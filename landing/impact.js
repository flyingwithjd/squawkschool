// Breakover+. Refined cabin bays and freely rotating propeller. Replay-only damage physics in feet and seconds.
// All material properties and failure thresholds are game parameters.
const LandingImpact=(()=>{
'use strict'
const Landing=typeof module!=='undefined'?require('./flight.js'):globalThis.Landing
const GRAVITY=32.174
const PROP_RATE=17 // Replay radians per second, continued through contact.
const MAIN_HALF_TRACK=4.02
const MAX_DURATION=25 // Bound both work and storage, even for a runaway slide.
const VISIBLE_RADIUS=64
const {clamp}=Landing
const rad=Math.PI/180
const sat=x=>clamp(x,0,1)
const R=0, SKIN=1, SPAR=2, CRUSH=3, LEG=4, BLADE=5, STAY=6
// Relaxation, yield strain, plastic flow and max permanent deformation.
const materials=[
  [.96,.14,.09,.07], [.90,.082,.22,.22], [.93,.036,.34,.32],
  [.78,.024,.56,.61], [.72,.028,.53,.76], [.76,.032,.61,.71], [.88,.068,.19,.24]
]
function build(p,lightning,departure){
  const vertices=[], beams=[], groups=[], joints=[], parts=new Map()
  // A station is a braced transverse frame. Two adjacent frames form
  // a deformable volume for the visual skin, including the occlusion mesh.
  function group(name,axis,kind=SKIN,spin=0){
    const g={id:groups.length,name,axis,kind,spin,s:Math.sin(spin),c:Math.cos(spin),rings:[],nodes:[]}
    groups.push(g);parts.set(name,g)
    return g
  }
  function beam(i,j,type=R,joint=null,limit=0){
    const a=vertices[i],b=vertices[j]
    const length=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
    const link={i,j,type,length,joint,limit,index:beams.length}
    if(joint)joint.links.push(link)
    beams.push(link)
  }
  function bridge(a,b,kind){
    for(let i=0;i<4;i++){
      beam(a[i],b[i],kind)
      beam(a[i],b[i^1],kind)
      beam(a[i],b[i^2],kind)
    }
  }
  function station(g,w,u,v,du,dv,mass,radius=.06){
    const ring={w,u,v,du,dv,ids:[]}
    for(let k=0;k<4;k++){
      const a=u+(k&1?du:-du),b=v+(k&2?dv:-dv)
      let x,y,z
      if(g.axis===0){x=w;y=a;z=b}
      if(g.axis===1){x=a;y=w*g.c-b*g.s;z=b*g.c+w*g.s}
      if(g.axis===2){x=a;y=b;z=w}
      if(g.spin)y+=4.12
      // Form the already buckled wing before measuring beam rest lengths.
      if(lightning&&g.side){
        const drop=Landing.wingDrop(lightning,p.time,x,z)
        y-=drop;z-=Math.sign(z)*.21*drop
      }
      const i=vertices.length
      vertices.push({x,y,z,mass:mass/4,radius,owner:g.id})
      ring.ids.push(i);g.nodes.push(i)
    }
    const ids=ring.ids,prev=g.rings.at(-1)
    for(let k=0;k<4;k++)for(let j=0;j<k;j++)beam(ids[j],ids[k],R)
    if(prev)bridge(prev.ids,ids,g.kind)
    g.rings.push(ring)
    return ring
  }
  function joint(a,b,name){
    const edge={a,b,name,links:[],id:joints.length}
    joints.push(edge);return edge
  }
  function seam(a,b,name,limit){
    const j=joint(a,b,name)
    const left=a.rings.at(-1).ids,right=b.rings[0].ids
    for(let k=0;k<4;k++)beam(left[k],right[k],R,j,limit*(k&1?.93:1.1))
    // Carry spanwise loads in spar caps across the rib. Weld failures
    // unload the corresponding cap and let the remaining web peel back.
    if(a.side||a===boom){
      const prev=a.rings.at(-2).ids, next=b.rings[1].ids
      for(let k=0;k<4;k++){
        beam(prev[k],next[k],R,null,0)
        beams.at(-1).tie=j.links[k].index
        beam(prev[k],next[k^2],SPAR,null,0)
        beams.at(-1).tie=j.links[k].index
      }
    }
  }
  // Axial and diagonal members constrain rotation across attachment points.
  function anchor(ring,hosts,kind=R,edge=null,limit=0){
    for(const i of ring.ids){
      const a=vertices[i]
      const d=j=>{
        const b=vertices[j]
        return (a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2
      }
      for(const j of hosts){
        const near=j.ids.slice().sort((a,b)=>d(a)-d(b))
        beam(i,near[0],kind,edge,limit)
        beam(i,near[1],kind,edge,limit*1.17)
      }
    }
  }
  const boom=group('Tail boom',0),cabin=group('Cabin',0),engine=group('Engine mount',0,CRUSH)
  station(boom,-16,4.4,0,.48,.48,26)
  station(boom,-12.8,4.26,0,.65,.67,25)
  station(boom,-9.4,4.12,0,.84,.84,32)
  station(boom,-6.498,4,0,1.09,1.05,35)
  const back=station(cabin,-6.498,4,0,1.09,1.05,45)
  const rear=station(cabin,-2.6,4.23,0,2.02,1.68,214)
  // Split a bay into three triangulated cells. Keep its original longerons
  // and redistribute mass from the posts, preserving the first moments.
  function bay(left,w,u,du,dv,mass,share){
    const interp=(v,t,x)=>v+t*(x-v)
    const first=cabin.rings.length
    for(let n=1;n<3;n++){
      const t=n/3
      station(cabin,interp(left.w,t,w),interp(left.u,t,u),0,
        interp(left.du,t,du),interp(left.dv,t,dv),share)
    }
    const right=station(cabin,w,u,0,du,dv,mass-share)
    for(const i of left.ids)vertices[i].mass-=share/4
    bridge(left.ids,right.ids,SKIN)
    // Tie the intermediate corners into alternating triangles. A fold
    // can start in any bay without hinging the entire airframe.
    for(let k=0;k<4;k++){
      beam(left.ids[k],cabin.rings[first+1].ids[k],STAY)
      beam(right.ids[k],cabin.rings[first].ids[k],STAY)
    }
    return right
  }
  const mid=bay(rear,.1,4.22,2.18,1.82,390,22)
  const front=bay(mid,2.79,4.08,2,1.75,277,23)
  const fire=bay(front,4.833,3.73,1.47,1.62,108,17)
  cabin.front=front
  // The steel mount and motor now carry their own mass. The cowl is
  // lightweight sheet on separate front and aft attachments. A loose
  // engine cover cannot take the engine or nosewheel along with it.
  station(engine,4.833,3.73,0,1.47,1.62,57)
  const block=station(engine,6.33,3.93,0,.91,1.19,218)
  const hub=station(engine,8.67,4.09,0,.74,.76,43)
  seam(boom,cabin,'Tail joint',.354)
  seam(cabin,engine,'Firewall',.67)
  const panels=[]
  // Diagonal members keep the motor on the firewall when a cover tears.
  anchor(block,[fire],STAY,joints.at(-1),.79)
  for(const up of [-1,1]){
    const panel=group(up<0?'lower cowl':'upper cowl',0,CRUSH)
    panel.panel=true
    const root=station(panel,4.833,3.82+up*.84,0,.84,1.68,7,.04)
    const end=station(panel,8.56,3.82+up*.42,0,.5,.92,8.5,.04)
    const aft=joint(panel,cabin,panel.name+' aft'),nose=joint(panel,engine,panel.name+' nose')
    anchor(root,[fire],R,aft,.36)
    anchor(end,[hub],R,nose,.29)
    panels.push(panel)
  }
  // Reinforce the cabin across several stations, reducing long-chain flex.
  bridge(rear.ids,front.ids,R);bridge(mid.ids,fire.ids,SKIN)
  bridge(boom.rings[1].ids,boom.rings[3].ids,STAY)
  const fin=group('Fin',1,STAY)
  const finFoot=station(fin,4.55,-14.5,0,2.44,.35,16)
  station(fin,6.79,-15.32,0,1.57,.37,11)
  station(fin,8.88,-16.74,0,.88,.26,7)
  anchor(finFoot,boom.rings.slice(0,2))
  const props=group('Propeller',1,BLADE,p.time*PROP_RATE)
  for(const y of [-3.13,-1.46,0,1.46,3.13]){
    const prop=station(props,y,8.81,0,.22,.31,y===0?15:5,.09)
    if(!y)anchor(prop,[hub,block],R,joint(engine,props,'Propeller shaft'),.416)
  }
  const gear=[]
  for(const s of [-1,0,1]){
    const nose=s===0
    const g=group(nose?'Nose gear':s<0?'Left main':'Right main',1,LEG)
    g.tire=true
    g.mounted=true
    const x=nose?5.3:-.08
    const wheel=station(g,.68,x,nose?0:MAIN_HALF_TRACK*s,.51,.24,nose?19:22,.68)
    const axle=station(g,1.23,x+.06,nose?0:3.54*s,.46,.25,12,.18)
    const cap=station(g,nose?2.76:2.38,nose?5.63:.36,nose?0:1.72*s,.39,.23,13)
    // Stiff wheel hub, yielding diagonal/oleo and individual mounting bolts.
    for(const b of beams)if(wheel.ids.includes(b.i)&&axle.ids.includes(b.j))b.type=R
    // The nose strut bears on the lower bulkhead even if the motor separates.
    const bolts=joint(g,cabin,g.name+' mount'),hosts=nose?[fire,front]:[mid,front]
    anchor(cap,hosts,STAY,bolts,nose?.173:.215)
    // A bent or telescoping strut can shorten. Its material cannot
    // stretch once the leg has straightened again.
    for(let k=0;k<4;k++){
      beam(wheel.ids[k],cap.ids[k],R)
      beams.at(-1).rebound=true
    }
    if(!departure){
      // Separate compression in the leg from shear at its mounts. Axle
      // stays bend as a wheel folds back and unload with each torn lug.
      for(let k=0;k<4;k++){
        beam(cap.ids[k],hosts[0].ids[k|1],R)
        beams.at(-1).tie=bolts.links[k*4+1].index
        beam(axle.ids[k],hosts[1].ids[k^1],STAY)
        beams.at(-1).tie=bolts.links[k*4+2].index
        beam(wheel.ids[k],hosts[0].ids[k^2],LEG)
        beams.at(-1).tie=bolts.links[k*4].index
      }
    }else{
      g.rolling=true
      // A rolling wheel transmits bending loads into the carry-through.
      // Triangulate the axle back to the mounts while the bolts hold.
      for(let k=0;k<4;k++)for(let h=0;h<2;h++){
        beam(axle.ids[k],hosts[h].ids[k^h],R)
        beams.at(-1).tie=bolts.links[k*4+h*2].index
        beam(wheel.ids[k],hosts[h].ids[k^1^h],R)
        beams.at(-1).tie=bolts.links[k*4+h*2+1].index
      }
    }
    gear.push(g)
  }
  const wings=[],struts=[],stabs=[]
  for(const side of [-1,1]){
    const L=side<0,tag=L?'Left ':'Right '
    const stab=group(tag+'stabilizer',2,STAY)
    const base=station(stab,0,-14.72,4.64,1.71,.34,9)
    station(stab,side*5.56,-14.78,4.66,1.73,.26,12)
    anchor(base,boom.rings.slice(0,2))
    stabs.push(stab)
    const list=[]
    const spans=[[1.64,5.5,9.5],[9.5,11.5,13.5],[13.5,15.5],[15.5,18.04]]
    for(let k=0;k<spans.length;k++){
      const g=group(tag+['wing root','mid wing','outer wing','wingtip'][k],2,SPAR)
      g.side=side
      for(const z of spans[k]){
        const taper=sat((z-9.5)/8.54)
        station(g,z*side,.45+.31*taper,6.65+.025*z,2.26-.54*taper,.63-.14*taper,[117,45,26,18][k]/spans[k].length)
      }
      if(k===0){
        const root=g.rings[0]
        anchor(root,[mid,front,rear],R,joint(cabin,g,tag+'wing root'),.55)
      }else seam(list.at(-1),g,tag+['','inner spar','outer spar','tip rib'][k],[0,.59,.485,.405][k])
      list.push(g)
    }
    // Long diagonal ties across the wing box prevent the heavy cockpit
    // from swinging on a short, very thin row of nodes.
    bridge(list[0].rings[0].ids,list[0].rings.at(-1).ids,SPAR)
    for(let k=1;k<list.length;k++){
      const webs=joints.filter(j=>j.b===list[k])
      for(let h=0;h<4;h++){
        const j=webs[0]
        beam(list[k-1].rings[0].ids[h],list[k].rings.at(-1).ids[h^3],SPAR)
        beams.at(-1).tie=j.links[h].index
      }
    }
    const strut=group(tag+'lift strut',2,STAY)
    const foot=station(strut,side*1.68,3.13,2.46,.154,.19,5)
    station(strut,side*5.1,2.38,4.55,.17,.19,5)
    const end=station(strut,side*8.55,1.61,6.6,.15,.18,5)
    // A folding sill can tear away from the lift strut. A permanent
    // fitting here turns a grounded strut into a lever on the cabin.
    anchor(foot,[mid,front],R,joint(cabin,strut,tag+'strut foot'),.32)
    anchor(end,list[0].rings.slice(-2),STAY,joint(strut,list[0],tag+'strut'),.32)
    wings.push(list);struts.push(strut)
  }
  return {panels,vertices,beams,groups,parts,joints,cabin,boom,engine,props,gear,wings,struts,stabs,fin,mid}
}
// A simulated accelerometer on the passenger compartment. Average the
// velocities by mass so an individual crushed corner (or a detached
// engine) cannot dictate the reading. Six steps span 50 ms at 120 Hz.
// Subtract gravity from world acceleration before taking the magnitude.
function loadMeter(vertices,cabin,velocity,dt){
  const width=Math.round(.05/dt), windowG=width*dt*GRAVITY
  const samples=new Float64Array(width*3)
  let total=0
  for(const i of cabin.nodes)total+=vertices[i].mass
  let peak=0
  function sample(step){
    let x=0,y=0,z=0
    for(const i of cabin.nodes){
      const m=vertices[i].mass/total,k=3*i
      x+=m*velocity[k];y+=m*velocity[k+1];z+=m*velocity[k+2]
    }
    const k=(step%width)*3
    if(step>=width){
      const g=Math.hypot(x-samples[k],y-samples[k+1]+windowG,z-samples[k+2])/windowG
      peak=Math.max(peak,g)
    }
    samples[k]=x;samples[k+1]=y;samples[k+2]=z
  }
  function report(){
    return {peakG:Math.round(peak*10)/10}
  }
  return {sample,report}
}

// A thin wing can flex like a hinged chain even if every spar has kept its
// length. Restrain curvature by locating one rib between two more distant
// frames. Express the offset using the rib's own transverse axes, so the
// constraint is zero under any rigid rotation and doesn't fight a tumble.
function bending(net,inv){
  const braces=[]
  const {vertices,boom,cabin,fin,wings,struts,joints}=net
  function brace(a,b,c,axis,stiffness,seams=[]){
    const coord=axis===0?'x':axis===1?'y':'z'
    const avg=(r,k)=>r.ids.reduce((s,i)=>s+vertices[i][k]*.25,0)
    const t=(avg(b,coord)-avg(a,coord))/(avg(c,coord)-avg(a,coord))
    const off=k=>avg(b,k)-(1-t)*avg(a,k)-t*avg(c,k)
    const u=off(axis===0?'y':'x')/b.du,v=off(axis===2?'y':'z')/b.dv
    constrain(a,b,c,stiffness,seams,j=>j<4?t-1:j<8?1-(j&1?u:-u)-(j&2?v:-v):-t)
  }
  function constrain(a,b,c,stiffness,seams,coefficient){
    const node=new Uint16Array(12),weight=new Float64Array(12),gain=new Float64Array(12)
    let den=0
    for(let j=0;j<12;j++){
      const i=(j<4?a:j<8?b:c).ids[j%4]
      node[j]=3*i
      const w=weight[j]=.25*coefficient(j)
      den+=w*w*inv[i]
      gain[j]=w*inv[i]
    }
    for(let j=0;j<12;j++)gain[j]*=stiffness*.36/den
    braces.push({node,weight,gain,seams})
  }
  function through(g,s){
    const r=g.rings
    for(let k=1;k<r.length-1;k++)brace(r[k-1],r[k],r[k+1],g.axis,s)
  }
  through(boom,.25);through(fin,.22);through(cabin,.072)
  const tail=[joints.find(j=>j.a===boom&&j.b===cabin)]
  brace(boom.rings[0],boom.rings[3],net.mid,0,.22,tail)
  // Transfer torque through the tail cone. The stabilizers share a spar
  // and the fin moves with the aft bulkhead even if the tail separates.
  const [L,R]=net.stabs.map(g=>g.rings[1])
  const elevators=joints.filter(j=>net.stabs.includes(j.b)),post=joints.find(j=>j.b===fin)
  brace(L,net.stabs[0].rings[0],R,2,.38,elevators)
  function twist(frame,stiffness,seams=[]){
    const scale=(R.w-L.w)/(2*frame.dv)
    constrain(L,R,frame,stiffness,seams,j=>j<4?-.5:j<8?.5:(j&2?-scale:scale))
  }
  twist(cabin.rings[1],.12,tail.concat(elevators))
  twist(boom.rings[1],.24,elevators)
  const cap=fin.rings[2]
  for(let s=0;s<2;s++){
    const [root,mid,outer,tip]=wings[s]
    const [a,b,c,d]=wings[s].map(g=>joints.find(j=>j.b===g))
    through(struts[s],.21);through(root,.24);through(mid,.18)
    const start=root.rings[0],end=root.rings.at(-1),half=mid.rings.at(-1),edge=tip.rings.at(-1)
    brace(start,end,half,2,.24,[b])
    brace(end,half,outer.rings.at(-1),2,.19,[b,c])
    brace(half,outer.rings.at(-1),edge,2,.19,[c,d])
    brace(start,end,edge,2,.28,[b,c,d])
    // Carry bending loads into the cabin only while the strut holds.
    const supports=joints.filter(j=>j.a===struts[s]||j.b===struts[s])
    brace(wings[1-s][0].rings[0],start,end,2,.12,[a,...supports,joints.find(j=>j.b===wings[1-s][0])])
  }
  // Keep the vertical fin square to the horizontal tail. Apply this
  // as two diagonal distances between frame centers so the whole tail
  // remains free to pitch, roll and break away as a unit.
  const diagonal=Math.hypot(cap.u-L.u,cap.w-L.v,L.w)
  function square(xyz,tip){
    const a=cap.ids[0]*3,b=tip.ids[0]*3
    let x=0,y=0,z=0
    for(let k=0;k<12;k+=3){
      x+=xyz[a+k]-xyz[b+k];y+=xyz[a+k+1]-xyz[b+k+1];z+=xyz[a+k+2]-xyz[b+k+2]
    }
    const len=Math.sqrt(x*x+y*y+z*z)
    if(len<1e-7)return
    const error=.25*(1-4*diagonal/len)*.15
    const m=inv[cap.ids[0]],n=inv[tip.ids[0]],u=error*m/(m+n),v=error*n/(m+n)
    for(let k=0;k<12;k+=3){
      xyz[a+k]-=u*x;xyz[a+k+1]-=u*y;xyz[a+k+2]-=u*z
      xyz[b+k]+=v*x;xyz[b+k+1]+=v*y;xyz[b+k+2]+=v*z
    }
  }
  return xyz=>{
    if(!post?.count){
      if(!elevators[0]?.count)square(xyz,L)
      if(!elevators[1]?.count)square(xyz,R)
    }
    for(const {node,weight,gain,seams} of braces){
      let open=false
      for(const seam of seams)if(seam.count||seam.b.hinged){open=true;break}
      if(open)continue
      let x=0,y=0,z=0
      for(let j=0;j<12;j++){
        const i=node[j],w=weight[j]
        x+=w*xyz[i];y+=w*xyz[i+1];z+=w*xyz[i+2]
      }
      // Bound the correction so a direct impact can still overload a joint.
      const m=x*x+y*y+z*z
      if(m>.0225){const scale=.15/Math.sqrt(m);x*=scale;y*=scale;z*=scale}
      for(let j=0;j<12;j++){
        const i=node[j],k=gain[j]
        xyz[i]-=k*x;xyz[i+1]-=k*y;xyz[i+2]-=k*z
      }
    }
  }
}

// A mass-weighted best-fit rotation prevents internal shear from building up.
// Keep last step's orientation. Two incremental torque corrections per step
// use the inverse inertia about the center, fixed in local coordinates.
function cluster(vertices,nodes,stiffness,seams=[]){
  const n=nodes.length,ids=new Uint16Array(n)
  const local=new Float64Array(3*n),mass=new Float64Array(n)
  let total=0,x=0,y=0,z=0
  for(let i=0;i<n;i++){
    const v=vertices[nodes[i]],m=v.mass
    total+=m;mass[i]=m;ids[i]=3*nodes[i]
    x+=m*v.x;y+=m*v.y;z+=m*v.z
  }
  x/=total;y/=total;z/=total
  let a=0,b=0,c=0,d=0,e=0,f=0
  for(let i=0;i<n;i++){
    const v=vertices[nodes[i]],m=mass[i]/total,u=v.x-x,w=v.y-y,h=v.z-z
    mass[i]=m
    local[3*i]=u;local[3*i+1]=w;local[3*i+2]=h
    a+=m*(w*w+h*h);d+=m*(u*u+h*h);f+=m*(u*u+w*w)
    b-=m*u*w;c-=m*u*h;e-=m*w*h
  }
  const inv=1/(a*(d*f-e*e)+b*(c*e-b*f)+c*(b*e-c*d))
  const A=(d*f-e*e)*inv,B=(c*e-b*f)*inv,C=(b*e-c*d)*inv
  const D=(a*f-c*c)*inv,E=(b*c-a*e)*inv,F=(a*d-b*b)*inv
  let qw=1,qx=0,qy=0,qz=0
  return function match(p,init=false){
    let k=stiffness
    for(const j of seams){
      if(j.severed||j.count&&j.name==="Tail joint")return
      if(j.count)k*=(1-j.count/j.links.length)**2
    }
    let x=0,y=0,z=0
    let xx=0,xy=0,xz=0,yx=0,yy=0,yz=0,zx=0,zy=0,zz=0
    for(let i=0;i<n;i++){
      const j=ids[i],m=mass[i],X=m*p[j],Y=m*p[j+1],Z=m*p[j+2]
      const u=local[3*i],w=local[3*i+1],h=local[3*i+2]
      x+=X;y+=Y;z+=Z
      xx+=X*u;xy+=X*w;xz+=X*h
      yx+=Y*u;yy+=Y*w;yz+=Y*h
      zx+=Z*u;zy+=Z*w;zz+=Z*h
    }
    let ax,ay,az,bx,by,bz,cx,cy,cz
    for(let iter=init?6:2;iter>=0;iter--){
      ax=1-2*(qy*qy+qz*qz);ay=2*(qx*qy+qw*qz);az=2*(qx*qz-qw*qy)
      bx=2*(qx*qy-qw*qz);by=1-2*(qz*qz+qx*qx);bz=2*(qy*qz+qw*qx)
      cx=2*(qx*qz+qw*qy);cy=2*(qy*qz-qw*qx);cz=1-2*(qx*qx+qy*qy)
      if(!iter)break
      const tx=cx*xy+cy*yy+cz*zy-bx*xz-by*yz-bz*zz
      const ty=ax*xz+ay*yz+az*zz-cx*xx-cy*yx-cz*zx
      const tz=bx*xx+by*yx+bz*zx-ax*xy-ay*yy-az*zy
      const u=.5*(A*tx+B*ty+C*tz),v=.5*(B*tx+D*ty+E*tz),w=.5*(C*tx+E*ty+F*tz)
      const m=1/Math.sqrt(1+u*u+v*v+w*w)
      const h=qw-qx*u-qy*v-qz*w,i=qx+qw*u+qy*w-qz*v,j=qy+qw*v+qz*u-qx*w
      qz=m*(qz+qw*w+qx*v-qy*u);qw=m*h;qx=m*i;qy=m*j
    }
    if(init)return
    for(let i=0;i<n;i++){
      const j=ids[i],u=local[3*i],w=local[3*i+1],h=local[3*i+2]
      p[j]+=k*(x+ax*u+bx*w+cx*h-p[j])
      p[j+1]+=k*(y+ay*u+by*w+cy*h-p[j+1])
      p[j+2]+=k*(z+az*u+bz*w+cz*h-p[j+2])
    }
  }
}

// Hold intact sections close to a rigid shape while their beams deform.
// Relax that constraint once a rail begins to crush.
function structure(net,xyz,limit,plastic,flow,yieldAt){
  const {vertices,joints,boom,cabin,fin,stabs,wings,struts,engine}=net
  const fits=[],add=(groups,k,j=[])=>{
    const relax=cluster(vertices,groups.flatMap(g=>g.nodes),k,j)
    fits.push((p,init)=>{
      if(!init)for(const g of groups)if(g.fold>.17||g.hinged)return
      relax(p,init)
    })
  }
  // Keep the wheel and axle together while the upper leg bends.
  for(const g of net.gear)fits.push(cluster(vertices,g.nodes.slice(0,8),0.25))
  const edge=g=>joints.find(j=>j.b===g)
  const adjust=(j,k)=>{for(const link of j.links)limit[link.index]*=k}
  const rigidity=.18
  for(const {index:k,i,j,type} of net.beams){
    const g=net.groups[vertices[i].owner]
    if(g.side||g===cabin||g===boom||g===fin){
      plastic[k]*=1-rigidity
      if(type!==R){
        yieldAt[k]*=.62
        flow[k]*=1.65
      }
    }
    if(g.panel&&vertices[j].owner===g.id&&type!==R)plastic[k]*=.94
  }
  add([cabin],.12)
  add([engine],.34)
  add([cabin,engine],.072,[edge(engine)])
  add([boom,fin,...stabs],rigidity+.12)
  add([cabin,boom],.095,[edge(cabin)])
  for(let s=0;s<2;s++){
    const span=wings[s],root=edge(span[0]),stay=joints.find(j=>j.a===struts[s])
    adjust(root,.91)
    adjust(stay,.94)
    for(const g of span.slice(1))adjust(edge(g),.86)
    for(const g of span)add([g],rigidity)
    add([struts[s]],.52)
    add([cabin,span[0]],.055,[root,stay,edge(struts[s])])
    const spanJoints=span.slice(1).map(edge)
    add([cabin,...span],.044,[root,...spanJoints])
    add(span,.067,spanJoints)
  }
  for(const fit of fits)fit(xyz,true)
  return ()=>{for(const fit of fits)fit(xyz)}
}

// Project distances in mass-weighted pairs. The change in node position
// carries momentum into the next step. Only overstressed members acquire
// a new rest length. A rivet can lose its grip independently of its neighbors.
function terrain(f,p){
  if(f.env.riverBend)return (x,z)=>Landing.riverTerrain(p.s+x,p.x+z)-p.h
  const elevation=Landing.surfaceHeight(f.env,p.s)
  return (x,z)=>Landing.surfaceHeight(f.env,p.s+x)-elevation-p.h+
    (f.env.cliff?Landing.downslope(p.s+x,p.x+z):
      f.env.mesa || f.env.lake?Landing.relief(f.env,p.s+x,p.x+z):0)
}
// Share the water plane and signed bank distance between the solver
// and the spray, wake and submerged-wire effects. Coordinates here are
// relative to the aircraft at impact.
function waterSurface(f,p){
  const offshore=f.env.riverBend
    ? (x,z)=>62.5-Math.abs(p.x+z-Landing.riverWater(p.s+x))
    : (x,z)=>Landing.valleyShore(p.x+z)-(p.s+x)
  return {level:f.env.riverBend?0:Landing.lakeLevel,offshore,inLake:(x,z)=>offshore(x,z)>=0}
}
// The height field gives the lake's free surface. A point below it can
// still move in all three dimensions. Apply fluid forces once per time
// step, separately from the solid constraints on the bank.
function lakeForces(net,p,xyz,vel,dt,bursts,load,{level,inLake}){
  const waterline=level-p.h
  const wet=new Float32Array(net.vertices.length)
  const last=new Float32Array(net.groups.length).fill(-1)
  const floats=net.vertices.map(({owner,radius})=>{
    const g=net.groups[owner]
    // Displaced volume per unit mass, draft and drag. The engine is
    // dense, while the wing boxes and tail retain more air.
    const lift=g.tire?.22:g===net.engine?1.25:g===net.cabin?2.55:
      g.side?4.4:g===net.boom||net.stabs.includes(g)?2.8:g.panel?2.1:.65
    const draft=g.tire?radius*2:g===net.cabin?2.6:g.side?1:1.35
    const drag=g.tire?.035:g.side?.095:g===net.engine?.052:.078
    const broad=g.side||net.stabs.includes(g)
    const bow=g===net.engine||g.panel
    return {g,lift,draft,drag,broad,bow}
  })
  function step(time){
    for(let i=0,k=0;i<floats.length;i++,k+=3){
      const x=xyz[k],z=xyz[k+2],v=net.vertices[i]
      const depth=waterline-xyz[k+1]+v.radius
      if(depth<=0 || !inLake(x,z)){wet[i]=0;continue}
      const {g,lift,draft,drag,broad,bow}=floats[i]
      const fraction=sat(depth/draft)
      const vx=vel[k],vy=vel[k+1],vz=vel[k+2]
      const speed=Math.sqrt(vx*vx+vz*vz)
      // The pressure on a submerged wheel can pitch the whole airplane
      // forward through its strut. Never reverse a fast node in one step.
      const d=dt*fraction
      const slow=1/(1+d*(4+drag*speed))
      vel[k]*=slow;vel[k+2]*=slow
      const heave=broad?13+.55*Math.abs(vy):bow?10+.56*Math.abs(vy):6+.26*Math.abs(vy)
      const planing=(bow?.044:g===net.cabin?.024:0)*speed*speed
      vel[k+1]=(vy+d*(lift*GRAVITY+planing))/(1+d*heave)
      const closing=Math.max(0,-vy)
      if(speed>12 || closing>8)load(i,g,closing,speed,fraction)
      if(wet[i]<.06 && fraction>=.06){
        const energy=closing+.24*speed
        if(energy>6 && time-last[g.id]>.12){
          bursts.push({time,x,y:waterline,z,vx,vz,energy,kind:'splash',tire:!!g.tire})
          last[g.id]=time
        }
      }
      wet[i]=fraction
    }
  }
  return {step,inLake}
}
// Four weighted corners are enough for the detached concrete. Fit a
// rigid frame after each rock contact, so a corner can catch and turn
// the whole slab without adding it to the airframe's beam solver.
function freePanel(speed,drop){
  const {center,thickness,halfWidth,halfLength}=Landing.endPanel
  const pose=new Float64Array([...center,1,0,0,0,1,0,0,0,1])
  const corners=[]
  for(const x of [-halfWidth,halfWidth])for(const s of [-halfLength,halfLength]){
    const p=[center[0]+x,center[1]+s,center[2]]
    const v=[3.4,2+.18*speed,-drop*(.77+.082*x+.065*s)]
    corners.push({x,s,p,v,last:p.slice()})
  }
  function unit(i){
    const len=Math.hypot(pose[i],pose[i+1],pose[i+2])
    for(let j=i;j<i+3;j++)pose[j]/=len
  }
  function cross(j,k,i){
    for(let t=0;t<3;t++){
      const a=(t+1)%3,b=(t+2)%3
      pose[i+t]=pose[j+a]*pose[k+b]-pose[j+b]*pose[k+a]
    }
  }
  let quiet=0
  function step(dt){
    if(quiet>.25)return
    pose.fill(0)
    let budget=0,contacts=0
    for(const {x,s,p,v,last} of corners){
      v[2]-=GRAVITY*dt
      budget+=v[0]**2+v[1]**2+v[2]**2
      for(let i=0;i<3;i++){
        last[i]=p[i]
        p[i]+=dt*v[i]
      }
      const floor=Landing.downslope(p[1],p[0])+thickness/2
      if(p[2]<floor){
        contacts++
        // Slide down the local facet. The far left corner initially
        // bears against the torn joint while the outer edge dips.
        const a=Landing.downslope(p[1],p[0]-.5)-Landing.downslope(p[1],p[0]+.5)
        const b=Landing.downslope(p[1]-.5,p[0])-Landing.downslope(p[1]+.5,p[0])
        const push=Math.min(.4,floor-p[2])/(1+a*a+b*b)
        p[0]+=push*a;p[1]+=push*b;p[2]+=push
        const grip=Math.min(1,(p[2]>-8?.22:1.15)*push*Math.sqrt(1+a*a+b*b)/
          Math.max(.001,Math.hypot(p[0]-last[0],p[1]-last[1],p[2]-last[2])))
        for(let i=0;i<3;i++)p[i]+=grip*(last[i]-p[i])
      }
      for(let i=0;i<3;i++){
        pose[i]+=.25*p[i]
        pose[3+i]+=x*p[i]
        pose[6+i]+=s*p[i]
      }
    }
    unit(3);cross(3,6,9);unit(9);cross(9,3,6)
    let energy=0
    for(const {x,s,p,v,last} of corners)for(let i=0;i<3;i++){
      p[i]=pose[i]+x*pose[i+3]+s*pose[i+6]
      v[i]=(p[i]-last[i])/dt
      energy+=v[i]**2
    }
    // The broken corners dig into scree, especially when the broad
    // face hits a shelf. Let a resting slab sleep instead of creeping.
    quiet=contacts>=2 && energy<5?quiet+dt:0
    const damping=(.998-.021*contacts)*Math.min(1,Math.sqrt(budget/Math.max(.001,energy)))
    for(const {v} of corners)for(let i=0;i<3;i++)v[i]*=damping
  }
  return {pose,step}
}
function nearbyTrees(f,p){
  const trees=[]
  if(f.treeHit||f.rockHit||f.lightningHit||f.wreckHit){
    for(const tree of f.env.trees||[]){
      if(tree.s>p.s-35&&tree.s<p.s+600&&Math.abs(tree.x-p.x)<135)trees.push(tree)
    }
    if(f.treeHit&&!trees.includes(f.treeHit.tree))trees.push(f.treeHit.tree)
  }
  return trees
}
function simulate(net,f,p){
  const {vertices,beams,groups,joints,cabin,mid}=net
  const hz=40,substeps=3,dt=1/(hz*substeps),maxFrames=hz*MAX_DURATION
  const N=vertices.length,B=beams.length,P=N*3
  const xyz=new Float64Array(P),before=new Float64Array(P),vel=new Float64Array(P)
  const inv=new Float64Array(N),radius=new Float64Array(N),mu=new Float64Array(N)
  const from=new Uint16Array(B),to=new Uint16Array(B),left=new Float64Array(B),right=new Float64Array(B)
  const rest=new Float64Array(B),initial=new Float64Array(B),flow=new Float32Array(B),yieldAt=new Float32Array(B)
  const limit=new Float32Array(B),plastic=new Float32Array(B),fatigue=new Float32Array(B),gone=new Uint8Array(B)
  const stops=new Uint8Array(B)
  const gearMounts=joints.filter(j=>j.a.tire)
  const ties=beams.filter(b=>b.tie!==undefined)
  const failure=new Float32Array(B).fill(Infinity)
  const normal=new Float64Array(N),slip=new Float64Array(N),body=new Uint16Array(N)
  const height=terrain(f,p)
  let panel=f.env.cliff && Landing.endPanel, panelRelease=null, panelStrike=null, falling, panelTrack
  const loose=new Uint8Array(N)
  // The forest before the threshold is soft ground, even at a cliff
  // airport. Beside the strip, resolve loose ground per contact instead.
  const paved=!f.env.grass && p.s>=0 && p.s<=f.env.length && Math.abs(p.x)<=f.env.width/2
  const rock=f.reason==='Canyon impact' || f.reason==='Ridge strike'
  const soil=f.impactSurface?f.impactSurface==='soil':rock?false:f.env.cliff?
    p.s<0&&p.x<=Landing.rim(p.s):!paved
  const pavedTouchdown=paved && !soil && !!f.contact
  const leftEdge=f.env.cliff&&!f.impactSurface&&!soil?-f.env.width/2:-Infinity
  const trees=nearbyTrees(f,p)
  const marks=[],bursts=[],events=[],chips=[],contactTime=new Float32Array(groups.length).fill(-2)
  const water=(f.env.lake && p.s< -480 || f.env.riverBend && p.s<0)?waterSurface(f,p):null
  const lake=water?lakeForces(net,p,xyz,vel,dt,bursts,waterLoad,water):null
  const waterPressure=lake && new Float32Array(groups.length)
  // Let the bottom rise continuously into the bank. A vertical shoreline
  // would push a partly submerged airframe up several feet in one step.
  const bed=lake?(x,z)=>{
    const offshore=water.offshore(x,z)
    return offshore>0?water.level-p.h-.32*offshore:height(x,z)
  }:height
  const lastTrack=new Array(N)
  let follow=new Float32Array((maxFrames+1)*3)
  let track=new Int16Array((maxFrames+1)*P)
  const pitch=(p.pitch-Landing.REST_PITCH)*rad,bank=p.bank*rad,yaw=p.yaw*rad
  const ca=Math.cos(pitch),sa=Math.sin(pitch),cb=Math.cos(bank),sb=Math.sin(bank),cc=Math.cos(yaw),sc=Math.sin(yaw)
  const {s:vx,x:vz}=Landing.groundVelocity(f),vy=(f.contact?f.suspensionRate:f.vz)+(p.s>0?vx*f.env.slope:0)
  for(let i=0;i<N;i++){
    const v=vertices[i],a=i*3,up=v.y*cb-v.z*sb,z=v.z*cb+v.y*sb,x=v.x*ca-up*sa
    const g=groups[v.owner]
    xyz[a]=x*cc-z*sc;xyz[a+1]=v.x*sa+up*ca;xyz[a+2]=x*sc+z*cc
    vel[a]=vx-rad*f.pitchRate*xyz[a+1]
    vel[a+1]=vy+rad*(f.pitchRate*xyz[a]-f.rollRate*xyz[a+2])
    vel[a+2]=vz+rad*f.rollRate*xyz[a+1]
    radius[i]=v.radius;inv[i]=1/v.mass
    mu[i]=g.rolling?.035:g.tire?.145:g===net.props?.37:g===cabin?.72:.63
  }
  for(const {index:k,i,j,type,length,limit:cap} of beams){
    const [stiff,elastic,rate,max]=materials[type],coef=stiff/(inv[i]+inv[j])
    from[k]=3*i;to[k]=3*j
    left[k]=coef*inv[i];right[k]=coef*inv[j]
    if(beams[k].rebound)stops[k]=1
    rest[k]=initial[k]=length;limit[k]=cap
    yieldAt[k]=Math.max(.016,elastic*length)
    flow[k]=rate;plastic[k]=max*length
  }
  const brace=bending(net,inv)
  const fit=structure(net,xyz,limit,plastic,flow,yieldAt)
  // Peak local closing velocities (ft/s). Tires, skin, motor, and each
  // spar keep their own load. A tire tap cannot unload a wing.
  const shock=new Float32Array(groups.length),maxShock=new Float32Array(groups.length)
  // Retain the compressed length of a loaded rail. Only shorten a member
  // that was actually in compression. Box diagonals give way with it.
  const foldAt=new Uint8Array(B)
  const foldLimit=new Float32Array(B)
  for(const link of beams){
    const {i,j,index:k,length}=link,a=vertices[i],b=vertices[j],g=groups[a.owner]
    if(a.owner!==b.owner||link.joint||!length)continue
    if(g!==cabin&&g!==net.boom&&g!==net.engine&&!g.panel&&!g.side)continue
    // The chord, not the span, is compressed on a nose-down strike.
    // Retain spanwise bending when contact comes from the side instead.
    const normalFrac=Math.abs(xyz[3*i+1]-xyz[3*j+1])/length
    const frac=Math.max(normalFrac,Math.abs(g.axis===2?a.z-b.z:a.x-b.x)/length*.72)
    if(frac<.05)continue
    g.fold=0
    foldAt[k]=g.id+1
    const shortening=g===net.engine?.39:g.panel?.7:g.side?.64:g===net.boom?.64:.67
    const ratio=1-shortening
    foldLimit[k]=length*Math.sqrt(Math.max(.02,1-(1-ratio*ratio)*frac*frac))
  }
  const mounts=joints.map(j=>{
    const g=j.a.tire||j.a.panel?j.a:j.b
    const rated=g.panel?46:g===net.props?69:
      g===net.engine?105:g===cabin?101:j.name.includes('tip rib')?31:j.name.includes('outer spar')?47:g.side?65:78
    const remote=g.side&&j.name.includes('root')?.66:g===cabin?.59:g.panel?.52:.36
    return {j,remote,rated:rated*1.1,damage:0}
  })
  function shockAt(group,closure){
    if(closure>shock[group])shock[group]=closure
  }
  const spall=new Float32Array(groups.length)
  const rockLoad=new Float32Array(groups.length)
  // Paired floor beams and door posts share loads across each bulkhead.
  const target=[0,0],set=[0,0],axial=[0,0]
  const local=new Float64Array(P),members=beams.filter(l=>vertices[l.i].owner===cabin.id&&vertices[l.j].owner===cabin.id)
  const firewall=joints.find(j=>j.b===net.engine)
  const tailLap=joints.find(j=>j.a===net.boom&&j.b===cabin)
  const shellSeams=[tailLap,firewall,...joints.filter(j=>j.a.panel)]
  const crushLimit=.6
  // Permanent inward travel as a fraction of each bulkhead's span.
  // Keep separate peaks for the floor, roof and two walls. Multiple
  // solver passes on one rock must never count as separate impacts.
  const dentGoal=new Float64Array(4*cabin.rings.length),dent=new Float64Array(dentGoal.length)
  const shellYieldSpeed=35, shellCrushSpeed=56 // Normal closing speed in ft/s.
  let shellYielding=false,crumpled=false
  function loadShell(i,vn,nx,ny,nz){
    if(vn<=shellYieldSpeed)return
    const hit=cabin.rings.find(r=>r.ids.includes(i)),corner=hit.ids.indexOf(i)
    // Project the contact normal onto the actual post and crossbeam
    // just before impact. The cabin may have rolled over since touchdown.
    function inward(other){
      const a=3*i,b=3*other
      const x=before[b]-before[a],y=before[b+1]-before[a+1],z=before[b+2]-before[a+2]
      return sat((nx*x+ny*y+nz*z)/Math.max(.001,Math.hypot(x,y,z)))
    }
    const vertical=inward(hit.ids[corner^1]),lateral=inward(hit.ids[corner^2])
    const energy=sat((vn*vn-shellYieldSpeed**2)/(shellCrushSpeed**2-shellYieldSpeed**2))
    for(const [face,load] of [[corner&1,vertical],[2+(corner>>1),lateral]]){
      if(!load)continue
      for(let j=0;j<cabin.rings.length;j++){
        const k=4*j+face
        // Spread the load into adjacent bays. Reserve space for the
        // opposite wall without undoing an earlier dent in a tumble.
        const span=(cabin.rings[j].w-hit.w)/6.5
        const remaining=(face<2 ? .68 : .64)-dentGoal[k^1]
        const demand=Math.min(remaining,.58*energy*load/(1+span*span))
        if(demand<=dentGoal[k])continue
        dentGoal[k]=demand
        shellYielding=true
      }
    }
  }
  function loadRails(g,i,vn,vt){
    if(vn<21 || g!==cabin && (g!==net.engine || firewall.severed))return
    const v=vertices[i],side=v.z>0?1:0
    // Limited plowing work: the peak tangential force is bounded by normal force.
    // Horizontal speed alone cannot crush a sliding, upright cabin.
    const nose=sat((v.x+1)/5)
    const plow=vt*Math.min(vt,.61*vn)*nose
    const work=(vn*vn+.52*plow)*(g===cabin?1:.86)
    const demand=sat((work-30*30)/(72*72-30*30))**1.27
    if(demand<=target[side])return
    axial[side]=nose*(.46+.54*Math.max(sat(-sa),sat(plow/work)))
    target[side]=demand
  }
  function yieldRails(){
    if(!shellYielding&&set[0]>=target[0]&&set[1]>=target[1])return
    // Irreversible shortening. A bounded rate prevents a violent correction impulse.
    if(shellYielding){
      shellYielding=false
      for(let k=0;k<dent.length;k++){
        dent[k]=Math.min(dentGoal[k],dent[k]+dt*3.6)
        if(dent[k]<dentGoal[k])shellYielding=true
        if(dent[k]>.012)crumpled=true
      }
    }
    for(let i=0;i<2;i++)set[i]=Math.min(target[i],set[i]+dt*(3.6+4.8*target[i]))
    const strength=Math.max(...set)
    // Once the door posts collapse, the skin can no longer distribute
    // loads between the firewall and tail. Reduce the remaining grip
    // of each rivet. It still takes local displacement to tear it out.
    if(strength>crushLimit){
      const capacity=1-.86*(strength-crushLimit)/(1-crushLimit)
      for(const seam of shellSeams){
        if(seam.severed)continue
        for(const {index:k,limit:original} of seam.links){
          if(!gone[k])limit[k]=Math.min(limit[k],original*capacity)
        }
      }
    }
    const deep=sat((strength-.19)/.81)
    const axialPeak=Math.max(set[0]*axial[0],set[1]*axial[1])
    // The engine bay takes the first displacement. As the forward
    // bays compact, the load reaches the roof pillars and rear sills.
    // Integrate axial strain over each span to keep the ribs in order.
    for(let j=0;j<cabin.rings.length;j++){
      const ring=cabin.rings[j]
      const progress=sat((ring.w+4.2)/9.033)
      const door=sat((ring.w+2.6)/7.433)
      const ripple=j<=1||j===cabin.rings.length-1?0:(j%2?1:-1)
      const d=4*j
      const height=2*ring.du*(1+.09*ripple),width=2*ring.dv*(1-.1*ripple)
      for(const i of ring.ids){
        const v=vertices[i],s=v.z>0?1:0,a=3*i
        const load=.68*set[s]+.32*strength
        const travel=.68*set[s]*axial[s]+.32*axialPeak
        const lower=v.y<ring.u
        const taper=lower?1:.84+.105*deep
        const offset=travel*taper*((1-deep)*4.47*progress**2+deep*5.48*door*(.86+.14*door))
        const compression=load-(.59-.22*deep)*travel
        const h=Math.min(.76,progress*compression*(1+deep*.20))
        const wrinkle=ripple*deep*Math.sqrt(travel)*door*(s===1?1:.84)
        local[a]=v.x-offset
        local[a+1]=v.y+ring.du*h*(lower?1.34:-.64)+wrinkle*(lower?.21:-.16)+
          (lower?1:-1)*height*(1-h)*dent[d+(lower?0:1)]
        local[a+2]=v.z*(1+.12*load*progress*(lower?1:-.44))+
          (s?1:-1)*(wrinkle*(lower?.32:.25)-width*dent[d+2+s])
      }
    }
    // Cross-braces inherit the same new offsets, so they cannot inflate the crushed cell.
    for(const l of members){
      const k=l.index,a=from[k],b=to[k]
      const x=local[a]-local[b],y=local[a+1]-local[b+1],z=local[a+2]-local[b+2]
      rest[k]=initial[k]=Math.sqrt(x*x+y*y+z*z)
      foldAt[k]=0
    }
  }
  // A damaged leg can bend at the top while the axle and rim stay rigid.
  // Use only direct terrain contacts. A detached rolling part cannot keep
  // applying a crushing load to the rest of the airplane.
  const profile=[0.52, 1.05, 0.94, 0.4, 1.45]
  // If the high wheel starts more than a full stroke off the pavement,
  // let the low leg take a permanent set. Recoiling under the whole
  // airplane creates a spurious second hit as the other wheel arrives.
  const wheelGap=2*MAIN_HALF_TRACK*Math.abs(sb*ca)
  const elasticMains=!soil&&!f.departure&&wheelGap<=profile[2]
  const pads=new Map()
  for(const g of [...net.gear,...net.wings.map(side=>side.at(-1))]){
    const legs=g.tire
    const links=beams.filter(l=>{
      const a=vertices[l.i],b=vertices[l.j]
      return !l.joint&&!l.rebound&&(a.owner===g.id||b.owner===g.id)&&
        (a.owner===b.owner||l.tie!==undefined)
    })
    const seam=joints.find(j=>legs?j.a===g:j.b===g)
    if(!legs)for(const link of seam.links)limit[link.index]*=profile[4]
    pads.set(g,{g,links,seam,load:0,travel:0,bend:0})
  }
  let yielding=false
  function stressPad(g,closing,aft=false){
    const pad=pads.get(g)
    if(aft&&g.tire&&closing>12.5)g.rolling=false
    if(!pad||pad.seam.severed||closing<9||g.rolling)return
    const isNose=g===net.gear[1]
    const yieldSpeed=g.tire?(isNose?9.5:12.5):13
    const load=sat((closing**2-yieldSpeed**2)/((isNose?16:22)**2-yieldSpeed**2))
    if(load<=pad.load)return
    pad.load=load
    pad.aft=aft
    yielding=true
  }
  function yieldPads(){
    if(!yielding)return
    yielding=false
    for(const pad of pads.values()){
      const {g,load,travel,links,seam}=pad
      const isFront=g===net.gear[1]
      const spring=elasticMains&&g.tire&&!g.rolling&&!isFront
      if(spring&&load>0&&pad.remaining===undefined){
        pad.remaining=0; pad.initialHit=shock[g.id]
        pad.soft=0
      }
      const unload=spring&&load>0&&travel>=load
      if(unload){
        // Let the legs splay, then recoil as the vertical load falls.
        // Beyond the elastic range a bent leg retains a permanent offset.
        const v=pad.initialHit
        pad.remaining=Math.max(pad.remaining,sat((v-30)/18))
        pad.soft=Math.min(1,pad.soft+dt*7)
        if(pad.soft===1&&pad.relaxed)continue
        pad.relaxed=pad.soft===1
      }
      if((travel>=load&&!unload)||seam.severed)continue
      pad.travel=Math.min(load,travel+dt*(spring?12:g.tire?8:3))
      if(pad.aft&&!isFront){
        // Retain the plastic part of the measured setback. Otherwise the
        // intact stays spring the hub forward again as it clears the lip.
        const [hub,,mount]=g.rings
        let setback=hub.u-mount.u
        for(let i=0;i<4;i++)setback+=(xyz[3*mount.ids[i]]-xyz[3*hub.ids[i]])*.25
        pad.travel=Math.max(pad.travel,Math.min(load,setback*.32))
      }
      const q=unload?load*(1-pad.soft*(1-pad.remaining)):pad.travel
      pad.bend=q
      if(!pad.logged&&load>.08&&(pad.logged=true))events.push({time,part:g.name,kind:'bend'})
      if(pad.travel<load||spring&&!pad.relaxed)yielding=true
      const nose=g===net.gear[1]
      // Handle a strut folding aft, spring gear splaying out and the
      // outboard rib kinking upward, about their own local mounting line.
      if(!g.tire)g.hinged=true
      const a=profile[3]*q,cs=Math.cos(a),sn=Math.sin(a)
      function offset(i,out){
        const v=vertices[i]
        let {x,y,z}=v
        if(v.owner===g.id){
          if(g.tire&&y<1.7&&pad.aft&&!nose){
            // A solid face loads the main leg in shear. The axle swings
            // aft and draws inward as it folds up around the upper lug.
            x-=2.16*q
            y+=1.15*q*q
            z-=.64*q*q*Math.sign(z)
          }else if(g.tire&&y<1.7){
            // The fork retracts up toward the belly, with the lower arm
            // driven aft as the strut reaches the end of its stroke.
            if(nose&&!soil){
              const up=sat((Math.min(maxShock[net.gear[0].id],maxShock[net.gear[2].id])-15)/6)*sat((.19-Math.abs(sa))*8)
              x+=q*q*(up*1.95-.34)
              y-=q*up*.51
              y+=q*.16
            }
            x-=q*(nose?profile[0]:.2)
            y+=q*(nose?profile[1]:profile[2])
            if(!nose)z+=q*profile[2]*Math.sign(z)*.59
          }else if(!g.tire&&Math.abs(z)>16){
            const dy=y-7,dz=Math.abs(z)-15.5
            y=7+sn*dz+cs*dy;z=g.side*(15.5+cs*dz-sn*dy)
            x-=a*.42
          }
        }
        out[0]=x;out[1]=y;out[2]=z
      }
      const u=[],v=[]
      for(const link of links){
        const k=link.index
        if(gone[k])continue
        offset(link.i,u);offset(link.j,v)
        const d=Math.sqrt((v[0]-u[0])**2+(v[1]-u[1])**2+(v[2]-u[2])**2)
        if(Math.abs(d-link.length)<.0001&&!unload)continue
        rest[k]=initial[k]=d
        if(foldAt[k])foldLimit[k]=Math.min(foldLimit[k],d)
      }
    }
  }


  // Water entry loads the exposed part before its neighbors slow down.
  // Pass the pressure into the same bending and joint solver as a strike,
  // without forcing the displaced nodes back up to the water surface.
  function waterLoad(i,g,down,speed,fraction){
    const entry=Math.sqrt(fraction)
    const drag=g.tire?.34:g.panel?.38:g.side?.23:.16
    const load=entry*Math.hypot(.86*down,drag*speed)
    shockAt(g.id,load)
    waterPressure[g.id]=Math.max(waterPressure[g.id],load)
    if(g.tire||g.side)stressPad(g,load*.72,!!g.tire)
    if(g===net.engine||g===cabin)loadRails(g,i,.78*down*entry,speed*.65)
  }
  function absorb(){
    yieldPads()
    yieldRails()
    // A bent front leg loads the firewall before the engine hits the
    // runway. Small amounts of set stay in the forward posts and floor.
    const leg=shock[noseLeg.id]
    if(!soil&&leg>10&&noseLeg.mounted&&!f.departure){
      const warp=.135*sat((leg-10)/16)
      for(let side=0;side<2;side++){
        const demand=warp*(1+(side?1:-1)*clamp(sb,-.28,.28))
        if(target[side]<demand){target[side]=demand;axial[side]=.26}
      }
    }
    const core=shock[cabin.id],motor=shock[net.engine.id]
    for(const m of mounts){
      const {j,remote,rated}=m
      if(j.severed)continue
      if(lake){
        // A broadside panel catches much more water than the recessed
        // motor. Accumulate only excess load on its actual fasteners.
        const part=j.a.tire||j.a.panel?j.a:j.b
        const strength=part.tire?(part===noseLeg?21:28):part.panel?23:rated*.8
        const overload=waterPressure[part.id]/strength-1
        if(overload>0)for(const {index:k,limit:base} of j.links){
          if(!gone[k])fatigue[k]+=dt*10*overload**2*j.links[0].limit/base
        }
      }
      // Mounting feet are loaded through the legs and fasteners, not
      // automatically weakened by the peak closing speed of the cabin.
      if(j.a.tire){
        const shockLeg=shock[j.a.id]
        const spring=pads.get(j.a)
        const strain=sat(((spring.initialHit?Math.min(shockLeg,Math.max(0,spring.initialHit)+3):shockLeg)-23)/45)
        if(strain>m.damage){
          const loss=(1-.74*strain)/(1-.74*m.damage)
          m.damage=strain
          for(const link of j.links)limit[link.index]*=loss
        }
        continue
      }
      // Successive strikes on the rock can finish a partially torn
      // fitting. Count the peak once per step, weighted toward the
      // strained fasteners at the joint that actually took the hit.
      const hit=Math.max(rockLoad[j.a.id],rockLoad[j.b.id])
      if(hit>16){
        const work=sat((hit-16)/34)
        for(const {index:k} of j.links)if(!gone[k]){
          const a=from[k],b=to[k]
          const length=Math.hypot(xyz[b]-xyz[a],xyz[b+1]-xyz[a+1],xyz[b+2]-xyz[a+2])
          const strain=Math.abs(length-rest[k])/limit[k]
          fatigue[k]+=.37*work*work*(.45+.55*sat(strain*3))
        }
      }
      const local=Math.max(shock[j.a.id],shock[j.b.id])
      const load=Math.max(local,core*remote,motor*remote)/rated
      if(load<.55)continue
      const damage=sat((load-.55)**2*.94)
      if(damage<=m.damage)continue
      const loss=(1-damage*.967)/(1-m.damage*.967)
      m.damage=damage
      for(const link of j.links)limit[link.index]*=loss
    }
    for(let i=0;i<shock.length;i++){
      const g=groups[i]
      // Keep only the energy in excess of the previous maximum. Repeated
      // visits of a contact during the solver passes must not add energy.
      if(g.side&&shock[i]>Math.max(58,maxShock[i])){
        spall[i]=Math.sqrt(shock[i]**2-Math.max(58,maxShock[i])**2)
      }
      maxShock[i]=Math.max(maxShock[i],shock[i])
      const pressure=Math.max(maxShock[i],g===cabin?motor*.88:0)
      const buckled=g===cabin&&(crumpled||Math.max(...set)>.012)
      g.fold=buckled ? .3 : sat((pressure-(g.side?30:39))/72)
    }
  }
  // Suppress spring-back from positional constraint corrections after
  // crushing metal. No change to live wheel bounce or free fall.
  function dissipate(){
    const load=Math.max(maxShock[cabin.id],maxShock[net.engine.id])
    if(load<26||catchLoad&&load<45)return
    const severe=sat((load-26)/72)
    for(let i=0;i<N;i++){
      const k=3*i,g=vertices[i].owner
      const impact=Math.max(severe*.56,sat((maxShock[g]-30)/83))
      if(normal[i]>.002&&vel[k+1]>0)vel[k+1]*=1-.86*impact
      if(vel[k+1]>3){
        const rebound=vel[k+1]-3
        vel[k+1]=3+rebound/(1+.077*impact*rebound)
      }
      if(impact>.32&&normal[i]>.008){
        const scale=1-.15*impact
        vel[k]*=scale;vel[k+2]*=scale
      }
    }
  }
  let time=0,treeContact=false
  function spark(i,kind,energy,dirt=false){
    const j=3*i,id=vertices[i].owner
    if(time-contactTime[id]<.088||bursts.length>=64)return
    contactTime[id]=time
    bursts.push({time,x:xyz[j],y:xyz[j+1],z:xyz[j+2],vx:vel[j],vz:vel[j+2],kind,energy,soil:dirt})
  }
  // Light fragments come from the actual failed fitting. Their departure
  // speed and scatter depend on the local impulse. The wire scraps are
  // cosmetic and never enter the broad-phase contact solver.
  function fragments(joint,i){
    if(chips.length>=48)return
    const k=3*i,id=vertices[i].owner
    const kick=Math.max(shock[id],maxShock[id],maxShock[joint.a.id],maxShock[joint.b.id])
    if(kick<34)return
    const count=Math.min(48-chips.length,Math.floor(kick/52)+1)
    for(let n=0;n<count;n++){
      const seed=i*.8+joint.id*2.71+n*7.31
      const rnd=j=>.5+.5*Math.sin(seed*4.8+j*19.79)
      const spread=Math.min(42,kick)*(.25+.54*rnd(1))
      const theta=seed+Math.PI*n
      chips.push({time,x:xyz[k],y:xyz[k+1],z:xyz[k+2],
        vx:vel[k]*(.31+.42*rnd(2))+Math.cos(theta)*spread,
        vy:Math.min(kick,125)*(.035+.14*rnd(3)),
        vz:vel[k+2]*.55+Math.sin(theta)*spread,theta,
        spin:(rnd(4)-.5)*31,len:.23+.56*rnd(5)})
    }
  }
  // Rebuild connected islands only when a joint fails. This keeps skin on
  // each side of a tear independent without any timer-based part spawns.
  let detached=false,dirty=true
  const islands=new Uint16Array(groups.length)
  function partition(){
    for(const g of groups)islands[g.id]=g.id
    for(const j of connections){
      if(j.severed)continue
      const a=islands[j.a.id],b=islands[j.b.id]
      for(let k=0;k<islands.length;k++)if(islands[k]===b)islands[k]=a
    }
    for(let k=0;k<N;k++)body[k]=islands[vertices[k].owner]
    dirty=false
  }
  // Structural links within intact subassemblies also define connectivity.
  const permanent=[]
  for(let k=0;k<B;k++)if(!limit[k]&&beams[k].tie===undefined){
    const a=vertices[beams[k].i].owner,b=vertices[beams[k].j].owner
    if(a!==b&&!permanent.some(e=>e.a.id===a&&e.b.id===b))permanent.push({a:groups[a],b:groups[b]})
  }
  const connections=joints.concat(permanent)
  // Once a mount starts peeling, slack in its open fasteners gives
  // the bent leg a lever arm against the last attached corner.
  function pry(){
    for(const j of gearMounts){
      if(!j.count||j.severed)continue
      let gap=0
      for(const {index:k} of j.links)if(gone[k]){
        const a=from[k],b=to[k]
        gap+=Math.abs(Math.hypot(xyz[b]-xyz[a],xyz[b+1]-xyz[a+1],xyz[b+2]-xyz[a+2])-initial[k])
      }
      const lever=gap/(j.links.length-j.count)
      if(lever<.25)continue
      for(const {index:k} of j.links)if(!gone[k])fatigue[k]+=Math.min(.051,(lever-.25)*.045)
    }
  }
  function solveLinks(pass){
    for(const link of ties)if(gone[link.tie]){gone[link.index]=1;failure[link.index]=failure[link.tie]}
    for(let k=0;k<B;k++){
      if(gone[k])continue
      const a=from[k],b=to[k]
      const x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2]
      const length=Math.sqrt(x*x+y*y+z*z)
      if(length<1e-8||stops[k]&&length<rest[k])continue
      if(foldAt[k]&&length<rest[k]){
        const g=groups[foldAt[k]-1]
        if(g.fold>0){
          const delta=rest[k]-Math.max(length,foldLimit[k])
          if(delta>rest[k]*.014){
            const set=delta*g.fold*.86
            rest[k]-=set;initial[k]=Math.min(initial[k],rest[k])
          }
        }
      }
      const err=length-rest[k],mag=Math.abs(err)
      if(pass===0){
        const cap=limit[k]
        if(cap){
          if(mag>cap*.42||fatigue[k]>.56){
            const overload=mag/cap
            const joint=beams[k].joint, lug=joint.a.tire
            const stress=(overload-.42)**2
            fatigue[k]+=lug?Math.min(.083,stress*.28):stress*.35
            if(!lug&&overload>1||fatigue[k]>.56){
              gone[k]=1;failure[k]=time
              spark(beams[k].i,'metal',mag*68)
              joint.count=(joint.count||0)+1
              if(joint.count>1&&joint.count/joint.links.length>.24){
                // Lost fasteners put additional stress on surviving ones.
                for(const l of joint.links)limit[l.index]*=lug?.847:joint.links.length>5?.81:.83
              }
              if(joint.count===1)events.push({time,part:joint.name,kind:'first'})
              if(joint.count===joint.links.length){
                if(joint.a.tire){
                  joint.a.rolling=false;joint.a.mounted=false
                  for(const i of joint.a.nodes)mu[i]=.76
                }
                joint.severed=time;dirty=true;detached=true
                fragments(joint,beams[k].i)
                events.push({time,part:joint.name,kind:'tear'})
              }
              continue
            }
          }
        }else if(mag>yieldAt[k]&&!stops[k]){
          const d=(mag-yieldAt[k])*flow[k]*Math.sign(err),p=plastic[k]
          rest[k]=initial[k]+clamp(rest[k]-initial[k]+d,-p,Math.min(p*.26,initial[k]*.034))
          if(foldAt[k])rest[k]=Math.max(rest[k],foldLimit[k])
        }
      }
      const give=foldAt[k]&&err<0?groups[foldAt[k]-1].fold:0
      const s=err/length*(1-.68*give),u=s*left[k],v=s*right[k]
      xyz[a]+=u*x;xyz[a+1]+=u*y;xyz[a+2]+=u*z
      xyz[b]-=v*x;xyz[b+1]-=v*y;xyz[b+2]-=v*z
    }
  }
  // Contact a vertical trunk along a swept spar segment, not just at
  // the closest node. The reaction is distributed at the contact fraction.
  const edges=beams.filter(({i,j})=>{
    const a=vertices[i],b=vertices[j]
    return a.owner===b.owner && (Math.abs(a.z-b.z)>.58||Math.abs(a.x-b.x)>.96)
  })
  const woodLoad=new Float64Array(groups.length)
  function trunk(tree,swept=false){
    const tx=tree.s-p.s,tz=tree.x-p.x,top=height(tx,tz)+tree.h
    for(let k=0;k<edges.length;k++){
      const {i,j}=edges[k],a=3*i,b=3*j
      const ax=xyz[a]-tx,az=xyz[a+2]-tz
      if(Math.abs(ax)>7||Math.abs(az)>7||xyz[a+1]>top+1)continue
      const ex=xyz[b]-xyz[a],ez=xyz[b+2]-xyz[a+2]
      const t=sat(-(ex*ax+ez*az)/(ex*ex+ez*ez+1e-9)),u=1-t
      const x=ax+t*ex,z=az+t*ez,d2=x*x+z*z
      const h=xyz[a+1]+t*(xyz[b+1]-xyz[a+1])-(top-tree.h)
      const wood=Landing.treeProfile(tree,h).wood
      if(!wood||h<0)continue
      const r=wood+Math.max(radius[i],radius[j])
      let penetration=0,nx=0,nz=0
      if(swept){
        // Catch a thin trunk even if a spar would cross its center within
        // one 120 Hz step. Resolve against the entry side of the circle.
        const x0=before[a]*u+before[b]*t-tx,z0=before[a+2]*u+before[b+2]*t-tz
        const dx=x-x0,dz=z-z0,A=dx*dx+dz*dz,B=x0*dx+z0*dz,C=x0*x0+z0*z0-r*r
        if(B<0&&A>1e-12&&B*B>=A*C){
          const arrival=C<0?0:C/(-B+Math.sqrt(B*B-A*C))
          if(arrival<=1){
            nx=x0+arrival*dx;nz=z0+arrival*dz
            const base=Math.sqrt(nx*nx+nz*nz)
            if(base>1e-6){
              nx/=base;nz/=base
              penetration=Math.max(0,r-x*nx-z*nz)
            }
          }
        }
      }
      if(!penetration&&(d2>r*r||d2<1e-10))continue
      if(!penetration){
        const distance=Math.sqrt(d2)
        nx=x/distance;nz=z/distance;penetration=r-distance
      }
      const closure=-((u*vel[a]+t*vel[b])*nx+(u*vel[a+2]+t*vel[b+2])*nz)
      shockAt(vertices[i].owner,closure)
      const shift=penetration/(u*u*inv[i]+t*t*inv[j])
      // Total mass-weighted correction for the two ends of this member.
      woodLoad[vertices[i].owner]+=shift
      const A=shift*u*inv[i],C=shift*t*inv[j]
      xyz[a]+=A*nx;xyz[a+2]+=A*nz;xyz[b]+=C*nx;xyz[b+2]+=C*nz
      if(!treeContact){
        treeContact=true;spark(i,'wood',22)
        events.push({time,part:groups[vertices[i].owner].name,kind:'tree'})
      }
    }
  }
  // A trunk can pin a spar while the rest of the panel is still travelling
  // forward. Cap extension inside that panel, leaving the fasteners free
  // to tear. Only used while a trunk is in contact.
  const spars=trees.length?beams.filter(b=>b.type===SPAR&&vertices[b.i].owner===vertices[b.j].owner):[]
  function tension(){
    for(const {index:k} of spars){
      const a=from[k],b=to[k],x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2]
      const d2=x*x+y*y+z*z,max=initial[k]*1.035
      if(d2<=max*max)continue
      const err=.6*(1-max/Math.sqrt(d2)),u=err*left[k],v=err*right[k]
      xyz[a]+=u*x;xyz[a+1]+=u*y;xyz[a+2]+=u*z
      xyz[b]-=v*x;xyz[b+1]-=v*y;xyz[b+2]-=v*z
    }
  }
  // Loose sections can collide with the rest of the wreck. A small bin
  // grid keeps pairs local, and no bins are populated before a separation.
  const bins=new Int16Array(1024),next=new Int16Array(N)
  const key=(x,y,z)=>(x*73+y*283+z*517)&1023
  function pieces(){
    if(dirty)partition()
    bins.fill(-1)
    for(let i=0;i<N;i++){
      const j=3*i,x=Math.floor(xyz[j]/1.6),y=Math.floor(xyz[j+1]/1.6),z=Math.floor(xyz[j+2]/1.6)
      const slot=key(x,y,z)
      next[i]=bins[slot];bins[slot]=i
    }
    const main=islands[cabin.id]
    for(let i=0;i<N;i++){
      if(body[i]===main)continue
      const a=i*3,X=Math.floor(xyz[a]/1.6),Y=Math.floor(xyz[a+1]/1.6),Z=Math.floor(xyz[a+2]/1.6)
      for(let x=X-1;x<=X+1;x++)for(let y=Y-1;y<=Y+1;y++)for(let z=Z-1;z<=Z+1;z++){
        for(let j=bins[key(x,y,z)];j!==-1;j=next[j]){
          if(body[j]===body[i]||body[j]!==main&&j<i)continue
          const b=3*j,u=xyz[b]-xyz[a],v=xyz[b+1]-xyz[a+1],w=xyz[b+2]-xyz[a+2]
          const r=Math.max(.19,radius[i])+Math.max(.19,radius[j]),d2=u*u+v*v+w*w
          if(d2>=r*r||d2<1e-8)continue
          const d=Math.sqrt(d2),ds=.27*(r-d)/(d*(inv[i]+inv[j]))
          const q=ds*inv[i],s=ds*inv[j]
          xyz[a]-=q*u;xyz[a+1]-=q*v;xyz[a+2]-=q*w
          xyz[b]+=s*u;xyz[b+1]+=s*v;xyz[b+2]+=s*w
        }
      }
    }
  }
  // The obstacles are fixed in world space. Convert their collision boxes to
  // the solver frame once. X is along the runway, Z is across it.
  const obstacles=f.env.wreck?.boxes?.map(b=>({
    x:b.s-p.s, y:b.h-p.h, z:b.x-p.x, rx:b.rs, ry:b.rh, rz:b.rx
  }))||[]
  for(const slab of f.env.slabLips||[]){
    const {s,x,h,width,skew,length}=slab
    obstacles.push({x:s-p.s+length/2,y:h/2-p.h,z:x+width/2-p.x,rx:length/2,ry:h/2,rz:width/2,skew,slab})
  }
  let obstacleContact=false
  function obstacle(box){
    for(let i=0,k=0;i<N;i++,k+=3){
      const r=radius[i],tire=r>.5
      if(!tire&&Math.abs(xyz[k+1]-box.y)>box.ry+r)continue
      let x=xyz[k],y=xyz[k+1],z=xyz[k+2],old=before[k]
      // Treat the four consecutive hub nodes as one tire. Resolving four
      // separate spheres would let the rim split around a sharp corner.
      if(tire){
        for(let a=k+3;a<=k+9;a+=3){
          x+=xyz[a];y+=xyz[a+1];z+=xyz[a+2];old+=before[a]
        }
        x*=.25;y*=.25;z*=.25;old*=.25
        k+=9;i+=3
      }
      const skew=box.skew||0
      const station=p.s+x
      x-=box.x+skew*(z-box.z+box.rz)
      const px=box.rx+r-Math.abs(x)
      if(px<=0)continue
      z-=box.z
      // Match the outer tread of the flight model (4.1 ft main offset).
      const reach=tire?.24+(vertices[i].owner===noseLeg.id?0:4.1-MAIN_HALF_TRACK):r
      const pz=box.rz+reach-Math.abs(z)
      if(pz<=0)continue
      // The full slab tips down both outboard and aft. It ends at the
      // actual break, so a wheel in a washout still loses its support.
      const slab=box.slab
      if(slab && p.x+z+box.z>Landing.rim(station))continue
      const half=slab?Landing.slabHeight(slab,sat((z+box.rz)/slab.width),sat((x+box.rx)/slab.length))/2:box.ry
      y-=slab?box.y+half-box.ry:box.y
      const py=half+r-Math.abs(y)
      if(py<=0)continue
      let axis=0,delta=px*Math.sign(x||-1)
      // Prefer the entry face to the nearest face. Flight may hand
      // over the tire a fraction of one step into the obstacle.
      if(old-box.x-skew*(z+box.rz)< -box.rx-r+.001 || tire&&(slab?x+box.rx<.75:time===dt&&x<0)){
        delta=-(box.rx+r+x)
      }else{
        if(py<px&&py<pz){axis=1;delta=py*Math.sign(y||1)}
        else if(pz<px){axis=2;delta=pz*Math.sign(z||1)}
      }
      const slope=axis===0?skew:0
      const closing=-Math.sign(delta)*(vel[k+axis]-slope*vel[k+2])/Math.sqrt(1+slope*slope)
      delta/=1+slope*slope
      const g=groups[vertices[i].owner]
      // A folded wheel scrubs sideways on rough concrete. Only friction
      // on top of the slab acts along the runway, scaled by contact load.
      let dragLimit=0
      if(slab&&axis===1&&delta>0){
        const folded=tire&&(!g.mounted||pads.get(g).aft)
        dragLimit=(folded?.8:mu[i])*delta
      }
      for(let a=k-(tire?9:0);a<=k;a+=3){
        xyz[a+axis]+=delta
        xyz[a+2]-=slope*delta
        if(dragLimit){
          const dx=xyz[a]-before[a],dz=xyz[a+2]-before[a+2]
          const drag=Math.min(1,dragLimit/Math.max(1e-9,Math.sqrt(dx*dx+dz*dz)))
          xyz[a]-=drag*dx
          xyz[a+2]-=drag*dz
        }
      }
      if(closing<=0)continue
      shockAt(g.id,closing)
      stressPad(g,closing,tire&&axis===0&&delta<0)
      if(g===cabin||g===net.engine)loadRails(g,i,closing,Math.hypot(vel[k+(axis+1)%3],vel[k+(axis+2)%3]))
      if(g===cabin&&closing>shellYieldSpeed){
        const sign=Math.sign(delta)/Math.sqrt(1+slope*slope)
        loadShell(i,closing,axis===0?sign:0,axis===1?sign:0,axis===2?sign:-slope*sign)
      }
      if(closing>12)spark(i,'metal',closing)
      if(!obstacleContact){
        events.push({time,part:g.name,kind:slab?'slab':'wreck'})
        obstacleContact=true
      }
    }
  }
  function wall(){
    const rock=f.env.wall
    for(let i=0,j=0;i<N;i++,j+=3){
      const x=p.x+xyz[j+2]
      if(x> -15)continue
      const s=p.s+xyz[j],h=xyz[j+1]+p.h
      const limit=Landing.rockLimit(rock,s,h),depth=limit+radius[i]-x
      if(depth<=0)continue
      const ahead=Landing.rockLimit(rock,s+1,h)
      const below=Landing.rockLimit(rock,s,h-1)
      const nx=Number.isFinite(ahead)?limit-ahead:0,ny=Number.isFinite(below)?below-limit:0
      const d=Math.min(.25,depth)/(1+nx*nx+ny*ny)
      xyz[j]+=d*nx;xyz[j+1]+=d*ny;xyz[j+2]+=d
      if(d>.04)spark(i,'spark',d/dt)
    }
  }
  const brokenCorner=Landing.endLip.at(-1)[1]
  let weightOnWheels=false,hitShoulder=false,hitElsewhere=false
  function breakPanel(group,s,x,closing){
    panelRelease=time
    panelStrike=group===cabin?'Belly':'Tail'
    events.push({time,kind:'release',part:'Runway slab',strike:group.name,s,x})
    const drop=clamp(closing,0,18)
    falling=freePanel(vx,drop)
    shockAt(group.id,drop)
    // The joint briefly catches the airframe before tearing. Absorb
    // part of the downward motion without bouncing the plane up.
    for(let j=1;j<P;j+=3)before[j]+=clamp(xyz[j]-before[j],-dt*drop*.38,0)
    for(const [X,S] of [panel.joint[4],panel.joint.at(-3)]){
      bursts.push({time,x:S-p.s,y:-p.h,z:X-p.x,vx:16,vz:3,kind:'spark',energy:drop*2,soil:true})
    }
    panelTrack=new Float32Array((maxFrames+1)*12)
    panelTrack.set(falling.pose,frames*12)
    panel=null
  }
  // The lip can catch the skin between two frames, especially under
  // the long tail bays after both mains have cleared. Use the deformed
  // underside before resolving ground contact. Tires alone cannot trip it.
  const underside=f.departure?.end?[cabin,net.boom,...net.stabs]:null
  function panelContact(){
    for(const g of underside){
      const side=g.axis===2?1:2 // lower corners of a rib or fuselage frame
      for(let i=1;i<g.rings.length;i++){
        const r=g.rings[i-1],q=g.rings[i]
        const a=3*r.ids[0],b=3*r.ids[side],c=3*q.ids[0],d=3*q.ids[side]
        if(p.s+Math.min(xyz[a],xyz[b],xyz[c],xyz[d])>panel.end ||
           p.h+Math.min(xyz[a+1],xyz[b+1],xyz[c+1],xyz[d+1])>.25 ||
           p.h+Math.max(xyz[a+1],xyz[b+1],xyz[c+1],xyz[d+1])< -panel.thickness)continue
        const steps=Math.ceil(Math.abs(q.w-r.w)/.4)
        for(let j=0;j<=steps;j++){
          const t=j/steps,u=1-t
          const ha=p.h+u*xyz[a+1]+t*xyz[c+1],hb=p.h+u*xyz[b+1]+t*xyz[d+1]
          if(Math.min(ha,hb)>.25)continue
          for(let k=0;k<=4;k++){
            const v=k*.25,w=1-v,h=w*ha+v*hb
            if(h>.25 || h< -panel.thickness)continue
            const s=p.s+w*(u*xyz[a]+t*xyz[c])+v*(u*xyz[b]+t*xyz[d])
            const x=p.x+w*(u*xyz[a+2]+t*xyz[c+2])+v*(u*xyz[b+2]+t*xyz[d+2])
            if(!panel.contains(s,x) || h>panel.height(s,x)+.06)continue
            const vy=w*(u*vel[a+1]+t*vel[c+1])+v*(u*vel[b+1]+t*vel[d+1])
            return breakPanel(g,s,x,-vy)
          }
        }
      }
    }
  }
  function surface(){
    if(panel && underside)panelContact()
    for(let i=0,j=0;i<N;i++,j+=3){
      const X=xyz[j],Z=xyz[j+2]
      // The rollout hands off when the nose axle passes the lip. Its
      // trailing tire and fork nodes must not prop the plane back up
      // on a surface the wheel has already rolled off.
      const onPanel=panel && panel.contains(p.s+X,p.x+Z) &&
        !(f.departure?.panel && vertices[i].owner===noseLeg.id && vertices[i].y<2)
      const ground=onPanel?panel.height(p.s+X,p.x+Z)-p.h:bed(X,Z)
      const depth=ground+radius[i]-xyz[j+1]
      if(depth<=0)continue
      // The broken edge cuts across the runway end. Keep the exact
      // terrain height but average the normal across its jagged ledges
      // so a rolling tire can pivot around the edge without snagging.
      const corner=f.env.cliff&&p.s+X>=brokenCorner
      const cliff=corner||f.env.cliff&&p.x+Z>Landing.innerLimit
      const across=cliff&&!onPanel?p.x+Z-Landing.rim(p.s+X):-Infinity
      const lip=corner&&across>-1.5&&across<4
      const slope=f.env.riverBend ? ground!==-p.h : (f.env.mesa || f.env.lake) && ground< -p.h
      const edge=lip||across>0||cliff&&!f.departure||slope
      const arm=lip?2:.2
      const nx=onPanel?(panel.height(p.s+X-.2,p.x+Z)-panel.height(p.s+X+.2,p.x+Z))/.4:
        edge?(bed(X-arm,Z)-bed(X+arm,Z))/(2*arm):p.s+X>0?-f.env.slope:0
      const nz=onPanel?(panel.height(p.s+X,p.x+Z-.2)-panel.height(p.s+X,p.x+Z+.2))/.4:
        edge?(bed(X,Z-arm)-bed(X,Z+arm))/(2*arm):0
      // Resolve tire compression progressively across substeps, including
      // the suspension travel left over from the last rollout sample.
      const g=groups[vertices[i].owner]
      // A sliding wreck can straddle the pavement. Only contacts on the
      // dirt shoulder or down the slope dig in and throw up dust.
      const shoulder=p.x+Z<leftEdge&&across<=0
      const rough=across>=4||shoulder||slope && (f.env.mesa || f.env.riverBend)
      // Loose material gives under a tire or edge of sheet metal.
      const pen=depth-(soil?sink(g):rough?(g.tire?.12:.055):0)
      if(pen<=0)continue
      if(shoulder)hitShoulder=true
      else hitElsewhere=true
      const n2=1+nx*nx+nz*nz,len=Math.sqrt(n2)
      const closing=-(vel[j]*nx+vel[j+1]+vel[j+2]*nz)/len
      if(rough){
        // Keep the impact dust on rock faces, but only cut tracks in
        // the shallower soil on the shelves and the canyon floor.
        if((f.env.mesa || f.env.riverBend) && slope && n2>1+.6*.6)loose[i]=2
        else if(!loose[i])loose[i]=1
        if(g.rolling&&closing>9)g.rolling=false
      }
      const wheel=g.tire&&!g.rolling&&radius[i]>.5&&g.mounted
      if(wheel)weightOnWheels=true
      const press=g.rolling?pen-.94*Math.min(.38,pen):
        g.tire&&radius[i]>.5?pen-.84*Math.min(.16,pen):pen
      const d=press/n2
      xyz[j]+=nx*d;xyz[j+1]+=d;xyz[j+2]+=nz*d
      if(g.tire||g.side)stressPad(g,closing)
      normal[i]+=d*len
      shockAt(vertices[i].owner,closing)
      if(closing>21&&(g===net.engine||g===cabin)){
        loadRails(g,i,closing,Math.sqrt(Math.max(0,vel[j]**2+vel[j+1]**2+vel[j+2]**2-closing**2)))
        // Soft ground already absorbs impact through sink and plowing.
        if(g===cabin&&!soil&&!shoulder)loadShell(i,closing,nx/len,1/len,nz/len)
      }
      if(!grounded&&vertices[i].owner===cabin.id)grounded=true
      const x=xyz[j]-before[j],y=xyz[j+1]-before[j+1],z=xyz[j+2]-before[j+2]
      const vn=(nx*x+y+nz*z)/n2,tx=x-vn*nx,ty=y-vn,tz=z-vn*nz
      const s=Math.sqrt(tx*tx+ty*ty+tz*tz)
      if(s<1e-7)continue
      const rolling=!soil&&wheel&&Math.abs(sa)<.25
      // Packed dirt drags even on a shallow skid. Limit how hard it
      // catches a buried tire compared with the broken rock below the lip.
      let grip=shoulder?.85+.5*sat(pen/.14):rough?.42+2.2*sat(pen/(len*.14)):
        rolling?.048:lip?.28:edge?.42:
        soil&&peel&&(g===noseLeg||g.panel||g===net.engine||g===net.props)?.11:mu[i]
      if(pavedTouchdown && wheel && !rough){
        // Keep the rollout braking ramp on loaded mains. A leg still bent
        // after the initial rebound scrubs even without brakes (e.g. the fork).
        const brake=g===noseLeg?0:Landing.autoBrake(f.rollTime+time)
        const scrub=.42*pads.get(g).bend*sat((time-.45)/.55)
        grip+=Math.max(brake,scrub)
      }
      const friction=Math.min(1,grip*d*len/s)
      if(rough&&closing>0){
        // Include only the tangential speed lost here. A buried wing
        // loads its own fittings while the opposite wing swings free.
        const load=Math.hypot(closing,friction*s/dt)
        shockAt(g.id,load)
        if(g.tire||g.side)stressPad(g,load)
        if(across>=4)rockLoad[g.id]=Math.max(rockLoad[g.id],load)
      }
      xyz[j]-=friction*tx;xyz[j+1]-=friction*ty;xyz[j+2]-=friction*tz
      slip[i]=s
    }
  }
  function contacts(){
    for(let i=0,j=0;i<N;i++,j+=3){
      if(normal[i]<.0004)continue
      const g=groups[vertices[i].owner],energy=normal[i]/dt
      const x=xyz[j],z=xyz[j+2]
      if(lake && lake.inLake(x,z))continue
      if(energy>1.4&&slip[i]>.025||energy>.34&&slip[i]>.15&&!g.tire)spark(i,g.tire?'tire':'spark',energy,!!loose[i])
      if(loose[i]===2)continue
      // A loaded tire can have residual solver slip even when stationary.
      // Use actual motion down to one foot per second for the skid.
      if((x-before[j])**2+(z-before[j+2])**2<dt*dt)continue
      // Extend each contact along a short stretch of its path. Unlike a
      // fixed segment budget this keeps even a long, slow skid visible.
      // Break at liftoff, a change of surface or a turn in the track.
      const m=lastTrack[i],dirt=!!loose[i]||p.x+z<leftEdge
      if(m&&time-m.end<1.5*dt&&dirt===m.soil&&time-m.time<=.2){
        const dx=x-m.a,dz=z-m.b,fraction=dt/(time-m.time)
        if(dx*dx+dz*dz<36 && (x-m.x-dx*fraction)**2+(z-m.z-dz*fraction)**2<.015**2){
          m.x=x;m.z=z;m.end=time
          continue
        }
      }
      const segment={time:time-dt,end:time,x,z,a:before[j],b:before[j+2],tire:g.tire,soil:dirt}
      marks.push(segment)
      lastTrack[i]=segment
    }
  }
  function center(axis){
    let c=0
    for(const i of mid.ids)c+=xyz[i*3+axis]
    return c*.25
  }
  // Thin tips buckle against the shaft when the rotating disk cuts the
  // ground. Solve only the swept envelope. The blade mass is already in
  // the shaft network, so apply the permanent curl to the replay skin.
  const spindle=net.props.rings[2].ids
  const shaft=joints.find(j=>j.b===net.props)
  let curl=0, bladeDemand=0
  // The structural prop cage carries blade mass, bending and contact loads.
  // Advance its replay phase about the moving shaft. Keep this motion out of
  // the link solver so a turning blade cannot wind up the mounting bolts.
  const prop={hit:null,stop:null,reason:null}
  let phase=0,omega=PROP_RATE
  function advanceRotor(){
    if(!omega)return
    const blade=shock[net.props.id],motor=shock[net.engine.id]
    if(prop.hit===null){
      if(bladeDemand>.1)prop.reason=lake && lake.inLake(xyz[3*spindle[0]],xyz[3*spindle[0]+2])?'Water drag':'Blade strike'
      else if(shaft.count)prop.reason='Shaft damage'
      else if(blade>10)prop.reason='Blade impact'
      else if(firewall.severed||motor>44)prop.reason='Engine damage'
      if(!prop.reason){phase+=omega*dt;return}
      prop.hit=time
    }
    // A light tip bend drags on the shaft. A deeper bite or a hard blow
    // consumes its remaining momentum much sooner.
    const load=Math.max(bladeDemand,sat(blade/43),sat(motor/62),shaft.severed?.5:0)
    const drag=58+load*365
    const coast=omega/drag,step=Math.min(dt,coast)
    phase+=step*(omega-.5*step*drag)
    if(coast<=dt){omega=0;prop.stop=time-dt+step}
    else omega-=dt*drag
  }
  function spinRotor(offset,dx,dy,dz){
    if(!phase)return
    const [a,b,c,d]=spindle
    const axial=k=>xyz[3*b+k]-xyz[3*a+k]+xyz[3*d+k]-xyz[3*c+k]
    const hub=k=>256*(xyz[3*a+k]+xyz[3*b+k]+xyz[3*c+k]+xyz[3*d+k])*.25
    const cx=hub(0)-256*dx,cy=hub(1)-256*dy,cz=hub(2)-256*dz
    let x=axial(0),y=axial(1),z=axial(2)
    const len=Math.sqrt(x*x+y*y+z*z)
    if(len<1e-6)return
    x/=len;y/=len;z/=len
    const co=Math.cos(phase),sn=Math.sin(phase)
    for(const i of net.props.nodes){
      const k=offset+i*3
      const u=track[k]-cx,v=track[k+1]-cy,w=track[k+2]-cz
      const projection=(1-co)*(x*u+y*v+z*w)
      const X=cx+co*u+sn*(y*w-z*v)+projection*x
      const Y=cy+co*v+sn*(z*u-x*w)+projection*y
      const Z=cz+co*w+sn*(x*v-y*u)+projection*z
      const floor=lake && lake.inLake(dx+X/256,dz+Z/256)?-Infinity:256*(height(dx+X/256,dz+Z/256)-dy)
      track[k]=clamp(Math.round(X),-32767,32767)
      track[k+1]=clamp(Math.round(Math.max(floor,Y)),-32767,32767)
      track[k+2]=clamp(Math.round(Z),-32767,32767)
    }
  }
  function strikeBlade(){
    if(shaft.severed)return
    let x=0,y=0,z=0,h=0
    for(const i of spindle){x+=xyz[3*i];y+=xyz[3*i+1];z+=xyz[3*i+2]}
    x*=.25;y*=.25;z*=.25
    if(y>height(x,z)+3.3)return
    for(const i of net.engine.rings[0].ids)h+=xyz[3*i+1]
    const sin=clamp((y-h*.25)/3.97,-1,1)
    const contact=height(x,z)+3.13*Math.sqrt(1-sin*sin)-y
    if(contact<=0&&!bladeDemand)return
    const size=sat((contact-.025)/1.14)
    if(lake && lake.inLake(x,z)){
      bladeDemand=Math.max(bladeDemand,size)
      return
    }
    if(size>bladeDemand){
      if(size>.1&&bladeDemand<=.1){
        events.push({time,part:'Propeller tip',kind:'bend'})
        bursts.push({time,x,y:height(x,z),z,vx:vel[3*spindle[0]],vz:vel[3*spindle[0]+2],energy:28,kind:'spark'})
      }
      bladeDemand=size
    }
    curl=Math.min(bladeDemand,curl+dt*10)
  }
  function tipCurl(offset){
    if(!curl)return
    // Local shaft direction, derived from the rotating hub itself, also
    // follows a separated prop. The tips keep their deformed length.
    const [l,r,a,b]=spindle
    for(let d=0;d<3;d++){
      const projection=(xyz[3*r+d]-xyz[3*l+d]+xyz[3*b+d]-xyz[3*a+d])/.88
      for(const end of [0,4]){
        const outer=net.props.rings[end].ids,mid=net.props.rings[end?3:1].ids
        const angle=(end?1.02:.85)*curl
        for(let i=0;i<4;i++){
          const k=3*outer[i]+d
          const reach=xyz[k]-xyz[3*mid[i]+d]
          const delta=(Math.cos(angle)-1)*reach-1.67*Math.sin(angle)*clamp(projection,-1,1)
          track[offset+k]=clamp(track[offset+k]+Math.round(delta*256),-32767,32767)
        }
      }
    }
  }
  const origin=[center(0),center(1),center(2)]
  function store(n){
    const x=center(0)-origin[0],z=center(2)-origin[2],dy=center(1)-origin[1]
    // A crash that began on the pavement can still roll over the cliff.
    // Follow the full descent to keep the cabin in the camera frame.
    const y=f.env.cliff||f.env.mesa||f.env.riverBend||f.wreckHit||soil?dy:f.treeHit||f.rockHit||f.lightningHit?Math.max(height(x,z),dy):dy*.59
    follow[n*3]=x;follow[n*3+1]=y;follow[n*3+2]=z
    // Signed 1/256 ft samples in the moving replay frame. Parts outside
    // ±128 ft are already culled by the camera.
    for(let j=0,k=n*P;j<P;j+=3,k+=3){
      track[k]=clamp(Math.round(256*(xyz[j]-x)),-32767,32767)
      track[k+1]=clamp(Math.round(256*(xyz[j+1]-y)),-32767,32767)
      track[k+2]=clamp(Math.round(256*(xyz[j+2]-z)),-32767,32767)
    }
    if(curl)tipCurl(n*P)
    spinRotor(n*P,x,y,z)
  }
  // Damp relative vertical motion in the attached wing and tail after
  // ground contact. Exchange momentum with the heavy cabin rather than
  // braking a free fragment, or suppressing the initial bounce.
  let grounded=false
  // Limit solver energy separately on each connected piece. The
  // projection pass must not keep pushing a distorted frame along the
  // pavement after its own kinetic energy has been spent. Compute the
  // budget *after* a break, so a fast loose panel retains its momentum.
  const previousVelocity=new Float32Array(P),kinetic=new Float64Array(groups.length)
  const budget=new Float64Array(groups.length),scaleV=new Float64Array(groups.length)
  const pressures=new Float64Array(groups.length),massOf=new Float64Array(groups.length)
  const pinned=new Float64Array(groups.length)
  const mass=Float32Array.from(vertices,v=>v.mass)
  // Eccentric impacts on the leading edge buckle a spar sideways. Convert
  // a small fraction of the lost normal kinetic energy into rotation and
  // outward motion at the back of the panel. The cabin receives the recoil.
  function buckle(){
    let recoilX=0,recoilZ=0
    for(const g of groups){
      const e=spall[g.id]
      if(!e)continue
      spall[g.id]=0
      const front=g.rings[0].ids[0],back=g.rings.at(-1).ids[0]
      const dx=xyz[3*back]-xyz[3*front],dz=xyz[3*back+2]-xyz[3*front+2],len=Math.hypot(dx,dz)
      if(len<.1)continue
      const rate=.145
      const span=Math.abs(g.rings.at(-1).w)/18
      // The raked leading edge and dihedral set the direction of the fold.
      const skew=(.5-span)*2.9+Math.sign(dz)*.24
      const mag=e*rate/(len*Math.sqrt(1+skew*skew))
      for(const i of g.nodes){
        const k=3*i,lift=sat((xyz[k+1]-height(xyz[k],xyz[k+2]))/3.45)
        const x=(dx*span-dz*skew)*mag*lift,z=(dz*span+dx*skew)*mag*lift
        vel[k]+=x;vel[k+2]+=z
        recoilX+=mass[i]*x;recoilZ+=mass[i]*z
      }
    }
    if(recoilX||recoilZ)for(const j of cabin.nodes){
      vel[3*j]-=recoilX/mCabin;vel[3*j+2]-=recoilZ/mCabin
    }
  }
  function limitEnergy(){
    if(dirty)partition()
    kinetic.fill(0);budget.fill(0);pressures.fill(0);massOf.fill(0)
    pinned.fill(0)
    if(treeContact&&grounded)for(const g of groups)pinned[islands[g.id]]+=woodLoad[g.id]/dt
    for(let i=0,k=0;i<N;i++,k+=3){
      const m=mass[i],g=body[i]
      const px=previousVelocity[k],py=previousVelocity[k+1]-GRAVITY*dt,pz=previousVelocity[k+2]
      const x=vel[k],y=vel[k+1],z=vel[k+2]
      budget[g]+=m*(px*px+py*py+pz*pz)
      kinetic[g]+=m*(x*x+y*y+z*z)
      pressures[g]+=m*normal[i]/dt
      massOf[g]+=m
    }
    for(let j=0;j<kinetic.length;j++){
      if(!massOf[j])continue
      const mean=kinetic[j]/massOf[j]
      let scale=kinetic[j]>budget[j]?Math.sqrt(budget[j]/kinetic[j]):1
      if(pressures[j]&&mean<160){
        // Sliding resistance on already crushed sections. Static friction
        // absorbs the last residual correction on nearly settled islands.
        const resistance=pressures[j]/massOf[j]
        scale*=1-Math.min(.92,resistance*(.7-.5*mean/160)/Math.max(.32,Math.sqrt(mean)))
      }
      if(pinned[j]){
        scale*=1-Math.min(.92,.025*pinned[j]/massOf[j]/Math.max(.32,Math.sqrt(mean)))
      }
      scaleV[j]=scale
    }
    for(let i=0,k=0;i<N;i++,k+=3){
      const scale=scaleV[body[i]]
      if(scale===1)continue
      vel[k]*=scale;vel[k+1]*=scale;vel[k+2]*=scale
      // Contact corrections can creep along a steep ledge even after
      // friction arrests a piece. Damp its displacement as well as its
      // velocity once the whole supported piece is nearly stationary.
      const id=body[i]
      if(pinned[id] || f.env.cliff&&pressures[id]&&kinetic[id]<.5*massOf[id]){
        for(let a=k;a<k+3;a++)xyz[a]=before[a]+(xyz[a]-before[a])*scale
      }
    }
  }
  const surfaces=groups.filter(g=>g.side||g===net.boom||g===net.fin||net.stabs.includes(g))
  const mCabin=cabin.nodes.reduce((sum,i)=>sum+vertices[i].mass,0)
  function damp(){
    if(dirty)partition()
    const ref=islands[cabin.id]
    let mean=0,exchange=0
    for(const i of cabin.nodes)mean+=vertices[i].mass*vel[i*3+1]/mCabin
    for(const g of surfaces){
      if(islands[g.id]!==ref)continue
      const loss=weightOnWheels&&!grounded?(g.side?.054:soil?.135:.009):g.side?.031:.016
      for(const i of g.nodes){
        const j=i*3+1
        const dv=(vel[j]-mean)*loss
        vel[j]-=dv;exchange+=vertices[i].mass*dv
      }
    }
    for(const i of cabin.nodes)vel[i*3+1]+=exchange/mCabin
    // Flattened wreckage bears on a broad patch. Dissipate rotation
    // and flex under pressure, preserving the island's mean velocity.
    const damage=sat((Math.max(set[0],set[1])-.4)/.45)
    if(!grounded||!damage)return
    let m=0,x=0,y=0,z=0,pressure=0
    for(let i=0,k=0;i<N;i++,k+=3)if(body[i]===ref){
      const w=mass[i]
      m+=w;x+=w*vel[k];y+=w*vel[k+1];z+=w*vel[k+2]
      pressure+=w*normal[i]
    }
    if(!pressure)return
    x/=m;y/=m;z/=m
    const drag=.08*damage*sat(pressure/(m*.001))
    for(let i=0,k=0;i<N;i++,k+=3)if(body[i]===ref){
      vel[k]+=drag*(x-vel[k]);vel[k+1]+=drag*(y-vel[k+1]);vel[k+2]+=drag*(z-vel[k+2])
    }
  }
  // Compliant ground. The narrow front tire cuts a deeper furrow than the
  // two mains. Only a load at a connected ground contact can start a catch.
  const noseLeg=net.gear[1]
  const roots=joints.filter(j=>j.a===cabin&&j.b.side)
  // Sample joint-to-joint wear once for a given field seed. In an exactly
  // symmetric drop one fitting can still start peeling before the other.
  // The asymmetry and the strength coefficients are game tuning.
  const wear=(f.env.seed&1)?-1:1
  const fork=joints.find(j=>j.a===noseLeg)
  let shear=0
  let released=false
  let plowed=false,leadLoad=0,bite=0, mainRut=0, trench=0, catchLoad=0, hold=0, pivot=0, peel=0, bendLoad=0
  function sink(g){
    if(g.tire)return g===noseLeg?(g.mounted?bite:Math.min(.63,bite)):mainRut
    return g.panel||g===net.props||g===net.engine?trench:0
  }
  function furrow(){
    const noseLoad=shock[noseLeg.id], mainLoad=Math.max(shock[net.gear[0].id],shock[net.gear[2].id])
    const hit=Math.max(shock[net.engine.id],shock[net.panels[0].id])

    if(mainLoad>9)hold=Math.max(hold,.54*sat((mainLoad-8)/12))
    mainRut=Math.min(hold,mainRut+dt*7)
    // A collapsed front bay can no longer pivot the whole airplane
    // over the buried nose. The pieces keep their individual momentum.
    if(Math.max(set[0],set[1])>crushLimit)released=true
    if(released||(!noseLeg.mounted&&!pivot)||firewall.severed){catchLoad=0;return}
    const strength=Math.max(noseLoad,hit)
    if(!peel)leadLoad=hold
    if(strength>14){
      // Shallow scratches and skimming tires do not act as anchors.
      // Keep the peak indentation rather than deepening a rut on each pass.
      peel=Math.max(peel,sat((strength-14)/9)**1.5)
    }
    if(!peel)return
    bite=Math.min(peel*1.24,bite+dt*15)
    trench=Math.min(peel*.62,trench+dt*5)
    if(dirty)partition()
    const ref=islands[cabin.id]
    // A torn wing carried only by its strut can support the wreck once
    // it grounds. End the nose pivot here so it cannot drive the wing
    // through the ground and into a second rotation.
    if(pivot && Math.max(set[0],set[1])>.65 && roots.every(root=>root.severed) &&
        net.wings.some(span=>span.some(g=>islands[g.id]===ref && g.nodes.some(i=>normal[i]>.002)))){
      released=true
      pivot=catchLoad=0
      return
    }
    let touching=0
    for(const g of [noseLeg,net.engine,net.panels[0],net.props]){
      if(islands[g.id]!==ref)continue
      for(const i of g.nodes)if(normal[i]>0||xyz[3*i+1]-radius[i]<height(xyz[3*i],xyz[3*i+2])-.05){
        touching=1;break
      }
    }
    catchLoad=touching?Math.min(peel,catchLoad+dt*13):Math.max(0,catchLoad-dt*18)
    if(catchLoad<.01){pivot=0;return}
    let X=0,Y=0,M=0,S=0
    for(let i=0,k=0;i<N;i++,k+=3)if(body[i]===ref){
      const m=mass[i]
      X+=m*xyz[k];Y+=m*xyz[k+1];M+=m;S+=m*vel[k]
    }
    X/=M;Y/=M;S/=M
    let I=0,L=0
    for(let i=0,k=0;i<N;i++,k+=3)if(body[i]===ref){
      const m=mass[i],x=xyz[k]-X,y=xyz[k+1]-Y
      I+=m*(x*x+y*y);L+=m*(x*vel[k+1]-y*vel[k])
    }
    const depth=Math.max(0,Y-height(X,center(2))+trench)
    const slip=S+depth*L/I
    const loss=Math.min(320*dt*catchLoad,Math.max(0,slip)/(1+depth*depth*M/I))
    // Residual forward inertia flexes the aft body against the pinned front
    // end. The crown peels before the two lower skin straps give way.
    const change=Math.max(0, loss, (previousVelocity[mid.ids[0]*3]-S)*.5)
    if(peel<.35){catchLoad=0;return}
    bendLoad+=change*catchLoad
    // Sudden braking at the engine transmits a pitching moment into the
    // carry-through. An unloaded wing can pivot on its remaining lift strut.
    const rack=change*sat((maxShock[noseLeg.id]-20)/7)*sat(-sa*4)*catchLoad
    if(noseLeg.mounted&&bite>.3){
      // Soil working against a buried tire twists the lower firewall.
      // A steep hit has a larger shear component. A vertical slap bends
      // the floor, but can leave the gear attached at both fittings.
      shear+=rack
      const compression=.10*sat(bendLoad/24)+.16*sat(shear/30)
      for(let n=0;n<2;n++)if(target[n]<compression){
        target[n]=compression
        axial[n]=.24+.43*sat(shear/30)
      }
      if(shear>20){
        for(let n=0;n<fork.links.length;n++){
          const k=fork.links[n].index
          if(gone[k])continue
          const travel=xyz[from[k]+1]-height(xyz[from[k]],xyz[from[k]+2])
          const work=sat((shear-20-(n%4)*2)/10)
          fatigue[k]+=work*dt*10*sat(2.3-travel)
        }
      }
    }
    if(rack>.02&&!roots.some(j=>j.count))for(const root of roots){
      if(root.severed)continue
      const sense=root.b.side
      const bias=1+.21*sense*wear+.55*sense*sb
      for(const link of root.links){
        const i=link.index
        if(gone[i])continue
        const forward=vertices[link.i].x>0
        const fatigueRate=(forward?.03:.028)*bias
        fatigue[i]+=rack*fatigueRate
      }
    }
    if(!tailLap.severed&&bendLoad>12){
      if(!tailLap.lap){
        tailLap.lap=true
        gapLimit=.58+2.37*sat(leadLoad/.54)
        for(let k=0;k<=2;k+=2)limit[tailLap.links[k].index]*=4
      }
      for(let k=1;k<=3;k+=2)fatigue[tailLap.links[k].index]+=Math.min(.36,change*.26)
      if(tailLap.count)for(const link of ties)if(beams[link.tie].joint===tailLap)gone[link.index]=1
    }
    // Project the velocity field toward rolling around the active ground
    // contact. A caught wheel hands the pivot to the engine as it folds.
    // Gravity opposes the rise until the CG passes over the fulcrum.
    let ax=0,ay=0,w=0
    for(const g of [noseLeg,net.engine,net.panels[0]]){
      if(islands[g.id]!==ref)continue
      for(const i of g.nodes){
        const k=3*i,b=height(xyz[k],xyz[k+2])
        const weight=Math.max(0,b+radius[i]-xyz[k+1])+.05*normal[i]/dt
        w+=weight;ax+=weight*xyz[k];ay+=weight*b
      }
    }
    if(!w){pivot=0;return}
    ax/=w;ay=ay/w-trench
    if(!plowed&&catchLoad>.74&&S>12){
      plowed=true
      const speed=Math.min(90,S)
      // Throw a fan of soil from the furrow, once for each side of the rut.
      for(const side of [-1,1])bursts.push({kind:'earth',time,x:ax,
        y:ay,z:center(2)+side*.32,energy:change*speed,vx:speed,vz:side*7})
    }
    const arm=ax-X
    const radius2=I/M+depth**2+arm**2
    if(!pivot){
      pivot=-Math.max(0,depth*S-L/M)*(.786+leadLoad*1.12)*peel/radius2
      // Above the grip available from the soil a faster body keeps sliding.
      // Bound the rolling rate by both contact strength and the energy budget.
      pivot=Math.max(-5.45,pivot)
    }else pivot+=dt*(GRAVITY*arm/radius2-.05*pivot)
    if(pivot>=0){pivot=0;return}
    const blend=(.022+sat((bendLoad-11)/13)*.35)*catchLoad
    for(let i=0,k=0;i<N;i++,k+=3)if(body[i]===ref){
      const g=groups[vertices[i].owner]
      const factor=tailLap.count&&(g===net.boom||g===net.fin||net.stabs.includes(g))?.02:1
      const gain=blend*factor
      vel[k]+=gain*(-pivot*(xyz[k+1]-ay)-vel[k])
      vel[k+1]+=gain*(pivot*(xyz[k]-ax)-vel[k+1])
    }
  }
  // A kink can open along the crown while lower sheet is still continuous.
  // Two short plastic straps stop further rotation at the folded skin.
  let gapLimit=0,crease=0
  function foldStop(){
    if(!gapLimit||!tailLap.count||tailLap.severed)return
    for(let k=1;k<=3;k+=2){
      const idx=tailLap.links[k].index
      if(!gone[idx])continue
      const a=from[idx],b=to[idx],x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2]
      const gap=Math.sqrt(x*x+y*y+z*z)
      if(gap<.01)continue
      crease=Math.min(gapLimit*.9,Math.max(crease,gap*.9))
      const err=gap-clamp(gap,crease,gapLimit)
      if(!err)continue
      const c=(err>0?.85:.14)*err/gap
      const u=c*left[idx],v=c*right[idx]
      xyz[a]+=u*x;xyz[a+1]+=u*y;xyz[a+2]+=u*z
      xyz[b]-=v*x;xyz[b+1]-=v*y;xyz[b+2]-=v*z
    }
  }
  const meter=loadMeter(vertices,cabin,vel,dt)
  meter.sample(0)
  store(0)
  // Flight contact includes the crown, which can brush the wing without
  // the trunk reaching it. Transfer a smaller impulse at the struck rib.
  if(f.treeHit){
    const {along,span,y,tree}=f.treeHit
    const core=Math.hypot(p.s+along-tree.s,p.x+span-tree.x)
    if(core>2.5){
      for(let i=0;i<N;i++){
        const v=vertices[i],d2=(v.x-along)**2+(v.y-y)**2+(v.z-span)**2
        if(d2<16)vel[3*i]*=1-.52*(1-d2/16)
      }
    }
  }
  const nearby=[],boxes=[]
  // Track the four corners of the same cabin frame as center(), in world
  // space. A roll in place counts as motion, loose debris and its impacts don't.
  const restFrames=1.25*hz
  const cabinFrame=xyz.subarray(3*mid.ids[0],3*(mid.ids.at(-1)+1))
  const anchor=cabinFrame.slice()
  let frames=0,lastMove=0,settled=false
  function cabinResting(){
    for(let n=0;n<cabinFrame.length;n+=3){
      const dx=cabinFrame[n]-anchor[n],dy=cabinFrame[n+1]-anchor[n+1],dz=cabinFrame[n+2]-anchor[n+2]
      if(dx*dx+dy*dy+dz*dz>.25**2)return false
    }
    return true
  }
  const end=maxFrames*substeps
  for(let step=1;step<=end;step++){
    time=step*dt
    before.set(xyz);normal.fill(0);slip.fill(0);loose.fill(0);weightOnWheels=false
    if(falling)falling.step(dt)
    shock.fill(0);rockLoad.fill(0);woodLoad.fill(0)
    if(lake){waterPressure.fill(0);lake.step(time)}
    previousVelocity.set(vel)
    for(let i=0;i<P;i+=3){
      const x=vel[i],y=vel[i+1]-GRAVITY*dt,z=vel[i+2]
      const move=dt/(1+.0019*dt*Math.sqrt(x*x+y*y+z*z))
      xyz[i]+=x*move;xyz[i+1]+=y*move;xyz[i+2]+=z*move
    }
    // Most of the forest never reaches the wreck. Narrow to actual
    // contacts before checking the individual segments of each spar.
    nearby.length=0
    if(trees.length){
      const x=p.s+center(0),z=p.x+center(2)
      for(const tree of trees){
        if(Math.abs(tree.s-x)>26||Math.abs(tree.x-z)>24)continue
        nearby.push(tree)
        trunk(tree,true)
      }
    }
    if(obstacles.length){
      boxes.length=0
      const x=center(0),z=center(2),y=center(1)
      for(const box of obstacles)if(Math.abs(y-box.y)<24 && Math.abs(x-box.x)<24+box.rx&&Math.abs(z-box.z)<24+box.rz)boxes.push(box)
    }
    pry()
    for(let pass=0;pass<4;pass++){
      solveLinks(pass)
      brace(xyz)
      if(gapLimit)foldStop()
      if(pass===2)fit()
      for(const tree of nearby)trunk(tree)
      for(const box of boxes)obstacle(box)
      if((f.rockHit||f.wreckHit)&&f.env.wall)wall()
      if(nearby.length&&treeContact&&pass>=2)tension()
      if(pass===1&&detached)pieces()
      surface()
      if(pass===0)absorb()
    }
    for(let i=0;i<P;i++)vel[i]=(xyz[i]-before[i])/dt
    strikeBlade()
    advanceRotor()
    dissipate()
    if(soil && f.reason!=='Lake impact')furrow()
    if((grounded||weightOnWheels)&&!catchLoad)damp()
    if(grounded||catchLoad)buckle()
    // A wreck supported entirely by its wheels still needs static friction.
    if(grounded||catchLoad||obstacleContact||lake||(pavedTouchdown&&weightOnWheels))limitEnergy()
    meter.sample(step)
    contacts()
    if(step%substeps===0){
      store(++frames)
      if(falling)panelTrack.set(falling.pose,frames*12)
      if(!cabinResting()){
        anchor.set(cabinFrame)
        lastMove=frames
      }else if(frames-lastMove>=restFrames){
        settled=true
        break
      }
    }
  }
  // Transfer only the samples used by this replay to the main thread.
  if(frames<maxFrames){
    track=track.slice(0,(frames+1)*P)
    follow=follow.slice(0,(frames+1)*3)
  }
  const duration=frames/hz
  const material=f.reason==='Lake impact'?'water':rock?'rock':
    soil?'soil':hitShoulder?(hitElsewhere?'mixed':'soil'):'concrete'
  if(panelTrack)panelTrack=panelTrack.slice(0,(frames+1)*12)
  return {hz,frames,duration,settled,P,track,follow,height,failure,marks,events,bursts,chips,panelTrack,
    report:{duration,settled,prop,panelRelease,panelStrike,surface:material,...meter.report(),nodes:N,beams:B,bytes:track.byteLength+follow.byteLength+(panelTrack?.byteLength||0),frames,groups:groups.length,contacts:Array.from(maxShock),tears:events.filter(e=>e.kind==='tear').map(e=>e.part)}}
}
return {build,simulate,terrain,waterSurface,nearbyTrees,PROP_RATE,MAX_DURATION,VISIBLE_RADIUS}
})()
if(typeof module!=='undefined')module.exports=LandingImpact
