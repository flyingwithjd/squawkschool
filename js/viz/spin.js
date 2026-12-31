// AFH 5, figs 5-16 through 5-18. Conceptual 3/4 view, elapsed time
// and size deliberately uncalibrated. No turn count is a cue to act.
import { frame,chips,showPlayback } from "./base.js?v=9342e66129";
import { flightView,projector,skyhawk } from "./flight-view.js?v=9342e66129";
import { s } from "../core/util.js?v=9342e66129";
import { path,line,many,label,box,dot,grid,ink,dim,group,rad } from "./plot.js?v=9342e66129";
import { aircraft,steel,edge,bracket } from "./drafting.js?v=9342e66129";

const spinColor="#ff847a",diveColor="#ffce5c",flying="#8bd4ff";
const states={
  entry:["Entry","Stall + yaw","Reaches stall","Slowing","Uneven lift and drag start a roll and yaw that feed each other. A skid on the turn to final is especially hazardous if you also pull back.",61,30,7,[108,115,142]],
  inc:["Incipient","Rotation builds","Stalled","Often falling","One wing is more deeply stalled. Rotation and descent are still changing. Some trainers may enter a spiral dive instead of settling into a developed spin.",112,69,-41,[106,144,144]],
  dev:["Developed","Steady rotation","Stalled","Low, steady","The airplane keeps rotating with the wings stalled. Indicated airspeed stays low and nearly steady. Compare the rising dashed line for a spiral dive.",108,151,-53,[144,146,143]],
  rec:["Recovery","Rotation stops","Unstalls","Increasing","Use the airplane’s spin recovery procedure immediately. As rotation stops, take care with the pullout. A hard pull can overload the airplane or cause another stall.",142,222,-19,[147,148,100]],
  dive:["Spiral dive","Tight turn","Unstalled","Rising fast","Airspeed rises rapidly. The wing is still flying, and pulling hard in this bank tightens the turn and adds load. Follow the spiral dive recovery procedure for your airplane promptly.",109,161,-42,[144,132,93]]
};

// Three-quarter projection of a descending circle. Depth offsets both
// endpoints of each half-turn. One side crosses the next on the page.
function ribbon(x,y,w,h,depth,c){
  return many(2,i=>{
    const d=many(29,p=>{
      const t=.5*(i+p/28),a=2*Math.PI*t;
      const u=x-w*Math.sin(a),v=y+t*h+depth*.8*(1-Math.cos(a));
      return (p?"L":"M")+u.toFixed(1)+" "+v.toFixed(1);
    });
    return `<g opacity="${i?.54:1}">${path(d,c+"26",i?6:10)+path(d,c,i?1.5:2.6)}</g>`;
  });
}
function profile(id){
  const dive=id==="dive", [,,,,,x,y,pitch]=states[id];
  const c=phase=>phase===id?spinColor:steel;
  return box(0,0,195,254,"#0c1928","none",0)+
    many(6,i=>line(12,i*38+24,181,i*38+24,edge,.7,"2 5"))+
    (dive?
      path("M12 18Q89 24 94 36",diveColor,2.6)+ribbon(94,36,77,92,33,diveColor)+ribbon(94,128,65,86,34,diveColor):
      line(92,26,92,220,steel,1,"4 5")+
      path("M8 40Q36 30 58 30T92 41",c("entry"),2.4)+
      ribbon(92,41,45,62,22,c("inc"))+
      ribbon(92,103,37,50,23,c("dev"))+
      ribbon(92,153,37,50,23,c("dev"))+
      path("M92 203Q125 234 181 229",c("rec"),2.6))+
    dot(x,y,28,"#0a1829da")+bracket(x-28,y-26,56,52,6,dive?diveColor:spinColor)+aircraft(x,y,76,pitch);
}
// The animated marker and the static graph use the same quadratic curves.
const curve=([a,b,c])=>`M216 ${a}Q277 ${b} 338 ${c}`;
function airspeed(id,trend,c){
  const compare=id==="dev"||id==="dive";
  const other=states[id==="dev"?"dive":"dev"][8];
  return group(grid(216,91,122,62,5,3)+
    path("M212 97L216 91L220 97M216 91V153H341L336 149M341 153L336 157",steel,1.2)+
    (compare?
      `<g stroke-dasharray="4 3">${path(curve(other),id==="dev"?diveColor:spinColor,1.6)}</g>`+
      label(223,106,"Spiral",diveColor,"start",13)+label(334,135,"Spin",spinColor,"end",13):"")+
    path(curve(trend),c,2.6)+label(338,172,"Time",dim,"end",13),0,-15);
}

