// Point mass in a local runway frame. Feet, seconds and degrees except for
// flight-path angle (radians). Speed is the magnitude of the velocity vector.
(function (root) {
  'use strict'
  const G = 32.174, KNOT = 1.68781, RAD = Math.PI / 180
  // Increment for every new flight model. This isolates personal and
  // public scores while older replay links keep their original rules.
  const recordGeneration=6
  // See CALIBRATION.md for the measured approach and rollout references.
  // The simulated air mass is standard sea level. Integrate the velocity
  // vector in ft/s. Convert to indicated knots for the instruments.
  const TRIM = 67.5 * KNOT, FINAL = -3 * RAD, TRIM_PITCH = -.4
  const TRIM_ALPHA = TRIM_PITCH - FINAL / RAD
  // The model mesh is level when all tires touch. The recorded instrument
  // datum on a level rollout sits about 2.5 degrees above that gear plane.
  const REST_PITCH = 2.5
  const SPAN = 36, WING_HEIGHT = 7, CRITICAL = 16.5
  // Full-flap, power-off reference at 2,550 lb. Lift coefficients are
  // relative to the 2,300 lb, 65 KIAS approach, not absolute airfoil CL.
  const CL_MAX = (TRIM / (48*KNOT)) ** 2 * (2550 / 2300) / Math.cos(FINAL)
  const runway = { width: 150, length: 5800, aim: 850, idleHeight: 20, roundoutHeight: 18 }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi))
  const damp = (a, b, speed, dt) => a + (b - a) * (1 - Math.exp(-speed * dt))
  const straightPath = (s, env) => (s - env.aim) * Math.tan(FINAL)
  // Keep the storm and entry station fixed. The short field needs a steeper
  // descent after breakout and a touchdown target ahead of the hangar.
  const landingAim = env => env.shortPine ? 200 : env.aim
  const pineEntry = (s,env) => straightPath(s,env)+6
  const path = (s, env=runway) => env.shortPine
    ? pineEntry(s,env)-14.5*smooth((s+850)/890) : straightPath(s,env)
  const smooth = t => {
    t = clamp(t, 0, 1)
    return t * t * (3 - 2 * t)
  }
  // One immutable set of conditions per flight. Wind and buffet use elapsed
  // simulation time and distance, so retrying a seed replays the same weather.
  function scenario(mode='practice',seed=1,level=1) {
    const practice=mode==='practice'
    let state=seed>>>0
    // Mix adjacent calendar dates before choosing a field and weather.
    function random() {
      state=(state+0x9e3779b9)>>>0
      let n=Math.imul(state^(state>>>16),0x85ebca6b)
      n=Math.imul(n^(n>>>13),0xc2b2ae35)
      return ((n^(n>>>16))>>>0)/4294967296
    }
    level=clamp(level,1,5)
    const fields=[
      ['Valley',150,0,1],['Pine Ridge',100,.003,1.45],
      ['Summit',85,.005,1.8],['Mesa',180,-.004,.64],
      ['Canyon',72,-.002,1.7],['Lakeside',200,.002,.75]
    ]
    const [name,width,slope,ridges]=fields[practice?0:Math.floor(random()*(level===1?2:fields.length))]
    const weight=practice?2300:[2150,2250,2350,2450][Math.floor(random()*4)]
    const cross=practice?4:(random()<.5?-1:1)*Math.round(2+level+2*random())
    return {mode,seed,level,name,width,slope,ridges,weight,cross,length:runway.length,aim:runway.aim,centerlineX:0,
      trim:TRIM*Math.sqrt(weight/2300),head:practice?0:Math.round(random()*5),
      phase:practice?0:random()*Math.PI*2, gust:practice?1:.62+.24*level,
      offset:practice?0:Math.round((random()-.5)*(30+level*9))}
  }
  const airports=typeof module!=='undefined'?require('./fields.js'):LandingFields
  // A break in the pines where the creek crosses short final.
  const creekBed=x=>-154+33*Math.sin(.022*x)+18*Math.cos(.043*x)+13*Math.sin(.009*x)
  // Scatter a whole wood, then leave a clearing with independent,
  // scalloped edges. One seeded map drives both cameras and collisions.
  function forest({length:runwayLength,night}) {
    // The clearing predates the broken runway. Keep the same seeded
    // trees and wind shelter when the last stretch of concrete changes.
    const length=night?1370:runwayLength
    let seed=night?731:1049
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const trees=[], cells=new Map()
    // Reject overlapping trunks without comparing every pair of trees.
    function grow(x,s,h,r){
      const a=Math.floor(x/24), b=Math.floor(s/24), key=a+128*b
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const group=cells.get(key+i+128*j)
        if(group)for(const t of group){
          if((x-t.x)**2+(s-t.s)**2 < (.77*(t.r+r))**2)return
        }
      }
      const t={x,s,h,r,tint:Math.floor(rand()*12)}
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(t)
      trees.push(t)
    }
    if(night){
      // Older trees at the lip of each stand set the clearance challenge.
      // A shallow final can catch the gear even with both wings level.
      grow(-3.8,-826,60,11)
      grow(4.6,-542,48,9)
      grow(-4.4,-324,37,8)
      grow(4,-174,30,7)
    }else{
      grow(1.5,-722,59,11)
      grow(-4,-383,42,9)
      grow(3.8,-274,36,7)
    }
    // A few fixed snags on the shoulders. Elsewhere density follows
    // undulating glades, tapering over hundreds of feet into open country.
    if(night){
      grow(111,-1218,77,13)
      grow(-32,108,58,9)
      grow(33,109,57,10)
      grow(-33,1136,46,10)
      grow(33.2,1156,56,10)
      // Keep the approach forest seed sequence after removing the two
      // fixed trees that used to stand beyond the end of the runway.
      rand();rand()
    }
    for(let i=0;i<11200;i++){
      const s=-3120+rand()*(length+4900), x=(rand()-.5)*2520, d=Math.abs(x)
      const side=x<0?-1:1
      // The night strip occupies a shelf. A few wind-bent pines cling to
      // the open rim and the inner slope is rock above the bases of the trees.
      if(night && (x< -cliffEdge(s) || x>approachWidth(s)))continue
      const age=.5+.24*Math.sin(s*.032+x*.028)+.26*Math.cos(x*.09-s*.012)
      const glade=.5+.28*Math.sin(s*.011+x*.013)+.22*Math.cos(x*.021-s*.006)
      const density=(.12+.78*glade)*smooth((1260-d)/1070)*smooth((length+1750-s)/1180)
      if(rand()>density+(night?.21:.05)*smooth((100-d)/60))continue
      const edge=Math.sin(s*.016+side*1.4)+.68*Math.cos(s*.035+side*2.7)+.37*Math.sin(s*.117)
      const lip=night?-140+24*Math.sin(.066*x)-.009*x*x:-262+52*Math.sin(.042*x)-.008*x*x
      const end=length+(night?26:110)+25*Math.sin(x*.055)
      let h=18+27*age+rand()*29
      if(s<lip){
        if(d<40 && s> -1300){
          h=Math.min(h,Math.max(18,(night?480:550)-s)*.046*(.64+.18*age+.18*rand()))
        }
      }else if(s<end){
        const gap=night?30+Math.max(0,edge)*13:41+Math.max(0,edge+.8)*24
        if(d<gap || (night && side>0 && rand()<.82))continue
        if(night && side>0)h*=.55
      }
      if(rand()<.15)h*=.5
      const r=Math.min(14,h*(.14+rand()*.13)+1)
      if(s>=lip && s<end && d-r<(night?22.75:31))continue
      grow(x,s,h,r)
    }
    // Narrower bands of new growth near the strip, with large breaks
    // between groups. Broadening the approach avoids a corridor.
    for(let i=0;i<(night?640:140);i++){
      const s=rand()*(length+3100)-2680, side=rand()<.5?-1:1
      const distance=rand()**1.15*(night?132:460)
      const x=side*distance
      if(night && (x< -cliffEdge(s) || x>approachWidth(s)))continue
      const clearing=s> (night?-147:-265) && s<length+(night?32:106)
      if(clearing && (distance< (night?34:47)+12*(1+Math.sin(s*.026+side*2)) || (night && side>0)))continue
      const h=Math.min(21+rand()*44, !clearing && s<0 && distance<40 ? ((night?480:550)-s)*.044 : 72)
      grow(x,s,h,Math.min(11,h*.19+1))
    }
    // Scatter young stands between mature trees on the valley sides.
    // Keep the narrow flight corridor and its established crowns intact.
    if(!night)for(let i=0;i<275;i++){
      const edge=rand()<.5?-1:1
      const x=edge*(88+rand()*420),s=rand()*(length+2520)-1460
      for(let j=0;j<8;j++){
        const h=14+rand()*26
        grow(x+rand()*58-29,s+rand()*120-60,h,h*.27)
      }
    }
    // Clear the banks and the hangar apron after generating the trees.
    // This preserves the positions of the snags along the approach.
    return trees.filter(({x,s,r})=>{
      if(night)return x<=rim(s)-1 && s+r<length-92-34*Math.sin(x*.12)
      if(Math.abs(x)<620 && Math.abs(s-creekBed(x))<33+r)return false
      return !(x>0 && x<180+r && s>388+x*1.53-r && s<865+r)
    }).sort((a,b)=>b.s-a.s)
  }
  // Width of the bench measured from the strip center. The same edges
  // constrain the standing timber, the drawn rock and wing clearance.
  const cliffEdge=s=>77+18*Math.sin(.009*s)+8*Math.cos(.023*s)+4*Math.sin(.057*s)
  const approachWidth=s=>49+10*Math.cos(s*.012)+3*Math.sin(s*.031)+76*smooth((-s-80)/1050)

  // The wooded approach narrows to a shelf. The outer tire loses its
  // footing at the right-hand stakes. Below them are rock shelves and
  // an apron of scree. Distances are in runway feet.
  const shelf=s=>10+(approachWidth(s)-10)*smooth((-s-35)/230)
  // The remaining turf ends in scallops where the shoulder broke away.
  // A washout can take a wheel even inside the former line of lamps.
  const washouts=[[58,22,1.2],[181,43,2.3],[308,29,1.6],[462,40,2.55],
    [571,31,1.8],[751,44,2.25],[862,23,1.4],[1031,52,2.5],[1170,28,1.8],[1294,34,2.2]]
  // Whole sections of pavement fell away between the surviving slabs.
  // Four-foot stations match the cockpit and replay surface masks.
  const gaps=[
    [568,[10,6.4,6.22,5.88,6.75,6.62,7.04,7.56,8.12,10]],
    [756,[10,7.4,6.55,6.8,7.15,9.7,10]],
    [860,[10,7.65,7.96,6.2,6.05,7.8,10]],
    [960,[10,8.9,8.5,6.66,6.85,6.48,6.6,5.75,6.05,5.9,5.8,6.2,10]],
    [1120,[10,6.8,6.4,6.58,6.2,6.06,5.73,6.32,5.85,5.91,
      5.63,5.86,6.33,6.03,7.05,7.34,8.46,8.3,10]],
    [1308,[10,8.52,7.55,6.68,6.82,10]]
  ]
  // Tire support and both runway views use this four-foot survey.
  const cutEdge=new Float64Array(Math.ceil(airports.impossible.length/4)+1).fill(10)
  for(const [start,profile] of gaps)cutEdge.set(profile,start/4)
  const innerLimit=Math.min(...cutEdge)
  // The fracture lies behind both main tires by the time the nose
  // reaches the tip. Each vertex gives lateral position, offset from the
  // runway end and width of the supporting rock ledge, all in feet.
  const stripEnd=airports.impossible.length
  const atEnd=points=>points.map(([x,d,...rest])=>[x,stripEnd+d,...rest])
  // The crack hooks forward along the left shoulder. A spur of rock
  // under that side carries the concrete all the way to the front lip.
  const joint=atEnd([[-9.61,6.17,.69],[-9.16,4.74,1.93],[-8.74,4.59,2.26],
    [-8.65,3.48,2.93],[-8.19,3.22,2.68],[-8.06,2.02,2.43],
    [-7.76,1.61,1.96],[-7.67,.84,1.05],[-6.72,.53,1.25],[-6.44,.14,1.71],
    [-5.81,-.03,1.97],[-5.16,-.06,1.83],[-4.89,-.2,2.18],
    [-4.23,-.23,2.45],[-3.94,-.41,2.14],[-2.77,-.45,2.78],
    [-2.19,-.54,2.63],[-2.05,-.96,3.18],[-1.44,-1.01,2.94],
    [-.38,-1.06,2.51],[.08,-1.38,2.37],[.95,-1.41,1.82],
    [1.39,-1.79,1.83],[1.88,-1.9,1.59],[3.6,-1.99,1.28],
    [3.83,-2.22,.92],[4.95,-2.26,.7],[5.77,-2.67,.35]])
  const leftBank=atEnd([[-10,6.35],[-9.78,6.23]])
  const rightBank=atEnd([[5.99,-4.93],[6.03,-8.49],[6.24,-9.11],[6.3,-13.45],
    [6.54,-13.89],[6.87,-16.5],[7.6,-17.9],[8.9,-21],[10,-25]])
  const endLip=[...leftBank,...joint.map(([x,s])=>[x,s]),...rightBank]
  const cornerStart=endLip.at(-1)[1]
  function rim(s){
    if(s<0)return shelf(s)
    if(s>=endLip[0][1]){
      const d=s-endLip[0][1]
      // The mountain continues to the left, well clear of the strip.
      return endLip[0][0]-smooth(d/32)*(20+4*Math.sin(.09*d)+1.35*Math.sin(.38*d))
    }
    if(s>=cornerStart){
      for(let i=1;i<endLip.length;i++){
        const [b,t]=endLip[i]
        if(s<t)continue
        const [a,z]=endLip[i-1]
        return a+(b-a)*(z-s)/(z-t)
      }
    }
    const t=s/4,i=Math.floor(t)
    const limit=lerp(cutEdge[i],cutEdge[i+1],t-i)
    for(const [center,span,cut] of washouts){
      if(s<center-span)break
      if(s>center+span)continue
      const r=Math.abs(s-center)/span
      return Math.min(limit,10-cut*(1-r*r)*(.9+.09*Math.sin(s*.64)+.08*Math.cos(s*.29)))
    }
    return limit
  }
  function endRim(x){
    if(x<endLip[0][0])return Infinity
    for(let i=1;i<endLip.length;i++){
      const [b,t]=endLip[i]
      if(x>b)continue
      const [a,s]=endLip[i-1]
      return s+(t-s)*(x-a)/(b-a)
    }
    return endLip.at(-1)[1]
  }
  // The last piece bridges open air. Keep the bedrock survey (and the
  // markings on the strip) intact when the concrete pulls away.
  const endPanel=(()=>{
    const crest=.46,toe=1.28
    function height(s,x){
      const d=s-endRim(clamp(x,joint[0][0],joint.at(-1)[0]))
      // The buckle runs out where the crack meets the left shoulder.
      const taper=clamp((x-joint[0][0])/(joint[1][0]-joint[0][0]),0,1)
      return taper*(.15*smooth(d/crest)-.12*smooth((d-crest)/(toe-crest))-.085*clamp((s-stripEnd-5)/1.5,0,1))
    }
    // Just over one wheelbase of concrete survives down the middle.
    // Only the right edge tapers in at the nose. The lip continues left
    // from the nosewheel to meet the cliff at the head of the crack.
    const tip=atEnd([[5.96,-1.08],[5.69,-.79],[5.86,.32],[5.67,1.46],
      [5.74,2.02],[5.07,1.89],[4.85,2.67],[3.71,2.78],
      [3.47,3.96],[2.56,4.28],[2.36,5.25],[1.81,5.46],
      [1.69,6.03],[.82,6.38],[.62,6.23],[-.48,6.41],
      [-1.33,6.19],[-1.65,6.46],[-2.3,6.35],[-2.61,6.06],
      [-3.78,6.13],[-4.18,5.88],[-4.97,5.96],[-5.32,5.68],
      [-5.55,5.91],[-6.82,6.18],[-7.26,6.05],[-7.48,6.26],
      [-8.19,6.35],[-8.93,6.13],[-9.19,6.28]])
    const outline=[...joint,...tip].map(([x,s])=>[x,s,height(s,x)])
    const start=joint.at(-1)[1], end=Math.max(...tip.map(([,s])=>s))
    const minX=Math.min(...outline.map(p=>p[0])),maxX=Math.max(...outline.map(p=>p[0]))
    function contains(s,x){
      if(s<start || s>end || x<minX || x>maxX)return false
      let inside=false
      for(let i=0,j=outline.length-1;i<outline.length;j=i++){
        const a=outline[i],b=outline[j]
        if((a[1]>s)!==(b[1]>s) && x<a[0]+(s-a[1])*(b[0]-a[0])/(b[1]-a[1]))inside=!inside
      }
      return inside
    }
    // Follow a wheel straight ahead to the first break, including the
    // torn corner. A wheel outside the joint can't jump a gap to the slab.
    function reach(x){
      if(x<joint[0][0] || x>joint.at(-1)[0])return endRim(x)
      let far=end
      for(let i=joint.length;i<=outline.length;i++){
        const a=outline[i-1],b=outline[i%outline.length]
        if((a[0]>x)!==(b[0]>x))far=Math.min(far,a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]))
      }
      return far
    }
    // The mountain juts out under the rear of the slab. Leave a shelf
    // of bare rock when the slab drops, then a steep, chipped face.
    const thickness=.86
    const rockRows=[[leftBank.at(-2)[1],0],[leftBank.at(-1)[1],.32],
      ...joint.map(([,s,w])=>[s,w]),[rightBank[0][1],0]]
    function bearing(s){
      if(s>=rockRows[0][0] || s<=rockRows.at(-1)[0])return 0
      for(let i=1;i<rockRows.length;i++){
        const [b,w]=rockRows[i]
        if(s<b)continue
        const [a,v]=rockRows[i-1]
        return w+(v-w)*(s-b)/(a-b)
      }
      return 0
    }
    return {outline,joint,tip,start,end,stripEnd,height,crest,toe,contains,reach,thickness,rockRows,bearing,
      banks:[[...leftBank,joint[0]],[joint.at(-1),...rightBank]],
      // Keep all four detached-body contacts on concrete around the
      // wider panel's centroid. Only the rear left rests on the spur.
      center:[-1.4,stripEnd+2.36,-thickness/2],halfWidth:3.8,halfLength:2.28}
  })()
  // The camera and skid marks share the slab's recorded center and axes.
  function panelPoint(point,pose){
    if(!pose)return point
    const [x,s,h]=endPanel.center,dx=point[0]-x,ds=point[1]-s,dh=point[2]-h
    const coord=i=>pose[i]+dx*pose[3+i]+ds*pose[6+i]+dh*pose[9+i]
    return [coord(0),coord(1),coord(2)]
  }
  // Survey the exposed rock every eight feet along the strip. Pairs are
  // distance out from the lip and drop below pavement, both in feet. The
  // bands pinch out at different stations, leaving deep chutes between
  // projecting shelves and a rubble apron at the foot of the mountain.
  const sections=new Map()
  // The central stretch has lost the subgrade under the outer pavement.
  // Blend into the existing approach and the separate break at the end.
  const undercut=s=>smooth((s-500)/130)*smooth((1350-s)/150)
  function cliffSection(s){
    let row=sections.get(s)
    if(row)return row
    // The cockpit and torn runway end add intermediate survey lines.
    // Keep these too so they don't allocate new vertices every frame.
    if(s%8){
      const start=8*Math.floor(s/8), t=(s-start)/8
      const left=cliffSection(start), right=cliffSection(start+8)
      row=left.map(([x,y],j)=>[lerp(x,right[j][0],t),lerp(y,right[j][1],t)])
      sections.set(s,row)
      return row
    }
    const a=19+3.2*Math.sin(.047*s)+1.7*Math.cos(.087*s)
    const b=51+6*Math.cos(.036*s)+2.2*Math.sin(.086*s)
    const c=89+6.8*Math.sin(.041*s)+2*Math.sin(.12*s)
    const upper=.5+.5*Math.cos(.032*(s-580))
    const middle=.5+.5*Math.cos(.041*(s-815))
    const lower=.5+.5*Math.cos(.029*(s-988))
    const fold=2.4*Math.sin(.038*s)+1.3*Math.sin(.079*s)+.7*Math.cos(.16*s)
    const notch=2*Math.sin(.16*s)+1.5*Math.cos(.06*s)
    const collapse=undercut(s)*(.76+.24*upper)
    row=[
      [12,1.65*(12+fold*smooth(.8))+13*collapse],
      [a,23+.84*(a-14)+notch+13*.95*collapse],
      [a+8-4*upper,40+25*upper+notch+13*.64*collapse],
      [(a+8+b-4)/2,48+20*upper+notch+13*.52*collapse],
      [b-4,70+6*upper+notch],
      [b,72+5*upper+2*notch],
      [b+9-5*middle,88+25*middle+notch],
      [(b+9+c-6)/2,99+17*middle+notch],
      [c-6,121+notch],
      [c,123+2*notch],
      [c+10-6*lower,137+21*lower+notch],
      [c+18,148+13*lower+notch],
      [124,165+notch],[144,171+.35*notch],[164,172]
    ]
    sections.set(s,row)
    return row
  }
  // Interpolate both the run and rise so collision faces move with
  // their ridges. Never build a fresh mesh in the node contact loop.
  const lerp=(a,b,t)=>a+(b-a)*t
  function cliffDrop(s,d){
    if(d>=164)return 172
    const start=8*Math.floor(s/8), t=(s-start)/8
    const a=cliffSection(start), b=cliffSection(start+8)
    let left=12
    if(d<left){
      if(s>=cornerStart && d<9){
        const w=endPanel.bearing(s)
        if(w>0){
          const top=endPanel.thickness
          if(d<=w)return Math.min(top,d*8)
          const toe=w+.84
          const base=5.8+1.3*Math.sin(2*s)
          if(d<toe)return lerp(top,base,(d-w)/(toe-w))
          return lerp(base,cliffDrop(s,9),(d-toe)/(9-toe))
        }
      }
      // Blend the first surveyed fold into the shoulder at the lip.
      const fold=lerp(a[0][1],b[0][1],t)-1.65*left
      return 1.65*d+fold*smooth(d/15)/smooth(left/15)+24*undercut(s)*(d/left)*(1-d/left)
    }
    for(let j=1;j<a.length;j++){
      const right=lerp(a[j][0],b[j][0],t)
      if(d<=right)return lerp(lerp(a[j-1][1],b[j-1][1],t),
        lerp(a[j][1],b[j][1],t),(d-left)/(right-left))
      left=right
    }
    return 172
  }
  // The old pavement ran to x=18. Only separated, tilted pieces remain
  // outside rim(). They can catch a falling wreck but never support a tire
  // in the landing solver. Rows are start, end, surviving edge and crossfall.
  const slabs=[
    [0,37,18,.16],[38,57,13,.39],[69,114,18,.28],[119,143,15,.45],
    [166,187,12,.36],[204,242,18,.24],[252,292,18,.17],[297,327,14,.47],
    [352,395,18,.32],[401,431,14,.38],[473,491,13,.48],[493,533,18,.3],
    [539,565,15,.25],[603,649,18,.19],[656,679,13,.4],[681,726,18,.29],
    [732,756,13,.45],[780,818,18,.34],[827,858,14,.3],[884,893,12,.51],
    [901,944,18,.15],[948,960,15,.32],[1008,1026,12,.49],[1054,1070,14,.32],
    [1074,1118,18,.26],[1192,1237,18,.21],
    [1241,1269,15,.32],[1280,1308,12,.52]
  ]
  const slabAt=new Array(cornerStart)
  for(const slab of slabs)slabAt.fill(slab,slab[0],slab[1])
  function slabEdge([start,end,outer],s){
    // Taper each broken end back to the cliff, leaving gaps between panels.
    return Math.min(outer-.32*Math.abs(Math.sin(.43*s)),start?7+1.9*(s-start):outer,7+1.55*(end-s))
  }
  function downslope(s,x){
    if(x<innerLimit && s<cornerStart)return 0
    const d=x-rim(s)
    if(d<=0)return 0
    const slope=-cliffDrop(s,d)
    if(d<19 && s>=0 && s<cornerStart){
      const slab=slabAt[Math.floor(s)]
      // A foot and a half of exposed subgrade separates the tilted slab
      // from the intact road. Past the broken outer face, return to rock.
      if(slab){
        const tilt=undercut(s)*.95*d
        return Math.max(slope,-tilt-Math.min(d*1.15,1.5)-d*slab[3]-6*Math.max(0,x-slabEdge(slab,s)))
      }
    }
    return slope
  }

  // A single set of cross sections drives the visible cliff and contact.
  // Each vertex is [lateral position, station, height] in runway feet.
  const wallEnd=3440, wallStep=40
  function rockWall(){
    return Array.from({length:1+(wallEnd+3200)/wallStep},(_,i)=>{
      const s=wallEnd-i*wallStep, x=-cliffEdge(s)
      const taper=clamp((3460-s)/1510,0,1)
      const h=(166+34*Math.sin(.0063*s)+7*Math.cos(.033*s)+16*Math.sin(.011*s))*taper
      return [[x+8,s,0],[x,s,(13+5*Math.cos(.023*s))*taper],
        [x-10,s,h*.39],[x-25,s,h*.47],[x-42,s,h*.84],[x-62,s,h],
        [x-155,s,h+(38+20*Math.cos(s*.016))*taper],
        [x-338,s,h+(227+90*Math.sin(s*.004)+20*Math.cos(s*.024))*taper],
        [x-660,s,h+(385+95*Math.sin(s*.008)+40*Math.sin(s*.021))*taper],
        [x-1420,s,h+(628+210*Math.cos(s*.003)+44*Math.sin(s*.011))*taper]]
    })
  }
  function rockLimit(wall,s,h){
    const index=(wallEnd-s)/wallStep, i=Math.floor(index)
    if(i<0 || i>=wall.length-1)return -Infinity
    const a=wall[i], b=wall[i+1], t=index-i
    let x=a[0][0]+t*(b[0][0]-a[0][0]), y=0
    for(let k=1;k<a.length;k++){
      const top=a[k][2]+t*(b[k][2]-a[k][2]), left=a[k][0]+t*(b[k][0]-a[k][0])
      if(h<=top)return x+(left-x)*Math.max(0,h-y)/(top-y)
      x=left; y=top
    }
    return -Infinity
  }

  // Precompute the skyline on the upwind side of each clearing. Blend
  // neighboring stands rather than switching wind on and off at trunks.
  const spacing=24, first=-3000
  function canopy(env){
    const rows=Array.from({length:Math.ceil((env.length+3600)/spacing)},()=>({height:0,fetch:0}))
    const side=Math.sign(env.cross)
    for(const t of env.trees){
      const distance=-side*t.x
      if(distance<16 || distance>185)continue
      const i=Math.round((t.s-first)/spacing)
      for(let j=Math.max(0,i-6); j<=Math.min(rows.length-1,i+6);j++){
        const crown=t.h*Math.exp(-(((first+j*spacing-t.s)/94)**2)-distance/375)
        if(crown>rows[j].height)rows[j]={height:crown,fetch:distance}
      }
    }
    return rows
  }
  function shelter(env,s,h,x){
    if(!env.canopy)return 0
    const index=clamp((s-first)/spacing,0,env.canopy.length-1.001)
    const i=Math.floor(index), a=env.canopy[i], b=env.canopy[i+1]
    const attenuation=row=>{
      const height=row.height
      const fetch=row.fetch+Math.sign(env.cross)*x
      return smooth((height-h)/Math.max(14,.65*height))*smooth((height*5-fetch)/95)
    }
    const left=attenuation(a)
    return left+(attenuation(b)-left)*smooth(index-i)
  }

  // Draw the exposed edges of the slabs from the very same segments that
  // contact the tire. Positions are fixed between attempts and in replays.
  // Smaller transverse cracks heave the road without triggering damage.
  // Station, left/right extent, skew, peak displacement and half-width (ft).
  const buckles=[
    [105,-6,9,.8,.04,7],[214,-10,1,-.65,.055,5],[363,-3,8,.46,.045,6],
    [432,-10,6,-.48,.06,7],[519,-7,8,.84,.045,5],[604,-10,2,.37,.05,6],
    [738,-9,7,-.64,.06,6],[793,-3,5,.9,.045,5],[868,-10,7,.6,.065,6],
    [938,-6,6,-.42,.10,5],[974,-10,2,-.94,.08,6],[1016,-4,6,.77,.125,6],
    [1085,-10,8,-.51,.105,5],[1109,-2,9,-.68,.065,4],[1153,-9,6,.46,.12,5],
    [1211,-10,2,1.1,.08,4],[1232,-5,8,-.62,.14,6],[1282,-10,7,.46,.11,4],
    [1314,-4,8,.93,.105,5],[1338,-10,6,-.54,.12,4],[stripEnd-8,-5,4.5,.32,.09,4]
  ].map(([station,left,right,skew,rise,width])=>{
    const count=Math.ceil((right-left)/1.6), step=(right-left)/count
    const line=Array.from({length:count+1},(_,i)=>{
      const x=left+i*step
      return [x,station+skew*x+1.16*Math.sin(i*1.82+station)+.53*Math.cos(i*3.5)]
    })
    return {station,left,right,step,rise,width,line}
  })
  function buckleHeight(s,x){
    for(const b of buckles){
      if(b.station>s+20)break
      if(b.station<s-20 || x<=b.left || x>=b.right)continue
      const t=(x-b.left)/b.step, i=Math.min(Math.floor(t),b.line.length-2)
      const station=b.line[i][1]+(b.line[i+1][1]-b.line[i][1])*(t-i)
      const u=(s-station)/b.width
      if(Math.abs(u)<1){
        const fade=smooth(Math.min(x-b.left,b.right-x)/3)
        return b.rise*fade*(1-u*u)**2
      }
    }
    return 0
  }
  const slabHeight=({h,fall},u,t)=>h*(1-fall*u-(.94-fall)*t)
  let pavement
  function brokenPavement(){
    const faces=[], seams=[], slabLips=[]
    function face(color,...points){
      // Existing cracks end at the new edge, including where a section
      // has disappeared since the pavement split.
      for(const p of points)p[0]=Math.min(p[0],rim(p[1]))
      faces.push({color,points,s:Math.min(...points.map(p=>p[1]))})
    }
    // Two surviving pieces rise above the pavement. The narrow one
    // has peeled away along the edge. The broad one broke across the lane.
    // All other cuts are below grade and cannot trigger a slab strike.
    function block(s,x,length,h,skew,fall,narrow){
      const width=rim(s)-x-.04
      const lip={s,x,length,h,skew,width,fall,faces:[]}
      slabLips.push(lip)
      const panels=[]
      const add=(color,replay,...points)=>panels.push({color,replay,points})
      // u goes outboard along the impact face, t goes down the runway.
      // The same tilted plane is used for tire contact and crash replay.
      const top=(u,t,k=1)=>[x+u*width,s+t*length+u*width*skew,k*slabHeight(lip,u,t)]
      const base=([u,z])=>[u,z,0]
      const nose=top(0,0), outer=top(1,0)
      const ridge=narrow
        ? [nose,top(.24,.23),top(.16,.31),top(.61,.65),top(.82,1)]
        : [nose,top(.13,.08),top(.08,.12),top(.18,.2),top(.04,.42),
            top(.065,.66),top(.32,.88),top(.29,.93),top(.47,1)]
      const back=narrow?[top(1,.7),top(.88,.58),top(1,.48)]
        : [top(.75,.94),top(.81,.8),top(1,.73),top(.91,.54),top(1,.4)]
      const outline=[...ridge,...back,outer]
      // Each of these points sees every edge of its chipped outline.
      // Fan the tilted top from there so the cutouts stay empty. Only
      // the solid faces count, never the surrounding paint and shadows.
      const inner=narrow?top(.6,.44):top(.73,.35)
      for(let i=0;i<outline.length;i++){
        const p=outline.at(i-1),q=outline[i]
        lip.faces.push({points:[inner,p,q]},{points:[base(p),base(q),q,p]})
      }
      const a=[x,s-1.5,0], b=[x,ridge.at(-1)[1],0]
      seams.push({a,b,ridge,panels})

      // Recessed joint, split aggregate and a cut that runs back into the
      // road. Let the lifted corner blend back into the pavement at the heel.
      const crack=[x-.51,s-1.12,0]
      if(narrow){
        face('#191a1b',base(nose),crack,[x-.7,s-5,0],[x-1.3,s-7,0],
          [x-.53,s-5,0],[x-.28,s-1.1,0],top(.12,0,0))
        face('#827361',crack,[x-.37,s-2.2,0],top(.06,0,0))
      }else{
        // The broad break continues through the worn center stripe.
        const fork=[x-1.66,s-1.54,0]
        face('#212123',base(nose),crack,fork,[x-2.3,s-2.6,0],[x-4.1,s-2.55,0],
          [x-5.7,s-4.7,0],[x-4.1,s-2.7,0],[x-2.2,s-2.85,0],[x-1.48,s-1.75,0],
          [x-.33,s-1.32,0],top(.13,0,0))
        face('#a69782',fork,[x-2.3,s-2.6,0],[x-2.1,s-2.63,0])
        face('#303030',fork,[x-1,s-3.6,0],[x-1.7,s-6.6,0],[x-.86,s-3.6,0],[x-1.45,s-1.54,0])
      }
      const joint=ridge.map(([u,z],i)=>[u-(i%2?.63:.25),z-.31,0])
      add('#1b1b1d','#0b111d',...joint,base(outer),top(.68,-.026,0),top(.46,-.02,0),top(.14,-.09,0),crack)
      for(let i=1;i<outline.length;i++){
        const p=outline[i-1],q=outline[i]
        add('#433e39','#292731',base(p),base(q),q,p)
        if(i<ridge.length){
          const j=joint[i-1],k=joint[i]
          add(i%2?'#61574d':'#534c42',i%2?'#584b40':'#39383a',j,k,q)
          add('#847765','#776855',p,q,[j[0]+.13,j[1],p[2]*.68])
        }
      }
      // The top course is dark and thin. The exposed face is much rougher
      // than the surface, with a shadow at its foot and a few loose stones.
      add('#242325','#171b23',base(nose),nose,outer,base(outer))
      const cut=(u,k)=>top(u,0,k)
      if(narrow){
        add('#716356','#534a44',cut(0,.22),cut(0,.83),cut(.15,.7),cut(.62,.56),cut(1,.15))
        add('#534b42','#353238',cut(.42,.63),cut(.31,.33),top(.67,-.053,0),top(1,-.038,0),outer)
        add('#797672','#575c65',cut(.42,.63),top(.67,-.053,0),top(1,-.038,0),outer)
        add('#a59075','#887057',nose,cut(.1,.49),cut(.23,.64))
        add('#302e2c','#2c2b30',cut(.57,.65),top(.7,-.03,.24),top(.96,-.036,.06),top(.71,-.03,.27))
      }else{
        add('#7f6c57','#554d45',cut(0,.32),cut(.1,.73),cut(.28,.61),cut(.32,.69),
          cut(.66,.54),cut(.7,.37),cut(.86,.52),cut(1,.43),cut(1,.17),cut(.57,.14),cut(.45,.26),cut(.32,.08))
        add('#887766','#645a4e',cut(.06,.47),cut(.1,.73),cut(.28,.61),cut(.38,.32),cut(.19,.5))
        add('#796655','#544c44',cut(.6,.14),cut(.83,.52),cut(.91,.48),cut(.96,.25))
        add('#36322f','#211f25',cut(.6,.71),cut(.47,.46),cut(.46,.12),cut(.45,.5))
      }
      add('#66676a','#394757',...outline)
      if(narrow){
        add('#89837c','#546070',nose,ridge[1],top(.74,.23),outer)
        add('#242427','#101a27',ridge[1],top(.73,.22),top(.92,.13),top(.75,.24),ridge[2])
      }else{
        add('#53565a','#303d4e',outer,top(.7,.06),top(.64,.25),back.at(-1))
        add('#232528','#131a26',ridge[3],top(.35,.17),top(.49,.21),top(.78,.12),outer,
          top(.78,.132),top(.48,.22),top(.36,.185),top(.17,.24))
        add('#918977','#667181',ridge[3],top(.35,.17),top(.2,.18))
        add('#363537','#1a2533',top(.49,.21),top(.56,.34),top(.45,.51),top(.54,.34))
      }
      add('#b4a792','#aa9778',nose,top(.38,0),top(.15,.012))
      add('#b4a792','#aa9778',outer,top(.79,0),top(.88,.017))
    }
    block(683.44,7.96,14,.92,.60,.28,true)
    block(812,5.35,25,1.10,.60,.40,false)

    // A washout exposes rock, with a few spalled corners and cracks on
    // the pavement side. Nothing bridges the void, even at tire height.
    for(const [start,profile] of gaps){
      const edge=(i,inset=0)=>[rim(start+4*i)-inset,start+4*i,0]
      for(let i=1;i<profile.length;i++){
        const a=edge(i-1),b=edge(i),k=i-.5+.21*Math.sin(start+i*5)
        const stone=edge(k,.18+.16*Math.sin(start+3*i))
        face('#3e3934',a,stone,b)
        if(Math.abs(a[0]-b[0])>.8){
          const notch=edge(k,.52),tip=[notch[0]-1.6,notch[1]-1.8,0]
          face('#292728',a,notch,tip,[notch[0]+.12,notch[1],0],b)
          face('#9e866a',stone,b,notch)
        }
      }
    }
    for(const {line,station} of buckles){
      const near=[],far=[],lip=[]
      for(const [i,[x,s]] of line.entries()){
        const h=buckleHeight(s,x)
        const gap=h*(2.35+.82*Math.sin(i*5+station))
        near.push([x,s-gap,0])
        far.push([x,s,h*.28])
        lip.push([x,s+h*.6,h])
        if(i>1 && i<line.length-2 && i%4===2){
          // A narrow fissure branches away from the lifted face.
          const side=Math.cos(s)>0?1:-1
          const chip=[x+side*.95,s-2.1,0], tip=[x+side*.58,s-5-Math.sin(x),0]
          face('#302b29',[x-.24,s-gap,0],chip,tip,[chip[0]+.15,chip[1],0],near[i])
          face('#afa08c',far[i],lip[i],[x+.68,s-.12,0])
        }
      }
      face('#211d1b',...near,...far.slice().reverse())
      face('#af9981',...far,...lip.reverse())
    }
    // Thin wedges of broken asphalt and pale aggregate expose the
    // irregular tear across the last few feet of the bench.
    for(let i=1;i<endLip.length;i++){
      const [x,s]=endLip[i], [px,ps]=endLip[i-1]
      if(s>=endPanel.start && ps<=joint[0][1])continue
      const a=[px,ps,0],b=[x,s,0],c=[x-1-.46*Math.cos(i*4),s-.35,.08]
      face(i%2?'#66594b':'#827667',a,b,c)
      face('#c2a686',a,b,[x-.25,s-.36,.12])
      if(i%3!==1){
        const deep=s-4.6-1.9*Math.cos(i*3.8), side=Math.sin(i*1.7)
        const split=[x-1.8+.8*side,deep,0]
        face('#352e2b',c,split,[x-2.2-.6*side,deep-2,0],[x-1.65+.8*side,deep,0],[x-.82,s-.6,0])
        face('#8b7e6d',split,[x-1.55,deep+.35,0],[x-1.22,deep+1.2,.07])
      }
    }
    return {seams,slabLips,fractures:faces.sort((a,b)=>b.s-a.s)}
  }
  function fractureEdge(env,s){
    if(!env.seams)return Infinity
    for(const {a,b} of env.seams){
      if(s<a[1])break
      if(s<=b[1])return a[0]+(b[0]-a[0])*(s-a[1])/(b[1]-a[1])
    }
    return Infinity
  }
  // All stations and elevations are runway feet. Keep the approach lights,
  // apron and shoulders on solid ground, with room for a short touchdown.
  const valleyShore=x=>-650+46*Math.sin(x*.009)+17*Math.sin(x*.022)-8*Math.cos(x*.043)
  const lakeLevel=-6
  const mesaRim=x=>-680+30*Math.sin(x*.011)+12*Math.sin(x*.033)-5*Math.cos(x*.065)
  function mesaSide(s,side){
    const lip=(side<0?430:630)+41*Math.sin(s*.006+side)+19*Math.sin(s*.021)-7*Math.cos(s*.053)
    // Broad rock spurs break up the long flanks. Blend back into each
    // corner so the front and back scarps still meet the sides cleanly.
    const t=s+side*263
    const spur=Math.max(0,Math.sin(t*.008)+.54*Math.cos(t*.022)+.19*Math.sin(t*.045))
    return side*(lip+86*spur*smooth((s+615)/180)*smooth((3850-s)/230))
  }
  const mesaEnd=x=>3910+28*Math.cos(x*.013)+16*Math.sin(x*.026)-6*Math.cos(x*.059)
  // Distance beyond the rim, then drop. Alternate scarps and talus shelves.
  const mesaProfile=[[0,0],[8,4],[23,51],[45,56],[81,100],[118,107],[139,159],[197,181],[270,192]]
  // Warp each rock layer as a pair so shelves rise and dip together.
  // The runway, canyon floor and total depth of the cut stay fixed.
  function mesaDrop(i,x,s){
    const drop=mesaProfile[i][1]
    if(i<2 || i>6)return drop
    const layer=i>>1
    const t=x+.31*s
    const fold=6*Math.sin(t*.012+layer*4)+3*Math.cos(t*.036+layer)+2*Math.sin(.093*x-.044*s)
    return drop+fold*(layer===3?.7:1)
  }
  let ledges
  function mesaLedges(){
    // Intersect the wavy ends and sides at each height. A shared corner
    // keeps the two faces joined even when seen from below in the replay.
    if(ledges)return ledges
    ledges=mesaProfile.map(([cut],level)=>{
      function corner(side,near){
        let lo=(near?-680-cut:3910+cut)-55,hi=lo+110
        for(let i=0;i<16;i++){
          const s=(lo+hi)/2,x=mesaSide(s,side)+side*cut
          if(s<(near?mesaRim(x)-cut:mesaEnd(x)+cut))lo=s
          else hi=s
        }
        return [mesaSide(lo,side)+side*cut,lo]
      }
      const a=corner(-1,true),b=corner(1,true),c=corner(1,false),d=corner(-1,false)
      const row=[]
      function across(from,to,height){
        for(let i=0;i<100;i++){
          const x=from[0]+(to[0]-from[0])*i/100
          const s=height(x)
          row.push([x,s,-mesaDrop(level,x,s)])
        }
      }
      function along(from,to,side){
        for(let i=0;i<200;i++){
          const s=from[1]+(to[1]-from[1])*i/200
          const x=mesaSide(s,side)+side*cut
          row.push([x,s,-mesaDrop(level,x,s)])
        }
      }
      across(a,b,x=>mesaRim(x)-cut)
      along(b,c,1)
      across(c,d,x=>mesaEnd(x)+cut)
      along(d,a,-1)
      row.push(row[0])
      return row
    })
    return ledges
  }
  function mesaHeight(s,x){
    // The majority of solver probes are on the flat top or canyon floor.
    if(s>=-630 && s<=3850 && x>=-360 && x<=560)return 0
    if(s<=-1000 || s>=4230 || x<=-920 || x>=1120)return -192
    const side=x<0?-1:1
    const d=Math.max(mesaRim(x)-s,s-mesaEnd(x),side*(x-mesaSide(s,side)))
    if(d<=0)return 0
    for(let i=1;i<mesaProfile.length;i++){
      const [b]=mesaProfile[i]
      if(d>b)continue
      const [a]=mesaProfile[i-1]
      const high=mesaDrop(i-1,x,s),low=mesaDrop(i,x,s)
      return -high-(low-high)*(d-a)/(b-a)
    }
    return -192
  }
  // Standing water covers the approach end, drying out past the wreck.
  // The road texture and the braking model share this transition.
  const wetness=s=>1-smooth((s-835)/80)
  function relief(env,s,x){
    if(env.mesa)return mesaHeight(s,x)
    if(env.lake && s<0)return lakeLevel*smooth((valleyShore(x)+48-s)/48)
    if(env.cliff && endPanel.contains(s,x))return endPanel.height(s,x)
    if(!env.grass || s<0 || s>env.length)return 0
    // Broad swells carry shorter corrugations. The packed center lane is
    // smoother than the shoulders and the turf beyond the landing patch.
    const edge=smooth((Math.abs(x)-5.6)/(env.night?3.5:9))
    const rough=.12+.68*smooth((s-895)/190)+.78*edge
    const crown=.048*Math.sin(.052*s+.13*x)+.031*Math.cos(.092*s-.28*x)
    const ripple=.039*Math.sin(.16*s+.5*x)+.022*Math.cos(.37*s-.76*x)+.012*Math.sin(.65*s+x)
    const wear=env.cliff ? .25*smooth((s-700)/165) : 0
    const bed=(crown+(rough+wear)*ripple)*(env.night?1:.78)*smooth(s/32)*smooth((env.length-s)/32)
    return env.cliff?bed+buckleHeight(s,x):bed
  }
  // One simulation clock keeps distant cloud flashes and their delayed
  // thunder together through pauses, retries and demo takeovers.
  function storm(random){
    const flashes=[]
    for(let time=1.1+random()*1.6;time<75;time+=3+random()*2.8){
      const bearing=(random()<.5?-1:1)*(.052+random()*.174)
      flashes.push({time,bearing,delay:.78+random()*1.85,seed:Math.floor(random()*4294967296)})
    }
    return flashes
  }
  // A rare game event per approach, independent of frame rate, time aloft
  // and number of flashes. Use an existing bolt after cloud breakout.
  function directStrike(flashes,roll=Math.random()){
    return roll<.01 ? flashes.find(flash=>flash.time>=14) : undefined
  }
  // A pair of opposing turns. Continuous slope and curvature let the
  // pilot start rolling out of the bend before reaching the straight.
  function riverPath(s){
    const first=s< -2740, start=first?-3970:-2740, span=first?1230:1980
    const a=first?-315:-662,d=first?-347:662,t=clamp((s-start)/span,0,1)
    const x=a+d*t*t*t*(10+t*(6*t-15))
    const slope=d*30*t*t*(1-t)*(1-t)/span
    const curvature=d*60*t*(1-t)*(1-2*t)/(span*span)
    return {x,slope,curvature}
  }
  // An unpowered approach is steeper than the standard path. This
  // profile is independent of slip direction. The lateral aim stays at x=0.
  const legacyEngineProfile=[
    [-2730,510],[-2600,494.6],[-2400,473.1],[-2200,450.5],[-2000,420.6],
    [-1800,383.1],[-1600,340],[-1400,294.8],[-1200,249.6],[-1000,205.6],
    [-800,163.3],[-600,122.4],[-400,86.5],[-200,57.4],[0,34.3],[200,14.9],
    [400,4.8],[600,1.8],[800,.4],[896,0]]
  const engineProfile=[
    [-2730,620],[-2600,604.6],[-2400,581.6],[-2200,551.5],[-2000,511.9],
    [-1800,464.9],[-1600,414.1],[-1400,362.4],[-1200,312],[-1000,263.1],
    [-800,215.5],[-600,168.4],[-400,121.6],[-200,75],[-100,54.1],[0,37.4],
    [100,24.8],[145,19.9],[200,14],[300,6.1],[400,2.8],[600,.8],[748,0]]
  function guide({env,s}){
    if(env.engineOut){
      const profile=env.legacyApproach?legacyEngineProfile:engineProfile
      let i=1
      while(i<profile.length-1 && profile[i][0]<s)i++
      const [s0,h]=profile[i-1], [s1,h1]=profile[i]
      return {x:0,h:h+(h1-h)*clamp((s-s0)/(s1-s0),0,1),heading:0}
    }
    if(env.riverBend){
      const {x,slope}=riverPath(s)
      return {x,h:path(s,env),heading:Math.atan(slope)/RAD}
    }
    return {x:env.centerlineX||0,h:path(s,env),heading:0}
  }
  function riverWater(s){
    return riverPath(s).x-415*smooth((s+1200)/1120)+18*Math.sin(s*.007)-Math.max(0,s)*.22
  }
  function riverTerrain(s,x){
    const d=x-riverPath(s).x,side=Math.sign(d)
    const shoulder=205+38*Math.sin(s*.006+side*2)+28*Math.sin(s*.014)
    const u=Math.max(0,Math.abs(d)-shoulder)
    return smooth((Math.abs(x-riverWater(s))-70)/130)*smooth((-s+300)/1320)*(1-Math.exp(-u/380))*
      (465+65*Math.sin(s*.006+side)+33*Math.cos(s*.014+side))
  }
  function practice(difficulty='easy',stormSeed,generation=recordGeneration) {
    const env={...scenario(),...airports[difficulty],difficulty}
    // Restore the clearing before the forest and wind shelter are seeded.
    if(env.shortPine && generation<5){
      env.length=1520
      delete env.shortPine
    }
    // Generation 3 links need their original entry height, wind and demo controls.
    if(generation<4 && (env.engineOut || env.riverBend))env.legacyApproach=true
    if(env.grass){
      if(env.cliff){
        env.wall=rockWall()
        env.wreck=typeof module!=='undefined'?require('./wreck.js'):LandingWreck
        pavement??=brokenPavement()
        Object.assign(env,pavement)
      }
      // Share the lightning schedule with a replay using just one seed.
      if(env.cloud){
        let seed=env.stormSeed=stormSeed??Math.floor(Math.random()*4294967296)
        env.storm=storm(()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
      }
      env.trees=forest(env)
      env.canopy=canopy(env)
    }
    return env
  }
  function daily(date=new Date()) {
    const day=date.toISOString().slice(0,10)
    return {...scenario('daily',Number(day.replaceAll('-','')),3),day}
  }
  function wind(start,s,time,h,env,lateral=0) {
    if(start==='flare')return {cross:0,up:0,head:0,roll:0,burst:0}
    const station=s
    s+=runway.aim-env.aim
    const side=Math.sign(env.cross)
    // The valley shelters the turns. The runway is exposed to the right
    // crosswind, which stays strong through the flare and rollout.
    const prevailing=env.riverBend && !env.legacyApproach
      ? env.cross-3*smooth((station+1580)/1380) : env.cross
    let drift=prevailing*KNOT
    const a=env.phase, t=time+a, g=env.gust, approach=smooth(-s/640)
    const gust=Math.sin(.91*t+2*a)*.52+Math.sin(1.83*t+a)*.32+Math.sin(3.14*t)*.16
    const x=(s+2100)/110
    let cross=side*KNOT*(Math.abs(prevailing)+g*(approach*(1.55*Math.sin(.47*x)-.9*Math.sin(.84*x))+.92*gust))
    let up=g*(approach*(-2.25*Math.sin(.38*x+a)-.48*Math.sin(.89*x))+
      smooth(h/55)*(.55*Math.sin(1.53*t)+.35*Math.sin(2.34*t+2*a)))
    let roll=g*(.94*Math.cos(1.61*t)+.48*Math.cos(3.72*t)) + .005*cross
    // Air spilling over the mesa and the ridges above the forest.
    const pulse=(center,span)=>Math.exp(-(((station-center)/span)**2))
    if(env.mesa){
      const blast=1.9*pulse(-1490,138)+2.8*pulse(-680,110)+2.1*pulse(62,98)
      cross+=KNOT*blast
      up+=.66*blast*smooth(h/40)
      roll+=.16*blast
    }
    if(env.grass){
      const ridge=pulse(-470,170), clearing=pulse(env.night?350:260,124)
      const strength=env.night?1:.7
      cross+=side*strength*KNOT*(2.4*ridge+2.7*clearing)
      up+=strength*smooth(h/30)*(1.3*ridge-1.65*pulse(-210,130))
      roll+=side*strength*(2.7*ridge+2.1*clearing)
    }
    if(env.storm){
      // A gust front on the near side of the rain shaft. The strongest
      // sink comes after breakout, followed by lift over the tall pines.
      const outflow=pulse(-835,138), rebound=pulse(-565,100)
      const exposed=smooth(h/45)
      // A gap in the upwind pines exposes the last stretch before the
      // threshold. The taller stand alongside the strip shelters the flare.
      const gap=exposed*pulse(-170,110)
      cross+=side*KNOT*(3.25*outflow-1.55*rebound+4*gap)
      up+=exposed*(1.3*pulse(-1100,110)-5.1*outflow+1.85*rebound)
      roll+=side*(exposed*(3.8*outflow-2.9*rebound)+6*gap)
    }
    if(env.cliff){
      // Air climbing from the valley spills over the lip. The strongest
      // lift is on the exposed right edge. Keep the vertical eddies even
      // where the horizontal wind dies down.
      const exposed=smooth((station+1050)/850)*smooth(h/33)
      const windward=Math.exp(-(((lateral-shelf(station))/54)**2))
      const eddy=Math.sin(.031*station+1.7*t)+.48*Math.sin(.061*station-2.3*t)
      const strength=exposed*clamp(-cross/(6*KNOT),.25,1.6)
      up+=strength*(1.65*windward+2.1*eddy)
      roll-=strength*(1.6*windward+2.8*eddy)
      // The right wing rides the upflow across two exposed shoulders.
      // The narrow saddle between them takes the load back off the wing.
      // Fix both pulses to the terrain and fade them out above the wheels.
      // Spread the second gust over a longer approach to the lip so it
      // builds more gently and banks the airplane less at the threshold.
      const spur=pulse(-394,112), saddle=pulse(-174,102), lip=pulse(-20,126)
      const flow=smooth(h/18)
      cross-=flow*KNOT*(5.7*spur-2.25*saddle+4.2*lip)
      // The saddle unloads the right wing. It can't kick it back down.
      roll=Math.min(0,roll-flow*12*(spur+.66*lip))*(1-flow*saddle)
      // The flow turns upward at the lip. The horizontal component
      // weakens close to the surface, even across gaps in the trees.
      const lee=smooth((station+430)/240)*(1-smooth(h/26))*windward
      cross=Math.min(0,cross)*(1-.67*lee)
      // Count only extra wind from the right as a gust for shelter and audio.
      drift=Math.max(cross,drift*(1-.67*lee))
      roll*=1-.56*lee
    }
    // Dampen turbulence more than steady drift below the local canopy.
    const shade=shelter(env,station,h,lateral)
    const steady=drift*(1-.73*shade)
    cross=steady+(cross-drift)*(1-.92*shade)
    up*=1-.92*shade
    roll*=1-.92*shade
    if(env.difficulty==='easy'){
      const scale=Math.min(1, (3*5280/3600)/Math.hypot(cross,up))
      cross*=scale
      up*=scale
    }
    const head=KNOT*(env.head+(env.mode==="practice"?0:g)*(.46*Math.sin(.76*t)+.19*Math.sin(2.3*t)))
    const burst=Math.hypot((cross-steady)/KNOT,up*.56,roll*.42)
    return {cross,up,roll,head,burst}
  }
  // Heading and air-relative track separate when using the rudder.
  // Lateral motion still depends on bank and wind.
  function groundVelocity(f) {
    if(f.contact)return {x:f.sideSpeed,s:f.speed}
    const speed=f.speed*Math.cos(f.gamma)
    return {x:speed*Math.sin(f.track*RAD)+f.wind.cross, s:speed*Math.cos(f.track*RAD)-f.wind.head}
  }
  // In the contact solver speed is longitudinal groundspeed. Instruments
  // and the aerodynamic loads must still use the flow over the airframe.
  function airspeed(f) {
    return f.contact ? Math.hypot(f.speed+f.wind.head,f.sideSpeed-f.wind.cross) : f.speed
  }
  // Carry momentum through a change of wind or a return to flight. The
  // velocity over the runway is continuous, even as airspeed and AoA change.
  function relativeMotion(f, v, vertical, w) {
    const forward=v.s+w.head, right=v.x-w.cross, up=vertical-w.up
    const horizontal=Math.hypot(forward,right)
    f.speed=Math.max(1,Math.hypot(horizontal,up))
    f.track=Math.atan2(right,forward)/RAD
    f.gamma=Math.atan2(up,horizontal)
    f.alpha=f.pitch-f.gamma/RAD
    f.wind=w
  }
  const surfaceHeight=(env,s)=>Math.max(0,s)*env.slope
  const slopeAngle=f=>Math.atan(f.env.slope)/RAD
  const gear={left:-4.1,right:4.1,nose:0}
  const wheelbase=65/12
  const gearPitch=f=>(f.pitch-REST_PITCH-slopeAngle(f))*RAD
  function tire(f,key){
    const yaw=f.yaw*RAD, ahead=key==='nose'?wheelbase:0
    return {s:f.s+ahead*Math.cos(yaw)-gear[key]*Math.sin(yaw),
      x:f.x+ahead*Math.sin(yaw)+gear[key]*Math.cos(yaw)*Math.cos(f.bank*RAD)}
  }
  // The tread straddles the broken lip before it loses the last bit of
  // support. Project each wheel separately, including bank and yaw.
  const tireRadius=.68, tread=.48
  function support(env,s,x){
    if(!env.cliff || s<0 || (x+tread/2<innerLimit && s<cornerStart))return 1
    if(endPanel.contains(s,x))return 1
    return smooth(.5+(rim(s)-x)/tread)
  }
  function heights(f,footprint,datum=false) {
    const drop=gear.right*Math.sin(f.bank*RAD)
    const dh={left:drop,right:-drop,nose:wheelbase*Math.sin(gearPitch(f))}
    if((f.env.grass || !datum && (f.env.mesa || f.env.lake)) && (f.contact || f.h<5))for(const key of Object.keys(gear)){
      const {s,x}=tire(f,key)
      const contact=support(f.env,s,x)
      if(footprint)footprint[key]=contact
      // No phantom touchdown on empty air. Once the aircraft tips, the
      // replay resolves the actual rock face and every part of the gear.
      if(!contact)dh[key]=Infinity
      else dh[key]-=relief(f.env,s,x)
    }
    return dh
  }
  // Rise of the ground across a tire-sized footprint, including sideways
  // travel. The same lip is much harder on a wheel at high speed.
  function groundRise(f,key){
    if(!f.env.grass && !f.env.lake && !f.env.mesa)return 0
    const {s,x}=tire(f,key),v=groundVelocity(f)
    const dt=.65/Math.max(10,v.s)
    return (relief(f.env,s+v.s*dt,x+v.x*dt)-relief(f.env,s-v.s*dt,x-v.x*dt))/(2*dt)
  }
  function wheelRate(f,key) {
    return key==='nose'
      ? wheelbase*Math.cos(gearPitch(f))*f.pitchRate*RAD
      : -gear[key]*Math.cos(f.bank*RAD)*f.rollRate*RAD
  }
  function firstHeight(f,datum=false){
    const low=Math.min(...Object.values(heights(f,null,datum)))
    return Number.isFinite(low)?-low:0
  }
  // Keep the approach instruments and glide trace referenced to runway
  // elevation as the shoreline or canyon rim passes under the aircraft.
  const clearance=f=>Math.max(0,(f.contact?f.axle:f.h)-firstHeight(f,true))
  // A strike buckles the outer panel beyond the lift strut. Keep its
  // inboard edge continuous. The cameras and collision tests share it.
  function wingDrop(hit,time,x,z){
    if(!hit || time<hit.time)return 0
    const span=z*Math.sign(hit.bearing)-9.6
    if(span<=0)return 0
    const bend=.63+.37*smooth((time-hit.time)/.105)
    return bend*span*(.46-.045*x+.022*Math.sin(span*3.6))
  }
  // Project points on the aircraft into the same runway frame as the replay.
  function airframe(f,axle){
    const roll=f.bank*RAD, pitch=gearPitch(f), yaw=f.yaw*RAD
    const cb=Math.cos(roll), sb=Math.sin(roll), cp=Math.cos(pitch), sp=Math.sin(pitch)
    const cy=Math.cos(yaw), sy=Math.sin(yaw)
    return (along,y,span)=>{
      const up=y*cb-span*sb, right=y*sb+span*cb, fore=along*cp-up*sp
      return [f.x+fore*sy+right*cy,f.s+fore*cy-right*sy,axle+along*sp+up*cp]
    }
  }
  const wingTip=18.04, underside=6.93
  // Simplified Skyhawk planform in the same along/up/span axes as the
  // contact model. Both cameras project it along the local sun direction.
  const silhouette=[
    [[2.5,7,-9],[2.4,7.5,-17.6],[1.5,7.5,-18],[-.85,7.5,-18],[-2.7,7,-9],
      [-2.7,7,9],[-.85,7.5,18],[1.5,7.5,18],[2.4,7.5,17.6],[2.5,7,9]],
    [[8.9,4,0],[7,4,-1.3],[2,4,-2],[-3,4,-1.9],[-16,4.6,-.38],
      [-16,4.6,.38],[-3,4,1.9],[2,4,2],[7,4,1.3]],
    [[-13,4.7,0],[-14,4.7,-5.6],[-16,4.7,-5.6],[-16,4.7,5.6],[-14,4.7,5.6]],
    [[-13,4.7,0],[-15.5,8.9,0],[-17.1,8.9,0],[-16.2,4.7,0]]
  ]
  function shadow(p,env){
    const axle=p.contact?p.axle:p.h
    const project=airframe(p.env?p:{...p,env},axle)
    const sx=env.mesa?.6:.8, ds=env.mesa?1.8:-5
    const floor=relief(env,p.s+ds*axle,p.x+sx*axle)
    if(env.mesa && floor<0)return []
    const shade=[]
    for(const face of silhouette){
      const corners=[]
      for(const vertex of face){
        const [x,s,h]=project(...vertex)
        const u=x+sx*(h-floor), v=s+ds*(h-floor)
        if(Math.abs(relief(env,v,u)-floor)>.1)return []
        corners.push([u,v,floor])
      }
      shade.push(corners)
    }
    return shade
  }
  function bankOverCliff(f){
    if(!f.env.cliff || f.bank<=0)return false
    const [x,s]=airframe(f,f.axle)(.685,underside,wingTip)
    return x>rim(s)
  }
  // Dimensions from the mains in feet. On the broken shelf the tip can
  // be clear of the slope while the underside farther inboard clips the lip.
  function wingContact(f,axle,cb,sb,cp,sp){
    const side=Math.sign(f.bank), drop=wingDrop(f.lightningHit,f.time,0,wingTip*side)
    const span=wingTip-.21*drop, y=underside-drop
    const tip=axle+(y*cb-span*sb)*cp+Math.min(-.99*sp,2.36*sp)
    if(!f.env.cliff)return tip<=0
    // Even the highest pavement buckle plus road relief is under half a foot.
    if(tip>.5)return false
    const point=airframe(f,axle)
    for(let d=0;d<span && tip+d*sb*cp<=.5;d+=.25){
      for(const along of [-.99,.685,2.36]){
        const [x,s,h]=point(along,y,side*(span-d))
        const ground=x>rim(s) && !endPanel.contains(s,x)?downslope(s,x):relief(f.env,s,x)
        if(h<=ground)return true
      }
    }
    return false
  }
  function strike(f,axle=f.axle) {
    const bank=Math.abs(f.bank)*RAD, pitch=gearPitch(f)
    const cb=Math.cos(bank), sb=Math.sin(bank), cp=Math.cos(pitch), sp=Math.sin(pitch)
    const tail=axle+(4.52*cb-5.67*sb)*cp-16.1*sp
    const rudder=axle+4.75*cb*cp-17.49*sp
    if(wingContact(f,axle,cb,sb,cp,sp))return 'Wing strike'
    if(Math.min(tail,rudder)<=0)return 'Tail strike'
  }
  // Longitudinal position only. This projects the current descent to
  // wheel contact without predicting the flare or correcting for drift.
  function projectedStation(f) {
    if (f.idle || f.contact || f.ended || f.h <= 0 || f.vz >= 0) return null
    const speed=groundVelocity(f).s
    const closing=-f.vz+(f.s<0?f.env.slope*speed:0)
    if(closing<=0)return null
    const station=f.s+speed*(f.h+surfaceHeight(f.env,-f.s))/closing
    return station >= 0 && station <= f.env.length ? station : null
  }
  // Handbook Fig 5-1, full flaps. The two ends outside the chart are
  // continuous estimates for rollout and high-speed excursions.
  function indicated(kcas) {
    if(kcas<50)return .8*kcas
    if(kcas<56)return 40+(kcas-50)*10/6
    if(kcas<63)return 50+(kcas-56)*10/7
    if(kcas<81)return 60+(kcas-63)*10/9
    return kcas-1
  }
  // Preserve the incoming airspeed sample at the instant of impact.
  const kias=f=>indicated(f.contact?.time===f.time ? f.contact.speed : airspeed(f)/KNOT)
  // Fade the assisted throttle over the last 36 ft before idle. Keep a
  // little power short of the threshold and never add it back in a float.
  const approachPower=(s,h)=>Math.max(s<0 ? .12 : 0,smooth((h-runway.idleHeight)/36))
  // The last three arguments follow the replay feature flags. New flights
  // opt into the full pedal model; playback can select any older generation.
  function initial(start = 'final', env=scenario(), slipModel=false, mesaV2=true, pedalModel=mesaV2) {
    const s = start==='flare'?env.aim-730:env.engineOut?-2730:env.riverBend?-3970:env.aim-2950
    const air=wind(start,s,0,path(s,env),env)
    const f = {
      env, start, s, h:path(s,env), x:env.offset,
      track:0, sideSpeed:0, axle:0, suspensionRate:0, noseSink:0, rollBank:0, rollOffset:0,
      wheels:Object.fromEntries(Object.keys(gear).map(key=>[key,{down:false,flex:0,touched:false}])),
      touches:[], buffet:0,
      wind: air, windTravel: 0, yaw: 0, bank: 0, rollRate: 0, pitch: TRIM_PITCH, pitchRate: 0, alpha: TRIM_ALPHA,
      speed: env.trim, gamma: FINAL, vz: env.trim * Math.sin(FINAL)+air.up,
      stalled: false, warning: 0, separated: 0, hadStall: false, groundEffect: 0,
      time: 0, pull: 0, turn: 0, rudder: 0, power: 1, idle: false, contact: null,
      impacts: [], bounces: 0, bounceHeight: 0, landingStall: null,
      approach: {seconds:0, outside:0, high:0, low:0, offset:0, bank:0, speed:0, stall:null, idle:null,
        lineLimit:Math.min(24,env.width/2),pathLimit:9},
      rollTime: 0, settledTime: 0, ended: false, reason: '', flareTime: null, roundout: null, balloon: 0, minSpeed: env.trim
    }
    // Enter Pine Hollow with a little crab already established so the
    // player can read the needles before making the first correction.
    if(env.storm && start==='final')f.yaw=f.track=Math.asin(-.2*air.cross/(env.trim*Math.cos(FINAL)))/RAD
    if(slipModel && (env.mesa || pedalModel)){
      if(pedalModel)Object.assign(f,{pedalModel:true,rolloutV2:true,recordGeneration})
      f.manualRudder=f.slipModel=true
      // Older recordings use the original slip model, down to the last tick.
      if(mesaV2)Object.assign(f,{mesaV2:true,yawRate:0,sideG:0,tireScrub:0,
        grip:{left:0,right:0,nose:0}})
      // Enter on runway track, crabbed into the initial wind. From here
      // the pilot owns the heading, including through the flare and rollout.
      if(start==='final')f.yaw=f.track=Math.asin(-air.cross/(env.trim*Math.cos(FINAL)))/RAD
    }
    if(env.engineOut && start==='final'){
      f.h=guide(f).h
      f.wind=wind(start,s,0,f.h,env,f.x)
      f.gamma=-6.96*RAD
      f.alpha=2.53
      f.pitch=f.alpha+f.gamma/RAD
      f.yaw=f.track=Math.asin(-f.wind.cross/(f.speed*Math.cos(f.gamma)))/RAD
      f.vz=f.speed*Math.sin(f.gamma)+f.wind.up
    }
    f.power=env.engineOut?0:approachPower(s,clearance(f))
    return f
  }
  function missed(f, reason) {
    f.warning = 0
    f.ended = true
    f.reason = reason
  }
  // Judge the center of each tread, only while it has ground contact.
  // A bank can put the high wing's wheel outside while it is still aloft.
  // Store the actual failing sample so the replay never has to infer it.
  function offStrip(f,touching){
    const edge=f.env.width/2
    if(Math.abs(f.x)+wheelbase<=edge)return false
    // Rollout has already advanced one step since computing strut loads.
    const dh=touching?null:heights(f)
    for(const key of touching||Object.keys(gear)){
      if(dh && f.axle+dh[key]>0)continue
      const {s,x}=tire(f,key)
      if((x>0 && f.env.cliff) || Math.abs(x)<=edge)continue
      const outside=Math.abs(x)-edge
      if(f.excursion && f.excursion.outside>=outside)continue
      const side=Math.sign(x)
      const touchdown=!!touching || !f.wheels[key].down ||
        f.touches.some(hit=>hit.key===key && hit.time===f.time)
      f.excursion={key,side,edge:side*edge,s,x,outside,time:f.time,touchdown}
    }
    if(!f.excursion)return false
    const {key}=f.excursion
    // If a second tire just settled it has not entered the strut loop
    // yet. Keep its touchdown and sink in the final replay sample.
    if(!touching && !f.wheels[key].touched){
      wheelEvent(f,key,60*(groundRise(f,key)-f.suspensionRate-wheelRate(f,key)))
      f.wheels[key].touched=true
      f.wheels[key].down=true
      f.wheels[key].flex=clamp(-f.axle-dh[key],0,.65)
    }
    return true
  }
  // A tire can skim a washout during rollout. At the end of the strip the
  // break is permanent. Check the new wheel positions after each step,
  // before the previous step's suspension loads can count toward a stop.
  function onDeck({s,x}){
    return x<=rim(s) || endPanel.contains(s,x)
  }
  function overEdge(f){
    if(!f.env.cliff || f.s<0)return false
    const wheel=tire(f,'right')
    const end=f.s>=cornerStart
    let panel=false
    if(end && f.contact){
      const nose=tire(f,'nose'),left=tire(f,'left')
      const onPanel=endPanel.contains(nose.s,nose.x)
      const lostNose=!onPanel && nose.x>rim(nose.s)
      panel=lostNose && !!f.onPanel
      f.onPanel=onPanel
      if(!lostNose && onDeck(wheel) && onDeck(left))return false
    }else{
      const axle=f.contact?f.axle:f.h
      const hub=axle-gear.right*Math.sin(f.bank*RAD)+tireRadius
      const rolling=f.speed>=.5 && (hub>0 || support(f.env,wheel.s,wheel.x)>0)
      if(onDeck(f) && (rolling || onDeck(wheel)))return false
    }
    f.departure={s:f.s,x:f.x,time:f.time,end,panel}
    missed(f,end?'Overrun':'Over the edge')
    return true
  }
  // Sweep the span and fuselage through the tapered crowns. Work in
  // runway feet from the main axle, using the same attitude as the replay.
  // The deepest contact per side winds up a short-lived pull. The
  // airframe responds over several frames, even after the tip clears
  // the tree. Never step the bank rate or heading on the contact tick.
  function brush(f,hit,dt) {
    const {side,depth,span,part}=hit
    const reach=clamp(Math.abs(span)/18,.1,1)
    const speed=clamp(groundVelocity(f).s/(63*KNOT),0,1.65)
    const impulse=depth*(4+41*depth)*speed*speed*dt
    f.branchGrip=clamp((f.branchGrip||0)+side*reach*impulse*.35,-1.55,1.55)
    // Twigs give way. Most of the effect is directional, with little
    // braking. Preserve vertical velocity through the horizontal drag.
    const loss=Math.min(f.speed*.1,impulse*.11)
    const vertical=f.speed*Math.sin(f.gamma)
    f.speed-=loss
    if(!f.contact){
      f.speed=Math.max(f.speed,Math.abs(vertical)+.01)
      f.gamma=Math.asin(vertical/f.speed)
    }
    const log=f.brushLog??=[]
    let rec=log.findLast(r=>r.tree===hit.tree && r.part===part && f.time<=r.last+.05)
    if(!rec){
      rec={...hit,time:f.time,last:f.time,loss:0}
      if(log.length>=48)log.shift()
      log.push(rec)
    }
    rec.last=f.time
    if(depth>rec.depth)Object.assign(rec,hit)
    rec.loss+=loss
    f.brushLoss=(f.brushLoss||0)+loss
  }
  function treeProfile(tree,y) {
    const h=y/tree.h
    const wood=h>.935?0:clamp(.093*tree.r,.32,.82)*(1-.72*clamp(h,0,1))
    const crown=tree.r*clamp((1-h)/.83,0,1)*clamp((h-.115)/.055,0,1)
    return {wood,crown}
  }
  // Reuse the solid triangles of wreckage and raised concrete. Their
  // bounding boxes include empty air above tilted or broken surfaces.
  const wheelMeshes=new WeakMap()
  function wheelMesh(site){
    if(!wheelMeshes.has(site)){
      const mesh=[]
      for(const {points} of site.faces)for(let i=2;i<points.length;i++){
        const tri=[points[0],points[i-1],points[i]]
        const lo=[],hi=[]
        for(let j=0;j<3;j++){
          lo.push(Math.min(tri[0][j],tri[1][j],tri[2][j]))
          hi.push(Math.max(tri[0][j],tri[1][j],tri[2][j]))
        }
        mesh.push({tri,lo,hi})
      }
      wheelMeshes.set(site,mesh)
    }
    return wheelMeshes.get(site)
  }
  // Skyhawk's 20-sided tire rings, in wheel coordinates. Along and up
  // are in radii, lateral distance in feet. Taper into the sidewalls so
  // the square corners of a wheel's bounding box can't snag a wingtip.
  const treadPlanes=(()=>{
    const planes=[[0,0,1,.21],[0,0,-1,.21]]
    const edge=Math.cos(Math.PI/20)
    for(let i=0;i<20;i++){
      const a=(i+.5)*Math.PI/10,c=Math.cos(a),s=Math.sin(a)
      planes.push([c,s,0,edge])
      for(const sign of [-1,1])for(const [width,radius,slope] of [[.08,1,.75],[.16,.94,3.4]]){
        planes.push([c,s,sign*slope*edge,(radius+width*slope)*edge])
      }
    }
    return planes
  })()
  function clipTread(poly){
    for(const [a,b,c,d] of treadPlanes){
      const distance=p=>p[0]*a+p[1]*b+p[2]*c-d
      let prev=poly.at(-1),u=distance(prev)
      const inside=[]
      for(const p of poly){
        const v=distance(p)
        if((u>0)!==(v>0))inside.push(p.map((x,i)=>lerp(prev[i],x,u/(u-v))))
        if(v<=0)inside.push(p)
        prev=p;u=v
      }
      if(!inside.length)return
      poly=inside
    }
    return poly[0]
  }
  function gearPose(f){
    return {x:f.x,s:f.s,h:f.contact?f.axle:f.h,pitch:f.pitch,bank:f.bank,yaw:f.yaw,
      left:f.wheels.left.flex,right:f.wheels.right.flex,nose:f.wheels.nose.flex}
  }
  function wheelContact(f,site,previous,keys){
    const end=gearPose(f), start=previous||end
    const candidates=[],mesh=wheelMesh(site)
    const first=airframe({...start,env:f.env},start.h),last=airframe(f,end.h)
    for(const key of keys){
      const nose=key==='nose',along=nose?wheelbase:0,r=nose?7/12:8.75/12
      const a=first(along,r+start[key],gear[key]),b=last(along,r+end[key],gear[key])
      // Enclose both poses, including the shoulders at any bank angle.
      const min=a.map((v,i)=>Math.min(v,b[i])-r-.05),max=a.map((v,i)=>Math.max(v,b[i])+r+.05)
      const nearby=mesh.filter(({lo,hi})=>lo[1]<=max[1] && hi[1]>=min[1] &&
        lo[0]<=max[0] && hi[0]>=min[0] && lo[2]<=max[2] && hi[2]>=min[2])
      if(nearby.length)candidates.push({key,along,r,nearby})
    }
    if(!candidates.length)return false
    function at(t){
      const pose={env:f.env}
      for(const k in end)pose[k]=lerp(start[k],end[k],t)
      const point=airframe(pose,pose.h)
      const axes=[point(1,0,0),point(0,1,0),point(0,0,1)].map(([x,s,h])=>[x-pose.x,s-pose.s,h-pose.h])
      for(const {key,along,r,nearby} of candidates){
        const up=r+pose[key],span=gear[key],hub=point(along,up,span)
        for(const {tri} of nearby){
          const hit=clipTread(tri.map(p=>axes.map(([x,s,h],i)=>
            ((p[0]-hub[0])*x+(p[1]-hub[1])*s+(p[2]-hub[2])*h)/(i===2?1:r))))
          if(hit)return {pose,key,contact:point(along+r*hit[0],up+r*hit[1],span+hit[2])}
        }
      }
    }
    // A fast tire moves most of a foot per tick. Check the path between
    // samples, then stop the replay pose and pin at the first intersection.
    const steps=Math.max(1,Math.ceil(Math.hypot(end.s-start.s,end.x-start.x,end.h-start.h)*12))
    for(let i=0;i<=steps;i++){
      let hi=i/steps,lo=Math.max(0,(i-1)/steps),hit=at(hi)
      if(!hit)continue
      for(let j=0;j<8 && lo<hi;j++){
        const mid=(lo+hi)/2,earlier=at(mid)
        if(earlier){hi=mid;hit=earlier}
        else lo=mid
      }
      const {pose,key,contact:[x,s,h]}=hit
      for(const k of ['x','s','bank','pitch','yaw'])f[k]=pose[k]
      if(f.contact)f.axle=pose.h
      else f.h=pose.h
      for(const leg in gear)f.wheels[leg].flex=pose[leg]
      return {key,x,s,h}
    }
    return false
  }
  // Clip the remaining airframe segments against the solid wreck volumes.
  function wreckContact(f,site,a,b,part,rx,rs,rh){
    const delta=[b[0]-a[0],b[1]-a[1],b[2]-a[2]]
    for(const box of site.boxes){
      const center=[box.x,box.s,box.h], half=[box.rx+rx,box.rs+rs,box.rh+rh]
      let start=0, end=1
      for(let i=0;i<3;i++){
        const d=center[i]-a[i]
        if(Math.abs(delta[i])<1e-6){
          if(Math.abs(d)>half[i]){end=-1;break}
        }else{
          const t=d/delta[i], reach=half[i]/Math.abs(delta[i])
          start=Math.max(start,t-reach)
          end=Math.min(end,t+reach)
          if(end<start)break
        }
      }
      if(end<start)continue
      const at=(i,r)=>clamp(a[i]+start*delta[i],center[i]-r,center[i]+r)
      const x=at(0,box.rx)
      const side=part==='wing'||part==='tail' ? (start<.5?-1:1) : (x<f.x?-1:1)
      f.wreckHit={part,side,time:f.time,station:site.station,smoking:!!site.smoke,x,s:at(1,box.rs),h:at(2,box.rh)}
      missed(f,'Wreck strike')
      return true
    }
    return false
  }
  // Allow for yaw, the tire radius and a full step of forward travel.
  const nearSlab=(s,lip)=>s>=lip.s-7 && s<=lip.s+lip.width*lip.skew+lip.length+7
  function obstacleStrike(f,dt,previous) {
    const trees=f.env.trees, axle=f.contact?f.axle:f.h
    if(f.env.riverBend && !f.contact && f.s<0 && riverTerrain(f.s,f.x)>0 && axle<=riverTerrain(f.s,f.x)){
      missed(f,'Ridge strike')
      return true
    }
    // When low in the canyon, a wing or the cowling can hit the face
    // before any tire has settled. Leave normal touchdown to the gear.
    if(f.env.mesa && !f.contact && axle<5 && (f.s< -580 || f.s>3810 || f.x< -320 || f.x>530)){
      const point=airframe(f,axle)
      const rock=([x,s,h])=>h<0 && h<=mesaHeight(s,x)
      if(rock(point(8.7,2.5,0)) || rock(point(1.8,6.9,-18)) || rock(point(1.8,6.9,18))){
        missed(f,'Canyon impact')
        return true
      }
    }
    // An unloaded wheel can still strike concrete above the runway.
    // Test the whole step in flight and on rollout, retaining the slow
    // roll allowance for wheels that can ride up without folding.
    if(f.env.slabLips && axle<10 && f.speed>=16*KNOT)for(const lip of f.env.slabLips){
      if(!nearSlab(f.s,lip))continue
      const hit=wheelContact(f,lip,previous,['right'])
      if(!hit)continue
      f.fracture={...hit,edge:fractureEdge(f.env,hit.s),lip,time:f.time}
      f.departure={x:f.x,s:f.s,time:f.time}
      missed(f,'Right gear collapse')
      return true
    }
    if(!trees || (axle>94 && !(f.env.wall && f.x< -16)))return false
    const roll=f.bank*RAD, pitch=gearPitch(f), yaw=f.yaw*RAD
    const cb=Math.cos(roll), sb=Math.sin(roll), cp=Math.cos(pitch), sp=Math.sin(pitch)
    const cy=Math.cos(yaw), sy=Math.sin(yaw)
    if(f.env.wreck && axle<20)for(const site of f.env.wreck.sites){
      if(Math.abs(f.s-site.station)>46)continue
      const hit=wheelContact(f,site,previous,['left','nose','right'])
      if(hit){
        const {key:part,x,s,h}=hit
        f.wreckHit={part,side:x<f.x?-1:1,time:f.time,station:site.station,smoking:!!site.smoke,x,s,h}
        missed(f,'Wreck strike')
        return true
      }
      const point=airframe(f,axle)
      if(wreckContact(f,site,point(.7,7,-18),point(.7,7,18),'wing',.1,2,.22) ||
         wreckContact(f,site,point(-6,3.8,0),point(8,3.8,0),'body',1.9,.75,1.9) ||
         wreckContact(f,site,point(-15,4.7,-5.7),point(-15,4.7,5.7),'tail',.1,1.45,.2))return true
    }
    if(f.env.wall && f.x< -16){
      const check=(along,y,span,part)=>{
        const up=y*cb-span*sb, right=y*sb+span*cb, fore=along*cp-up*sp
        const s=f.s+fore*cy-right*sy, h=axle+along*sp+up*cp
        const x=f.x+fore*sy+right*cy
        if(x>rockLimit(f.env.wall,s,h))return false
        f.rockHit={side:-1,part,along,span,y,s}
        missed(f,'Rock strike')
        return true
      }
      if(check(.7,7,-18,'wing') || check(-15,4.7,-5.7,'tail') ||
         check(8,3.8,0,'body') || check(0,.63,-4.1,'left'))return true
    }
    // Find the closest point on each projected segment. Include the chord
    // and trunk, so a fast glancing pass cannot slip between sample points.
    let leftBrush,rightBrush
    function segment(tree,along,y,z,dx,dz,r,part,dy=0){
      const up=y*cb-z*sb, right=y*sb+z*cb
      const dUp=dy*cb-dz*sb
      const fore=along*cp-up*sp, dFore=dx*cp-dUp*sp, dRight=dz*cb+dy*sb
      const ds=tree.s-f.s-(fore*cy-right*sy), lateral=tree.x-f.x-(fore*sy+right*cy)
      const a=dFore*cy-dRight*sy, b=dFore*sy+dRight*cy
      const t=dx||dz?clamp((a*ds+b*lateral)/(a*a+b*b),0,1):0
      const height=axle+(along+dx*t)*sp+(up+dUp*t)*cp
      const side=(z+dz*t || tree.x-f.x)<0?-1:1
      if(height>tree.h+.15)return false
      const {wood,crown}=treeProfile(tree,height)
      // Only the chord extends forward of a wingtip. A circle with that
      // radius at the ends used to add almost 1½ feet of invisible span.
      const x=ds-a*t,zOff=lateral-b*t
      const edge=part==='wing'||part==='tail'
      const foreOffset=x*cy+zOff*sy, cross=zOff*cy-x*sy
      const chord=part==='wing'?2.22-.5*clamp((Math.abs(z+dz*t)-9.5)/8.54,0,1):1.42
      const d=edge?Math.hypot(Math.max(0,Math.abs(foreOffset)-chord),cross)-.055:Math.hypot(x,zOff)-r
      // A glancing scrape along bark is still a tug. Require overlap
      // into the solid core to hand flight control to the crash solver.
      if(!wood || d>wood*.82){
        // Sparse outer needles should not drag an otherwise clear wing.
        const radius=crown-Math.min(.18,crown*.1)
        if(radius<=0||d>=radius)return false
        const depth=clamp((radius-d)/Math.max(.3,radius),0,1)
        const hit={tree,side,part,span:z+dz*t,along:along+dx*t,y:y+dy*t,depth,height}
        if(side<0){if(!leftBrush||leftBrush.depth<depth)leftBrush=hit}
        else if(!rightBrush||rightBrush.depth<depth)rightBrush=hit
        return false
      }
      f.treeHit={tree,side,part,along:along+dx*t,span:z+dz*t,y:y+dy*t}
      missed(f,'Tree strike')
      return true
    }
    // Stations increase monotonically. Advance a per-flight cursor so
    // even dense forest costs only a short slice of trees per physics tick.
    let index=f.treeIndex??trees.length-1
    while(index>=0 && trees[index].s<f.s-34)index--
    f.treeIndex=index
    for(let i=index;i>=0;i--){
      const tree=trees[i]
      if(tree.s>f.s+34)break
      if(Math.abs(tree.x-f.x)>35 || axle>tree.h+14)continue
      if(f.lightningHit){
        const side=Math.sign(f.lightningHit.bearing)
        const drop=wingDrop(f.lightningHit,f.time,.7,18*side)
        if(segment(tree,.7,7,-18*side,0,27.6*side,1.45,'wing') ||
           segment(tree,.7,7,9.6*side,0,(8.4-.21*drop)*side,1.45,'wing',-drop))return true
      }else if(segment(tree,.7,7,-18,0,36,1.45,'wing'))return true
      if(segment(tree,-5,3.8,0,13,0,1.9,'body') ||
         segment(tree,-15,4.7,-5.7,0,11.4,1,'tail'))return true
      if(Math.abs(tree.x-f.x)<20 && axle<tree.h+4){
        for(const key of ['left','right','nose']){
          const x=key==='nose'?wheelbase:0
          if(segment(tree,x,.63,gear[key],0,0,.65,key))return true
        }
      }
    }
    if(leftBrush)brush(f,leftBrush,dt)
    if(rightBrush)brush(f,rightBrush,dt)
    return false
  }
  function wheelEvent(f,key,sink) {
    const event={key,time:f.time,s:f.s,sink:Math.max(0,sink),speed:groundVelocity(f).s/KNOT}
    f.touches.push(event)
    if(key==='nose')f.noseSink=Math.max(f.noseSink,event.sink)
  }
  // Manual-only recordings before the slip model existed on High Mesa alone.
  const manualPedals=f=>f.manualRudder && (f.env.mesa || f.pedalModel)
  // Full-pedal slip angle. The tail loses authority as the flow slows.
  const pedalSlip=f=>f.mesaV2?15*clamp(airspeed(f)/f.env.trim,.45,1.1):f.slipModel?15:8
  // Crossflow over the fuselage grows with airspeed and sin(beta).
  // Broadside drag builds progressively, leaving room for small corrections.
  const slipDrag=(q,sinBeta)=>q*sinBeta*sinBeta*(18+86*Math.abs(sinBeta))
  // Differential drag on the rising wing yaws the nose away from the
  // turn before roll rate builds. Keep the small-input roll-rate term
  // and progressively add this second moment for larger deflections.
  const adverseYaw=turn=>4.5*turn*smooth((Math.abs(turn)-.3)/.6)
  const slipRoll=f=>f.slipModel?.22*(f.yaw-f.track):0
  const acrossTires=(x,s,yaw)=>x*Math.cos(yaw*RAD)-s*Math.sin(yaw*RAD)
  const decrab=(f,forward)=>smooth((42-f.h)/37)*Math.atan2(f.wind.cross,forward)/RAD
  const noseGrip=load=>smooth(load/(.1*G))
  // Keep angular momentum across the air/ground transition and bounces.
  // The restoring moment follows dynamic pressure. No runway heading or
  // centerline is fed back into the controls.
  function pedalYaw(f,dt,error,q,tireMoment=0,tailShare=1) {
    const pressure=clamp(q,0,1.45)
    const tail=32*pressure*error*tailShare
    const damping=9*Math.sqrt(pressure)
    // Tire moment is per unit mass. Use a 4 ft effective yaw radius
    // of gyration and convert the angular acceleration to degrees.
    f.yawRate+=dt*(tail+tireMoment/(16*RAD)-damping*f.yawRate)
    f.yaw+=dt*f.yawRate
  }
  // Surface terms are dimensionless ratios to normal load. The grass
  // wheel tracks use the same wandering center as the rendered ruts.
  const trackShift=s=>.22*Math.sin(s*.036)+.08*Math.sin(s*.17)
  const asphalt={corner:.58,braking:.34,rolling:.022}
  function tireSurface(env,s,x,speed){
    if(env.cliff){
      const water=wetness(s)
      const film=water*smooth((speed/KNOT-25)/18)
      return {corner:.58-.12*water-.20*film,braking:.385-.10*water-.205*film,rolling:.022+.005*film}
    }
    if(env.grass){
      const rut=Math.abs(Math.abs(x-trackShift(s))-4.1)
      const soft=smooth((rut-.35)/1.4)
      const shoulder=smooth((Math.abs(x)-5.6)/9)
      return {corner:.47-.09*soft-.06*shoulder,braking:.318-.04*soft,
        rolling:.043+.023*soft+.033*shoulder}
    }
    return asphalt
  }
  const taxiSpeed=8*KNOT
  function pedalTires(f,dt,loads,q,slip,side,drag,bank,pullSide) {
    // Each contact patch takes time to develop cornering force. Unloading
    // removes grip immediately, including an upwind wheel skipping free.
    function traction(key,surface){
      // On rutted strips, a momentary skip removes the force but doesn't
      // restart the full spin-up delay. A real bounce resets all three.
      if(loads[key]>0)f.grip[key]=Math.min(1,f.grip[key]+dt/.14)
      else f.grip[key]=f.env.grass?Math.max(0,f.grip[key]-dt/.09):0
      return surface.corner*loads[key]*smooth(f.grip[key])
    }
    const modern=f.recordGeneration>=6
    const pavement=key=>{
      if(!modern || !f.env.grass)return asphalt
      const p=tire(f,key)
      return tireSurface(f.env,p.s,p.x,f.speed)
    }
    const left=pavement('left'), right=pavement('right'), front=pavement('nose')
    const l=traction('left',left), r=traction('right',right)
    const mains=l+r, nose=traction('nose',front)
    const aft=wheelbase*.18, ahead=wheelbase-aft
    const rate=f.yawRate*RAD, speed=Math.max(f.speed,20)
    // More steering travel at taxi speed. The fork takes up a pedal
    // change progressively, and can steer only under load.
    const steer=(4+6*smooth((52-f.speed/KNOT)/40))*f.rudder
    if(modern)f.fork=damp(f.fork??steer,steer,10,dt)
    const mainSlip=acrossTires(f.sideSpeed,f.speed,f.yaw)-aft*rate
    const noseSlip=acrossTires(f.sideSpeed,f.speed,f.yaw+(modern?f.fork:steer))+ahead*rate
    const fraction=Math.tanh(34*mainSlip/speed)
    const mainForce=mains*fraction
    const noseForce=nose*Math.tanh(34*noseSlip/speed)
    let brake,brakeYaw=0
    if(modern){
      // Each main shares its available grip between braking and cornering.
      // The nose rolls freely. A heavily loaded wheel in soft ground has
      // extra rolling resistance even before the automatic brakes ramp up.
      const reserve=Math.sqrt(Math.max(0,1-fraction*fraction))
      const ramp=autoBrake(f.brakeTime,1,1)
      const lb=Math.min(ramp*loads.left*left.braking,l*reserve)
      const rb=Math.min(ramp*loads.right*right.braking,r*reserve)
      const lr=loads.left*left.rolling, rr=loads.right*right.rolling
      brake=lb+rb
      drag+=lr+rr+loads.nose*front.rolling
      // Unequal resistance at the mains pulls toward the loaded side.
      // Fade this torque near rest and smooth pitch over broken pavement.
      brakeYaw=gear.right*((rb+rr)-(lb+lr))*smooth(f.speed/12)
      f.brakeLoad=damp(f.brakeLoad??0,brake,7,dt)
    }else{
      const water=f.env.cliff ? wetness(f.s)*smooth((f.speed/KNOT-25)/18) : 0
      const braking=autoBrake(f.rollTime,loads.left+loads.right,f.env.cliff ? .36-.28*water : undefined)
      brake=Math.min(braking,Math.sqrt(Math.max(0,mains*mains-mainForce*mainForce)))
    }
    const acceleration=side-mainForce-noseForce+pullSide*4
    f.sideSpeed+=dt*acceleration
    // Blend directional control by airflow and the grip moment available
    // at each axle. The nose tire has a longer arm, but contributes nothing
    // until it loads up. A bounce immediately restores airborne authority.
    // The previous model suppressed 96% of the tail at 22% wheel load.
    const resistance=(mains+nose*ahead/aft)/(.58*G)
    const tailShare=f.rolloutV2 ? q/Math.max(1e-6,q+5*resistance)
      : 1-.96*clamp((mains+nose)/(.58*.22*G),0,1)
    pedalYaw(f,dt,pedalSlip(f)*f.rudder-slip/RAD,q,aft*mainForce-ahead*noseForce+brakeYaw,tailShare)
    const tireDrag=(mainForce*mainSlip+noseForce*noseSlip)/speed
    f.speed=Math.max(0,f.speed-dt*(drag+brake+slipDrag(q,Math.sin(slip))+tireDrag))
    f.tireScrub=smooth((Math.abs(mainSlip)-.8)/6.2)*smooth(mains/(.58*.35*G))
    f.sideG=damp(f.sideG,acceleration/G-Math.sin(bank),9,dt)
  }
  // Use a unit load for the tire friction coefficient in crash replay.
  const autoBrake=(rollTime,load=1,grip=.34)=>grip*load*smooth((rollTime-1.5)/1.5)
  // Resolve three independent struts. Lift can unload them again.
  function rollout(f,dt,previous) {
    const modern=f.recordGeneration>=6
    f.rollTime+=dt
    if(modern)f.brakeTime=(f.brakeTime??0)+dt
    f.wind=wind(f.start,f.s,f.time,0,f.env,f.x)

    const patch=f.env.cliff?{}:null,dh=heights(f,patch), loads={}
    let total=0
    for(const key of Object.keys(gear)){
      const leg=f.wheels[key], nose=key==='nose'
      if(patch?.[key]===0){
        leg.down=false;leg.flex=0;loads[key]=0
        continue
      }
      const compression=clamp(-f.axle-dh[key],0,.65)
      const rise=groundRise(f,key)
      const rate=f.suspensionRate+wheelRate(f,key)-rise
      if(compression>0 && !leg.touched){
        wheelEvent(f,key,-rate*60)
        leg.touched=true
      }
      leg.down=compression>0
      leg.flex=compression
      // Progressive spring and velocity damping. A tire cannot pull on
      // the pavement during extension. The nose strut absorbs more energy.
      const spring=(nose?130:160)*compression*(1+3*compression**2)
      const damper=(nose?9:4.2)*rate
      loads[key]=leg.down ? Math.max(0,spring-damper)*2300/f.env.weight*(patch?.[key]??1) : 0
      total+=loads[key]
    }

    // Air loads persist during compression and unloading. Drag, tire
    // friction and braking act on the rolling speed over the pavement.
    const forward=f.speed+f.wind.head, lateral=f.sideSpeed-f.wind.cross
    const flow=airspeed(f)
    const q=(flow/f.env.trim)**2
    const up=f.suspensionRate+f.speed*f.env.slope-f.wind.up
    f.alpha=f.pitch-Math.atan2(up,Math.max(25,flow))/RAD
    f.separated=damp(f.separated,0,3,dt)
    const slip=f.yaw*RAD-Math.atan2(lateral,Math.max(1,forward))
    const beta=Math.sin(slip)
    const {lift:wingLift,drag}=aero(flow,f.alpha,0,f.separated,f.env.trim)
    const lift=f.slipModel?wingLift*(1-beta*beta):wingLift
    const bank=f.bank*RAD
    const normal=total+lift*Math.cos(bank)-G
    f.buffet=damp(f.buffet,normal,6,dt)
    f.suspensionRate+=dt*normal
    f.axle+=dt*f.suspensionRate
    const mains=loads.left+loads.right
    // Forward weight transfer under braking loads the nose strut.
    const moment=(f.pull*72-5-3*(f.alpha-REST_PITCH))*q+7.5*loads.nose-1.45*mains-(modern?.65*(f.brakeLoad??0):0)
    f.pitchRate+=dt*(moment-4.4*f.pitchRate)
    f.pitch=clamp(f.pitch+dt*f.pitchRate,-6,19)
    const pullSide=f.branchPull||0
    // As the airplane slows, crossflow can still lift the upwind wing.
    // Aileron authority falls with dynamic pressure; the crosswind moment
    // instead follows forward speed times crossflow.
    let torque=(f.turn*100+f.wind.roll*2+1.1*f.wind.cross+pullSide*54)*q+7.5*(loads.left-loads.right)
    if(modern)torque+=1.1*f.wind.cross*(Math.sqrt(q)-q)
    f.rollRate+=dt*(torque-4.5*f.rollRate)
    f.bank+=dt*f.rollRate

    if(f.mesaV2){
      const side=lift*Math.sin(bank)+.62*G*q*beta
      pedalTires(f,dt,loads,q,slip,side,drag+(modern?0:.022*total)+G*f.env.slope,bank,pullSide)
    }else{
      // Share available grip between lateral tire scrub and auto braking.
      const tireSlip=f.slipModel?acrossTires(f.sideSpeed,f.speed,f.yaw):f.sideSpeed-f.speed*Math.sin(f.yaw*RAD)
      const grip=.58*total
      const scrub=clamp(7*tireSlip,-grip,grip)
      // On the Notch the mains recover braking grip from .08 in standing
      // water to .36 on dry pavement. Lateral grip stays the same.
      const water=f.env.cliff ? wetness(f.s)*smooth((f.speed/KNOT-25)/18) : 0
      const braking=autoBrake(f.rollTime,mains,f.env.cliff ? .36-.28*water : undefined)
      const brake=Math.min(braking,Math.sqrt(Math.max(0,grip*grip-scrub*scrub)))
      const side=lift*Math.sin(bank)+(f.slipModel?.62:.26)*G*q*beta
      f.sideSpeed+=dt*(side-scrub+pullSide*4)
      if(f.slipModel){
        // The mains straighten the airframe relative to its motion, not
        // the runway. Blend from aerodynamic yaw to nosewheel steering.
        const load=clamp(total/(.45*G),0,1)
        const tireAngle=Math.atan2(tireSlip,Math.max(f.speed,20))/RAD
        const tail=(pedalSlip(f)*f.rudder-slip/RAD)*clamp(q,0,1)*(1-.85*load)
        const steering=14*noseGrip(loads.nose)*f.rudder*smooth(f.speed/25)
        f.yaw+=dt*(clamp(8*load*tireAngle,-32,32)+2*tail+steering)
        const tireDrag=scrub*tireSlip/Math.max(20,f.speed)
        f.speed=Math.max(0,f.speed-dt*(slipDrag(q,beta)+tireDrag))
      }else if(manualPedals(f)){
        // While the nose is up the crosswind still acts on the tail. Transfer
        // directional control to the steering linkage as the nose strut loads.
        // The tires can only change the path through the shared grip above.
        const steer=noseGrip(loads.nose)
        const authority=clamp(q,0,1)*(1-.75*clamp(mains/(.25*G),0,1))
        const tail=Math.atan2(lateral,Math.max(1,forward))/RAD+pedalSlip(f)*f.rudder
        const targetYaw=5*pullSide+((1-steer)*authority*tail+steer*6*f.rudder*smooth(f.speed/25))
        f.yaw=damp(f.yaw,targetYaw,1.6+2*clamp(total/G,0,1),dt)
      }else f.yaw=damp(f.yaw,5*pullSide,1.6+2*clamp(total/G,0,1),dt)
      f.speed=Math.max(0,f.speed-dt*(drag+.022*total+brake+G*f.env.slope))
    }
    f.s+=dt*f.speed
    f.x+=dt*f.sideSpeed
    if(obstacleStrike(f,dt,previous))return
    if(overEdge(f))return
    f.rollOffset=Math.max(f.rollOffset,Math.abs(f.x))
    f.rollBank=Math.max(f.rollBank,Math.abs(f.bank))
    // A saved roll over open air still costs points. Remember any excessive
    // bank over solid ground even if a later swing goes over the cliff.
    if(f.env.cliff && Math.abs(f.bank)>11 && !bankOverCliff(f))f.bankedOverLand=true
    const grounded=f.wheels.left.down && f.wheels.right.down && f.wheels.nose.down
    f.settledTime=grounded ? f.settledTime+dt : 0
    const damage=strike(f)
    if(damage)f.strike=damage
    const fullStop=f.env.grass || f.env.engineOut
    const finished=fullStop ? f.speed<.5 : modern ? Math.hypot(f.speed,f.sideSpeed)<=taxiSpeed : f.rollTime>=6
    if(fullStop && !f.env.cliff && f.s+wheelbase>f.env.length)missed(f,'Overrun')
    else if(damage)missed(f,damage)
    else if(f.s>(f.env.cliff?endPanel.end:f.env.length) || offStrip(f))missed(f,'Left the runway')
    else if(f.settledTime>=1 && finished){
      if(fullStop)f.speed=f.sideSpeed=0
      f.ended=true
    }
    else if(!total && airborneAgain(f)){
      // Once all three tires clear the surface, carry the real rebound
      // velocity and attitude into free flight. Ignore suspension chatter.
      relativeMotion(f,groundVelocity(f),f.suspensionRate+f.speed*f.env.slope,f.wind)
      f.h=f.axle
      f.vz=f.suspensionRate
      f.contact.liftAtRelease=lift*Math.cos(bank)/G
      if(modern){
        f.contact.releaseTime=f.time
        f.brakeLoad=0
      }
      f.contact=null
      f.bounceHeight=Math.max(f.bounceHeight,clearance(f))
      f.bounces++
      f.rollTime=f.settledTime=0
      if(f.mesaV2){
        f.grip.left=f.grip.right=f.grip.nose=0
        f.tireScrub=0
      }
      for(const wheel of Object.values(f.wheels)){
        wheel.down=wheel.touched=false
        wheel.flex=0
      }
    }
  }
  // A brief skip between heaved slabs unloads the brakes but shouldn't
  // reset the entire braking delay or score as a second landing. Keep the
  // initial touchdown and stronger rebounds on the usual bounce model.
  function airborneAgain(f){
    const skip=f.env.cliff && f.rollTime>.65 && f.suspensionRate<2
    const gap=skip ? .20 : f.env.grass && f.suspensionRate<.45 ? .16 : 1/12
    return clearance(f)>gap
  }
  // Fraction of induced drag relieved. Wheel clearance is different from
  // wing height. Interpolate the approximate handbook trend with a smooth fit.
  function groundEffect(h) {
    const ratio = (Math.max(0,h) + WING_HEIGHT) / SPAN
    return .56 / (1 + (ratio / .218) ** 2.38)
  }
  const parasite = 2.04, induced = 1.86
  const approachThrust = parasite + induced + G * Math.sin(FINAL)
  function attachedLift(alpha) {
    // Blend into peak lift with zero slope at the critical angle.
    const slope=.09, limit=TRIM_ALPHA+(CL_MAX-1)/slope
    const width=2*(CRITICAL-limit)
    if(alpha<=CRITICAL-width)return Math.max(-.55,1+slope*(alpha-TRIM_ALPHA))
    return CL_MAX-slope*Math.max(0,CRITICAL-alpha)**2/(2*width)
  }

  // Approximate the pneumatic inlet using the wing's angle of attack.
  // At the current lift demand, Vstall / V = sqrt(CL / CLmax). The margin
  // shrinks under load even above the usual approach-to-stall speed.
  function stallWarning(f) {
    if (f.stalled) return 1
    const ratio = Math.sqrt(Math.max(0, attachedLift(f.alpha)) / CL_MAX)
    const margin = f.speed / KNOT * (1 - ratio)
    // A small dead band keeps the horn from chattering near onset.
    if (margin > (f.warning ? 6.8 : 6.2)) return 0
    return .42 + .58 * smooth((6.2 - margin) / 3)
  }
  function aero(speed, alpha, height, separation, trim=TRIM) {
    const q = (speed / trim) ** 2
    const relief = groundEffect(height)
    const attached = attachedLift(alpha)
    const cl = attached * (1 + .19 * relief) * (1 - .64 * separation)
    const lift = G * Math.cos(FINAL) * q * cl
    const drag = q * (parasite + induced * cl * cl * (1 - relief) + 12 * separation)
    return { lift, drag, relief }
  }
  const noseImpact=hit=>hit.first.includes('nose') && (hit.sink>500 || hit.pitch<REST_PITCH-7)
  function impact(f, sink) {
    const dh=heights(f), v=groundVelocity(f)
    const low=Math.min(...Object.values(dh))
    const keys=Object.keys(dh).filter(k=>dh[k]-low<.004)
    const rises=keys.map(k=>groundRise(f,k))
    const rates=keys.map((k,i)=>Math.max(0,sink+60*(rises[i]-wheelRate(f,k))))
    keys.forEach((key,i)=>wheelEvent(f,key,rates[i]))
    f.axle=-low
    const c = {
      sink: Math.max(...rates), first:keys, lateral:v.x, pitch:f.pitch-slopeAngle(f), bank:f.bank, drift:f.yaw, cross:f.wind.cross/KNOT,
      speed:f.speed/KNOT, x:f.x, s:f.s, time:f.time, stalled:f.stalled
    }
    if(f.slipModel)c.scrub=acrossTires(v.x,v.s,f.yaw)
    if(f.recordGeneration>=6 && f.bounces){
      // Tire grip still starts from zero. Keep the automatic brake timer
      // paused through a brief skip and fade its credit on longer rebounds.
      const airborne=f.time-f.impacts.at(-1).releaseTime
      f.brakeTime*=1-smooth((airborne-.35)/.65)
    }
    f.impacts.push(c)
    f.h = f.warning = f.power = 0
    const onRock=f.env.mesa && keys.some(k=>{
      const {x,s}=tire(f,k)
      return mesaHeight(s,x)<0
    })
    const onWater=f.env.riverBend && f.s<0 && Math.abs(f.x-riverWater(f.s))<62.5 || f.env.lake && keys.some(k=>{
      const {x,s}=tire(f,k)
      return s<=valleyShore(x)
    })
    const damage=onRock || onWater ? null : strike(f)
    if(damage)f.strike=damage
    const excessive=c.sink>900 || c.pitch < REST_PITCH-7
    if(onRock)missed(f,'Canyon impact')
    else if(onWater)missed(f,'Lake impact')
    else if (f.stalled && excessive) missed(f, 'Stall at impact')
    else if (f.s < 0) missed(f, 'Short of the runway')
    else if (f.s > f.env.length) missed(f, 'Beyond the runway')
    // A crash takes precedence over a simultaneous edge violation.
    else if (damage) missed(f, damage)
    else if (excessive) missed(f, 'Excessive impact')
    else if (offStrip(f,keys)){
      if(noseImpact(c)){
        f.excursion=null
        missed(f,'Nose gear collapse')
      }else missed(f,'Off the runway')
    }
    f.contact = c
    f.stalled = false
    f.vz = f.gamma = 0
    f.speed = Math.max(0,v.s)
    f.sideSpeed=v.x
    f.suspensionRate=-sink/60
    for(const key of keys)f.wheels[key].touched=true
  }
  // Start measuring after the initial alignment. Count overlapping errors
  // once for the score, but track each cause for the debrief. No per-frame log.
  function trackApproach(f,height,dt) {
    if(f.env.engineOut || f.env.riverBend){
      if(f.time<2)return
      const a=f.approach, goal=guide(f), pathError=f.h-goal.h, speedError=(f.speed-f.env.trim)/KNOT
      // Allow different turn/slip schedules. Tighten near the runway.
      const far=smooth(-f.s/1400)
      const errors={high:pathError>10+56*far,low:pathError< -10-56*far,
        offset:Math.abs(f.x-goal.x)>24+116*far,bank:Math.abs(f.bank)>9+23*far,
        speed:Math.abs(speedError)>6+7*far}
      if(f.recordGeneration>=6 && f.env.riverBend){
        // Judge sustained lateral acceleration in the bends. The later
        // wing-low crosswind correction is a deliberate sideslip.
        a.coordination??=0
        const turning=Math.abs(f.bank)>8 || Math.abs(f.rollRate)>5
        errors.coordination=f.s< -680 && turning && Math.abs(f.sideG)>.02
      }
      a.engineOut=f.env.engineOut
      a.highEntry=f.env.engineOut && !f.env.legacyApproach
      a.route=true
      a.seconds+=dt
      if(Object.values(errors).some(Boolean))a.outside+=dt
      for(const key in errors)if(errors[key])a[key]+=dt
      if(f.s>=0 && height<runway.idleHeight){
        const v=groundVelocity(f)
        f.idle=true
        a.idle={pathError,speedError,x:f.x,bank:f.bank,yaw:f.yaw,vz:f.vz,kias:kias(f),
          track:Math.atan2(v.x,v.s)/RAD,cross:f.wind.cross/KNOT}
      }
      return
    }
    if(f.s < f.env.aim-2200)return
    // Allow the speed to wind down during the slip. Score the resulting
    // approach, not the position or duration of a particular pedal input.
    const slowing=f.env.shortPine?6*smooth((f.s+800)/800):0
    const a=f.approach, pathError=f.h-path(f.s,f.env), speedError=(f.speed-f.env.trim)/KNOT+slowing
    if(f.env.shortPine)a.shortPine=true
    const offLine=Math.abs(f.x)>a.lineLimit
    const banked=Math.abs(f.bank)>9, offSpeed=Math.abs(speedError)>6
    a.seconds+=dt
    if(pathError>a.pathLimit)a.high+=dt
    if(pathError< -a.pathLimit)a.low+=dt
    if(offLine)a.offset+=dt
    if(banked)a.bank+=dt
    if(offSpeed)a.speed+=dt
    if(Math.abs(pathError)>a.pathLimit || offLine || banked || offSpeed)a.outside+=dt
    if(f.s>=0 && height<runway.idleHeight){
      f.idle=true
      a.idle={pathError,speedError,x:f.x,bank:f.bank,yaw:f.yaw,vz:f.vz,kias:kias(f)}
      if(f.slipModel){
        const v=groundVelocity(f)
        a.idle.track=Math.atan2(v.x,v.s)/RAD
        if(f.rolloutV2)a.idle.cross=f.wind.cross/KNOT
      }
    }
  }
  function advance(f, input, dt) {
    if (f.ended) return
    // Signed feet carried by the crosswind. Integrate on the flight clock
    // so easing out of a gust never unwinds the motion of the clouds.
    f.windTravel+=f.wind.cross*dt
    f.time += dt
    f.pull = damp(f.pull, clamp(input.pull, -1, 1), 13, dt)
    f.turn = damp(f.turn, clamp(input.turn, -1, 1), 13, dt)
    if(manualPedals(f)){
      // Limit physical pedal travel for all input sources, including replays.
      const delta=clamp(input.rudder??0,-1,1)-f.rudder
      const travel=(delta*f.rudder<0?4:2)*dt
      f.rudder+=clamp(delta,-travel,travel)
    }
    if(f.branchGrip || f.branchPull){
      f.branchPull=damp(f.branchPull||0,f.branchGrip,8,dt)
      f.branchGrip=damp(f.branchGrip,0,3.7,dt)
      if(Math.abs(f.branchGrip)+Math.abs(f.branchPull)<.0001)f.branchGrip=f.branchPull=0
    }
    const nearObstacle=f.env.slabLips?.some(lip=>nearSlab(f.s,lip)) ||
      f.env.wreck?.sites.some(site=>Math.abs(f.s-site.station)<46)
    const previous=nearObstacle?gearPose(f):null
    if (f.contact) return rollout(f, dt, previous)
    if(f.directStrike && f.time>=f.directStrike.time)f.lightningHit=f.directStrike
    const damaged=f.lightningHit, weakSide=damaged?Math.sign(damaged.bearing):0

    const w=wind(f.start,f.s,f.time,f.h,f.env,f.x)
    relativeMotion(f,groundVelocity(f),f.speed*Math.sin(f.gamma)+f.wind.up,w)
    // Elevator moment fights the airplane's tendency to return to trimmed AoA.
    // No speed governor. Pulling trades kinetic energy for height and drag.
    const q = (f.speed / f.env.trim) ** 2
    // Aileron deflection commands a roll rate. Centering the yoke no
    // longer snaps the wings level. Countersteer to stop the bank.
    // Unequal lift rolls the aircraft toward the damaged panel. The
    // remaining aileron can slow the roll, but has much less authority.
    const pullSide=f.branchPull||0
    const rollCommand = ((damaged?14:32)*f.turn - .22*f.bank + f.wind.roll + weakSide*44 + pullSide*25 + slipRoll(f)) * Math.sqrt(q)
    f.rollRate = damp(f.rollRate, rollCommand, 5.4, dt)
    const limit=damaged?86:35
    f.bank = clamp(f.bank + f.rollRate*dt, -limit, limit)
    const alpha = f.pitch - f.gamma / RAD
    // Give forward pressure more authority through mid travel. Below
    // trim, let the descent steepen instead of rapidly leveling the nose.
    // The speed change still comes from gravity, thrust and drag below.
    const push = Math.max(0, -f.pull)
    const pitchError = f.pitch - TRIM_PITCH
    const elevator = 19.5 * f.pull - 5 * push * (1 - push)
    const moment = elevator - (alpha - TRIM_ALPHA) - (pitchError < 0 ? .19 : .32) * pitchError
    const response = q * (2300/f.env.weight) * (1 + .48 * smooth(push * 5))
    const accel = 12 * response * moment - 6 * Math.sqrt(response) * f.pitchRate - 75 * f.separated
    f.pitchRate = clamp(f.pitchRate + accel * dt, -30, 24)
    f.pitch = clamp(f.pitch + f.pitchRate * dt, -26, 25)
    f.alpha = f.pitch - f.gamma / RAD
    // Hysteresis keeps flow separated until the angle has actually decreased.
    if (f.alpha >= CRITICAL) {
      f.stalled = f.hadStall = true
      if(f.idle)f.landingStall??=kias(f)
      else f.approach.stall??=kias(f)
    }
    if (f.alpha < CRITICAL - 3.2) f.stalled = false
    f.warning = stallWarning(f)
    f.separated = damp(f.separated, f.stalled ? 1 : 0, f.stalled ? 6 : 3, dt)
    const height=clearance(f)
    if(!f.idle)trackApproach(f,height,dt)
    if (f.h < runway.roundoutHeight && f.s >= 0 && f.roundout === null) f.roundout = f.time
    if (f.flareTime === null && !f.impacts.length && f.pitch > TRIM_PITCH + 1.5 && f.pull>.04 && f.idle) f.flareTime = f.time

    const terrain=f.env.mesa || f.env.lake
    const ground=terrain?relief(f.env,f.s,f.x):0
    const {lift:intactLift,drag,relief:effect}=aero(f.speed,f.alpha,f.h-ground,f.separated,f.env.trim)
    // Bank redirects lift. Only the component of airflow across the
    // wing chord contributes to its dynamic pressure in a slip.
    const slip=Math.sin((f.yaw-f.track)*RAD)
    const lift=intactLift*(damaged?.72:1)*(f.slipModel?1-slip*slip:1)
    f.groundEffect=effect
    const bank = f.bank * RAD
    f.power = f.idle ? 0 : Math.min(f.power,approachPower(f.s,height))
    // Allow for the longer, banked approach before resuming the normal
    // automatic power schedule on short final.
    // Coordinating the bends sheds less energy than skidding around them.
    const bankPower=f.recordGeneration>=6?1.3:1.75
    const bendPower=f.env.riverBend?.26*smooth(-f.s/720)+bankPower*Math.sin(f.bank*RAD)**2:0
    const thrust = f.power * (approachThrust+bendPower)
    const oldH=f.h, oldV=f.vz
    const normal=lift * Math.cos(bank) - G * Math.cos(f.gamma)
    // Rudder slip produces a side force and drag, not an instantaneous
    // change of track.
    const side=(f.slipModel?.62:.26)*G*q*slip
    const along=thrust - drag - (damaged?4*q:0) - side*slip - (f.slipModel?slipDrag(q,slip):0) - G * Math.sin(f.gamma)
    f.gamma += dt * normal / f.speed
    f.speed = Math.max(1, f.speed + dt * along)
    f.minSpeed=Math.min(f.minSpeed,f.speed)
    f.buffet=damp(f.buffet,normal,5,dt)
    const forward=f.speed*Math.cos(f.gamma)
    f.track+=dt*((lift*Math.sin(bank)+side)/(RAD*Math.max(1,forward))+pullSide*6)
    const v=groundVelocity(f)
    const correction=manualPedals(f)?pedalSlip(f)*f.rudder:decrab(f,forward)
    if(f.mesaV2){
      const adverse=f.recordGeneration>=6?adverseYaw(f.turn):0
      pedalYaw(f,dt,f.track+correction-.08*f.rollRate+weakSide*6*q+pullSide*5-f.yaw-adverse,q)
      f.sideG=damp(f.sideG,side/G,9,dt)
    }else f.yaw=damp(f.yaw,f.track+correction-(f.slipModel?.08:.032)*f.rollRate+weakSide*6*q+pullSide*5,4,dt)
    f.vz=f.speed*Math.sin(f.gamma)+w.up-(f.s>=0?f.env.slope*v.s:0)
    f.h+=.5*(oldV+f.vz)*dt
    const floor=firstHeight(f)
    if (f.bounces) f.bounceHeight = Math.max(f.bounceHeight, f.h-floor)
    else if (f.idle && f.vz > 0) f.balloon += f.vz * dt
    // A steep rock face can rise several feet in one physics step. Sweep
    // the wheels against the new elevation before handing off to impact.
    const ahead=terrain && f.h<5?firstHeight({...f,s:f.s+v.s*dt,x:f.x+v.x*dt}):floor
    const closing=oldH-f.h+ahead-floor
    const portion=f.h<=ahead && closing>0?clamp((oldH-floor)/closing,0,1):1
    f.s += v.s * dt * portion
    f.x += v.x * dt * portion
    if(obstacleStrike(f,dt,previous))return
    if(damaged && strike(f,f.h)==='Wing strike')return missed(f,'Wing strike')
    if (f.h <= ahead) {
      if(overEdge(f))return
      impact(f, -(oldV + (f.vz - oldV)*portion) * 60)
    // A plane already falling below the rim should reach real rock,
    // even after drifting beyond the usual off-course boundary.
    } else if (f.time>56 || !(f.env.mesa && f.h<0) &&
      (Math.abs(f.x)>(f.env.riverBend?1300:f.env.engineOut||f.env.mesa?920:340) || Math.abs(f.yaw)>(damaged?88:f.env.riverBend?62:35) ||
      f.s>f.env.length+(f.env.night?100:f.env.mesa?650:0))) {
      missed(f, 'Approach discontinued')
    }
  }

  // A soft first wheel can conceal a heavy second main during rollout.
  function mainSink(f) {
    return f.touches.reduce((peak,t)=>t.key==='nose'?peak:Math.max(peak,t.sink),0)
  }
  // These are challenge rules, not aircraft limits or certification standards.
  function hardestImpact(f) {
    return f.impacts.reduce((worst,c) => !worst || c.sink > worst.sink ? c : worst, f.contact)
  }
  // [letter, minimum points, maximum landing cost]. A+ has its own
  // precision checks. Lower cost means a softer, better aligned arrival.
  const bands=[
    ['A+',950,-1],['A',900,65],['A-',850,92],
    ['B+',800,115],['B',750,140],['B-',700,165],
    ['C+',600,205],['C',500,245],['C-',400,285],
    ['D+',335,330],['D',265,400],['D-',200,Infinity]
  ]
  function scoreLetter(points){
    return bands.find(([,floor])=>points>=floor)?.[0] || 'F'
  }
  const slipBankLimit=cross=>Math.min(4,1+.4*Math.abs(cross))
  // The precision score shouldn't charge for holding a wing low. Taper
  // the allowance in light wind. Old recordings have no idle wind sample.
  function bankError({bank,cross}){
    const correction=bank*cross<0?Math.min(.65*Math.abs(cross),slipBankLimit(cross)):0
    return Math.max(0,Math.abs(bank)-correction)
  }
  function crosswindTouchdown(f){
    const hit=f.impacts[0]
    if(!f.rolloutV2 || !hit || hit.first.includes('nose') || !Number.isFinite(hit.cross))return null
    const knots=Math.abs(hit.cross)
    if(knots<1.5)return null
    // Positive cross carries the airplane right, so the wind is FROM the left.
    // Use first contact, not the worst bounce or the wind at the end of rollout.
    const side=hit.cross>0?'left':'right'
    const first=hit.first.find(key=>key==='left'||key==='right')
    if(!first)return null
    const other=first==='left'?'right':'left'
    const next=f.touches.find(t=>t.key===other && t.time>=hit.time)
    const together=hit.first.includes(other) || (next && next.time-hit.time<=.08)
    const order=together?'together':first===side?'upwind':'downwind'
    // Uneven pavement can put the downwind tire on first even with the
    // correct attitude. Only charge for a clear bank away from the wind.
    const penalty=order==='downwind' && hit.bank*Math.sign(hit.cross)>.25?
      Math.min(60,12*(knots-1.5)):0
    return {side,order,knots,penalty}
  }
  // Only data recorded up to idle can affect this grade. The time outside
  // the approach envelope matters more than a brief correction in a gust.
  function gradeApproach(a) {
    const end=a.idle
    const path=Math.abs(end.pathError), offset=Math.abs(end.x), bank=Math.abs(end.bank)
    const excess=(value,limit)=>Math.max(0,value-limit)
    const costs={
      path:3*path+14*excess(path,6),
      offset:3*offset+6*excess(offset,4),
      bank:2*bankError(end)+20*excess(bank,4),
      heading:24*excess(Math.abs(end.track??end.yaw),3),
      alignment:a.highEntry?16*excess(Math.abs(end.yaw),2):0,
      speed:32*excess(Math.abs(end.speedError),5),
      descent:40*(excess(-end.vz,a.engineOut?12:9)+excess(end.vz,-2))
    }
    // 700 points for the sustained track. The remaining deductions cover
    // the transition to idle, allowing the normal slowdown as power eases off.
    const timeCost=700*a.outside/a.seconds
    const loss=timeCost+Object.values(costs).reduce((sum,n)=>sum+n,0)
    const points=clamp(Math.round(1000-loss),200,a.stall!=null?300:1000)
    const result=(title,text)=>{
      if(a.engineOut){
        text=text.replace('before idle','on the glide').replace('At idle','At the flare').replace('at idle','at the flare').replace('reached idle','reached the flare').replace('before idle','before the flare').replace('as the power comes off','over the last few feet')
        if(points>=950)return {letter:scoreLetter(points),points,title:'Who needs an engine?',text:'You traded the extra height for a straight shot at the runway. '+Math.round(end.kias)+' KIAS at the flare.'}
      }
      if(a.route && points>=950)return {letter:scoreLetter(points),points,title:'Round the bend',text:'You followed the river and rolled out '+(offset<1?'within a foot of center':Math.round(offset)+' ft off center')+'. The trout barely noticed.'}
      return {letter:scoreLetter(points),points,title,text}
    }
    if(a.stall!=null)return result('We still needed that lift',
      'The wing stalled at '+Math.round(a.stall)+' KIAS before idle. Make smaller pitch changes and keep an eye on airspeed.')

    // Coach the largest contributor with its own measurement.
    const largest=values=>Object.keys(values).reduce((x,y)=>values[x]>=values[y]?x:y)
    const atIdle=largest(costs)
    if(points<950 && timeCost>costs[atIdle]){
      const cause=largest({high:a.high,low:a.low,offset:a.offset,bank:a.bank,speed:a.speed,coordination:a.coordination||0})
      const seconds=a[cause].toFixed(1)
      const duration=seconds+(seconds==='1.0'?' second':' seconds')
      if(a.route){
        if(a.highEntry && cause==='high')return result('Room with a view',
          'You spent '+duration+' high on the glide. Start a deep slip right away and hold it until about 75 ft.')
        const routes={
          high:['Room with a view','You spent '+duration+' high on the approach. Start losing height earlier and keep an eye on speed.'],
          low:['A little too scenic','You were low for '+duration+'. Watch the height needle and save enough energy for the flare.'],
          offset:['A detour on the way in','You spent '+duration+' outside the approach corridor. Start your turn back toward the strip a little sooner.'],
          bank:['Easy on the slalom','That’s '+duration+' with more bank than you needed. Start rolling out a little sooner.'],
          speed:['Busy airspeed needle','You were outside the speed window for '+duration+'. Use smaller pitch corrections.'],
          coordination:['The trout felt that one','You were out of coordination for '+duration+' in the bends. Add a little rudder with each roll, then ease the pedal as the bank settles.']
        }
        return result(...routes[cause])
      }
      switch(cause){
        case 'high':return result('Enjoying the view?','You flew more than '+a.pathLimit+' ft above the glide path for '+duration+'. Lower the nose a little earlier.')
        case 'low':return result('Getting a close-up','You flew more than '+a.pathLimit+' ft below the glide path for '+duration+'. Check your descent sooner.')
        case 'offset':return result('Taking the scenic route','You spent '+duration+' more than '+a.lineLimit+' ft off center. Catch the drift sooner, then hold just enough bank to keep it from sneaking back.')
        case 'bank':return result('Easy on the slalom','You banked past 9° for '+duration+'. Smaller corrections will help you stay lined up.')
        case 'speed':return result('Busy airspeed needle','Your speed strayed outside the target range for '+duration+'. Try smaller pitch changes on final.')
      }
    }
    if(points<950)switch(atIdle){
      case 'path':
        if(a.shortPine)return result(end.pathError>0?'Saving runway for later?':'Mind the pinecones',
          end.pathError>0?'You reached the flare too far down the strip. Start slipping after breakout and unwind near the creek.':
            'You came in low over the trees. Ease the slip a little sooner and keep the green lights in sight.')
        return result(end.pathError>0?'Runway’s down here':'In a hurry to land?',
        'At idle you were '+Math.round(path)+' ft '+(end.pathError>0?'above':'below')+' the glide path. Start correcting sooner, while you’ve got room.')
      case 'offset':return result('A detour on final',
        'At idle you were '+Math.round(offset)+' ft '+(end.x>0?'right':'left')+' of center. Catch that sideways drift a little sooner.')
      case 'bank':return result('One wing’s in a hurry','You still had '+bank.toFixed(1)+'° of bank at idle. Start lining up sooner so you only need a small wind correction.')
      case 'alignment':return result('Still looking sideways','The nose was '+Math.abs(end.yaw).toFixed(1)+'° off heading at the flare. Ease the pedal and bank out together around 75 ft.')
      case 'heading':return end.track!=null?
        result('Taking the diagonal','Your path was '+Math.abs(end.track).toFixed(1)+'° off the runway at idle. Bank a little against the drift and use rudder to line up the nose in the flare.'):
        result('Eyes front, nose too','The nose pointed '+Math.abs(end.yaw).toFixed(1)+'° off runway heading at idle. Finish lining up a little sooner.')
      case 'speed':return result(end.speedError>0?'Ahead of schedule':'Taking it slow',
        'You reached idle at '+Math.round(end.kias)+' KIAS, '+(end.speedError>0?'above':'below')+' target. Watch your speed as the power comes off.')
      case 'descent':return result(end.vz< -9?'Going down!':'The flare jumped the gun',
        end.vz< -9?'You were descending at '+Math.round(-end.vz*60)+' ft/min at idle. Ease back a little sooner.':
          'You leveled off before idle. Give it another moment before starting the flare.')
    }
    const line=offset<1?'within 1 ft of center':Math.round(offset)+' ft '+(end.x>0?'right':'left')+' of center'
    return result('Right on the money','You tracked the glide path nicely and reached idle at '+Math.round(end.kias)+' KIAS, '+line+'.')
  }
  // A crooked touchdown can produce scrub even with zero ground drift.
  // Count the larger alignment error so we don't bill for it twice.
  const alignmentCost=c=>Math.max(Math.max(0,Math.abs(c.drift)-.65)*26,Math.max(0,Math.abs(c.scrub??0)-1.5)*23)
  // Judge where the pilot arrived by first contact. On a rebound charge
  // the peak vertical and lateral errors, even if they happened separately.
  const gradedTouchdown=f=>f.recordGeneration>=6 && f.bounces ? f.impacts[0] : hardestImpact(f)
  function reboundCost(f){
    if(!f.bounces || !(f.recordGeneration>=6))return null
    const control=c=>alignmentCost(c)+Math.max(0,Math.abs(c.lateral)-1.2)*30
    const first=f.impacts[0]
    let worst=first, noseFirst=false, unsafe=false
    for(const hit of f.impacts){
      if(control(hit)>control(worst))worst=hit
      if(hit.first.includes('nose') || hit.pitch<REST_PITCH)noseFirst=true
      if(Math.abs(hit.drift)>5 || Math.abs(hit.lateral)>6 || Math.abs(hit.bank)>7)unsafe=true
    }
    const sink=Math.max(mainSink(f),hardestImpact(f).sink,f.noseSink)
    const severe=f.bounceHeight>4 || sink>480 || (noseFirst && sink>250) ||
      (f.bounces>1 && (f.bounceHeight>1 || sink>250 || noseFirst))
    // The first contact's control error is already included in the base grade.
    const penalty=90*f.bounceHeight+36*(f.bounces-1)+control(worst)-control(first)
    return {penalty,severe,noseFirst,unsafe:unsafe || noseFirst,worst,sink}
  }
  // The landing score also drives session bests and The Notch star.
  function grade(f) {
    if(f.lightningHit){
      const side=f.lightningHit.bearing<0?'left':'right'
      return {letter:'—',title:'Lightning strike',text:'That one’s on the weather. The '+side+' wing buckled and lost lift, rolling you to the '+side+'. This flight won’t count toward your score.'}
    }
    const c = gradedTouchdown(f)
    const failure=f.reason || (f.impacts.some(hit=>hit.stalled) && 'Stall at impact')
    if (failure) {
      if(f.excursion)return {letter:'F',title:f.excursion.touchdown?'Landed off runway':'Drifted off runway',
        text:f.excursion.touchdown?'One wheel went exploring. Line up with the middle of the strip earlier and watch for drift in the flare.':
          'The runway got away from us. Keep tracking the middle after touchdown and make small corrections early in the rollout.'}
      const feedback = {
        'Ridge strike':'The ridge stayed put. Follow the river through both bends before you turn onto final.',
        'Canyon impact':'The runway’s upstairs. You hit sandstone below the plateau. Stay on the glide path and correct drift before the rim.',
        'Lake impact':f.env.riverBend?'We brought wheels to a floatplane party. Stay above the river until the runway is underneath you.':'We didn’t spring for the floats. Line up with the approach lights and check your glide path before the shore.',
        'Over the edge':'That’s a long way down. Use the lights on the left to judge how much room you have before the broken right edge.',
        'Rock strike':'The mountain held its line. Watch your left wingtip where the wall bends toward the strip.',
        'Tree strike':f.treeHit?.tree.s<0?'That pine has the right of way. Watch the last row of treetops before the clearing.':
          'The trees are getting a little too friendly. Watch for drift near the edge of the strip.',
        'Right gear collapse':'The right wheel found a step. The faded stripe marks the old runway center. Aim just left of it to clear the raised slabs.',
        'Wreck strike':f.wreckHit?.station>cornerStart?'Parking’s tight at the cliff. Touch down earlier and stay centered on rollout to miss the wreck on the left.':
          f.wreckHit?.smoking?'Quite a speed bump. The smoking wreck spans the runway '+f.wreckHit.station+' ft past the threshold. Clear its tail before you flare.':
          'Let’s skip the parking spot at the end of those skid marks. Aim between the torn wing on the left and the broken edge.',
        'Tail strike':'You signed the runway with the tail. The nose came up too far. Try less back pressure in the flare and on rollout.',
        'Wing strike':'The wingtip beat the wheels to it. Catch drift earlier so you only need a little bank in the flare.',
        'Stall at impact':'The wings called it a day a little early. The stall steepened your descent. Pull back more gradually and watch your speed.',
        'Short of the runway':'The wheels jumped the gun. They touched down before the threshold. Stay closer to the starting pitch to avoid steepening the descent.',
        'Nose gear collapse':'The nosewheel volunteered for the whole job. It hit first. Check your pitch and sink rate at contact.',
        'Excessive impact':'That’ll wake the passengers. Your descent was too steep at contact. Ease into the flare without climbing away from the runway.',
        'Overrun':f.env.shortPine?'The grass quit first. Slip after cloud breakout, ease out near the creek and aim to touch down before the hangar.':
          f.env.engineOut?'Glider of the year. Start a deep slip right away and hold it longer to leave room to stop.':(f.departure?.end?'We used every inch. And then some air.':'The runway stopped before we did.')+' Touch down earlier and watch your speed in the flare.',
        'Off the runway':'The wheels picked their own landing spot. Catch the drift sooner and hold your wind correction through touchdown.',
        'Left the runway':f.slipModel?'We’ve gone off-roading. Align the nose before touchdown and steer with small pedal corrections as the nosewheel settles.':'We’ve gone off-roading. Check the replay for your touchdown spot and alignment before you ran out of room.',
        'Beyond the runway':'Lovely low pass. You floated right past the runway. Try a little less pull in the flare.',
        'Approach discontinued':f.env.engineOut && f.s>f.env.length
          ? 'Great flyby! Next time start a deep slip right away and hold it until about 75 ft.'
          : 'We’ve gone sightseeing. The runway’s out of reach. Try smaller corrections to keep the strip in view.'
      }
      return {letter:'F',title:f.env.riverBend && failure==='Lake impact'?'River impact':failure,text:feedback[failure]}
    }
    const recovered=f.rollBank>11 && f.env.cliff && !f.bankedOverLand
    const rebound=reboundCost(f)
    if (f.bounces && (!rebound || rebound.severe)) {
      const high = f.bounceHeight>4
      const severe = !!rebound || high || c.sink>480 || c.pitch<REST_PITCH || f.bounces>1 || (f.rollBank>11 && !recovered)
      const first=f.impacts[0]
      const tip=rebound && rebound.sink>Math.max(250,first.sink)
        ? 'The second act was rougher. Check the peak sink rate when the wheels came back down.'
        : first.liftAtRelease>=1
        ? 'The wings weren’t done flying. Check your speed and how far you pulled back at first contact.'
        : 'The gear doubled as a trampoline. Check your sink rate and pitch at first contact.'
      return {letter:severe?'F':recovered?'D-':'D',
        title:f.bounces>1?f.bounces+' bounces. One landing.':high?'Bonus airtime':'One extra hop',
        text:tip+(severe ? (rebound && f.env.engineOut?' No engine for a second lap. Let’s try that flare again.':
          ' In real life, I hope you’d go around. Here, the next landing’s on me.') : '')}
    }
    if (f.rollBank>11) {
      if(recovered)return {letter:'D-',title:'Made me look down',
        text:'You saved it with the right wing over the drop. Level the wings sooner to avoid rolling onto one wheel.'}
      return {letter:'F', title:'Unicycle mode',
        text:'You rolled too far onto one main wheel. Watch the replay for the moment the opposite wing starts to rise.'}
    }
    const bank=Math.abs(c.bank), heading=Math.abs(c.drift), offset=Math.abs(c.x)
    const sideways=Math.abs(c.lateral)
    const sink=rebound?.sink??Math.max(c.sink,mainSink(f))
    const badRoll=f.rollOffset>15 || f.rollBank>5 || f.noseSink>55 || !f.wheels.nose.touched
    // A small bank into a crosswind allows upwind-main-first contact.
    // A downwind bank earns no allowance. Drift limits still apply.
    const wind=crosswindTouchdown(f)
    const wheelCost=wind?.penalty??0
    const upwindLimit=f.slipModel?slipBankLimit(c.cross):Math.min(3,1+.2*Math.abs(c.cross))
    const bankLimit=c.bank*c.cross<0 ? upwindLimit : 1
    const cleanMains=!f.rolloutV2 || (!c.first.includes('nose') && f.wheels.left.touched && f.wheels.right.touched &&
      Math.abs(c.scrub??0)<=1.5 && wheelCost===0)
    const aligned=bank<=bankLimit && heading<=.65 && offset<=4 && sideways<=1.2 && cleanMains
    const cleanRoll=f.rollOffset<=7 && f.rollBank<Math.max(3,bankLimit) && f.noseSink<=25 && f.wheels.nose.touched
    const weightFactor=f.env.trim/TRIM
    // Grade on equivalent calibrated speed after correcting for weight.
    // The practice band corresponds to 44–51 indicated knots.
    const equivalent=c.speed/weightFactor
    // Grade in the same touchdown window relative to each glide path.
    const station=c.s+runway.aim-landingAim(f.env)
    const excellent=!rebound && aligned && cleanRoll && sink<=40 && station>=900 && station<=1250 &&
      c.pitch>=6 && c.pitch<=9.5 && equivalent>=52.4 && equivalent<=56.7 && f.balloon<.5 && f.landingStall==null
    const tooFast=equivalent>59, flat=c.pitch<4.5
    const penalty=Math.max(0,bank-bankLimit)*12 + alignmentCost(c) + wheelCost +
      Math.max(0,offset-4)*2 + Math.max(0,Math.abs(station-1100)-300)*.17 +
      Math.max(0,equivalent-56.7)*13 + Math.max(0,52.4-equivalent)*16 +
      Math.max(0,sideways-1.2)*30 + Math.max(0,f.rollOffset-7)*2 + Math.max(0,f.noseSink-25)*1.3 +
      Math.max(0,5-c.pitch)*30 + Math.max(0,c.pitch-9.5)*22 + f.balloon*7
    const unsafe=f.landingStall!=null || c.first.includes('nose') || sideways>6 || c.pitch<REST_PITCH || bank>7 || heading>5 || offset>48 || station>2500
    const cost=Math.max(sink+penalty+(rebound?.penalty??0),unsafe || rebound?.unsafe?331:badRoll?116:0)
    const letter=excellent?'A+':bands.find(([,,limit])=>cost<=limit)[0]
    let title, text
    if(rebound){
      const {worst,noseFirst}=rebound
      title=f.bounces>1?'Skipping stones':f.bounceHeight<.25?'A little hiccup':'One extra hop'
      if(noseFirst)text='The nosewheel cut in line. Watch the replay for the moment the nose dropped.'
      else if(alignmentCost(worst)>0 || Math.abs(worst.lateral)>1.2)text=
        'The tires went sideways '+(worst===f.impacts[0]?'at first contact.':'on the way back down.')+
        ' Keep the nose straight and use a little bank to stop the drift.'
      else if(rebound.sink>140)text='That rattled the snack cart. Check the hardest impact in the replay and smooth out the flare.'
      else if(f.bounces===1 && f.bounceHeight<.25)text='Just a little skip. You kept it straight and got the wheels back down gently.'
      else text='The wings wanted an encore. Watch your speed and keep the pull smooth through touchdown.'
    } else if(excellent) {
      title='Did we land yet?'
      if(wind?.order==='upwind'){
        title='Crosswind? What crosswind?'
        text='Wind from the '+wind.side+', '+wind.side+' main first, nose straight. My coffee barely rippled.'
      } else {
        text=f.slipModel?'My coffee barely rippled. You held the line, straightened the nose and let the mains settle softly.':'My coffee barely rippled. Soft touchdown, right on speed and close to center, with the wings level and the nose up.'
      }
    } else if(f.landingStall!=null) {
      title='Almost had it'
      text='The wing stalled at '+Math.round(f.landingStall)+' KIAS in the flare. Ease back more gradually as the power comes off.'
    } else if(f.slipModel && heading>1.5) {
      title='Crab season ran a little long'
      text='The nose pointed '+heading.toFixed(1)+'° '+(c.drift<0?'left':'right')+' at touchdown. Ease in '+(c.drift<0?'right':'left')+' rudder in the flare and use bank to control drift.'
    } else if(f.slipModel && sideways>1.5) {
      title='A bit of a shuffle'
      text='You were moving '+sideways.toFixed(1)+' ft/s '+(c.lateral>0?'right':'left')+' at touchdown. Bank slightly '+(c.lateral>0?'left':'right')+' to stop the drift. Keep the nose straight with rudder.'
    } else if(f.slipModel && f.rollOffset>15) {
      title='A scenic detour'
      text='You drifted '+Math.round(f.rollOffset)+' ft off center in the rollout. Ease off the rudder as the nosewheel settles and steer with small corrections.'
    } else if(badRoll || f.noseSink>25) {
      const drift=f.rollOffset>15 || f.rollBank>5
      title=drift?'A wobbly finish':f.wheels.nose.touched?'Easy on the nose':'Still doing a wheelie'
      text=drift?'Watch for drift through touchdown. Keep the wings under control as the wheels take the weight.'
        :'The mains are down. You’re still flying. Use the yoke to ease the nose down as you slow.'
    } else if(f.balloon>2 || equivalent<48) {
      title='A little extra airtime'
      text='You traded speed for height, then sank back down. Ease back more gradually as the runway comes up.'
    } else if(c.pitch<REST_PITCH || c.first.includes('nose')) {
      title='A little nosy'
      text=f.flareTime===null?'The nose stayed low. Start a small, gradual pull a little earlier in the flare.'
        :'The nose was low at contact. Build back pressure smoothly through the last few feet to slow the descent.'
    } else if(wheelCost>0) {
      title='Other foot first'
      text='The downwind wheel won the race. With wind from the '+wind.side+', lower the '+wind.side+' wing just enough to stop the drift. Use rudder to keep the nose straight.'
    } else if(f.rolloutV2 && Math.abs(c.scrub)>1.5) {
      title='The tires squeaked in protest'
      text='The wheels scrubbed sideways at '+Math.abs(c.scrub).toFixed(1)+' ft/s. Use a little bank to stop the drift and rudder to point the nose down the runway.'
    } else if(f.slipModel && (bank>bankLimit || offset>12)) {
      title='A bit of a shuffle'
      text='Use small banks to bring the centerline under you. Leave just enough bank into the wind to stop drifting, with the nose pointing down the runway.'
    } else if(!f.slipModel && (sideways>2 || heading>1.5 || bank>3 || offset>12)) {
      title='A bit of a shuffle'
      text='Finish lining up sooner. Level the wings and check for any last bit of sideways drift before the wheels touch.'
    } else if(station>1400 || station<800) {
      const long=station>1400
      title=long?'Saving runway for later?':'Early bird'
      const marker=(f.env.aim+170).toLocaleString('en-US')
      text=(long?'You touched down long. ':'You touched down early. ')+(f.env.cloud?
        (f.env.shortPine?'Aim between the wheel tracks about 450 ft in, before the hangar.':
          'Aim between the wheel tracks as you come alongside the hangar on the right.'):
        f.env.cliff?'Look for the long white bar on the left, '+marker+' ft past the threshold. Stay just left of the faded stripe.':
        'Look for the pair of white markers about '+marker+' ft past the threshold.')
    } else if(tooFast || flat) {
      title=flat?'Chin up':'In the fast lane'
      text=(flat?'You touched down nearly flat. ':'You touched down fast. ')+'Ease the nose up a bit more in the flare and watch your airspeed just above the runway.'
    } else if(sink>92) {
      title=sink>165?'That stirred my coffee':'Just a little bump'
      text='A touch more back pressure in the last few feet will help soften the touchdown.'
    } else if(!cleanRoll) {
      title='Stick the finish'
      text='The mains tiptoed in. Ease the nosewheel down and keep tracking the middle through rollout.'
    } else if(!aligned) {
      title='Quiet arrival'
      text='You snuck that one in. For an A+, stay close to center with the nose straight and the last bit of drift gone.'
    } else if(sink>40) {
      title='Nearly butter'
      text='For an A+, aim for 40 ft/min or less at touchdown and nail the speed, position and attitude.'
    } else {
      title='On tiptoe'
      text='That was soft. Check your touchdown speed, pitch and position against the A+ targets.'
    }
    if(f.onPanel && f.speed===0){
      title='Stopped on the last slab'
      text='All three wheels fit. I checked twice. Touch down earlier for a little more braking room.'
    }
    return {letter,title,text}
  }
  // Letter bands keep a lower grade from outranking a higher one.
  function score(f, result=grade(f)) {
    const c=gradedTouchdown(f)
    const index=bands.findIndex(([letter])=>letter===result.letter)
    if(index<0 || !c)return 0
    const floor=bands[index][1],ceiling=index?bands[index-1][1]-1:1000
    const bank=f.rolloutV2?bankError(c):Math.abs(c.bank)
    const wheelCost=crosswindTouchdown(f)?.penalty??0
    const rebound=reboundCost(f)
    const deductions=(rebound?.sink??Math.max(mainSink(f),c.sink))*.48 + Math.abs(c.x)*2 + Math.abs(c.s-(landingAim(f.env)+250))*.065 +
      Math.abs(c.speed*TRIM/f.env.trim-54)*3 + bank*4 + wheelCost*.48 +
      Math.abs(c.lateral)*6 + Math.abs(c.pitch-7.5)*3 + f.rollOffset + f.noseSink*.14 + (rebound?.penalty??60*f.bounces)
    return Math.round(floor+(ceiling-floor)*Math.exp(-deductions/150))
  }
  function report(f) {
    const outcome=grade(f)
    // A completed rollout can earn an F for a severe bounce. Only an
    // interrupted flight replaces both phase grades with one result.
    if(f.reason || f.lightningHit)return {failure:outcome}
    const first=f.impacts[0]
    // Credit a soft first contact even if a later bounce costs points.
    if(first && first.sink<=40 && !first.first.includes('nose') && f.time-first.time>.35 && /^[DF]/.test(outcome.letter)){
      outcome.text='Nice soft first touch at '+Math.round(first.sink)+' ft/min. '+outcome.text
    }
    return {
      approach:f.start==='final' && f.approach.idle ? gradeApproach(f.approach) :
        {letter:'—',points:null,title:'Straight to the good bit',text:'You started near the flare, so there’s no approach to grade.'},
      landing:{...outcome,points:score(f,outcome)}
    }
  }
  // The demonstration flies the same model as a player, with a gradual pull.
  function engineDemo(f) {
    if(f.contact){
      const rudder=f.wheels.nose.touched ? -.25*f.yaw-.06*f.x
        : decrab(f,f.speed+f.wind.head)/pedalSlip(f)
      return {pull:.25*clamp(1-f.rollTime/8,0,1),turn:-f.wind.cross*.01,rudder:clamp(rudder,-1,1)}
    }
    // Show a left-wing-low forward slip. With no crosswind, mirroring
    // both control axes gives the same glide and straight ground track.
    const q=(f.speed/f.env.trim)**2,slip=Math.sin((f.yaw-f.track)*RAD)
    const legacy=f.env.legacyApproach
    const rudder=legacy
      ? .87*smooth((f.time-1.5)/2)*(1-smooth((f.time-18)/3))
      : smooth((f.time-.4)/1.8)*smooth((f.h-30)/45)
    const side=clamp(-.27*f.x,-29,29)-groundVelocity(f).x
    const accel=clamp(.85*side,-6,6)
    // Lead the roll-out as the pedals return. Yaw responds after the
    // rudder, so waiting for the nose to align would leave a low wing.
    const target=Math.sin(rudder*pedalSlip(f)*RAD)
    const lead=legacy?slip:slip+1.8*(target-slip)*smooth((130-f.h)/30)
    const bank=clamp(Math.atan(accel/G-.62*q*lead)/RAD,-19,19)
    const turn=clamp((2.6*(bank-f.bank)+.22*f.bank-f.wind.roll-slipRoll(f))/32,-1,1)
    // Ease back just before unwinding the slip to check the descent.
    let pull=legacy?0:.19*smooth((100-f.h)/25)*smooth((f.h-20)/18)
    if(f.h<=20){
      // Round out toward a sink rate that tapers with height. Estimate
      // the lift needed at this speed and lead the elevator response.
      const rate=-.3-.5*f.h
      const up=clamp(-.5*f.vz+1.5*(rate-f.vz),-3,8)
      const lift=G*Math.cos(FINAL)*q*Math.cos(f.bank*RAD)*(1-slip*slip)*(1+.19*groundEffect(f.h))
      const alpha=TRIM_ALPHA+((G*Math.cos(f.gamma)+up)/lift-1)/.09
      const pitchError=alpha+f.gamma/RAD-TRIM_PITCH
      pull=clamp((alpha-TRIM_ALPHA+pitchError*(pitchError<0?.19:.32))/19.5+.033,-.3,.75)
    }
    return {pull,turn,rudder}
  }

  const pinePedal = s => -.72*smooth((s+980)/260)*(1-smooth((s+350)/260))
  function demo(f) {
    if(f.contact && f.recordGeneration>=6){
      // Gradually add aileron as the crosswind becomes stronger relative
      // to the airflow. Feed out the landing correction as steering takes over.
      const cross=f.wind.cross, speed=f.speed/KNOT
      const turn=clamp(-cross*.01*(1+3*smooth((46-speed)/36)),-1,1)
      const pedal=clamp(decrab(f,f.speed+f.wind.head)/pedalSlip(f),-1,1)
      // Check the nose as the brakes load up in the strong crosswind.
      const hold=f.env.cloud ? .28 : f.env.riverBend ? .24+.09*clamp(f.rollTime-1.5,0,1.5) : .25
      const pull=hold*clamp(1-f.rollTime/8,0,1)
      const flying=(f.env.riverBend ? .55 : f.env.grass ? .75 : 1)*pedal
      const rudder=f.wheels.nose.touched
        ? -.25*f.yaw-.06*f.x+.01*cross*smooth((speed-10)/25)
        : flying-(f.env.grass||f.env.riverBend ? .02*f.x+.04*f.sideSpeed : 0)
      return {turn,pull,rudder:clamp(rudder,-1,1)}
    }
    if(f.env.engineOut && f.start==='final')return engineDemo(f)
    const pine=f.env.shortPine && f.start==='final'
    const exposedRunway=f.env.riverBend && !f.env.legacyApproach && f.start==='final'
    const track = groundVelocity(f)
    if(f.contact){
      // Hold the nose clear a little longer over Pine Hollow's ruts.
      const hold=f.env.cloud?.27:.25
      const stick={pull:hold*clamp(1-f.rollTime/8,0,1),turn:-f.wind.cross*.018}
      if(f.pedalModel && (f.env.grass || exposedRunway)){
        // Ease off the crosswind correction as the mains take the load.
        // Steer back toward center as the nosewheel comes down.
        stick.turn=-f.wind.cross*.01
        const pedal=clamp(decrab(f,f.speed+f.wind.head)/pedalSlip(f),-1,1)
        stick.rudder=clamp(f.wheels.nose.touched
          ? -.25*f.yaw-.06*f.x+(exposedRunway?-.12:.01*f.wind.cross)
          : (exposedRunway?.55:.75)*pedal-.02*f.x-.04*f.sideSpeed,-1,1)
      }else if(f.slipModel){
        stick.turn=-f.wind.cross*.01
        stick.rudder=f.wheels.nose.touched?clamp(-.25*f.yaw-.06*f.x+.07,-1,1):clamp(decrab(f,f.speed+f.wind.head)/pedalSlip(f),-1,1)
      }else if(manualPedals(f))stick.rudder=f.wheels.nose.touched?0:clamp(decrab(f,f.speed+f.wind.head)/pedalSlip(f),-1,1)
      return stick
    }
    const windBank=(exposedRunway?-.35:f.slipModel?-.26:-.1)*f.wind.cross*smooth((42-f.h)/37)
    // Lead the final crosswind so both mains track through the gap.
    const lead=f.env.cliff?1.1*smooth((f.s+575)/510):0
    let bank = clamp(windBank-.25*(f.x-lead) - 1.7*track.x,-12,12)
    if(f.env.riverBend && f.s< -680){
      const route=riverPath(f.s),ahead=riverPath(f.s+52)
      const feed=Math.atan(ahead.curvature*track.s*track.s/G)/RAD
      bank=clamp(feed-.23*(f.x-route.x)-1.35*(track.x-route.slope*track.s),-29,29)
    }
    // Ease the bank just before the right main meets the pavement.
    if(exposedRunway && f.h<1.5)bank=Math.min(1.8,bank)
    // Hold a little right aileron into the valley wind as the demo
    // crosses the last stand of pines.
    const correction=f.env.cliff && f.start==='final'?.006*clamp((f.s+1150)/350,0,1):0
    let turn = clamp((2.6*(bank-f.bank) + .22*f.bank-f.wind.roll-slipRoll(f))/32+correction,-1,1)
    let extraPedal=0
    if(f.recordGeneration>=6 && f.env.riverBend && f.s< -550){
      // Match rudder to aileron entering and leaving the bend. A smaller
      // pressure in the turn counters yaw damping as the nose comes round.
      const turnRate=G*Math.tan(f.bank*RAD)/(f.speed*RAD)
      const yawDamping=9/32*turnRate*(f.env.trim/f.speed)
      extraPedal=(adverseYaw(f.turn)+.08*f.rollRate+yawDamping)/pedalSlip(f)
    }
    if(pine && f.s>=-1040 && f.s< -90){
      // Lower the right wing into the gust after breakout. Lead the
      // slower roll response by half a second, then unwind over the creek.
      extraPedal=pinePedal(f.s)
      const current=extraPedal*pedalSlip(f)*RAD
      const ahead=Math.sin(pinePedal(f.s+55)*15*RAD)
      const beta=current+1.2*(ahead-current)
      const balance=-Math.atan(.62*(f.speed/f.env.trim)**2*beta)/RAD
      turn=clamp(turn+balance*2.6/32,-1,1)
    }
    // Follow the original slope with the yoke and let slip drag provide
    // the extra descent to the short-field glide path.
    const target=pine?pineEntry(f.s,f.env):path(f.s,f.env)
    const glide = .004*(target-f.h) - .034*(f.vz-track.s*Math.tan(FINAL))
    // Feed in back pressure as thrust falls, then make a progressive flare.
    const trimPull=f.env.storm && f.start==='final'?.068:.073
    let pull = trimPull*(1-f.power) + (f.idle ? 0 : clamp(glide,-.13,.17))
    if (f.roundout!==null) {
      const elapsed=f.time-f.roundout
      const flare=f.start==='flare' ? (f.env.night?.131:.14)
        : ({easy:.156,medium:.141,river:.148,hard:.185,impossible:.153}[f.env.difficulty]??.165)
      // The two short strips need a different roundout with slip drag.
      // Preserve the original schedules when replaying prior demos.
      const manualFlare=f.pedalModel && f.env.grass && f.start==='final'
      if(pine)pull=clamp(.276+.0588*elapsed,0,.75)
      else if(exposedRunway)pull=clamp(.127+.078*elapsed,0,.75)
      else if(manualFlare)pull=clamp(f.env.cliff?.163+.052*elapsed:.19+.056*elapsed,0,.75)
      else pull=clamp(f.slipModel && f.env.mesa?.144+.055*elapsed:flare+(f.env.riverBend?.058:.052)*elapsed,0,.75)
    }
    const stick={turn,pull}
    if(manualPedals(f))stick.rudder=clamp(decrab(f,track.s+f.wind.head)/pedalSlip(f)+extraPedal,-1,1)
    return stick
  }
  // Store changes at the tick that consumed them. Both pilots see the
  // exact same controls, even for a tire just grazing a runway edge.
  const dt=1/120
  function inputTape(){
    const changes=[],stick={pull:0,turn:0,rudder:0}
    let steps=0,demoSteps=0,pull=0,turn=0,rudder=0
    return {
      changes,
      get steps(){return steps},
      get demoSteps(){return demoSteps},
      step(f,input){
        if(!input){
          demoSteps++
          advance(f,demo(f),dt)
        }else{
          const y=Math.round(input.pull*32767),x=Math.round(input.turn*32767)
          const r=f.manualRudder ? Math.round(clamp(input.rudder??0,-1,1)*32767) : 0
          if(pull!==y || turn!==x || rudder!==r){
            changes.push({tick:steps,pull:y,turn:x,rudder:r})
            pull=y;turn=x;rudder=r
            stick.pull=y/32767;stick.turn=x/32767;stick.rudder=r/32767
          }
          advance(f,stick,dt)
        }
        steps++
      }
    }
  }
  // Keyboard travel stays where the pilot leaves it. S and touch
  // release use the same return to neutral, before recording the input.
  function keyboardRudder(position=0) {
    let value=position,side=0,last=0,age=0,returnFrom=null
    // Start slowly for fine corrections, then accelerate on a long press.
    function adjust(time,limit){
      const elapsed=(time-last)/1000
      const seconds=Number.isFinite(elapsed)?clamp(elapsed-age,0,limit):dt
      const rate=.30+.80*smooth((age+seconds/2-.12)/.50)
      value=clamp(value+side*rate*seconds,-1,1)
      age+=seconds
    }
    return {
      get holding(){return returnFrom===null},
      press(direction,time){
        if(direction===side)return
        returnFrom=null
        side=direction
        age=0
        last=time
      },
      release(time){
        // Include the part of a press between frames, even a whole quick tap.
        if(side && Number.isFinite(time))adjust(time,1/30)
        side=0
      },
      center(position=value){
        // A thumb can move faster than the linkage. Start from measured travel.
        if(returnFrom!==null)return
        returnFrom=value=position
        side=age=0
      },
      step(time){
        if(returnFrom===null){
          if(side)adjust(time,dt)
          return value
        }
        if(!value)return 0
        age+=dt
        const ease=smooth(age/(.24+.42*Math.abs(returnFrom)))
        const target=returnFrom*(1-ease)
        value+=clamp(damp(value,target,18,dt)-value,-2*dt,2*dt)
        if(!target && Math.abs(value)<.005)value=0
        return value
      }
    }
  }
  // Direct forward travel, finer control when pulling back in the flare.
  function yoke(dx,dy,travel) {
    function curve(delta,dead,linear=false) {
      const deflection=clamp((Math.abs(delta)/travel-dead)/(1-dead),0,1)
      return Math.sign(delta)*deflection*(linear ? 1 : .32+.68*deflection)
    }
    return {pull:curve(dy,.015,dy<0),turn:curve(dx,.05)}
  }
  const api = { trackShift, tireSurface, taxiSpeed, landingAim, guide, riverPath, riverWater, riverTerrain, recordGeneration, lakeLevel, autoBrake, mesaLedges, shadow, valleyShore, mesaRim, mesaSide, mesaEnd, mesaProfile, creekBed, wetness, innerLimit, fractureEdge, slabHeight, tire, noseImpact, treeProfile, indicated, kias, REST_PITCH, TRIM, CRITICAL, scenario, airports, practice, directStrike, wingDrop, daily, score, scoreLetter, surfaceHeight, firstHeight, clearance, airspeed, initial, advance, grade, crosswindTouchdown, demo, yoke, keyboardRudder, aero, groundEffect, path, groundVelocity, projectedStation, hardestImpact, mainSink, clamp, KNOT, runway, wheelbase, relief, wind, cliffEdge, rockLimit, rim, endLip, endRim, endPanel, panelPoint, cliffSection, slabs, slabEdge, downslope, dt, inputTape, report }
  if (typeof module !== 'undefined') module.exports = api
  else root.Landing = api
})(globalThis)
