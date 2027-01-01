// The 3D view and the diagram share one approach. Crab uses 65 KTAS
// and the crosswind component. Angles and distances are schematic.
import {frame,chips,slider,svg} from "./base.js?v=026efb1c50";
import {s,h} from "../core/util.js?v=026efb1c50";
import {tailView,mainTireOffset,aircraft,overhead,hangar,ridges,pine,halo,metal,steel,edge,shadow} from "./drafting.js?v=026efb1c50";
import {arrow,path,line,blue,gold,dim,dot,group,label,ink,many,green,box,rad} from "./plot.js?v=026efb1c50";
import {windField} from "./windfield.js?v=026efb1c50";
import {shortFinal} from "./runway-view.js?v=026efb1c50";
import {paintNumber} from "./number-paint.js?v=026efb1c50";
import {flightView,projector,skyhawk,airframe,worldPoint} from "./flight-view.js?v=026efb1c50";
import {stroke as contour,mark,pointer} from "./flight-ink.js?v=026efb1c50";
import {windTriangle,runway,bearing,circle,windKnots} from "./wind-math.js?v=026efb1c50";

const offset=n=>n>0?"Right":n<0?"Left":"";
export function approach(mode,kt){
  const wing=mode==="crab"?0:mode==="fwd"?(Math.sign(kt)||1):Math.sign(kt);
  const bank=wing*(mode==="fwd"?15:Math.abs(kt)*.77);
  const heading=mode==="crab"?windTriangle(0,90,kt,65).correction:
    mode==="fwd"?-wing*24:0;
  return {wing,bank,heading,rudder:wing?-wing:0};
}

function skyline(number){
  const {surface,project}=shortFinal(180,88,172,163,880,number);
  return box(0,0,360,138,"#101e31","none",0)+ridges(88,37)+
    box(0,88,360,50,"#102432","none",0)+line(0,88,360,88,edge)+
    many(10,i=>line(...project((i-4.5)*60,12000),...project((i-4.5)*60,600),"#203744",.9))+
    many(7,i=>line(...project(-950,730+i*510),...project(950,730+i*510),"#294451",.85))+
    many(17,i=>pine(6+i*6.5,95+i%4,.31+(i%5)*.068))+
    hangar(254,104,.76)+hangar(279,103,.81)+
    surface;
}

function plan(number="36"){
  return box(0,138,360,181,shadow,"none",0)+line(0,138,360,138,edge)+line(179,138,179,319,edge)+
    box(68,139,42,51,"#293c53",steel,0)+
    line(89,139,89,147,ink,2)+paintNumber(number,89,173,0,.35,ink)+
    many(8,i=>line(76+(i+(i>=4?1:0))*3.25,178,76+(i+(i>=4?1:0))*3.25,187,ink,2))+
    line(89,192,89,315,blue,2,"5 4")+label(10,162,"TOP",dim,"start",14)+
    label(9,309,"Track",blue,"start",14)+line(55,304,84,304,blue,1.25)+
    label(192,162,"PROFILE",dim,"start",14)+
    line(191,287,355,287,steel,1.3)+box(294,282,66,5,metal,"none",0)+
    many(4,i=>pine(214+i*14,287,.53+.24*(i%3)))+
    line(194,222,325,281,steel,1.5,"5 4");
}

// The dashed track stays on the extended centerline. Draw the heading
// from just ahead of the prop so even a small crab angle is legible.
function noseGuide(heading){
  const angle=rad(heading), left=heading<0, color=heading?gold:green;
  const px=89+Math.sin(angle)*59, py=264-Math.cos(angle)*59;
  return group(arrow(0,-37,0,-68,color,2.6,7),89,264,heading)+
    line(left?48:130,204,px+(left?-5:5),py,color,1.2)+
    label(left?9:169,209,"Nose",color,left?"start":"end",14);
}

