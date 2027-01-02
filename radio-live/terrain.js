// A Scaled, runway-up field chart. The scenery is deterministic so the
// roads, water and neighbouring farms remain tied to a given airport.
import {box,line,dot,TAU} from "./aerodrome.js?v=b64da88581";

function ribbon(c,pts,width,outer,inner,mid){
  line(c,pts,outer,width+1.4);
  line(c,pts,inner,width);
  if(mid)line(c,pts,mid,.22,[2,2]);
}
function hill(c,x,y,a,b,k,seed){
  c.save();c.translate(x,y);
  c.rotate(seed*.62);
  const contour=new Path2D();
  for(let i=0;i<=120;i++){
    const t=TAU*i/120;
    const d=1+.104*Math.sin(3*t+seed)+.06*Math.sin(5*t+seed*2)+.05*Math.cos(2*t+seed*3)+.034*Math.cos(7*t+seed);
    const x=d*a*Math.cos(t),y=d*b*Math.sin(t);
    if(!i)contour.moveTo(x,y);else contour.lineTo(x,y);
  }
  contour.closePath();
  c.fillStyle="#18313a8a";c.fill(contour);
  const stride=k<.19?5:k<.44?2:1;
  for(let i=0;i<20;i+=stride){
    c.lineWidth=(i%5===0?1.14:.82)*Math.min(1,k*5+.32)/k/(1-i*.045);
    c.strokeStyle=i%5?"#3c606a69":"#4c747d91";
    c.stroke(contour);
    const f=1-.045*stride/(1-i*.045);
    c.scale(f,f);c.translate(Math.sin(seed+i*.5)*.97,Math.cos(seed+i*.68)*1.4);
  }
  c.restore();
}
function city(c,x,y,angle,k){
  c.save();c.translate(x,y);c.rotate(angle);
  for(let i=0;i<7;i++){
    line(c,[[-9,i*17-4],[136,i*17-4]],"#354856",3.4);
    if(i<6)for(let j=0;j<11;j++){
      if((j+5*i)%7===0)continue;
      const r=(i+j*7)%3;
      box(c,j*12,i*17,6+r,6+r,"#293e4a");
      if(k>1.18)box(c,j*12,i*17+.25,6+r,3,"#385060");
    }
  }
  line(c,[[-6,-4],[-6,100]],"#364855",5);
  line(c,[[133,-4],[133,100]],"#364855",5);
  c.restore();
}

// Stable landmarks outside the immediate pattern. The same parcels and
// ridges appear through a long vector, a handoff and the return flight.
// Limit the number of visible regions at very wide scales.
function country(c,seed,bounds,k){
  const {u,v,width,height}=bounds;
  const step=760*Math.max(1,2**Math.ceil(Math.log2(Math.max(width,height)/11000)));
  const x0=Math.floor(u/step-.6),x1=Math.ceil((u+width)/step+.6);
  const y0=Math.floor(v/step-.6),y1=Math.ceil((v+height)/step+.6);
  const colors=["#1b3339","#1c333d","#192f37","#192f3c","#233b40"];
  for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){
    if(Math.abs(i*step)<1050&&Math.abs(j*step)<970)continue;
    let state=(Math.imul(i,733471)+Math.imul(j,982451653)+seed*577)>>>0;
    const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
    const x=(i+random()*.66-.33)*step,y=(j+random()*.64-.32)*step;
    if(x+step*.59<u||y+step*.59<v||x-step*.59>u+width||y-step*.59>v+height)continue;
    const style=random();
    if(style<.36){
      hill(c,x,y,step*(.2+.21*random()),step*(.13+.14*random()),k,random()*15);
      continue;
    }
    c.save();c.translate(x,y);c.rotate((random()-.5)*1.32);
    if(style>.9){
      // Distort and mirror individual shorelines without moving them on zoom.
      c.scale((random()<.5?-1:1)*(.52+.68*random()),.61+.63*random());
      c.beginPath();c.moveTo(-273,77);c.bezierCurveTo(-196,40-random()*120,-133,21,-18,-100);
      c.bezierCurveTo(-5,-143,74,-81,169,-149);c.bezierCurveTo(280,-166,118+random()*100,-76,244,27);
      c.bezierCurveTo(155,0,138,49+random()*113,63,21);c.bezierCurveTo(-50,-6,-51,90,-146,54+random()*50);
      c.closePath();c.fillStyle="#19384a";c.fill();c.strokeStyle="#274a5e";c.lineWidth=1/k;c.stroke();
    }else{
      const width=step*(.39+random()*.28),height=step*(.28+random()*.26);
      const rows=k<.14?3:4,cols=5;
      c.translate(-width/2,-height/2);
      for(let col=0;col<cols;col++){
        for(let row=0;row<rows;row++){
          const pick=random();
          if(pick<.16)continue;
          const x=col*width/cols,y=row*height/rows;
          const fill=colors[Math.floor(random()*colors.length)];
          box(c,x+2,y+2,width/cols-4,height/rows-4,fill);
          if(k>.54&&pick>.82){
            for(let n=9;n<height/rows-4;n+=7)box(c,x+3,y+n,width/cols-6,2,"#577c7b1c");
          }
        }
      }
      line(c,[[-45,0],[width+65,0]],"#304450",Math.max(2.25,.65/k));
      line(c,[[width*.4,-80],[width*.4,height],[width*.45,height+72]],"#2b404d",Math.max(2,.52/k));
      if(k>.17&&style>.77)city(c,width*.4+10,-111,0,k);
    }
    c.restore();
  }
}

