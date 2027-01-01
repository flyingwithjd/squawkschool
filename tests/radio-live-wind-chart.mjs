// Exercise the same camera, paint and sign placement used by the live
// chart. Geometry checks can run offline without playing a transmission.
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {ends,dispatch} from "../radio-live/runways.js";
import {airportById,libertyEnds,runwayHolds,secondary,taxiGrid} from "../radio-live/fields.js";
import {drawAirport,surfacePlan} from "../radio-live/aerodrome.js";
import {drawMetro,metroPlan,stripLabels,junctionBoard} from "../radio-live/metro-chart.js";
import {airspaceRing,aspect,camera,fitTraffic,keepInView,limits,toScreen,toWorld} from "../radio-live/map-camera.js";
import {cross} from "../radio-live/map-contacts.js";

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+" vs "+b);
const sizes=[[298,138],[320,162],[298,205],[368,218],[368,219],[368,239],[448,280],[610,138],[610,250],[832,463],[1056,520]];
const noop=()=>{};
function canvas(W,H,cam){
  const m={a:cam.k,d:cam.k*aspect,e:W/2-cam.u*cam.k,f:H/2-cam.v*cam.k*aspect};
  return {canvas:{width:W,height:H},getTransform:()=>m,createLinearGradient:()=>({addColorStop:noop}),
    globalAlpha:1,save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,beginPath:noop,closePath:noop,fill:noop,
    stroke:noop,arc:noop,arcTo:noop,ellipse:noop,roundRect:noop,fillRect:noop,strokeRect:noop,setLineDash:noop,
    moveTo:noop,lineTo:noop,quadraticCurveTo:noop,bezierCurveTo:noop,
    text:[],fillText(text,x,y){this.text.push({text,x,y,color:this.fillStyle,opacity:this.globalAlpha});}};
}
function controls(W,H){
  const small=W<535||H<310,d=small?44:57;
  // Touch targets are taller than their desktop counterparts. Use
  // the full 39 px controls plus borders and the map's clear margin.
  const gap=small?4:10;
  return [{x:gap,y:gap,w:small?144:170,h:47},{x:W-d,y:0,w:d,h:d},{x:W<560?gap:W-gap-88,y:H-gap-47,w:88,h:47}];
}
function paintChecks(p){
  const {designationHeight,designationStart,half}=p;
  assert.ok(designationHeight>6&&designationStart>0);
  const first=designationStart+designationHeight*p.endIds[0].height/60;
  assert.ok(first<Math.min(...p.connectors.map(t=>p.half-Math.abs(t.x))),"Number on the taxi lead-in");
  for(const [offset,start,,length] of p.paint){
    assert.ok(length>0);
    const near=Math.min(start,2*half-start-length);
    if(!offset)assert.ok(near>first,"Centerline over a runway number");
    else if(near<designationStart)assert.ok(near+length<designationStart,"Threshold over a runway number");
  }
}
function fieldCheck(flight,p,W,H){
  const {world:w}=flight,cam=camera(flight,"field",W,H),{k}=cam;
  const project=q=>toScreen(cam,W,H,q);
  const compact=W<535||H<310,c=canvas(W,H,cam);
  const tools=controls(W,H),avoid=[...tools];
  const [x,y]=project(w.frame.toChart(w.own.p));
  avoid.push({x:x-10,y:y-10,w:20,h:20});
  if(p.secondary)for(const [u,v,width,height] of drawMetro(c,p,k,0)){
    const [x,y]=project({u,v});
    avoid.push({x,y,w:width*k,h:height*k*aspect});
  }
  for(const v of p.upper?[p.y,p.upper.y]:[p.y])for(const side of [-1,1]){
    const [x,y]=project({u:side*(p.half-17),v});
    avoid.push({x:x-18*k,y:y-.51*p.width*k*aspect,w:36*k,h:p.width*k*aspect});
  }
  stripLabels(c,{W,H,avoid,tools:[...tools]},project,k,compact,cross,p,true);
  const label=c.text.find(b=>b.text===p.active&&b.color==="#201903");
  assert.ok(label,"Missing active runway "+p.active+" on "+W+"x"+H);
  if(p.upper){
    const [,ty]=project(w.frame.toChart({u:w.frame.end,v:w.frame.center}));
    assert.ok(Math.abs(label.y-ty)<(p.y-p.upper.y)*k*aspect/2,"Tag drifted to the other Liberty strip");
    const fit=fitTraffic(w.chartFrame,W,H,[]);
    for(const strip of [p,p.upper])for(const sign of [-1,1]){
      const q={u:sign*p.half,v:strip.y};
      const [tx,ty]=project(q);
      assert.ok(!tools.some(b=>cross(b,{x:tx-4,y:ty-5,w:8,h:10})),"Controls cover a Liberty threshold at "+W+"x"+H);
      const [x,y]=toScreen(fit,W,H,q);
      assert.ok(x>8&&x<W-8&&y>8&&y<H-8,"Fit crops a Liberty threshold");
    }
  }
  if(p.secondary){
    const [tx,ty]=project(w.frame.toChart({u:w.frame.end,v:w.frame.center}));
    if(w.field.ops.heading%180===50){
      assert.ok(Math.abs(label.x-5-tx)<(secondary.east-secondary.u)*k/2,"Tag drifted to the other vertical strip");
    }else assert.ok(Math.abs(label.y-ty)<(p.y-secondary.parallel)*k*aspect/2,"Tag drifted to the other horizontal strip");
  }
  const traffic=[{p:{u:11000,v:37}},{p:{u:-11000,v:-30}},{p:{u:0,v:11000}},{p:{u:0,v:-11000}}];
  const fit=fitTraffic(w.chartFrame,W,H,traffic);
  const {radius}=limits(W,H,traffic,w.chartFrame);
  for(const a of traffic){
    const q=w.frame.toChart(a.p),[x,y]=toScreen(fit,W,H,q);
    assert.ok(Math.max(Math.abs(q.u),Math.abs(q.v))+170<=radius);
    assert.ok(x>8&&x<W-8&&y>8&&y<H-8);
    assert.ok(!tools.some(b=>cross(b,{x:x-5,y:y-5,w:10,h:10})));
  }
}
function boundaryCheck(w){
  const f=w.frame,chart={...w.chartFrame,nm:f.nm};
  const center=chart.deltaCenter,W=720,H=380,cam={...center,k:.1};
  if(w.field.metro){close(center.u,0);close(center.v,-137.5);}
  if(f.liberty){close(center.u,0);close(center.v,-168);}
  close(f.range(f.fromChart(center)),0);
  const ring=airspaceRing(canvas(W,H,cam),chart,q=>toScreen(cam,W,H,q),W,H);
  for(let i=0;i<16;i++){
    const t=i*Math.PI/8;
    const q=toWorld(cam,W,H,ring.x+ring.rx*Math.cos(t),ring.y+ring.ry*Math.sin(t));
    close(f.range(f.fromChart(q)),f.delta.radius);
  }
}
// A plane flown toward a corner should remain an aircraft in Follow,
// even near the toolbar or the zoom buttons.
for(const [W,H] of sizes){
  const tools=controls(W,H),cam={u:40,v:-520,k:.132};
  if(W>=670&&H>=365)tools.push({x:10,y:H-106,w:156,h:98});
  if(W<560&&H>=428)tools.push({x:W-116,y:H-76,w:113,h:72});
  for(const x of [-10,10,60,125,W/2,W-25,W+40])for(const y of [-50,27,45,H/2,H-35,H+20]){
    const p=toWorld(cam,W,H,x,y);
    const safe=keepInView(cam,W,H,p,tools,W<535||H<310?19:25);
    close(safe.k,cam.k);
    const [u,v]=toScreen(safe,W,H,p);
    assert.ok(u>=12&&u<=W-12&&v>=12&&v<=H-12);
    assert.ok(!tools.some(b=>cross(b,{x:u-12,y:v-12,w:24,h:24})));
  }
}
let cases=0,metro,liberty;
for(const [field,options] of Object.entries(ends))for(const {rw,heading:wind} of options){
  const seed=Array.from({length:32},(_,i)=>i).find(seed=>dispatch(airportById(field),{seed,wind}).rw===rw);
  assert.ok(seed!==undefined);
  const flight=new Flight({field,wind,seed,mission:"departure"}),w=flight.world,f=w.frame;
  assert.equal(w.field.rw,rw);
  const p=surfacePlan(w);
  // The hanging end of the windsock points downwind on a fixed map.
  close((p.wind+w.chartFrame.angle+90-w.weather.windDir+720)%360,180);
  if(p.secondary){metroPlan(p);metro={p,w};}
  for(const strip of p.secondary?[p,...p.pair,p.parallelStrip]:p.upper?[p,p.upper]:[p])paintChecks(strip);
  for(const [W,H] of sizes)fieldCheck(flight,p,W,H);
  if(w.field.tower)boundaryCheck(w);
  const [hold,line,exit]=[f.hold,f.line,f.exit].map(f.toChart);
  const angle=(f.hdg-w.chartFrame.angle)*Math.PI/180;
  assert.ok((line.u-hold.u)*Math.sin(angle)-(line.v-hold.v)*Math.cos(angle)>5);
  if(p.secondary){
    for(const [position,twy] of [[hold,w.field.ops.entry],[exit,w.field.ops.off]]){
      const dist=Math.min(...runwayHolds.filter(b=>b.twy===twy).map(b=>Math.hypot(position.u-b.u,position.v-b.v)));
      assert.ok(dist>=9&&dist<=14,"Aircraft symbol on a holding position "+rw+" "+twy);
    }
  }
  if(field==="KSQM"){
    liberty=p;
    const strip=[p,p.upper].find(s=>s.r.ends.includes(rw)),ops=w.field.ops;
    const reverse=wind===140,alpha=strip===p.upper;
    assert.equal(ops.via,strip.parallel);
    assert.equal(ops.via,alpha?"A":"B");
    assert.equal(w.field.side,rw.endsWith("L")?"left":"right");
    assert.equal(ops.hand,alpha===reverse?"right":"left");
    close(line.v,strip.y);
    close(f.toChart(f.turn).v,strip.rail);
    assert.ok(alpha?w.chartFrame.down<p.upper.y:w.chartFrame.down>p.y,"Pattern over adjacent runway");
    assert.equal(w.airport.runways.length,2);
    assert.ok(w.airport.runways.every(r=>r.footWidth===100&&r.footLength===4800));
    for(const [pos,twy] of [[hold,ops.entry],[exit,ops.off]]){
      const mark=strip.connectors.find(t=>t.id===twy);
      close(pos.u,mark.x);close((mark.y-pos.v)*(alpha?-1:1),12);
      assert.ok(mark.rw.includes(rw));
    }
    const other=libertyEnds[w.field.parallel.rw];
    for(const [i,q] of f.bayPath.entries()){
      const b=f.toChart(q);
      close(b.u,other.bayPath[i].u);close(b.v+other.bayPath[i].v,-336);
      assert.ok(b.v>p.upper.rail-1&&b.v<p.rail+1);
    }
    const gate=f.toChart(f.visitorPark[1]),end=f.toChart(f.visitorPark.at(-1));
    close(gate.u,exit.u+(reverse?-24:24));
    const path=reverse?p.reciprocal.drive:p.rampIn;
    assert.ok(path.some(([x,y])=>Math.abs(x-gate.u)<1&&y<p.rail-4));
    close(path.at(-1)[0],end.u);close(alpha?-336-path.at(-1)[1]:path.at(-1)[1],end.v);
  }
  cases++;
}
const {p,w}=metro,g=taxiGrid;
function faces(u,v,heading){
  w.own.p=w.frame.fromChart({u,v});w.own.hdg=heading;w.own.phase="junction";
  return junctionBoard(w).faces;
}
assert.deepEqual(faces(g.A,g.C-16,230),[["dir","C","left"],["loc","A"]]);
assert.deepEqual(faces(g.A,g.C+16,50),[["loc","A"],["dir","C","right"]]);
assert.deepEqual(faces(g.K-16,g.C,140),[["loc","C"],["dir","K","both"]]);
// Approach every marked crossing from each paved side. The red face
// must survive nearby signs, aprons and map controls, including Whiskey.
let holds=0;
for(const [W,H] of sizes)for(const {u,v,horizontal,side,rwy,twy} of runwayHolds){
  const k=Math.min(W/179,H/(aspect*142));
  const cam={u:u+(horizontal?side*12:0),v:v+(horizontal?0:side*12),k};
  const c=canvas(W,H,cam),m=c.getTransform();
  const tools=controls(W,H).map(b=>[(b.x-m.e)/m.a,(b.y-m.f)/m.d,b.w/m.a,b.h/m.d]);
  drawMetro(c,p,k,0,null,tools);
  // The overhead map reads across the painted 14/32 thresholds.
  // Leave the airport's cockpit-oriented sign data unchanged.
  const displayed=!horizontal&&rwy.includes("-")?
    (rwy.includes("14R")?"14R-32L":"14L-32R"):rwy;
  assert.ok(c.text.some(s=>s.color==="#fffaf5"&&s.text===displayed&&s.opacity>=.75&&Math.hypot(s.x-u,s.y-v)<35),
    "Missing runway sign on "+twy+" at "+displayed+" "+W+"x"+H);
  holds++;
}
for(const [W,H] of sizes)for(const strip of [liberty,liberty.upper])for(const t of strip.connectors){
  // The hold camera centers the line-up turn, between the stopped
  // airplane and the runway. This keeps the red sign below the toolbar.
  const k=Math.min(W/137,H/(aspect*110));
  const cam={u:t.x-Math.sign(t.x)*6,v:(t.y+12*t.side+strip.y)/2,k};
  const c=canvas(W,H,cam),m=c.getTransform();
  const tools=controls(W,H).map(b=>[(b.x-m.e)/m.a,(b.y-m.f)/m.d,b.w/m.a,b.h/m.d]);
  drawAirport(c,liberty,k,0,{controls:tools});
  assert.ok(c.text.some(s=>s.color==="#fffaf5"&&s.text===t.rw&&s.opacity>=.75&&Math.hypot(s.x-t.x,s.y-t.y)<36),
    "Missing Liberty runway sign on "+t.id+" at "+t.rw+" "+W+"x"+H);
  holds++;
}
console.log({runwayEnds:cases,airportViews:cases*sizes.length,holdSignChecks:holds});
