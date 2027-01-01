// Label the bearing at the edge of the viewport. Slide along that edge
// when two planes line up, keeping every contact independently selectable.
import {box,ink,clamp} from "./aerodrome.js?v=ab3aa35168";

export const cross=(a,b,pad=0)=>a.x<b.x+b.w+pad&&a.y<b.y+b.h+pad&&a.x+a.w+pad>b.x&&a.y+a.h+pad>b.y;
// Clip the short segment against the other signs/contacts before
// accepting a position. Prefer an unobstructed alternative when one fits.
export function crossesInk({x,y,r=7},b,ink){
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
const priority=m=>(m.own?8:0)+(m.focus?4:0)+(m.live?2:0);
const dist=(a,x,y)=>Math.hypot(Math.max(a.x-x,0,x-a.x-a.w),Math.max(a.y-y,0,y-a.y-a.h));
export function pickContact(hits,{x,y},touch){
  let best=touch?13:4,match=null;
  for(const h of hits){
    const d=h.r?Math.hypot(x-h.x,y-h.y)-h.r:dist(h,x,y);
    // Prefer a direct hit on an icon or label over a different finger halo.
    if(d<best){match=h.a;best=d;}
  }
  return match;
}

function slot(m,width,height,layout,occupied,allowPaint){
  const {W,H,avoid,tools}=layout;
  const midX=W/2,midY=H/2,dx=m.x-midX,dy=m.y-midY;
  const xmin=width/2+5,xmax=W-xmin,ymin=height/2+5,ymax=H-ymin;
  const t=Math.min((xmax-midX)/(Math.abs(dx)||.001),(ymax-midY)/(Math.abs(dy)||.001));
  const x0=midX+t*dx,y0=midY+t*dy;
  let best=Infinity,result;
  function test(x,y){
    const cost=(x-x0)**2+(y-y0)**2;
    if(cost>=best)return;
    const b={x:Math.round(x-width/2),y:Math.round(y-height/2),w:width,h:height};
    if(occupied.some(p=>cross(p,b,3))||tools.some(p=>cross(p,b,2)))return;
    if(!allowPaint&&avoid.some(p=>cross(p,b,2)))return;
    best=cost;result=b;
  }
  // Evaluate candidates in order of displacement from the true bearing.
  const x=clamp(x0,xmin,xmax),y=clamp(y0,ymin,ymax);
  for(let d=0;d<Math.max(W,H)&&d*d<=best;d+=4){
    for(const i of d?[1,-1]:[1]){
      if(x+i*d>=xmin&&x+i*d<=xmax){test(x+i*d,ymin);test(x+i*d,ymax);}
      if(y+i*d>=ymin&&y+i*d<=ymax){test(xmin,y+i*d);test(xmax,y+i*d);}
    }
  }
  if(result)return {...result,offset:Math.sqrt(best)};
}

export function edgeContacts(outside,layout,compact){
  const {W,H}=layout;
  const placed=[];
  outside.sort((a,b)=>priority(b)-priority(a)||a.a.id.localeCompare(b.a.id));
  for(const m of outside){
    const name=m.own?"YOU":m.a.actor.tail||"TFC";
    const ft=m.a.p.ft;
    const alt=ft>5?(Math.round(ft/10)*10).toLocaleString("en-US")+"′":"GND";
    const full=!compact&&(m.live||m.own||outside.length<=3);
    let first;
    for(const [label,fallback] of [...(full?[[name+"  "+alt,false]]:[]),[name,false],["",false],[name,true],["",true]]){
      const w=label?Math.ceil(label.length*(compact?6.18:6.88))+(compact?23:28):20,h=compact?21:24;
      const b=slot(m,w,h,layout,placed,fallback);
      if(!b)continue;
      const sizePenalty=label===""?Math.min(110,W*.24):label===name&&full?36:0;
      const cost=b.offset+sizePenalty+(fallback?Math.min(W,H)*.68:0);
      if(!first||cost<first.cost)first={...b,label,cost,m,a:m.a};
      if(cost<36||!fallback&&first.cost<Math.min(W,H)*.52)break;
    }
    if(first)placed.push(first);
  }
  return placed;
}
export function paintEdge(c,b,compact){
  const {x,y,w,h,m,label}=b;
  const fill=m.own?"#302517":m.live?"#0b302b":"#0a1928";
  const color=m.own?"#ffc363":m.live?"#80f1bd":"#a6dcff";
  const dx=m.x-x-w/2,dy=m.y-y-h/2;
  const right=dx>0;
  box(c,x,y,w,h,fill,6);
  c.beginPath();c.roundRect(x+.5,y+.5,w-1,h-1,6);
  c.strokeStyle=color+(m.live||m.own?"ce":"75");c.lineWidth=1;c.stroke();
  const cx=label?right?x+w-10:x+10:x+w/2;
  c.save();c.translate(cx,y+h/2);c.rotate(Math.atan2(dy,dx));
  c.beginPath();c.moveTo(5,0);c.lineTo(-4,4.3);c.lineTo(-2.2,0);c.lineTo(-4,-4.3);
  c.closePath();c.fillStyle=color;c.fill();c.restore();
  if(label)ink(c,label,x+w/2+(right?-6:6),y+h/2+.3,compact?10.2:11.4,color);
}
