import {terminalEnds} from "./airline-paths.js?v=6800e5bb3c";
import {drawMetro,metroPlan,junctionBoard,drawClearance,taxiLabels,stripLabels,terminalStands,runwayBounds} from "./metro-chart.js?v=6800e5bb3c";
import {maneuverLayer} from "./pilot-map.js?v=6800e5bb3c";
import {overview} from "./overview.js?v=6800e5bb3c";
import {airspaceRing,camera,keepInView,transition,aspect,limits,transform,fitTraffic,trackingZoom,toScreen} from "./map-camera.js?v=6800e5bb3c";
import {edgeContacts,paintEdge,pickContact,cross} from "./map-contacts.js?v=6800e5bb3c";
import {mapInput} from "./map-input.js?v=6800e5bb3c";
import {terrain} from "./terrain.js?v=6800e5bb3c";
import {surfacePlan,drawAirport,box,line,ink,clamp,dot,TAU} from "./aerodrome.js?v=6800e5bb3c";
import {plane,beacon} from "./aircraft.js?v=6800e5bb3c";
import {radioAircraft} from "../radio/js/callsign.js?v=6800e5bb3c";

const amber="#ffbd58",green="#7aebbf",sky="#9edbff",dark="#0e1a26";
const round=n=>Math.round(n);
const feet=n=>Math.round(n/10)*10;
const angle=(a,w)=>(a.hdg-w.chartFrame.angle)*Math.PI/180;
function compass(c,w,width,compact){
  const x=width-(compact?23:31),y=compact?24:32,r=compact?15:19;
  dot(c,x,y,r,"#0b1724c9","#7896a45c",1);
  c.save();c.translate(x,y);c.rotate(-w.chartFrame.angle*Math.PI/180);
  c.beginPath();c.moveTo(0,-.6*r);c.lineTo(r*.27,r*.43);c.lineTo(0,r*.24);c.lineTo(-.27*r,.43*r);c.closePath();
  c.fillStyle="#d7eaf1";c.fill();
  c.restore();
  ink(c,"N",x+r*.38,y-r*.34,compact?8.7:10.5,"#c4dbe9");
}
// Give aircraft and ground signage first choice of label positions.
function labelRing(c,ring,{W,H,avoid},compact){
  if(!ring||ring.rx<56)return;
  const {x,y,rx,ry,top}=ring;
  const short=compact||rx<125;
  const text=short?"CLASS D":"CLASS D · SFC–"+top.toLocaleString("en-US")+"′";
  const size=short?10:11;
  c.font='500 '+size+'px "IBM Plex Mono",monospace';
  const w=Math.ceil(c.measureText(text).width)+14,h=size+8;
  for(const part of [4,12,6,2,10,14,8,0,5,3,11,13]){
    const t=part*Math.PI/8,px=x+rx*Math.cos(t),py=y+ry*Math.sin(t);
    const b={x:px-w/2,y:py-h/2,w,h};
    if(b.x<6||b.x+w>W-6||b.y<6||b.y+h>H-6||avoid.some(o=>cross(b,o,4)))continue;
    box(c,b.x,b.y,w,h,"#0c1b2cf7",4);
    ink(c,text,px,py+.3,size,"#8bc1ff");
    avoid.push(b);
    break;
  }
}
// Calibrate the map against the same nautical mile used by every call.
// Let contacts, markings and the surface-area label take precedence.
function distanceScale(c,{W,H,avoid},pixels,compact){
  const max=compact?68:91;
  const nm=[10,5,2,1,.5,.25,.1].find(n=>n*pixels<=max);
  if(!nm||nm*pixels<26||H<170)return;
  const length=nm*pixels;
  const w=Math.max(60,length+12),h=27;
  const b={x:W<560?W-w-10:12,y:H-h-10,w,h};
  if(avoid.some(o=>cross(b,o,4)))return;
  const x=b.x+w/2,y=b.y+20;
  box(c,b.x,b.y,w,h,"#0c1824c9",4);
  ink(c,nm+" NM",x,b.y+9,compact?10:11,"#bdd0e1");
  line(c,[[x-length/2,y-4],[x-length/2,y],[x+length/2,y],[x+length/2,y-4]],"#a2b8c9",1.3);
}
function tag(c,b,owner,live,compact){
  const color=owner?amber:live?green:sky;
  const {x,y,w,h,str}=b;
  box(c,x,y,w,h,owner?"#2b251cfa":live?"#0a2f2af5":"#0b1a29ee",4);
  c.beginPath();c.roundRect(x+.5,y+.5,w-1,h-1,4);
  c.strokeStyle=color+(live?"d8":"85");c.lineWidth=1;c.stroke();
  ink(c,str,x+w/2,y+h/2+.1,compact?10.5:12.2,color);
}
// A clear text box can still draw its leader through a runway label.
// Clip the short segment against the other signs/contacts before
// accepting a position. Prefer an unobstructed alternative when one fits.
function crossesInk({x,y,r},b,ink){
  const dx=clamp(x,b.x,b.x+b.w)-x,dy=clamp(y,b.y,b.y+b.h)-y;
  const d=Math.hypot(dx,dy);
  if(d<r+5)return false;
  for(const q of ink){
    const u=q.x-x,v=q.y-y;
    if(u<=0&&u+q.w>=0&&v<=0&&v+q.h>=0)continue;
    if(!dx&&(u>0||u+q.w<0)||!dy&&(v>0||v+q.h<0))continue;
    const t0=Math.max(r/d,dx?(u+(dx<0?q.w:0))/dx:0,dy?(v+(dy<0?q.h:0))/dy:0);
    const t1=Math.min(1,dx?(u+(dx<0?0:q.w))/dx:1,dy?(v+(dy<0?0:q.h))/dy:1);
    if(t1>t0+.001)return true;
  }
  return false;
}
function pickLabel(c,marker,str,layout,compact){
  if(!str)return;
  const {x,y,r}=marker,{W,H,avoid}=layout;
  c.font='500 '+(compact?10.5:12.2)+'px "IBM Plex Mono",monospace';
  const w=Math.ceil(c.measureText(str).width)+(compact?12:16),h=compact?19:22;
  const d=r+(compact?5:9);
  const candidates=[[x-w-d,y-h/2],[x+d,y-h/2],[x-w/2,y-d-h],[x-w/2,y+d],
    [x+d*.72,y-h-d*.7],[x-w-d*.72,y-h-d*.7],[x-w-d*.86,y+d*.68],[x+d*.82,y+d*.72]];
  // A label may slide along a screen edge, or sit on the far side
  // of two closely spaced symbols with a leader line to the right one.
  if(marker.live||marker.own||marker.focus||str===marker.a.actor.tail){
    for(const offset of [-.8,-.2,-.5]){
      const left=clamp(x+w*offset,7,W-7-w);
      candidates.push([left,y-d-1-h],[left,y+d+1],[left,y-d-2*h-4],[left,y+d+h+4]);
    }
  }
  if(marker.own||marker.live||marker.focus){
    for(const gap of [d+15,d+31]){
      for(const b of [y-h/2,y-h-5,y+5]){
        candidates.push([x-w-gap,b],[x+gap,b]);
      }
      candidates.push([x-w/2,y-h-gap],[x-w/2,y+gap]);
    }
  }
  if(layout.apron&&marker.a.p.ft<10&&(marker.own||str===marker.a.actor.tail)){
    // A narrow infield can fit the aircraft but not its tag. Try the
    // open side of the airport, retaining a leader to the actual point.
    const [left,right]=layout.apron;
    const outward=[left-6-w,left-12-w*2,right+6,right+12+w];
    if(x>(left+right)/2)outward.unshift(...outward.splice(2));
    for(const dx of outward)for(const dy of [0,-1,1,-2,2,-3,3])
      candidates.push([dx,y-h/2+dy*(h+5)]);
  }
  if(!marker.own)candidates.unshift(...candidates.splice(2,2));
  const previous=layout.preferred.get(marker.a?.id);
  const order=candidates.map((_,i)=>i);
  if(previous>0&&previous<order.length)order.unshift(...order.splice(previous,1));
  let obstructed;
  for(const index of order){
    const [a,b]=candidates[index];
    const l={x:round(a),y:round(b),w,h,str};
    if(l.x<5||l.x+w>W-5||l.y<6||l.y+h>H-5||avoid.some(o=>cross(l,o,2)))continue;
    if(crossesInk(marker,l,layout.ink)){obstructed??=l;continue;}
    if(marker.a)layout.preferred.set(marker.a.id,index);
    return l;
  }
  // A crossing can occupy both axes through the airplane. Search
  // beyond the hold signs for the student, the traffic ahead and
  // closely spaced contacts. Use short IDs to preserve runway paint.
  if(marker.own||(marker.runwayTraffic||marker.close)&&str===marker.a.actor.tail){
    for(let reach=34;reach<=132;reach+=10)for(let i=0;i<16;i++){
      const t=i*Math.PI/8;
      const l={x:round(x-w/2+reach*Math.cos(t)),y:round(y-h/2+reach*Math.sin(t)),w,h,str};
      if(l.x<5||l.x+w>W-5||l.y<6||l.y+h>H-5||avoid.some(o=>cross(l,o,2)))continue;
      if(!crossesInk(marker,l,layout.ink))return l;
      obstructed??=l;
    }
  }
  return obstructed;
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

export function createChart(canvas,flight,{onView=()=>{},inset,controls=[],enabled=()=>false,onPilot=()=>{}}={}){
  const w=flight.world,p=surfacePlan(w),c=canvas.getContext("2d",{alpha:false});
  // Different surveyed runway lengths give slightly different map
  // units per NM. Keep the boundary identical to the controller's.
  const chart={...w.chartFrame,nm:w.frame.nm},locate=w.frame.toChart;
  if(p.secondary)metroPlan(p);
  const base=document.createElement("canvas");
  const bg=base.getContext("2d",{alpha:false});
  const model=radioAircraft(flight.config).model;
  let W=0,H=0,dpr=0,cam=null,baseKey="",boxes=[],view="",hidden=false;
  const ownTrack=[],preferred=new Map();
  if(w.passengers){
    p.gates=terminalEnds(w.field);
    if(p.secondary)p.buildings=p.buildings.map(b=>b.x===190&&b.y===-137?{...b,y:-168}:b);
  }
  const contacts=()=>flight.monitoring?[...flight.traffic.values()]:[...flight.traffic.values(),w.own];
  let tween=null,tracked=null,manual=null,scale=null,hits=[],redraw=0,toolRects=null;
  const mini=inset?overview(inset,chart,point=>{
    if(!cam)return;
    updateView("manual");
    tween=null;
    manual=cam={...point,k:cam.k};
    invalidate();
  },()=>setView("traffic")):null;
  if(inset)controls=[...controls,inset];
  const home=()=>flight.monitoring?"pattern":"follow";
  const center=()=>({x:W/2,y:H/2});
  function target(all){
    if(view==="manual")return manual;
    if(view==="traffic")return fitTraffic(chart,W,H,all);
    if(tracked)return {...locate(tracked.p),k:scale??trackingZoom(tracked,W,H)};
    if(view==="follow"&&scale!=null)return {...locate(w.own.p),k:scale};
    return camera(flight,view,W,H);
  }
  function updateView(next,a=null,ended=null){
    if(next===view&&tracked===a)return;
    view=next;tracked=a;scale=null;
    toolRects=null;preferred.clear();
    onView(view,a,ended);
  }
  function setView(next,a=null){
    if(a&&a!==w.own&&flight.traffic.get(a.id)!==a)return;
    if(a===w.own||next==="follow"&&flight.monitoring){next=home();a=null;}
    const from=cam&&view?{...cam}:null;
    updateView(next,a);
    manual=null;scale=null;
    if(!from||flat.matches){reset();return;}
    tween={from,start:performance.now(),duration:390};
    draw(0,true);
  }
  function invalidate(){
    if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;draw(0);});
  }
  function move(from,to,factor){
    if(!cam)return;
    const b=limits(W,H,contacts(),chart);
    const next=transform(cam,W,H,from,to,factor,b);
    if(next.k===cam.k&&to.x===from.x&&to.y===from.y)return;
    updateView("manual");
    tween=null;
    manual=cam=next;
    invalidate();
  }
  function zoom(factor){
    if(!cam)return;
    const b=limits(W,H,contacts(),chart);
    const from={...cam};
    if(tracked||view==="follow")scale=clamp((scale??cam.k)*factor,b.min,b.max);
    else {
      const next=transform(manual??cam,W,H,center(),center(),factor,b);
      updateView("manual");manual=next;
    }
    tween=flat.matches?null:{from,start:performance.now(),duration:160};
    invalidate();
  }
  const layer=maneuverLayer(flight,enabled,()=>{lastDraw=-1;invalidate();onPilot();},at=>fitRoute([at]));
  // Wide views are for orientation. Show plans and aircraft, without
  // stacking a bank of 30 tiny selectable stops over the airport.
  const wide=()=>view==="traffic"||view==="pattern"||view==="track"||cam?.k<.64;
  function fitRoute(points){
    const fit=layer.frame(points,W,H,tools(W<535||H<310));
    if(!fit)return;
    const from=cam&&{...cam};
    updateView("manual");manual=fit;
    tween=from&&!flat.matches?{from,start:performance.now(),duration:290}:null;
    invalidate();
  }
  const input=mapInput(canvas,{
    plan:(p,touch)=>layer.pick(cam,W,H,p,touch,wide()),hover:p=>layer.hover(p),
    move,zoom,track:a=>setView("track",a),pick:(pt,touch)=>layer.overPin(pt,touch)?null:pickContact(hits,pt,touch),
    home:()=>setView(home()),fit:()=>setView("traffic")
  });
  function tools(compact){
    if(!toolRects){
      const r=canvas.getBoundingClientRect();
      toolRects=controls.filter(e=>!e.hidden&&e.offsetWidth).map(e=>{
        const b=e.getBoundingClientRect();
        return {x:b.left-r.left-3,y:b.top-r.top-3,w:b.width+6,h:b.height+6};
      });
      const d=compact?44:57;
      toolRects.push({x:W-d,y:0,w:d,h:d});
    }
    return toolRects;
  }
  let lastDraw=-1,lastPos=null;
  const flat=matchMedia("(prefers-reduced-motion: reduce)");
  const resize=new ResizeObserver(()=>{toolRects=null;if(!hidden)draw(0,true);});
  for(const el of [canvas,...controls])resize.observe(el);
  function size(){
    const W1=canvas.clientWidth,H1=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2.5);
    if(!H1||!W1)return false;
    if(W1!==W||H1!==H||dpr!==ratio){
      if(W!==W1||Math.abs(H1-H)>110)cam=null;
      toolRects=null;
      W=W1;H=H1;dpr=ratio;
      base.width=canvas.width=round(W*dpr);base.height=canvas.height=round(H*dpr);
      baseKey="";
    }
    return true;
  }
  function snapshot(){
    const a=w.own;
    if(a.p.ft<5){if(a.phase==="ramp"||a.phase==="hold"){ownTrack.length=0;lastPos=null;}return;}
    if(flight.monitoring||!a.track)return;
    // Store a useful distance of history at any airport scale.
    if(lastPos&&Math.hypot(lastPos.u-a.p.u,lastPos.v-a.p.v)<.015*w.frame.nm)return;
    lastPos={...a.p};ownTrack.push(lastPos);
    if(ownTrack.length>600)ownTrack.shift();
  }
  function draw(dt=0,force=false){
    if(hidden||!size())return;
    const all=contacts();
    if(tracked&&!all.includes(tracked)){
      const ended=tracked;
      updateView(home(),null,ended);
      tween=flat.matches||!cam?null:{from:{...cam},start:performance.now(),duration:420};
      cam=null;
    }
    const goal=target(all);
    if(tween){
      const progress=flat.matches?1:(performance.now()-tween.start)/tween.duration;
      if(progress>=1){cam={...goal};tween=null;}
      else cam=transition(tween.from,goal,W,H,progress);
    }else if(!cam||flat.matches||view==="manual"||view==="track")cam={...goal};
    else for(const key of ["k","u","v"]){
      const f=Math.abs(goal.k-cam.k)>.06?3.4:5.6;
      cam[key]+=(goal[key]-cam[key])*(1-Math.exp(-dt*f));
      if(Math.abs(goal[key]-cam[key])<.002)cam[key]=goal[key];
    }
    const compact=W<535||H<310;
    if(mini){
      const {u,v,k}=cam,ky=k*aspect;
      const show=(view==="manual"||view==="track"||view==="follow"&&k>1.8)
        &&(k>fitTraffic(chart,W,H,all).k*1.09||Math.abs(u)*k>W*.36||Math.abs(v-chart.center)*ky>H*.44);
      if(inset.hidden===show){inset.hidden=!show;toolRects=null;}
    }
    const movedTools=!toolRects,obstacles=tools(compact);
    const subject=tracked||(!flight.monitoring&&(view==="follow"||view==="pattern")&&w.own);
    if(subject&&!tween)cam=keepInView(cam,W,H,locate(subject.p),obstacles,compact?19:25);
    const {u,v,k}=cam,ky=k*aspect;
    const project=pt=>toScreen(cam,W,H,pt);
    const airbornePoint=p=>project(locate(p));
    const exit=["rollout","clear","parking"].includes(w.own.phase)?
      p.secondary?w.field.ops.off:Math.round(locate(w.frame.exit).u):0;
    const board=p.secondary&&!flight.monitoring&&k>1.04?junctionBoard(w):null;
    const key=[round(u*k*2),round(v*ky*2),round(k*1000),exit,board?.key].join("/");
    if(!force&&!movedTools&&key===baseKey&&lastDraw===w.now)return;
    lastDraw=w.now;
    if(key!==baseKey||force||movedTools){
      baseKey=key;
      bg.setTransform(dpr*k,0,0,dpr*ky,dpr*(W/2-u*k),dpr*(H/2-v*ky));
      const bounds={u:u-W/2/k,v:v-H/2/ky,width:W/k,height:H/ky};
      terrain(bg,p,bounds,k);
      const near=p.secondary?bounds.u<351&&bounds.u+bounds.width>-497&&bounds.v<152&&bounds.v+bounds.height>-540:bounds.u<p.half+66&&bounds.u+bounds.width>-p.half-66&&bounds.v<p.y+(p.upper?60:36)&&bounds.v+bounds.height>(p.upper?p.upper.y-38:p.ramp.y-55);
      if(near){
        const controls=obstacles.map(b=>[bounds.u+b.x/k,bounds.v+b.y/ky,b.w/k,b.h/ky]);
        boxes=p.secondary?drawMetro(bg,p,k,exit,board,controls):drawAirport(bg,p,k,exit,{controls});
      }else boxes=[];
      bg.setTransform(dpr,0,0,dpr,0,0);
      if(near&&k>1){
        if(p.secondary){
          for(const [u,v,angle] of terminalStands){
            const [x,y]=project({u,v});
            if(p.gates&&v===-313&&u>230)continue;
            const parked=p.gates?(u===185?"b738":"regional"):"sf50";
            plane(bg,x,y,angle,k*(parked==="b738"?23:parked==="regional"?18:14.25),{park:true,model:parked});
          }
          for(const u of [-458,-394,-362,-40,8,54,106]){
            const [x,y]=project({u,v:u<-300?-480:-432});
            plane(bg,x,y,Math.PI,k*(u<-300?8.1:11),{park:true,model:u<-300?"pa28":"c172"});
          }
        }
        const rows=p.upper?[p.ramp.y+2,p.upper.mirror-p.ramp.y-2]:[p.ramp.y-8];
        for(const v of rows)for(const offset of p.secondary?[1]:[-1,1]){
          const [x,y]=project({u:p.lead+offset*(p.upper?29:24),v});
          const heading=p.upper&&v<rows[0]?0:Math.PI;
          plane(bg,x,y,heading+(offset<0?.08:-.08),k*8,{park:true,model:offset<0?"pa28":"c172"});
        }
      }
      const fade=bg.createRadialGradient(W*.49,H*.5,Math.min(H,W)*.18,W*.49,H*.5,Math.hypot(W,H)*.55);
      fade.addColorStop(0,"#050b1100");fade.addColorStop(.72,"#050b1109");fade.addColorStop(1,"#03091148");
      box(bg,0,0,W,H,fade);
    }
    c.setTransform(1,0,0,1,0,0);c.drawImage(base,0,0);
    c.setTransform(dpr,0,0,dpr,0,0);
    const ring=airspaceRing(c,chart,project,W,H);
    layer.paint(c,cam,W,H,obstacles,wide());
    const diagram=view==="field";
    if(p.secondary&&!flight.monitoring&&!w.pilot)drawClearance(c,w,airbornePoint,k,diagram);
    const avoid=boxes.map(([x,y,width,height,mandatory])=>{
      const [a,b]=project({u:x,v:y});
      return {x:a,y:b,w:width*k,h:height*ky,mandatory};
    });
    // Edge contacts may cover paint on a crowded phone, never a runway ID.
    const layout={avoid,W,H,preferred,tools:[...obstacles,...avoid.filter(b=>b.mandatory)]};
    avoid.push(...obstacles);
    hits=[];
    for(const v of p.upper?[p.y,p.upper.y]:[p.y]){
      for(const sign of [-1,1]){
        const [x,y]=project({u:sign*(p.half-17),v});
        avoid.push({x:x-18*k,y:y-.51*p.width*ky,w:36*k,h:p.width*ky});
      }
      if(k<.5){
        const [left,y]=project({u:-p.half,v});
        avoid.push({x:left-2,y:y-p.width*ky/2-2,w:2*p.half*k+4,h:p.width*ky+4});
      }
    }
    const current=w.air.active;
    const talker=current?.who?.id||current?.target;
    const markers=[],outside=[];
    const zoom=k>1.78;
    const positions=all.map(a=>{
      const [x,y]=airbornePoint(a.p);
      return {a,x,y};
    });
    for(const {a,x,y} of positions){
      const own=a===w.own;
      const live=a.id===talker||w.radar?.target===a&&!!w.radar?.past;
      const focus=a===tracked;
      const size=own?(compact?27:37):compact?18:24;
      const spanAtScale=zoom?clamp(k*(own?10.25:8.83),size,112):size*clamp(.68+k*.54,.68,1);
      const atBar=["hold","ready","clear","atStrip","junction"].includes(a.phase);
      // The field view can put both a lined-up aircraft and one just
      // behind the hold bars in a 25 px space. Keep the silhouettes
      // separate and let the halo identify ownship at chart scale.
      // Keep taxiing wings inside the verge at intermediate phone zoom.
      // A sign stays put even as an aircraft passes alongside it.
      const surface=a.p.ft<2;
      let span=atBar?Math.min(spanAtScale,Math.max(own?16:12,13*k)):
        surface?Math.min(spanAtScale,Math.max(own?18:13,14*k)):spanAtScale;
      // On the airport diagram two occupied ramps can be only a few
      // pixels apart. Share the available space, including the radio
      // halo, without moving either aircraft or reducing the tap area.
      if(a.actor?.airline){
        const big=a.actor.model==="b738";
        const floor=(big?1.59:1.33)*size;
        span=zoom?clamp(k*(big?28.5:19.8),surface?floor*.78:floor,big?182:144):
          floor*clamp(.68+k*.55,.68,1);
        if(["jetHold","jetClear"].includes(a.phase))span=Math.min(span,Math.max(12,k*(big?30:22)));
      }
      const hit=Math.max(9,span*.61);
      let gap=Infinity,room=Infinity;
      if(surface)for(const b of positions){
        if(b.a===a||b.a.p.ft>=2)continue;
        const d=Math.hypot(x-b.x,y-b.y);
        gap=Math.min(gap,d);
        room=Math.min(room,d*(own?.53:b.a===w.own?.43:.48));
      }
      // Reserve the full pulse where it fits. At close quarters the
      // speaker keeps its steady ring or a colored position dot.
      const pin=gap<13,close=room<span*.61*1.42+1;
      if(!pin)span=Math.min(span,(room-1)/.61);
      const r=pin?Math.min(own?5:4.5,room):span*.61,pad=Math.min(12,r*.63);
      const visible=x>=pad&&x<=W-pad&&y>=pad&&y<=H-pad&&
        !obstacles.some(b=>cross(b,{x:x-pad,y:y-pad,w:2*pad,h:2*pad}));
      const opacity=a.phase==="leaving"?.45+.38*clamp(a.remaining/7,0,1):1;
      const runwayTraffic=w.own.phase==="hold"&&(a.id===w.runway||a.id===w.slot||
        a===w.stripTraffic&&a.gate.parallel);
      const m={a,x,y,span,r,pin,close,live,own,focus,opacity,runwayTraffic,heading:angle(a,w)};
      if(!visible){outside.push(m);continue;}
      if(!own&&a.p.ft>2)trail(c,[...a.trail.slice(-10),a.p],airbornePoint,live?green:sky,false);
      markers.push(m);
      hits.push({a,x,y,r:hit});
      const rect={x:x-r,y:y-r,w:r*2,h:r*2};
      avoid.push(rect);layout.tools.push(rect);
    }
    // Paint tracks below runway and taxi labels, including an
    // overhead crossing of a parallel runway's direction tag.
    snapshot();
    if(!flight.monitoring&&w.own.p.ft>=2)trail(c,[...ownTrack,w.own.p],airbornePoint,amber,true);
    // Anchor the active end before allocating movable edge tags.
    const assigned=w.surfaceRoute?.assignedRunway;
    const labels=assigned&&assigned!==p.active?{...p,active:assigned}:p;
    stripLabels(c,layout,project,k,compact,cross,labels,diagram);
    const edge=edgeContacts(outside,layout,compact);
    avoid.push(...edge);
    if(p.secondary)taxiLabels(c,layout,project,k,cross,diagram);
    for(const m of markers.sort((a,b)=>a.a.p.ft-b.a.p.ft||Number(a.own)-Number(b.own))){
      const {a,x,y,span,r,own,live,heading}=m;
      c.globalAlpha=m.opacity;
      if(m.pin){
        const stroke=Math.min(1,r*.35);
        dot(c,x,y,Math.max(.75,r-stroke*.5),own?amber:live?green:sky,"#08131f",stroke);
        continue;
      }
      const type=own?model:a.actor.model;
      const airborne=a.p.ft>=6;
      const offset=airborne?clamp(a.p.ft*.019,4,H*.095):span*.044;
      if(airborne){
        line(c,[[x,y+span*.26],[x+offset*.46,y+offset]],"#b0d4dc54",1,[2.4,2.5]);
      }
      c.save();c.globalAlpha=airborne?.35:.65;
      plane(c,x+offset*.46,y+offset,heading,span,{model:type,shadow:true});c.restore();
      if(own||live||m.focus){
        const color=own?amber:live?green:sky;
        const g=c.createRadialGradient(x,y,0,x,y,r*1.36);
        g.addColorStop(0,color+"55");g.addColorStop(1,color+"00");
        dot(c,x,y,r*1.36,g);
        beacon(c,x,y,r,color,flat.matches||m.close?0:w.now,own);
      }
      plane(c,x,y,heading,span,{model:type,own,speaking:live,bank:a.bank});
    }
    c.globalAlpha=1;
    layout.ink=avoid.slice();
    if(p.secondary&&k>=.17){
      const strips=runwayBounds(p,project);
      avoid.push(...strips);
      if(k<.5)layout.apron=[strips[0].x,strips[0].x+strips[0].w];
    }
    for(const m of markers.sort((a,b)=>Number(b.own)-Number(a.own)||Number(b.focus)-Number(a.focus)||Number(b.live)-Number(a.live))){
      const {a,x,y,r,own,live}=m;
      const high=a.p.ft>=10;
      const name=own?"YOU":(compact||k<.32)&&!m.focus&&!live?a.actor.airline?(a.actor.model==="regional"?"CAS":"CST")+a.actor.tail:a.actor.tail||a.actor.call:a.actor.call;
      const low=own||zoom?"":"  GND";
      const alt=high?"  "+feet(a.p.ft).toLocaleString("en-US")+"′":low;
      let b=pickLabel(c,m,name+alt,layout,compact);
      // Ownship has no traffic actor. When the long label doesn't fit
      // alongside another plane, fall back to YOU rather than a tail.
      if(!b&&high&&!own)b=pickLabel(c,m,(a.actor.tail||"TFC")+alt,layout,compact);
      if(!b)b=pickLabel(c,m,own?name:a.actor.tail||name,layout,compact);
      if(!b)continue;
      avoid.push(b);layout.ink.push(b);hits.push({...b,a});
      const endX=clamp(x,b.x,b.x+b.w),endY=clamp(y,b.y,b.y+b.h);
      const dist=Math.hypot(endX-x,endY-y);
      const factor=Math.min(1,r/Math.max(1,dist));
      line(c,[[x+(endX-x)*factor,y+(endY-y)*factor],[endX,endY]],(own?amber:live?green:sky)+"b4",1.12);
      c.globalAlpha=m.opacity;
      tag(c,b,own,live,compact);
      c.globalAlpha=1;
    }
    for(const b of edge){c.globalAlpha=b.m.opacity;paintEdge(c,b,compact);hits.push(b);}
    c.globalAlpha=1;
    labelRing(c,ring,layout,compact);
    if(k<.8)distanceScale(c,layout,k*w.frame.nm,compact);
    layer.paintLabel(c,W,H);
    compass(c,w,W,compact);
    mini?.paint(cam,all,talker,tracked,W,H,dpr);
  }
  function reset(){baseKey="";cam=tween=null;draw(0,true);}
  draw(0,true);
  document.fonts.ready.then(()=>{if(!hidden)draw(0,true);});
  return {draw,reset,setView,zoom,fitRoute,get wide(){return wide();},get moving(){return !!tween;},get view(){return view;},get tracked(){return tracked;},
    track:a=>setView("track",a),home:()=>setView(home()),
    destroy(){hidden=true;cancelAnimationFrame(redraw);resize.disconnect();input();mini?.destroy();base.width=base.height=1;}};
}