// Keep the rear view tied to the calculated component. A runway outside
// the brief leads back to choosing a runway, never to an extreme bank cue.
function windCheck(conditions){
  const {course,from,kt,personal}=conditions;
  const {head,cross}=windTriangle(course,from,kt,65);
  const tooMuch=Math.abs(cross)>personal+1e-8, tail=head<0;
  const show=n=>windKnots(n,personal);
  const key=runway(course);
  const bars=(x,y,name,value,color)=>label(x,y,name,dim,"start",15)+
    label(327,y,show(value),color,"end",16)+box(x,y+11,296,9,"#273c53")+
    box(x,y+11,296*Math.abs(value)/30,9,color);
  const warning="#ff9d83";
  const issue=tooMuch?"Crosswind above limit":"Tailwind on this end";
  const advice=tooMuch?
    "Both ends exceed the crosswind limit. Reversing the runway changes the side but leaves the magnitude unchanged. Look for a better runway or change the plan.":
    "This exercise excludes a tailwind. Compare the opposite end in Wind, or try a different wind here.";
  return {key,kt:cross,tail,tooMuch,issue,advice,show,head,personal,
    diagram:()=>box(0,0,360,319,shadow,"none",0)+
      box(12,10,336,80,"#1c2839",edge,8)+
      label(180,39,"RWY "+key+"   ·   Wind "+bearing(from)+" at "+kt+" kt",ink)+
      label(180,70,issue,warning,"middle",19)+
      bars(31,123,"Crosswind"+(cross?" from "+offset(cross).toLowerCase():""),cross,tooMuch?warning:blue)+
      line(31+296*personal/30,129,31+296*personal/30,150,ink,2)+
      label(31+296*personal/30,169,personal+" kt limit",dim,"middle",14)+
      bars(31,213,tail?"Tailwind":"Headwind",head,tail?warning:blue)+
      label(180,278,"Briefed for this exercise",dim)+
      label(180,301,"No tailwind · "+personal+" kt across",ink)};
}
// The view follows the aircraft. Ground travel and height are schematic.
// Only the wing-low sequence continues to contact. Use the same wheel
// locations as the airframe so pitch and bank never bury a tire.
function ease(a,b,t){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
export function finalPose(mode,kt,t){
  const {wing,bank,heading,rudder}=approach(mode,kt);
  const side=mode==="side",fwd=mode==="fwd";
  // One way to enter a wing-low landing. Roll into wind and take out
  // the crab together, keeping the ground track fixed on the centerline.
  const correction=side?ease(.09,.45,t):1;
  const yaw=side?approach("crab",kt).heading*(1-correction):heading;
  const flare=side?ease(.61,.99,t):0;
  const pitch=fwd?-5:1+5*flare;
  const input=side?ease(.075,.29,t):1;
  // As speed falls in the roundout, show increasing correction into wind.
  const pose={yaw,pitch,bank:bank*correction,aileron:bank*input*(1.1+.45*flare),rudder:rudder*Math.abs(bank)*1.5*input,
    elevator:flare*9,prop:360*13*t};
  const contact=-worldPoint(pose,-1,-4,4*(wing||1))[1];
  const clearance=side?5.6*(1-t)*(1-.45*flare):fwd?7+8*(1-t):4+4*(1-t);
  pose.y=contact+clearance;
  return pose;
}

const trackColor="#8bd4ff",noseColor="#ffce5c",white="#eff4fc";
function stroke(ctx,a,b,color,width=1){
  ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}
function vector(ctx,a,b,color,width=2){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),r=width*3.5;
  stroke(ctx,a,b,color,width);
  for(const side of [-1,1]){
    const d=angle+side*.52;
    stroke(ctx,b,[b[0]-r*Math.cos(d),b[1]-r*Math.sin(d)],color,width);
  }
}
function caption(ctx,x,y,text,color=white,align="center",size=13){
  ctx.font="600 "+size+"px system-ui, sans-serif";
  ctx.textAlign=align;ctx.textBaseline="middle";
  ctx.strokeStyle="#0a172a";ctx.lineWidth=3.4;ctx.strokeText(text,x,y);
  ctx.fillStyle=color;ctx.fillText(text,x,y);
}
function brief(ctx,check){
  caption(ctx,180,36,check.issue,"#ff9d83","center",18);
  const bar=(y,label,value,color)=>{
    caption(ctx,30,y,label,white,"left",15);
    caption(ctx,330,y,check.show(value),color,"right",15);
    ctx.fillStyle="#304461";ctx.fillRect(30,y+14,300,8);
    ctx.fillStyle=color;ctx.fillRect(30,y+14,10*Math.abs(value),8);
  };
  bar(84,"Crosswind"+(check.kt?" from "+offset(check.kt).toLowerCase():""),check.kt,check.tooMuch?"#ff9d83":trackColor);
  const x=30+10*check.personal;
  stroke(ctx,[x,93],[x,111],white,2);
  caption(ctx,x,125,check.personal+" kt limit");
  bar(157,check.tail?"Tailwind":"Headwind",check.head,check.tail?"#ff9d83":trackColor);
  caption(ctx,180,217,"Briefed limit · No tailwind · "+check.personal+" kt across");
}
function pavement(ctx,p,mode,t,pose,rear=false){
  const ground=(x,z)=>p(x,0,z);
  function slab(start,end,left,right,tone){
    ctx.fillStyle=tone;ctx.beginPath();
    for(const [x,z] of [[start,left],[start,right],[end,right],[end,left]]){
      const [u,v]=ground(x,z);ctx.lineTo(u,v);
    }
    ctx.closePath();ctx.fill();
  }
  const threshold=mode==="fwd"?32-52*t:(mode==="side"?40:25)-(mode==="side"?124:90)*t;
  const far=rear?2900:310;
  const pavement=rear?ctx.createLinearGradient(0,44,0,195):"#243951";
  if(rear){
    pavement.addColorStop(0,"#47627b");pavement.addColorStop(.32,"#293e57");pavement.addColorStop(1,"#1a2c42");
  }
  slab(threshold,far,-20,20,pavement);
  for(const side of [-1,1]){
    stroke(ctx,ground(threshold,side*19),ground(far,side*19),"#9cb1c7",1.45);
    for(let i=0;i<4;i++)slab(threshold+1,threshold+9,side*(1.6+i*4),side*(3.7+i*4),"#8196ae");
    for(let i=threshold;i<Math.min(rear?980:500,far);i+=rear?24:16){
      const [x,y]=ground(i,side*20.5);
      if(rear){
        const r=Math.max(.5,1.2-i*.003);
        mark(ctx,[x,y],r*2.4,"#ffdf9430");
        mark(ctx,[x,y],r,"#fff1cb");
      }else{
        ctx.fillStyle="#b4d1ee";ctx.fillRect(x-1.2,y-1.2,2.4,2.4);
      }
    }
  }
  for(let i=threshold+13;i<far;i+=19)slab(i,i+11,-.32,.32,"#9bb1c899");
  // A projected shadow makes the gap between each tire and the surface
  // visible in the last few frames, even with a shallow viewing angle.
  const shadow=airframe((x,y,z)=>ground(x,z),pose);
  ctx.fillStyle="#091527b3";ctx.beginPath();
  for(const sign of [-1,1]){
    for(const [x,z] of [[7,0],[7,1],[2,2],[2,17],[1,18],[-2.5,18],[-3,2],[-14,.6],
      [-15,5.5],[-18,5.5],[-18,0]]){
      const [u,v]=shadow(x,0,z*sign);ctx.lineTo(u,v);
    }
    ctx.closePath();
  }
  ctx.fill();
  for(const sign of [-1,1]){
    const [x,,z]=worldPoint(pose,-1,-4,4*sign);
    stroke(ctx,ground(x-.65,z),ground(x+.65,z),"#040d1f",3);
  }
  ctx.setLineDash([6,5]);
  stroke(ctx,ground(rear?-140:-310,0),ground(far,0),trackColor,1.9);
  ctx.setLineDash([]);
}

