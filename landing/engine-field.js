// Summer stubble and shelterbelts. Geometry stays in runway feet. Only
// the very distant skyline and the little individual tree crowns are sprites.
function drawEngineField({f,c,poly,project,shape,gradient,glow,focal,eye,width,height,reach,drawStrip}){
  function build(length){
    let seed=358194
    const r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const pick=a=>a[Math.floor(r(0,a.length))]
    const image=(w,h)=>{
      const canvas=document.createElement('canvas')
      canvas.width=w; canvas.height=h
      return canvas.getContext('2d')
    }
    // Cumulus beyond the hills, sunlit on their left faces.
    const sky=image(3400,490)
    sky.translate(1700,464)
    const path=(p,points,col)=>shape(points,col,null,1,p)
    for(let j=0;j<34;j++){
      const x=r(-1670,1670),y=-r(44,343),a=r(.3,1.3)
      sky.save();sky.translate(x,y);sky.scale(a,a)
      const crest=[]
      for(let i=0;i<29;i++){
        const t=(i-14)/14
        const rise=(1-t*t)*(35+17*Math.sin(i*.45+j)+7*Math.sin(i*1.42+j)+r(-5,5))
        crest.push([146*t,-rise])
      }
      path(sky,crest.concat([[96,5],[51,3],[20,7],[-110,4]]),'#fff6dfd9')
      path(sky,crest.map(([a,b])=>[a+6,b*.65]).concat([[66,5],[-83,3]]),'#e6e5daab')
      path(sky,[[-156,0],[-37,-8],[29,-4],[111,-6],[153,1],[61,5],[-25,6]],'#c6c9c999')
      path(sky,[[-174,10],[-46,7],[78,12]],'#ffedcdaa')
      sky.restore()
    }
    for(let j=0;j<4;j++){
      const land=[]
      for(let i=-1700;i<=1700;i+=5){
        const a=i*.009+j*7
        const w=11*Math.cos(a)+12*Math.sin(a*.42)+6*Math.cos(a*2.3)+2*Math.sin(a*5)
        land.push([i,-(59-16*j)-(1-j*.24)*w-r(0,j===3?4:1.5)])
      }
      const color=['#aeb3b3','#929f9e','#748982','#6a7964'][j]
      path(sky,[[-1700,24],...land,[1700,24]],color)
      for(let i=1;i<land.length-12;i+=10+Math.round(Math.sin(i*3+j)*4)){
        path(sky,[land[i],...land.slice(i+1,i+10),[land[i][0]+Math.cos(i+j)*90,12]],'#e0ca9914')
      }
    }

    // Rolling spurs overlap the agricultural plain. The foothills and
    // hedgerows share the mountain panorama, so they turn with the view.
    for(let j=0;j<3;j++){
      const y=x=>-9+7*j + 6*Math.sin(x*.013+j*1.9)+4*Math.sin(x*.025-j)+2*Math.sin(x*.053+j*3)
      const hill=[]
      for(let x=-1700;x<=1700;x+=3)hill.push([x,y(x)])
      path(sky,[[-1700,26],...hill,[1700,26]],['#868c68','#9d9c70','#b1a677'][j])
      const rim=[]
      for(let x=-1700;x<=1700;x+=1.5){
        const cluster=Math.max(0,Math.sin(x*.046+j)+.43*Math.cos(x*.023))
        rim.push([x,y(x)-cluster*(2+1.3*Math.cos(x*1.72)+.6*Math.sin(x*.51))])
      }
      path(sky,[...rim,...hill.slice().reverse()],['#5c7054','#738059','#81885e'][j])
    }
    // Feather the cached silhouette on both sides of the horizon.
    // Its lower edge goes fully transparent before the panorama ends.
    sky.save()
    const alpha=sky.createLinearGradient(0,-30,0,25)
    for(const [stop,a] of [[0,1],[.25,.97],[.49,.77],[.72,.37],[1,0]])
      alpha.addColorStop(stop,'rgba(0,0,0,'+a+')')
    sky.globalCompositeOperation='destination-in'
    sky.fillStyle=alpha
    sky.fillRect(-1700,-464,3400,490)
    sky.restore()
    // Round deciduous crowns built once with faceted highlights. Keep a
    // repeating palette but vary the foliage outline even in dense belts.
    const trees=[]
    for(let n=0;n<16;n++){
      const p=image(90,104)
      trees.push(p.canvas)
      const palette=[
        ['#323f35','#4f633e','#80914d','#b0b850'],
        ['#373c30','#676733','#9a923f','#d4b348'],
        ['#263b33','#405d40','#668345','#97a950'],
        ['#3e3929','#786036','#ac7435','#d3963b']
      ][n%4]
      p.fillStyle='#554334';p.fillRect(42,51,6,53)
      const crown=(x,y,w,h,color)=>{
        const points=[]
        for(let i=0;i<10;i++){
          const t=i*Math.PI/5,d=r(.8,1.14)
          points.push([x+Math.cos(t)*w*d,y+Math.sin(t)*h*d])
        }
        path(p,points,color)
      }
      crown(46,53,36,34,palette[0])
      for(let i=0;i<15;i++){
        const t=i*2.39,x=43+Math.cos(t)*r(13,23),y=44+Math.sin(t)*r(12,23)
        crown(x,y,18,18,palette[1])
        crown(x-4,y-5,14,12,palette[2])
        if(y<43 || x<32)crown(x-6,y-9,11,7,palette[3])
      }
    }

    const ground=[],objects=[]
    function group(x,s,radius){
      const o={x,s,radius,faces:[]}
      ground.push(o)
      return (color,...points)=>o.faces.push([points,color])
    }
    function tree(x,s,h){
      if(s<3100 && Math.abs(x)<(s<0?245:170))return
      const w=h*r(.58,1.02)
      objects.push({x,s,h,w,tree:trees[Math.floor(r(0,16))]})
    }
    const crops=['#c2944f','#d2a451','#d5ab5b','#ae713e','#9e904e','#c98944','#e1b760','#838447','#ac9e55']
    // A survey grid tilted across final. Irregular field widths, alternating
    // furrow directions and a narrow lane between holdings.
    const map=(u,v)=>[u+.25*v,v-.21*u,0]
    const us=[-12000,-7400,-5200,-3660,-2310,-1280,-540,435,1035,1770,2950,4240,6100,9100]
    const vs=[-4500,-2180,-1190,-425,327,1180,2030,2900,3850,5010,6450,8150,10200,13200,18000]
    for(let j=1;j<vs.length;j++)for(let i=1;i<us.length;i++){
      const u=us[i-1],v=vs[j-1],w=us[i]-u,d=vs[j]-v
      const [x,s]=map(u+w*.5,v+d*.5)
      const add=group(x,s,.59*Math.hypot(w,d))
      const face=(col,a,b,l,k)=>add(col,map(a,b),map(a+l,b),map(a+l,b+k),map(a,b+k))
      face(pick(crops),u,v,w,d)
      const far=s>4600 || Math.abs(x)>3300
      const sideways=r()<.36
      const band=sideways?(a,b,col)=>face(col,u+8,v+a,w-16,b):(a,b,col)=>face(col,u+a,v+7,b,d-14)
      const size=sideways?d:w
      for(let p=11;p<size-20;p+=far?112:37){
        band(p,r(7,19),pick(['#70492b1c','#f6d38739','#fbda8b2d']))
        if(!far && r()<.76)band(p+21,2.6,'#59482b24')
      }
      if(!far){
        for(let k=0;k<13;k++){
          const a=r(8,w-160),b=r(10,d-100)
          face(pick(['#6a582c13','#fff0b31d']),u+a,v+b,r(54,149),r(6,64))
        }
      }
      face('#675f38a1',u,v,w,10)
      face('#69683cee',u,v,8,d)
      if(j%4===0 || j===3){
        face('#d7b177',u,v+3,w,14)
        face('#f5d18b',u,v+3,w,3)
        face('#97743f',u,v+17,w,2)
      }
      if(i%4===3)face('#d0ac76',u+4,v,13,d)
      if(r()<.68 && Math.abs(x)<6000 && s<10200){
        const start=r(0,w*.48),stop=r(.55*w,w)
        for(let t=start;t<stop;t+=r(16,47)){
          const [tx,ts]=map(u+t,v+r(-18,10))
          tree(tx,ts,r(19,52))
        }
      }
      if(!far && s<2500 && r()<.48)for(let k=0;k<14;k++){
        const [bx,bs]=map(u+r(50,w-60),v+r(30,d-30))
        if(Math.abs(bx)>180)objects.push({x:bx,s:bs,bale:true,h:6,w:8})
      }
    }
    // A worn, mown strip set into the fields, room for a single small
    // hangar and the fuel apron. Interrupt the verge with pale wheel ruts.
    for(let s=-95;s<length+75;s+=145){
      const add=group(0,s+75,275)
      const rect=(x,z,w,d,col)=>add(col,[x,z,0],[x+w,z,0],[x+w,z+d,0],[x,z+d,0])
      rect(-147,s,294,146,'#a99b50')
      for(const side of [-1,1]){
        add('#a99b50',[side*140,s,0],[side*r(151,168),s+40,0],[side*r(152,163),s+103,0],[side*140,s+145,0])
        for(let j=0;j<10;j++)rect(side*(55+j*8)-4,s,8,146,j%2?'#d1b85d42':'#83773725')
        for(let j=0;j<30;j++)rect(side*r(54,142),s+r(0,115),r(1,4),r(3,34),pick(['#70613942','#edcc723b']))
        for(let j=0;j<2;j++)rect(side*(121+j*5),s,2,146,'#d8bf7890')
        if(s<length)rect(side*47-6,Math.max(s,0),12,Math.min(length,s+146)-Math.max(s,0),'#bea26c')
      }
    }
    const apron=group(174,960,380)
    apron('#b49462',[104,723,0],[329,739,0],[320,1180,0],[95,1180,0])
    apron('#958572',[45,851,0],[90,894,0],[125,854,0],[276,860,0],[276,1048,0],[115,1048,0],[85,948,0],[45,981,0])
    apron('#e8c56a',[48,910,0],[206,910,0],[206,912,0],[48,912,0])
    function barn(x,s,w,d,h,red=true){
      const faces=[],a=(col,...points)=>faces.push([points,col])
      const l=x-w/2,b=x+w/2,z=s+d,k=h+w*.18
      objects.push({x,s,h:k,w,faces})
      a('#43332451',[l,s,0],[b+26,s-16,0],[b+32,z-4,0],[l,z,0])
      a(red?'#763c2e':'#676969',[l,s,0],[l,z,0],[l,z,h],[l,s,h])
      a(red?'#703b2c':'#87887c',[b,s,0],[b,z,0],[b,z,h],[b,s,h])
      a(red?'#ab4d32':'#d3c3a4',[l,s,0],[b,s,0],[b,s,h],[x,s,k],[l,s,h])
      a('#edf0de',[x-w*.31,s,0],[x+w*.31,s,0],[x+w*.31,s,h*.91],[x-w*.31,s,h*.91])
      a('#3a3834',[x-w*.28,s,0],[x+w*.28,s,0],[x+w*.28,s,h*.85],[x-w*.28,s,h*.85])
      a('#7a7060',[x-w*.27,s,0],[x-w*.1,s,0],[x-w*.1,s,h*.85],[x-w*.27,s,h*.85])
      if(red){
        for(const side of [-1,1]){
          const a0=x+side*w*.34,a1=x+side*w*.43
          a('#fcdfbc',[a0,s,8],[a1,s,8],[a1,s,19],[a0,s,19])
          a('#483b35',[a0+side,s,9],[a1-side,s,9],[a1-side,s,18],[a0+side,s,18])
        }
        a('#f1dab2',[x-9,s,h],[x+9,s,h],[x+9,s,h+7],[x-9,s,h+7])
        a('#584b40',[x-8,s,h+1],[x+8,s,h+1],[x+8,s,h+6],[x-8,s,h+6])
      }else{
        for(let i=1;i<7;i++){
          const from=s+i*d/8
          a('#394746',[l,from,h*.63],[l,from+6,h*.63],[l,from+6,h*.85],[l,from,h*.85])
        }
      }
      a('#b6b2a2',[l-3,s-2,h],[x,s-2,k+1],[x,z,k+1],[l-3,z,h])
      a('#616669',[x,s-2,k+1],[b+3,s-2,h],[b+3,z,h],[x,z,k+1])
      for(const t of [l-3,b+3])a('#f3e0b9',[x,s-2,k+1],[t,s-2,h],[t,s-2,h-1.7],[x,s-2,k-.7])
    }
    function silo(x,s,h){
      const faces=[],w=16
      objects.push({x,s,h:h+9,w:32,faces})
      const pt=(i,z)=>[x+Math.sin(i*Math.PI/5)*w,s-Math.cos(i*Math.PI/5)*w,z]
      for(let i=-3;i<3;i++)faces.push([[pt(i,0),pt(i+1,0),pt(i+1,h),pt(i,h)],
        ['#928e7f','#dfd8bd','#e9ddba','#c8b998','#9c9078','#756f63'][i+3]])
      for(let i=0;i<10;i++)faces.push([[pt(i,h),pt(i+1,h),[x,s,h+10]],i>5?'#d7d6c8':'#828689'])
    }
    barn(219,1040,91,98,24,false)
    barn(300,979,44,86,17,false)
    for(const [x,s,kind] of [[-375,155,0],[590,1840,1],[-1320,2260,2],[1270,237,3],[-720,3570,2],[1320,4690,0],[-2100,4100,3]]){
      const a=group(x,s,255)
      a('#c3a169',[x-141,s-55,0],[x+151,s-61,0],[x+185,s+180,0],[x-143,s+140,0])
      barn(x,s,kind===1?121:85,114,kind===2?24:32,kind%2===0)
      if(kind!==2)barn(x-100,s+35,56,76,18,kind===1)
      if(kind===3)barn(x+105,s+12,70,80,17,false)
      if(!kind){
        silo(x+72,s+28,62)
        silo(x+110,s+30,52)
      }
      if(kind===2)silo(x-69,s+65,54)
      for(let i=0;i<17;i++)tree(x+r(-180,173),s+r(142,196),r(23,55))
    }
    for(const [x,s] of [[-492,76],[-318,380],[306,1246],[-271,2010],[739,1721],[1220,234],[-670,3040],[-632,612]]){
      for(let k=0;k<16;k++)tree(x+r(-74,75),s+r(-58,58),r(25,56))
    }
    for(let x=-4010;x<4050;x+=r(15,48))tree(x,4750+280*Math.cos(x*.004)+r(-48,48),r(32,63))
    for(const sign of [-1,1])for(let i=0;i<33;i++){
      objects.push({x:sign*r(188,640),s:r(-665,-100),bale:true,h:6,w:8})
    }
    objects.sort((a,b)=>b.s-a.s)
    return {sky:sky.canvas,ground,objects,length}
  }
  const length=f.env?.length??2200
  if(drawEngineField.scene?.length!==length)drawEngineField.scene=build(length)
  const scene=drawEngineField.scene
  const horizon=f.yaw*Math.PI/180*focal
  c.fillStyle=gradient(-.42*focal,0,[[0,'#4c94bd'],[.56,'#87c4da'],[.84,'#d1dfd8'],[1,'#c0bc98']])
  c.fillRect(-reach,-reach,reach*2,reach+1)
  const sun=-.31*focal-horizon
  glow(sun,-.18*focal,.29*focal,'#ffefbe80','#ffdfa200')
  const haze=Math.max(.009*focal,eye*focal/10800)
  c.fillStyle=gradient(0,haze,[[0,'#c0bc98'],[.55,'#d2bb84'],[1,'#ba995c']])
  c.fillRect(-reach,0,reach*2,reach)
  const limit=Math.min(reach,(width+Math.abs(f.bank)*height*.022)*.54)
  const bottom=Math.max(.05*focal,.57*height+Math.abs(f.bank)*width*.01+(.058-(f.pitch||-6)*.018)*focal)
  const near=eye*focal/bottom
  for(const tile of scene.ground){
    const [u,v,k,z]=project(tile.x,tile.s)
    if(z+tile.radius<near || z>tile.radius && (Math.abs(u)>limit+tile.radius*k*1.5 || v>reach+tile.radius*k))continue
    if(z>8700 && tile.s>4600)poly(...tile.faces[0])
    else for(const [points,col] of tile.faces)poly(points,col)
  }
  // Aerial perspective over the farms keeps the runway easy to read.
  const fade=Math.max(.008*focal,eye*focal/2400)
  c.fillStyle=gradient(0,fade,[[0,'#c0bc98'],[.12,'#d4c398e0'],[.28,'#e8d29999'],[.55,'#ffdda138'],[1,'#edd19500']])
  c.fillRect(-reach,0,reach*2,fade)
  // As the airplane descends the foot of the hills climbs toward
  // the vanishing point and reveals the ground right under the runway.
  const base=focal*Math.min(.012,eye/41000)
  c.drawImage(scene.sky,-1.7*focal-horizon,base-.464*focal,3.4*focal,.49*focal)
  const veil=gradient(-focal*.045,haze*1.35,[[0,'#ffefce00'],[.42,'#ffe6b037'],[.7,'#ffe4b52c'],[1,'#ffdb9b00']])
  c.fillStyle=veil
  c.fillRect(-reach,-focal*.045,2*reach,haze*1.35+focal*.045)
  drawStrip()
  c.save()
  for(const o of scene.objects){
    const [u,v,k,z]=project(o.x,o.s)
    if(z<4 || Math.abs(u)>limit+o.w*k || v>reach+o.h*k)continue
    const w=o.w*k,h=o.h*k
    c.globalAlpha=Math.min(1,Math.max(0,(11200-z)/9300))
    if(o.tree){
      if(w>4)shape([[u-.18*w,v],[u+.22*w,v-h*.035],[u+h*.93,v+h*.06],[u+h*.58,v+h*.11]],'#382e2254')
      c.drawImage(o.tree,u-w/2,v-h,w,h)
    }else if(o.bale){
      if(w<1)continue
      shape([[u-w*.4,v],[u+w*.34,v+h*.15],[u+w,v],[u,v-h*.4]],'#71492b82')
      shape([[u-w*.5,v-h*.84],[u+w*.17,v-h],[u+w*.5,v-h*.7],[u+w*.46,v],[u-w*.45,v]],'#a66d32')
      shape([[u-w*.5,v-h*.84],[u+w*.17,v-h],[u+w*.5,v-h*.7],[u-w*.33,v-h*.55]],'#f4c974')
    }else for(const [points,col] of o.faces)poly(points,col)
  }
  c.restore()
}
