// Runway coordinates in feet. x is positive right and s increases from the
// approach threshold. The pilot and replay cameras project the same paint.
const Airfield = (() => {
  'use strict'
  const rad = Math.PI / 180
  const {wind,KNOT,rim,endLip,endPanel,downslope,slabs,slabEdge,creekBed}=typeof module!=='undefined'?require('./flight.js'):globalThis.Landing

  // Sample the air at the mast, including local gusts and tree shelter.
  // The pilot may still be in stronger wind above the clearing.
  function windsock(env,time,reduced=false){
    if(!env.difficulty || env.night)return null
    const x=env.grass?-36:env.width/2+64, s=env.grass?490:680, height=22
    const {cross,head}=wind('final',s,time,height,env,x)
    const speed=Math.hypot(cross,head), length=15
    const extension=Math.min(1,speed/(8*KNOT))
    const dx=cross/Math.max(.01,speed), ds=-head/Math.max(.01,speed)
    const rings=[]
    // In still air the sock hangs from its hoop. Keep its fabric width
    // even though the horizontal wind vector itself has no direction.
    if(speed<.01){
      for(let i=0;i<=10;i++){
        const t=i/10, fold=2.5+1.4*t, radius=1.88-1.18*t
        const h=height-length*t
        rings.push([[x+fold+radius,s,h],[x+fold-radius,s,h]])
      }
      return {x,s,height,rings}
    }
    let u=x,v=s,h=height
    for(let i=0;i<=10;i++){
      const t=i/10
      const ripple=reduced?0:.08*extension*Math.sin(8*time-7*t)
      const angle=Math.min(Math.PI/2,(1-extension)*(.7+1.38*t)+ripple)
      const reach=length*.1*Math.cos(angle)
      if(i){
        u+=dx*reach
        v+=ds*reach
        h-=length*.1*Math.sin(angle)
      }
      const r=2.15-1.4*t, offset=r*Math.sin(angle), rise=r*Math.cos(angle)
      rings.push([[u+dx*offset,v+ds*offset,h+rise],[u-dx*offset,v-ds*offset,h-rise]])
    }
    return {x,s,height,rings}
  }

  // A backcountry hangar, its attached dispatch office and a fabric
  // taildragger. Faces are in pilot-view painter order, in runway feet.
  let camp
  function pineCamp(){
    if(camp)return camp
    const faces=[],lights=[]
    const add=(color,...points)=>faces.push({color,points})
    const wall=(color,x,s,w,h,y=0)=>add(color,[x,s,y],[x+w,s,y],[x+w,s,y+h],[x,s,y+h])
    const side=(color,x,s,d,h,y=0)=>add(color,[x,s,y],[x,s+d,y],[x,s+d,y+h],[x,s,y+h])
    const lamp=(x,s,h,size)=>{
      wall('#fff6cc',x-.65,s,1.3,.55,h-.27)
      lights.push({x,s,h,size,color:'#ffb459'})
    }
    // Wet gravel under the eaves, spill from the two work lamps.
    add('#0c18258c',[59,847,0],[156,847,0],[156,780,0],[94,782,0],[59,793,0])
    for(const x of [104,149]){
      add('#ffc66d24',[x-4,790,0],[x+4,790,0],[x+8,778,0],[x-11,771,0])
      add('#ffce7d36',[x-1,790,0],[x+1,790,0],[x-3,778,0],[x-4,781,0])
    }
    side('#493935',99,790,52,16)
    for(let s=792;s<842;s+=4)side('#302d31',99,s,.45,16)
    wall('#754f3d',99,790,55,16)
    add('#81563b',[99,790,16],[126.5,790,25],[154,790,16])
    for(let x=100;x<154;x+=2)wall('#583d35',x,790,.35,16)
    // Recessed doorway, sliding doors and timber roof truss.
    wall('#0c1720',104,790,45,14)
    add('#483833',[104,790,0],[149,790,0],[147,790,.85],[108,790,1.3])
    // A bench under a shaded shop light gives the opening depth.
    add('#2c2625',[132,790,1],[143,790,.85],[143,790,11],[139,790,11],[132,790,5])
    wall('#514034',136,790,7,1.8,4)
    wall('#191f24',132,790,11,2.6,1)
    wall('#8a5b37',131.5,790,11.5,.35,3.6)
    wall('#eeb470',138,790,3,.35,11)
    for(let x=114;x<131;x+=5)wall('#1d2b32',x,790,4,2,8)
    for(const x of [99,143]){
      wall('#463734',x,790,11,14)
      wall('#60443a',x+.65,790,9.7,13,.55)
      for(const k of [0,1])add('#956646',[x+1,790,1+12*k],[x+2,790,1+12*k],
        [x+10,790,13-12*k],[x+9,790,13-12*k])
      lamp(x+5.5,789,14.4,10)
    }
    wall('#312a2b',98,790,57,1.25,15)
    for(const x of [108,126,144])add('#462f29',[x,790,16],[x+1.5,790,16],[127,790,24],[126,790,24])
    wall('#1a2129',124.2,790,4.6,3.1,17.6)
    for(let y=18;y<21;y+=.9)wall('#a57052',124.2,790,4.6,.23,y)
    // Rust-red standing seam roof. The left slope catches the last light.
    const eave=[96,787,15.6],peak=[126.5,787,25.6],end=[157,787,15.6]
    add('#914938',eave,peak,[126.5,845,25.6],[96,845,15.6])
    for(let s=789;s<845;s+=5)
      add('#582f30',[96,s,15.6],[126.5,s,25.6],[126.5,s+.58,25.6],[96,s+.58,15.6])
    add('#36262b',eave,[96,845,15.6],[96,845,14.6],[96,787,14.6])
    add('#bf7852',eave,peak,end,[157,787,14.7],[126.5,787,24.7],[96,787,14.7])
    // Lean-to, stovepipe and amber panes facing the runway.
    side('#463a34',63,806,33,9)
    add('#624336',[63,806,0],[99,806,0],[99,806,14],[63,806,9])
    wall('#342b2b',63,806,36,1)
    for(const s of [810,821,832]){
      side('#211f22',63,s-1,6,5,3)
      for(let i=0;i<2;i++)side('#f9b359',63,s+2.5*i,2,3.5,3.75)
    }
    wall('#2e2627',65,806,10,5,3)
    wall('#ffb052',66,806,8,3.8,3.65)
    wall('#ffda87',66,806,8,1.2,6.25)
    wall('#593528',69.7,806,.6,3.8,3.65)
    wall('#2f2929',78,806,5,8)
    wall('#ce7a37',79,806,3,3,4)
    for(const x of [63,76,87])wall('#3d302b',x,803,.65,9+(x-63)*.15)
    lamp(76,802,8.9,7)
    add('#6a3931',[60,802,8.9],[99,802,14.5],[99,842,14.5],[60,842,8.9])
    add('#ae7652',[60,802,8.9],[99,802,14.5],[99,802,13.7],[60,802,8.1])
    wall('#222531',74,825,1.6,7,10.8)
    wall('#101a22',73.5,825,2.6,.8,17.6)

    // Parked across the apron, nose toward the strip. Longitudinal
    // distance is measured aft from the main gear, span toward the pilot.
    taildragger(add,([a,b,h])=>[72+.94*a+.34*b,742+.34*a-.94*b,h])
    camp={faces,lights}
    return camp
  }

  // Use a common airframe for the parked bush planes, with a separate
  // livery and orientation for each stand.
  function taildragger(add,at,accent){
    const plane=(color,...points)=>add(color,...points.map(at))
    const paint=accent?'#efdfc5':'#edaa39'
    const stripe=accent||'#312b2b'
    const wheel=(a,b,r)=>{
      const rim=radius=>Array.from({length:10},(_,i)=>[a+radius*Math.cos(i*.2*Math.PI),b,r+radius*Math.sin(i*.2*Math.PI)])
      plane('#0a111a',...rim(r))
      plane('#7b7770',...rim(r*.4))
    }
    plane('#07121f77',[-5,-2,0],[-4,-16,0],[1,-16,0],[2,-2,0],[17,0,0],[2,2,0],[1,16,0],[-4,16,0])
    wheel(0,-3,1.4)
    wheel(16,0,.55)
    plane(accent||'#c27c27',[14,-5,2],[18,-5,2],[18,5,2],[14,5,2])
    plane(accent||'#e7a031',[12,0,2],[15,0,6.5],[17,0,6.8],[18,0,5.6],[18,0,2])
    plane('#302623',[14,0,4.9],[14.5,0,5.6],[18,0,5.6],[18,0,4.9])
    plane(accent?'#876759':'#805126',[-5,1.4,4],[3,1.4,2.8],[17,0,1.25],[17,0,2.8],[0,1.4,5.6],[-5,1.4,5.6])
    plane(paint,[-5,1.4,4.9],[-5,1.4,6.7],[-2,1.4,6.3],[0,1.4,8.3],[4,1.4,7.8],
      [6,1.4,5.2],[17,0,2.8],[17,0,1.9],[1,1.4,3.6])
    plane(stripe,[-5,1.4,5.6],[4,1.4,4.7],[2,1.4,4.35],[14,0,2.5],[0,1.4,4.2],[1,1.4,4.65])
    plane('#112737',[-2,1.4,6.2],[0,1.4,8],[3.6,1.4,7.6],[5.3,1.4,5.7])
    plane('#a57331',[1,1.4,6],[1,1.4,8],[1.4,1.4,8],[1.4,1.4,6])
    plane('#20252b',[-5,1.4,4],[-5,-1.4,4],[-5,-1.4,6.7],[-5,1.4,6.7])
    plane('#efd08c',[-5,1.4,5.9],[-5,-1.4,5.9],[-5,-1.4,6.6],[-5,1.4,6.6])
    plane('#20252b',[-5.6,-2.5,7.8],[-5.6,-2.2,8.2],[-5.6,2.5,3.3],[-5.6,2.2,3])
    plane('#26292e',[-5.95,0,5.2],[-5,0,5.1],[-5,0,6],[-5.95,0,5.8])
    for(const a of [-.7,3]){
      plane('#242629',[a,1,3.9],[a+.32,1,3.9],[.25,3,1.4],[-.25,3,1.4])
      plane('#75532e',[a,1,3.8],[a+.24,1,3.8],[a+.26,10,8.2],[a,10,8.2])
    }
    wheel(0,3,1.4)
    for(const b of [-18,18]){
      plane(accent||'#ffc157',[-1,0,8.4],[4,0,8],[4,b,8.6],[-1,b,9])
      plane(accent?'#a89585':'#a56521',[-1,0,8.4],[-1,b,9],[-1,b,8.4],[-1,0,7.8])
      plane(accent?'#bdafa3':'#e49426',[-1,b,9],[4,b,8.6],[4,b,8],[-1,b,8.4])
    }
  }

  // Paved field scenery, grouped by footprint so a whole building and
  // its fixtures can be culled together. Bake the two layouts only once.
  const aprons=[]
  function pavedAirport(env){
    if(env.grass)return []
    const mesa=!!env.mesa, index=Number(mesa)
    if(aprons[index])return aprons[index]
    const groups=[]
    let group
    const place=(x,s,r)=>{
      group={x,s,r,faces:[],lights:[]}
      groups.push(group)
    }
    const add=(color,...points)=>group.faces.push({color,points})
    const trim=(color,...points)=>group.faces.push({color,points,detail:true})
    const lamp=(x,s,h,r,color,beacon=false)=>group.lights.push({x,s,h,r,color,beacon})
    const wall=(color,x,s,w,h,b=0,draw=add)=>draw(color,[x,s,b],[x+w,s,b],[x+w,s,h+b],[x,s,h+b])
    const side=(color,x,s,d,h,b=0,draw=add)=>draw(color,[x,s,b],[x,s+d,b],[x,s+d,h+b],[x,s,h+b])
    const roof=(color,x,s,w,d,h)=>add(color,[x,s,h],[x+w,s,h],[x+w,s+d,h],[x,s+d,h])
    const shadow=(x,s,w,d,h)=>{
      const j=mesa?-h*.52:h*.77, k=mesa?h*.75:h*1.8
      add(mesa?'#452d3866':'#0c142872',[x,s+d,0],[x+w,s+d,0],
        j<0?[x+w,s,0]:[x+w+j,s+d-k,0],[x+w+j,s-k,0],[x+j,s-k,0],
        j<0?[x+j,s+d-k,0]:[x,s,0])
    }
    // Octagonal tower sections, back panels first. The strip-facing
    // quarter of the cab reflects the amber horizon across the water.
    function tier(x,s,b,r,h,R,colors,frame){
      const ring=(radius,height)=>Array.from({length:8},(_,i)=>{
        const a=(i-.5)*Math.PI/4
        return [x+Math.sin(a)*radius,s-Math.cos(a)*radius,height]
      })
      const base=ring(r,b), lid=ring(R,b+h)
      for(const i of [3,4,5,2,6,1,7,0]){
        if(i===6)add(colors[4]||colors[2],...lid)
        const j=(i+1)%8
        add(colors[i===0?0:i===7?1:i===6?2:3],base[i],base[j],lid[j],lid[i])
        if(frame && (i<2 || i>=6)){
          const inset=(ring,t)=>ring[i].map((v,k)=>v+t*(ring[j][k]-v))
          for(const t of [0,.5])add(frame,inset(base,t),inset(lid,t),inset(lid,t+.06),inset(base,t+.06))
        }
      }
    }
    function controlTower(x,s){
      place(x,s,48)
      shadow(x-13,s-14,26,28,102)
      const steel=['#1a2336','#30334a','#665263','#2b2d40','#7e6570']
      tier(x,s,0,19,14,16,steel)
      tier(x,s,14,14,70,11,['#25334a','#3f425a','#a47465','#232d45'])
      wall('#111c30',x-3.8,s-13,7.6,70,14)
      for(let h=21;h<82;h+=9)wall('#edab69',x-2,s-13,4,2,h)
      // Flared equipment level and projecting catwalk.
      tier(x,s,84,11,6,22,steel)
      tier(x,s,90,22,8,22,['#465268','#76606a','#e7a66d','#464760'])
      tier(x,s,98,25,3,25,steel)
      tier(x,s,101,19,13,24,['#f6b769','#ffde95','#ffb062','#a57361'],'#262b3b')
      tier(x,s,114,26,3,26,steel)
      tier(x,s,117,23,4,10,['#55586b','#826574','#c0856c','#454d61'])
      for(const dx of [-15,15]){
        wall('#252837',x+dx,s,.95,13,118)
        lamp(x+dx+.45,s,131,.5,'#ff4438')
      }
      wall('#252c42',x-3,s,6,6,121)
      wall('#ffe3b2',x-2.3,s,4.6,3,127)
      wall('#1d2534',x-3,s,6,1,130)
      lamp(x,s,128.5,1.85,'#fffcec',true)
    }
    // Lakeside passenger hall with a folded canopy and lit timber soffit.
    function terminal(x,s){
      const w=154, d=318
      place(x+w*.5,s+d*.5,200)
      shadow(x,s,w,d,41)
      wall('#435064',x,s+d,w,36)
      side('#394459',x+w,s,d,36)
      add('#ff972d21',[x-56,s-8,0],[x-5,s,0],[x-5,s+d,0],[x-50,s+d+7,0])
      roof('#37475e',x,s,w,d,36)
      side('#202d42',x,s,d,36)
      wall('#1c2a3e',x,s,w,36)
      for(const facing of [true,false]){
        const pane=(color,a,y,l,h,draw=add)=>facing?
          wall(color,x+a,s,l,h,y,draw):side(color,x,s+a,l,h,y,draw)
        const span=facing?w:d
        pane('#131e2f',0,0,span,4)
        pane('#42435b',0,16,span,4)
        for(let i=0;i<span-10;i+=11){
          const high=['#f7ab67','#bb7355','#ffc26b','#ffdb95','#f9ae67','#6d5660'][i/11%6]
          pane(high,i+1.4,21,9.6,12)
          pane('#4232468c',i+1.4,21,9.6,4,trim)
          pane(i%3?'#c47a50':'#485168',i+1.4,3,9.6,11,trim)
        }
        pane('#101b30',0,26,span,1.2,trim)
        for(let i=0;i<span-12;i+=44)pane('#2f384c',i,0,2,36,trim)
      }
      for(let a=d-106;a>=0;a-=106){
        const v=s+a
        add('#57607b',[x-13,v,40],[x+w,v,40],[x+w,v+53,35],[x-13,v+53,35])
        add('#be8270',[x-13,v+53,35],[x+w,v+53,35],[x+w,v+106,40],[x-13,v+106,40])
        add('#121b30',[x-13,v,40],[x-13,v+53,35],[x-13,v+106,40],[x-13,v+106,37],[x-13,v+53,32],[x-13,v,37])
        side('#ffbe74',x-12,v+3,12,1.1,36)
        lamp(x-12,v+8,36,.65,'#ffc57d')
      }
      wall('#17223a',x-13,s,w+16,4,36)
      roof('#373449',x-12,s-15,w+15,15,16)
      wall('#161c2f',x-12,s-15,w+15,2.8,14)
      wall('#f38742',x-12,s-15,w+15,.8,16)
      for(let a=0;a<w;a+=36){
        trim('#ffa4522c',[x+a-9,s-15,0],[x+a+9,s-15,0],[x+a+16,s-40,0],[x+a-16,s-40,0])
        wall('#253044',x+a,s-14,2,14)
        lamp(x+a,s-14,14,.74,'#ffbc62')
      }
    }
    // The desert field stores water in a ribbed steel tank. Its open
    // trestle shows sky between the legs on the last part of the approach.
    function tank(x,s){
      place(x,s,32)
      const iron=['#734b40','#563e3e','#44363c','#9c6148']
      shadow(x-10,s-9,20,18,87)
      for(const v of [s+8,s-8]){
        for(const k of [-1,1]){
          const a=x+k*11
          add(iron[1],[a-1,v,0],[a+1,v,0],[a-k*3+1,v,51],[a-k*3-1,v,51])
          for(const h of [2,26]){
            const z=a-k*h*.058
            add(iron[0],[z,v,h],[z,v,h+1],[2*x-z+k,v,h+23],[2*x-z+k,v,h+22])
          }
        }
        wall(iron[0],x-10,v,20,1.2,25)
      }
      for(const k of [-1,1])
        add(iron[2],[x-11,s+k*8,1],[x-11,s+k*8,3],[x-8,s-k*8,49],[x-8,s-k*8,47])
      tier(x,s,42,4,8,14,iron)
      tier(x,s,50,17,2,17,iron)
      const paint=['#eed5a3','#c69571','#a37c67','#e9bc89']
      tier(x,s,52,15,23,15,paint)
      tier(x,s,58,15.1,7,15.1,['#468581','#355b5e','#343f48','#528784'])
      tier(x,s,75,16,5,2,['#ae4c2d','#853728','#692f28','#c16b43'])
      wall('#643c30',x-1.5,s,3,3,80)
      wall('#372c2c',x+7,s-14,1,74,2)
      wall('#372c2c',x+10,s-14,1,74,2)
      for(let h=3;h<=75;h+=3)wall('#52342e',x+7,s-14,4,.44,h,trim)
    }

    function hangar(x,s,w,d,h,open,paint){
      const a=x-w/2, b=x+w/2, k=x>0?a:b, e=x>0?-1:1
      const peak=h+.115*w
      place(x,s+d*.5,Math.hypot(w,d)*.5+12)
      shadow(a,s,w,d,peak)
      const wallColor=mesa?'#dda77b':'#3d4a61', shade=mesa?'#926450':'#273349'
      const dark=mesa?'#463130':'#132038', edge=mesa?'#f5c996':'#a08581'
      side(shade,2*x-k,s,d,h)
      add(shade,[a,s+d,0],[b,s+d,0],[b,s+d,h],[x,s+d,peak],[a,s+d,h])
      side(shade,k,s,d,h)
      side(dark,k,s,d,2)
      side(paint,k,s,d,3,h-7)
      for(let t=9;t<d-9;t+=18)side(mesa?'#573638':'#f6aa64',k,s+t,11,4,h*.45)
      add(wallColor,[a,s,0],[b,s,0],[b,s,h],[x,s,peak],[a,s,h])
      const gate=w*.84, top=h-3
      wall(dark,x-gate/2,s,gate,top)
      if(open){
        wall(mesa?'#221d25':'#090f1b',x-gate*.43,s,gate*.86,top-2)
        wall(mesa?'#71473d':'#454456',x-gate*.39,s,gate*.78,2)
        add(shade,[x-gate*.39,s,0],[x-gate*.32,s,h*.1],[x-gate*.32,s,h*.73],[x-gate*.39,s,top])
        for(let t=-.3;t<.33;t+=.15)wall(mesa?'#99745c':'#ffce89',x+t*gate,s,.09*gate,2,h*.51)
        // Oblique evening light catches the tail of a plane in the bay.
        const wing=mesa?'#b46237':'#6b7686'
        trim(wing,[x-21,s,5],[x+4,s,4],[x+9,s,8],[x+12,s,8],[x+12,s,3],[x-17,s,3])
        trim(wing,[x-17,s,7],[x-15,s,8],[x-5,s,8],[x-2,s,5],[x-18,s,5])
        wall('#1e2331',x-15,s,7,1.9,5.5,trim)
        wall(wing,x-18,s,29,1.1,4,trim)
      }
      // The western maintenance bay has a three-panel sliding door
      // drawn partway across and a broad safety stripe along the sill.
      const service=x<0 && open
      for(const sign of [-1,1]){
        const width=gate*(service&&sign<0?.46:open?.15:.49), off=x+(sign>0?gate/2-width:-gate/2)
        wall(shade,off,s,width,top-1)
        if(service){
          wall('#86543b',off,s,width,6,5)
          wall('#f6bf7d',off,s,width,1.5,11)
        }else wall(paint,off,s,width,3,h-7)
        for(let u=2;u<width;u+=6)wall(dark,off+u,s,.65,top-1,0,trim)
        if(!mesa)lamp(x+sign*gate*.49,s-1,top,.66,'#ffad56')
      }
      wall(paint,a,s,(w-gate)/2,h)
      wall(paint,x+gate/2,s,(w-gate)/2,h)
      wall(dark,x-4,s,8,4,h)
      add(paint,[k+e*3,s-3,h],[x,s-3,peak],[x,s+d+3,peak],[k+e*3,s+d+3,h])
      add(shade,[x,s-3,peak],[2*x-k-e*3,s-3,h],[2*x-k-e*3,s+d+3,h],[x,s+d+3,peak])
      side(dark,k+e*3,s-3,d+6,1.2,h-1.2)
      for(let t=3;t<d;t+=11)trim(dark+'99',[k+e*3,s+t,h],[x,s+t,peak],[x,s+t+1,peak],[k+e*3,s+t+1,h])
      add(edge,[a-3,s-3,h],[x,s-3,peak],[b+3,s-3,h],[b+3,s-3,h-1.2],[x,s-3,peak-1.2],[a-3,s-3,h-1.2])
    }

    // Riveted barrel roofs break up the gabled hangars. Each strip
    // catches a little more sky as the arc turns toward the crown.
    function barrelHangar(x,s,w,d){
      place(x,s+d*.5,Math.hypot(w,d)*.5+6)
      shadow(x-w/2,s,w,d,w*.36)
      const colors=mesa?['#865443','#985f4c','#c98b66','#efbb7e','#ffdda7']:
        ['#2d3752','#43496a','#5e627d','#806c82','#cf8977']
      const arch=t=>Array.from({length:11},(_,i)=>{
        const angle=i*Math.PI/10
        return [x+w*.5*Math.cos(angle),t,w*.35*Math.sin(angle)]
      })
      const near=arch(s), far=arch(s+d)
      add(colors[0],...far)
      for(let i=0;i<10;i++){
        add(colors[Math.min(i,9-i)],near[i],far[i],far[i+1],near[i+1])
      }
      for(let j=5;j<d;j+=16)trim('#352b405e',...arch(s+j),...arch(s+j+.85).reverse())
      add(colors[1],...near)
      const width=.71*w, height=w*.224
      const steel=mesa?'#76524a':'#15253e'
      wall(steel,x-width/2,s,width,height)
      for(const k of [-1,1]){
        const a=x+width*.25*k
        wall(colors[2],a-width*.23,s,width*.46,height-.9)
        wall(steel,a-width*.23,s,width*.46,2.8,height*.58)
        for(let i=-2;i<=2;i++)wall(steel,a+width*.085*i,s,.75,height-.9,0,trim)
        if(!mesa)lamp(a,s-2,height+.6,.66,'#ffc483')
      }
      wall(steel,x-5,s,10,4,height+3)
    }
    // Sun-faded dispatch office, with an open veranda on the apron.
    function office(x,s){
      place(x+33,s+28,56)
      shadow(x,s,66,56,18)
      side('#a34b34',x,s,56,15)
      wall('#ebb779',x,s,66,15)
      wall('#9a4132',x,s,66,3)
      for(const a of [4,20,48]){
        wall('#442e2b',x+a,s,13,7,4)
        wall('#314050',x+a+1,s,11,5,5)
        wall('#976046',x+a+6,s,1,6,4,trim)
      }
      wall('#4d2c27',x+36,s,8,11)
      wall('#3a4850',x+37,s,6,5,5)
      roof('#b25232',x-6,s-9,76,67,16)
      wall('#743122',x-6,s-9,76,2,14)
      for(const a of [-3,15,33,46,67])wall('#793924',x+a,s-9,1.3,14)
      wall('#f8d498',x+9,s-10,48,6,14)
      wall('#a5482a',x+11,s-10,44,2.2,16)
      wall('#6f4440',x+60,s+2,.8,28,15)
      for(let j=0;j<3;j++)wall('#673a35',x+57+j,s+2,7-j,1,34+j*3,trim)
    }
    function truck(x,s){
      place(x,s,14)
      shadow(x-10,s-4,20,8,8)
      wall('#28262e',x-10,s-4,20,3,1.5)
      wall('#59454a',x-8,s-3,16,3,2)
      wall(mesa?'#bd3e26':'#d18a48',x-10,s-4,20,2.5,3)
      wall('#d1b694',x-6,s-4,8,3.4,5.5)
      wall('#26324a',x-5,s-4,6,2.5,5.6)
      roof('#dac5ad',x-6,s-4,8,8,8.9)
      side('#272b36',x-10,s-4,8,3,2)
      for(const a of [-7,6]){
        add('#151d28',...Array.from({length:8},(_,i)=>[x+a+1.8*Math.cos(i*Math.PI/4),s-4,1.8+1.8*Math.sin(i*Math.PI/4)]))
        wall('#756d65',x+a-.65,s-4,1.3,1.3,1.15,trim)
      }
    }
    function parked(x,s,angle,accent){
      place(x,s,25)
      const tilt=angle*rad, sin=Math.sin(tilt), cos=Math.cos(tilt)
      taildragger(add,([a,b,h])=>[x+Math.sign(x)*(cos*a+sin*b),s+sin*a-cos*b,h],accent)
    }
    if(mesa){
      hangar(353,484,112,103,25,true,'#ac5135')
      truck(273,439)
      parked(244,598,-18)
      office(297,878)
      parked(258,815,28,'#b92d26')
      tank(260,1204)
      hangar(351,1529,142,112,32,false,'#327275')
      parked(243,1604,37,'#355980')
      barrelHangar(310,2190,104,92)
      truck(263,2155)
      hangar(367,2654,132,104,30,false,'#916656')
    }else{
      hangar(495,72,122,84,24,false,'#4d526d')
      terminal(424,559)
      parked(370,480,36,'#d4482d')
      truck(394,782)
      controlTower(363,1198)
      hangar(497,1760,205,182,47,true,'#93424c')
      parked(354,1678,20,'#457ca5')
      truck(396,1701)
      barrelHangar(494,2303,125,137)
      hangar(490,3267,180,152,37,true,'#795062')
      hangar(508,4084,148,110,30,false,'#506e83')
      hangar(-596,405,190,154,31,false,'#7e5660')
      barrelHangar(-585,1116,118,126)
      parked(-505,989,38,'#d54736')
      hangar(-581,2096,218,186,40,true,'#414e68')
      truck(-543,2060)
      hangar(-618,3001,156,124,31,false,'#78536a')
      barrelHangar(-579,3902,101,97)
    }
    return aprons[index]=groups.sort((a,b)=>b.s-a.s)
  }

  // Low fixtures outside the mown strip. Threshold and end lights
  // face the approaching pilot. The two cameras use the same stations.
  function pineLights(env){
    const lamps=[],edge=env.width/2+2.5
    const pair=(s,x,color)=>{
      for(const side of [-1,1])lamps.push({s,x:side*x,color})
    }
    for(const s of [env.length,0]){
      const color=s?'#ff5843':'#56f3b9'
      for(let x=edge;x<edge+13;x+=6)pair(s,x,color)
    }
    for(let s=100;s<env.length-50;s+=100)pair(s,edge,'#ffda92')
    return lamps
  }
  // Parallel contours along the stream, from gravel to the deep channel.
  let banks
  function pineCreek(){
    if(banks)return banks
    const cross=[]
    for(let x=-610;x<=610;x+=5){
      const s=creekBed(x),w=16+4*Math.sin(x*.032)+2.5*Math.sin(x*.093)
      cross.push([x,s,w+1.5*Math.cos(4*x),w+2*Math.sin(3*x)])
    }
    banks=[1.65,1.27,1,.83,.58].map(width=>{
      const row=side=>cross.map(([x,s,a,b])=>[x,s+side*width*(side<0?a:b),0])
      return row(1).concat(row(-1).reverse())
    })
    return banks
  }

  // Integrate the local crosswind in half-second steps once per field.
  // Both cameras can seek to a time without advancing a particle system.
  const drifts=new WeakMap()
  function tumbleweeds(env,time){
    if(!env.mesa)return []
    if(!drifts.has(env)){
      const seeds=[
        // Station, starting offset, radius and fraction of the wind speed.
        [1625,-254,1.7,.9],[1270,-163,2,.83],[1075,-285,1.45,.75],
        [923,-129,2.18,.86],[789,-210,1.58,.72],[628,-171,2.08,.8],
        [492,-48,1.65,.76],[355,-205,1.96,.84],[238,-118,1.7,.85],
        [127,-234,1.5,.79],[-95,-27,1.72,.65]
      ]
      drifts.set(env,seeds.map(([s,x,r,drag])=>{
        const travel=[0]
        for(let i=0;i<120;i++)
          travel.push(travel[i]+.5*drag*wind('final',s,i*.5+.25,r,env).cross)
        return {s,x,r,travel}
      }))
    }
    const k=Math.min(time*2,120),i=Math.min(119,Math.floor(k))
    return drifts.get(env).map(({s,x,r,travel})=>{
      const distance=travel[i]+(travel[i+1]-travel[i])*(k-i)
      const angle=distance/r
      // Short ballistic hops over the dirt, smaller skips on the pavement.
      const phase=angle*.67+s, t=phase-Math.floor(phase)
      const rough=.24+.65*Math.min(1,Math.max(0,(Math.abs(x+distance)-env.width/2)/6))
      const hop=4*t*(1-t)*rough*(.68+.31*Math.sin(angle*.58))
      return {x:x+distance,s:s+1.4*Math.sin(angle*.22),r,angle:angle+s,hop}
    })
  }

  // Small transparent sprites keep the tangled twigs cheap on phones.
  const shrubs=[]
  function drawTumbleweed(c,weed,x,y,r){
    const key=Math.floor(weed.r*10)%4
    if(!shrubs[key]){
      const tile=shrubs[key]=document.createElement('canvas')
      tile.width=tile.height=120
      const g=tile.getContext('2d')
      g.translate(60,60)
      let seed=75+key
      const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
      for(let j=0;j<58;j++){
        g.rotate(2.4+rand()*.3)
        g.strokeStyle=['#603521','#a7602d','#d9944d','#ffcf82','#6c4126'][j%5]
        g.lineWidth=1+rand()*2.8
        const a=25+rand()*24,b=5+rand()*11
        g.beginPath()
        g.moveTo(-15,10-rand()*20)
        g.quadraticCurveTo(a*.7,-b,a,0)
        g.lineTo(a+rand()*7,b*.5)
        g.moveTo(a*.75,-b*.35)
        g.lineTo(a*.88,-b);g.lineTo(a+3,-b-3)
        g.moveTo(a*.36,-b*.4);g.lineTo(a*.63,b);g.lineTo(a*.59,b+6)
        g.stroke()
      }
    }
    c.save()
    c.translate(x,y);c.rotate(weed.angle)
    c.drawImage(shrubs[key],-1.2*r,-1.2*r,2.4*r,2.4*r)
    c.restore()
  }

  // FAA AC 150/5340-1M §2.5.5, Table 2-2. For other widths, continue the
  // pattern in pairs while leaving at least 4 ft to each pavement edge.
  function thresholdCount(width) {
    if (width === 75) return 6
    return 2 * Math.max(0, Math.min(8, Math.floor((width / 2 - 4) / 11.5)))
  }

  // The two small fields have just one taxiway to the hangars. Keep the
  // opening, paint and light gap in the same place in both cameras.
  function turnoff({engineOut,riverBend,width}){
    if(!engineOut && !riverBend)return null
    const x=width/2, s=riverBend?1070:916
    const a=riverBend?118:125, b=riverBend?342:277
    const first=riverBend?965:856, last=riverBend?1415:1048
    const edge=sign=>[[x,64],[x+3,46],[x+10,32],[x+24,23],[x+36,20],
      [a-21,20],[a-8,25],[a-2,36],[a,50]].map(([u,d])=>[u,s+sign*d,0])
    return {s,start:s-64,end:s+64,
      apron:[...edge(-1),[a,first,0],[b,first,0],[b,last,0],[a,last,0],...edge(1).reverse()],
      line:[[x,s,0],[a+41,s,0]]}
  }
  function markings(width, length, options={}) {
    const {grass,cliff,aim=850,centerlineX=0}=options
    const exit=turnoff({...options,width})
    const marks = []
    const half = width / 2, edge = width >= 100 ? 3 : 1.5
    const scale = Math.min(width / 150, 1)
    function bar(kind, x, s, w, l) {
      marks.push({kind, points:[[x,s],[x+w,s],[x+w,s+l],[x,s+l]]})
    }
    // The mown grass and lamps define Pine Hollow's unpainted strip.
    // The Notch shares the rough-surface model but has surviving paint.
    if(grass && !cliff)return marks
    if(cliff){
      for(let s=46;s<length-16;s+=72){
        const chalk=(x,z)=>[centerlineX+x,Math.min(s+z,length-14)]
        const split=13+6*Math.sin(s), wear=.14+.13*Math.cos(s)
        // Worn ends and a break in the paint, fixed in runway coordinates.
        marks.push({kind:'oldCenter',points:[chalk(-.58,1.4),chalk(-.14,0),chalk(.1,1.1),
          chalk(.58,.3),chalk(.58,split),chalk(-.24,split+2),chalk(-.58,split+1)]})
        if(s+split+5>=length-14)continue
        marks.push({kind:'oldCenter',points:[chalk(-.58,split+2.1),chalk(.58,split+.6),
          chalk(.58,30),chalk(.58-wear,31.7),chalk(.58,35),chalk(.58,42),chalk(.1,41.3),
          chalk(-.58,43),chalk(-.58,31),chalk(-.46,28),chalk(-.58,27)]})
      }
      // The right side went over the cliff. The left end panel split.
      const x=-half, s=length-32
      for(let station=0;station<length-50;station+=100)bar('edge',x,station,2,10)
      bar('threshold',x,0,2,32)
      bar('threshold',x,s,2,10)
      marks.push({kind:'threshold',points:[[x,s+11],[x+2,s+10.5],
        [x+2,s+26],[x+.8,s+22],[x,s+23]]})
      bar('aim',x+1,aim+170,width<30?2:4,45)
      return marks
    }
    // Both ends of the 5,800 ft strip use Figure A-1. Table 2-4 leaves the
    // first two touchdown-zone groups on each end, outside the central gap.
    const perSide = thresholdCount(width) / 2
    for (const sign of [-1,1]) {
      const offset = (inner, w) => sign > 0 ? inner : -inner - w
      if(exit && sign>0){
        bar('edge',half-edge,20,edge,exit.start-20)
        bar('edge',half-edge,exit.end,edge,length-20-exit.end)
      }else bar('edge',offset(half-edge,edge),20,edge,length-40)
      function pair(kind, inner, s, w, l) {
        const x = offset(inner,w)
        bar(kind, x, s, w, l)
        bar(kind, x, length-s-l, w, l)
      }
      for (let i=0; i<perSide; i++) pair('threshold',5.75+i*11.5,20,5.75,150)
      pair('aim',36*scale,aim+170,30*scale,150)
      if(length<5800)continue
      for (const [s,n] of [[520,3],[1520,2]]) {
        for (let i=0; i<n; i++) pair('zone',(36+i*11)*scale,s,6*scale,75)
      }
    }
    // 120 ft stripes and 80 ft gaps. Absorb the remainder at midfield.
    const stripes=Math.floor((length/2-500)/200)
    for (let i=0; i<stripes; i++) {
      const s=310+i*200
      bar('center',-1.5,s,3,120)
      bar('center',-1.5,length-s-120,3,120)
    }
    for (let i=-1; i<=1; i++) bar('center',-1.5,length/2-50+i*160,3,100)

    // 60 ft numerals, 40 ft beyond the threshold stripes (Figure A-6).
    function digit(x, outline, reverse=false) {
      const points = outline.map(([u,v]) => reverse ? [-x-u,length-210-v] : [x+u,210+v])
      marks.push({kind:'number',points})
    }
    const gap = width-2*edge-4 < 58 ? 10 : 15
    const left = -(20+gap+23)/2
    digit(left, [[0,0],[20,0],[20,10],[5,10],[5,18],[20,36],[20,60],[0,60],[0,43],[5,43],[5,50],[15,50],[15,38],[0,20]])
    digit(left+20+gap, [[2,0],[7.5,0],[23,50],[23,60],[0,60],[0,50],[17.5,50]])
    const zero = -(40+gap)/2, nine = gap/2
    for (const x of [zero,nine]) {
      digit(x, [[0,50],[20,50],[20,60],[0,60]], true)
      digit(x, [[0,22],[5,22],[5,50],[0,50]], true)
      digit(x, [[15,22],[20,22],[20,50],[15,50]], true)
    }
    digit(zero, [[0,22],[5,22],[5,10],[15,10],[15,22],[20,22],[20,0],[0,0]], true)
    digit(nine, [[0,22],[20,22],[20,13],[5,-3],[5,4],[13,12],[0,12]], true)
    return marks
  }

  // FAA AC 150/5340-30J §7.5.4. Standard four-box L-880, left of 27.
  // Keep the lowest on-course beam at 45 ft over the threshold even when
  // the pavement rises or falls between the threshold and the light bar.
  function papi(env) {
    const h = 1
    const s = env.length<5800 ? env.aim+(5.25-h)/Math.tan(3*rad) : (45-h) / (Math.tan((3-10/60)*rad) + env.slope)
    const elevation = s*env.slope+h
    const units = [-30,-10,10,30].map((minutes,i) => ({
      x: -env.width/2-50-(3-i)*30, angle: 3+minutes/60
    }))
    return {s,h,elevation,units}
  }

  // The beam split is horizontal. It responds to the pilot's position,
  // independent of where the nose points or where the aircraft will land.
  function signal(row, x, s, eyeElevation) {
    const distance = row.s-s
    if (distance <= 0) return []
    const elevation = Math.atan2(eyeElevation-row.elevation,distance)/rad
    const limit = v => Math.max(0, Math.min(1,v))
    // Fade the bar as a unit outside the approach sector so the last lights
    // visible beside the cockpit cannot suggest a different glide path.
    const center = (row.units[0].x+row.units[3].x)/2
    const azimuth = Math.atan2(Math.abs(x-center),distance)/rad
    const intensity = limit((15-azimuth)/5)*limit((4-Math.abs(elevation-3))/2)
    return row.units.map(unit => {
      const delta = elevation-unit.angle
      // Three arcminutes of red-to-white transition at the beam center.
      const white = limit(.5+delta*20)
      return {white,intensity}
    })
  }

  // The exposed end of each surviving pour is vertical. Only the rock
  // below it retreats inland. Tie both views to the tire-support boundary.
  let deck
  function deckEdge(){
    if(deck)return deck
    deck=[]
    function section(s){
      const x=rim(s)
      const depth=1.13+.13*Math.sin(s*.68)+.08*Math.cos(s*.29)
      const inset=2.9+1.2*Math.sin(s*.072)+.48*Math.cos(s*.34)
      const drop=4.6+.9*Math.sin(s*.16)+.65*Math.cos(s*.55)
      return {top:[x,s,0],cap:[x,s,-.22],bottom:[x,s,-depth],
        root:[x-inset,s,-depth-.08],rock:[x-inset-.4,s,-drop]}
    }
    let far=section(endLip.at(-1)[1])
    for(let s=Math.floor((far.top[1]-1)/4)*4;s>=0;s-=4){
      const near=section(s)
      const [x,z]=near.top,[u,v]=far.top
      const dx=u-x,ds=v-z
      const faces=[]
      // Local fractures are fixed in world space. The broad torn faces
      // reveal aggregate below the dark wearing course.
      const point=(t,y)=>[x+t*dx,z+t*ds,y]
      const chip=.5+.3*Math.sin(s*.93)
      const split=point(chip,-.38-.16*Math.cos(s*.39))
      faces.push({points:[near.top,far.top,far.bottom,near.bottom],color:'#776a5c',shadow:'#35343a'})
      faces.push({points:[near.cap,split,far.cap,far.top,near.top],color:'#343237',shadow:'#171c24'})
      if(dx>.28){
        faces.push({points:[near.cap,split,point(chip-.11,-.62),near.bottom],color:'#9b886f',shadow:'#514a43'})
      }
      if(dx<-.28 || Math.sin(s*1.71)>.42){
        faces.push({points:[far.bottom,point(chip,-.64),far.cap],color:'#53483e',shadow:'#27282d'})
      }
      deck.push({near,far,dx,ds,faces})
      far=near
    }
    return deck
  }

  // One last pour sticks out over the valley. Keep the raised joint,
  // torn sides and underside together so they fall as a single piece.
  let panel
  function endSlab(){
    if(panel)return panel
    const {outline,height,thickness,joint,tip,rockRows}=endPanel
    const top=(x,s)=>[x,s,height(s,x)]
    const lower=([x,s])=>[x,s,-thickness]
    // The heave meets the front lip at a point on the left and follows
    // the exposed, chipped side on the right.
    function ridge(i,d){
      const [x,s]=joint[i]
      if(!i)return top(x,s)
      if(i===joint.length-1){
        const [u,v]=tip[0]
        return top(x+(u-x)*d/(v-s),s+d)
      }
      return top(x,s+d)
    }
    const n=joint.length
    const heel=outline.slice(0,n)
    const crest=joint.map((_,i)=>ridge(i,endPanel.crest))
    const toe=joint.map((_,i)=>ridge(i,endPanel.toe))
    const outer=[heel.at(-1),crest.at(-1),toe.at(-1),...outline.slice(n),heel[0]]
    // The main split crosses both sides of the joint. It opens into a
    // gap on release, while the branches on the lid fall with the slab.
    // Offsets stay relative to the same runway end as the collision surface.
    const split=[[-9.61,6.17,.13],[-9.54,5.46,.08],[-9.02,4.99,.17],
      [-9.12,4.64,.11],[-8.59,4.42,.26],[-8.77,3.39,.08],
      [-8.09,3.24,.16],[-8.29,2.76,.08],[-7.89,2.37,.14],
      [-7.96,1.89,.1],[-7.53,1.46,.21],[-7.72,.73,.09],
      [-6.83,.65,.12],[-6.61,.08,.19],[-6.14,.3,.06],
      [-5.81,-.03,.18],[-5.19,.18,.12],[-4.78,-.25,.32],
      [-4.13,-.19,.14],[-3.64,-.62,.15],[-3.31,-.31,.08],
      [-2.54,-.39,.17],[-2.17,-.06,.09],[-2.06,-.82,.35],
      [-1.56,-1.24,.16],[-.97,-.88,.08],[-.41,-.96,.11],
      [.12,-1.57,.26],[.69,-1.35,.11],[1.27,-1.47,.13],
      [1.38,-2.05,.18],[2.08,-1.87,.07],[2.67,-1.49,.21],
      [3.41,-2.06,.13],[4.08,-2.02,.28],[4.32,-2.5,.12],
      [4.91,-2.24,.08],[5.26,-2.64,.17],[5.77,-2.67,.3]]
    const tear=split.map(([x,d])=>[x,endPanel.stripEnd+d,0])
    const border=[...tear,...outer.slice(1,-1)]
    const lid=[],walls=[],rift=[]
    const add=(color,shadow,replay,...points)=>lid.push({color,shadow,replay,points})
    add('#938d84','#111d23','#1b293b',...border)
    add('#716c66','#151e25','#263142',...tear,...crest.slice().reverse())
    // The bump is a buckle in the pavement. Only isolated chips expose
    // aggregate. A continuous bright bevel would read as a saw cut.
    for(let i=1;i<n;i++){
      const j=i-1
      add('#857f77','#101a21','#202e40',crest[j],crest[i],toe[i],toe[j])
      if(i===2 || i===7 || i===13 || i===16 || i===21 || i===26)
        add('#b19e84','#2e3034','#81725d',ridge(j,.28),ridge(i,.42),ridge(j,.78))
    }
    // A fissure has an open core and one chipped, lighter bank. Widths
    // taper to zero where the branches run out in intact pavement.
    function crack(faces,path){
      const edge=k=>path.map(([x,s,width],i)=>{
        const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
        const dx=b[0]-a[0],ds=b[1]-a[1],d=k*width/Math.hypot(dx,ds)
        return top(x-d*ds,endPanel.stripEnd+s+d*dx)
      })
      const near=edge(-.48),far=edge(.52)
      faces.push({color:'#a69178',shadow:'#343338',replay:'#b69d7f',points:[...far,...edge(1.23).reverse()]},
        {color:'#241f1b',shadow:'#040810',replay:'#070c14',points:[...near,...far.reverse()]})
    }
    crack(rift,split)
    // The chipped top layer bridges the few inches between the rock
    // survey and the crack. It stays behind when the piece detaches.
    const fixed=[{points:[...heel,...tear.slice().reverse()],color:'#817d76',shadow:'#111d23',replay:'#1a2637'}]
    crack(fixed,[[-3.64,-.62,.12],[-4.04,-1.16,.08],[-3.98,-1.64,.07],
      [-4.78,-2.19,.1],[-5.06,-2.96,.04],[-6.46,-3.59,0]])
    crack(fixed,[[.12,-1.57,.17],[-.09,-2.04,.08],[-.81,-2.51,.12],
      [-.73,-2.88,.03],[-1.42,-3.29,.06],[-1.83,-4.77,0]])
    crack(fixed,[[4.32,-2.5,.08],[4.04,-3.09,.05],[4.11,-3.73,.06],[3.53,-4.42,0]])
    crack(lid,[[-8.09,3.24,.15],[-7.36,3.53,.09],[-6.95,3.41,.07],
      [-6.16,4.29,.12],[-5.82,4.23,.05],[-5.32,5.68,.18]])
    crack(lid,[[-6.16,4.29,.08],[-5.44,3.48,.04],[-4.31,3.07,0]])
    crack(lid,[[-2.17,-.06,.15],[-2.72,.67,.09],[-2.64,1.22,.06],
      [-3.62,1.85,.1],[-3.9,2.52,0]])
    crack(lid,[[2.67,-1.49,.16],[2.49,-.57,.08],[1.26,.25,.13],
      [1.41,.74,.07],[.35,1.3,.04],[-.23,2.41,0]])
    crack(lid,[[5.07,1.89,.27],[4.41,1.74,.11],[3.9,.98,.06],
      [3.41,.89,.09],[2.49,-.57,.03]])
    crack(lid,[[-1.33,6.19,.26],[-1.27,5.69,.13],[-1.65,5.27,.1],
      [-.62,4.34,.05],[-.27,3.15,0]])
    crack(lid,[[-1.65,5.27,.09],[-2.28,5.15,.05],[-3.17,4.38,0]])
    const chip=(x,d)=>top(x,endPanel.stripEnd+d)
    add('#82776a','#162128','#84715e',chip(5.74,2.02),chip(4.99,1.52),chip(5.07,1.89))
    add('#80705f','#1d252b','#6c6359',chip(-1.33,6.19),chip(-1.27,5.69),chip(-1.65,6.46))
    add('#82776a','#162128','#84715e',chip(-5.55,5.91),chip(-5.32,5.68),chip(-5.82,4.23))
    // The broken ledge stays attached to the mountain after the fall.
    // Continue its buttresses down into the first band of exposed rock.
    const rock=[],ledges=[]
    for(const [s,w] of rockRows){
      const x=rim(s)
      const row=[0,Math.min(.11,w),w,w+.84,9+1.5*Math.cos(s)].map(d=>[x+d,s,downslope(s,x+d)])
      ledges.push(row)
    }
    // Several small teeth of the fracture sit on a single, much broader
    // face of rock. Merge those facets below the bearing surface.
    const faces=[0,2,5,7,9,12,15,18,22,26,ledges.length-1]
    const stone=['#19283c','#27364a','#1d2c40','#142237','#223146']
    for(let k=3;k>=0;k--){
      const palette=k===0?['#63616a','#414457']:k===1?['#534d45','#72624f']:
        k===2?['#394b62','#4d5d72','#233448','#3a5066','#293c53']:stone
      const rows=k<2?ledges.map((_,i)=>i):faces
      for(let i=1;i<rows.length;i++){
        const a=rows[i-1],b=rows[i]
        const points=k===3?[ledges[a][k],ledges[b][k]]:ledges.slice(a,b+1).map(r=>r[k])
        rock.push({points:[...points,ledges[b][k+1]],color:palette[i%palette.length]})
        rock.push({points:[ledges[a][k],ledges[b][k+1],ledges[a][k+1]],color:palette[(i+1)%palette.length]})
      }
    }
    // The exposed wall shares its broken outline with the falling face.
    for(let i=1;i<tear.length;i++){
      const a=tear[i-1],b=tear[i]
      rock.push({points:[a,b,lower(b),lower(a)],color:stone[i%stone.length]})
    }
    const floor=border.map(lower)
    for(let i=0;i<border.length;i++){
      const j=(i+1)%border.length,a=border[i],b=border[j]
      const cap=([x,s,h])=>[x,s,h-.17]
      const notch=[a[0]*.38+b[0]*.62,a[1]*.38+b[1]*.62,a[2]*.38+b[2]*.62-.4]
      walls.push({points:[a,floor[i],floor[j],b],cap:[a,cap(a),notch,cap(b),b],
        color:i%3?'#857462':'#665c52',shadow:i%3?'#38404b':'#232c39'})
    }
    panel={lid,walls,floor,rim:border,outer,tear,rift,fixed,rock}
    return panel
  }

  // Build the loose concrete once, outside the tire-support and scoring
  // boundaries. The cockpit, replay and impact solver share its height.
  const ground=(x,s,lift=0)=>[x,s,downslope(s,x)+lift]
  let concrete
  function brokenConcrete(){
    if(concrete)return concrete
    concrete=[]
    for(const slab of slabs){
      const [start,end,outer]=slab
      const faces=[]
      const add=(color,replay,...points)=>faces.push({color,replay,points})
      // Clip paint and narrow cracks at the tapered ends. A vertex
      // sampled beyond the slab would draw a spike down the cliff face.
      const top=(x,s,lift)=>ground(Math.max(rim(s),Math.min(x,slabEdge(slab,s))),s,lift)
      const cross=s=>{
        const x=rim(s)
        const z=Math.min(end,Math.max(start,s+1.7*Math.cos(.74*s)))
        const far=Math.max(rim(z),slabEdge(slab,z))
        const inner=Math.min(Math.max(x,slabEdge(slab,s)),x+1.35+.37*Math.cos(s*.82))
        const v=ground(far,z)
        return [[x,s,0],ground(inner,s),v,[far,z,v[2]-.68-.24*Math.sin(s)]]
      }
      // Vary the size and angle of the exposed ends. A few long slabs
      // still carry the old edge paint, split at each missing section.
      const n=Math.ceil((end-start)/8)
      let last=cross(start)
      const inside=[last[0]],outside=last.slice(1)
      for(let j=1;j<=n;j++){
        const s=start+(end-start)*j/n+(j===n?0:1.6*Math.sin(start+j*8.1))
        const next=cross(s)
        const [a,b,c,d]=last,[e,g,h,k]=next
        inside.push(e)
        outside.push(k)
        const wave=Math.sin(s*1.81)
        add('#302b27','#282b32',a,b,g,e)
        add('#ad9275','#87735f',a,[a[0]+.24,a[1],-.22],e)
        add(wave>0?'#5e5147':'#403a36','#3b3940',c,d,k,h)
        add(wave>.4?'#968779':'#82766b',wave>.4?'#596270':'#4a5360',b,c,h,g)
        if(outer===18 && j<n && (start===0 || j===2)){
          const z=b[1]+.4
          add('#dfd6bd','#91a2b4',top(14.78,z),top(15.38,z+.68),
            top(16.35,z+.22),top(16.35,s),top(15.52,s-.52),top(14.78,s-.12))
        }
        if(j<n){
          const x=(g[0]+h[0])*.5+wave*.6, z=s+wave*1.25
          const cut=top(x,z), chip=top(x+.31,z-.78), kink=top(x-.21,z-1.42)
          add('#181818','#121d2a',g,cut,h,chip,top(g[0],s-.15))
          add('#c3a483','#998570',cut,h,top(x+.45,z+.21))
          add('#272422','#1d2632',cut,kink,top(x+.41,z-3.2),chip)
          add('#ac9275','#6d727d',chip,kink,top(x+.55,z-1,.21))
        }
        // Chunks sheared off the outside fascia, exposing dark aggregate.
        const z=(c[1]+h[1])*.5, x=(c[0]+h[0])*.5, y=(c[2]+h[2])*.5
        const corner=[x-.32,z,y-.23], breakOut=[x+.31,z+.64,y-.81]
        add('#363133','#1a2531',c,corner,h,breakOut)
        add('#a28c70','#626774',breakOut,h,k)
        last=next
      }
      // One solid backing keeps the sky out of anti-aliased seams
      // between the individual top and side facets at grazing angles.
      faces.unshift({color:'#3b3431',replay:'#282b32',
        points:[...outside,last[2],last[1],...inside.reverse()]})
      concrete.push({start,end,faces})
    }
    return concrete.reverse()
  }

  // Remnants of the original two rows. Several posts were torn away
  // with the shoulder. Others have toppled or are still getting power.
  const shelfLights=[]
  // The last left post (1,350 ft) is buried under the wreck at the drop.
  for(let s=0;s<1350;s+=75){
    // Knocked down by the skid and the final slide into the shoulder.
    const struck=s===675 || s===750 || s===825
    shelfLights.push({s,x:-10.7,struck,state:struck||s===75||s===225?'fallen':s===375 || s===900?'dark':'on'})
  }
  for(const [s,state] of [[0,'on'],[88,'fallen'],[225,'dark'],[278,'fault'],
      [378,'fallen'],[513,'fallen'],[625,'fault'],[705,'dark'],[804,'fallen'],
      [924,'fault'],[1100,'fallen'],[1215,'dark']]){
    shelfLights.push({s,x:17.25,state})
  }
  shelfLights.sort((a,b)=>b.s-a.s)
  for(const lamp of shelfLights){
    const {x,s,state,struck}=lamp
    const fallen=state==='fallen', fault=state==='fault'
    lamp.base=ground(x,s)
    lamp.head=s===675 ? ground(x-1.23,s+1.22,.57)
      : fallen ? ground(x+(struck?1.27:-1.47),s+(struck?1.14:.74),.16)
      : [x+(fault?-.45:0),s,lamp.base[2]+(fault?1.05:1.65)]
    if(!struck)continue
    // A sheared post at the skid crossing, with the lamp housing carried
    // forward by the sliding airplane. The lens is never powered.
    const sign=s===825?-1:1
    lamp.shards=[]
    for(const [dx,ds,size] of [[.9,1.9,.48],[1.72,2.65,.34],[.43,3.35,.2],[-.58,1.68,.27],[2.2,3.94,.21]]){
      const l=x+(s===675?-dx:dx), t=s+ds*sign
      lamp.shards.push([[l-size,t,0],[l+.52*size,t-size,.03],[l,t+.34*size,size*.56],[l+size,t+size,.01]])
    }
  }
  function power(light,time,reduced){
    if(light.state==='on')return 1
    if(light.state!=='fault')return 0
    if(reduced)return .33
    // Loose connections cut in and out. Stagger each post and derive the
    // whole burst from flight time so seeking in replay gives the same light.
    const period=1.38+(light.s%11)*.06
    const t=time+(light.s%23)*.21
    const cycle=Math.floor(t/period)
    const seed=Math.imul(light.s+cycle,0x9e3779b1)>>>0
    // A brief spark, a gap, then a longer stretch of full power.
    const elapsed=t-cycle*period-(seed&255)*.001
    const spark=.09+((seed>>>8)&63)*.001
    const reconnect=spark+.095+((seed>>>14)&63)*.002
    const cutout=reconnect+.22+((seed>>>20)&255)*.002
    return (elapsed>=0 && elapsed<spark) || (elapsed>=reconnect && elapsed<cutout)?1:0
  }

  // Sample the plume in world space so it drifts left with the crosswind
  // in either view. Flight time alone determines its shape on replay seek.
  function wreckSmoke(c,[x,s,h],project,time,reduced,env){
    const t=reduced?0:time
    const alpha=c.globalAlpha
    for(let i=0;i<16;i++){
      const age=(t*.31+i/16)%1, rise=21*age
      // Follow each puff through the local wind as it rises above the
      // sheltered pavement. Sampling its history also works on replay seek.
      const dt=age/(.31*3)
      let drift=0
      for(let j=0;j<3;j++){
        const at=t-(2.5-j)*dt
        drift+=wind('final',s,at,h+rise*(j+.5)/3,env,x+drift).cross*dt
      }
      const curl=age*Math.sin(14*age-2*t)
      const [u,v,k]=project(x+drift+1.55*curl,s+1.85*curl,h+rise)
      if(k<=0)continue
      const r=(1.52+age*(5.9+1.3*Math.sin(16*age-3*t)))*k
      const haze=c.createRadialGradient(u,v,0,u,v,r)
      haze.addColorStop(0,'#17191e')
      haze.addColorStop(.46,'#292c32ae')
      haze.addColorStop(1,'#43474e00')
      c.globalAlpha=alpha*.75*(1-age*age)*Math.min(1,age*21)
      c.fillStyle=haze
      c.fillRect(u-r,v-r,2*r,2*r)
    }
    c.globalAlpha=alpha
  }

  return {thresholdCount,turnoff,markings,papi,signal,shelfLights,power,deckEdge,endSlab,brokenConcrete,wreckSmoke,windsock,pavedAirport,pineCamp,pineLights,pineCreek,tumbleweeds,drawTumbleweed}
})()
if (typeof module!=='undefined') module.exports = Airfield