// The arrows depict the crosswind component, so they run across the
// runway and turn with the camera. Hide them when viewed end-on.
function crossflow(ctx,p,kt,t,height){
  if(!kt)return;
  const [a,b]=p(0,height,0),[u,v]=p(0,height,-Math.sign(kt));
  const d=Math.hypot(u-a,v-b);
  if(d<1.7)return;
  const dx=(u-a)/d,dy=(v-b)/d;
  ctx.save();
  for(let i=-8;i<=8;i++){
    const along=((10+i*.382+t*Math.abs(kt)*d/65)%1-.5)*420;
    const x=180+along*dx-i*24*dy,y=125+along*dy+i*24*dx;
    if(y<35||y>215)continue;
    ctx.globalAlpha=.64*Math.min(d/4,1);
    vector(ctx,[x-2.9*d*dx,y-2.9*d*dy],[x,y],"#f6bb65",1.25);
  }
  ctx.restore();
}

// Allow for the far wing rising in a bank and for the heading arrow
// projecting past the nose. Keep the two lines of labels clear.
function camera(az,el,pose,overhead){
  // At low elevations use a long lens to show depth along the runway.
  // Ease into a plan projection overhead for heading/track comparisons.
  const project=projector(az,el,1,0,0);
  const perspective=(1-Math.abs(Math.sin(rad(el))))**2/115;
  const unit=(x,y,z=0)=>{
    const [u,v,d]=project(x,y,z),k=1/Math.max(.04,1-perspective*d);
    return [u*k,v*k,d];
  };
  const at=airframe(unit,{...pose,y:0});
  const points=[at(-18,4.7),at(8,3.2),at(8,-3.2)];
  for(const s of [-1,1]){
    points.push(at(2,2.7,18*s),at(-3,2.7,18*s),at(-19,0,5.5*s),at(-1,-4,4*s));
  }
  if(overhead)points.push(unit(18*Math.cos(rad(pose.yaw)),0,18*Math.sin(rad(pose.yaw))));
  else points.push(unit(0,-pose.y,0));
  const ys=points.map(q=>q[1]),top=Math.min(...ys),bottom=Math.max(...ys);
  const cx=180+14*Math.sin(rad(az));
  const scale=Math.min(8.35,190/(bottom-top),...points.map(([u])=>u<0?(cx-11)/-u:(349-cx)/u));
  const up=scale*Math.cos(rad(el));
  const center=Math.max(29-scale*top,Math.min(120+up*(4-.45*pose.y),219-scale*bottom));
  return (x,y,z=0)=>{
    const [u,v,d]=unit(x,y-pose.y,z);
    return [cx+scale*u,center+scale*v,d];
  };
}

