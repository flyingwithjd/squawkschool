// Capture the real board faces while following a pilot. Test against the
// entire airfield, not just the signs that the current crop happens to fit.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {surfacePlan,drawAirport} from "../radio-live/aerodrome.js";
import {drawMetro,metroPlan,junctionBoard} from "../radio-live/metro-chart.js";
import {aspect,camera,keepInView,toScreen} from "../radio-live/map-camera.js";
import {cross} from "../radio-live/map-contacts.js";

const noop=()=>{};
function boards(p,cam,W,H,tools=[],board=null){
  const {k,u,v}=cam,ky=k*aspect;
  const m={a:k,d:ky,e:W/2-u*k,f:H/2-v*ky};
  const controls=tools.map(b=>[(b.x-m.e)/k,(b.y-m.f)/ky,b.w/k,b.h/ky]);
  const faces=[];
  // Record the backing plate and its complete inscription in world units.
  const c=new Proxy({
    canvas:{width:W,height:H},globalAlpha:1,getTransform:()=>m,
    createLinearGradient:()=>({addColorStop:noop}),
    roundRect(x,y,w,h){
      if(this.fillStyle==="#071011")faces.push({x:x+w/2,y:y+h/2,w,h,alpha:this.globalAlpha,text:""});
    },
    fillText(t){
      if(["#ffda4c","#fffaf5","#141513"].includes(this.fillStyle)&&faces.length)
        faces.at(-1).text+=t;
    }
  },{get:(obj,key)=>obj[key]??noop});
  if(p.secondary)drawMetro(c,p,k,0,board,controls);
  else drawAirport(c,p,k,0,{controls});
  assert.equal(c.globalAlpha,1);
  return faces;
}
const key=b=>[b.x.toFixed(4),b.y.toFixed(4),b.text].join("/");
const full=(p,k)=>boards(p,{u:0,v:-190,k},8100,6500);
const sizes=[[368,218],[816,466]];
function edgeCheck(p,sign){
  const [W,H]=sizes[0],k=1.7;
  const left=sign.x-sign.w/2+sign.h*.085/1.16;
  for(const tool of [0,90]){
    const controls=tool?[{x:0,y:0,w:tool,h:H}]:[];
    const opacity=[];
    for(let x=-4;x<=14;x++){
      const cam={u:left+(W/2-tool-x)/k,v:sign.y,k};
      const current=boards(p,cam,W,H,controls);
      const nearby=current.filter(b=>b.text===sign.text&&Math.hypot(b.x-sign.x,b.y-sign.y)<35);
      assert.ok(nearby.every(b=>key(b)===key(sign)),"Sign jumped to another verge");
      opacity.push(nearby[0]?.alpha??0);
    }
    assert.equal(opacity[0],0);
    assert.equal(opacity.at(-1),1);
    assert.ok(opacity.every((a,i)=>!i||a>=opacity[i-1]&&a-opacity[i-1]<.5),"A sign popped at the map edge");
  }
}
let views=0,visible=0,approaches=0;
for(const [field,wind,seed] of [["KSQX",320,3],["KSQX",50,4],["KSQM",320,3],["KSQM",320,1],
    ["KSQM",140,3],["KSQM",140,1],["KSQT",300,2],["KSQA",60,1]]){
  const {flight,w,drive}=pilot({field,wind,seed,start:"ramp",mission:field==="KSQX"?"taxi":"free"});
  const p=surfacePlan(w);
  if(p.secondary)metroPlan(p);
  const expected=full(p,1.7);
  assert.ok(expected.length>=(p.secondary?100:5));
  edgeCheck(p,expected.find(b=>/\d/.test(b.text)));
  if(p.upper){
    const mandatory=expected.filter(b=>/\d/.test(b.text));
    assert.equal(mandatory.length,10);
    for(const strip of [p,p.upper]){
      const dir=strip.inverted?-1:1;
      for(const t of strip.connectors){
        const sign=mandatory.find(b=>b.text===t.id+t.rw);
        assert.ok(sign,"Missing runway ID at "+t.id);
        assert.ok(Math.abs(sign.y-t.y)<1e-6&&dir*(sign.x-t.x)>p.tw/2+sign.w/2);
        if(t.id===w.field.ops.entry){
          assert.equal(t.rw,w.field.rw);
          edgeCheck(p,sign);
        }
      }
    }
  }
  const anchors=expected.map(key).sort();
  for(const k of [1.1,1.54,1.56,1.8,1.96,2.4,3.2,4.8,6]){
    const current=full(p,k);
    assert.deepEqual(current.map(key).sort(),anchors,field+" at zoom "+k);
    if(k<1.6)assert.ok(current.some(b=>b.alpha>0&&b.alpha<1));
  }
  const tick=flight.tick.bind(flight);
  let last=-1;
  flight.tick=dt=>{
    tick(dt);
    if(w.own.phase!=="taxi"||w.now<last+.75)return;
    last=w.now;
    const board=p.secondary?junctionBoard(w):null;
    if(board?.strength>.85)approaches++;
    for(const [W,H] of sizes){
      const small=W<535;
      const tools=[{x:5,y:5,w:small?140:164,h:47},{x:W-46,y:0,w:46,h:46},
        {x:small?5:W-93,y:H-51,w:88,h:47}];
      const plan=camera(flight,"follow",W,H);
      const cam=keepInView(plan,W,H,w.frame.toChart(w.own.p),tools,small?19:25);
      const seen=boards(p,cam,W,H,tools,board);
      const shown=new Set(seen.filter(b=>b.alpha>.98).map(key));
      for(const b of expected){
        const [x,y]=toScreen(cam,W,H,{u:b.x,v:b.y});
        const w=b.w*cam.k,h=b.h*cam.k*aspect;
        // Fully clear of the bezel and any covering controls. Near the
        // bezel an entire sign fades out so a suffix cannot be clipped.
        if(Math.min(x,W-x)<w/2+12||Math.min(y,H-y)<h/2+12)continue;
        if(tools.some(o=>cross(o,{x:x-w/2,y:y-h/2,w,h},6)))continue;
        assert.ok(shown.has(key(b)),field+" moved or hid "+key(b)+" at "+last);
        visible++;
      }
      views++;
    }
  };
  drive(w=>w.own.phase==="hold");
}
assert.ok(views>300&&visible>1200&&approaches>10);
console.log({taxiViews:views,stationarySigns:visible,junctionApproaches:approaches});
