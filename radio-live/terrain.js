// A Scaled, runway-up field chart. The scenery is deterministic so the
// roads, water and neighbouring farms remain tied to a given airport.
import {box,line,dot,TAU} from "./aerodrome.js?v=33d76644fd";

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
  for(let i=0;i<20;i++){
    c.lineWidth=(i%5===0?1.2:.84)/k/(1-i*.045);
    c.strokeStyle=i%5?"#3c606a69":"#4c747d91";
    c.stroke(contour);
    const f=1-.045/(1-i*.045);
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

export function terrain(c,p,bounds,k){
  const {u,v,width,height}=bounds;
  const seed=p.tower?1:p.start===-90?2:3;
  const fill=c.createLinearGradient(u,v,u+width*.4,v+height);
  fill.addColorStop(0,"#152934");fill.addColorStop(1,"#101d2b");
  box(c,u-1,v-1,width+2,height+2,fill);
  const visible=(x,y,w,h)=>x+w>u&&x-w<u+width&&y+h>v&&y-h<v+height;
  // Larger shapes, rivers and roads fade into atmospheric ink behind the field.
  c.save();c.lineCap="round";c.lineJoin="round";
  for(const [x,y,a,b] of [
    [-570,-313,238,161],[503,-280,147,196],[-320,342,255,124],[671,235,223,199],
    [-1170,65,296,362],[277,705,296,197],[282,-794,257,337],[-164,-974,246,180],[1107,-434,146,274]
  ])if(visible(x,y,a+b,a+b))hill(c,x,y,a,b,k,seed+x*.015);
  const river=seed===2?[
    [-1415,229],[-843,284,-760,100,-531,136],[-210,195,-100,47,113,122],[487,265,531,-46,488,-621],[489,-930,759,-678,1410,-882]
  ]:[
    [-1480,118],[-1028,336,-874,-164,-380,139],[-190,252,-47,42,193,139],[470,272,436,-168,756,-116],[1012,-74,965,-720,1521,-692]
  ];
  ribbon(c,river,20,"#2d4c59","#1b3f57");line(c,river,"#27506a",12);
  for(const coords of [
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
  const top=ramp.y-58,bottom=y+40;
  const loop=[[-h-32,top+14],[-h-32,top,-h-13,top],[h-88,top],[h+28,rail-35],[h+28,bottom-21],[h+28,bottom,h+5,bottom],[-h-28,bottom],[-h-32,bottom-16],[-h-32,top+14]];
  c.beginPath();c.moveTo(...loop[0]);
  for(const a of loop.slice(1))if(a.length===4)c.quadraticCurveTo(...a);else c.lineTo(...a);
  c.fillStyle="#1b343b";c.fill();
  c.strokeStyle="#35525a";c.lineWidth=.83;c.stroke();
  c.save();c.clip();
  const grass=c.createLinearGradient(-h,top,h,bottom);
  grass.addColorStop(0,"#1b383c");grass.addColorStop(.52,"#173234");grass.addColorStop(1,"#1b343a");
  box(c,-h-35,top,2*h+70,bottom-top,grass);
  // Directional mowing bands make scale legible without overpowering paint.
  for(let i=-h-160;i<h+40;i+=9)line(c,[[i,top],[i+96,bottom]],"#5987750e",4.5);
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
  const scale=k>4?10:k>2?20:k>1?40:k>.55?80:160;
  c.save();c.globalAlpha=.85;
  const tone=k>2?"#b6d6f00b":"#a2c8e113";
  for(let x=Math.ceil(u/scale)*scale;x<=u+width;x+=scale)line(c,[[x,v],[x,v+height]],tone,.85/k);
  for(let y=Math.ceil(v/scale)*scale;y<=v+height;y+=scale)line(c,[[u,y],[u+width,y]],tone,.85/k);
  c.restore();
}