// Low, runway-aligned lens. Give the airplane room to settle toward its
// shadow, keeping the horizon and centerline fixed while the pilot rolls.
function downRunway(pose,az,el){
  const lens=172, height=11.3+pose.y*.52;
  const eye=projector(az,el-2.5,1,0,0);
  return (x,y,z=0)=>{
    const [u,v,d]=eye(x,y-pose.y,z);
    const k=8.65*lens/Math.max(3,lens-d);
    return [180+u*k,43+(height-pose.y+v)*k,d];
  };
}
// Leave the low lens progressively as the viewer drags away. Each
// arrow-key press still moves the model, even close to the Rear preset.
function slipCamera(az,el,pose,weight){
  const low=downRunway(pose,az,el);
  if(weight===1)return low;
  const free=camera(az,el,pose,el>38);
  return (x,y,z)=>{
    const a=low(x,y,z),b=free(x,y,z);
    return a.map((n,i)=>n*weight+b[i]*(1-weight));
  };
}
function landscape(ctx,p,t){
  const sky=ctx.createLinearGradient(0,0,0,52);
  sky.addColorStop(0,"#0b1726");sky.addColorStop(1,"#243d55");
  ctx.fillStyle=sky;ctx.fillRect(0,0,360,52);
  for(let j=0;j<2;j++){
    const ridge=Array.from({length:46},(_,k)=>[k*8,43-(5.5-j*2)*(1+Math.sin(k*.62+j*5)*.45+Math.cos(k*1.45)*.22+Math.cos(k*3.4)*.36)]);
    contour(ctx,[[0,48],...ridge,[360,48]],j?"#425f7b":"#547390",.55,j?"#152839":"#20364e");
  }
  const ground=ctx.createLinearGradient(0,43,0,195);
  ground.addColorStop(0,"#192f3f");ground.addColorStop(1,"#101d2c");
  ctx.fillStyle=ground;ctx.fillRect(0,43,360,152);
  for(let i=-10;i<=10;i++)
    stroke(ctx,p(-112,0,i*11),p(2000,0,i*11),"#47678373",.55);
  for(let i=0;i<46;i++){
    const x=-85+(i+1-t*6%1)*24;
    stroke(ctx,p(x,0,-170),p(x,0,170),"#48698972",.55);
  }
}
function windRibbon(ctx,kt,t){
  if(!kt){caption(ctx,180,16,"No crosswind",dim);return}
  const from=Math.sign(kt);
  caption(ctx,180,16,"Wind from "+offset(kt).toLowerCase(),trackColor,"center",14);
  for(const x of [52,308]){
    const a=[x+from*26,16],b=[x-from*26,16];
    stroke(ctx,a,b,"#7bbde664",1.25);
    pointer(ctx,a,b,trackColor,6);
    for(let i=0;i<2;i++){
      const w=((Math.abs(kt)*t*.5+i*.5)%1);
      const cx=x+(23-46*w)*from;
      vector(ctx,[cx+from*5,16],[cx,16],trackColor,1.15);
    }
  }
}

