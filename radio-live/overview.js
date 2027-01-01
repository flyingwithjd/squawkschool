import {libertyLinks,metroLanes,strips} from "./fields.js?v=54a36a9c61";
// Compact field reference while looking at one small part of the chart.
// The inset uses the same projection and contact list as the main view.
// Dragging freezes its frame until release, so the viewport never runs
// away from the pointer as a far-away aircraft flies out of the area.
import {airspaceRing,aspect,toScreen,toWorld} from "./map-camera.js?v=54a36a9c61";
import {box,line,dot,clamp} from "./aerodrome.js?v=54a36a9c61";

function bounds(f,contacts,cam,W,H){
  let l=-f.end-135,r=f.end+135,t=Math.min(f.down,f.ramp.v)-65,b=Math.max(f.down,f.center)+65;
  if(f.liberty){t=Math.min(t,f.liberty[1].center-30);b=Math.max(b,f.liberty[0].center+30);}
  if(f.secondary){l=-477;t=Math.min(t,f.secondary.top-15);b=f.secondary.bottom+32;}
  for(const p of [...contacts.map(a=>f.mapPoint(a.p)),cam]){
    l=Math.min(l,p.u);r=Math.max(r,p.u);t=Math.min(t,p.v);b=Math.max(b,p.v);
  }
  const k=Math.min((W-24)/(r-l),(H-21)/(b-t)/aspect);
  return {u:(l+r)/2,v:(t+b)/2,k};
}
export function overview(button,frame,move,fit){
  const canvas=button.querySelector("canvas");
  const c=canvas.getContext("2d");
  const controller=new AbortController();
  let pointer=null,cam,W=0,H=0,css=0;
  const on=(type,fn)=>button.addEventListener(type,fn,{signal:controller.signal});
  function locate(e){
    const r=canvas.getBoundingClientRect();
    const x=clamp(e.clientX-r.left,0,W),y=clamp(e.clientY-r.top,0,H);
    move(toWorld(cam,W,H,x,y));
  }
  on("pointerdown",e=>{
    if(e.button!==0||pointer!==null||!cam)return;
    e.preventDefault();
    pointer=e.pointerId;
    button.setPointerCapture(pointer);
    locate(e);
  });
  on("pointermove",e=>{if(e.pointerId===pointer)locate(e);});
  for(const type of ["pointerup","pointercancel","lostpointercapture"])on(type,e=>{
    if(e.pointerId===pointer)pointer=null;
  });
  on("click",e=>{if(!e.detail)fit();});
  function paint(main,contacts,talker,tracked,width,height,ratio){
    if(button.hidden||!button.offsetWidth)return;
    if(canvas.clientWidth!==W||canvas.clientHeight!==H||ratio!==css){
      W=canvas.clientWidth;H=canvas.clientHeight;css=ratio;
      canvas.width=Math.round(W*css);canvas.height=Math.round(H*css);
      cam=null;
    }
    if(!W||!H)return;
    if(!cam||pointer===null)cam=bounds(frame,contacts,main,W,H);
    c.setTransform(css,0,0,css,0,0);
    c.clearRect(0,0,W,H);
    const xy=pt=>toScreen(cam,W,H,pt);
    const uv=(u,v)=>xy({u,v});
    const f=frame;
    const [left,y]=uv(-f.end,f.center),[right]=uv(f.end,f.center);
    const [,lane]=uv(0,f.lane);
    for(let i=1;i<5;i++){
      line(c,[[W*i/5,0],[W*i/5,H]],"#1c3546",.65);
      line(c,[[0,H*i/5],[W,H*i/5]],"#1c3546",.65);
    }
    airspaceRing(c,f,xy,W,H,true);
    const edge=f.liberty?uv(0,f.liberty[1].center)[1]:lane;
    box(c,left-3,edge-4,right-left+6,y-edge+8,"#234042",2);
    if(f.secondary){
      for(const [,x,y,u,v] of metroLanes)line(c,[uv(x,y),uv(u,v)],"#c39d50",.88);
      // The dashed centerline belongs to the selected strip, including
      // either vertical parallel when the wind swings to 050 or 230.
      for(const {id,opposite,axis,at,start,end} of strips){
        const path=axis==="u"?[uv(at,start),uv(at,end)]:[uv(start,at),uv(end,at)];
        const active=id===f.active||opposite===f.active;
        line(c,path,active?"#bbcad5":"#8297a8",Math.max(active?2.5:1.65,cam.k*(axis==="u"?14:17)));
        if(active)line(c,path,"#f5fbff",.95,[3,3]);
      }
    }else if(f.liberty){
      for(const strip of f.liberty){
        const active=strip.ends.includes(f.active);
        line(c,[uv(libertyLinks[0],strip.lane),uv(libertyLinks.at(-1),strip.lane)],"#c39d50",.85);
        for(const x of libertyLinks)line(c,[uv(x,strip.lane),uv(x,strip.center)],"#c39d50",.75);
        const path=[uv(-f.end,strip.center),uv(f.end,strip.center)];
        line(c,path,active?"#bbcad5":"#8297a8",Math.max(active?2.5:1.65,cam.k*17));
        if(active)line(c,path,"#f5fbff",.95,[3,3]);
      }
    }else{
      line(c,[[left,y],[left,lane],[right,lane],[right,y]],"#c39d50",1);
      line(c,[[left,y],[right,y]],"#99acb9",Math.max(2.2,cam.k*17));
      line(c,[[left+1,y],[right-1,y]],"#e5eff8",.8,[3,3]);
    }
    const [x0,y0]=xy(main);
    const widthPx=Math.max(8,width*cam.k/main.k),heightPx=Math.max(6,height*cam.k/main.k);
    const x=x0-widthPx/2,top=y0-heightPx/2;
    box(c,x,top,widthPx,heightPx,"#8dd7ff22");
    c.lineWidth=1.15;c.strokeStyle="#a8dfff";c.strokeRect(x,top,widthPx,heightPx);
    for(const a of contacts){
      const [x,y]=xy(f.mapPoint(a.p));
      const own=a.id==="own",active=a.id===talker;
      const color=own?"#ffbd58":active?"#80efc3":"#a0d9fe";
      if(a===tracked)dot(c,x,y,6,null,color,1);
      if(a.p.ft<5){dot(c,x,y,own?3.45:2.55,color,"#08131f",1);continue;}
      c.save();c.translate(x,y);c.rotate((a.hdg-f.angle)*Math.PI/180);
      c.beginPath();c.moveTo(0,-5);c.lineTo(-3.75,3.8);c.lineTo(0,2.2);c.lineTo(3.75,3.8);
      c.closePath();c.fillStyle=color;c.strokeStyle="#08131f";c.stroke();c.fill();c.restore();
    }
  }
  return {paint,destroy(){controller.abort();button.hidden=true;}};
}
