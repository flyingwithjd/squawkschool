// The Notch. Static models for the windshield, replay and contacts.
// Coordinates are [cross-track, runway station, height], in feet.
const LandingWreck = (() => {
  'use strict'
  const faces=[], boxes=[], trail=[]
  const face=(color,...points)=>faces.push({points,color,replay:tones[color]})
  function box(x0,x1,s0,s1,h0,h1) {
    boxes.push({x:(x0+x1)/2,s:(s0+s1)/2,h:(h0+h1)/2,
      rx:(x1-x0)/2,rs:(s1-s0)/2,rh:(h1-h0)/2})
  }

  // The airframe slid sideways onto the shoulder. Local axes run aft
  // from the cabin and across the wing toward the runway.
  const p=(u,v,h)=>[-17.4-.64*u+.7684*v,832+.7684*u+.64*v,h]
  const chalk='#ede2c9', ivory='#cbc4b5', shade='#878a89', belly='#525966'
  const red='#db5533', rust='#a63425', glass='#152739', steel='#303945'
  // In replay the wreck is part of the unlit scenery. Keep the cool
  // top faces and a trace of old paint, with dark recesses underneath.
  const tones={
    [chalk]:'#586f89', [ivory]:'#42566f', [shade]:'#304156', [belly]:'#1c2a3d',
    [red]:'#845954', [rust]:'#623f40', [glass]:'#0d1b2a', [steel]:'#182334',
    '#243c50':'#182e44'
  }
  // Body sections from the collapsed engine mount to the tail cone.
  // The stripe and windscreen share edges with the skin so they don't
  // flicker when the replay camera moves around the wreck.
  const sections=[
    // aft, half-beam, keel, stripe base, stripe top, sill, roof
    [-6.6,1.17,.29, .87,1.37,1.8,1.96],
    [-5.3,1.58,.04, .97,1.51,2.1,2.32],
    [-3.1,1.67,  0,1.15,1.65,2.2,2.44],
    [-1.9,1.79,  0,1.21,1.67,2.1,4.04],
    [ .75,1.82,.03, 1.3,1.73,2.1,4.12],
    [ 3.9, 1.6,.24,1.46, 1.8,2.2,3.65],
    [ 5.3,1.36,.51,1.58,1.88,2.3,2.73],
    [11.9, .71,1.25,2.1,2.32,2.52,2.87],
    [15.8, .32,1.81,2.37,2.49,2.7,2.92]
  ]
  const rings=sections.map(([u,w,b,a,d,s,t])=>[-1,1].map(side=>[
    p(u,.66*side*w,b),p(u,side*w,a),p(u,side*w,d),p(u,side*w,s),p(u,.78*side*w,t)
  ]))
  for(let j=1;j<rings.length;j++){
    const a=rings[j-1], b=rings[j]
    face(belly,a[0][0],a[1][0],b[1][0],b[0][0])
    face(j===3?'#243c50':chalk,a[0][4],a[1][4],b[1][4],b[0][4])
    for(let k=0;k<2;k++){
      const l=a[k],r=b[k]
      face(k?shade:belly,l[0],r[0],r[1],l[1])
      face(k?red:rust,l[1],r[1],r[2],l[2])
      face(k?ivory:shade,l[2],r[2],r[3],l[3])
      if(j===4 || j===5){
        const mix=(v,w,t)=>v.map((n,i)=>n+(w[i]-n)*t)
        const sill=mix(l[3],r[3],.09),head=mix(l[4],r[4],.13)
        face(chalk,l[3],sill,head,l[4])
        face(glass,sill,r[3],r[4],head)
      }else face(k?chalk:ivory,l[3],r[3],r[4],l[4])
    }
  }
  for(const [a,b] of [rings[0],rings.at(-1)])face(ivory,...a,...b.slice().reverse())

  // Crushed cowl, twin cooling inlets and a bent two-bladed prop.
  for(const d of [-1,1]){
    const n=(v,h)=>p(-6.66,d*v,h)
    face(steel,n(.35,1.45),n(1.03,1.44),n(.91,1.76),n(.4,1.76))
    const blade=(v,h)=>p(-6.99,d*v,1.17+d*h)
    const a=blade(1.64,.74),b=blade(1.46,1.08)
    face(steel,blade(-.1,.12),blade(.1,-.12),a,b)
    if(d>0){
      const f=p(-6.82,2.49,2.29),g=p(-6.82,2.41,2.62)
      face(steel,a,b,g,f)
      face(red,f,g,p(-6.75,2.86,2.72),p(-6.75,2.88,2.5))
    }else face(belly,a,b,p(-6.08,-2.63,.03),p(-6.05,-2.63,.29))
    const nose=p(-7.44,0,1.18),side=p(-6.83,.4*d,1.16)
    face(chalk,nose,side,p(-6.83,0,1.57))
    face(red,nose,side,p(-6.83,0,.77))
  }
  // Swept fin still standing above the tilted stabilizer.
  const tail=(u,h)=>p(u,-.11*(h-2.8),h)
  face(chalk,tail(10.9,2.7),tail(15.93,2.7),tail(16.05,6.17),tail(13.25,5.5))
  face(red,tail(13.25,5.5),tail(16.05,6.17),tail(16.1,7.14),tail(13.91,6.29))
  face(ivory,tail(13.91,6.29),tail(16.1,7.14),tail(16.16,7.7),tail(15,7.7))
  for(const d of [-1,1]){
    const end=d*5.6,z=2.66+.85*d
    const a=p(12.4,0,2.6),b=p(13.4,end,z),c=p(15.7,end,z),e=p(15.8,0,2.6)
    face(chalk,a,b,c,e)
    face(shade,a,b,p(13.4,end,z-.19),p(12.4,0,2.38))
  }

  // Wing sections run from the crushed tip through a kink at the
  // strut and out to a short ragged stump over the right door.
  const wing=[
    [-15.8,.83,.64,1.5],[-14.6,.71,.58,1.64],[-9.3,-.32,.17,2.16],
    [-4.6,-.62,3.94,2.32],[-1.8,-.56,4.43,2.38],[1.8,-.56,4.4,2.38],[3.3,-.35,3.65,2.22]
  ].map(([v,u,h,w])=>[p(u-w,v,h),p(u,v,h+.13),p(u+w,v,h-.08),
    p(u-w+.19,v,Math.max(.01,h-.32)),p(u,v,Math.max(.02,h-.25))])
  function panel(a,b,paint,tornEdge=false) {
    face(paint,a[0],b[0],b[1],a[1])
    face(paint===red?rust:ivory,a[1],b[1],b[2],a[2])
    if(tornEdge){
      // A torn fold exposes the dark interior along the approach side.
      const notch=[-9.42,830.08,.39], flap=[-8.92,829.97,.84]
      face(shade,a[0],a[3],notch)
      face(steel,a[3],b[3],notch)
      face(ivory,b[3],b[0],notch)
      face(chalk,a[0],notch,flap)
      face(steel,flap,notch,b[0])
      face(ivory,a[0],flap,b[0])
    }else face(paint===red?rust:ivory,a[0],b[0],b[3],a[3])
    if(a[4]){
      face(belly,a[3],b[3],b[4],a[4])
      face(shade,a[4],b[4],b[2],a[2])
    }
  }
  for(let j=1;j<wing.length;j++)panel(wing[j-1],wing[j],j===1?red:chalk)
  const tip=wing.at(-1)
  face(steel,tip[0],tip[1],tip[2],tip[4],tip[3])
  face(steel,p(-1.75,-1.65,.48),p(-1.53,-1.65,.47),p(-1.02,-6.32,2.17),p(-1.2,-6.32,2.14))
  face(shade,p(-1.75,1.59,.48),p(-1.53,1.59,.47),p(.89,4.79,.13),p(.84,4.49,.05))
  face(ivory,p(-2.57,3.3,3.65),p(-1.21,3.3,3.7),p(-1.36,3.86,3.04))
  face(chalk,p(-.82,3.3,3.73),p(.58,3.3,3.72),p(-.35,4.1,3.53))

  // The sheared-off panel rests across the edge line. Its leading edge
  // is folded up, high enough to catch a wheel. Match the boxes below.
  const tipX=-5.55
  const torn=[
    [-14,833.4,.21,2.1],[-10.8,832.65,.74,2.11],[-7.3,832,1.39,1.87],[tipX,832,1.54,1.74]
  ].map(([x,s,h,r])=>[[x,s-r,h],[x,s,h*.6+.17],[x,s+r,.12],[x,s-r+.24,.03]])
  for(let i=1;i<torn.length;i++)panel(torn[i-1],torn[i],i===3?red:chalk,i===2)
  face(rust,...torn.at(-1))
  face(steel,...torn[0])
  face(ivory,[-13.99,831.3,.21],[-13.99,833.4,.29],[-14.91,831.37,.63])
  face(shade,[-13.99,833.4,.29],[-13.99,835.5,.12],[-14.5,835.94,.09])

  // Tight bounds matter most at the edge facing the runway.
  box(-10.8,tipX,830.23,832.08,0,1.54)
  box(-10.8,tipX,832.08,833.78,0,1.06)
  box(-14.5,-10.8,831,835.85,0,.74)
  box(-16.8,-12.1,825.73,830.65,0,2.33)
  box(-12.3,-10.86,827.4,829.1,1.59,2.72)
  box(-19.7,-14.1,828.71,835.1,0,4.56)
  box(-16.1,-13.2,831,835.5,3.11,4.38)
  box(-22.6,-18.6,834.1,839.8,.28,3.51)
  box(-28,-22.6,839.5,844.4,1.27,3.22)
  box(-27.6,-24.45,840.45,844.4,2.71,5.5)
  box(-28.3,-26.15,841.85,844.4,5.5,7.7)
  box(-31.7,-27.9,838.8,842.3,1.6,2.53)
  box(-25.3,-21.8,843.6,847.44,2.45,3.51)
  box(-25.1,-19,825.7,831.4,0,4.34)
  box(-30.9,-23,821.43,828.9,0,1.08)
  // A pair of skids veers off the wheel tracks. The right one ends
  // first, giving way to a broad belly scrape and scattered paint.
  // All marks are fixed in runway coordinates and have no collision box.
  function mark(color,replay,points){
    const stations=points.map(v=>v[1])
    trail.push({color,replay,points,start:Math.min(...stations),s:Math.max(...stations)})
  }
  function streak(line,color,replay){
    const edge=side=>line.map(([x,s,w])=>[x+side*w/2,s,.01])
    mark(color,replay,[...edge(-1),...edge(1).reverse()])
  }
  const tire='#0a0909b5', rubber='#050a14b0'
  // Both tires start on pavement. The left tire runs through the 675 ft
  // light, the right follows at 750 ft and the folded wing scuffs the last.
  streak([[-2.8,588,0],[-3.3,603,.31],[-4.63,622,.48],[-6.91,645,.54],
    [-9.34,665,.68],[-10.7,675,.74],[-12.02,686,.83],[-13.92,704,.72],
    [-15.6,723,.8],[-17.26,750,.86],[-18.53,775,.65],[-19.1,790,.39],[-19.6,803,0]],tire,rubber)
  streak([[5.19,592,0],[4.59,605,.32],[3.21,624,.41],[1.09,645,.55],
    [-1.43,665,.61],[-2.78,675,.69],[-4.26,687,.6],[-6.28,706,.55],
    [-8.3,726,.72],[-10.7,750,.7],[-12.27,767,.85],[-13.55,783,.46],[-14.03,791,0]],tire,rubber)
  // Disturbed earth flares out behind the light base and runs all the
  // way up to the belly. Leave the narrow tire cut visible beside it.
  streak([[-10.25,672,0],[-10.9,676,1.58],[-11.1,683,1.14],[-12.8,702,1.34],
    [-15.1,730,1.57],[-15.9,755,2.36],[-16.5,781,3.04],[-17.42,803,4.48],
    [-17.78,832,3.3]],'#251c18bd','#050b159c')
  streak([[-10.72,675,0],[-10.53,679,.21],[-11.95,696,.33],[-14.7,725,.17],
    [-16.5,769,.31],[-17.2,802,0]],'#b09b7485','#91837688')
  streak([[-5.6,769,0],[-6.44,792,.26],[-7.9,808,.43],[-10.7,825,.68],[-13.1,833,0]],tire,rubber)
  // Low, folded pieces of sheet metal. The exposed face picks up the
  // landing light while the underside and its small shadow stay dark.
  for(const [x,s,w,l,angle,paint] of [
    [-11.2,752,.56,1.03,-.6,steel],[-9.3,753,.27,.41,.7,ivory],
    [-10,755,.3,.5,-.8,shade],[-12.3,757,.4,.8,.22,belly],
    [-7,778,.43,.89,.3,shade],[-9.8,787,.8,1.5,-.8,ivory],
    [-6.4,792,.43,.72,.6,red],[-8.2,795,.32,.55,-.25,shade],
    [-11,798,1.13,1.84,.94,red],[-8.6,802,.7,1.35,.42,chalk],
    [-15,806,.57,1.3,-.94,shade],[-12,810,.49,1.86,.67,ivory],
    [-7.2,812,.5,.63,-.6,steel],[-8,814,.33,.7,.9,red],
    [-10.9,818,1.45,2.18,-.93,chalk],[-17,820,.96,1.3,.5,rust],
    [-14.1,821,.35,.88,.95,shade],[-7.7,823,.64,1.3,-.44,ivory],
    [-20.5,825,.8,1.6,-1.12,ivory],[-9.6,826,.51,.9,.59,red]
  ]){
    const a=Math.cos(angle),b=Math.sin(angle)
    const v=(u,t,h=0)=>[x+a*u*w-b*t*l,s+b*u*w+a*t*l,h]
    const corner=v(-.55,-.36),lip=v(.16,.55),fold=v(-.12,-.32,.23*w)
    mark('#080a10be','#050912c0',[v(-.63,-.5),v(.68,-.22),v(.47,.48),v(-.12,.73)])
    mark(paint,tones[paint],[corner,fold,lip,v(-.48,.22)])
    mark(belly,tones[belly],[fold,v(.6,-.19),lip])
  }
  // The cabin and each crumpled wing touch the ground separately.
  for(const outline of [
    [[-31,823],[-22,825],[-16,830],[-20,833],[-30,829]],
    [[-28,842],[-19,829],[-14,825],[-11,828],[-16,836],[-24,845]],
    [[-15,831],[-9,829],[tipX+.35,830],[tipX+.3,834],[-14,836]],
    [[-19.6,831],[-14.5,825],[-12.2,828],[-17.8,835]]
  ])mark('#05091688','#03081591',outline.map(([x,s])=>[x,s,0]))
  function collisionTrail(){
    // The left main clips the torn wing at 832 ft. It skips while the
    // right tire stays loaded, then both scrub sideways toward the dirt.
    const gold='#eeb24f', brass='#9c7849'
    // [station, track midpoint, half-track]. The mains begin eight feet
    // apart. Their paths converge as the airplane swings around to the left.
    const line=[[832,tipX+4,4],[869,-.52,4],[941,.73,4],[997,.04,4],
      [1050,-1.26,4],[1114,-1.87,4],[1190,-.43,4],[1224,-.48,4],
      [1257,-1.36,4],[1281,-2.62,4],[1302,-4.69,3.97],[1319,-7.14,3.85],
      [1332,-9.93,3.64],[1341,-12.76,3.21],[1348,-15.97,2.63],[1354,-19,1.67]]
    // Bake a smooth ribbon once per section. A softer border sits under
    // the dark tread. Independent taper and gaps record the two loads.
    function skid(side,a,b,width){
      const track=[], n=Math.ceil((b-a)/4)
      for(let j=0;j<=n;j++){
        const s=a+(b-a)*j/n
        const k=Math.max(1,line.findIndex(([at])=>at>=s))
        const [start,x,r]=line[k-1], [end,y,q]=line[k]
        const [before,l]=line[Math.max(0,k-2)], [after,h]=line[Math.min(k+1,line.length-1)]
        const t=(s-start)/(end-start), span=t*(1-t)*(end-start)
        const center=x+(y-x)*t*t*(3-2*t)+span*((y-l)*(1-t)/(end-before)-(h-x)*t/(after-start))
        const load=(.44+.56*Math.min(1,(s-a)/8,(b-s)/10))*(.93+.12*Math.sin(.57*s+side)+.07*Math.cos(.28*s))
        track.push([center+side*(r+t*(q-r)),s,width*load])
      }
      streak(track.map(([x,s,w])=>[x,s,w*1.26]),'#1b15124a','#070b175c')
      // A faint drag outlasts the heavy scuff as the wheel lifts.
      const first=side===1?2:1,last=n-(side===1?1:2)
      const tread=track.slice(first,last+1)
      tread[0]=[tread[0][0]-.03,tread[0][1],.09]
      tread[tread.length-1]=[tread.at(-1)[0]+.05,tread.at(-1)[1],.07]
      streak(tread,'#100e0d80','#030912a0')
    }
    for(const part of [[832,855,.48],[873,919,.34],[938,988,.38],[1002,1093,.46],
      [1097,1124,.31],[1150,1206,.42],[1217,1269,.45],[1273,1339,.56]])skid(-1,...part)
    for(const part of [[832,894,.41],[902,961,.36],[991,1070,.4],[1091,1159,.28],
      [1183,1243,.37],[1255,1302,.41],[1306,1354,.54]])skid(1,...part)
    // Gouges through the wingtip paint and a short spray of metal.
    streak([[tipX,831,.51],[-5.31,837,.83],[-4.85,843,.52],[-4.64,851,.23],[-4,858,0]],
      '#211917ab','#030815b0')
    streak([[tipX,832,.21],[-5.48,836,.18],[-5.03,842,.12],[-4.94,849,0]],gold,brass)
    // A gold-banded section of the missing wing lies off the left edge.
    const a=[-15.6,869,.05],b=[-10.8,863,.05],c=[-12.1,861,.08],
      d=[-17.3,866.8,.18],crease=[-13.2,864.4,.52]
    mark('#070b12a3','#02070eb5',[[-18,867,0],[-12,860,0],[-10,863,0],[-15.6,870,0]])
    mark(ivory,tones[ivory],[a,b,crease])
    mark(shade,tones[shade],[crease,b,c,d])
    mark(chalk,tones[chalk],[a,crease,d])
    mark(gold,brass,[a,[-14.8,867.9,.24],[-16.5,866,.3],d])
    mark(steel,tones[steel],[c,b,[-11.3,861.4,.26]])
    // The left wheel digs in. The nose plows a fan of dirt beneath the
    // cowl, leaving lighter scores where the torn skin scraped the strip.
    streak([[-9.76,1311,0],[-10.8,1317,.76],[-11.9,1323,1.06],[-12.95,1328,1.41],
      [-14.13,1335,1.18],[-16.3,1342,2.29],[-19.5,1349,2.85],[-23.94,1356,1.37]],
      '#281d19b5','#110d119e')
    streak([[-9.79,1317,0],[-10.39,1321,.12],[-11.12,1326,.26],[-11.75,1329,.12],
      [-13.41,1334,.45],[-14.71,1340,0]],'#a2845f81','#a1866c59')
    streak([[-5.24,1307,0],[-6.56,1316,.42],[-7.91,1323,.78],[-9.61,1330,1.05],
      [-11.04,1335,1.62],[-13.53,1342,2.08],[-16.66,1349,2.81],[-19.87,1355,2.27]],
      '#2a211c91','#030815a3')
    streak([[-6.39,1315,0],[-8.04,1324,.1],[-9.89,1331,.17],
      [-11.56,1337,.13],[-13.21,1341,0]],'#d8cba177','#9e8b7961')
    streak([[-6.8,1319,0],[-7.97,1326,.16],[-8.72,1329,.11],
      [-10.08,1334,.21],[-11.27,1337.5,0]],tire,rubber)
    for(const [x,s,w] of [[-5.6,837,.4],[-7.55,840,.62],[-8.7,849,1.1],[-4.6,862,.6],
      [-9.4,874,.76],[-4.8,891,.35],[-7,957,.46],[-1.5,1011,.42],[-4.5,1113,.6],
      [-5.8,1198,.51],[-8.3,1268,.6],[-6.2,1302,.49],[-3.87,1312,.24],
      [-6.38,1323,.38],[-9.79,1324,.51],[-5.47,1327,.33],[-11.24,1330,.46],
      [-8.66,1334,.83],[-7.67,1338,.39],[-10.59,1337,.44]]){
      const tip=[x+.37*w,s+w,.2*w],base=[x-w,s,0]
      mark(gold,brass,[base,tip,[x+.68*w,s+.29*w,0]])
      mark(steel,tones[steel],[base,tip,[x+.31*w,s+1.84*w,0]])
    }
  }
  collisionTrail()

  // A low-wing airplane slid across the last intact shoulder. The cowl
  // is buried in the dirt and the near wing has folded at its spar.
  function endWreck(){
    const faces=[],boxes=[],trail=[]
    const gold='#efac43', ochre='#b96529'
    const paint={...tones,[gold]:'#937451',[ochre]:'#694c42'}
    const skin=(color,...points)=>faces.push({points,color,replay:paint[color]})
    const q=(u,v,h)=>[-19+.91*u+.4146*v,1354-.4146*u+.91*v,h]
    // Longitudinal sections. Low sill, gold belt, sloped canopy.
    const body=[
      [-5.25,.98,.02,.24,.42,.69,.83],
      [-4.31,1.63,.01,.68,1.36,1.56,1.81,.26],
      [-2.3,1.61,0,.62,1.07,1.48,1.78,-.15],
      [-1.02,1.69,.03,.92,1.46,1.99,3.54],
      [1.65,1.68,.17,1.21,1.67,2.14,3.76],
      [4.33,1.16,.02,.49,.78,1.19,1.34,-.5],
      [5.81,.86,1.39,1.99,2.36,2.72,3.01,-.15],
      [6.76,.67,1.06,1.31,1.65,1.84,2.09,-.56],
      [11.86,.27,0,.33,.49,.72,.93,-.73]
    ].map(([u,w,b,l,t,s,r,twist=0])=>[-1,1].map(d=>[
      q(u,w*d*.66+twist,b),q(u,w*d+twist,l),q(u,w*d+twist,t),
      q(u,w*d+twist,s),q(u,w*d*.71+twist,r+.12*d)
    ]))
    for(let i=1;i<body.length;i++){
      const a=body[i-1],b=body[i]
      skin(belly,a[0][0],b[0][0],b[1][0],a[1][0])
      skin(i===3?'#243c50':i===1?gold:ivory,a[0][4],b[0][4],b[1][4],a[1][4])
      for(let j=0;j<2;j++){
        const l=a[j],r=b[j]
        skin(j?belly:shade,l[0],r[0],r[1],l[1])
        skin(j?ochre:gold,l[1],r[1],r[2],l[2])
        skin(j?shade:chalk,l[2],r[2],r[3],l[3])
        skin(i>=3 && i<=5?glass:j?shade:ivory,l[3],r[3],r[4],l[4])
        if(i===4){
          const sill=q(.76,j?1.7:-1.7,2.07), top=q(.55,j?1.22:-1.22,j?3.78:3.55)
          skin(chalk,sill,top,q(.72,j?1.22:-1.22,top[2]),q(.94,j?1.7:-1.7,2.1))
        }
      }
    }
    for(const [a,b] of [body[0],body.at(-1)])skin(steel,...a,...b.slice().reverse())
    // Crumpled prop against the ground. One flap of cowling has bent
    // back over the engine and left a dark opening under its torn lip.
    skin(steel,q(-5.34,0,.55),q(-5.5,.42,.51),q(-5.14,1.92,1.01),q(-5.54,1.85,1.27))
    skin(steel,q(-5.34,0,.55),q(-5.73,-1,.03),q(-5.01,-2.39,.01),q(-5.22,-.38,.04))
    skin(gold,q(-5.86,0,.24),q(-5.26,.39,.82),q(-5.32,-.32,.66))
    skin(steel,q(-4.85,-1.24,.67),q(-3.27,-1.79,1.27),q(-3.09,-1.36,2.86))
    skin(ochre,q(-4.85,-1.24,.67),q(-4.47,-2.12,2.42),q(-3.09,-1.36,2.86))
    skin(chalk,q(-4.47,-2.12,2.42),q(-3.09,-1.36,2.86),q(-4.22,1.03,1.96))
    skin(steel,q(3.76,-1.77,.6),q(4.43,-1.61,1.12),q(5.45,-1.2,2.64),q(4.61,-1.72,.39))
    skin(chalk,q(4.42,-1.61,1.11),q(4.88,-2.24,2.13),q(5.45,-1.2,2.64))

    // The kinked boom is down on the shoulder. Its fin has sheared
    // sideways and a folded stabilizer projects over the edge line.
    const fin=(u,h)=>q(u,-.76-.69*(h-.92),h)
    skin(ivory,fin(8.54,1.38),fin(11.91,.87),fin(12.4,2.62),fin(10.1,3.22))
    skin(gold,fin(10.1,3.22),fin(12.4,2.62),fin(12.51,3.48),fin(10.74,3.94))
    skin(ochre,fin(10.74,3.94),fin(12.51,3.48),fin(12.64,4.18),fin(11.72,4.02))
    skin(shade,fin(11.91,.87),fin(12.4,2.62),q(13.25,-2.13,1.91),q(12.52,-1.81,.38))
    const root=q(9.32,-.7,1.09), aft=q(11.91,-.68,.73)
    skin(ivory,root,aft,[-10.41,1344.35,.14],[-12.59,1344.65,.26])
    skin(ochre,root,[-12.59,1344.65,.26],[-12.46,1344.73,.03],q(9.32,-.7,.9))
    const fold=[-8.45,1349.92,1.57], point=[-7.5,1348.01,.51]
    skin(ivory,root,aft,fold,[-9.68,1350.55,.8])
    skin(gold,fold,point,[-7.74,1347.65,.29],aft)
    skin(ochre,fold,point,[-7.51,1348.32,.01],[-8.16,1350.24,.14])
    skin(steel,aft,point,[-7.56,1347.94,.02])

    // The near wing dug in, buckling up at the spar. On the far side
    // the outer panel is missing, leaving a ripped skin and exposed rib.
    const span=[
      [-7.58,-2.45,6.58,1.52],[-7.85,-2.14,5.72,1.61],[-7.74,-1.74,2.36,1.68],
      [-6.46,-.4,.14,1.86],[-3.7,.45,.05,2.25],[-1.22,.48,.77,2.4],
      [1.24,.47,.78,2.35],[3.66,.72,.11,2.11],[4.85,1.69,.34,1.64]
    ].map(([v,u,h,w])=>[q(u-w,v,h),q(u,v,h+.12),q(u+w,v,h+.01),q(u-w+.13,v,Math.max(0,h-.3))])
    for(let i=1;i<span.length;i++){
      if(i===6)continue
      const [a,b,c,d]=span[i-1], [e,g,k,m]=span[i]
      const tip=i===1
      skin(tip?gold:ivory,a,b,g,e)
      skin(tip?ochre:shade,b,c,k,g)
      skin(tip?ochre:chalk,a,e,m,d)
      skin(belly,d,m,k,c)
    }
    skin(ochre,...span[0])
    skin(steel,...span.at(-1))
    skin(steel,q(.1,4.82,.26),q(.27,4.84,.03),q(.38,5.92,.93),q(.31,5.81,1.04))
    skin(ivory,q(1.14,4.83,.38),q(2.86,4.84,.36),q(1.43,5.63,1.41))
    skin(shade,q(1.43,5.63,1.41),q(2.86,4.84,.36),q(2.51,5.06,.02))
    skin(ochre,q(-.68,-7.74,2.26),q(.41,-7.36,.63),q(-.44,-8.47,1.52))

    // Compact collision volumes follow the cabin, boom and folded wings.
    for(const [x0,x1,s0,s1,h0,h1] of [
      [-24.81,-22.2,1353.96,1358.02,0,1.48],[-24.05,-22.26,1353.64,1356.81,.75,2.86],
      [-22.35,-20.52,1353.37,1356.32,0,1.95],[-20.65,-16.83,1351.8,1355.86,0,3.88],
      [-17.88,-14.38,1350.72,1354.63,.01,2.94],[-15.72,-12.7,1350.19,1352.64,.36,3.13],
      [-13.38,-10.12,1349.16,1351.61,.3,2.2],[-10.49,-8.42,1347.9,1350.46,0,1.5],
      [-11.75,-8.5,1345.7,1348.76,.94,4.18],[-8.75,-7.83,1346.55,1347.82,.36,1.92],
      [-12.59,-10.13,1344.35,1348.97,.04,1.09],
      [-8.53,-7.5,1347.65,1348.45,0,.6],[-8.53,-7.84,1348.45,1350.24,0,1.57],
      [-25.76,-22.38,1346.58,1348.82,2.26,6.7],[-24.92,-20.21,1346.44,1349.07,0,2.49],
      [-23.74,-17.18,1347.49,1352.83,0,.89],[-20.24,-15.11,1353.67,1358.63,0,.9],
      [-16.78,-13.94,1356.92,1359.36,0,1.41]
    ])boxes.push({x:(x0+x1)/2,s:(s0+s1)/2,h:(h0+h1)/2,
      rx:(x1-x0)/2,rs:(s1-s0)/2,rh:(h1-h0)/2})

    function mark(color,replay,points){
      const surface=points.map(([x,s,h=0])=>[x,s,h])
      trail.push({points:surface,color,replay,s:Math.max(...surface.map(v=>v[1]))})
    }
    for(const shadow of [
      [[-25.3,1356],[-21.8,1353],[-15.3,1350],[-12.6,1350.7],[-18.2,1356],[-24.5,1358.4]],
      [[-25.9,1347.6],[-20.6,1346.8],[-16.3,1352.6],[-22.4,1353.8]],
      [[-21,1354],[-15.51,1354.2],[-13.6,1357.5],[-17,1359.4]],
      [[-15.4,1351],[-12.59,1344.35],[-10.26,1344.4],[-7.39,1347.85],[-8.63,1350.5],[-14.31,1352.37]]
    ])mark('#0b0c1088','#04091899',shadow)
    for(const [x,s,w,tint] of [[-13.3,1339,.55,gold],[-10.4,1341,.74,ivory],
      [-15.16,1342,.85,steel],[-12.1,1338,.63,ochre],[-8.6,1343,1.3,ivory],
      [-14.7,1344,.85,gold],[-17.2,1346,.91,belly],[-9.49,1346,.66,steel],
      [-18.35,1348,.61,ochre],[-10.7,1350,.43,shade],[-8.6,1346,.38,gold]]){
      const a=[x-w*.6,s], b=[x+w*.5,s+.6*w], c=[x,s+w,.19*w]
      mark(tint,paint[tint],[a,c,b,[x+w*.3,s-.26*w]])
      mark(steel,tones[steel],[a,[x-w*.22,s+w*1.36],c])
    }
    return {faces,boxes,trail}
  }
  // A nose-first impact in the touchdown zone. The engine is buried
  // on the centerline and the wings span the pavement from dirt to cliff.
  function thresholdWreck(station){
    const faces=[],boxes=[],trail=[]
    const blue='#539fc4', navy='#245477', char='#282327'
    const paint={...tones,[blue]:'#467192',[navy]:'#213a58',[char]:'#111722'}
    const skin=(color,...points)=>faces.push({points,color,replay:paint[color]})
    // Anchor the whole site to the engine, including the detached wing,
    // collision boxes, scorch marks and debris.
    const at=(x,offset,h)=>[x,station+offset,h]
    const q=(aft,span,h)=>at(-.56*aft-.828*span,-.828*aft+.56*span,h)
    // Bound individual sections, leaving air between the broken panels.
    // Paint chips and scorch marks are flat.
    function solid(...points){
      const bounds=[0,1,2].map(i=>{
        const axis=points.map(p=>p[i]),a=Math.min(...axis),b=Math.max(...axis)
        return [(a+b)/2,(b-a)/2]
      })
      const [[x,rx],[s,rs],[h,rh]]=bounds
      boxes.push({x,s,h,rx,rs,rh})
    }
    // Split the sloping surfaces nearest the passing wingtip. One broad
    // box around a drooping stabilizer would catch a wing in empty air.
    const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2)
    function tilted(a,b,c,d){
      const l=mid(a,d),r=mid(b,c)
      solid(a,b,l,r)
      solid(l,r,c,d)
    }
    // The cabin pitches into the crushed engine. The skin folds over
    // itself behind the rear window and the tail settles on the road.
    const body=[
      // aft, half width, keel, stripe base, sill, roof, roof offset
      [.12,1.33,0,.07,.16,.31,-.74],[1.24,1.83,.01,.25,.75,1.32,-1.31],
      [2.74,1.76,.04,.68,1.38,1.81,-1.38],[4.27,1.78,.4,1.62,2.43,3.79,-2.47],
      [6.16,1.7,1.76,2.64,3.51,5.36,-1.84],[7.42,1.51,2.74,3.56,4.28,5.28,-.86],
      [8.39,1.16,3.04,3.76,4.32,5.67,-1.53],[8.63,1.28,1.89,2.84,3.33,3.74,.93],
      [10.52,1.07,.93,1.73,2.16,2.81,.61],[12.95,.82,.22,.85,1.19,1.71,.46],
      [15.32,.43,.01,.34,.68,1.02,.14]
    ].map(([u,w,b,l,s,r,lean])=>[-1,1].map(d=>[
      q(u,.69*d*w,b),q(u+.35*lean,d*w,l),q(u+.51*lean,d*w,l+.59*(s-l)),
      q(u+.64*lean,d*w,s),q(u+lean,d*w*.76,r)
    ]))
    for(let i=1;i<body.length;i++){
      const a=body[i-1],b=body[i]
      const burnt=i<3
      skin(burnt?char:shade,a[0][0],b[0][0],b[1][0],a[1][0])
      skin(burnt?steel:i===3?glass:chalk,a[0][4],a[1][4],b[1][4],b[0][4])
      for(let j=0;j<2;j++){
        const l=a[j],r=b[j]
        skin(burnt?char:j?belly:ivory,l[0],l[1],r[1],r[0])
        skin(burnt?steel:j?navy:blue,l[1],l[2],r[2],r[1])
        skin(burnt?belly:j?shade:ivory,l[2],l[3],r[3],r[2])
        skin(burnt?char:i<=5?glass:j?ivory:chalk,l[3],l[4],r[4],r[3])
      }
      const from=a.flat(),to=b.flat()
      if(Math.abs(to[0][2]-from[0][2])>1.25){
        const section=from.map((point,j)=>mid(point,to[j]))
        solid(...from,...section)
        solid(...section,...to)
      }else solid(...from,...to)
    }
    for(const [a,b] of [body[0],body.at(-1)])skin(steel,...a,...b.slice().reverse())
    skin(ivory,q(4.93,-1.75,3.44),q(5.18,-1.75,3.63),q(4.6,-1.31,5.35),q(4.32,-1.31,5.36))
    skin(steel,q(7.32,-1.42,3.64),q(6.86,-1.05,5.63),q(8.89,-1.22,3.43))
    skin(shade,q(7.32,-1.42,3.64),q(8.89,-1.22,3.43),q(8.56,-1.4,2.3))
    skin(char,q(2.6,-1.74,1.35),q(2.29,-2.23,2.31),q(1.25,-1.77,.73))
    skin(belly,q(2.29,-2.23,2.31),q(1.25,-1.77,.73),q(1,-1.86,1.61))

    // The fin is canted away from the crushed side of the tail.
    const fin=(u,h)=>q(u,.43*(h-1.18),h)
    const a=fin(10.84,1.87), b=fin(14.56,.73), c=fin(15.41,4.26), d=fin(12.97,4.92)
    const e=fin(15.63,5.39), g=fin(13.65,5.86)
    const hinge=q(15.31,-.17,.45),rudder=q(16.57,.48,4.04),cap=q(16.4,1.22,5.29)
    skin(ivory,a,b,c,d)
    skin(blue,d,c,e,g)
    skin(chalk,g,e,fin(15.92,5.95),fin(14.13,6.44))
    skin(shade,b,hinge,rudder,c)
    skin(navy,c,rudder,cap,e)
    tilted(a,hinge,rudder,d)
    solid(d,c,cap,fin(14.13,6.44),g)
    for(const side of [-1,1]){
      const near=q(12.41,0,1.21),aft=q(15.32,0,.46)
      const h=side<0?2.23:.32
      const lead=q(12.99,side*5.1,h),tip=q(15.37,side*5.13,h-.27)
      skin(side>0?shade:chalk,near,aft,tip,lead)
      skin(navy,near,lead,q(13.08,side*5.1,h-.26),q(12.49,0,1.03))
      if(side<0){
        const chord=mid(near,aft),edge=mid(lead,tip)
        tilted(near,chord,edge,lead)
        tilted(chord,aft,tip,edge)
      }else solid(near,aft,lead,tip)
    }

    // One wing crumpled along the dirt. The opposite wing broke away
    // at the root and its tip hangs over the broken edge.
    // Each station gives the leading and trailing edges of the folded
    // sheet. Split steep panels so the empty space above them stays clear.
    function wing(rows){
      let prior
      for(const [lead,back,tip] of rows){
        const ridge=mid(lead,back)
        ridge[2]+=.18
        const lower=[lead[0],lead[1]-.16,Math.max(.02,lead[2]-.36)]
        const row=[lead,ridge,back,lower]
        if(prior){
          const [l,m,r,b]=prior
          skin(tip?blue:ivory,l,m,ridge,lead)
          skin(tip?navy:chalk,m,r,back,ridge)
          skin(tip?navy:shade,l,lead,lower,b)
          skin(belly,r,b,lower,back)
          tilted(b,r,back,lower)
        }else skin(steel,...row)
        prior=row
      }
      skin(steel,...prior)
    }
    wing([[q(1.73,-1.8,3.81),q(4.51,-1.8,5.36)],
      [q(1.84,1.61,3.8),q(4.62,1.61,5.44)],
      [at(-4.44,2.1,1.72),at(-5.18,-.57,4.12)],
      [at(-7.85,3.28,.43),at(-8.57,-.25,2.34)],
      [at(-12.21,4.17,.29),at(-12.36,1.14,1.51)],
      [at(-13.46,3.73,.67),at(-13.27,1.4,2.32),true]])
    wing([[q(3.36,-1.81,1.32),q(5.17,-2.24,2.54)],
      [at(3.43,-1.09,.36),at(3.78,-3.53,2.86)],
      [at(6.25,-1.53,.32),at(6.57,-5.25,1.66)],
      [at(8.63,-2.23,.25),at(8.44,-5.69,1.28)],
      [at(9.87,-2.98,.61),at(9.41,-5.91,2.14),true]])
    skin(steel,q(4.06,-1.66,1.24),q(4.39,-1.71,1.34),at(3.66,-3.55,1.67),at(3.28,-3.44,1.76))
    skin(chalk,q(1.73,-1.8,3.81),q(3.74,-2.57,3.46),q(4.51,-1.8,5.36))
    skin(steel,q(4.51,-1.8,5.36),q(3.74,-2.57,3.46),q(4.27,-2.67,3.27))
    // A buckled main leg lies under the open side of the cabin.
    skin(shade,q(5.49,-1.37,1.93),q(6.28,-1.51,2.4),q(6.75,-2.52,.42),q(6.48,-2.62,.49))
    for(const r of [.67,.32]){
      const rim=Array.from({length:10},(_,i)=>q(6.7+r*Math.cos(i*Math.PI/5),-2.9+r*.21,.71+r*Math.sin(i*Math.PI/5)))
      skin(r>.5?char:shade,...rim)
      if(r>.5)solid(...rim,q(6.7,-2.23,.71))
    }

    const ash=(color,replay,points)=>trail.push({color,replay,points,s:Math.max(...points.map(p=>p[1]))})
    for(const [u,v,w,l] of [[-8,2,6.1,1.87],[5.08,-3.08,3.65,1.77],[-7.52,-11.6,4.73,1.94],
      [-.12,-.76,4.77,4.11],[.23,-.84,3.52,3.04],[.36,-.33,2.52,2.28]]){
      const ring=Array.from({length:15},(_,i)=>{
        const t=i*Math.PI*2/15,r=.9+.15*Math.sin(i*2.58+v)
        return at(u+w*r*Math.cos(t),v+l*r*Math.sin(t),.01)
      })
      ash('#140d0a8c','#05091299',ring)
    }
    for(const [x,s,w,tint] of [[-4.64,-18,.72,blue],[4.52,-15.7,.45,ivory],
      [-8.27,-11.55,.68,belly],[2.1,-9.4,.77,chalk],[-6.53,-7.7,.34,shade],
      [-9.41,-6.28,.92,blue],[6.78,-4.45,.72,steel],[5.25,-3.87,.37,ivory],
      [4.94,-.99,.49,char],[2.19,3.3,1.17,belly],[-8.15,4.71,.42,blue]]){
      const a=at(x-.47*w,s,.01),b=at(x+.61*w,s+w,.05),fold=at(x-.51*w,s+1.06*w,.24*w)
      ash(tint,paint[tint],[a,fold,b])
      ash(char,paint[char],[a,b,at(x+.5*w,s-.18*w,.01)])
    }
    return {station,smoke:q(.96,-.55,.9),faces,boxes,trail}
  }
  const end=endWreck(), threshold=thresholdWreck(216)
  return {sites:[{station:1352,faces:end.faces,boxes:end.boxes},{station:832,faces,boxes},threshold],
    trail:trail.concat(end.trail,threshold.trail),boxes:boxes.concat(end.boxes,threshold.boxes)}
})()

if(typeof module!=='undefined' && module.exports)module.exports=LandingWreck