function valley(c,river,{u,width},k){
  const start=river[0],end=river.at(-1).slice(-2);
  const path=[];
  // Extend both ends with continuous curves. Keep river banks attached
  // to the same world coordinates at every magnification.
  const reach=Math.min(64,Math.ceil(Math.max(0,-u+300,u+width+300)/940));
  for(let i=reach;i>0;i--){
    const x=start[0]-i*940,y=start[1]+Math.sin(i*1.7)*271+i*112;
    const ny=start[1]+Math.sin((i-1)*1.7)*271+(i-1)*112;
    if(!path.length)path.push([x,y]);
    path.push([x+463,y+119,x+654,ny-121,x+940,ny]);
  }
  path.push(...river.slice(path.length?1:0));
  for(let i=1;i<=reach;i++){
    const x=end[0]+i*940,y=end[1]+Math.sin(i*1.23)*318-i*90;
    const py=end[1]+Math.sin((i-1)*1.23)*318-(i-1)*90;
    path.push([x-539,py+12,x-605,y+220,x,y]);
  }
  ribbon(c,path,20,"#2d4c59","#1b3f57");line(c,path,"#27506a",12);
}
const roads=[
  [[-6030,-1532],[-3909,-1491],[-2417,-717],[-1728,-798],[-1331,-666],[-990,-774],[-720,-570]],
  [[-5473,2172],[-3489,2262],[-2689,1786],[-1271,717],[-790,707],[-410,572]],
  [[750,-734],[947,-786],[1473,-1423],[2382,-1399],[2993,-2076],[3172,-2554],[4904,-3412]],
  [[91,-700],[-156,-1184],[-177,-1635],[130,-1955],[6,-2642],[210,-4479]],
  [[320,739],[813,1078],[1356,1079],[1919,1608],[3016,1770],[4291,2496]],
  [[1782,249],[2070,139],[2407,223],[2888,117],[3950,331],[5369,131]],
  [[-1090,-159],[-1789,87],[-2445,-27],[-2978,127],[-3997,-345],[-4899,16]],
  [[487,530],[305,1221],[498,1472],[369,1859],[810,2970],[591,4240]]
];