// The overhead view is tied to the very same pose as the camera. It
// makes yaw legible from behind, even when the nose is hidden by the tail.
function headingInset(ctx,pose){
  ctx.save();
  ctx.beginPath();ctx.rect(0,191,77,59);ctx.clip();
  ctx.fillStyle="#192e44";ctx.fillRect(16,191,45,59);
  for(const x of [16,61])stroke(ctx,[x,191],[x,250],"#7695b2",.95);
  contour(ctx,[[38.5,191],[38.5,250]],trackColor,1.3,null,[3,2]);
  ctx.translate(38.5,220);ctx.rotate(rad(pose.yaw));
  const half=[[0,-13],[2,-11],[2.5,-5],[19,-4.5],[20,-2.5],[20,0],[2.5,0],[1,11],[7,12],[7.5,14],[0,14]];
  contour(ctx,[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])],ink,.95,"#7090a8");
  vector(ctx,[0,-10],[0,-25],noseColor,1.85);
  ctx.restore();
}
function landingPhase(kt,t){
  const up=offset(kt),down=offset(-kt);
  return !kt?
    ["Wings level","Both main wheels come down together."]:
    t<.1?["Start in a crab","The nose points into the wind."]:
    t<.45?[`Lower the ${up.toLowerCase()} wing`,`${down} rudder brings the nose in line.`]:
    t<.78?["Hold the centerline",`${up} bank stops the drift to the ${down.toLowerCase()}.`]:
    t<1?[`${up} wing stays low`,"Watch the gap under each wheel."]:
    [`${up} main touches first`,`${down} main is still above the runway.`];
}
function landingNote(ctx,pose,kt,t){
  const [title,detail]=landingPhase(kt,t);
  ctx.fillStyle="#0c1622";ctx.fillRect(0,191,360,59);
  headingInset(ctx,pose);
  stroke(ctx,[0,191],[360,191],"#36516c");
  caption(ctx,78,210,title,white,"left",15);
  caption(ctx,78,232,detail,"#bfd1e3","left",13);
}
function landingCues(ctx,p,pose,kt,t){
  if(!kt)return;
  const side=Math.sign(kt);
  const local=airframe(p,pose);
  const tip=local(1,2.62,18*side);
  const level=airframe(p,{...pose,bank:0})(1,2.62,18*side);
  const tail=local(-18.6,3,0);
  if(t>.115){
    // Mark wings-level at the same height and pitch as the live wing.
    // Only the vertical distance to this reference depicts bank.
    const y=level[1],x=tip[0]-side*6;
    for(const s of [-1,1])contour(ctx,[[180+50*s,y],[180+166*s,y]],"#c0d6eb99",1,null,[4,4]);
    if(tip[1]-y>6)vector(ctx,[x,y],[x,tip[1]-2],noseColor,1.85);
    const u=180+side*112, d=180-side*70;
    const tag=(at,label,a,b)=>{
      contour(ctx,[[at,55],[at,60],[a,b]],"#ffce5baa",1);
      mark(ctx,[a,b],2.25,noseColor);
      caption(ctx,at,45,label,noseColor,"center",13);
    };
    tag(u,offset(kt)+" wing low",x,y);
    const end=tail[0]-side*(8+Math.abs(pose.rudder)*1.15);
    tag(d,offset(-kt)+" rudder",end,tail[1]-2);
    vector(ctx,[tail[0],tail[1]],[end,tail[1]],noseColor,1.8);
  }
  if(t>=.76){
    const [x,y]=local(-1,-4,side*4);
    const [a,b]=local(-1,-4,-side*4);
    const [x2,,z2]=worldPoint(pose,-1,-4,-side*4);
    const foot=p(x2,0,z2);
    stroke(ctx,[foot[0]-9,foot[1]],[foot[0]+9,foot[1]],"#b8cde6",1);
    stroke(ctx,[a,b+1],foot,trackColor,1.55);
    const [wx,,wz]=worldPoint(pose,-1,-4,side*4);
    const [gx,gy]=p(wx,0,wz);
    stroke(ctx,[gx-9,gy+1],[gx+9,gy+1],noseColor,2);
    ctx.beginPath();ctx.arc(x,y-5.1,9.2,0,Math.PI*2);
    ctx.lineWidth=1.5;ctx.strokeStyle=noseColor;ctx.stroke();
  }
}

