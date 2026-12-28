// Record the actual trajectory, including dynamics after the mains touch.
// Navigation and scrubbing never advance or modify the live simulation.
const LandingReplay=(()=>{
  'use strict'
  const Landing=typeof module!=='undefined'?require('./flight.js'):globalThis.Landing
  const field=typeof module!=='undefined'?require('./airfield.js'):Airfield
  const damageModel=typeof module!=='undefined'?require('./damage.js'):LandingDamage
  const {PROP_RATE}=typeof module!=='undefined'?require('./impact.js'):LandingImpact
  // The browser loads weather and replay in parallel. Read the cockpit's
  // gust indicator only once the flight is recording.
  const gust=typeof module!=='undefined'?require('./weather.js').gust:f=>LandingWeather.gust(f)
  const {clamp, REST_PITCH}=Landing
  const D=Math.PI/180
  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
  // The record camera stays on the runway axis so crab and drift are visible.
  const rearView={az:90,el:6,rear:true}
  function chaseView(f,edge){
    // Keep the camera on the open side of the rock face.
    if(f.env.mesa && f.reason && !edge && (f.x< -320 || f.x>530))
      return {az:f.x<0?146:34,el:14}
    if(f.env.riverBend && f.reason==='Ridge strike')
      return {az:f.x<Landing.riverPath(f.s).x?146:34,el:13}
    if(f.fracture)return {az:36,el:13}
    if(f.departure && !f.departure.end)return {az:32,el:14}
    if(f.wreckHit)return {az:f.wreckHit.side<0?113:67,el:17}
    // Start on the side of the tire or wing that will make contact.
    const side=edge?.side??f.treeHit?.side
    return {az:side<0?126:54,el:5.5}
  }
  const legs={left:'Left main',right:'Right main',nose:'Nosewheel'}
  const gearNames={left:'gearLeft',right:'gearRight',nose:'gearNose'}
  function strikePart(hit){
    if(hit.key)return legs[hit.key]
    if(hit.part==='wing')return hit.side<0?'Left wing':'Right wing'
    return legs[hit.part] || (hit.part==='tail'?'Tail':'Fuselage')
  }
  const wheelLead=1.9, foldHold=.15, followEnd=.55
  const sideName=edge=>edge.side<0?'Left':'Right'
  const distanceOut=ft=>ft<1/12?'under 1 in':ft<1?Math.round(ft*12)+' in':ft.toFixed(1)+' ft'
  const margin=(p,edge)=>(Landing.tire(p,edge.key).x-edge.edge)*edge.side
  function record(history,f) {
    const last=history.at(-1)
    if(last && !f.ended && f.time-last.time<1/40-1e-6 && last.hits===f.touches.length &&
      last.bounces===f.bounces && last.idle===f.idle && last.stall===f.stalled)return
    const point={time:f.time,s:f.s,x:f.x,h:f.contact?f.axle:f.h,clearance:Landing.clearance(f),bank:f.bank,pitch:f.pitch,yaw:f.yaw,
      pull:f.pull,turn:f.turn,cross:f.wind.cross/Landing.KNOT,gust:gust(f),
      kt:Landing.kias(f),vs:f.vz*60,track:f.track,
      left:f.wheels.left.flex,right:f.wheels.right.flex,nose:f.wheels.nose.flex,
      hits:f.touches.length,bounces:f.bounces,stall:f.stalled,idle:f.idle}
    if(f.manualRudder===true)point.rudder=f.rudder??0
    history.push(point)
  }
  function events(f,history) {
    const list=[]
    function add(label,time) { if(time!=null)list.push({label,time}) }
    if(f.env.engineOut)add('Slip',history.find(p=>Math.abs(p.yaw-p.track)>5)?.time)
    if(f.env.shortPine)add('Slip',history.find(p=>p.s<0 && Math.abs(p.yaw-p.track)>8)?.time)
    if(!f.env.engineOut)add('Idle',history.find(p=>p.idle)?.time)
    add('Flare',f.flareTime)
    const firstBrush=f.brushLog?.[0]
    if(firstBrush&&(!f.treeHit||firstBrush.time<f.time-.2))add('Branches',firstBrush.time)
    add('Stall',history.find(p=>p.stall)?.time)
    for(let i=0;i<f.touches.length;i++){
      const hit=f.touches[i], next=f.touches[i+1]
      if(hit.key!=='nose' && next?.time===hit.time && next.key!=='nose'){
        add('Both mains',hit.time)
        i++
      }else add(legs[hit.key],hit.time)
    }
    for(let i=0;i<f.bounces;i++){
      const arc=history.filter(p=>p.time>=f.impacts[i].time && p.time<(f.impacts[i+1]?.time??Infinity))
      const peak=arc.reduce((a,b)=>!a||a.clearance<b.clearance?b:a,null)
      if(peak)add('Bounce '+(i+1),peak.time)
    }
    if(f.balloon>.5) {
      const rising=history.find(p=>p.idle && !p.hits && p.vs>15)
      if(rising)add('Balloon',rising.time)
    }
    add('Right gear collapse',f.fracture?.time)
    add('Wreck strike',f.wreckHit?.time)
    if(f.reason==='Ridge strike')add(f.reason,f.time)
    if(f.env.riverBend && f.reason==='Lake impact')add('River impact',f.time)
    return list.sort((a,b)=>a.time-b.time)
  }
  // A reference glide and curved roundout ending 250 ft past the glide intercept.
  // Reference heights are measured above local pavement at the same distance.
  function reference(s,env=Landing.runway) {
    if(env.engineOut)return Landing.guide({s,env}).h
    if(env.shortPine){
      // Carry the steeper glide to the threshold, then round out before the hangar.
      const target=Landing.landingAim(env)+250
      return s<0?Landing.path(s,env):Landing.path(0,env)*Math.max(0,1-s/target)**1.8
    }
    s+=Landing.runway.aim-env.aim
    const m=Math.tan(3*D)
    return s<600 ? (850-s)*m : m*Math.max(0,1100-s)**2/1000
  }
  // When the problem is lateral drift, plot the tire path against the
  // relevant edge. Going outside in the air alone is not a failed landing.
  function edgeTrace(points,end,edge){
    const start=points[0].time
    const x=t=>1000*(t-start)/(end-start||1)
    const offsets=points.map(p=>margin(p,edge))
    const high=Math.max(1,...offsets),low=Math.min(-1,...offsets)
    const y=v=>9+82*(high-v)/(high-low)
    const track=points.map((p,i)=>x(p.time).toFixed(2)+','+y(offsets[i]).toFixed(2)).join(' ')
    return '<svg class="trace" viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="'+
      legs[edge.key]+' position in gold. Above the dashed line is beyond the '+sideName(edge).toLowerCase()+' runway edge.">'+
      '<rect width="1000" height="'+y(0)+'" fill="#fe917e17"/>'+
      '<path d="M0 '+y(0)+'H1000" stroke="#bcd8f4" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>'+
      '<polyline points="'+track+'" stroke="#ffbe52" fill="none"/>'+
      '<path d="M'+x(edge.time)+' 0v100" stroke="#ff917b" stroke-width="3"/></svg>'
  }
  function trace(points,end,env) {
    const a=points[0], b=points.at(-1)
    const x=p=>1000*(p.time-a.time)/(end-a.time||1)
    const scale=76/Math.max(10,reference(a.s,env),...points.map(p=>p.clearance))
    const path=height=>points.map(p=>x(p).toFixed(2)+','+(88-scale*Math.max(0,height(p))).toFixed(2)).join(' ')
    return '<svg class="trace" viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="Aircraft height in gold against a dashed reference glide at the same runway distance">'+
      '<path d="M0 88H1000" stroke="#435367"/><path d="M0 38H1000" stroke="#26384c"/>'+
      (end>b.time?'<rect x="'+x(b)+'" width="'+(1000-x(b))+'" height="100" fill="#ffaf431b"/>'+
        '<path d="M'+x(b)+' 0v100" stroke="#ffbf56" stroke-dasharray="3 3"/>':'')+
      '<polyline points="'+path(p=>p.clearance)+'" stroke="#ffbe52" fill="none"/>'+
      '<polyline points="'+path(p=>reference(p.s,env))+'" stroke="#bcd8f4" stroke-dasharray="4 5" fill="none"/></svg>'
  }
  function sample(points,time) {
    let lo=0,hi=points.length-1
    while(hi-lo>1){
      const mid=(hi+lo)>>1
      if(points[mid].time<=time)lo=mid
      else hi=mid
    }
    const a=points[lo], b=points[hi], mix=clamp((time-a.time)/(b.time-a.time||1),0,1)
    if(mix>=1)return b
    const p={...a}
    for(const key of Object.keys(a)){
      if(typeof a[key]==='number' && key!=='hits' && key!=='bounces')p[key]+=(b[key]-a[key])*mix
    }
    return p
  }

  // Surface depth is independent of device pixel ratio. Keep the original
  // wires as vector paths, fading strokes which sit behind the airframe.
  function depthMask() {
    const W=512, H=448, unit=10
    const depth=new Float32Array(W*H)
    const meshes=window.SkyhawkShell.map(mesh=>({...mesh,xyz:new Float32Array(mesh.points.length)}))
    function face(v,a,b,c) {
      const x=v[a],y=v[a+1],z=v[a+2]
      const bx=v[b]-x,by=v[b+1]-y,cx=v[c]-x,cy=v[c+1]-y
      const det=bx*cy-cx*by
      if(Math.abs(det)<.001)return
      const x0=Math.max(0,Math.ceil(x+Math.min(0,bx,cx))),x1=Math.min(W-1,x+Math.max(0,bx,cx))
      const y0=Math.max(0,Math.ceil(y+Math.min(0,by,cy))),y1=Math.min(H-1,y+Math.max(0,by,cy))
      for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
        const s=((i-x)*cy-(j-y)*cx)/det
        const t=((j-y)*bx-(i-x)*by)/det
        if(s<0||t<0||s+t>1)continue
        const pos=j*W+i
        depth[pos]=Math.max(depth[pos],z+s*(v[b+2]-z)+t*(v[c+2]-z))
      }
    }
    function hidden(u,v,z){
      const x=Math.round(W/2+u*unit),y=Math.round(H/2+v*unit)
      return x>=0 && x<W && y>=0 && y<H && depth[y*W+x]>z+.006
    }
    function build(transform,outline,surfaces=meshes){
      depth.fill(0)
      for(const {points,xyz:v,indices,steps,rows,project=transform,culled,water} of surfaces){
        if(culled)continue
        for(let i=0;i<points.length;i+=3){
          project(points[i]/1000,points[i+1]/1000,points[i+2]/1000,v,i)
          v[i]=W/2+unit*v[i]
          v[i+1]=H/2+unit*v[i+1]
        }
        if(!steps){
          if(indices)for(let i=0;i<indices.length;i+=3)face(v,3*indices[i],3*indices[i+1],3*indices[i+2])
          else for(let i=0;i<v.length;i+=9)face(v,i,i+3,i+6)
          continue
        }
        // Follow edges where adjacent fuselage panels turn out of view.
        // This closes the sloped roof behind the rear glass at any attitude.
        const stride=steps*3
        const winding=(a,b,c)=>(v[b]-v[a])*(v[c+1]-v[a+1])-(v[c]-v[a])*(v[b+1]-v[a+1])
        function edge(a,b){
          strokeEdge(outline,water,a,b,(v[a]-W/2)/unit,(v[a+1]-H/2)/unit,(v[b]-W/2)/unit,(v[b+1]-H/2)/unit)
        }
        for(let row=0;row<rows-1;row++)for(let j=0;j<steps;j++){
          const a=row*stride+j*3,b=row*stride+(j+1)%steps*3,c=a+stride,d=b+stride
          face(v,a,b,d);face(v,a,d,c)
          const prev=row*stride+(j+steps-1)%steps*3
          if(winding(a,d,c)*winding(prev,a,c)<0)edge(a,c)
          if(row && winding(a,b,d)*winding(a-stride,b,a)<0)edge(a,b)
          if(winding(a,b,d)*winding(a,d,c)<0)edge(a,d)
        }
      }
    }
    return {build,hidden}
  }

  // Split the outline and ordinary wires at the same free surface.
  // A submerged segment shows faintly through the first few feet.
  function strokeEdge(pen,water,a,b,x,y,u,v,submerged){
    if(water){
      const h=water[a/3],k=water[b/3]
      if(h<0 && k<0){
        if(!submerged || h+k< -6)return
        pen=submerged
      }else if(h<0 || k<0){
        const t=h/(h-k),X=x+t*(u-x),Y=y+t*(v-y)
        if(submerged){
          submerged.moveTo(h<0?x:u,h<0?y:v)
          submerged.lineTo(X,Y)
        }
        if(h<0){x=X;y=Y}else{u=X;v=Y}
      }
    }
    pen.moveTo(x,y);pen.lineTo(u,v)
  }

  // Build the rim in strips. The upper ring clips the runway survey grid
  // and each lower ring is one of the physical sandstone ledges.
  function pavedGround(env){
    if(env.lake){
      const shore=[]
      for(let x=-1700;x<=1700;x+=12)shore.push([x,Landing.valleyShore(x),-6])
      const inland=shore.map(([x,s])=>[x,s+48,0])
      return {shore,top:inland.concat([[1700,7000,0],[-1700,7000,0]])}
    }
    if(!env.mesa)return null
    const rows=Landing.mesaLedges()
    return {top:rows[0],rows}
  }

  // Survey the two offset approaches once in world coordinates. The river
  // and the ridges must stay put through a camera orbit or a backward seek.
  function routeSurvey(f){
    const rows=[],fields=[],trees=[],river=f.env.riverBend
    const {apron,line}=field.turnoff(f.env)
    let seed=207
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    const terrain=(x,s)=>[x,s,Landing.riverTerrain(s,x)]
    function tree(x,s,h){
      const y=river?Landing.riverTerrain(s,x):0
      trees.push({base:[x,s,y],tip:[x,s,y+h],r:h*(river?.18:.37)})
    }
    if(river){
      const span=[62.5,103,145,180,215,255,305,365,440,530,650,820,1050,1400]
      // A denser survey around an impact keeps the ridge under the wheels
      // as the wreck slides into the valley.
      const hit=f.reason==='Ridge strike'
      if(hit){
        const edge=Math.abs(f.x-Landing.riverWater(f.s))
        for(let d=74;d<=edge+110;d+=12)if(span.every(x=>Math.abs(d-x)>6))span.push(d)
        span.sort((a,b)=>a-b)
      }
      const offsets=span.map(x=>-x).reverse().concat(span)
      for(let s=-5100;s<4400;){
        const water=Landing.riverWater(s)
        rows.push(offsets.map(d=>terrain(water+d,s)))
        s+=hit && Math.abs(s-f.s)<230 ? 10 : s<300?50:140
      }
      for(const side of [-1,1])for(let s=-4750;s<3980;s+=38+rand()*68){
        const d=145+rand()*260
        for(let i=0;i<4;i++){
          const z=s+rand()*55,x=Landing.riverPath(z).x+side*(d+rand()*70)
          if(Math.abs(x-Landing.riverWater(z))>80)tree(x,z,21+rand()*35)
        }
      }
    }else{
      // Same tilted parcels, shelterbelts and mown verge as the pilot view.
      const us=[-5200,-3660,-2310,-1280,-540,435,1035,1770,2950,4240,6100]
      const vs=[-4500,-2180,-1190,-425,327,1180,2030,2900,3850,5010,6450]
      const map=(u,v)=>[u+.25*v,v-.21*u,0]
      const colors=['#44372667','#263c3359','#45392352','#38322667']
      for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
        const a=us[i-1],b=us[i],u=vs[j-1],v=vs[j]
        const pts=[map(a,u),map(b,u),map(b,v),map(a,v)]
        const furrows=[]
        if((i+j)%2){
          for(let t=a+68;t<b;t+=68)furrows.push([map(t,u),map(t,v)])
        }else{
          for(let t=u+68;t<v;t+=68)furrows.push([map(a,t),map(b,t)])
        }
        fields.push({pts,furrows,color:colors[(i+j*3)%4]})
        if(rand()<.55)continue
        for(let t=a;t<b;t+=35+rand()*45){
          const [x,s]=map(t,u+rand()*20)
          if(Math.abs(x)>(s<0?245:170))tree(x,s,22+rand()*24)
        }
      }
      for(const side of [-1,1])for(let s=30;s<f.env.length;s+=24+rand()*34){
        if(side===1 && s>580 && s<1320 || rand()<.34)continue
        tree(side*(188+rand()*48),s,27+rand()*18)
      }
    }
    return (c,p,scale,local,path)=>{
      const queue=[]
      const {a,d,e,f:top}=c.getTransform()
      const xmin=(-e-2)/a,xmax=(c.canvas.width-e+2)/a
      const ymin=(-top-2)/d,ymax=(c.canvas.height-top+2)/d
      function project(v){
        const t=local(v),[u,w,z]=t
        t[3]=(z<.1?1:0)|(u<xmin*z?2:0)|(u>xmax*z?4:0)|(w<ymin*z?8:0)|(w>ymax*z?16:0)
        return t
      }
      c.save()
      c.lineWidth=.8/scale
      let prev
      for(const row of rows){
        if(Math.abs(row[0][1]-p.s)>2900){prev=null;continue}
        const next=row.map(project)
        if(prev)for(let j=1;j<next.length;j++){
          const a=prev[j-1],b=prev[j],d=next[j],e=next[j-1]
          if(a[3]&b[3]&d[3]&e[3])continue
          const depth=(a[2]+b[2]+d[2]+e[2])*.25
          const channel=j===row.length/2
          const shade=channel?'#1e4761':Math.max(row[j][2],row[j-1][2])<2?'#111d29':
            row[j][2]>row[j-1][2]?'#1c3042':'#172637'
          queue.push({depth,pts:[a,b,d,e],shade,channel,from:prev.station,to:row[0][1]})
        }
        next.station=row[0][1]
        prev=next
      }
      for(const {pts,furrows,color} of fields){
        const loop=pts.map(project)
        if(loop[0][3]&loop[1][3]&loop[2][3]&loop[3][3])continue
        const depth=(loop[0][2]+loop[1][2]+loop[2][2]+loop[3][2])/4
        if(depth>72)continue
        c.globalAlpha=smooth((72-depth)/48)
        c.fillStyle=color;c.strokeStyle='#c6ae715e'
        path(loop,true);c.closePath();c.fill();c.stroke()
        c.strokeStyle='#a3966829'
        for(const line of furrows){path(line.map(local),false);c.stroke()}
      }
      if(!river){
        c.globalAlpha=1
        path([[-147,-95,0],[147,-95,0],[147,f.env.length+90,0],[-147,f.env.length+90,0]].map(local),true)
        c.fillStyle='#16222a';c.fill()
      }
      // The same opening in the right edge stripe leads to the hangars.
      c.globalAlpha=1
      path(apron.map(local),true)
      c.fillStyle='#52678269';c.fill()
      path(line.map(local),false)
      c.strokeStyle='#edb66e9c';c.stroke()
      for(const {base,tip,r} of trees){
        if(Math.abs(base[1]-p.s)>2000)continue
        const b=local(base),depth=b[2]
        if(depth<.5 || depth>20 || b[0]<xmin*depth-r || b[0]>xmax*depth+r)continue
        const t=local(tip)
        if(t[2]<.3 || t[1]>ymax*t[2] || b[1]<ymin*depth)continue
        queue.push({depth,b,t,r})
      }
      for(const item of queue.sort((a,b)=>b.depth-a.depth)){
        const {depth,pts,shade,channel}=item
        if(pts){
          c.globalAlpha=smooth((28-depth)/14)
          path(pts,true);c.closePath()
          c.fillStyle=shade;c.fill()
          c.strokeStyle=channel?shade:'#597f9c4e';c.stroke()
          if(channel){
            c.strokeStyle='#91caddb0'
            path([pts[0],pts[3]],false);c.stroke()
            path([pts[1],pts[2]],false);c.stroke()
            // Paint the glints with their water tile so the next bend
            // hides them where the ridge comes between it and the eye.
            c.beginPath()
            for(let s=Math.ceil(item.from/12)*12;s<item.to;s+=12){
              const center=Landing.riverWater(s)
              for(let x=-44;x<54;x+=23){
                const a=Math.sin(x*7+s),b=Math.sin(s*.31+x)
                const [u,v,z,clip]=project([center+x+7*a,s+4*b,0])
                if(clip)continue
                c.moveTo(u/z,v/z);c.lineTo((u+3+2*a)/z,(v+.15*b)/z)
              }
            }
            c.strokeStyle='#7cbac760';c.stroke()
          }
        }else{
          const {b,t,r}=item
          const x=b[0]/depth,y=b[1]/depth,u=t[0]/t[2],v=t[1]/t[2]
          const w=r/depth,h=y-v
          c.globalAlpha=.66*smooth((20-depth)/9)*smooth((depth-.5)/1.5)
          c.strokeStyle=river?'#619f9b':'#a6b98a';c.fillStyle=river?'#162b35':'#243234'
          c.beginPath();c.moveTo(x,y);c.lineTo(u,v+h*.45);c.stroke()
          c.beginPath()
          if(river){
            c.moveTo(u,v)
            c.lineTo(x+w*.73,v+h*.54);c.lineTo(x+w*.51,v+h*.54)
            c.lineTo(x+w,y-h*.14);c.lineTo(x-w,y-h*.14)
            c.lineTo(x-w*.51,v+h*.54);c.lineTo(x-w*.73,v+h*.54)
          }else{
            c.moveTo(u-w,v+h*.42)
            c.lineTo(u-w*.68,v+h*.13);c.lineTo(u-w*.15,v)
            c.lineTo(u+w*.56,v+h*.08);c.lineTo(u+w,v+h*.34)
            c.lineTo(u+w*.86,v+h*.57);c.lineTo(u+w*.22,v+h*.74)
            c.lineTo(u-w*.54,v+h*.67)
          }
          c.closePath();c.fill();c.stroke()
          if(!river){
            c.beginPath();c.moveTo(x,y);c.lineTo(u,v+h*.32)
            c.moveTo(u-.53*w,v+h*.43);c.lineTo(u,v+h*.61);c.lineTo(u+.5*w,v+h*.35);c.stroke()
          }
        }
      }
      c.restore()
    }
  }

  // Orbit the aircraft in the runway frame. The camera follows translation
  // but does not bank or pitch with the plane.
  function renderer(canvas,f,points,damage=damageModel.assess(f),onCrash,defer=false) {
    const mask=depthMask(), c=canvas.getContext('2d')
    // Allocate only for a Notch replay that comes within sight of a wreck.
    let layer
    const wreckLayer=()=>layer??=document.createElement('canvas').getContext('2d')
    const layout={
      gridInk,
      markings:field.markings(f.env.width,f.env.length,f.env),
      ground:pavedGround(f.env),
      survey:f.env.riverBend || f.env.engineOut ? routeSurvey(f) : null,
      lamps:f.env.cloud?field.pineLights(f.env):null
    }
    const distance=100
    const edge=damage?null:f.excursion
    const hazard=f.fracture||f.wreckHit
    const slab=f.fracture?.lip
    const key=edge?.key??hazard?.key??hazard?.part
    const gearName=gearNames[key]
    let az,el,ca,sa,ce,se
    const wires=Object.entries(window.SkyhawkLines).map(([name,[pts,delta]])=>({
      name,pts,delta,coords:new Float32Array(pts.length),
      gold:['elevator','rudder','ailerons','propeller'].includes(name)
    }))
    function project(x,y,z,out,i){
      const along=(x+4)*sa-z*ca
      const depth=1+(along*ce-(y-4)*se)/distance
      const u=(x+4)*ca+z*sa, v=-along*se-(y-4)*ce
      if(!out)return [u,v,depth]
      out[i]=u/depth
      out[i+1]=v/depth
      out[i+2]=1/depth
    }
    // On a level surface, points at the same camera depth share a screen
    // row. One gradient fades both grid axes, even as the view orbits.
    function gridInk(y,reach,color){
      function row(along){
        const [,v,d]=project(along*sa-4,y,-along*ca)
        return v/d
      }
      const ink=c.createLinearGradient(0,row(.17*reach),0,row(reach))
      ink.addColorStop(0,color)
      ink.addColorStop(.18,color)
      ink.addColorStop(1,color.slice(0,7)+'00')
      return ink
    }
    function attitude(p,output=project){
      const pitch=D*(p.pitch-REST_PITCH), bank=D*p.bank, yaw=D*p.yaw
      const cp=Math.cos(pitch),sp=Math.sin(pitch),cb=Math.cos(bank),sb=Math.sin(bank),cy=Math.cos(yaw),sy=Math.sin(yaw)
      return function transform(x,y,z,out,i){
        if(f.lightningHit){
          const drop=Landing.wingDrop(f.lightningHit,p.time,x,z)
          y-=drop
          z-=Math.sign(z)*.21*drop
        }
        const up=y*cb-z*sb,right=y*sb+z*cb
        const long=cp*x-sp*up,alt=sp*x+cp*up
        output(long*cy-right*sy,alt,long*sy+right*cy,out,i)
      }
    }

    // Express the point on the struck wheel in aircraft coordinates
    // so the marker follows the wheel through bank and yaw.
    function tireContact(){
      const last=points.at(-1)
      const ds=hazard.s-last.s,dx=hazard.x-last.x
      const dh=hazard.h-last.h+Landing.surfaceHeight(f.env,hazard.s)-Landing.surfaceHeight(f.env,last.s)
      const contact=[]
      const axis=attitude(last,(x,y,z)=>contact.push(x*ds+y*dh+z*dx))
      axis(1,0,0);axis(0,1,0);axis(0,0,1)
      return contact
    }

    // Fit one camera to the whole clip. Per-frame silhouette bounds track
    // the prop tips during the flare and move even a stationary aircraft.
    // Project eight corners per component, including all control travel and
    // the propeller's swept disc. No dependence on frame rate or scrub order.
    const hub=4.12
    const corners=[]
    for(const {name,pts,delta} of wires){
      const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
      let radius=0
      for(let i=0;i<pts.length;i+=3){
        for(let j=0;j<3;j++){
          const v=pts[i+j]*.001, travel=delta?Math.abs(delta[i+j])*.001:0
          lo[j]=Math.min(lo[j],v-travel)
          hi[j]=Math.max(hi[j],v+travel)
        }
        if(name==='propeller')radius=Math.max(radius,Math.hypot(pts[i+1]*.001-hub,pts[i+2]*.001))
      }
      if(radius){
        lo[1]=hub-radius; hi[1]=hub+radius
        lo[2]=-radius; hi[2]=radius
      }
      for(const x of [lo[0],hi[0]])for(const y of [lo[1],hi[1]])for(const z of [lo[2],hi[2]])corners.push([x,y,z])
    }
    // Cache the full clip's 3D bounds once. Only an orbit changes their
    // projection, so spinning blades and playback cannot shake the camera.
    const bounds=new Float32Array(points.length*corners.length*3)
    let cursor=0
    function include(x,y,z){
      bounds[cursor++]=x;bounds[cursor++]=y;bounds[cursor++]=z
    }
    for(const point of points){
      const transform=attitude(point,include)
      for(const [x,y,z] of corners)transform(x,y,z)
    }
    let xmin,xmax,ymin,ymax
    function aim(view){
      az=view.az;el=view.el
      ca=Math.cos(az*D);sa=Math.sin(az*D)
      ce=Math.cos(el*D);se=Math.sin(el*D)
      xmin=ymin=Infinity;xmax=ymax=-Infinity
      const projected=[0,0,0]
      for(let i=0;i<bounds.length;i+=3){
        project(bounds[i],bounds[i+1],bounds[i+2],projected,0)
        xmin=Math.min(xmin,projected[0]);xmax=Math.max(xmax,projected[0])
        ymin=Math.min(ymin,projected[1]);ymax=Math.max(ymax,projected[1])
      }
    }
    function pose(p,transform){
      const flex={gearLeft:p.left,gearRight:p.right,gearNose:p.nose}
      const pc=Math.cos(p.time*PROP_RATE),ps=Math.sin(p.time*PROP_RATE)
      // Assisted flights estimate rudder from slip. Manual flights record pedal travel.
      const rudder=p.rudder??clamp((p.yaw-p.track)/10,-1,1)
      for(const {name,pts,delta,coords} of wires){
        const deflect=name==='ailerons'?p.turn:name==='rudder'?rudder:p.pull
        for(let i=0;i<pts.length;i+=3){
          const x=(pts[i]+(delta?delta[i]*deflect:0))*.001
          let y=(pts[i+1]+(delta?delta[i+1]*deflect:0))*.001
          let z=(pts[i+2]+(delta?delta[i+2]*deflect:0))*.001
          if(name==='propeller') {
            const a=y-hub
            y=hub+a*pc-z*ps
            z=a*ps+z*pc
          }
          if(flex[name])y+=flex[name]*clamp(2-y,0,1)
          transform(x,y,z,coords,i)
        }
      }
    }
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let wreck,contact,tracked
    // A following gear or tail strike must not move the first brush cue.
    const brushed=new Map()
    for(const hit of f.brushLog||[])if(!brushed.has(hit.tree))brushed.set(hit.tree,hit)
    function prepare(data){
      // Bind the wires at contact. The recorded propeller nodes continue the spin.
      const last=points.at(-1)
      pose(last,(x,y,z,out,i)=>{out[i]=x;out[i+1]=y;out[i+2]=z})
      wreck=damageModel.prepare(f,last,damage,wires,window.SkyhawkShell,data)
      // A tire can glance off a wreck, or a different wheel can tear
      // free later in the tumble. Only follow the struck mount if it
      // actually separates during the initial impact.
      const part=gearName && wreck.parts.find(p=>p.name===gearName)
      if(part && wreck.events.some(e=>e.kind==='tear' && e.part===part.body+' mount' && e.time<=followEnd)){
        draw.lens=hazard
        if(f.wreckHit){
          contact=tireContact()
          const {pts}=part
          let nearest=Infinity
          for(let i=0;i<pts.length;i+=3){
            const d=(pts[i]-contact[0])**2+(pts[i+1]-contact[1])**2+(pts[i+2]-contact[2])**2
            if(d<nearest){nearest=d;tracked={part,i}}
          }
        }
      }
      onCrash?.(wreck.report)
      return wreck.report
    }
    // A runway excursion always shows the offending wheel. A crash only
    // gets a lens if the solver confirms a breakaway at the strike.
    draw.lens=edge
    if(damage&&!defer)prepare()
    draw.prepare=prepare
    return draw
    function draw(p,view=rearView,time=p.time){
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(!w||!h)return
      if(az!==view.az||el!==view.el)aim(view)
      const dpr=Math.min(devicePixelRatio||1,2)
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
        canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr)
      }
      const elapsed=wreck?time-damage.time:0
      const active=elapsed>0
      const wide=damage?.kind==='breakup', strike=damage?.kind==='wing'
      const q=clamp(elapsed/1.45,0,1),ease=q*q*(3-2*q)
      // Drive every move from replay time, including when scrubbing backwards.
      const lens=draw.lens
      const closeUp=lens && view.wheel!==false
      const focus=closeUp ?
        smooth((time-lens.time+wheelLead)/1.45)*(hazard?1-smooth((time-lens.time-foldHold)/.7):1):0
      // Fit the whole clip once per chosen angle. Only adjust the projection
      // for the automatic moves, so the propeller never drives the framing.
      const high=smooth((p.h-2)/82)*(1-focus)
      let heading=az,elevation=el
      if(!view.manual){
        elevation+=high*(view.rear?4:23)
        if(!view.rear){
          // The engine-out entry is over three times as high as a normal
          // final. Keep the distant runway in view above the farm fields.
          if(f.env.engineOut){
            const glide=smooth((p.h-40)/130)*(1-focus)
            elevation-=14*glide
            if(!reduced)heading+=21*glide
          }
          // Keep the next bend in sight, then ease back to the usual
          // three-quarter view once the valley opens onto short final.
          if(f.env.riverBend && !damage && !reduced && p.s<0){
            const ahead=Landing.riverPath(p.s+400).x-Landing.riverPath(p.s).x
            heading+=smooth(-p.s/1100)*(24+Math.atan2(ahead,400)/D)
          }
          // Reveal the unsupported lip from the valley during rollout.
          // Stay clear of the flare and avoid whipping around on a fast exit.
          const panel=f.departure?.panel || (f.onPanel && !f.reason)
          if(panel || f.departure?.end){
            const roll=Math.min(5,f.time-(f.impacts[0]?.time??f.time))
            const around=reduced || roll<2.5?1:smooth((time-f.time+roll)/(roll-.3))
            heading+=((panel?-35:24)-az)*around
            elevation+=((panel && f.departure?10:21)-el)*around
          }
          if(focus){
            const side=key==='left'?-1:key==='right'?1:lens.side??1
            heading+=(90-side*(key==='nose'?34:22)-heading)*focus
          }
        }
        const lift=view.rear && f.departure?.end?(71-el)*smooth(elapsed/2.3):
          reduced?0:(f.departure?16:wide?23:strike?15:9)*ease
        elevation+=lift
        elevation+=(27-elevation)*focus
      }
      draw.az=heading
      draw.el=clamp(elevation,1.5,82)
      ca=Math.cos(heading*D);sa=Math.sin(heading*D)
      ce=Math.cos(draw.el*D);se=Math.sin(draw.el*D)
      const transform=attitude(p)
      let surface=p
      if(active){
        surface=wreck.frame(elapsed,project)
        for(const {pts,coords,project:place,culled} of wreck.parts)
          if(!culled)for(let i=0;i<pts.length;i+=3)place(pts[i],pts[i+1],pts[i+2],coords,i)
      }else pose(p,transform)
      // Follow the skid and smoothly widen the shot to include the debris.
      const normal=Math.min(w/44,h/(damage?(f.treeHit?27:23):19),w*.92/(xmax-xmin),h*.82/(ymax-ymin))
      // Keep the shot wide through the last frame, even after the wings separate.
      const widen=f.departure?.end?smooth(elapsed/1.03):ease
      const ravine=f.reason==='Ridge strike' || f.env.mesa && (f.reason==='Canyon impact'||f.x< -320||f.x>530)
      const spread=f.departure ? .55 : ravine ? .43 : wide ? .23 : strike ? .07 : .02
      let scale=normal*(1-.38*high)*(1-widen*spread)
      let centerX=(xmin+xmax)/2*(1-ease)+ease*4*ca
      let centerY=(ymin+ymax)/2*(1-ease)+ease*(2*ce-4*sa*se)
      // Keep the attached tail in the shot when a collapsed nose lifts it.
      if(active && !wide){
        let top=Infinity,bottom=-Infinity,half=0
        for(const {body,coords} of wreck.parts){
          if(body!=='Cabin')continue
          for(let j=0;j<coords.length;j+=3){
            top=Math.min(top,coords[j+1])
            bottom=Math.max(bottom,coords[j+1])
            half=Math.max(half,Math.abs(coords[j]-centerX))
          }
        }
        scale=Math.min(scale,w*.46/half,h*.8/(bottom-top))
        centerY=clamp(centerY,bottom-h*.40/scale,top+h*.40/scale)
      }
      if(f.wreckHit && !closeUp){
        // Keep both aircraft in view throughout a wide strike replay.
        const dt=time-hazard.time
        const mix=smooth((dt+1.85)/1.55)*(1-smooth(dt/.85))
        if(mix){
          const target=[]
          project(-2,3,clamp((hazard.x-f.x)*.55,-6,6),target,0)
          centerX+=mix*(target[0]-centerX)
          centerY+=mix*(target[1]-centerY)
          const zoom=Math.min(scale,h/29,w/53)
          scale*=Math.pow(zoom/scale,mix)
        }
      }
      // Tail clearance limits the full-aircraft view, not a contact detail.
      if(wreck?.tailRise){
        const rise=wreck.tailRise(elapsed)*ce
        centerY-=rise*.52
        scale=Math.min(scale,h/(22+rise*.98))
      }
      const showHit=hazard && time>=hazard.time-.85 && time<hazard.time+.22
      const showSlab=slab && showHit
      const tire=lens && time>=lens.time-3.6 ? Landing.tire(p,key) : null
      const wheel=edge && tire
      let pin,border
      if(wheel){
        pin=[];border=[]
        const dx=wheel.s-p.s
        const ground=Landing.surfaceHeight(f.env,wheel.s)-Landing.surfaceHeight(f.env,p.s)-p.h
        project(dx,ground+Landing.relief(f.env,wheel.s,wheel.x),wheel.x-p.x,pin,0)
        project(dx,ground,edge.edge-p.x,border,0)
      }
      if(focus){
        const target=[]
        const tireUp=key==='nose'?Landing.wheelbase*Math.sin(D*(p.pitch-REST_PITCH)):
          (key==='left'?4.1:-4.1)*Math.sin(D*p.bank)
        project(tire.s-p.s,tireUp+.77+p[key],tire.x-p.x,target,0)
        // Let go before the wheel can pull the camera away from the crash.
        if(active && tracked && !tracked.part.culled && elapsed<followEnd){
          const {part:{pts,coords},i}=tracked,rest=[]
          transform(pts[i],pts[i+1],pts[i+2],rest,0)
          const follow=1-smooth((elapsed-foldHold)/(followEnd-foldHold))
          for(let j=0;j<2;j++)target[j]+=follow*clamp(coords[i+j]-rest[j],-3,3)
        }
        const gap=edge?Math.abs(tire.x-edge.edge):0
        const span=Math.min(32,gap)
        const zoom=Math.min(h/4.55,w/7.8,w*.65/(span+1.1),h*.53/(.5*span+1.55))
        if(edge){
          // Keep the edge in the same shot even on a wide touchdown.
          const shift=clamp(12/(gap||1),0,.42)
          target[0]+=(border[0]-pin[0])*shift
          target[1]+=(border[1]-pin[1])*shift
        }
        centerX+=focus*(target[0]-centerX)
        centerY+=focus*(target[1]-centerY)
        scale*=Math.pow(Math.max(.75,zoom/scale),focus)
      }
      const left=w/2-scale*centerX
      const lookAhead=view.rear ? .05*(1-ease)*(1-focus) : 0
      const middle=h*(.50+lookAhead)-scale*centerY
      c.setTransform(dpr,0,0,dpr,0,0)
      c.clearRect(0,0,w,h)
      c.translate(left,middle);c.scale(scale,scale)
      c.lineCap='round'
      pavement(c,surface,f.env,scale,project,layout,active,f.treeHit?.tree,f.rockHit,time,reduced,surface.h+4+distance*se,brushed,wreckLayer)
      if(wheel)edgeGuide(c,p,f.env,edge,scale,project,smooth((time-edge.time+3.6)/.55))
      if(showSlab){
        // Outline the leading edge behind the moving gear.
        const {x,s,width,skew}=slab
        const up=Landing.surfaceHeight(f.env,s)-Landing.surfaceHeight(f.env,surface.s)-surface.h
        const [u,v,d]=project(s-surface.s,up,x-surface.x)
        if(d>.1){
          const lip=new Path2D()
          lip.moveTo(u/d,v/d)
          for(const dx of [0,width]){
            const [a,b,depth]=project(s+skew*dx-surface.s,up+Landing.slabHeight(slab,dx/width,0),x+dx-surface.x)
            if(depth>.1)lip.lineTo(a/depth,b/depth)
          }
          ink(lip,'#261606',3.5)
          ink(lip,'#ff974f',1.8)
        }
      }
      if(active)wreck.shadows(c,elapsed,scale)
      const outline=new Path2D()
      mask.build(transform,outline,active?wreck.meshes:undefined)
      const pens=[new Path2D(),new Path2D(),new Path2D(),new Path2D()]
      // Keep the far tire legible through the wireframe during a bank.
      const hiddenTires=new Path2D()
      const submerged=active && wreck.report.surface==='water'?new Path2D():null
      let motorPen, wheelPen
      for(const {name,pts,gold,coords:v,culled,water} of active?wreck.parts:wires){
        if(culled)continue
        const gear=name.startsWith('gear')
        const highlight=(wheel || showHit) && name===gearName
        for(let i=0;i<v.length;i+=6){
          const behind=mask.hidden((v[i]+v[i+3])/2,(v[i+1]+v[i+4])/2,(v[i+2]+v[i+5])/2)
          const tire=gear && !active && Math.max(pts[i+1],pts[i+4])<1650
          const pen=highlight ? (wheelPen??=new Path2D()) :
            name==='motor'&&!behind ? (motorPen??=new Path2D()) :
            behind && tire ? hiddenTires : pens[(gold?1:0)+(behind?0:2)]
          strokeEdge(pen,water,i,i+3,v[i],v[i+1],v[i+3],v[i+4],submerged)
        }
      }
      function ink(path,color,width){
        c.strokeStyle=color;c.lineWidth=width/scale;c.stroke(path)
      }
      if(submerged)ink(submerged,'#70bbdb38',.85)
      ink(pens[0],'#a5c4ed38',.8)
      ink(pens[1],'#ffcd626b',1)
      ink(hiddenTires,'#bbd6f595',.95)
      ink(pens[2],'#c5daf1c0',.95)
      ink(outline,'#d2e5fbce',1.12)
      ink(pens[3],wheel?'#c6ddf28c':'#ffcd62',1.32)
      if(wheelPen)ink(wheelPen,'#ffcf65',w<450?1.25:1.6)
      if(motorPen)ink(motorPen,'#a0d3dc',.72)
      if(f.lightningHit && !reduced && !active && time>=f.lightningHit.time && time-f.lightningHit.time<.46){
        const tip=[]
        const side=Math.sign(f.lightningHit.bearing)
        transform(0,7.1,17.5*side,tip,0)
        LandingWeather.bolt(c,f.lightningHit,time-f.lightningHit.time,tip[0],tip[1],h/scale,
          clamp(w*.006,2.5,5)/scale,-.46*side,w*.26/scale)
      }
      if(showSlab){
        // Pin the tire contact on the concrete, even for a high graze
        // or a strike behind the leading edge.
        const up=Landing.surfaceHeight(f.env,hazard.s)-Landing.surfaceHeight(f.env,surface.s)+hazard.h-surface.h
        const [u,v,d]=project(hazard.s-surface.s,up,hazard.x-surface.x)
        if(d>.1)strikeLabel(c,left+scale*u/d,middle+scale*v/d,w,h,dpr,'RAISED SLAB')
        if(!active)return
      }
      // Identify the approaching part, then leave the pin at the strike
      // point on the wreck as the aircraft continues past it.
      if(contact && focus && showHit && time<hazard.time){
        const tip=[]
        transform(...contact,tip,0)
        strikeLabel(c,left+scale*tip[0],middle+scale*tip[1],w,h,dpr,strikePart(hazard).toUpperCase())
        return
      }
      if(f.wreckHit && time>=hazard.time-1e-6 && time<hazard.time+.85){
        const {s,x,h:height=0}=hazard
        const up=Landing.surfaceHeight(f.env,s)-Landing.surfaceHeight(f.env,surface.s)+height-surface.h
        const [u,v,d]=project(s-surface.s,up,x-surface.x)
        if(d>.1 && focus){
          strikeLabel(c,left+scale*u/d,middle+scale*v/d,w,h,dpr,strikePart(hazard).toUpperCase())
        }else if(d>.1){
          c.beginPath();c.arc(u/d,v/d,4/scale,0,Math.PI*2)
          c.fillStyle='#ffad72';c.fill()
          c.strokeStyle='#09111e';c.lineWidth=1.5/scale;c.stroke()
          c.beginPath();c.arc(u/d,v/d,8/scale,0,Math.PI*2)
          c.strokeStyle='#ffad72';c.lineWidth=1.35/scale;c.stroke()
        }
        // The impact pin replaces the ordinary tire contact dots.
        if(!active)return
      }
      if(active){
        wreck.sparks(c,elapsed,scale)
        return surface
      }
      if(wheel && time>=edge.time-1e-6){
        // The dot is exactly the coordinate that ended the flight.
        const ring=new Path2D()
        ring.moveTo(border[0],border[1]);ring.lineTo(pin[0],pin[1])
        ink(ring,'#0b1421',4);ink(ring,'#ff997d',2)
        for(const [pos,r,color] of [[border,3,'#c8e4fc'],[pin,4.2,'#ff9c7d']]){
          c.beginPath();c.arc(pos[0],pos[1],r/scale,0,Math.PI*2)
          c.fillStyle=color;c.fill()
          c.strokeStyle='#101925';c.lineWidth=1.45/scale;c.stroke()
        }
        c.beginPath();c.arc(pin[0],pin[1],8/scale,0,Math.PI*2)
        c.strokeStyle='#ffb694';c.lineWidth=1.4/scale;c.stroke()
      }
      const pos=[], cy=Math.cos(p.yaw*D), sy=Math.sin(p.yaw*D)
      for(const key of ['left','right','nose']){
        if(wheel && key===edge.key)continue
        const hit=f.touches.some(e=>e.key===key && Math.abs(p.time-e.time)<.16)
        if(!hit&&!p[key])continue
        const x=key==='nose'?65/12:0,z=key==='left'?-4.1:key==='right'?4.1:0
        const fore=x*cy-z*sy,side=x*sy+z*cy
        const panel=f.env.cliff && Landing.endPanel.contains(p.s+fore,p.x+side)
        const up=panel?Landing.endPanel.height(p.s+fore,p.x+side):0
        project(fore,up-p.h+f.env.slope*fore,side,pos,0)
        c.beginPath()
        c.arc(pos[0],pos[1],(hit?4.5:2.4)/scale,0,2*Math.PI)
        c.fillStyle=hit?'#fff4c5':'#ffc257';c.fill()
      }
    }
  }

  function strikeLabel(c,x,y,w,h,dpr,text){
    const alpha=smooth(Math.min(x-w*.32,w-x,y,h-y)/(.15*h))
    if(!alpha)return
    c.save()
    c.setTransform(dpr,0,0,dpr,0,0)
    c.globalAlpha=alpha
    const small=w<450
    c.font='500 '+(small?10:12)+'px Plex,monospace'
    const width=c.measureText(text).width+18,height=small?22:26
    const l=small?10:18, t=h-height-l
    c.strokeStyle='#ffb271'
    c.lineWidth=1.4
    c.beginPath()
    c.moveTo(l+width-4,t+height/2)
    c.lineTo(Math.max(l+width+6,x-.18*h),t+height/2)
    c.lineTo(x,y)
    c.stroke()
    c.beginPath()
    c.roundRect(l,t,width,height,5)
    c.fillStyle='#111620';c.fill();c.stroke()
    c.fillStyle='#ffbd80';c.textBaseline='middle'
    c.fillText(text,l+9,t+height/2+.5)
    c.beginPath();c.arc(x,y,small?3:4.5,0,Math.PI*2)
    c.fillStyle='#120e0ecc';c.fill();c.stroke()
    c.beginPath();c.arc(x,y,1.8,0,Math.PI*2)
    c.fillStyle='#ffae68';c.fill()
    c.restore()
  }

  // A continuous survey line makes the actual boundary unambiguous on
  // both pavement and turf. Hatching stays fixed to the outside shoulder.
  function edgeGuide(c,p,env,edge,scale,project,opacity){
    const from=Math.max(0,p.s-42),to=Math.min(env.length,p.s+46)
    if(from>=to)return
    const level=Landing.surfaceHeight(env,p.s)+p.h
    const vertex=(s,out)=>{
      const [u,v,d]=project(s-p.s,Landing.surfaceHeight(env,s)-level,edge.edge-p.x+edge.side*out)
      if(d<.1)return false
      c.lineTo(u/d,v/d)
      return true
    }
    c.save()
    c.globalAlpha=opacity
    c.beginPath()
    if(vertex(from,0)&&vertex(to,0)&&vertex(to,28)&&vertex(from,28)){
      c.closePath()
      c.fillStyle='#ed806221';c.fill()
      c.beginPath()
      for(let s=Math.ceil(from/1.6)*1.6;s<to-.52;s+=1.6){
        const [u,v,d]=project(s-p.s,Landing.surfaceHeight(env,s)-level,edge.edge-p.x+edge.side*.10)
        c.moveTo(u/d,v/d);vertex(s+.52,.62)
      }
      c.strokeStyle='#feaa8770';c.lineWidth=1/scale;c.stroke()
      c.beginPath();vertex(from,0);vertex(to,0)
      c.strokeStyle='#081322';c.lineWidth=4/scale;c.stroke()
      c.strokeStyle='#b8dfff';c.lineWidth=1.9/scale;c.stroke()
    }
    c.restore()
  }

  // Reuse the same four wireframe crowns at distance. Nearby branches
  // still project individually for clearance, contact and wreck masking.
  let pineTile
  function pavement(c,p,env,scale,project,{markings,lamps,ground,gridInk,survey},damaged,hitTree,rockHit,time,reduced,eyeHeight,brushed,wreckLayer) {
    const elevation=Landing.surfaceHeight(env,p.s)
    const altitude=clamp(p.h,0,155)
    const gridReach=900+altitude*12
    const local=([x,s,h])=>project(s-p.s,Landing.surfaceHeight(env,s)-elevation-p.h+h,x-p.x)
    const flat=(x,z)=>project(x,Landing.surfaceHeight(env,p.s+x)-elevation-p.h,z)
    function point(x,z){
      const drop=env.cliff?Landing.downslope(p.s+x,p.x+z):ground?Landing.relief(env,p.s+x,p.x+z):0
      return project(x,Landing.surfaceHeight(env,p.s+x)-elevation-p.h+drop,z)
    }
    // Clip before dividing by depth. Runway corners often pass behind
    // this low camera long before the landing gear reaches the threshold.
    function path(vertices,loop,ctx=c){
      const near=.1
      ctx.beginPath()
      for(let i=0;i<vertices.length;i++){
        const a=vertices[i],b=vertices[(i+1)%vertices.length]
        if(a[2]>=near)ctx.lineTo(a[0]/a[2],a[1]/a[2])
        if(!loop && i===vertices.length-1)break
        if((a[2]>=near)!==(b[2]>=near)){
          const t=(near-a[2])/(b[2]-a[2])
          ctx.lineTo((a[0]+t*(b[0]-a[0]))/near,(a[1]+t*(b[1]-a[1]))/near)
        }
      }
    }
    if(survey)survey(c,p,scale,local,path)
    // Follow the broken right edge through the runway end. Use every
    // surveyed corner of the break in both the rock mesh and the clip.
    // The cut runs back into the mountain beside the left shoulder.
    let shelf
    if(env.cliff){
      const start=Landing.endLip.at(-1)[1], finish=Landing.endLip[0][1]
      const deck=field.deckEdge()
      // Carry the runway to its real end. Sample distant rock on a fixed
      // world grid so the rim stays put as the camera crosses each station.
      const first=Math.floor(Math.min(0,p.s-gridReach)/32)*32
      const last=Math.ceil(Math.max(finish,p.s+gridReach)/32)*32
      const step=s=>s%32===0 && Math.abs(s-p.s)>320 ? 32 : 4
      shelf=[flat(first-p.s,-gridReach),flat(last-p.s,-gridReach)]
      const hi=Math.max(184,p.x+150)
      const {a:scaleX,d:scaleY,e:left,f:top}=c.getTransform()
      const xmin=(-left-2)/scaleX,xmax=(c.canvas.width-left+2)/scaleX
      const ymin=(-top-2)/scaleY,ymax=(c.canvas.height-top+2)/scaleY
      // A shared clip bit means the entire facet is outside the camera.
      function outside(v){
        return (v[2]<.1?1:0)|(v[0]<xmin*v[2]?2:0)|(v[0]>xmax*v[2]?4:0)|
          (v[1]<ymin*v[2]?8:0)|(v[1]>ymax*v[2]?16:0)
      }
      let far
      function section(x,s,corner=false,lip=null){
        shelf.push(flat(s-p.s,x-p.x))
        if(Math.abs(s-p.s)>164)return
        // Keep the extra four-foot stations at the washouts. Otherwise
        // a strip of sky can show between the rock and the road mask.
        if(!corner && s%8 && s<0)return
        // Join corresponding corners on adjacent sections. Even a narrow
        // drop has a top and a foot exactly where the solver hits them.
        const near=[]
        function vertex(cut,drop){
          const v=drop==null?point(s-p.s,x+cut-p.x):local([x+cut,s,-drop])
          v.push(outside(v))
          near.push(v)
        }
        // The top of the hillside has washed back under the pavement.
        // Keep the lower shelves and the fallen panels at contact height.
        if(lip)vertex(lip.rock[0]-x,-lip.rock[2])
        else vertex(0,0)
        vertex(6)
        for(const [cut,drop] of Landing.cliffSection(s))vertex(cut,drop)
        for(let d=176;d<=hi;d+=12)vertex(d,172)
        c.globalAlpha=clamp((160-Math.abs(s-p.s))/62,0,1)
        if(far)for(let j=0;j<near.length-1;j++){
          const a=near[j], b=far[j], d=near[j+1], e=far[j+1]
          if(a[3]&b[3]&d[3]&e[3])continue
          const facet=Math.sin(s*.18+j*1.38)
          const face=j===3 || j===7 || j===11, shelfTop=j===4 || j===8 || j===12
          // Slate in the shadow of each break, lighter fractured stone
          // on the outward-facing shelves. Leave the runway edge warm.
          if(face || shelfTop){
            path([a,b,e,d],true)
            c.fillStyle=face?'#060e1dbd':'#536e905c';c.fill()
          }
          path([a,b,facet>0?d:e],true)
          c.fillStyle=shelfTop?(facet>0?'#9eb7d738':'#0a142466'):facet>0?'#57759c2b':'#03091450'
          c.fill()
          // The front of the break has several vertices within a foot
          // of each other. Avoid drawing a dense fan of downhill lines.
          path(corner && x<0?[a,b]:[d,a,b],false)
          c.strokeStyle=face?'#afc5e494':shelfTop?'#9bb3ce6e':'#739ac34d';c.stroke()
          if(j===0 && !lip){
            path([a,b],false)
            c.strokeStyle='#ffd197ac';c.stroke()
          }
        }
        far=near
      }
      c.lineWidth=.7/scale
      for(let s=last;s>=first && s>finish;s-=step(s))section(Landing.rim(s),s)
      for(const [x,s] of Landing.endLip)section(x,s,true,s===start?deck[0].far:null)
      const visibleDeck=[]
      for(const segment of deck){
        const {near,far}=segment
        const [x,s]=near.top
        section(x,s,false,near)
        const dist=Math.abs(s-p.s)
        if(dist>=160)continue
        // Shade the recessed rock before adding the debris resting on it.
        const a=local(near.root),b=local(far.root),d=local(near.rock),e=local(far.rock)
        const u=local(near.bottom),v=local(far.bottom)
        if(!(outside(u)&outside(v)&outside(local(near.top))&outside(local(far.top))))visibleDeck.push(segment)
        if(outside(a)&outside(b)&outside(d)&outside(e)&outside(u)&outside(v))continue
        path([a,b,e,d],true)
        c.fillStyle='#101723';c.fill()
        path([d,e,near.rock[0]<far.rock[0]?a:b],true)
        c.fillStyle='#151f2e';c.fill()
        path([u,v,b,a],true)
        c.fillStyle='#080f19';c.fill()
      }
      for(let s=-4;s>=first;s-=step(s))section(Landing.rim(s),s)
      // These fragments and fixtures sit below the live edge. Paint them
      // before masking out the rock hidden by the remaining runway.
      for(const panel of field.brokenConcrete()){
        const dist=Math.max(panel.start-p.s,p.s-panel.end)
        if(dist>145)continue
        c.globalAlpha=clamp((145-dist)/54,0,1)
        for(const face of panel.faces){
          path(face.points.map(local),true)
          c.fillStyle=face.replay;c.fill()
        }
      }
      shelfLights(true)
      // The exposed concrete face is shared with the cockpit view.
      for(const {near,far,faces} of visibleDeck){
        const dist=Math.abs(near.top[1]-p.s)
        c.globalAlpha=clamp((160-dist)/62,0,1)
        for(const face of faces){
          path(face.points.map(local),true)
          c.fillStyle=face.shadow;c.fill()
        }
        path([near.top,far.top].map(local),false)
        c.strokeStyle='#ffd197ac';c.stroke()
      }
      if(p.panelPose || Math.abs(p.s-finish)<150)drawEndSlab(finish)
      c.globalAlpha=1
    }

    // The end slab rides above the exposed rock until the fuselage
    // knocks it loose. The runway mask hides its rear face at the joint.
    function drawEndSlab(finish){
      const {lid,rim,outer,walls,floor,rock}=field.endSlab()
      const vertex=v=>local(p.panelPose?Landing.panelPoint(v,p.panelPose):v)
      c.globalAlpha=p.panelPose?1:clamp((150-Math.abs(p.s-finish))/60,0,1)
      // Projected winding follows the slab as it tumbles. Keep both
      // the pale aggregate and the darker underside opaque in orbit.
      function facing(loop){
        let area=0,prev=loop.at(-1)
        for(const v of loop){
          area+=(prev[0]*v[1]-v[0]*prev[1])/(Math.max(.1,v[2])*Math.max(.1,prev[2]))
          prev=v
        }
        return area<0
      }
      function fill(points,color){
        path(points,true)
        c.closePath()
        c.fillStyle=c.strokeStyle=color
        c.fill();c.stroke()
      }
      c.lineWidth=.55/scale
      for(const face of rock)fill(face.points.map(local),face.color)
      for(const wall of walls){
        const face=wall.points.map(vertex)
        if(!facing(face))continue
        fill(face,wall.shadow)
        fill(wall.cap.map(vertex),'#121c29')
      }
      const border=rim.map(vertex)
      if(facing(border)){
        for(const face of lid)fill(face.points.map(vertex),face.replay)
        if(p.panelPose)path(border,true)
        else path(outer.map(vertex),false)
        c.strokeStyle='#ffd197bd'
      }else{
        fill(floor.map(vertex),'#29272a')
        c.strokeStyle='#b6937080'
      }
      c.lineWidth=1/scale;c.stroke()
    }

    // Show just the floodlit edges, open water and sandstone faces against
    // the dark replay background. Use the same elevation reference as impact.
    if(ground){
      shelf=ground.top.map(local)
      if(ground.shore && p.s<160){
        const edge=ground.shore.map(local)
        path(edge.concat([local([1700,-4800,-6]),local([-1700,-4800,-6])]),true)
        c.fillStyle='#304f7070';c.fill()
        path(edge.concat(shelf.slice(0,edge.length).reverse()),true)
        c.fillStyle='#6964635a';c.fill()
        path(edge,false)
        c.strokeStyle='#90c0e186';c.lineWidth=1/scale;c.stroke()
        // Short, broken glints stay anchored to the lake as the view turns.
        c.beginPath()
        for(let s=Math.round((p.s-400)/7)*7;s<p.s+650 && s< -578;s+=7){
          for(let x=-530;x<530;x+=51){
            const a=x+24*Math.sin(.25*s+x),b=s+2*Math.sin(.45*x+s)
            if(b>Landing.valleyShore(a)-12)continue
            const [u,v,d]=local([a,b,-6])
            if(d<.25 || Math.abs(u)>d*80 || Math.abs(v)>d*60)continue
            const [U,V,D]=local([a+5+4*Math.sin(a),b,-6])
            if(D>.2){c.moveTo(u/d,v/d);c.lineTo(U/D,V/D)}
          }
        }
        c.strokeStyle='#7da1c553';c.lineWidth=.78/scale;c.stroke()
        // Nearby wavelets give the moving wreck a fixed water reference.
        if(p.s< -480 && p.h<50){
          c.beginPath()
          const station=Math.floor(p.s/2)*2,offset=Math.floor(p.x/6)*6
          for(let s=station-52;s<station+52;s+=2)for(let x=offset-54;x<offset+54;x+=6){
            const n=Math.sin(x*16.82+s*29.3)
            const a=x+2.8*n,b=s+Math.sin(.25*s+34*x)
            if(b>=Landing.valleyShore(a))continue
            const [u,v,d]=local([a,b,Landing.lakeLevel])
            if(d<=.2 || Math.abs(u)>d*48 || Math.abs(v)>d*35)continue
            c.moveTo(u/d,v/d);c.lineTo((u+.7+.48*n)/d,(v+.04*n)/d)
          }
          c.globalAlpha=smooth((50-p.h)/35)
          c.strokeStyle='#8ec1db3c';c.lineWidth=.82/scale;c.stroke()
          c.globalAlpha=1
        }
      }
      if(ground.rows){
        const rows=ground.rows
        const shade=['#504552','#302733','#584e51','#37313e','#5e4f4f','#3a303e','#53494e','#32323c']
        const floor=rows.at(-1)[0][2]
        // Carry the survey grid down to the basin floor. Draw the slopes
        // over it, including where the camera follows a detached wreck.
        if(eyeHeight>floor && (p.h< -60 || p.s< -670 || p.x< -270 || p.x>470)){
          const patch=(x,s)=>local([p.x+x,p.s+s,floor])
          path([patch(-1600,-1600),patch(1600,-1600),patch(1600,1600),patch(-1600,1600)],true)
          c.fillStyle='#674d464b';c.fill()
          c.strokeStyle=gridInk(floor-p.h,290,'#c9a28e38');c.lineWidth=.8/scale
          for(let i=-20;i<=20;i++){
            const x=i*16-p.x%16,s=i*16-p.s%16
            c.globalAlpha=smooth(2-Math.abs(x)/150)
            path([patch(x,-400),patch(x,400)],false);c.stroke()
            c.globalAlpha=smooth(2-Math.abs(s)/150)
            path([patch(-400,s),patch(400,s)],false);c.stroke()
          }
          c.globalAlpha=1
        }
        // Test both halves of each folded face, including the lower
        // shelves when the top edge has already passed out of view.
        const faces=[]
        const {a,d,e,f}=c.getTransform()
        const left=(-e-2)/a,right=(c.canvas.width-e+2)/a,top=(-f-2)/d,bottom=(c.canvas.height-f+2)/d
        const outside=([x,y,z])=>(z<.1?1:0)|(z>13?2:0)|(x<left*z?4:0)|(x>right*z?8:0)|
          (y<top*z?16:0)|(y>bottom*z?32:0)
        const facing=(a,b,c)=>a[0]*(b[1]*c[2]-c[1]*b[2])+a[1]*(b[2]*c[0]-c[2]*b[0])+a[2]*(b[0]*c[1]-c[0]*b[1])>0
        let upper=shelf,clip=upper.map(outside)
        for(let k=1;k<rows.length;k++){
          const lower=rows[k].map(local),next=lower.map(outside)
          for(let i=1;i<upper.length;i++){
            if(clip[i-1]&clip[i]&next[i-1]&next[i])continue
            const v=upper[i-1],w=upper[i],b=lower[i],u=lower[i-1]
            if(!facing(v,w,u)&&!facing(b,u,w))continue
            const depth=(v[2]+w[2]+b[2]+u[2])*.25
            const dx=rows[k][i][0]-rows[k][i-1][0],ds=rows[k][i][1]-rows[k][i-1][1]
            const light=(.33*dx-.68*ds)/Math.hypot(dx,ds)+.13*Math.sin(i*13)
            faces.push({points:[v,w,b,u],k,depth,light,i})
          }
          upper=lower;clip=next
        }
        c.lineWidth=.75/scale
        for(const {points,k,depth,light,i} of faces.sort((a,b)=>b.depth-a.depth)){
          c.globalAlpha=smooth((13-depth)/6)
          path(points,true)
          c.fillStyle=c.strokeStyle=shade[k-1];c.fill();c.stroke()
          c.fillStyle=light<0?'#0c0f1f67':light<.44?'#13132730':'#e8aa7d21';c.fill()
          c.strokeStyle='#d6b0a044';c.stroke()
          if(k%2===0 && k<8){
            const [a,b,d,e]=points
            const at=(v,w,t)=>v.map((n,j)=>n+(w[j]-n)*t)
            const t=.12+.06*k+.09*Math.sin(i*.3+k)
            path([at(a,e,t),at(b,d,t),at(b,d,t+.09),at(a,e,t+.15)],true)
            c.fillStyle='#130d183f';c.fill()
            path([a,b,at(b,d,.055),at(a,e,.08)],true)
            c.fillStyle='#db99692c';c.fill()
          }
        }
        c.globalAlpha=1
      }
    }
    // The surface masks the hidden rock and clips every pavement mark.
    if(!shelf || eyeHeight>0){
      if(shelf){
        c.save()
        path(shelf,true)
        c.clip()
        // Clear only the rock behind the translucent surface. The actual
        // sky is the canvas background, so it stays intact.
        c.save()
        c.resetTransform()
        c.clearRect(0,0,c.canvas.width,c.canvas.height)
        c.restore()
      }
      drawTop()
      if(ground)c.restore()
    }
    function drawTop(){
      function seam(x,z,x2,z2){
        path([flat(x,z),flat(x2,z2)],false)
        c.stroke()
      }
      function strip(x,z,length,width,color){
        path([flat(x,z),flat(x+length,z),flat(x+length,z+width),flat(x,z+width)],true)
        c.fillStyle=color;c.fill()
      }
      const near=-p.s, far=env.length-p.s
      const half=env.width/2, center=-p.x
      // A warm tint marks the transition to dirt under the skid tracks.
      if(env.cliff)strip(near,center-half-120,far-near,120,'#b0875c24')
      if(ground){
        const ramp='#6b7f962b'
        strip(near+(env.mesa?40:-365),center+(env.mesa?171:275),env.length-360,env.mesa?275:340,ramp)
        if(env.lake){
          strip(near+40,center-720,4560,260,ramp)
          strip(near-340,center+205,env.length,38,ramp)
        }
        for(const {s,w,side} of LandingPavement.exits(env.mesa)){
          const end=side<0?-460:env.mesa?194:286,x=side*half
          strip(near+s,center+x,w,end-x,ramp)
          c.strokeStyle='#edb66e73';c.lineWidth=1/scale
          seam(near+s+w/2,center+x,near+s+w/2,center+end)
        }
      }
      if(env.cloud){
        // The creek marks the gap gust on short final. Match the banks
        // in the pilot view, fading with distance like the replay grid.
        const distance=Math.abs(p.s-Landing.creekBed(p.x))
        if(distance<235){
          c.globalAlpha=smooth((235-distance)/100)
          path(field.pineCreek()[2].map(local),true)
          c.fillStyle='#5bacc632';c.fill()
          c.strokeStyle='#89c5d764';c.lineWidth=1/scale;c.stroke()
          c.globalAlpha=1
        }
      }
      strip(near,center-half,env.cliff?Landing.endLip[0][1]:far-near,env.width,env.cloud?'#51847742':'#40557435')
      // Keep the far ends beyond the fade when looking down a grid line.
      if(survey){
        // Keep the flat survey lines off the water and the sloping rock.
        c.save()
        const edge=env.engineOut?147:125
        path([[-edge,-95,0],[edge,-95,0],[edge,env.length+90,0],[-edge,env.length+90,0]].map(local),true)
        c.clip()
      }
      const span=gridReach*1.4, radius=330+6*altitude
      const count=Math.ceil(radius/12)
      c.strokeStyle=gridInk(-p.h,gridReach,'#7391b82b');c.lineWidth=.8/scale
      for(let j=-count;j<=count;j++){
        const x=12*j-p.s%12,z=-12*j-p.x%12
        c.globalAlpha=smooth(2-2*Math.abs(x)/radius)
        seam(x,-span,x,span)
        c.globalAlpha=smooth(2-2*Math.abs(z)/radius)
        seam(-span,z,span,z)
      }
      c.globalAlpha=1
      if(survey)c.restore()
      const colors={edge:'#afc8e468',center:'#b4cfed55',oldCenter:'#d5d9d440',threshold:'#a4c2e542',number:'#a4c2e542',zone:'#a4c2e531',aim:'#a4c2e531'}
      for(const {kind,points} of markings){
        if(kind==='oldCenter' && Math.abs(points[0][1]-p.s)>200)continue
        path(points.map(([x,s])=>flat(s-p.s,x-p.x)),true)
        c.fillStyle=colors[kind]
        c.fill()
      }
    }
    if(ground){
      // Match the cockpit shadow and keep it underneath the aircraft wires.
      if(!damaged){
        const shade=Landing.shadow(p,env)
        c.fillStyle=env.lake && p.s<0?'#050c1825':'#0208127d'
        for(const loop of shade){path(loop.map(local),true);c.fill()}
      }
      const trace=(vertices,color,width=1)=>{
        path(vertices.map(local),false);c.lineWidth=width/scale;c.strokeStyle=color;c.stroke()
      }
      function bulb(x,s,h,color,r=1.18){
        const [u,v,d]=local([x,s,h])
        if(d<=.32)return
        c.beginPath();c.arc(u/d,v/d,Math.max(.65,r/Math.sqrt(d))/scale,0,2*Math.PI)
        c.fillStyle=color;c.fill()
      }
      if(eyeHeight>0){
        const exits=LandingPavement.exits(env.mesa)
        for(const side of [-1,1])for(let s=0;s<env.length;s+=115){
          if(Math.abs(s-p.s)>650 || exits.some(t=>side===t.side && s>=t.s && s<=t.s+t.w))continue
          bulb(side*(env.width/2+3),s,.55,'#e6e9d6b8')
        }
        for(let x=3-env.width/2;x<=env.width/2;x+=12)bulb(x,0,.55,'#80e9bc')
      }
      for(let s=env.lake?-1500:-600;s<0;s+=100){
        if(Math.abs(s-p.s)>800 || eyeHeight<0)continue
        const water=env.lake && s<Landing.valleyShore(0), bar=s===-500||s===-1000
        if(water){
          const w=bar?58:10
          trace([[-w,s,0],[w,s,0]],'#a2b6cdac',1.75)
          for(const x of bar?[-50,-32,-14,0,14,32,50]:[-6,6])
            trace([[x,s,-6],[x,s,0]],'#acc7e295',1.4)
        }
        for(let x=-8;x<=8;x+=4){
          bulb(x,s,1.7,'#ffdd96',2)
          if(water)trace([[x,s-6,-6],[x,s+1,-6]],'#ffda8f80',1.45)
        }
        if(bar)for(const side of [-1,1])for(let x=14;x<=56;x+=7)bulb(x*side,s,1.7,'#ffdd96',1.9)
      }
      if(eyeHeight>0)for(const {x,s,r,faces,lights} of field.pavedAirport(env)){
        const [u,,d]=local([x,s,0])
        if(d<.5 || Math.abs(u)>d*60+r || d>12)continue
        c.globalAlpha=.68*smooth((12-d)/6)
        c.lineWidth=.7/scale;c.strokeStyle='#92accb8c';c.fillStyle='#162437ac'
        for(const face of faces){
          if(face.detail)continue
          path(face.points.map(local),true);c.closePath();c.fill();c.stroke()
        }
        for(const light of lights)bulb(light.x,light.s,light.h,light.color,2)
      }
      c.globalAlpha=1
    }
    // Both hazards are anchored to runway elevation. Broken slabs already
    // include their own offsets, so applying downslope again would bury them.
    if(env.fractures && eyeHeight>0){
      c.lineWidth=.7/scale;c.strokeStyle='#dee9f347'
      for(const face of env.fractures){
        const dist=face.s-p.s
        if(dist>135)continue
        if(dist< -135)break
        c.globalAlpha=.74*clamp((135-Math.abs(dist))/40,0,1)
        path(face.points.map(local),true)
        c.fillStyle=face.color;c.fill();c.stroke()
      }
      c.globalAlpha=1
    }
    if(env.cliff && eyeHeight>0){
      c.restore()
      // The top of a tilted piece can project beyond the flat road mask.
      for(const {a,b,ridge,panels} of env.seams){
        const dist=Math.max(a[1]-p.s,p.s-b[1])
        if(dist>125)continue
        c.globalAlpha=clamp((125-dist)/45,0,1)
        for(const face of panels){
          path(face.points.map(local),true)
          c.fillStyle=face.replay;c.fill()
        }
        path(ridge.map(local),false)
        c.lineWidth=1/scale;c.strokeStyle='#ebca96';c.stroke()
      }
      c.globalAlpha=1
      if(Math.abs(p.s-env.length)<150){
        // Keep a thin, torn edge visible where the surface mask cuts off
        // the face below it, including at shallow orbit angles.
        c.globalAlpha=clamp((150-Math.abs(p.s-env.length))/60,0,1)
        const edge=points=>{
          path(points.map(([x,s])=>flat(s-p.s,x-p.x)),false)
          c.stroke()
        }
        const {fixed,rift,tear}=field.endSlab()
        function cracks(faces){
          for(const face of faces){
            path(face.points.map(local),true)
            c.fillStyle=c.strokeStyle=face.replay
            c.lineWidth=.55/scale;c.fill();c.stroke()
          }
        }
        cracks(fixed)
        c.strokeStyle='#ffce8aae';c.lineWidth=1.15/scale
        for(const bank of Landing.endPanel.banks)edge(bank)
        if(p.panelPose)edge(tear)
        else cracks(rift)
        c.globalAlpha=1
      }
    }
    if(env.wall && rockHit){
      const vertex=([x,s,y])=>project(s-p.s,y-p.h,x-p.x)
      c.lineWidth=.85/scale
      for(let i=1;i<env.wall.length;i++){
        const near=env.wall[i], far=env.wall[i-1], s=near[0][1]
        if(Math.abs(s-p.s)>200)continue
        const hit=rockHit.s>=s && rockHit.s<far[0][1]
        c.strokeStyle=hit?'#ffc170aa':'#91b1d452'
        path(near.map(vertex),false);c.stroke()
        for(let j=0;j<near.length;j++){
          path([vertex(near[j]),vertex(far[j])],false);c.stroke()
        }
      }
    }
    function shelfLights(right){
      for(const lamp of field.shelfLights){
        if((lamp.x>0)!==right)continue
        const x=lamp.s-p.s,z=lamp.x-p.x
        if(Math.abs(x)>155 || Math.abs(z)>120)continue
        const a=local(lamp.head)
        if(a[2]<.3)continue
        const power=field.power(lamp,time,reduced)
        c.globalAlpha=clamp((155-Math.abs(x))/48,0,1)
        path([local(lamp.base),a],false)
        c.strokeStyle=lamp.struck?'#d6a875':'#8da0b6a0';c.lineWidth=(lamp.struck?2:1.15)/scale;c.stroke()
        if(lamp.struck){
          path([local(lamp.base),local([lamp.x,lamp.s,.42])],false);c.stroke()
          for(const shard of lamp.shards){
            path(shard.map(local),true)
            c.fillStyle='#ac9276';c.fill()
          }
        }
        c.beginPath()
        c.arc(a[0]/a[2],a[1]/a[2],Math.max(1.35/scale,(lamp.struck?.3:.17)/a[2]),0,Math.PI*2)
        c.globalAlpha*=lamp.struck?1:.3+.7*power
        c.fillStyle=power?'#ffe0a5':'#8e7461';c.fill()
      }
      c.globalAlpha=1
    }
    let layer,wreckDepth
    if(env.wreck && eyeHeight>0){
      // The skids begin well before the wreck comes into view. Fade
      // individual ground details just like the surrounding runway grid.
      for(const mark of env.wreck.trail){
        const dist=Math.max(p.s-mark.s,(mark.start??mark.s)-p.s)
        if(dist>=180)continue
        c.globalAlpha=clamp((180-dist)/52,0,1)
        path(mark.points.map(local),true)
        c.fillStyle=mark.replay;c.fill()
      }
      shelfLights(false)
      for(const site of env.wreck.sites){
        const distance=Math.abs(p.s-site.station)
        if(distance>=140||!site.faces.length)continue
        // The cockpit sees only one side of the wreck. Orbiting can expose
        // either side, so paint its faces in camera depth order here.
        const faces=site.faces.map(({points,replay})=>{
          const vertices=points.map(local)
          const depth=vertices.reduce((sum,v)=>sum+v[2],0)/vertices.length
          return {vertices,color:replay,depth}
        })
        faces.sort((a,b)=>b.depth-a.depth)
        // Sites are more than 280 ft apart, so only one can be visible.
        // Isolate it from the terrain and the player's aircraft so that
        // foreground branches can cut through both metal and smoke.
        wreckDepth=faces[Math.floor(faces.length/2)].depth
        layer=wreckLayer()
        if(layer.canvas.width!==c.canvas.width)layer.canvas.width=c.canvas.width
        if(layer.canvas.height!==c.canvas.height)layer.canvas.height=c.canvas.height
        layer.clearRect(0,0,c.canvas.width,c.canvas.height)
        layer.save()
        layer.setTransform(c.getTransform())
        layer.lineCap=c.lineCap
        layer.globalAlpha=clamp((140-distance)/45,0,1)
        // A narrow bleed seals the joins without outlining every panel.
        layer.lineWidth=.48/scale
        for(const {vertices,color} of faces){
          path(vertices,true,layer)
          layer.closePath()
          layer.fillStyle=layer.strokeStyle=color;layer.fill();layer.stroke()
        }
        if(site.smoke){
          const smokePoint=(x,s,h)=>{
            const [u,v,d]=local([x,s,h])
            return d>.2?[u/d,v/d,1/d]:[0,0,0]
          }
          field.wreckSmoke(layer,site.smoke,smokePoint,time,reduced,env)
        }
        layer.globalCompositeOperation='destination-out'
        layer.fillStyle=layer.strokeStyle='#000'
      }
      c.globalAlpha=1
    }
    // Fade every tree to zero before culling, including short trees and
    // those passing the camera. Derive visibility from the current pose
    // so reverse scrubbing and camera orbits follow the same transitions.
    if(env.trees){
      function outlinePine(c,height,radius,point,obscure){
        c.strokeStyle='#77afae'
        c.fillStyle='#1b424966'
        const trunk=[point(0),point(height)]
        path(trunk,false,c);c.stroke()
        obscure?.(trunk,true)
        for(let j=0;j<4;j++){
          const y=height*(.15+.19*j),r=radius*(1-j*.22)
          const a=point(y,-r)
          const crown=[a,point(y+height*.28),point(y,r),point(y+height*.035),a]
          path(crown,true,c);c.fill();c.stroke()
          obscure?.(crown)
        }
      }
      if(!pineTile){
        pineTile=document.createElement('canvas')
        pineTile.width=48;pineTile.height=104
        const pen=pineTile.getContext('2d')
        pen.lineWidth=1.75
        outlinePine(pen,98,22,(y,r=0)=>[24+r,102-y,1])
      }
      const reach=1650+altitude*10
      const {a,d,e,f}=c.getTransform()
      const left=(-e-2)/a,right=(c.canvas.width-e+2)/a,top=(-f-2)/d,bottom=(c.canvas.height-f+2)/d
      for(const tree of env.trees){
        const x=tree.s-p.s
        if(Math.abs(x)>=reach)continue
        const z=tree.x-p.x, r2=x*x+z*z
        if(r2>=reach*reach)continue
        const base=project(x,-p.h,z),depth=base[2]
        if(depth<=.44)continue
        // Cull against the projected trunk and crown before tracing boughs.
        const tip=project(x,tree.h-p.h,z),r=tree.r
        if(tree!==hitTree && !brushed.has(tree)){
          if((base[0]+r<left*depth && tip[0]+r<left*tip[2]) ||
             (base[0]-r>right*depth && tip[0]-r>right*tip[2]) ||
             (base[1]<top*depth && tip[1]<top*tip[2]) ||
             (base[1]>bottom*depth && tip[1]>bottom*tip[2]))continue
        }
        const range=Math.sqrt(r2)
        const alpha=smooth(1-range/reach)*smooth((depth-.44)/.38)
        const opacity=layer?alpha*smooth((wreckDepth-depth)/.05):0
        function obscure(vertices,trunk=false){
          if(!opacity)return
          layer.globalAlpha=opacity
          path(vertices,!trunk,layer)
          if(trunk){
            layer.lineWidth=c.lineWidth
            layer.stroke()
          }else layer.fill()
        }
        const brush=brushed.get(tree)
        // Only draw detailed boughs for a tree the plane actually touched.
        if(!brush&&tree!==hitTree){
          const strength=alpha*(.13+.14*smooth((depth-.86)/.28))
          // Use the live projection for close-ups and wreck occlusion.
          const height=base[1]/depth-tip[1]/Math.max(.1,tip[2])
          const distant=opacity || tip[2]<=.1 ? 0 :
            smooth((range-230)/180)*smooth((104-Math.abs(height)*scale)/50)
          if(distant){
            const w=r/(22*depth),h=height/98
            const center=(base[0]/depth+tip[0]/tip[2])*.5
            c.globalAlpha=strength*distant
            c.drawImage(pineTile,center-24*w,base[1]/depth-102*h,48*w,104*h)
          }
          if(distant<1){
            c.globalAlpha=strength*(1-distant)
            c.lineWidth=.85/scale
            outlinePine(c,tree.h,r,(h,d=0)=>{
              const point=project(x,h-p.h,z)
              point[0]+=d
              return point
            },obscure)
          }
          continue
        }
        const pine=(h,along=0,d=0)=>project(x+along,h-p.h,z+d)
        const near=Math.abs(x)<6
        c.globalAlpha=alpha
        c.strokeStyle=near?'#ffca79':'#c99a68'
        c.lineWidth=1.15/scale
        const sides=10
        for(const side of [-1,1]){
          const a=Landing.treeProfile(tree,0).wood*side
          const trunk=[pine(0,a*.7,a*.71),pine(tree.h*.94,0)]
          path(trunk,false);c.stroke()
          obscure(trunk,true)
        }
        const age=brush?time-brush.time:-1
        const movement=age>=0&&age<.48&&!reduced?Math.sin(age*23)*Math.exp(-age*7)*2.4:0
        // Each bough ring uses the same radius as the live contact sweep.
        // The struck branches sweep back as the aircraft passes through.
        for(let j=0;j<5;j++){
          const h=tree.h*(.17+.164*j),r=Landing.treeProfile(tree,h).crown
          const top=pine(Math.min(tree.h,h+tree.h*.27))
          const ring=[]
          for(let i=0;i<sides;i++){
            const angle=2*Math.PI*i/sides+j*.87
            const radius=r*(.965+Math.cos(i*7.3+j)*.035),d=radius*Math.sin(angle)
            const flex=d*z<0?movement*Math.min(1,r/tree.r)*Math.abs(Math.sin(angle)):0
            ring.push(pine(h+.38*Math.sin(i*42+j),radius*Math.cos(angle)+flex,d))
          }
          c.fillStyle='#19413a2b';c.strokeStyle='#76b6a6a8'
          c.lineWidth=.83/scale
          path(ring,true);c.fill();c.stroke()
          obscure(ring)
          for(let i=0;i<sides;i+=2){
            const branch=[ring[i],top,ring[i+1]]
            path(branch,false);c.fill();c.stroke()
            obscure(branch)
          }
        }
        if(age>=0&&age<.6&&!reduced){
          const rec=brush
          c.strokeStyle='#b1d8bc';c.lineWidth=1.4/scale
          c.globalAlpha=alpha*(1-age/.6)
          for(let j=0;j<14;j++){
            const a=j*2.4
            const h=rec.height+age*(4+Math.cos(a)*8-16*age)
            const dx=-2+age*(30+18*Math.sin(j*3.31))
            const dz=-Math.sign(z)*(tree.r*(1-rec.height/tree.h)/.83)+age*Math.sin(a)*8
            path([pine(h,dx,dz),pine(h+Math.sin(a)*.23,dx+.34,dz+.16)],false);c.stroke()
          }
        }
      }
      c.globalAlpha=1
    }
    if(layer){
      layer.restore()
      c.save()
      c.resetTransform()
      c.drawImage(layer.canvas,0,0)
      c.restore()
    }
    if(lamps){
      for(const {x,s,color} of lamps){
        const range=Math.hypot(s-p.s,x-p.x)
        if(range>=165)continue
        const head=local([x,s,1.05]),[u,v,d]=head
        if(d<=.35)continue
        c.globalAlpha=smooth((165-range)/65)*smooth((d-.35)/.36)
        path([local([x,s,0]),head],false)
        c.strokeStyle='#93a6bb';c.lineWidth=1/scale;c.stroke()
        c.beginPath();c.arc(u/d,v/d,Math.max(1.5/scale,.15/d),0,2*Math.PI)
        c.fillStyle=color;c.fill()
      }
      c.globalAlpha=1
    }
    const sock=field.windsock(env,time,reduced)
    if(sock && Math.abs(sock.s-p.s)<160){
      const mast=(x,s,h)=>project(s-p.s,h-p.h,x-p.x)
      const top=mast(sock.x,sock.s,sock.height)
      if(top[2]>.45){
        c.globalAlpha=clamp((160-Math.abs(sock.s-p.s))/65,0,.75)
        path([mast(sock.x,sock.s,0),top],false)
        c.strokeStyle='#b8cadf';c.lineWidth=1/scale;c.stroke()
        const rings=sock.rings.map(pair=>pair.map(pt=>mast(...pt)))
        for(let i=1;i<rings.length;i++){
          path([...rings[i-1],rings[i][1],rings[i][0]],true)
          c.fillStyle=(i-1)%4<2?'#ff7f3a':'#fff5de';c.fill()
        }
        c.globalAlpha=1
      }
    }
    if(env.mesa && !reduced)for(const weed of field.tumbleweeds(env,time)){
      const ds=weed.s-p.s,dx=weed.x-p.x
      if(Math.hypot(ds,dx)>120)continue
      const [u,v,d]=project(ds,weed.r+weed.hop-p.h,dx)
      if(d<.4)continue
      c.globalAlpha=.64*clamp((120-Math.hypot(ds,dx))/50,0,1)
      field.drawTumbleweed(c,weed,u/d,v/d,weed.r/d)
      c.globalAlpha=1
    }
    // A soft tire shadow gives a height cue through flare and rebound.
    if(!damaged && p.h<10){
      c.fillStyle='rgba(3,8,16,'+(.5*clamp(1-p.h/10,0,1))+')'
      const cy=Math.cos(p.yaw*D),sy=Math.sin(p.yaw*D)
      const nearEnd=env.cliff && p.s>Landing.endLip[0][1]-12
      for(const z of [-4.1,4.1,0]){
        const ahead=z===0?Landing.wheelbase:0
        // Don't stretch the shadow of a dangling wheel down the cliff.
        const s=p.s+ahead*cy-z*sy, x=p.x+ahead*sy+z*cy
        if(nearEnd && x>Landing.rim(s) && !Landing.endPanel.contains(s,x))continue
        if(env.mesa && Landing.relief(env,s,x)<0)continue
        const ring=[]
        for(let k=0;k<24;k++){
          const a=k*Math.PI/12
          const x=ahead+(1.45+p.h*.16)*Math.cos(a)
          const side=z+(.95+p.h*.12)*Math.sin(a)
          const ds=x*cy-side*sy,dx=x*sy+side*cy
          if(nearEnd && Landing.endPanel.contains(p.s+ds,p.x+dx))
            ring.push(local([p.x+dx,p.s+ds,Landing.endPanel.height(p.s+ds,p.x+dx)]))
          else if(!nearEnd || p.x+dx<=Landing.rim(p.s+ds))ring.push(point(ds,dx))
        }
        path(ring,true)
        c.fill()
      }
    }
  }
  // The controls stay in the pilot's frame of reference as the camera
  // orbits. Use a simplified grip so the yoke stays legible on phones.
  // Small version of the cockpit casting. Keep the treads and open web
  // readable even when the full pedal pair is only 50 pixels wide.
  const pedalPlate=`
    <path d="M-10-10 -8-12H7L9-10 11 9 9 11H-8L-10 9Z" fill="#46341d"/>
    <path d="M-7-8H6M-7-5H6" stroke-width="1.4"/>
    <path d="M-6-2H-1V3H-6ZM2-2H6L7 3H2Z" fill="#0b131f" stroke-width=".95"/>
    <path d="M-10 5H10L11 6V10L9 12H-8L-10 10Z" fill="#46341d"/>
    <path d="M-6 8.5H7" stroke-width="1.4"/>`
  const readings=manualRudder=>`<div class="replayStrip">
    <div class="numbers"></div>
    <div class="replayInputs">
      <svg class="replayYoke" viewBox="-36 -26 72 52" role="img" aria-label="Yoke position">
        <title>Yoke position · Pull down to raise the nose</title>
        <path d="M30-16h5m-3 8h3m-7 8h7m-3 8h3m-5 8h5" stroke="#7590aa"/>
        <path class="pullMark" d="M25 0h10" stroke="currentColor" stroke-width="2"/>
        <g transform="translate(-6 5)">
          <g class="grips" stroke="currentColor" stroke-linejoin="round" stroke-width="1.3">
            <path d="M-6-2 -15 1 -19-1 -20-15 -22-17 -26-16 -27-6 -24 5 -20 8 -15 8 -6 5
              H6L15 8 20 8 24 5 27-6 26-16 22-17 20-15 19-1 15 1 6-2Z" fill="#46341d"/>
            <path d="M-9.5-5H9.5L8.5 5 0 9 -8.5 5Z" fill="#111c2a"/>
            <use href="#squawk" x="-7" y="-2" width="14" height="5" stroke="none"/>
          </g>
        </g>
      </svg>
      ${manualRudder?`<svg class="replayRudder" viewBox="-36 -29 72 58" role="img" aria-label="Rudder position">
        <title>Rudder pedals · Recorded travel</title>
        <path d="M-23 11H23" stroke="#758fa9" stroke-width="2"/>
        <path class="replayArms" stroke="#758fa9" stroke-width="3"/>
        <g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.3">
          <g class="replayLeftPedal">${pedalPlate}</g>
          <g class="replayRightPedal">${pedalPlate}</g>
        </g>
        <g class="replayTravel" transform="translate(0 22)">
          <text x="-32" y="4">L</text><text x="32" y="4">R</text>
          <path d="M-23 0H23M-23-3V3M23-3V3M0-4V4M-11.5-2V2M11.5-2V2" stroke="#829bb5" stroke-width="1.25"/>
          <line stroke="currentColor" stroke-width="2.5"/>
          <circle r="3.3" fill="currentColor"/>
        </g>
      </svg>`:''}
      <div class="replayWind" role="img" title="Crosswind and gust intensity">
        <div><svg aria-hidden="true"><use href="#wind"/></svg><span></span></div>
        <strong class="windFrom"></strong>
        <small>Gust<i><b></b></i></small>
        <small hidden>At impact</small>
      </div>
    </div>
  </div>`
  function replayInputs(el){
    const grips=el('.grips'),pullMark=el('.pullMark'),yoke=el('.replayYoke')
    const rudder=el('.replayRudder'),pedal=rudder?.querySelector('circle')
    const left=el('.replayLeftPedal'),right=el('.replayRightPedal'),arms=el('.replayArms')
    const travel=el('.replayTravel line')
    let previousRudder
    const wind=el('.replayWind'),value=wind.querySelector('span'),bar=wind.querySelector('b')
    const source=wind.querySelector('.windFrom')
    const meter=wind.querySelector('small'),held=meter.nextElementSibling
    return (p,after)=>{
      // The damage solver takes over after the last recorded pilot input.
      // Keep its final position visible, but stop the live gust display.
      meter.hidden=after
      held.hidden=!after
      grips.setAttribute('transform','translate(0 '+(p.pull*6)+') rotate('+(p.turn*30)+')')
      pullMark.setAttribute('transform','translate(0 '+(p.pull*16)+')')
      const axis=(n,neg,pos)=>Math.abs(Math.round(n*100))+'% '+(n<0?neg:pos)
      yoke.setAttribute('aria-label',(after?'Yoke at impact, ':'Yoke, ')+axis(p.pull,'push','pull')+', '+axis(p.turn,'left','right'))
      if(rudder){
        const r=p.rudder??0
        if(r!==previousRudder){
          // Positive is right pedal forward. Project each footplate toward
          // its hinge and let the other one come back, just like live flight.
          const nearLeft=1/(1-.1*r),nearRight=1/(1+.1*r)
          const lx=-14*nearLeft,rx=14*nearRight,ly=-8+7*r,ry=-8-7*r
          left.setAttribute('transform',`translate(${lx} ${ly}) scale(${-nearLeft} ${nearLeft})`)
          right.setAttribute('transform',`translate(${rx} ${ry}) scale(${nearRight})`)
          arms.setAttribute('d',`M-14 11L${lx} ${ly}M14 11L${rx} ${ry}`)
          travel.setAttribute('x2',r*23)
          pedal.setAttribute('cx',r*23)
          previousRudder=r
        }
        rudder.setAttribute('aria-label',(after?'Rudder at impact, ':'Rudder, ')+(Math.abs(r)<.005?'centered':axis(r,'left','right')))
      }
      const reading=LandingWeather.windReading(p.cross)
      if(value.textContent!==reading.speed)value.textContent=reading.speed
      if(source.textContent!==reading.from)source.textContent=reading.from
      bar.style.transform='scaleX('+p.gust+')'
      wind.setAttribute('aria-label',reading.label+
        (after?' at impact':', gust intensity '+Math.round(p.gust*100)+'%'))
    }
  }
  function open(f,points,container,damage=damageModel.assess(f),onCrash,{shared=false,rear=false}={}) {
    const edge=damage?null:f.excursion
    const hazard=f.fracture||f.wreckHit
    // A canyon wall can catch the airframe before any wheel touches.
    // Anchor to recorded contact, never the estimated end of the wreck.
    const focus=edge?.time ?? hazard?.time ?? f.lightningHit?.time ??
      (f.treeHit||f.rockHit||f.departure ? f.time : f.impacts[0]?.time ?? damage?.time ?? f.time)
    const leadIn=Math.max(points[0].time,focus-3.5)
    // Include the last treetops and the turn into alignment before the
    // flare. An impact short of the strip keeps its shorter lead-in.
    const touchdown=f.impacts[0]
    const landingStart=touchdown?.s>=0?Math.max(points[0].time,Math.min(leadIn,touchdown.time-10)):leadIn
    const landing=landingStart>points[0].time
      ? [sample(points,landingStart),...points.filter(p=>p.time>landingStart)] : points
    let clip=landing,start=clip[0].time
    // The initial track length is an estimate while the worker solves
    // the impact. The last recorded physics frame sets the actual end.
    let end=f.time+(damage?.duration||0)
    const chart=()=>edge?edgeTrace(clip,end,edge):trace(clip,end,f.env)
    const marks=events(f,points).filter(e=>e.time>=points[0].time && (!edge || e.label==='Branches'))
    if(edge){
      const first=f.impacts[0]?.time
      if(first!=null && first<edge.time-.01)marks.push({label:'Touchdown',time:first})
      marks.push({label:'Off runway',time:edge.time})
      marks.sort((a,b)=>a.time-b.time)
    }
    let speed=1
    container.innerHTML='<div class="replayChapter" role="group" aria-label="Replay controls">'+
      '<button type="button" class="cameraMode">'+
        '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-4v12l-6-4"/></svg><span></span></button>'+
      (landing===points?'':'<button type="button" data-clip="approach" aria-pressed="false">Approach</button>'+
        '<button type="button" data-clip="landing" aria-pressed="true">Landing</button>')+'</div>'+
      '<div class="film"><canvas tabindex="0" aria-label="Landing replay. Drag or use the arrow keys to rotate. Press Home to reset the view."></canvas>'+
      '<div class="flightTag"></div><span class="clock"></span>'+
      (edge?'<span class="edgeStation" aria-hidden="true" hidden>'+Math.round(Math.abs(edge.s)).toLocaleString('en-US')+(edge.s<0?' ft short':' ft down')+'</span>':'')+
      '<button type="button" class="resetView" hidden><svg aria-hidden="true"><use href="#retry"/></svg>Reset view</button>'+
      '<span class="orbitHint" aria-hidden="true">Drag to rotate</span></div>'+
      readings(f.manualRudder===true)+
      '<div class="transport"><button class="play" aria-keyshortcuts="Space" title="Play or pause (Space)"><svg aria-hidden="true"><use href="#play"/></svg></button>'+
      '<div class="seek">'+chart()+'<i></i><input type="range" aria-label="Replay time" min="'+start+'" max="'+end+'" step="any"></div>'+
      '<button class="rate" title="Playback speed">'+speed+'×</button></div>'+
      '<div class="legend"><span>'+(edge?legs[edge.key]:shared?'Height':'Your height')+'</span><span>'+(edge?sideName(edge)+' edge':'Reference glide')+'</span><b></b></div>'+
      '<div class="jumps" role="group" aria-label="Jump to an event"></div>'
    const el=s=>container.querySelector(s)
    const showInputs=replayInputs(el)
    const canvas=el('canvas'), slider=el('input'), play=el('.play'), rate=el('.rate')
    let preparing=!!damage
    const draw=renderer(canvas,f,points,damage,onCrash,preparing)
    const resetView=el('.resetView'),cameraMode=el('.cameraMode')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const chase=chaseView(f,edge)
    let view,angleButton
    const strikeName=f.wreckHit?'Wreck strike':'Slab strike'
    let time=!shared && (edge||hazard) && reduced?focus:start
    let playing=false,previous,frame,previousStats
    let drag,orbitFrame
    function redraw(){
      // During playback the regular tick will draw the new angle. When
      // paused, coalesce pointer updates without touching the playhead.
      if(!playing && orbitFrame==null)orbitFrame=requestAnimationFrame(()=>{
        orbitFrame=null
        draw(sample(points,time),view,time)
      })
    }
    function rotate(dx,dy){
      if(!dx && !dy)return
      // Pick up the angle currently on screen, even partway through a
      // camera move. Keep it across event jumps and chapter changes.
      const az=view.manual?view.az:draw.az,el=view.manual?view.el:draw.el
      view.manual=true
      view.az=((az+dx)%360+360)%360
      view.el=clamp(el+dy,1.5,82)
      resetView.hidden=false
      redraw()
    }
    function resetAngle(){
      view={...(rear?rearView:chase),wheel:view?.wheel??!rear}
      resetView.hidden=true
    }
    function selectCamera(){
      resetAngle()
      setLens(!rear)
      cameraMode.setAttribute('aria-pressed',String(rear))
      const label=rear?'Rear':'Chase'
      cameraMode.querySelector('span').textContent=label
      cameraMode.title=rear?'Switch to chase view':'Switch to rear view'
      cameraMode.setAttribute('aria-label',label+' view. '+cameraMode.title)
    }
    selectCamera()
    cameraMode.onclick=()=>{
      rear=!rear
      selectCamera()
      render()
    }
    canvas.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0 || drag)return
      canvas.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY}
      canvas.classList.add('dragging')
    }
    canvas.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      drag.x=e.clientX;drag.y=e.clientY
      rotate(dx*240/canvas.clientWidth,dy*110/canvas.clientHeight)
    }
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
      if(drag?.id!==e.pointerId)return
      drag=null
      canvas.classList.remove('dragging')
    }
    resetView.onclick=()=>{
      canvas.focus({preventScroll:true})
      resetAngle()
      redraw()
    }
    canvas.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return
      switch(e.key){
        case 'ArrowLeft': rotate(-10,0);break
        case 'ArrowRight': rotate(10,0);break
        case 'ArrowUp': rotate(0,5);break
        case 'ArrowDown': rotate(0,-5);break
        case 'Home': resetAngle();redraw();break
        default:return
      }
      e.preventDefault()
    }
    function setLens(wheel){
      view.wheel=wheel
      if(angleButton)angleButton.textContent=wheel?'Full aircraft':'Wheel view'
    }
    function addLensButton(lens){
      angleButton=document.createElement('button')
      angleButton.className='lens'
      angleButton.textContent=view.wheel?'Full aircraft':'Wheel view'
      angleButton.onclick=()=>{
        setLens(!view.wheel)
        if(view.wheel && (time<lens.time-wheelLead || time>lens.time+foldHold)){
          time=lens.time
          pause()
        }
        render()
      }
      el('.jumps').append(angleButton)
    }
    if(edge){
      const replay=document.createElement('button')
      replay.textContent='Replay edge'
      replay.className='impact'
      replay.onclick=()=>{
        pause()
        time=leadIn
        setLens(true)
        render()
        toggle()
      }
      el('.jumps').append(replay)
      addLensButton(edge)
      canvas.setAttribute('aria-label',legs[edge.key]+' '+(edge.touchdown?'touched down':'crossed')+' '+distanceOut(edge.outside)+' beyond the '+sideName(edge).toLowerCase()+' edge. Drag or use the arrow keys to rotate. Press Home to reset the view.')
    }
    const jumps=marks.map(m=>{
      const button=document.createElement('button')
      button.hidden=m.time<start
      button.textContent=m.label==='Right gear collapse'?'Slab strike':m.label
      button.onclick=()=>{
        time=m.time
        pause()
        if(draw.lens && m.time===draw.lens.time){
          setLens(true)
        }
        render()
      }
      el('.jumps').append(button)
      return button
    })
    if(damage){
      const button=document.createElement('button')
      button.textContent=f.lightningHit||hazard?'Replay strike':f.departure?'Replay fall':'Replay impact'
      button.className='impact'
      button.onclick=()=>{
        pause()
        time=hazard ? leadIn : Math.max(start,(f.lightningHit?.time??damage.time)-1)
        render()
        toggle()
      }
      el('.jumps').append(button)
    }
    // Show the instant of contact even on a slow display.
    const slowStrike=()=>hazard && speed===1 && !reduced && Math.abs(time-hazard.time)<foldHold
    function render() {
      const p=sample(points,time)
      const impacted=damage && time>=damage.time
      const current=marks.findLastIndex(e=>e.time>=start && time>=e.time-.001)
      jumps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)))
      const m=marks[current], at=m && time-m.time<.6
      const strike=f.lightningHit && time>=f.lightningHit.time
      const atEdge=edge && time>=edge.time-1e-6
      if(edge)el('.edgeStation').hidden=!atEdge
      el('.flightTag').textContent=atEdge?legs[edge.key]+' · Out':
        edge && time>edge.time-3.6?legs[edge.key]:
        slowStrike() && playing?strikeName+' · 0.1×':
        f.fracture && impacted?f.reason:
        hazard && !impacted && time>=hazard.time-.85?strikePart(hazard):
        hazard && at && m.time===hazard.time?m.label:
        impacted?(preparing?'Preparing impact…':damage.label):
        strike?(time-f.lightningHit.time<.46?'Lightning strike':'Wing damage'):
        at?m.label:p.stall?'Stall':p.bounces && p.clearance>.05?'Bounce':p.hits?'Rollout':
        f.env.engineOut?(p.idle?'Flare':Math.abs(p.yaw-p.track)>5?'Slip':'Glide'):p.idle?'Idle':'Final'
      const wreck=draw(p,view,time)
      const contact=f.touches.find(k=>Math.abs(time-k.time)<.004)
      const vs=impacted && f.contact?.time===damage.time?-f.contact.sink:contact?-contact.sink:p.vs
      const metric=(n,u)=>'<span>'+n+' <small>'+u+'</small></span>'
      const fall=f.departure && wreck
      const stats=fall?metric(Math.max(0,-wreck.h).toFixed(1),'ft down')+
        metric(Math.max(0,wreck.x-Landing.rim(wreck.s)).toFixed(1),'ft out')+
        metric(Math.round(wreck.s-f.s),'ft along')+metric((time-f.time).toFixed(1),'sec'):
        metric(Math.round(p.kt),'kias')+metric(Math.round(vs),'fpm')+
        metric(p.clearance.toFixed(1),'ft')+metric(p.pitch.toFixed(1)+'°','pitch')
      if(previousStats!==stats){el('.numbers').innerHTML=stats;previousStats=stats}
      showInputs(p,time>points.at(-1).time)
      el('.clock').textContent=(time-start).toFixed(1)+' / '+(end-start).toFixed(1)+' s'
      const error=p.clearance-reference(p.s,f.env)
      if(edge){
        const d=margin(p,edge)
        el('.legend b').textContent=distanceOut(Math.abs(d))+(d>0?' outside':' inside')
      }else el('.legend b').textContent=impacted?(hazard?strikeName:f.departure?.end?'Runway end':f.departure?'From the edge':'At impact'):Math.abs(error)<.05?'On profile':Math.abs(error).toFixed(1)+' ft '+(error>=0?'above':'below')
      el('.seek i').style.left=(100*(time-start)/(end-start||1))+'%'
      slider.value=String(time)
      slider.setAttribute('aria-valuetext',(time-start).toFixed(1)+' seconds')
    }
    function playback(state,icon) {
      play.setAttribute('aria-label',state+' replay')
      play.querySelector('use').setAttribute('href','#'+icon)
    }
    function pause(){
      playing=false
      playback(time>=end?'Restart':'Play',time>=end?'retry':'play')
      cancelAnimationFrame(frame)
    }
    function tick(now){
      // Don't skip the impact if a slow device is still solving when
      // playback reaches it. A manual seek keeps its exact target time.
      if(previous!=null&&(!preparing||time<damage.time)){
        const step=(slowStrike()?.1:speed)*Math.min(.1,(now-previous)/1000)
        const limit=preparing||hazard&&time<damage.time?damage.time:end
        time=Math.min(limit,time+step)
      }
      previous=now
      render()
      if(time>=end)pause()
      else frame=requestAnimationFrame(tick)
    }
    function toggle(){
      if(playing)return pause()
      if(time>=end)time=start
      previous=null;playing=true;playback('Pause','pause-icon');frame=requestAnimationFrame(tick)
    }
    const chapters=container.querySelectorAll('[data-clip]')
    chapters.forEach(button=>button.onclick=()=>{
      const playNow=playing || !reduced
      clip=button.dataset.clip==='landing'?landing:points
      start=time=clip[0].time
      pause()
      slider.min=String(start)
      el('.seek .trace').outerHTML=chart()
      chapters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
      jumps.forEach((b,i)=>b.hidden=marks[i].time<start)
      render()
      if(playNow)toggle()
    })
    slider.oninput=()=>{
      // Range inputs can round the last timestamp just below the clip end.
      time=end-slider.valueAsNumber<1e-6 ? end : slider.valueAsNumber
      pause()
      render()
    }
    play.onclick=toggle
    rate.onclick=()=>{speed=speed===.5?1:speed===1 ? .25 : .5;rate.textContent=speed+'×'}
    const cancel=damage&&damageModel.bake(f,points.at(-1),damage,data=>{
      const report=draw.prepare(data)
      if(draw.lens)addLensButton(draw.lens)
      const atEnd=time>=end
      end=damage.time+report.duration
      time=atEnd?end:Math.min(time,end)
      slider.max=String(end)
      el('.seek .trace').outerHTML=chart()
      preparing=false
      previous=null
      if(!playing)pause()
      render()
    })
    const resize=new ResizeObserver(render)
    resize.observe(canvas)
    render()
    if(!reduced)toggle()
    else pause()
    const dispose=()=>{cancel?.();pause();resize.disconnect();cancelAnimationFrame(orbitFrame)}
    dispose.pause=pause
    dispose.toggle=toggle
    return dispose
  }
  return {record,open,reference,events,sample,renderer,distanceOut}
})()
if(typeof module!=='undefined')module.exports=LandingReplay