const compareNote="In the developed spin, the airplane rotates with the wings stalled and indicated airspeed (IAS) stays low and steady. In the spiral dive, the wings are flying and airspeed rises rapidly.";
function pairDiagram(){
  return ["dev","dive"].map((id,i)=>{
    const x=i*180,c=i?diveColor:spinColor;
    return group(profile(id),x+21,25,0,.71)+
      label(x+90,18,i?"Spiral dive":"Developed spin",c,"middle",16)+
      label(x+90,224,states[id][2],ink,"middle",15)+
      label(x+90,245,"IAS · "+states[id][3],c,"middle",14);
  }).join("")+line(180,0,180,254,edge);
}

// Illustrative left turn, as in the overshoot example. The path and
// attitude use one clock. Enlarge the airplane and compress the descent
// to make the stalled wings and changing bank legible at phone sizes.
function orbit(turns,radius,y,pitch,bank,stalled="both"){
  const a=360*turns;
  return {x:radius*Math.sin(rad(a)),y,z:radius*Math.cos(rad(a)),yaw:-a,pitch,bank,stalled};
}
export function spinPose(id,t){
  const q=t*t;
  if(id==="entry"){
    const drop=Math.max(0,2*t-1)**2;
    return {x:-50+149*t-53*q,y:13-25*t*drop,z:15-28*q,
      yaw:-3-53*q,pitch:9+6*t-24*drop,bank:-7-26*drop,stalled:t>=.5?"left":null};
  }
  if(id==="inc")return orbit(.25*t+.95*q,34-10*t,91-48*t-133*q,-9-24*t,-33+9*t);
  if(id==="dev")return orbit(2.25*t,24,94-188*t,-33,-24);
  if(id==="dive")return orbit(1.19*(.65*t+.35*q),49,83-40*t-134*q,-14-29*t,-47-26*t,null);

  // Rotation decays, then the pullout bends the path toward level flight.
  const turn=Math.max(0,1-t/.3),exit=Math.max(0,(t-.3)/.7);
  const pose=orbit(-.32*turn*turn,24,81-204*t+71*exit**2,
    -55+22*turn+57*exit,-24*Math.max(0,1-2*t),t>=.28?null:"both");
  pose.x+=89*exit*exit-25;
  return pose;
}

function scene(ctx,id,{az,el,t},pair){
  const dive=id==="dive",color=dive?diveColor:spinColor;
  const x=pair?(dive?270:90):114,mid=pair?111:125;
  const scale=pair ? .66 : 1,pose=spinPose(id,t);
  // Follow part of the descent so the airplane stays clear of the labels.
  const [u,v]=projector(az,el,scale,0,0)(pose.x,pose.y,pose.z);
  const p=projector(az,el,scale,x-u*.08,mid-v*(pair ? .68 : .46));
  const mark=(v)=>p(v.x,v.y,v.z);
  ctx.save();
  ctx.beginPath();
  ctx.rect(pair?x-88:0,pair?43:0,pair?176:227,pair?138:250);
  ctx.clip();
  ctx.lineCap=ctx.lineJoin="round";
  if(id==="dev"||id==="inc"||dive){
    ctx.beginPath();
    ctx.moveTo(...p(0,121,0));
    ctx.lineTo(...p(0,-121,0));
    ctx.setLineDash([3,5]);
    ctx.strokeStyle="#7c9dba87";
    ctx.lineWidth=1;
    ctx.stroke();
  }
  // A solid trace records the part flown. Dashes show the remaining path.
  for(const flown of [false,true]){
    const a=flown?0:t,b=flown?t:1;
    ctx.beginPath();
    ctx.moveTo(...mark(spinPose(id,a)));
    const count=Math.ceil(96*(b-a));
    for(let i=1;i<=count;i++)ctx.lineTo(...mark(spinPose(id,a+(b-a)*i/count)));
    ctx.setLineDash(flown?[]:[3,5]);
    if(flown){
      ctx.lineWidth=8*scale;
      ctx.strokeStyle=color+"36";
      ctx.stroke();
    }
    ctx.lineWidth=flown?2.2:1.5;
    ctx.strokeStyle=flown?color:color+"95";
    ctx.stroke();
  }
  ctx.setLineDash([]);
  skyhawk(ctx,p,{...pose,scale:id==="entry"||id==="rec"?3.05:3.45,prop:1440*t,
    accent:pose.stalled?null:"wing"});
  ctx.restore();
  return pose.stalled;
}

function text(ctx,x,y,str,size=14,color=ink){
  ctx.fillStyle=color;
  ctx.font=`600 ${size}px system-ui,sans-serif`;
  ctx.textAlign="center";
  ctx.fillText(str,x,y);
}

