import {terrain} from "./terrain.js?v=33d76644fd";
import {surfacePlan,drawAirport,box,line,ink,clamp,dot,TAU} from "./aerodrome.js?v=33d76644fd";
import {plane,beacon} from "./aircraft.js?v=33d76644fd";
import {radioAircraft} from "../radio/js/callsign.js?v=33d76644fd";

const amber="#ffbd58",green="#7aebbf",sky="#9edbff",dark="#0e1a26";
const round=n=>Math.round(n);
const cross=(a,b,pad=0)=>a.x<b.x+b.w+pad&&a.y<b.y+b.h+pad&&a.x+a.w+pad>b.x&&a.y+a.h+pad>b.y;
const feet=n=>Math.round(n/10)*10;
const angle=(a,w)=>(a.hdg-w.frame.angle)*Math.PI/180;
const eased=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const between=(a,b,t)=>({u:a.u+(b.u-a.u)*t,v:a.v+(b.v-a.v)*t,k:a.k+(b.k-a.k)*t});
const onPavement=new Set(["taxi","ramp","mike","foxtrot","parking","parked","clear","lined","entering","hold","ready","runup","joining","braking","stopped"]);
function camera(flight,view,width,height){
  const w=flight.world,f=w.frame,a=w.own;
  const sy=.90;
  const field={u:0,v:f.center-45,k:Math.min(width/(2*f.end+80),height/260)};
  const overview=()=>{
    const d=f.down-f.center;
    let u1=-f.end-154,u2=f.end+154,v1=Math.min(f.center,f.down,f.lane)-88,v2=Math.max(f.center,f.down)+89;
    if(flight.monitoring){u1-=55;u2+=55;}
    else if(a.p.ft>1||!onPavement.has(a.phase)){
      u1=Math.min(u1,a.p.u-100);u2=Math.max(u2,a.p.u+100);
      v1=Math.min(v1,a.p.v-90);v2=Math.max(v2,a.p.v+90);
    }
    if(w.entry?.overhead&&["crossing","teardrop","outside","entry","downwind"].includes(a.phase)&&w.laps<=1){
      const turn=f.side*875;
      u1=Math.min(-596,u1);u2=Math.max(f.end+100,u2);
      v1=Math.min(v1,turn);v2=Math.max(v2,turn);
    }
    const k=Math.min((width-28)/(u2-u1),(height-14)/(v2-v1)/sy);
    return {u:(u1+u2)/2,v:(v1+v2)/2+(d<0?0:3),k};
  };
  if(view==="pattern"||flight.monitoring&&view!=="field")return overview();
  if(view==="field")return field;
  const detail=Math.min(width/125,height/(sy*89));
  const {u,v}=a.p;
  const short={u:f.hold.u-16,v:f.center-24,k:detail};
  if(["hold","entering","lined"].includes(a.phase))return short;
  if(["ramp","parked"].includes(a.phase)){
    return {u:f.ramp.u+10,v:(f.ramp.v+f.lane)/2-6,k:Math.min(width/155,height/(sy*115))};
  }
  const pad={u:f.ramp.u+10,v:(f.ramp.v+f.lane)/2-6,k:Math.min(width/155,height/(sy*115))};
  const ground={u:u+13,v:clamp(v+9,f.ramp.v+13,f.center-20),k:Math.min(width/167,height/(sy*119))};
  if(["taxi","mike","foxtrot"].includes(a.phase)){
    if(v<f.lane-3)return between(pad,ground,eased((v-f.ramp.v)/(f.lane-f.ramp.v)));
    return between(ground,short,eased((u-f.hold.u+72)/71));
  }
  const exit={...ground,u:f.exit.u-9,v:f.center-28};
  if(a.phase==="clear")return exit;
  if(a.phase==="parking")return between(exit,pad,eased(a.age/(a.age+a.remaining||1)));
  // Pull back in proportion to progress along the runway. A phase-based
  // camera jump can otherwise make a forward roll *look* like a reversal.
  if(a.phase==="rolling"&&a.track?.pace==="accelerate"){
    const t=clamp((f.line.u-u)/(f.line.u+45),0,1);
    const wider=overview();
    return {u:short.u*(1-t),v:short.v*(1-t)+wider.v*t,
      k:1/((1-t)/short.k+t/wider.k)};
  }
  if(a.phase==="rollout")return between(overview(),exit,eased((f.touch-u+f.center-v)/(f.touch-f.exit.u+32)));
  return overview();
}
function compass(c,w,width,compact){
  const x=width-(compact?23:31),y=compact?24:32,r=compact?15:19;
  dot(c,x,y,r,"#0b1724c9","#7896a45c",1);
  c.save();c.translate(x,y);c.rotate(-w.frame.angle*Math.PI/180);
  c.beginPath();c.moveTo(0,-.6*r);c.lineTo(r*.27,r*.43);c.lineTo(0,r*.24);c.lineTo(-.27*r,.43*r);c.closePath();
  c.fillStyle="#d7eaf1";c.fill();
  c.restore();
  ink(c,"N",x+r*.38,y-r*.34,compact?8.7:10.5,"#c4dbe9");
}
function tag(c,b,owner,live,compact){
  const color=owner?amber:live?green:sky;
  const {x,y,w,h,str}=b;
  box(c,x,y,w,h,owner?"#2b251cfa":live?"#0a2f2af5":"#0b1a29ee",4);
  c.beginPath();c.roundRect(x+.5,y+.5,w-1,h-1,4);
  c.strokeStyle=color+(live?"d8":"85");c.lineWidth=1;c.stroke();
  ink(c,str,x+w/2,y+h/2+.1,compact?10.5:12.2,color);
}
function pickLabel(c,marker,str,layout,compact){
  const {x,y,r}=marker,{W,H,avoid}=layout;
  c.font='500 '+(compact?10.5:12.2)+'px "IBM Plex Mono",monospace';
  const w=Math.ceil(c.measureText(str).width)+(compact?12:16),h=compact?19:22;
  const d=r+(compact?5:9);
  const candidates=[[x-w-d,y-h/2],[x+d,y-h/2],[x-w/2,y-d-h],[x-w/2,y+d],
    [x+d*.72,y-h-d*.7],[x-w-d*.72,y-h-d*.7],[x-w-d*.86,y+d*.68],[x+d*.82,y+d*.72]];
  if(!marker.own)candidates.unshift(...candidates.splice(2,2));
  const previous=layout.preferred.get(marker.a?.id);
  const order=candidates.map((_,i)=>i);
  if(previous>0)order.unshift(...order.splice(previous,1));
  for(const index of order){
    const [a,b]=candidates[index];
    const l={x:round(a),y:round(b),w,h,str};
    if(l.x<5||l.x+w>W-5||l.y<6||l.y+h>H-5||avoid.some(o=>cross(l,o,2)))continue;
    if(marker.a)layout.preferred.set(marker.a.id,index);
    return l;
  }
}
// Charted tracks are actual past positions. Never draw a route across a
// hold line as a prediction. Separate the higher leg at a crossing.
function trail(c,samples,project,color,own){
  if(samples.length<2)return;
  c.save();c.lineCap="round";c.lineJoin="round";
  const sections=[];
  let section;
  for(const p of samples){
    const high=p.ft>1225;
    if(!section||section.high!==high){
      const prior=section?.pts.at(-1);
      section={high,pts:prior?[prior]:[]};
      sections.push(section);
    }
    section.pts.push(project(p));
  }
  for(const {pts,high} of sections.sort((a,b)=>Number(a.high)-Number(b.high))){
    if(pts.length<2)continue;
    const alpha=own?1:.68;
    if(own)line(c,pts,"#0f202d",high?6:4.6);
    c.globalAlpha=alpha;
    line(c,pts,own&&!high&&samples.some(p=>p.ft>1225)?sky:color,own?2.55:1.26,own?[]:[3,4]);
  }
  c.restore();
}