function approachView(ctx,{az,el,t},mode,kt){
  const pose=finalPose(mode,kt,t);
  const overhead=el>38,side=mode==="side";
  const low=side?1-ease(0,1,Math.hypot((az-180)/28,(el-2.5)/17)):0;
  const rear=low>.74;
  const p=low?slipCamera(az,el,pose,low):camera(az,el,pose,overhead);
  const local=airframe(p,pose);
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  if(rear)landscape(ctx,p,t);
  pavement(ctx,p,mode,t,pose,rear);
  if(!rear)crossflow(ctx,p,kt,t,pose.y);
  if(!overhead&&!side&&Math.abs(Math.sin(rad(az)))>.86){
    const slope=mode==="fwd"?8/52:4/90;
    vector(ctx,p(-42,pose.y+42*slope,0),p(17,pose.y-17*slope,0),trackColor,2.25);
  }
  skyhawk(ctx,p,pose);
  if(rear){
    windRibbon(ctx,kt,t);
    landingCues(ctx,p,pose,kt,t);
    landingNote(ctx,pose,kt,t);
    ctx.restore();
    return;
  }
  if(overhead){
    const dir=rad(pose.yaw);
    const tip=len=>p(len*Math.cos(dir),pose.y,len*Math.sin(dir));
    vector(ctx,tip(8.7),tip(18),noseColor,2.6);
    caption(ctx,12,17,"Nose",noseColor,"left");
    const [x,y]=tip(0),[u,v]=tip(1);
    const angle=Math.atan2(v-y,u-x);
    const sample=r=>[60+r*Math.cos(angle),17+r*Math.sin(angle)];
    vector(ctx,sample(-9),sample(9),noseColor);
    caption(ctx,348,17,"Track",trackColor,"right");
    ctx.setLineDash([5,4]);stroke(ctx,[280,17],[307,17],trackColor,2);ctx.setLineDash([]);
  }else if(!side&&pose.rudder&&Math.abs(az-180)<10&&Math.abs(el)<10){
    const wing=Math.sign(pose.bank);
    const tag=(pt,text,x)=>{
      stroke(ctx,[x,28],pt,"#ffce5ca6",1.1);
      caption(ctx,x,16,text,noseColor);
    };
    tag(local(-2.7,2.4,13*wing),offset(wing)+" aileron up",180+111*wing);
    tag(local(-18,4,0),offset(-wing)+" rudder",180-50*wing);
  }else{
    const cue=mode==="fwd"?"Steeper descent":side&&pose.bank?offset(kt)+" wing low":"Wings level";
    caption(ctx,12,17,cue,white,"left");
    if(pose.rudder){
      caption(ctx,348,17,offset(pose.rudder)+" rudder",noseColor,"right");
    }
  }
  const wheel=side&&kt&&t>=.76;
  if(wheel&&!overhead){
    const [x,y]=local(-1,-3.4,Math.sign(kt)*4);
    ctx.strokeStyle=noseColor;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(x,y,9,0,2*Math.PI);ctx.stroke();
    stroke(ctx,[x,y+9],[x,220],noseColor,1.15);
    caption(ctx,x,233,offset(kt)+" main first",noseColor);
  }else if(overhead&&side){
    ctx.fillStyle="#0c1622ec";ctx.fillRect(0,217,360,33);
    caption(ctx,180,233,landingPhase(kt,t)[0],wheel?noseColor:white);
  }else if(!overhead){
    caption(ctx,180,233,mode==="fwd"?"Recover before landing":side?(!kt?"Both mains together":t<.45?"From crab to sideslip":"Nose aligned · no drift"):
      kt?"Align the nose before touchdown":"Nose aligned",trackColor);
  }
  ctx.restore();
}