function chart(ctx,id,t,x,y,h,pair){
  const color=id==="dive"?diveColor:spinColor;
  const trend=(key,u)=>{
    const [a,b,c]=states[key][8],v=1-u;
    return [x-61+122*u,y+h*((a*v*v+2*b*v*u+c*u*u)-91)/62];
  };
  function trace(key,end,c,width){
    ctx.beginPath();
    ctx.moveTo(...trend(key,0));
    for(let i=1;i<=32;i++)ctx.lineTo(...trend(key,end*i/32));
    ctx.lineWidth=width;
    ctx.strokeStyle=c;
    ctx.stroke();
  }
  ctx.save();
  ctx.strokeStyle="#6289af6b";
  ctx.lineWidth=.85;
  ctx.beginPath();
  for(let i=0;i<=2;i++){
    ctx.moveTo(x-61,y+i*h/2);
    ctx.lineTo(x+61,y+i*h/2);
  }
  ctx.stroke();
  if(!pair&&(id==="dev"||id==="dive")){
    ctx.setLineDash([4,3]);
    trace(id==="dev"?"dive":"dev",1,id==="dev"?diveColor:spinColor,1.5);
    ctx.setLineDash([]);
    text(ctx,x-33,y+13,"Spiral",12,diveColor);
    text(ctx,x+40,y+h-16,"Spin",12,spinColor);
  }
  trace(id,1,color+"80",1.9);
  trace(id,t,color,2.6);
  ctx.beginPath();
  ctx.arc(...trend(id,t),4,0,Math.PI*2);
  ctx.fillStyle=color;
  ctx.fill();
  ctx.strokeStyle=ink;
  ctx.lineWidth=1;
  ctx.stroke();
  ctx.restore();
}

function render(ctx,id,camera){
  const pair=id==="compare",x=294;
  ctx.save();
  ctx.fillStyle="#0a1829ad";
  if(!pair)ctx.fillRect(228,0,132,250);
  ctx.fillStyle=edge;
  ctx.fillRect(pair?179.5:227,0,1,250);
  for(const key of pair?["dev","dive"]:[id]){
    const [title,desc,,speed]=states[key],color=key==="dive"?diveColor:spinColor;
    const stalled=scene(ctx,key,camera,pair);
    const wing=stalled==="left"?"Left wing stalls":stalled?"Stalled":"Unstalled";
    if(pair){
      const mid=key==="dive"?270:90;
      text(ctx,mid,19,key==="dive"?title:"Developed spin",16,color);
      text(ctx,mid,38,wing,14,stalled?spinColor:flying);
      chart(ctx,key,camera.t,mid,186,32,true);
      text(ctx,mid,239,"IAS · "+speed,14,color);
    }else{
      text(ctx,x,23,title,16,color);
      text(ctx,x,44,desc,13);
      text(ctx,x,75,"Airspeed (IAS)",13,dim);
      chart(ctx,key,camera.t,x,87,58,false);
      text(ctx,x,166,speed,15,color);
      text(ctx,x,203,"Wing condition",13,dim);
      text(ctx,x,225,wing,14,stalled?spinColor:flying);
    }
  }
  ctx.restore();
}

export function mount(host,opts={}){
  const F=frame(host,{cls:"principle spin-path capin",heading:true,corners:{tl:"Spin or spiral?",tr:"AFH 5"}});
  const plot=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  const options=Object.entries(states).map(([k,v])=>[k,v[0]]);
  options.push(["compare","Compare"]);
  const view=chips(F.ctrl,options,opts.draft?.state?.phase||opts.phase||"entry",()=>{
    draw();
    showPlayback(F.stage);
  },{label:"Spin phases and spiral comparison"});
  const V=flightView(F,{diagram:plot,views:[["Quarter",112,49],["Side",90,4],["Above",180,89]],
    duration:7,loop:true,start:.575,render:(ctx,camera)=>render(ctx,view.value,camera)});
  let last=view.value;
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const id=view.value,pair=id==="compare";
    const [title,desc,wing,speed,note,,,,trend]=pair?["Spin or spiral?",,,,compareNote]:states[id];
    const c=id==="dive"?diveColor:spinColor;
    plot.innerHTML=pair?pairDiagram():profile(id)+line(195,0,195,254,edge)+
      label(278,22,title,c,"middle",16)+label(278,43,desc,ink,"middle",14)+
      label(278,65,"Indicated speed",dim,"middle",13)+airspeed(id,trend,c)+
      label(278,178,speed,c,"middle",15)+
      line(212,191,343,191,edge)+label(278,211,"Wing",dim,"middle",13)+label(278,235,wing,ink,"middle",15);
    const alt=pair?compareNote:`${title}. ${desc}. Wing condition — ${wing}. Typical indicated speed — ${speed}.${id==="dive"||id==="dev"?" The graph compares a steady low speed in a developed spin with a rapid increase in a spiral dive.":""}`;
    plot.setAttribute("aria-label",alt);
    F.explain(`<b>${title}</b><p>${note}</p><p class="assumptions">Aircraft enlarged. Paths and speeds are illustrative. Act at the first sign of trouble. Never wait to see the next phase.</p>`);
    if(id!==last)V.restart();
    last=id;
    V.draw(alt);
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={phase:view.value};F.destroy();}};
}
