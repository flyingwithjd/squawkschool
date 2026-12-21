// One inexpensive SVG per diagram. All geometry and label text comes from
// authored data or bounded controls. Every figure also has a text equivalent.
import { esc } from "../core/util.js?v=c7741bf882";

export const ink="#eef2f5", dim="#a7bbce", muted="#536982", fine="#263b50";
export const gold="#ffcd69", blue="#89cbf8", green="#8fe3bf", red="#ff9d83", bg="#0b131f";
export const rad = a=>a*Math.PI/180;
export const num = n=>n.toLocaleString("en-US",{maximumFractionDigits:2});
export const digits = n=>String(n).padStart(2,"0");
export const deg = n=>String((n+360)%360 || 360).padStart(3,"0")+"°";
export const signed = n=>(n>0?"+":"")+n;
export const many = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
export const poly = pts=>pts.map(([x,y],i)=> (i?"L":"M")+x+" "+y).join("");
export const line = (x,y,a,b,c=muted,w=1,d="")=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" ${d?'stroke-dasharray="'+d+'"':""}/>`;
export const path = (d,c=muted,w=1,f="none")=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const box = (x,y,w,h,fill,c="none",r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c}" rx="${r}"/>`;
export const dot = (x,y,r,f=ink,c="none",w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
export const group = (art,x,y,angle=0,z=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${z})">${art}</g>`;
export const label = (x,y,t,c=dim,a="middle",sz=15)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" text-anchor="${a}" font-weight="500">${esc(t)}</text>`;
export const arrow = (x,y,a,b,c=gold,w=2,r=7)=>line(x,y,a,b,c,w)+
  group(path(`M-${r} -${r*.52} L1 0 L-${r} ${r*.52}Z`,c,1,c),a,b,Math.atan2(b-y,a-x)*180/Math.PI);
export const grid = (l,t,w,h,nx,ny)=>many(nx+1,i=>line(l+i*w/nx,t,l+i*w/nx,t+h,fine))+
  many(ny+1,i=>line(l,t+i*h/ny,l+w,t+i*h/ny,fine));
export const plane = (x,y,heading=0,z=1,c=gold)=>group(
  path("M0 -17Q3 -16 3 -6L15 -2 15 1 2 -1 1 10 6 12 6 14 0 13 -6 14 -6 12 -1 10 -2 -1 -15 1 -15 -2 -3 -6Q-3 -16 0 -17Z",c,1,c)+
  path("M-1 -7Q0 -9 1 -7L1 -5 -1 -5Z",bg,1,bg),x,y,heading,z);
export const side = (x,y,pitch=0,z=1,c=gold)=>group(
  path("M-34 -2L-37 -14 -32 -14 -24 -4 1 -5 3 -10 14 -10 21 -5 31 -4Q35 0 32 3L14 6 0 5 -31 1Z",c,1.4,"#31333a")+
  path("M4 -8L12 -8 13 -3 3 -3Z M14 -8L18 -4 19 -3 15 -3Z",c,.5,c)+
  path("M-2 -11H17 M7 5L0 12 M26 4L26 11 M35 -10V9 M-38 -2H-25",c,2)+
  dot(0,12,2,bg,c,2)+dot(26,12,1.6,bg,c,1.5),x,y,-pitch,z);
export const cloud = (x,y,z=1,f="#2b4159",c=muted)=>group(
  path("M-26 6Q-36 -1 -27 -8Q-23 -11 -17 -9C-15 -23 5 -26 10 -12Q20 -16 21 -6C36 -6 33 6 26 6Z",c,1.2,f),x,y,0,z);
export const tick = (x,y,r,c=gold)=>dot(x,y,r,bg,c,2)+dot(x,y,r*.38,c);
export const row = (y,k,v,c=ink)=>label(17,y,k,dim,"start")+label(343,y,v,c,"end");
// Each model is a pure function of its control state. A challenge provides a
// fresh locked exhibit and an accessible equivalent without giving the result.
export const choice = (key,title,values,start=0)=>({key,title,values,start});
export const range = (key,title,min,max,step,start,fmt=String)=>({key,title,min,max,step,start,fmt});
export const trial = (art,desc,ask,answer,why,...wrong)=>({art,desc,ask,answer,why,wrong});
