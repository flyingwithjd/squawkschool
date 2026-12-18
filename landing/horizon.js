// Two painted panoramas for the paved fields. Distances are in thousandths
// of the focal length. Bake fine skyline detail just once per viewport.
function pavedHorizon({mesa,seed,random,focal,reach,dpr}){
  const F=focal/1000
  const half=Math.ceil(reach/F+350)
  const density=Math.min(dpr*F,4096/(half*2))
  const tile=document.createElement('canvas')
  tile.width=Math.ceil(half*2*density)
  tile.height=Math.ceil(348*density)
  const p=tile.getContext('2d')
  p.setTransform(density,0,0,density,half*density,335*density)
  const rng=random(mesa?641:18)
  const range=(l,h)=>l+(h-l)*rng()
  function path(pts,fill,edge,w=.5){
    p.beginPath()
    for(const [x,y] of pts)p.lineTo(x,y)
    if(fill){p.closePath();p.fillStyle=fill;p.fill()}
    if(edge){p.strokeStyle=edge;p.lineWidth=w;p.stroke()}
  }
  function gradient(y0,y1,...colors){
    const g=p.createLinearGradient(0,y0,0,y1)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  function glow(x,y,r,color){
    const g=p.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r)
  }
  const zenith=mesa?'#245d90':'#182849'
  p.fillStyle=zenith;p.fillRect(-half,-335,2*half,350)
  p.fillStyle=mesa?gradient(-192,0,zenith,'#388cc0','#84c7dc','#ffe2b0'):
    gradient(-155,0,zenith,'#4c517a','#b16977','#ff9c65','#ffd99a')
  p.fillRect(-half,-200,2*half,213)
  // Wind-sheared, sunlit undersides below long banks of cloud.
  const skyRand=random(seed)
  for(let i=0;i<155;i++){
    const x=(skyRand()-.5)*half*2, h=29+skyRand()*165
    const w=13+skyRand()*109, r=(1+skyRand()*6)*h/105
    const top=[],bottom=[]
    for(let k=-18;k<=18;k++){
      const u=k/18, y=-h+(x+u*w)*.018
      const t=(.5+.2*Math.cos(11*u+i)+skyRand()*.3)*(1-u*u)*r
      top.push([x+u*w,y-t])
      bottom.unshift([x+u*w,y+t*.45])
    }
    path(top.concat(bottom),mesa?'#fffde434':h<68?'#ffbf8a58':'#452f555a')
    path(bottom,null,mesa?'#fff8ea56':'#ffb477a0',.45)
  }
  const sun=-151
  if(!mesa){
    for(let i=0;i<425;i++){
      p.fillStyle='#fff4e58a';p.fillRect(range(-half,half),-range(113,285),.66,.66)
    }
    glow(sun,-59,192,'#ff9e58bf')
    glow(sun,-59,62,'#ffd46ba9')
    p.beginPath();p.arc(sun,-59,13,0,Math.PI*2);p.fillStyle='#fff8ca';p.fill()
  }
  function ridge(k,shade,shadow){
    const row=[]
    for(let i=-half;i<=half;i+=2){
      const a=i*.011+9*k
      const t=8*Math.sin(a*1.3)+9*Math.cos(a*2.4)+4*Math.cos(a*6)+1.7*Math.sin(a*14)
      const low=Math.min(1,Math.abs(i+20)/250)
      const lift=mesa?15:(32+25*low)*(1-.52*Math.exp(-(((i-sun)/75)**2)))
      row.push([i,-Math.max(3,(lift+t+range(0,3))*(1-.22*k))])
    }
    path([[-half,11],...row,[half,11]],gradient(-65,3,shade,shadow))
    if(mesa)return
    p.save();p.clip()
    for(let start=0,j;start<row.length-1;start=j){
      j=Math.min(row.length-1,start+Math.floor(range(3,14)))
      const [x,y]=row[j],lit=row[start][1]>y
      const edge=row.slice(start,j+1)
      const fall=range(-10,10)
      // Let the folds wash out in the haze at the foot of each ridge.
      const base=(x+row[start][0])/2+fall
      path([...edge,[x+fall*.5,y*.57],[base+range(0,9),3],
        [base-range(0,10),3],[row[start][0]+fall*.64,row[start][1]*.41]],
        gradient(Math.min(y,row[start][1]),2,lit?'#ffd1a21c':'#36274f34',lit?'#ffd1a200':'#36274f00'))
      if(y<-39 && k<2 && lit){
        path([...edge,[x-1,y+5],[x-3,y+3],[x-5,y+8],[x-6,y+3]],'#ffe6cb67')
      }
    }
    p.restore()
    path(row,null,'#ffdfb260')
  }

  // Sandstone at several distances. Trace individual silhouettes, then
  // weather their edges. The shelf profiles are in panorama coordinates.
  function sandstone(profile,far=false){
    const top=[]
    for(let i=1;i<profile.length;i++){
      const [x,y]=profile[i-1], [u,v]=profile[i]
      const steps=Math.ceil(Math.hypot(u-x,v-y)/1.65)
      for(let n=0;n<steps;n++){
        const t=n/steps, jitter=n?1:0
        top.push([x+(u-x)*t+range(-.52,.52)*jitter,-y-(v-y)*t+range(-.48,.48)*jitter])
      }
    }
    const left=profile[0][0], right=profile.at(-1)[0]
    const peak=-Math.max(...profile.map(a=>a[1]))
    path([[left,9],...top,[right,9]],far?gradient(peak,0,'#b4867f','#cc9180','#f0b38c'):
      gradient(peak,0,'#cb6c48','#aa5139','#b95d3f','#d68a5f'))
    p.save();p.clip()
    // Flutes split the sunward wall into warm faces and cool recesses.
    // Shadows broaden and wander toward the foot of each cliff.
    const rng=random(774+left)
    const sample=(a,b)=>a+(b-a)*rng()
    for(let a=left;a<right;){
      const w=sample(1,12),tone=rng()
      const color=tone<.5?'#5e2541':'#ffd088'
      p.globalAlpha=(far?.36:1)*Math.abs(tone-.5)*.64
      const l=[],r=[]
      for(let j=0;j<=8;j++){
        const v=j/8,y=peak*(1-v)
        const x=a+sample(-.6,.6)+Math.sin(a*.075+v*4)*v*v*9
        l.push([x,y]);r.unshift([x+w*sample(.8,1.2),y])
      }
      path(l.concat(r),color)
      a+=w
    }
    for(let i=1;i<profile.length;i++){
      const [x,y]=profile[i-1],[u,v]=profile[i]
      if(v-y<3)continue
      const w=Math.min(14,(v-y)*.28)
      p.globalAlpha=far?.16:.48
      path([[x-2,-y],[u-1,-v],[u+w,-v-2],[u+w*.91,-v*.78],[u+w*1.1,-y+2],
        [x+w*.5,-y*.61],[x-6,-y*.3],[x-4,-y*.55]],'#5e3042')
    }
    p.globalAlpha=1
    // Thin beds cross multiple facets. Let each one split and taper
    // before it reaches the opposite end of the formation.
    for(let y=peak+.5;y<0;y+=sample(.6,3.6)){
      const a=sample(left-20,right-6),span=sample(14,100)
      const layer=[],slope=sample(-.025,.025)
      for(let x=0;x<span;x+=2.5)
        layer.push([x+a,y+x*slope+.4*Math.sin((a+x)*.14)+sample(-.28,.28)])
      p.globalAlpha=sample(.12,.48)*(far?.4:1)
      path(layer,null,rng()<.42?'#fec77d':'#68313d',sample(.45,1.75))
    }
    p.restore()
    path(top,null,far?'#ffc59152':'#ffbc796b',.7)
  }

  if(mesa){
    ridge(0,'#958391','#e9b590')
    sandstone([[-690,0],[-560,32],[-505,38],[-421,27],[-340,57],[-302,58],[-292,34],[-266,36],[-258,44],
      [-247,46],[-243,30],[-226,23],[-182,21],[-165,41],[-118,42],[-109,38],[-108,23],[-97,22],[-87,13],
      [-55,0]],true)
    sandstone([[-78,0],[-59,18],[-57,28],[-45,30],[-38,23],[-30,22],[-29,16],[-8,8],[47,0]],true)
    sandstone([[30,0],[53,21],[67,26],[71,38],[76,38],[81,47],[143,45],[153,31],[167,29],[185,21],[223,21],
      [238,55],[256,52],[260,43],[314,36],[321,59],[350,59],[362,39],[445,57],[585,34],[720,0]],true)
    p.fillStyle=gradient(-70,0,'#f9d3b700','#f9bb8838','#f8bc8bca')
    p.fillRect(-half,-70,2*half,82)
    sandstone([[-650,0],[-530,69],[-422,76],[-405,54],[-379,48],[-371,35],[-334,23],[-318,24],[-294,8],[-256,0]])
    sandstone([[-368,0],[-299,17],[-275,31],[-269,46],[-265,49],[-261,77],[-257,81],[-231,81],[-225,78],
      [-219,79],[-217,65],[-214,62],[-211,41],[-201,32],[-189,31],[-185,53],[-180,60],[-175,59],[-172,54],
      [-171,30],[-166,29],[-158,15],[-134,5],[-117,0]])
    sandstone([[-179,0],[-142,14],[-134,23],[-132,27],[-119,28],[-118,33],[-104,33],[-102,24],[-95,21],[-86,12],
      [-61,6],[-34,0]])
    sandstone([[88,0],[136,19],[150,26],[154,42],[162,44],[168,56],[173,57],[177,69],[209,70],[213,65],[222,64],
      [225,42],[229,38],[230,32],[240,32],[247,22],[277,16],[301,6],[328,0]])
    sandstone([[210,0],[261,16],[280,26],[290,42],[294,43],[297,74],[302,79],[302,93],[308,92],[314,81],
      [316,57],[321,55],[327,64],[330,62],[335,31],[342,31],[355,17],[395,14],[440,30],[470,84],[611,87],[720,0]])
    // Interlocking foothills conceal the bases of the cliffs. Match
    // the airlight of the projected valley floor at the horizon.
    for(let layer=0;layer<4;layer++){
      const row=[],phase=layer*7.7
      for(let x=-half;x<=half;x++){
        const a=x*.025+phase
        const height=(12+5*Math.sin(a)+3*Math.cos(3*a)+1.4*Math.sin(6.1*a)+.6*Math.cos(12*a)+range(-.55,.55))
          *(1-layer*.19)*(.5+Math.min(.5,Math.abs(x)/224))
        row.push([x,-height])
      }
      path([[-half,10],...row,[half,10]],gradient(-20,2,['#915050','#733b42','#a75840','#a0614b'][layer],'#e69966'))
      path(row,null,'#ffbd7b61',.54)
    }
    p.fillStyle=gradient(-52,0,'#ffd0af00','#efa9752a','#fbc59654','#fac193')
    p.fillRect(-half,-52,2*half,63)
  }else{
    ridge(0,'#ac6470','#f9a563')
    ridge(1,'#745576','#cf8080')
    ridge(2,'#3a3b61','#825a72')
    ridge(3,'#252d4b','#473f58')
    // Distant hamlets sit in pockets of low ground. Leave dark stretches
    // of mountain between them and keep the crests free of lights.
    for(let i=0;i<half/46;i++){
      const center=range(-half,half), spread=range(6,23)
      const blocks=Math.floor(range(2,7))
      for(let j=0;j<blocks;j++){
        const x=center+range(-spread,spread),y=-range(.8,2.4)
        const width=range(1.5,6)
        glow(x,y,width*1.4,'#ff99401b')
        for(let k=0;k<width*2;k++){
          const across=range(-1,1),rise=range(-1,1)*(1-across*across)
          p.fillStyle=k%4?'#ffb86989':'#ffedc9b8'
          p.fillRect(x+across*width,y+rise,range(.34,.81),range(.26,.61))
        }
      }
    }
    glow(sun,-55,93,'#ff8e4638')
  }
  return function draw(c,heading){
    c.fillStyle=zenith
    c.fillRect(-reach,-reach,2*reach,reach)
    c.drawImage(tile,(-half-heading*1000)*F,-335*F,2*half*F,348*F)
  }
}
