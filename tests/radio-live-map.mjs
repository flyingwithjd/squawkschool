// Geometry is independent of CSS pixels per point and the flight clock.
import assert from "node:assert/strict";
import {airspaceRing,toScreen,toWorld,fitTraffic,transform,limits} from "../radio-live/map-camera.js";
import {cross,edgeContacts,pickContact} from "../radio-live/map-contacts.js";
import {pilot} from "./radio-live-driver.mjs";

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,[a,b]);
// Project actual points on the simulated boundary even when the camera
// has panned and the map is vertically compressed. CTAFs have no ring.
{
  const f=pilot({field:"KSQM",mission:"transit",seed:100}).w.frame;
  const other=pilot({field:"KSQA",mission:"touch",seed:100}).w.frame;
  const cam={k:266/(4.5*f.nm),u:12,v:-30};
  const project=p=>toScreen(cam,640,440,p);
  const ctx={beginPath(){},ellipse(){},save(){},restore(){},setLineDash(){},stroke(){}};
  assert.equal(airspaceRing(ctx,other,project,640,440),undefined);
  const {x,y,rx,ry,top}=airspaceRing(ctx,f,project,640,440);
  assert.equal(top,2500);
  for(let i=0;i<36;i++){
    const t=i*Math.PI/18;
    const p=toWorld(cam,640,440,x+rx*Math.cos(t),y+ry*Math.sin(t));
    close(f.range(p),4.5);
  }
}
const sizes=[[296,138],[320,162],[368,218],[390,492],[470,236],[602,255],[820,440],[1090,768],[1740,1040]];
for(const [W,H] of sizes){
  const cam={u:-132,v:77,k:1.07};
  const bounds=limits(W,H,[]);
  for(const factor of [.1,.5,1.5,3,6,35]){
    for(const first of [{x:.3*W,y:.8*H},{x:.64*W,y:.52*H}]){
      const p=toWorld(cam,W,H,first.x,first.y);
      for(const end of [first,{x:first.x+36,y:first.y-23}]){
        const next=transform(cam,W,H,first,end,factor,{...bounds,radius:1e7});
        const [x,y]=toScreen(next,W,H,p);
        close(x,end.x);close(y,end.y);
        assert.ok(next.k>=bounds.min&&next.k<=bounds.max);
      }
    }
  }
}
const groups=new Map();
let points=0,seen=0,edges=0;
const s=pilot({field:"KSQM",mission:"vectors",seed:32},1);
for(let i=0;i<120;i++){
  s.advance(5);
  const {flight,w}=s,all=[...flight.traffic.values(),w.own];
  for(const [W,H] of sizes){
    const frame=fitTraffic(w.chartFrame,W,H,all);
    const compact=W<535||H<310;
    const tools=[{x:5,y:5,w:compact?149:175,h:compact?44:52},
      {x:W-49,y:0,w:49,h:51},{x:W<560?5:W-95,y:H-54,w:90,h:51}];
    for(const a of all){
      if(a===w.own)continue;
      const [x,y]=toScreen(frame,W,H,w.frame.toChart(a.p));
      assert.ok(x>8&&x<W-8&&y>8&&y<H-8);
      assert.ok(!tools.some(b=>cross(b,{x:x-6,y:y-6,w:12,h:12})),JSON.stringify([W,H,x,y]));
      points++;
    }
    if(i%6)continue;
    for(const side of [[-1,0],[0,1],[1,0],[0,-1],[1,-1],[-1,-1],[-1,1],[1,1]]){
      const layout={W,H,tools,avoid:[...tools]};
      const other=Array.from({length:8},(_,j)=>({
        a:{id:"visitor"+j,actor:{tail:j%2?"412M":"88B"},p:{ft:j*500}},
        own:j===0,live:j===1,x:W/2+side[0]*W*3+j*.1,y:H/2+side[1]*H*3
      }));
      const tags=edgeContacts(other,layout,compact);
      assert.equal(tags.length,other.length,JSON.stringify([W,H,side]));
      for(const tag of tags){
        assert.ok(!tools.some(t=>cross(t,tag)));
        assert.ok(!tags.some(t=>t!==tag&&cross(t,tag)));
        assert.equal(pickContact(tags,{x:tag.x+tag.w/2,y:tag.y+tag.h/2},true),tag.a);
        edges++;
      }
    }
  }
  for(const a of flight.traffic.values()){
    if(!groups.has(a))groups.set(a,{last:a.p,on:true});
    const prior=groups.get(a);
    if(a.phase==="leaving"){
      assert.ok(!w.planes.has(a.id));
      if(prior.on)seen++;
      prior.on=false;
      assert.ok(Math.hypot(a.p.u-prior.last.u,a.p.v-prior.last.v)<.95*w.frame.nm);
    }
    prior.last=a.p;
  }
}
assert.ok(seen>1);
const transit=[...groups.keys()].find(a=>a.id==="tr-bonanza");
assert.ok(transit&&groups.get(transit).on===false);
assert.ok(s.w.frame.range(transit.p)>10);
console.log({points,edges,departedTracks:seen});
