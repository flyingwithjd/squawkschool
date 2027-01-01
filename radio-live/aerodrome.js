// Runway-aligned cartography for the exercise fields. Use the actual
// taxiway stations and holding positions from the airport file. Widths
// are exaggerated, like the airplane symbols on a sectional diagram.
// FAA AIM 2-3 and AC 150/5340-1M (see also runway-markings.js).
import {drawGates} from "./airline-chart.js?v=ab3aa35168";
import {designator,runwayPlan,runwayPaint} from "../radio/js/runway-markings.js?v=ab3aa35168";

export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const TAU=Math.PI*2;
const yellow="#ffce58",white="#e3edf2",taxi="#354955";
export function line(c,points,col,width,dash=[]){
  c.beginPath();c.moveTo(...points[0]);
  for(const p of points.slice(1)){
    if(p.length===2)c.lineTo(...p);
    else if(p.length===4)c.quadraticCurveTo(...p);
    else c.bezierCurveTo(...p);
  }
  if(dash.length)c.setLineDash(dash);
  c.lineWidth=width;c.strokeStyle=col;c.stroke();
  if(dash.length)c.setLineDash([]);
}
export function box(c,x,y,width,height,color,r=0){
  c.fillStyle=color;
  if(!r){c.fillRect(x,y,width,height);return;}
  c.beginPath();c.roundRect(x,y,width,height,r);c.fill();
}
export function dot(c,x,y,r,fill,stroke,width=1){
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
export function ink(c,text,x,y,size,color,align="center",font='"IBM Plex Mono",monospace',weight=500){
  c.font=weight+" "+size+"px "+font;c.fillStyle=color;c.textAlign=align;c.textBaseline="middle";
  c.fillText(text,x,y);
}
// The chart deliberately enlarges runway numbers relative to pavement.
// Fit the stripes, letters and first dash together before painting. On
// short entries (Twin Star) the threshold needs to compress, while the
// doubled row on a parallel runway needs extra clear space after it.
export function runwayArt(r,half,width,entry){
  const profile=runwayPlan(r);
  const sx=half*2/profile.length,sy=width/profile.width;
  const endIds=r.ends.map((name,i)=>({name,...designator(name),sign:i?1:-1}));
  const rows=endIds[0].height/60;
  const room=entry-2,original=profile.designationStart*sx;
  const start=Math.min(original,room-Math.min(.5*room,.46*width*rows));
  const height=Math.min(.57*width,(room-start)/rows);
  const clear=start+rows*height+1.6;
  const paint=[];
  for(const [offset,pos,w,length] of runwayPaint(r,profile,{length:2*half,crossings:[]})){
    let a=pos*sx,b=(pos+length)*sx;
    if(!offset){
      a=Math.max(clear,a);b=Math.min(2*half-clear,b);
    }else if(pos+length<=profile.designationStart){
      a*=start/original;b*=start/original;
    }else if(pos>=profile.length-profile.designationStart){
      a=2*half-(2*half-a)*start/original;
      b=2*half-(2*half-b)*start/original;
    }
    if(b-a>length*sx*.25)paint.push([offset*sy,a,w*sy,b-a]);
  }
  return {profile,sx,sy,paint,endIds,designationStart:start,designationHeight:height};
}

// The registration, location panel, red runway sign and runway glyphs all
// come from the same field, including the different left/right patterns.
export function surfacePlan(w){
  const {airport:a}=w,f=w.chartFrame||w.frame;
  const at=({x,z})=>{const {u,v}=f.local(x,z);return {x:Math.round(u),y:Math.round(v)};};
  const r=a.runways[0];
  const tower=!!w.field.tower;
  // Liberty's overhead panels pair each parallel's two thresholds in
  // screen order. Keep the physical board face in the airport geometry
  // for Nose up. End-of-runway signs still show one designator.
  const markers=a.holdLines.map(p=>{
    const strip=f.liberty&&p.rwy.includes("-")&&a.runways.find(r=>r.ends.includes(p.rwy.split("-")[0]));
    return {...at(p),id:p.twy,rw:strip?strip.ends.join("-"):p.rwy,side:p.side};
  });
  const connectors=f.liberty?markers.filter(t=>t.side<0):markers;
  const lane=a.taxiways[0],seg=lane.segments[0];
  const ramp=a.aprons[0],bay=a.aprons[1];
  const y=Math.round(f.center),rail=Math.round(f.lane);
  // At the departure end leave space between the last part of the runway
  // number and the curving lead-on line, including at field scale.
  const half=w.field.metro?f.end:tower?f.end+14:f.end+3;
  const width=tower?22:17,tw=tower?10.5:9;
  const finish=Math.round(f.local(seg[2],seg[3]).u);
  const art=runwayArt(r,half,width,half-Math.abs(finish));
  const top=f.liberty?.[1];
  const upper=top?{...runwayArt(a.runways[1],half,width,half-Math.abs(finish)),
    r:a.runways[1],half,width,tw,y:top.center,rail:top.lane,parallel:top.via,inverted:true,
    connectors:markers.filter(t=>t.side>0),mirror:top.center+y}:null;
  return {field:w.field.id,active:w.field.rw,off:w.field.ops?.hand,exitId:w.field.ops?.off,exit:f.mapPoint?.(w.frame.exit),
    reciprocal:f.reciprocal,secondary:w.field.metro?a.runways.slice(1):null,
    r,...art,width,tw,half,connectors,rail,y,upper,tower,parallel:lane.id,bayPath:f.bayPath,
    rampIn:f.rampIn.map(p=>[p.u,p.v]),gate:f.gate,
    start:w.field.metro?-38:Math.round(f.local(seg[0],seg[1]).u),finish,
    lead:Math.round(f.turn.u),ramp:{...ramp,...at(ramp)},bay:{...bay,...at(bay)},
    buildings:a.buildings.map(b=>({...b,...at(b)})),wind:w.weather.windDir-f.hdg};
}

export function lamp(c,x,y,k,color){
  const r=clamp(1.12/k,.23,.96);
  if(k>2.2){
    dot(c,x,y,r*3.8,color+"22");
    dot(c,x,y,r*2.1,color+"55");
  }
  dot(c,x,y,r,color);
}
export function hold(c,p,t,k){
  const {x,y}=t,half=p.tw/2;
  const pitch=clamp(1.8/k,.58,1.1),sw=pitch*.61;
  // From ramp to runway (+v) the first pair is solid. Do not paint
  // the taxiway centerline through the holding position.
  box(c,x-half,y-2.19*pitch,p.tw,4.38*pitch,"#18232a");
  for(const row of [-1.5,-.5,.5,1.5]){
    const h=y+row*pitch-sw/2;
    if(row<0)box(c,x-half,h,p.tw,sw,yellow);
    else{
      const col=p.tw/9;
      for(let i=0;i<9;i+=2)box(c,x-half+i*col,h,col,sw,yellow);
    }
  }
}
function arrow(c,x,y,h,left){
  c.save();c.translate(x,y);c.scale(left?-1:1,1);
  line(c,[[-.38*h,0],[.34*h,0]],"#111713",.118*h);
  line(c,[[0,-.32*h],[.34*h,0],[0,.32*h]],"#111713",.118*h);
  c.restore();
}
// Render a bank of real sign faces. Location is black/yellow, direction
// is yellow/black, mandatory runway instructions are white on red.
const boardCells=(h,faces)=>faces.map(([kind,label,dir])=>h*(kind==="boundary"?1.45:
    Math.max(1,.48+label.length*.48+(kind==="dir"?dir==="both"?1.72:.86:0))));
export const boardWidth=(h,faces)=>boardCells(h,faces).reduce((a,b)=>a+b);
export function signFade(t){
  t=clamp(t,0,1);
  return t*t*(3-2*t);
}
// Clip a board as one unit so the edge of the viewport or a toolbar
// can't turn “32R” into “32”. Fade the last few screen pixels rather
// than moving the sign to a different patch of grass as the map pans.
export function signBoard(c,x,y,h,faces,anchor="center",view){
  const widths=boardCells(h,faces);
  const width=widths.reduce((a,b)=>a+b);
  const left=x-(anchor==="center"?width/2:anchor==="right"?width:0);
  let u=left;
  const matrix=c.getTransform();
  // Never show half of a runway number at the edge of a zoomed chart.
  const top=y-h/2;
  const edge=Math.min(left*matrix.a+matrix.e-2,c.canvas.width-2-(left+width)*matrix.a-matrix.e,
    top*matrix.d+matrix.f-1,c.canvas.height-1-(top+h)*matrix.d-matrix.f);
  if(edge<=0)return null;
  const oldAlpha=c.globalAlpha??1;
  if(view){
    const {k,controls,opacity}=view,ky=k*matrix.d/matrix.a;
    let gap=Infinity;
    for(const [a,b,w,d] of controls){
      gap=Math.min(gap,Math.max((a-left-width)*k,(left-a-w)*k,(b-top-h)*ky,(top-b-d)*ky));
    }
    if(gap<=0||opacity<=0)return null;
    c.globalAlpha=oldAlpha*opacity*signFade(Math.min(gap/3.5,edge*k/matrix.a/10));
  }
  box(c,u-.1*h,top-.1*h,width+.22*h,h*1.37,"#08151a99",.12*h);
  for(const offset of [.23,.77])box(c,u+offset*width-.05*h,top+h,.1*h,.24*h,"#8696a0");
  box(c,u-.085*h,top-.08*h,width+.17*h,h*1.16,"#071011",.07*h);
  for(let i=0;i<faces.length;i++){
    const [kind,label,dir]=faces[i],size=widths[i];
    const loc=kind==="loc",red=kind==="rw",gold="#ffda4c";
    box(c,u,top,size,h,loc?"#101312":red?"#be2a32":gold);
    if(loc){
      c.lineWidth=.044*h;c.strokeStyle=gold;
      c.strokeRect(u+.055*h,top+.055*h,size-.11*h,.89*h);
    }
    if(kind==="boundary"){
      for(let n=0;n<4;n++){
        const v=top+h*(.2+.2*n);
        line(c,[[u+h*.1,v],[u+size-h*.1,v]],"#191913",.098*h,n>=2?[.25*h,.09*h]:[]);
      }
    }else{
      const shift=kind==="dir"&&dir!=="both"?(dir==="left"?.43:-.43)*h:0;
      if(kind==="dir"){
        if(dir!=="right")arrow(c,u+.54*h,y,.78*h,true);
        if(dir!=="left")arrow(c,u+size-.54*h,y,.78*h,false);
      }
      ink(c,label,u+size/2+shift,y+.014*h,.69*h,loc?gold:red?"#fffaf5":"#141513","center",'"Inter",sans-serif',800);
    }
    u+=size;
    if(i<faces.length-1)box(c,u-.04*h,top,.08*h,h,"#080e10");
  }
  if(view)c.globalAlpha=oldAlpha;
  return [left-.12*h,top-.1*h,width+.24*h,1.45*h,faces.some(([kind])=>kind==="rw")];
}

export function runway(c,p,k){
  const {half:h,y,width:w,sy}=p;
  c.save();c.translate(0,y);
  const asphalt=c.createLinearGradient(0,-.52*w,0,.52*w);
  asphalt.addColorStop(0,"#485967");asphalt.addColorStop(.38,"#415160");
  asphalt.addColorStop(.6,"#3c4c5a");asphalt.addColorStop(1,"#455665");
  box(c,-h,-w/2,2*h,w,asphalt);
  if(k>1.75){
    // Expansion seams and rubber near the two touchdown areas.
    for(let i=-h;i<h;i+=7.25)box(c,i,-w/2,.086,w,"#1528335c");
    for(let i=1;i<4;i++)box(c,-h,-w/2+i*w/4,2*h,.088,"#1b2a394f");
    for(const s of [-1,1]){
      for(let i=0;i<49;i++){
        const y=Math.sin(i*2.45)*1.82+Math.cos(i*3.52)*.68;
        const x=s*(h*.63-(i*61%32));
        line(c,[[x,y],[x-s*(7+i%11),y+.03],[x-s*(12+i%20),y+.18]],"#09142023",.09+i%4*.04);
      }
    }
  }
  for(const side of [-1,1]){
    const a=side*(w*.5-.52);
    line(c,[[-h,a],[h,a]],"#cbd8df",Math.max(.36,.82/k));
    if(k>1.15){
      const n=Math.round(h/11);
      for(let j=1;j<n*2;j++){
        const x=(j-n)*h/n;
        if(p.intersections?.some(u=>Math.abs(x-u)<12))continue;
        if(p.connectors.some(t=>Math.abs(t.x-x)<p.tw*.67&&(t.side??-1)===side))continue;
        lamp(c,x,side*(w/2+.98),k,"#e7f3ff");
      }
      for(let j=0;j<4;j++)lamp(c,side*(h+1),w*(j%2?.35:-.35)+Math.sign(j-1.5)*1.1,k,"#58edb0");
    }
  }
  for(const [offset,pos,width,length] of p.paint){
    const size=Math.max(width,offset===0?1.2/k:.48/k);
    box(c,-h+pos,offset-size/2,length,size,white);
  }
  // Outlines from the same foot-grid glyphs as the school runway art.
  for(const end of p.endIds){
    const s=end.sign;
    c.fillStyle=white;
    const x=h-p.designationStart,height=p.designationHeight;
    const scaleY=Math.min(.78*w/end.width,sy*1.09);
    for(const shape of end.shapes){
      c.beginPath();
      for(const contour of shape){
        for(let i=0;i<contour.length;i+=2){
          const along=s*(x-contour[i+1]*height/60);
          const across=-s*contour[i]*scaleY;
          if(i===0)c.moveTo(along,across);else c.lineTo(along,across);
        }
        c.closePath();
      }
      c.fill("evenodd");
    }
  }
  c.restore();
}

function junctions(p){
  const {start,finish,rail,lead,y}=p;
  // Fillets and lead-in curves are shared by the pavement and paint.
  const upper=[],lower=[];
  for(const t of [...p.connectors,{x:lead,ramp:true}]){
    const {x}=t;
    for(const side of [-1,1]){
      const r=t.ramp?-8:8;
      if(side===1?x<finish:x>start+6)upper.push([[x+side*10,rail],[x,rail,x,rail+r]]);
      if(!t.ramp && (side===1?x<finish:x>start+6))lower.push([[x,y-10],[x,y,x+side*12,y]]);
    }
  }
  return {upper,lower};
}
function taxiways(c,p,k){
  const {tw,rail,start,finish,y,ramp,bay,lead,tower}=p,ht=tw/2;
  const {upper,lower}=junctions(p);
  // Run-up turnouts and FBO stands are off the through taxiway.
  const pads=p.upper?[ramp,bay,{...bay,x:p.reciprocal.bayPath[24].u}]:[ramp,bay];
  for(const pad of pads){
    const b=pad!==ramp;
    box(c,pad.x-pad.w/2,pad.y-pad.h/2,pad.w,pad.h+(b?5:0),b?taxi:"#465b68",b?5:2.4);
  }
  const returns=[];
  if(p.reciprocal){
    const {ramp:other,bayPath,drive}=p.reciprocal;
    returns.push(bayPath.map(q=>[q.u,q.v]),drive);
    if(tower){
      const x=other.u;
      box(c,x-26,other.v-17,57,29,"#465b68",2.4);
      returns.push([[x,other.v],[x,rail-9],[x,rail,x-9,rail]]);
      if(k>1.6){
        for(const u of [x+12,x+24]){
          line(c,[[u-4,other.v-4],[u-4,other.v-13],[u+4,other.v-13],[u+4,other.v-4]],"#dce6ef83",.25);
          line(c,[[u,other.v-4],[u,other.v-10]],yellow,.26);
        }
      }
    }
  }
  const paved=[
    [[start,rail],[finish,rail]],[[lead,ramp.y],[lead,rail]],p.rampIn,
    ...p.connectors.map(t=>[[t.x,rail],[t.x,y]]),...upper,...lower,...returns];
  c.lineJoin="round";c.lineCap="round";
  if(k>1.8)for(const path of paved.slice(2))line(c,path,"#1e333e",tw+.92);
  for(const path of paved)line(c,path,taxi,tw);
  c.lineCap="butt";
  const stripe=Math.max(.35,.89/k),startInner=rail+8;
  const throughStart=p.connectors.some(t=>t.x===start)||start===lead?start+10:start;
  if(k>2){
    // Blue taxiway edge lights, with gaps at open junctions.
    for(const sign of [-1,1])for(let x=start;x<finish-7;x+=9){
      if(sign>0&&p.connectors.some(t=>Math.abs(t.x-x)<11))continue;
      if(sign<0&&p.reciprocal&&(Math.abs(x-p.reciprocal.bayPath[24].u)<34||
        Math.abs(x-p.reciprocal.ramp.u)<22||
        p.reciprocal.drive.some(([u,v])=>rail-v<tw&&Math.abs(x-u)<9)))continue;
      if(sign<0&&(Math.abs(x-lead)<10||Math.abs(x-p.gate)<10||Math.abs(x-bay.x)<bay.w*.5+4))continue;
      lamp(c,x,rail+(ht+.84)*sign,k,"#74caff");
    }
    for(const t of p.connectors)for(const sign of [-1,1]){
      for(let v=rail+9;v<y-p.width/2-5;v+=8){
        if(Math.abs(v-t.y)>2)lamp(c,t.x+sign*(ht+.8),v,k,"#74caff");
      }
    }
    for(let x=ramp.x-ramp.w/2+6;x<ramp.x+ramp.w/2-3;x+=12){
      if(Math.abs(lead-x)<10)continue;
      const v=ramp.y+(p.upper?5:-4);
      line(c,[[x-4,v],[x-4,v-10],[x+4,v-10],[x+4,v]],"#d6e6ef62",.22);
      line(c,[[x,v-1],[x,v-7]],yellow,.22);
    }
    for(let x=ramp.x-ramp.w/2;x<ramp.x+ramp.w/2;x+=9)box(c,x,ramp.y-ramp.h/2,.08,ramp.h,"#1c32415e");
    if(tower){
      const pos=ramp.y+ramp.h/2;
      line(c,[[lead-ht,pos],[lead+ht,pos]],yellow,.27);
      line(c,[[lead-ht,pos+.65],[lead+ht,pos+.65]],yellow,.27,[1.23,.6]);
    }
    // Intermediate taxiway limit, a single broken yellow stripe.
    if(tower)for(const t of p.connectors){
      if(Math.abs(t.x)<12)continue;
      const x=t.x+Math.sign(t.x)*(t.x===start||t.x===finish?-18:9);
      line(c,[[x,rail-ht],[x,rail+ht]],yellow,.35,[1.5,.63]);
    }
  }
  line(c,[[throughStart,rail],[finish-10,rail]],yellow,stripe);
  line(c,[[lead,ramp.y+3],[lead,rail-8]],yellow,stripe);
  line(c,p.rampIn,yellow,stripe);
  line(c,p.bayPath.map(p=>[p.u,p.v]),yellow,stripe);
  for(const path of [...upper,...returns])line(c,path,yellow,stripe);
  for(const t of p.connectors){
    line(c,[[t.x,startInner],[t.x,y-10]],yellow,stripe);
    if(tower&&k>1.7)for(const s of [-1,1]){
      const end=t.y-1.8;
      if(t.x===finish||t.x===start){
        const d=t.x===finish?-1:1;
        line(c,[[t.x+s*1.04,end],[t.x+s*1.04,rail+8],[t.x+s*1.04,rail+s*d*1.04,t.x+d*10,rail+s*d*1.04]],yellow,.27,[1.92,.82]);
      }else line(c,[[t.x+s*1.04,end],[t.x+s*1.04,startInner]],yellow,.27,[1.92,.82]);
    }
    if(k>1)hold(c,p,t,k);
  }
  return lower;
}

function signs(c,p,k,exitView,boxes,controls){
  if(k<=.68)return;
  const {tw,rail,parallel:id}=p;
  const h=clamp(17.5/k,4.43,8.5);
  const mandatory=signFade((k-.68)/.38),detail=signFade((k-1.04)/.56);
  const sign=(x,y,h,faces,opacity=detail)=>{
    const bounds=signBoard(c,x,y,h,faces,"center",{k,controls,opacity});
    if(bounds)boxes.push(bounds);
  };
  // Taxiway arrows are from the cockpit. A departure from
  // the opposite end reverses the direction of taxi on the parallel.
  const toStart=parseInt(p.active)===parseInt(p.endIds[0].name);
  const toward=p.inverted?-1:1,side=toStart?1:-1;
  const turn=side===toward?"left":"right";
  const lead=p.tower&&toStart?p.reciprocal.ramp.u:p.lead;
  for(const t of p.connectors){
    // When exiting, the reverse face instead depicts the boundary.
    const back=exitView&&t.x===exitView;
    const front=[["loc",t.id],["rw",t.rw]];
    const face=back?[["loc",t.id],["boundary",""]]:front;
    sign(t.x+toward*(tw/2+3.4+boardWidth(8.5,front)/2),t.y,h,face,mandatory);
    if(!detail)continue;
    const atEnd=t.x===p.finish||t.x===p.start;
    if(!atEnd){
      // Exit signs go on the side of the exit, before the turn.
      sign(t.x-side*(tw/2+6),p.y-toward*(p.width/2+3.55),Math.min(3.25,11/k+.8),[["dir",t.id,turn]]);
    }
    if(t.x*side>=lead*side-17)continue;
    const size=clamp(15/k,3.55,6);
    const faces=[["loc",id],["dir",t.id,turn]];
    if(turn==="left")faces.reverse();
    // Keep the board on the approach side. A large run-up bay can
    // occupy the upper verge immediately before the final turn.
    const verge=atEnd||toStart?1:-1;
    const half=boardWidth(6,faces)/2;
    const offset=Math.min(tw/2+3.4+half,Math.abs(lead-t.x)-half-10);
    sign(t.x+side*offset,rail+toward*verge*12.4,size,faces);
  }
  sign(lead+side*(tw/2+10),rail-15*toward,clamp(15/k,3.1,7.4),[["dir",id,turn==="left"?"right":"left"]],mandatory);
  if(detail){
    const west=p.tower&&toStart;
    sign(lead+(west?1:-1)*(tw/2+12),rail+12.5*toward,clamp(14/k,2.76,5.75),[["dir","FBO",west!==!!p.inverted?"left":"right"]]);
  }
}

function hangar(c,b,k){
  const {x,y,w,d}=b;
  c.save();c.translate(x,y);
  box(c,-w/2+3.8,-d/2+6,w,d,"#07132275",1);
  box(c,-w/2,-d/2,w,d+3.7,"#273a48");
  box(c,-w/2+1,d/2,w-2,3.3,"#3b5362");
  box(c,-w/2+1.4,d/2+1.4,w-2.8,1.8,"#20313c");
  box(c,-w/2,-d/2,w,d,"#536f7e");
  box(c,-w/2,-d/2,w,d*.5,"#688491");
  box(c,-w/2,-.24,w,.48,"#90a7aa");
  if(k>.94){
    for(let u=-w/2+1.2;u<w/2;u+=1.4)box(c,u,-d/2,.12,d,"#10223358");
    for(const u of [-.31,-.13,.13,.31]){
      box(c,w*u-1.7,-d*.4,3.4,d*.2,"#3a515f");
      box(c,w*u-1.6,-d*.39,3.1,d*.158,"#83a4b1");
    }
    for(const sign of [-1,1])lamp(c,sign*(w/2-1),d/2+1.3,k,"#ffe0a6");
  }
  c.restore();
}
function tower(c,b,k){
  c.save();c.translate(b.x,b.y);
  dot(c,1,1,10,"#405362");
  line(c,[[0,0],[9,11]],"#07152194",7.7);
  box(c,-3.4,-9,6.8,10,"#5d7684");
  box(c,-2.8,-10,1.52,11,"#889ba5");
  box(c,-5.4,-11,10.8,5,"#253746",.7);
  box(c,-5,-11,10,4.2,"#86d2ef",.64);
  for(const u of [-2.8,0,2.8])box(c,u-.21,-11,.42,4.2,"#192d41");
  box(c,-5.98,-15,11.96,4.55,"#aabec7",.9);
  line(c,[[2,-12],[2,-20]],"#8798a5",.5);
  lamp(c,2,-20,k,"#ff6653");c.restore();
}
function sock(c,b,p){
  c.save();c.translate(b.x,b.y);
  dot(c,0,0,7.3,"#213e40","#e5eee69a",.19);
  line(c,[[0,0],[3,4]],"#0c222a8a",.44);
  line(c,[[0,0],[0,-4]],"#91aabb",.35);
  c.translate(0,-4);c.rotate(p.wind*Math.PI/180);
  for(let i=0;i<5;i++){
    const width=1.05-i*.13;
    box(c,i*1.2,-width,1.22,width*2,i%2?"#f3efde":"#fd8353");
  }
  c.restore();
}
export function facilities(c,p,k){
  for(const b of p.buildings){
    if(b.type==="hangar")hangar(c,b,k);
    else if(b.type==="tower")tower(c,b,k);
    else if(b.type==="windsock")sock(c,b,p);
  }
  if(k>1.6){
    const {bay,ramp,upper}=p;
    for(const dir of upper?[1,-1]:[1]){
      const v=y=>dir===1?y:upper.mirror-y;
      ink(c,"RUN-UP",bay.x,v(bay.y)+.9,2.63,"#c7d8de94");
      ink(c,"FBO",ramp.x-(upper?33:17),v(ramp.y+7),3.45,"#c7d8ded4");
      if(upper){
        const other=p.reciprocal.ramp;
        ink(c,"RUN-UP",p.reciprocal.bayPath[24].u,v(bay.y)+.9,2.63,"#c7d8de94");
        ink(c,"FBO",other.u+17,v(other.v+5),3.4,"#d0dbe3");
      }
    }
  }
}
function drawStrip(c,p,k,lower){
  runway(c,p,k);
  if(k>1.28)for(const path of lower){
    const [x]=path[0],end=path[1];
    // Keep the lead-on curve tangent to the taxiway and the runway.
    const turn=Math.sign(end[2]-x);
    c.beginPath();c.moveTo(x,p.y+(p.inverted?11:-11));
    c.arcTo(x,p.y,x+turn*12,p.y,10.25);
    c.lineTo(x+turn*12,p.y);c.lineWidth=Math.max(.31,.82/k);c.strokeStyle=yellow;c.stroke();
  }
}
export function drawAirport(c,p,k,exitView,{showSigns=true,controls=[]}={}){
  const boxes=[];
  const strips=p.upper?[p,{...p,...p.upper}]:[p];
  for(const strip of strips){
    // Mirror the Alpha pavement about the FBO. Lettering, runway
    // designators and sign faces remain in the upright chart frame.
    if(strip.inverted){c.save();c.translate(0,strip.mirror);c.scale(1,-1);}
    const lower=taxiways(c,p,k);
    if(strip.inverted)c.restore();
    drawStrip(c,strip,k,lower);
  }
  drawGates(c,k,p.gates);
  facilities(c,p,k);
  for(const strip of strips){
    const back=exitView&&strip.endIds.some(e=>e.name===p.active);
    if(showSigns)signs(c,strip,k,back?exitView:0,boxes,controls);
    for(const t of strip.connectors)boxes.push([t.x-p.tw/2-1,t.y-2.4,p.tw+2,4.8]);
  }
  return boxes;
}
