// AIM 4-4-15. A section through the seating position viewed from aft.
// Hold the eye and the traffic fixed while rotating the airframe. Resolve
// occlusion in aircraft coordinates against the two edges of the wing.
import { frame,chips } from "./base.js?v=d1044e3f4b";
import { s } from "../core/util.js?v=d1044e3f4b";
import { label,group,path,line,dot,many,grid,rad,dim,blue,gold,ink,green,red } from "./plot.js?v=d1044e3f4b";
import { metal,steel,edge,shadow,aircraft,halo,bracket } from "./drafting.js?v=d1044e3f4b";
const cx=251,cy=117;
function shape(high){
  return high?[[-19,-18],[-175,-29],[-175,-23],[-19,-7]]:
    [[-19,18],[-175,10],[-175,16],[-19,30]];
}
const cross=([x,y],[u,v])=>x*v-y*u;
const rotate=([x,y],deg)=>[x*Math.cos(rad(deg))-y*Math.sin(rad(deg)),x*Math.sin(rad(deg))+y*Math.cos(rad(deg))];
export function sight(high,bank){
  const target=[-211,high?-43:28];
  const ray=rotate(target,-bank);
  const wing=shape(high);
  let fraction=1;
  for(const [i,p] of wing.entries()){
    const q=wing[(i+1)%wing.length],edge=[q[0]-p[0],q[1]-p[1]];
    const d=cross(ray,edge);
    if(Math.abs(d)<1e-8)continue;
    const along=cross(p,edge)/d,across=cross(p,ray)/d;
    if(along>0&&along<fraction&&across>=0&&across<=1)fraction=along;
  }
  return {target,hit:target.map(t=>t*fraction),clear:fraction===1};
}

function section(high,bank){
  const [a,b,c,d]=shape(high);
  const panel=(x,y,z)=>line(x,y,x,z,edge,.7);
  const panelAt=t=>panel(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),d[1]+t*(c[1]-d[1]));
  const wing=path(`M${a} L${b} ${c} ${d}Z`,metal,1.25,"#2c465e")+
    many(13,i=>panelAt((i+1)/14))+
    line(a[0],a[1]+3,b[0],b[1]+2,steel,.83)+
    line(-166,b[1]+5,-80,b[1]+(high?10:7),gold,1.5);
  return group(
    wing+`<g transform="translate(24 0) scale(-1 1)">${wing}</g>`+
    path("M-21 -14Q-20 -22 -8 -22H30Q45 -20 45 -9L47 17Q46 35 28 39H-6Q-23 34 -24 16Z",metal,1.4,"#16283b")+
    path("M-18 -11L-7 -16H29L39 -12L41 6H-20Z",steel,1.1,shadow)+
    path("M11 -15V7M-20 22H43M-18 28H41M-1 38H24",steel,1.2)+
    path("M-9 23V14Q-8 8 0 8Q8 8 10 14V23Z",metal,1.2,"#29425b")+
    dot(0,0,7,"#314b63",metal)+halo(-174,b[1]+3,10,"#ff8d75"),
    cx,cy,bank);
}

export function mount(host,opts={}){
  const F=frame(host,{cls:"capin principle clear-turn",heading:true,corners:{tl:"Before a left turn",tr:"AIM 4-4-15"}});
  const svg=s("svg",{class:"full",viewBox:"0 0 360 254",role:"img"},F.stage);
  const draft=opts.draft?.state||{};
  const type=chips(F.ctrl,[["high","High wing"],["low","Low wing"]],draft.type||"high",draw,{label:"Wing location"});
  const roll=chips(F.ctrl,[[10,"Raise left"],[0,"Level"],[-10,"Lower left"]],draft.bank??0,draw,{label:"Left wing position"});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const high=type.value==="high",bank=+roll.value;
    const {target:[tx,ty],hit:[x,y],clear}=sight(high,bank);
    const c=clear?green:red;
    const title=clear?"Clear line of sight":"Wing blocks the view";
    const text=high?"In the high-wing trainer, briefly raising the left wing opens the view beneath it.":"In the low-wing trainer, briefly lowering the left wing opens the view above it.";
    svg.innerHTML=grid(0,0,360,254,14,10)+
      label(12,22,"View from behind",dim,"start",14)+
      label(348,22,"Left side",blue,"end",14)+
      line(0,cy,360,cy,edge,.9,"5 5")+
      section(high,bank)+
      line(cx,cy,cx+x,cy+y,clear?green:gold,2)+
      (!clear?line(cx+x,cy+y,cx+tx,cy+ty,red,1.8,"3 4")+dot(cx+x,cy+y,4,red,shadow):"")+
      dot(cx,cy,3,gold)+
      path("M251 127L251 178 279 178",steel,1.1)+label(285,182,"Eye",gold,"start",14)+
      bracket(9,cy+ty-16,61,32,5,c)+aircraft(cx+tx,cy+ty,58,0,false)+
      label(43,cy+ty+(high?-24:34),"Traffic",ink,"middle",14)+
      line(12,207,348,207,edge)+dot(21,231,5,c)+label(34,236,title,c,"start",16);
    svg.setAttribute("aria-label",`${type.value} wing seen from behind. Left wing ${bank===0?"level":bank>0?"raised":"lowered"}. ${title} to traffic on your left.`);
    F.explain(`<b>${clear?"Now scan for traffic":"Find the blind spot"}</b><p>${text} Clear the area before committing to the turn and keep looking as you turn.</p><p class="assumptions">The cutaway shows a single sight line. Traffic is enlarged and the movement is exaggerated.</p>`);
  }
  draw();
  return {destroy(){if(opts.draft)opts.draft.state={type:type.value,bank:roll.value};F.destroy();}};
}