export function mount(host,{mode="side",draft={},conditions}={}){
  const st=draft.slip??={mode,kt:10};
  const F=frame(host,{cls:"slip-scene",heading:true,corners:{tl:"From behind",tr:"Wind"}});
  F.stage.style.aspectRatio="360/319";
  const art=svg(F.stage,"0 0 360 319");
  const scenery=s("g",{},art);
  if(!conditions)scenery.innerHTML=skyline()+plan();
  const wind=s("g",{transform:"translate(0 138) scale(.2)"},art);
  const wf=windField(F,wind,{x:80,y:85,w:732,h:772,n:55,op:.55});
  const live=s("g",{},art);
  const info=h("div",{class:"viz-key axes-strip",role:"status"});
  F.stage.after(info);
  const modes=[["crab","Crab"],["side","Sideslip"]];
  if (!conditions) modes.push(["fwd","Forward slip"]);
  const technique=chips(F.ctrl,modes,st.mode,m=>{
    if(st.mode===m)return;
    const previous=st.mode;
    st.mode=m;
    if(V.active){
      if(m==="side")V.select(1);
      else if(previous==="side"&&m==="crab")V.select(0);
    }
    V.restart();
    draw();
  },{label:"Technique"});
  let wd,speed;
  if(conditions){
    F.root.classList.add("runway-slip");
    const set=(prop,value)=>{
      conditions[prop]=value;
      conditions.apply?.(conditions.from,conditions.kt);
      draw();
    };
    wd=slider(F.ctrl,{label:"Wind from",min:0,max:355,step:5,value:conditions.from,fmt:bearing,oninput:v=>set("from",v)});
    speed=slider(F.ctrl,{label:"Wind speed",min:0,max:30,step:1,value:conditions.kt,fmt:v=>v+" kt",oninput:v=>set("kt",v)});
  }else wd=slider(F.ctrl,{label:"Crosswind from",min:-15,max:15,step:1,value:st.kt,
    fmt:v=>v?Math.abs(v)+" kt "+(v>0?"R":"L"):"Calm",oninput:v=>{st.kt=v;draw();}});
  const reverse=h("button",{class:"chip",type:"button",onclick:()=>{
    wd.set(conditions?circle(2*conditions.course-conditions.from):-st.kt);
  }},conditions?"Reverse crosswind":"Reverse wind");
  F.ctrl.append(reverse);
  let lastKey,check,blocked=false;
  // Only touch the live text when entering a new part of the maneuver.
  let phase="";
  function readout(kt,t=1){
    if(blocked)return;
    const stage=!kt||t>=.45?"aligned":t<=.09?"crab":"aligning";
    if(phase===stage)return;
    phase=stage;
    const {wing,heading,rudder}=approach(stage==="crab"?"crab":"side",kt);
    const nose=heading?offset(heading)+" "+Math.round(Math.abs(heading))+"°":stage==="aligning"?"Aligning":"Aligned";
    const values=[wing?offset(wing)+" low":"Level",offset(rudder)||"Coordinated",nose];
    for(const [i,el] of info.querySelectorAll("b").entries()){
      if(el.textContent!==values[i])el.textContent=values[i];
    }
  }
  const V=flightView(F,{
    diagram:art,views:[["Above",180,76],["Rear",180,2.5],["Side",95,8]],
    duration:7.5,loop:false,start:.58,
    // Step through the transition, stabilized slip, roundout and contact.
    // The slider still gives fine control between these teaching frames.
    stops:()=>st.mode==="side"?[.28,.58,.88,1]:null,
    phase:t=>!blocked&&st.mode==="side"?landingPhase(check?check.kt:st.kt,t).join(". "):"",
    render(ctx,view){
      if(blocked)brief(ctx,check);
      else{
        const kt=check?check.kt:st.kt;
        approachView(ctx,view,st.mode,kt);
        if(st.mode==="side")readout(kt,view.t);
      }
    },
    onView(active){
      if(!conditions)F.corner("tl",active?"Runway 36":"From behind");
      if(!active&&st.mode==="side")readout(check?check.kt:st.kt);
      syncWind(active);
    }
  });
  function syncWind(active){
    const kt=active||blocked?0:check?check.kt:st.kt;
    wf.set(kt>0?90:270,Math.abs(kt));
  }
  if(st.mode==="side")V.select(1);
  if(st.mode==="fwd")V.select(2);
  function draw(){
    phase="";
    check=conditions&&windCheck(conditions);
    blocked=!!(check&&(check.tooMuch||check.tail));
    V.block(blocked,!blocked?"":check.tooMuch?
      "Choose a runway with less crosswind or change the plan.":
      "Compare the opposite runway in Wind.");
    reverse.disabled=!(check?check.kt:st.kt);
    if(check){
      F.corner("tl","Runway "+check.key);
      if(!blocked && lastKey!==check.key){
        lastKey=check.key;
        scenery.innerHTML=skyline(check.key)+plan(check.key);
      }
      scenery.setAttribute("visibility",blocked?"hidden":"visible");
      wd.set(conditions.from,false);speed.set(conditions.kt,false);
      technique.enable(blocked?[]:["crab","side"]);
      if(blocked){
        info.replaceChildren(...[["Crosswind",check.show(check.kt)],[check.tail?"Tailwind":"Headwind",check.show(check.head)],["Decision","Replan"]].map(([t,v])=>h("div",{},h("span",{},t),h("b",{},v))));
        wf.set(0,0);
        F.corner("tr","Check the brief");
        live.innerHTML=check.diagram();
        F.explain(`<strong>${check.issue}.</strong> ${check.advice} <span class="src">AFH 9</span>`);
        art.setAttribute("aria-label",`Runway ${check.key}. ${check.issue}. Crosswind ${check.show(check.kt)}. ${check.tail?"Tailwind":"Headwind"} ${check.show(check.head)}. ${check.advice}`);
        V.draw(art.getAttribute("aria-label"));
        return;
      }
    }else F.corner("tl",V.active?"Runway 36":"From behind");
    const mode=st.mode, kt=check?check.kt:st.kt;
    const {wing,bank,heading,rudder}=approach(mode,kt);
    const fwd=mode==="fwd",crab=mode==="crab";
    const wind=kt?(check?check.show(kt):Math.abs(kt)+" kt")+" from "+offset(kt).toLowerCase():check?"No crosswind":"Calm";
    const up=offset(wing),nose=heading?offset(heading)+(crab?" "+Math.round(Math.abs(heading))+"°":""):"Aligned";
    F.corner("tr",wind);
    const thumb=kt?arrow(180+Math.sign(kt)*45,16,180-Math.sign(kt)*45,16,gold,2.5,8):"";
    const [wx,wy]=mainTireOffset(wing,bank,.94,3.5);
    live.innerHTML=thumb+tailView(180,74,bank,.94,null,null,heading)+
      (wing&&!fwd?group(halo(0,3,11,gold)+dot(0,0,6.5,"none",gold,1.3),180+wx,74+wy):"")+
      overhead(89,264,130,heading)+noseGuide(heading)+
      (fwd?path("M222 206L254 239Q266 254 285 263",gold,2.2)+
        path("M285 263L325 281",blue,2)+dot(267,253,2.7,gold)+
        path("M267 247L309 229V222",steel,1.2)+label(309,213,"Recover",ink,"middle",14)
        :line(217,232.36,325,281,blue,2))+
      aircraft(225,fwd?196:227,77,fwd?-7:0)+
      label(271,310,fwd?"Steeper descent":"Normal descent",fwd?gold:blue);
    const metrics=[["Wings",wing?up+" low":"Level"],["Rudder",offset(rudder)||"Coordinated"],["Nose",nose]];
    info.replaceChildren(...metrics.map(([title,value])=>h("div",{},h("span",{},title),h("b",{},value))));
    syncWind(V.active);
    const result=fwd?"The nose points away from the ground track. Extra drag lets you descend more steeply at the same airspeed. Ease out of the slip with room to restore the normal glide and correct for drift.":
      !kt?"There’s no sideways drift to correct. Try adding a crosswind from either side.":
      crab?"The nose points into the wind. The track stays on the centerline. Compare Sideslip to see how to align the wheels before touchdown.":
      `Lower the ${up.toLowerCase()} wing to stop drift. Use ${offset(rudder).toLowerCase()} rudder to keep the nose straight. The ${up.toLowerCase()} main normally touches first. If you can’t hold alignment and stop drift, go around.`;
    art.setAttribute("aria-label",wind+". "+metrics.map(a=>a.join(" ")).join(". ")+". "+result);
    F.explain(`<strong>${crab&&kt?"Crab at 65 KTAS.":fwd?"Forward slip.":kt?"Wing low.":check?"No crosswind.":"Calm air."}</strong> ${result} Slip angles and distances are illustrative. <span class="src">AFH 9 · C172S POH 4</span>`);
    const surfaces=wing?` ${up} aileron up. ${offset(-wing)} aileron down.`:"";
    const entry=mode==="side"&&kt?" This example starts in a crab. As the nose comes around, the upwind wing drops.":"";
    V.draw(art.getAttribute("aria-label")+entry+surfaces);
  }
  if (conditions) {conditions.render=draw; F.on(()=>{delete conditions.render;});}
  draw();return F;
}