export function terrain(c,p,bounds,k){
  const {u,v,width,height}=bounds;
  // Butler and Twin Star now have full-length parallel taxiways.
  // Keep their landmarks distinct and stable when the runway reverses.
  const seed=p.secondary?4:p.tower?1:p.field==="KSQA"?2:3;
  const fill=c.createLinearGradient(u,v,u+width*.4,v+height);
  fill.addColorStop(0,"#152934");fill.addColorStop(1,"#101d2b");
  box(c,u-1,v-1,width+2,height+2,fill);
  const visible=(x,y,w,h)=>x+w>u&&x-w<u+width&&y+h>v&&y-h<v+height;
  // Larger shapes, rivers and roads fade into atmospheric ink behind the field.
  c.save();c.lineCap="round";c.lineJoin="round";
  country(c,seed,bounds,k);
  for(const [x,y,a,b] of [
    [-570,-313,238,161],[503,-280,147,196],[-320,342,255,124],[671,235,223,199],
    [-1170,65,296,362],[277,705,296,197],[282,-794,257,337],[-164,-974,246,180],[1107,-434,146,274]
  ])if(visible(x,y,a+b,a+b))hill(c,x,y,a,b,k,seed+x*.015);
  const river=seed===2?[
    [-1415,229],[-843,284,-760,100,-531,136],[-210,195,-100,47,113,122],[487,265,531,-46,488,-621],[489,-930,759,-678,1410,-882]
  ]:[
    [-1480,118],[-1028,336,-874,-164,-380,139],[-190,252,-47,42,193,139],[470,272,436,-168,756,-116],[1012,-74,965,-720,1521,-692]
  ];
  valley(c,river,bounds,k);
  for(const coords of [...roads,
    [[-720,-570],[-460,-200],[-258,-253],[-202,-299],[-89,-334],[145,-255],[261,-276],[750,-734]],
    [[91,-700],[51,-490],[-89,-334],[-330,-374],[-1090,-159]],
    [[200,-704],[190,-544],[520,-199],[604,-4],[760,107],[1782,249]],
    [[-898,-52],[-531,48],[-282,23],[-237,60],[141,59],[340,5],[438,47],[487,530]],
    [[-410,572],[-231,379],[-237,60]],[[320,739],[14,381],[-12,59]],[[340,5],[361,-123],[239,-254]]
  ])ribbon(c,coords,2.66,"#172833","#324653","#566675");
  for(const [x,y,a] of [[-431,-54,-.225],[139,-363,-.16],[-195,207,.11],[339,46,.62],[-169,-528,.075],[491,-34,.77]]){
    if(visible(x,y,160,160))city(c,x,y,a,k);
  }

  const {y,half:h,rail,ramp,lead}=p;
  // Airport perimeter and service road. Do not draw a road through a runway.
  const top=p.secondary?-533:p.upper?p.upper.y-45:ramp.y-58,bottom=p.secondary?145:y+(p.upper?66:40);
  const west=p.secondary?-492:-h-32;
  const loop=p.secondary?[[west,top+15],[west,top,west+16,top],[153,top],[347,-326],
    [347,35],[347,65,315,72],[29,72],[14,bottom],[-379,bottom],
    [west,-68],[west,top+15]]:[[-h-32,top+14],[-h-32,top,-h-13,top],[h-88,top],[h+28,(p.upper?.y??rail)-35],[h+28,bottom-21],[h+28,bottom,h+5,bottom],[-h-28,bottom],[-h-32,bottom-16],[-h-32,top+14]];
  c.beginPath();c.moveTo(...loop[0]);
  for(const a of loop.slice(1))if(a.length===4)c.quadraticCurveTo(...a);else c.lineTo(...a);
  c.fillStyle="#1b343b";c.fill();
  c.strokeStyle="#35525a";c.lineWidth=.83;c.stroke();
  c.save();c.clip();
  const grass=c.createLinearGradient(-h,top,h,bottom);
  grass.addColorStop(0,"#1b383c");grass.addColorStop(.52,"#173234");grass.addColorStop(1,"#1b343a");
  box(c,west-3,top,h+(p.secondary?100:38)-west,bottom-top,grass);
  // Directional mowing bands make scale legible without overpowering paint.
  for(let i=west-128;i<h+40;i+=9)line(c,[[i,top],[i+96,bottom]],"#5987750e",4.5);
  line(c,loop,"#273f44",3.2);
  line(c,loop,"#5b717343",.53,[.86,.9]);c.restore();
  ribbon(c,[[lead-12,top-102],[lead-10,top-20],[lead-10,top+6,lead+10,top+6],[h-145,top+6]],3.4,"#192e37","#385058","#67777b");
  if(k>.8){
    // A quiet access road with parked vehicles beyond the hangars.
    const px=lead+57;
    box(c,px,top+11,18,24,"#334851",1);
    for(let j=0;j<7;j++){
      box(c,px+1,top+12.2+3.45*j,5,.2,"#698087");
      if(j%4===0)continue;
      box(c,px+1.2,top+12.5+3.45*j,3.9,1.9,j===2?"#b29878":"#7896a0",.6);
    }
  }
  c.restore();
  const scale=Math.max(5,10*2**Math.round(Math.log2(5.4/k)));
  c.save();c.globalAlpha=.85;
  const tone=k>2?"#b6d6f00b":"#a2c8e113";
  for(let x=Math.ceil(u/scale)*scale;x<=u+width;x+=scale)line(c,[[x,v],[x,v+height]],tone,.85/k);
  for(let y=Math.ceil(v/scale)*scale;y<=v+height;y+=scale)line(c,[[u,y],[u+width,y]],tone,.85/k);
  c.restore();
}
