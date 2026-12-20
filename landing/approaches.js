// Forward views for Valley and High Mesa. Every foreground object uses the
// same runway coordinates and camera as the flight and replay instruments.
window.LandingApproaches=(()=>{
  'use strict'
  const {clamp,mesaRim,mesaLedges,valleyShore}=Landing
  const unit=t=>clamp(t,0,1)
  const tau=2*Math.PI
  const outerPier=-1500,innerPier=-700
  function create({c,shape,circle,gradient,glow,project,projectedPolygon,poly,rect,lamp,random,white,green,blue}){
    const pavement=LandingPavement.create()
    let f,env,mesa,R,L,eye,reach,focal,width,time,heading,seed
    let horizon,viewKey,buildings,shrubs,strokes,soil,basinShrubs,ledgeShrubs
    const present=(x,s,margin=0)=>{
      const d=s-f.s
      return d> -margin && Math.abs(x-f.x-d*heading)<d*(width/focal*.55+.13)+margin
    }
    function prepare(){
      env=f.env
      mesa=!!env.mesa
      R=env.width/2
      L=env.length
      // The scenery changes between visits without touching the wind seed.
      seed=env.scenerySeed??1+Math.floor(Math.random()*100000)
      buildings=Airfield.pavedAirport(env)
      viewKey=null
      const rng=random(432)
      if(mesa)soil ||= MesaSoil.create(random)
      strokes=[]
      shrubs=[]
      for(let i=0;i<2550&&!mesa;i++){
        const x=(rng()-.5)*2600,s=rng()*(L+650)-650
        if(s<valleyShore(x)+48)continue
        strokes.push([x,s,rng(),rng()])
      }
      plantings(rng)
      shrubs.sort((a,b)=>b.s-a.s)
    }
    function apron(){
      const ramp=mesa?'#85736a':'#383846'
      const lane=mesa?'#72645e':'#494753'
      const stripe=mesa?'#e7b14c':'#f6b653'
      const start=mesa?40:-365
      rect(mesa?171:275,start,mesa?275:340,L-360,ramp)
      if(!mesa){
        rect(-720,40,260,4560,'#323443')
        rect(205,-340,38,L,lane)
        rect(223,-340,1.2,L,stripe)
        for(let s=-300;s<L;s+=88){
          lamp(205,s,blue,.83);lamp(243,s,blue,.83)
        }
      }
      if(mesa)rect(193,286,1,2840,stripe)
      for(const {s,w,side} of LandingPavement.exits(mesa)){
        if(side<0){
          rect(-523,s,523-R,w,lane)
          rect(-523,s+w/2-.5,523-R,1,stripe)
          for(let x=-R-14;x>-460;x-=32){
            lamp(x,s,blue,.86);lamp(x,s+w,blue,.86)
          }
          continue
        }
        const b=mesa?194:286
        rect(R,s,b-R,w,lane)
        rect(R,s+w/2-.5,b-R,1,stripe)
        for(let x=R+14;x<b;x+=32){
          lamp(x,s,blue,.86);lamp(x,s+w,blue,.86)
        }
        const x=R+57
        for(let j=0;j<4;j++){
          if(j<2)for(let n=0;n<7;n++)rect(x+j*1.4,s+1+n*w/7,.62,w/13,stripe)
          else rect(x+j*1.4,s+1,.62,w-2,stripe)
        }
        poly([[x+6,s-4,0],[x+15,s-4,0],[x+15,s-4,3.6],[x+6,s-4,3.6]],'#2f2630')
        poly([[x+6,s-4,3.6],[x+15,s-4,3.6],[x+15,s-1,3.6],[x+6,s-1,3.6]],'#ecb74d')
      }
    }
    function airport(){
      for(const group of buildings){
        const {x,s,r,faces,lights}=group
        if(!present(x,s,r+40))continue
        const depth=s-f.s
        c.globalAlpha=1-.58*unit((depth-1040)/3900)
        for(const face of faces){
          if(face.detail && depth>1600)continue
          poly(face.points,face.color)
        }
        c.globalAlpha=1
        for(const light of lights){
          const [u,v,k,d]=project(light.x,light.s,light.h)
          if(d<5 || Math.abs(u)>reach)continue
          if(light.beacon){
            const t=Math.cos(time*tau/4.8)
            const a=t>0?'#fffade':'#5bffb0'
            const intensity=.09+.91*Math.pow(Math.abs(t),36)
            c.globalAlpha=intensity
            glow(u,v,clamp(29*k,9,31),a+'dd',a+'00')
            circle(u,v,clamp(1.5*k,1,3),a)
            c.globalAlpha=1
          }else{
            const size=clamp(k*light.r,.4,3)
            c.globalAlpha=.16;circle(u,v,size*3,light.color)
            c.globalAlpha=1;circle(u,v,size,light.color)
          }
        }
      }
      // A slow airport utility truck stays on the inside of the ramp.
      const x=mesa?184:297,s=1925-19*time-(seed%300)
      if(!present(x,s,24))return
      rect(x-5,s-2,10,24,'#14162477')
      rect(x-4,s,8,17,'#d9d4c3')
      poly([[x-4,s,1],[x+4,s,1],[x+4,s,4],[x-4,s,4]],'#c4b59a')
      poly([[x-3.7,s+3,4],[x+3.7,s+3,4],[x+3.7,s+5,7],[x-3.7,s+5,7]],'#162945')
      poly([[x-4,s+5,7],[x+4,s+5,7],[x+4,s+10,7],[x-4,s+10,7]],'#ecdec4')
      for(const a of [-2.9,2.9])lamp(x+a,s,white,.72,3)
      lamp(x,s+6,['#ff9125','#ffb134'],Math.sin(time*7)>.42?1.35:.6,8)
    }
    // A separate white flasher on each lake pier sweeps toward shore
    // twice per second. Crossfade neighboring flashes between frames.
    // The flight clock freezes at zero for reduced motion.
    function flasher(s){
      const peak=1+(s-outerPier)/100
      const t=unit(1-Math.abs((time%.5)*30-peak))
      return t*t*(3-2*t)
    }
    function lighting(){
      for(let s=0;s<L;s+=115){
        if(s<f.s)continue
        for(const edge of [-1,1]){
          if(!LandingPavement.exits(mesa).some(t=>edge===t.side && s>=t.s && s<=t.s+t.w))
            lamp((R+3)*edge,s,white,1.05)
        }
      }
      for(let x=3-R;x<=R;x+=12)lamp(x,0,green,1.12)
      for(let s=mesa?-600:outerPier;s<0;s+=100){
        if(s<f.s)continue
        if(s>=-600){
          const end=s===-500?56:8.5
          poly([[-end,s,1],[-end,s,1.45],[end,s,1.45],[end,s,1]],mesa?'#78523c':'#1d2737')
          for(const x of [-6,6])poly([[x-.36,s,0],[x+.36,s,0],[x+.36,s,1.45],[x-.36,s,1.45]],'#463e43')
        }
        for(let x=-8;x<=8;x+=4)lamp(x,s,white,.82,1.7)
        if(s===-500 || s===-1000)for(let x=14;x<=56;x+=7){
          lamp(x,s,white,.8,1.7);lamp(-x,s,white,.8,1.7)
        }
        const flash=s<=innerPier && flasher(s)
        if(flash){
          const [u,v,k,d]=project(0,s,1.7)
          if(d<1 || Math.abs(u)>reach || v>reach)continue
          const r=clamp(1.45+1.25*k,2.2,5)
          c.globalAlpha=flash
          glow(u,v,7*r,'#add8ffad','#87c2ff00')
          glow(u,v,3*r,'#f4fcff','#c4e5ff00')
          circle(u,v,r,'#ffffff')
          c.globalAlpha=1
        }
      }
    }
    // Clustered groves, scrub and sandstone talus. A few reusable cutouts
    // give the shoulders texture without redrawing every stem each frame.
    const foliage=new Map()
    function plant(type,style){
      const key=type+style
      if(foliage.has(key))return foliage.get(key)
      const tile=document.createElement('canvas')
      tile.width=tile.height=128
      const g=tile.getContext('2d')
      const rng=random(99+style+type.length*100)
      const fill=(pts,color)=>shape(pts,color,null,1,g)
      if(type==='cactus'){
        const stem=(x,b,y,w)=>{
          g.lineWidth=w;g.lineCap='round'
          g.beginPath();g.moveTo(64,b);g.lineTo(x,b);g.lineTo(x,y)
          g.strokeStyle='#354137';g.stroke()
          g.beginPath();g.moveTo(x-w*.2,b);g.lineTo(x-w*.2,y);g.strokeStyle='#a9ac67'
          g.lineWidth=w*.36;g.stroke()
        }
        stem(37,65+style*3,29+12*style,10)
        stem(88,86,45-style*7,11)
        stem(64,122,9,15)
      }else if(type==='cedar'){
        fill([[61,128],[62,24],[66,22],[68,128]],'#261f34')
        for(let i=0;i<12;i++){
          const y=118-i*9,w=11+21*rng()-i*.8
          fill([[64-w,y],[63,y-22],[64+w,y-4],[64+w*.42,y+3],[61,y+2]],i%3?'#182434':'#212c3c')
          fill([[63,y-21],[64-w,y],[58,y-5]],'#594452')
        }
      }else if(type==='stone'){
        fill([[3,114],[15,66],[42,32],[85,27],[121,79],[121,117],[40,126]],'#8d4131')
        fill([[3,114],[15,66],[42,32],[85,27],[67,58],[27,77],[21,117]],'#df8950')
        fill([[29,109],[67,58],[88,62],[76,71],[65,118]],'#ac5337')
      }else{
        const colors=type==='wood'?['#152533','#29303b','#363643','#4a3b47','#75544b']:
          type==='sage'?['#69412c','#725032','#716035','#9c914f','#d0a95c']:['#342835','#474332','#4a5033','#726637','#918148']
        fill([[53,122],[64,62],[70,122]],colors[0])
        for(let j=0;j<48;j++){
          const a=rng()*tau,r=Math.sqrt(rng())
          const x=63+r*48*Math.cos(a), y=68+r*37*Math.sin(a)-j*.19
          const col=colors[clamp(Math.floor(4-j*.01-(y+x*.34)/33+rng()),0,4)]
          fill([[x-15,y-2],[x-9,y-12],[x+7,y-10],[x+15,y],[x+6,y+16],[x-11,y+9]],col)
          if(type==='sage')fill([[x-3,108],[x+rng()*14-7,y-16],[x+5,112]],colors[4])
        }
      }
      foliage.set(key,tile)
      return tile
    }
    function plantings(rng){
      const push=(x,s,h,type,w=h,bed=shrubs,z=0)=>bed.push({x,s,z,h,w,sprite:plant(type,Math.floor(3*rng()))})
      if(!mesa){
        for(let n=0;n<1750;n++){
          const x=(rng()-.5)*5300,s=rng()*8700-366
          if(Math.abs(x)<(x>0?630:740) && s<L+116)continue
          const h=12+rng()*60
          push(x,s,h,n%3?'wood':'cedar')
        }
        for(let j=0;j<98;j++){
          const x=(j%2?1:-1)*(219+740*rng()),s=valleyShore(x)+66+16*rng()
          push(x,s,12+31*rng(),j%3?'cedar':'wood')
        }
        return
      }
      basinShrubs=[]
      ledgeShrubs=[]
      for(let i=0;i<1210;i++){
        const cent=-610+1450*rng(),station=-710+4670*rng()
        if(rng()>soil.density(cent,station)+.18)continue
        for(let k=0;k<7;k++){
          const x=cent+78*rng()-39,s=station+92*rng()-46
          const edge=unit((Math.abs(x)-(s<0?29:61))/68)
          if(rng()>edge||Landing.relief(env,s,x)<0)continue
          if(x>155&&x<451&&s>14 && s<3320)continue
          if(x>40&&x<200&&((s>237&&s<336)||(s>3070&&s<3180)))continue
          if(x<0 && Math.abs(s-835)<70 && x>-191)continue
          const h=(1+rng()*3.6)*(.46+soil.density(x,s))*(.45+edge*.55)
          if(k===0 && Math.abs(x)>140)push(x,s,h*2.5,i%5?'juniper':'cactus')
          else push(x,s,h,k%4?'sage':'stone',h*2)
        }
      }
      // Broader stands between the washes. Fade into the same distant
      // haze as the broken rock, rather than stopping at the airport fence.
      for(let i=0;i<1940;i++){
        const u=rng()*2-1
        const x=u*4100, s=-1860+12200*rng()
        if(soil.density(x,s)<rng()*.89)continue
        for(let j=0;j<6;j++){
          const a=x+210*rng()-105,b=s+194*rng()-97
          const h=(3+14*rng())*(.54+soil.density(a,b))
          if(Landing.relief(env,b,a)>-191.5)continue
          const road=-1290-.15*b-199*Math.sin(b*.002-1)-134*Math.sin(b*.0038)
          if(Math.abs(a-road)<34 || Math.abs(b+946-115*Math.sin(a*.005)-54*Math.cos(a*.009))<34)continue
          push(a,b,h,j%3?'juniper':'sage',h*(1.1+rng()),basinShrubs,-192)
        }
      }
      basinShrubs.sort((a,b)=>b.s-a.s)
      // Roots collect in cracks on the rock shelves, not on vertical faces.
      for(let i=0;i<630;i++){
        const x=(rng()-.5)*1400
        const d=[4,30,39,91,109,177,213,262][i%8]+rng()*6
        const s=mesaRim(x)-d, z=Landing.relief(env,s,x)
        if(Math.abs(Landing.relief(env,s-2,x)-z)>1.14 || rng()>.28+soil.density(x,s))continue
        const h=(1+rng()*7)*(.5+soil.density(x,s))
        push(x,s,h,i%3?'sage':'juniper',h*1.58,ledgeShrubs,z)
      }
      ledgeShrubs.sort((a,b)=>b.s-a.s)
      for(const [x,s,h] of [[-227,-540,15],[142,-459,11],[-114,-254,13],[-248,320,18],[-184,1484,16],[125,1479,16],[113,1936,15]])push(x,s,h,'cactus')
    }
    function brush(bed=shrubs){
      for(const {x,s,h,w,z:floor,sprite} of bed){
        if(!present(x,s,w))continue
        const [u,v,k,z]=project(x,s,floor)
        if(z<6||v-h*k>reach||k*w<.68||Math.abs(u)>width*.67+w*k+Math.abs(v)*.28)continue
        const span=w*k
        const warm=1/(1+z*z*.00000015)
        c.globalAlpha=mesa?(.93*warm*unit((span-.65)/1.2)):(1-.77*unit((z-1350)/4700))
        if(span>3){
          c.fillStyle=mesa?'#4b232a49':'#191c2c77'
          c.beginPath()
          if(mesa)c.ellipse(u+span*.22,v,span*.68,span*(.045+.16*unit((eye-floor)/z)),-.06,0,tau)
          else c.ellipse(u+span*.38,v,span*.92,span*.14,-.11,0,tau)
          c.fill()
        }
        c.drawImage(sprite,u-span*.5,v-h*k*.96,span,h*k)
      }
      c.globalAlpha=1
    }
    function grass(){
      for(let x=-770;x<780;x+=39)rect(x,-528,19,L+900,'#070c1818')
      for(const [x,s,a,b] of strokes){
        if(s>f.s+3900 || !present(x,s,40))continue
        const w=5+a*37,y=2+b*16
        poly([[x,s],[x+w,s+4],[x+w*.7,s+y],[x-w*.3,s+y*.8]],
          a>.4?'#1927324a':'#94826124')
      }
    }
    // A lower plane gives the forested outer neighborhoods or the valley
    // floor beneath the buttes parallax relative to the distant skyline.
    function foothills(){
      for(let k=0;k<3;k++){
        const row=[],rng=random(871+k*100)
        const d=18000-2950*k
        for(let t=-130;t<=130;t++){
          const x=t*d*.008
          const n=Math.sin(x*.0013+k*3)+.53*Math.sin(x*.0027)+.23*Math.sin(x*.0087)
          const h=(mesa?23:45)+(mesa?48:31)*n+35*rng()-k*10
          const [a,b]=project(x,d,h)
          row.push([a,b])
        }
        const tone=mesa?['#dc8c59','#ba6242','#9c4d39']:['#5c445e','#483c55','#322d40']
        const y=(eye+(mesa?370:117))*focal/(d-f.s)
        shape([[-reach,y],...row,[reach,y]],gradient(0,y,[[0,tone[k]+(mesa?'62':'c7')],[1,tone[k]+'00']]))
      }
    }
    function valley(){
      c.fillStyle=gradient(0,focal*.26,[[0,'#5b5563'],[.3,'#333c46'],[1,'#1e3138']])
      c.fillRect(-reach,0,reach*2,reach)
      foothills()
    }
    // Long, broken reflections are drawn below each source on a single
    // level water plane. Wavelets stay attached to the lake as we pass.
    function reflection(x,s,h,size,tint,intensity=1){
      const [u,v,k,d]=project(x,s,-12-h)
      if(d<6 || v>reach || Math.abs(u)>reach)return
      const w=Math.min(k*size,16)
      for(let j=0;j<8;j++){
        const a=j*3.84+s
        const dx=.32*Math.cos(a*5+time*1.1)
        c.globalAlpha=intensity*(.7-j*.08)*(.64+.29*Math.sin(time*2+a))
        c.fillStyle=tint
        c.fillRect(u+w*(dx-.52),v+w*(j-1)*.75,w*(.9+.48*Math.sin(a+time)),Math.max(.7,w*.38))
      }
      c.globalAlpha=1
    }
    function lake(){
      const points=[]
      for(let i=-85;i<=85;i++){
        const x=i*15,s=valleyShore(x)
        points.push([x,s,-6])
      }
      if(f.s+Math.max(3,(eye+6)*.48)>=-560)return
      const water=gradient(.035*focal,.29*focal,[[0,'#ec9278'],[.19,'#ba7576'],[.46,'#786684'],[.72,'#44577a'],[1,'#223d5b']])
      poly([...points,[1700,f.s-200,-6],[-1700,f.s-200,-6]],water)

      for(let i=1;i<points.length;i++){
        const [x,s]=points[i-1],[b,t]=points[i]
        if(!present(x,s,32))continue
        poly([[x,s,-6],[b,t,-6],[b,t+48,0],[x,s+48,0]],'#584858','#584858')
        poly([[x,s,-6],[b,t,-6],[b,t+13,-5],[x,s+9,-5.5]],'#27263d')
        poly([[x,s,-6],[b,t,-6],[b,t-12,-6],[x,s-11,-6]],'#2a223b77')
      }
      // Repeat a pair of fine wave scales in world space. The warm path
      // under the sun gets brighter where the breeze lifts the crests.
      if(!waves){
        const rng=random(723)
        waves=Array.from({length:3200},()=>[(rng()-.5)*1450,-587-1500*rng(),rng(),rng()])
          .filter(([x,s])=>s<valleyShore(x)-2)
      }
      for(const [x,s,j,q] of waves){
        const d=s-f.s
        if(d<30 || d<(eye+6)*1.98)continue
        if(!present(x,s,35))continue
        const [u,v,k]=project(x,s,-6)
        const sun=Math.abs((x-f.x)/d+.151)
        const warm=sun<.015+j*.072
        const glint=warm && q>.21+sun*5
        const w=(glint?1+j*12:5+q*36)*k
        const wave=Math.sin(time*(1+q)+j*77)
        c.fillStyle=glint?'#ffdc94':warm?'#ffab55':q>.57?'#ffcbc1':'#163252'
        c.globalAlpha=(glint?.92:warm?.34:.17)*(.84+wave*.16)
        c.fillRect(u+(wave*.2-.5)*w,v,w,clamp(k*j*1.35,.6,3))
      }
      c.globalAlpha=1
      // A narrow pier at each approach bar, with the pilings set back
      // inside its ends. The long crossbar has extra supports.
      for(let s=innerPier;s>=outerPier;s-=100){
        if(s<f.s)continue
        const w=s===-1000?58:10
        for(const x of w===58?[-50,-32,-14,0,14,32,50]:[-6,6]){
          poly([[x-1,s,-6],[x+1,s,-6],[x+1,s,0],[x-1,s,0]],'#1c2331')
          poly([[x-1,s,-6],[x+1,s,-6],[x+2,s-12,-6],[x-1,s-12,-6]],'#27263b75')
        }
        poly([[-w,s,-1.3],[w,s,-1.3],[w,s,0],[-w,s,0]],'#191e31')
        poly([[-w,s,0],[w,s,0],[w,s+4,0],[-w,s+4,0]],'#98919a')
        for(let x=-8;x<=8;x+=4){
          poly([[x-.32,s,0],[x+.32,s,0],[x+.32,s,1.7],[x-.32,s,1.7]],'#373346')
          reflection(x,s,1.7,2.25,'#ffdc89')
        }
        if(w===58)for(let x=14;x<=56;x+=7)for(const side of [-1,1])reflection(x*side,s,1.7,1.8,'#ffc076')
        const flash=flasher(s)
        if(flash)reflection(0,s,1.7,4.4,'#e2f5ff',flash)
      }
      for(const side of [-1,1]){
        for(let i=0;i<3;i++){
          const x=side*(298+i*112),s=valleyShore(x)-104
          poly([[x-6,s,-2],[x+6,s,-2],[x+6,s+136,-2],[x-6,s+136,-2]],'#3a3341')
          poly([[x-35,s,-2],[x+35,s,-2],[x+35,s+10,-2],[x-35,s+10,-2]],'#514553')
          for(const u of [x-33,x+33]){
            poly([[u-1,s,-6],[u+1,s,-6],[u+1,s,2],[u-1,s,2]],'#231f31')
            lamp(u,s,white,.75,2);reflection(u,s,2,3,'#ffbf58')
          }
        }
      }
      for(const [x,s] of [[-351,-817],[188,-1192]]){
        const a=x+(seed%35-17)*.92
        if(present(a,s,46))boat(a,s)
      }
      // Leave an open corridor for the lights. The boat travels parallel
      // to the shoreline, trailing a narrow fan of foam.
      const x=297+seed%38+time*12,s=-947
      if(present(x,s,138)){
        for(const a of [-1,1]){
          poly([[x,s,-5.9],[x-118,s+a*43,-5.9],[x-66,s+a*12,-5.9]],'#ffeac844')
          poly([[x,s,-5.9],[x-81,s+a*28,-5.9],[x-46,s+a*13,-5.9]],'#ffeac881')
        }
        poly([[x-15,s,-6],[x+9,s,-6],[x+21,s,0],[x-15,s,-2]],'#272941')
        poly([[x-15,s,-3],[x+17,s,-2],[x+21,s,0],[x-15,s,-1]],'#ffd4a9')
        poly([[x-9,s,-1],[x+10,s,-1],[x+5,s,4],[x-9,s,4]],'#42374b')
        lamp(x-8,s,white,.47,5)
      }
    }
    function boat(x,s){
      const h=-6+.32*Math.sin(.92*time+x)
      poly([[x-16,s,h],[x+10,s,h],[x+17,s,h+4],[x-21,s,h+4]],'#232b45')
      poly([[x-16,s,h+2.8],[x+13,s,h+2.8],[x+17,s,h+4],[x-20,s,h+4]],'#ffdeb1')
      poly([[x-1,s,h],[x-1,s,h+43],[x,s,h+43],[x,s,h]],'#282138')
      for(const a of [-1,1]){
        const height=a<0?39:33
        poly([[x+a,s,h+height],[x+16*a,s,h+7],[x+a,s,h+6]],a<0?'#f3c6a0':'#968ea4')
        poly([[x+a,s,-12-h-height],[x+16*a,s,-12-h-7],[x+a,s,-12-h-6]],'#f6b0972e')
      }
      poly([[x-15,s,h+8],[x-9,s,h+20],[x-1,s,h+20],[x-1,s,h+15]],x>0?'#ae5346':'#61506e')
      poly([[x,s,h+42],[x+10,s,h+40.5],[x,s,h+39]],'#ec8f49')
      lamp(x,s,white,.58,h+43)
      reflection(x,s,h+7,7,'#edbc9d')
    }
    function waterfront(){
      if(f.s>-320)return
      for(const side of [-1,1]){
        const rng=random(side+293)
        for(let j=0;j<22;j++){
          const x=side*(267+j*64),s=valleyShore(x)+54
          const w=26+rng()*25,h=10+rng()*12
          if(!present(x,s,48))continue
          poly([[x,s,0],[x+w,s,0],[x+w,s,h],[x,s,h]],j%2?'#594454':'#433746')
          poly([[x-4,s,h],[x+w+4,s,h],[x+w-5,s+16,h+9],[x+7,s+16,h+9]],'#262636')
          poly([[x+5,s-1,1],[x+10,s-1,1],[x+10,s-1,10],[x+5,s-1,10]],'#292435')
          for(let k=13;k<w-4;k+=9){
            poly([[x+k,s,5],[x+k+5,s,5],[x+k+5,s,9],[x+k,s,9]],k%4?'#ffb263':'#b67354')
            if(h>18)poly([[x+k,s,12],[x+k+4,s,12],[x+k+4,s,16],[x+k,s,16]],'#f6b272')
            reflection(x+k,s-70,h,3,'#ff9f53')
          }
        }
      }
    }
    // Trace each sandstone band out from the lip using the same stations
    // and drop heights as the contact solver. Join the ends at the corners.
    function escarpment(){
      const bands=['#f3b575','#b35d3f','#e3985a','#b55c3d','#d6804d','#974636','#a85039','#ad623f']
      const ledges=mesaLedges()
      const rng=random(587)
      const walls=[],lip=[]
      const mix=(a,b,v)=>a.map((n,k)=>n+(b[k]-n)*v)
      // Plane equations for the two triangles. Most of the mesa sides
      // point away from the pilot and never need to be projected.
      function normal(a,b,d){
        const x=b[0]-a[0],s=b[1]-a[1],h=b[2]-a[2]
        const u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2]
        const X=v*h-w*s,S=w*x-u*h,H=u*s-v*x
        return [X,S,H,X*a[0]+S*a[1]+H*a[2]]
      }
      for(let j=ledges.length-2;j>=0;j--){
        const upper=ledges[j],lower=ledges[j+1]
        for(let i=1;i<upper.length;i++){
          const a=upper[i-1],b=upper[i],d=lower[i-1],e=lower[i]
          const points=[a,b,e,d]
          const x=(a[0]+b[0]+d[0]+e[0])*.25,s=(a[1]+b[1]+d[1]+e[1])*.25
          // Carry all eight bands around both flanks. Shade the cut faces
          // by their orientation, with a narrow broken cap above each rim.
          const dx=b[0]-a[0],ds=b[1]-a[1]
          const sun=(.33*dx-.68*ds)/Math.hypot(dx,ds)+rng()*.22
          const tint=sun<-.31?'#491d367d':sun<.14?'#491d364a':sun>.68?'#ffc36736':'#401b370e'
          if(j===0 && ((i>100&&i<=300)||i>400)){
            const side=x<0?-1:1
            const inside=([x,s],t)=>[x-side*(5+2*Math.sin(.15*s)+2*Math.sin(.72*s+t)),s,0]
            lip.push({x,s,points:[a,b,inside(b,i),inside(a,i-1)],color:sun<-.25?'#8c362b83':'#ffce838f'})
          }
          const strata=[]
          if(j%2 && rng()<.27){
            const cut=mix(a,b,rng())
            const crack=mix(d,e,rng())
            strata.push([[cut,mix(cut,b,.4),crack],'#59202c42'])
            strata.push([[mix(d,cut,.48),e,d],'#f49c5528'])
          }
          if(j%2 && j<6){
            const top=.14+.085*Math.sin(.3*i+j)+j*.064
            strata.push([[mix(a,d,top),mix(b,e,top),mix(b,e,top+.08),mix(a,d,top+.12)],'#4b132b42'])
            strata.push([[a,b,mix(b,e,.045),mix(a,d,.08)],'#ffbd704a'])
            if(rng()<.55)strata.push([[a,mix(a,b,rng()*.5),mix(a,d,rng())],'#57203264'])
            // Aprons of fallen scree collect at the base of each scarp.
            const pile=t=>.8+.10*Math.sin(t*.21+j)+.09*Math.cos(.76*t+j*3)
            const lo=mix(a,d,pile(i-1)),hi=mix(b,e,pile(i))
            strata.push([[lo,hi,e,d],'#ffab5926'],[[lo,e,d],'#eb955427'])
          }
          // Loose blocks along the shelves interrupt the vertical fluting.
          if(j%2===0 && rng()>.82-.31*soil.density(a[0],a[1])){
            const base=mix(a,b,rng()),r=1+rng()*6
            const point=(dx,ds,h)=>[base[0]+dx*r,base[1]+ds*r,base[2]+h*r]
            const peak=point(-.11,-.45,.48),mid=point(.47,-.41,.25),foot=point(.1,-1.1,-.37)
            strata.push([[point(-1,-.88,-.41),peak,mid,foot],'#d47a42'],
              [[mid,point(1,-.72,-.25),foot],'#702e2d'],[[point(-.8,-.3,0),peak,mid,point(.3,-.1,.1)],'#f3aa60'])
          }
          walls.push({x,s,points,color:bands[j],tint,strata,n:normal(a,b,d),m:normal(e,d,b)})
        }
      }
      walls.sort((a,b)=>b.s-a.s)
      return {walls,lip,flat:ledges[0]}
    }
    let escarp,waves
    function basin(){
      // Trace the access road up the far wash and round the bluff.
      // The low basin is a separate plane, visible on either side.
      for(const side of [-1,1]){
        const bend=s=>side*(1290+.15*s+199*Math.sin(s*.002+side)+134*Math.sin(s*.0038))
        for(let i=0;i<77;i++){
          const a=110*i-1200,b=a+110,x=bend(a),z=bend(b)
          if(!present(x,b,185))continue
          for(const [offset,w,tone] of [[-130,82,'#84373c66'],[-108,62,'#feb46966'],[-91,25,'#fbd18588'],[-24,48,'#e79b61'],[-14,28,'#643a3b']]){
            if(side>0 && offset> -50)continue
            const l=x+offset,r=z+offset
            poly([[l,a,-192],[r,b,-192],[r+w,b,-192],[l+w,a,-192]],tone)
          }
        }
      }
      const rng=random(84)
      for(let i=0;i<160;i++){
        const s=rng()*7000-520,x=(750+rng()*1900)*(i%2?1:-1)
        // Low stepped outcrops echo the large formations on the skyline.
        const w=22+180*rng(),h=w*(.06+.24*rng())
        const peak=x+w*(.22-rng()*.48)
        if(!present(x,s,220))continue
        const top=-192+h,step=top-h*.37
        poly([[x-w,s,-192],[x+w*.53,s,-192],[x+w*1.65,s+h*2,-192],[x+w*.3,s+h*2,-192]],'#60263828')
        poly([[x-w,s,-192],[peak-.33*w,s,step],[peak-.28*w,s,step],[peak-.25*w,s,top],
          [peak+.23*w,s,top-2],[peak+.28*w,s,step],[x+w,s,-192]],'#edaa7066')
        poly([[peak+.12*w,s,top-2],[peak+.23*w,s,top-2],[peak+.28*w,s,step],[x+w,s,-192],[peak+.34*w,s,-192]],'#711e2752')
        poly([[x-w,s,-192],[peak-.33*w,s,step],[peak-.48*w,s,-192]],'#862c2d32')
      }
    }
    function desert(camera){
      c.fillStyle=gradient(0,focal*.25,[[0,'#fac193'],[.22,'#ca7f51'],[.56,'#ac5940'],[1,'#8a4235']])
      c.fillRect(-reach,0,reach*2,reach)
      soil.paint(c,f,camera,192)
      basin()
      foothills()
      if(f.s<-480){
        // Sandy wash and the winding access road across the basin floor.
        for(let i=-45;i<45;i++){
          const curve=x=>-1160+115*Math.sin(x*.005)+54*Math.cos(x*.009)
          const a=i*41,b=a+41,z=curve(a),t=curve(b)
          for(const [offset,w,tone] of [[0,112,'#74322e'],[7,90,'#c9754a'],[28,42,'#e99657'],[47,14,'#f4b86d'],[207,45,'#da8954'],[214,26,'#674645'],[226,2,'#dbad7b']]){
            const l=z+offset,r=t+offset
            poly([[a,l,-192],[b,r,-192],[b,r+w,-192],[a,l+w,-192]],tone)
          }
        }
      }
      brush(basinShrubs)
      escarp ||= escarpment()
      const facing=v=>v[0]*f.x+v[1]*f.s+v[2]*eye>v[3]
      // Reject a face only if every corner lies behind the guaranteed
      // flat part of the mesa. This keeps the visible ends of spurs, but
      // skips most of the lower rock when low over the runway.
      const hidden=([x,s,z])=>{
        const d=eye-z
        const u=eye*x-f.x*z,v=eye*s-f.s*z
        return u> -360*d && u<560*d && v> -630*d && v<3850*d
      }
      for(const {x,s,points,color,tint,strata,n,m} of escarp.walls){
        if(!present(x,s,160)||(!facing(n)&&!facing(m))||(eye>0&&points.every(hidden)))continue
        const face=projectedPolygon(points)
        if(!face)continue
        shape(face,color,color,.86)
        shape(face,tint)
        const detail=unit((2400-(s-f.s))/850)
        if(detail){
          c.globalAlpha=detail
          for(const [patch,tone] of strata)poly(patch,tone)
          c.globalAlpha=1
        }
      }
      brush(ledgeShrubs)
      // A single opaque top avoids seams showing the floor at grazing angles.
      if(eye<=0)return
      const earth=gradient(0,focal*.23,[[0,'#e5a573'],[.36,'#cb8250'],[1,'#b97044']])
      const top=projectedPolygon(escarp.flat)
      if(top){
        c.save()
        shape(top,earth)
        c.clip()
        soil.paint(c,f,camera,0)
        for(const {x,s,points,color} of escarp.lip){
          if(present(x,s,45))poly(points,color)
        }
        c.restore()
      }
    }
    // Real gusts at the canyon rim lift ochre dust off the upwind ridge.
    // Advection is a displacement, so easing gusts never run in reverse.
    let plume
    function dust(){
      if(!plume){
        plume=LandingWeather.mistTile()
        const g=plume.getContext('2d')
        g.globalCompositeOperation='source-in'
        g.fillStyle='#ffce89';g.fillRect(0,0,plume.width,plume.height)
      }
      for(const [s,x,w,h] of [[-1400,-310,520,74],[-638,-221,398,39],[-574,-93,271,21],
        [-493,-38,210,12],[-12,-163,260,16],[110,-198,304,26],[882,-240,294,18]]){
        const z=s-f.s
        if(z<48 || z>2150)continue
        const offset=f.windTravel*.92
        const air=Landing.wind('final',s,time,h*.4,env)
        const lift=unit((air.cross/Landing.KNOT-3.6)/4)
        const [u,v,k]=project(x+offset,s,s<-1000?-64:h*.25)
        const height=h*k*(.6+.56*lift)
        const strength=.12+.52*lift+.18*LandingWeather.gust(f)
        c.globalAlpha=strength*unit((z-48)/142)*unit((2150-z)/750)
        c.drawImage(plume,u-w*k*.59,v-height*.65,w*k*1.1,height)
      }
      c.globalAlpha=1
    }
    // Refract a very thin band of distant terrain at the hot horizon.
    // Aligned to the banked camera, the shimmer stays below the sky.
    let shimmer
    function heat(){
      const strip=Math.ceil(2*reach),h=Math.ceil(focal*.018)
      if(!shimmer || shimmer.canvas.width!==strip || shimmer.canvas.height!==h){
        const layer=document.createElement('canvas')
        layer.width=strip;layer.height=h
        shimmer=layer.getContext('2d')
      }
      const inverse=c.getTransform().inverse()
      shimmer.setTransform(1,0,0,1,strip/2,0)
      shimmer.clearRect(-strip/2,0,strip,h)
      shimmer.transform(inverse.a,inverse.b,inverse.c,inverse.d,inverse.e,inverse.f)
      shimmer.drawImage(c.canvas,0,0)
      c.globalAlpha=.48
      for(let j=0;j<h;j+=2){
        const q=(1-j/h)*Math.sin(2.9*j+4*time)
        c.drawImage(shimmer.canvas,0,j,strip,2,-strip/2+1.55*q,j,strip,2)
      }
      c.globalAlpha=1
    }
    return function draw(flight,paintLayout,camera){
      f=camera.view||flight
      if(f.env!==env)prepare()
      ;({eye,reach,focal,width}=camera)
      time=camera.reduced?0:f.time
      heading=f.yaw*Math.PI/180
      const key=[focal,reach,camera.dpr].join(',')
      if(key!==viewKey){
        horizon=pavedHorizon({mesa,seed,random,focal,reach,dpr:camera.dpr})
        viewKey=key
      }
      horizon(c,heading)
      if(mesa){
        desert(camera)
        if(eye<=0)return
        apron()
        brush()
      }else{
        valley()
        grass()
        if(f.s<-550)lake()
        waterfront()
        brush()
        apron()
      }
      pavement(c,f,project,poly,paintLayout,camera)
      const haze=mesa?'#ffd2a1':'#d79886'
      c.fillStyle=gradient(0,.055*focal,[[0,haze+'88'],[.38,haze+'33'],[1,haze+'00']])
      c.fillRect(-reach,0,reach*2,.055*focal)
      airport()
      if(mesa){
        for(const corners of Landing.shadow(flight,env))poly(corners,'#331a304a')
        if(!camera.reduced){heat();dust()}
      }
      lighting()
    }
  }
  return {create}
})()