export function createChart(canvas,flight){
  const w=flight.world,p=surfacePlan(w),c=canvas.getContext("2d",{alpha:false});
  const base=document.createElement("canvas");
  const bg=base.getContext("2d",{alpha:false});
  const model=radioAircraft(flight.config).model;
  let W=0,H=0,dpr=0,cam=null,baseKey="",boxes=[],view="follow",hidden=false;
  const ownTrack=[],preferred=new Map();
  let lastDraw=-1,lastPos=null;
  const flat=matchMedia("(prefers-reduced-motion: reduce)");
  const resize=new ResizeObserver(()=>{if(!hidden)draw(0,true);});
  resize.observe(canvas);
  function size(){
    const W1=canvas.clientWidth,H1=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2.5);
    if(!H1||!W1)return false;
    if(W1!==W||H1!==H||dpr!==ratio){
      if(W!==W1||Math.abs(H1-H)>110)cam=null;
      W=W1;H=H1;dpr=ratio;
      base.width=canvas.width=round(W*dpr);base.height=canvas.height=round(H*dpr);
      baseKey="";
    }
    return true;
  }
  function snapshot(){
    const a=w.own;
    if(flight.monitoring||!a.track||a.p.ft<5)return;
    if(lastPos&&Math.hypot(lastPos.u-a.p.u,lastPos.v-a.p.v)<6)return;
    lastPos={...a.p};ownTrack.push(lastPos);
    if(ownTrack.length>330)ownTrack.shift();
  }
  function draw(dt=0,force=false){
    if(hidden||!size())return;
    const target=camera(flight,view,W,H);
    if(!cam||flat.matches)cam=target;
    else for(const key of ["k","u","v"]){
      const f=Math.abs(target.k-cam.k)>.06?3.4:5.6;
      cam[key]+=(target[key]-cam[key])*(1-Math.exp(-dt*f));
      if(Math.abs(target[key]-cam[key])<.002)cam[key]=target[key];
    }
    const {u,v,k}=cam,ky=k*.9;
    const compact=W<535||H<310;
    const project=pt=>[W/2+(pt.u-u)*k,H/2+(pt.v-v)*ky];
    const exit=["rollout","clear","parking"].includes(w.own.phase)?Math.round(w.frame.exit.u):0;
    const key=[round(u*k*2),round(v*ky*2),round(k*1000),exit].join("/");
    if(!force&&key===baseKey&&lastDraw===w.now)return;
    lastDraw=w.now;
    if(key!==baseKey||force){
      baseKey=key;
      bg.setTransform(dpr*k,0,0,dpr*ky,dpr*(W/2-u*k),dpr*(H/2-v*ky));
      const bounds={u:u-W/2/k,v:v-H/2/ky,width:W/k,height:H/ky};
      terrain(bg,p,bounds,k);
      boxes=drawAirport(bg,p,k,exit);
      bg.setTransform(dpr,0,0,dpr,0,0);
      if(k>1){
        for(const offset of [-1,1]){
          const [x,y]=project({u:p.lead+offset*24,v:p.ramp.y-8});
          plane(bg,x,y,Math.PI+(offset<0?.08:-.08),k*8,{park:true,model:offset<0?"pa28":"c172"});
        }
      }
      const fade=bg.createRadialGradient(W*.49,H*.5,Math.min(H,W)*.18,W*.49,H*.5,Math.hypot(W,H)*.55);
      fade.addColorStop(0,"#050b1100");fade.addColorStop(.72,"#050b1109");fade.addColorStop(1,"#03091148");
      box(bg,0,0,W,H,fade);
    }
    c.setTransform(1,0,0,1,0,0);c.drawImage(base,0,0);
    c.setTransform(dpr,0,0,dpr,0,0);
    const avoid=boxes.map(([x,y,width,height])=>{
      const [a,b]=project({u:x,v:y});
      return {x:a,y:b,w:width*k,h:height*ky};
    });
    avoid.push({x:W-62,y:0,w:62,h:61},{x:0,y:0,w:compact?105:132,h:50});
    const layout={avoid,W,H,preferred};
    for(const sign of [-1,1]){
      const [x,y]=project({u:sign*(p.half-17),v:p.y});
      avoid.push({x:x-18*k,y:y-.51*p.width*ky,w:36*k,h:p.width*ky});
    }
    const all=[...w.planes.values()];
    if(!flight.monitoring)all.push(w.own);
    const current=w.air.active;
    const talker=current?.who?.id||current?.target;
    const markers=[],outside=[];
    const zoom=k>1.78;
    for(const a of all){
      const own=a===w.own;
      const [x,y]=project(a.p);
      const live=a.id===talker;
      const span=zoom?clamp(k*(own?10.25:8.83),own?25:20,112):own?(compact?27:37):compact?18:24;
      const r=span*.61;
      const visible=x>=r*.68&&x<=W-r*.68&&y>=r*.68&&y<=H-r*.68;
      const m={a,x,y,span,r,live,own,heading:angle(a,w),visible};
      if(!visible){
        if(live||own||(!zoom&&["final","base","overhead","downwind"].includes(a.phase)))outside.push(m);
        continue;
      }
      if(!own&&a.p.ft>2)trail(c,[...a.trail.slice(-10),a.p],project,live?green:sky,false);
      markers.push(m);
      avoid.push({x:x-r,y:y-r,w:r*2,h:r*2});
    }
    snapshot();
    if(!flight.monitoring&&w.own.p.ft>=2)trail(c,[...ownTrack,w.own.p],project,amber,true);
    for(const m of markers.sort((a,b)=>a.a.p.ft-b.a.p.ft||Number(a.own)-Number(b.own))){
      const {a,x,y,span,r,own,live,heading}=m;
      const type=own?model:a.actor.model;
      const airborne=a.p.ft>=6;
      const offset=airborne?clamp(a.p.ft*.019,4,H*.095):span*.044;
      if(airborne){
        line(c,[[x,y+span*.26],[x+offset*.46,y+offset]],"#b0d4dc54",1,[2.4,2.5]);
      }
      c.save();c.globalAlpha=airborne?.35:.65;
      plane(c,x+offset*.46,y+offset,heading,span,{model:type,shadow:true});c.restore();
      if(own||live){
        const color=own?amber:green;
        const g=c.createRadialGradient(x,y,0,x,y,r*1.36);
        g.addColorStop(0,color+"55");g.addColorStop(1,color+"00");
        dot(c,x,y,r*1.36,g);
        beacon(c,x,y,r,color,flat.matches?0:w.now,own);
      }
      plane(c,x,y,heading,span,{model:type,own,speaking:live,bank:a.bank});
    }
    for(const m of markers.sort((a,b)=>Number(b.own)-Number(a.own)||Number(b.live)-Number(a.live))){
      const {a,x,y,r,own,live}=m;
      const high=a.p.ft>=10;
      const name=own?"YOU":a.actor.call;
      const low=own||zoom?"":"  GND";
      const alt=high?"  "+feet(a.p.ft).toLocaleString("en-US")+"′":low;
      let b=pickLabel(c,m,name+alt,layout,compact);
      if(!b)b=pickLabel(c,m,own?name:a.actor.tail,layout,compact);
      if(!b)continue;
      avoid.push(b);
      const endX=clamp(x,b.x,b.x+b.w),endY=clamp(y,b.y,b.y+b.h);
      const dist=Math.hypot(endX-x,endY-y);
      const factor=Math.min(1,r/Math.max(1,dist));
      line(c,[[x+(endX-x)*factor,y+(endY-y)*factor],[endX,endY]],(own?amber:live?green:sky)+"b4",1.12);
      tag(c,b,own,live,compact);
    }
    for(const m of outside.sort((a,b)=>Number(b.live)-Number(a.live))){
      const {a,x,y,own,live}=m;
      const dx=x-W/2,dy=y-H/2,rot=Math.atan2(dy,dx);
      const t=Math.min((W/2-14)/Math.abs(dx),(H/2-14)/Math.abs(dy));
      const xx=dx*t+W/2,yy=dy*t+H/2;
      const color=own?amber:live?green:sky;
      if(avoid.some(b=>cross(b,{x:xx-6,y:yy-6,w:12,h:12})))continue;
      c.save();c.translate(xx,yy);c.rotate(rot);
      line(c,[[-3,-4],[2,0],[-3,4]],color,2);c.restore();
      const b=pickLabel(c,{x:xx,y:yy,r:3,own},own?"YOU":a.actor.call,layout,compact);
      if(b){avoid.push(b);tag(c,b,own,live,compact);}
    }
    compass(c,w,W,compact);
  }
  function reset(){baseKey="";cam=null;draw(0,true);}
  draw(0,true);
  document.fonts.ready.then(()=>{if(!hidden)draw(0,true);});
  return {draw,reset,get view(){return view;},setView(next){view=next;reset();},
    destroy(){hidden=true;resize.disconnect();base.width=base.height=1;}};
}
