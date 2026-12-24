// C172S §7 Fuel Indicating & Reduced Tank Capacity. The cutaway shows
// the relationship to the tab, not a scale for measuring a real tank.
// Garmin Cessna Nav III CRG figure 3-1 (172S) for the stacked L/R pointers.
import {group,path,many,dot,box,label,ink,blue,gold,line,rad} from "./plot.js?v=1b8537ec57";
import {edge,steel,metal,shadow} from "./drafting.js?v=1b8537ec57";
import {fitting} from "./pressure-openings.js?v=1b8537ec57";

const face="#080f19",alloy="#263e56",slate="#17293e";
const oval=(x,y,w,h,f,c="none",t=1)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" stroke="${c}" stroke-width="${t}" fill="${f}"/>`;
const rivets=(x,y,n,dx,dy=0)=>many(n,i=>dot(x+i*dx,y+i*dy,1.15,steel,metal,.6));
const note=(x,y,text,c=metal,size=13)=>label(x,y,text,c,"middle",size);

function cutaway(gallons) {
  const top=121-3*gallons,tab=121-3*17.5;
  // The thin, fixed tab extends down inside the neck. Only the liquid
  // moves, with the surface horizontal and the tab visible through it.
  return path("M7 44Q76 32 155 41V125Q72 132 7 124Z",steel,1.25,slate)+
    path("M7 44L19 32Q89 21 155 29V41Q76 32 7 44Z",metal,1,alloy)+
    rivets(25,36,3,10,-1.12)+rivets(119,33,4,10,.6)+
    path("M16 51Q84 38 146 48V117Q78 124 16 117Z",edge,1,face)+
    path("M46 52V117M120 51V117",alloy,2)+
    path("M53 33V50L59 52V34H99V50L105 48V33Z",steel,.9,alloy)+
    oval(79,33,32,8,alloy,metal,1.25)+oval(79,32,25,5,shadow,steel)+
    path(`M68 38L85 39V${tab}H68Z`,metal,1,"#6683a0")+
    path(`M68 38L73 39V${tab}H68Z`,"none",0,steel)+dot(77,48,2.8,shadow,metal,.85)+
    path(`M16 ${top}H146V117Q78 124 16 117Z`,"#5097c8",.8,"#245984d9")+
    path(`M17 ${top}H145L133 ${top+6}H17Z`,"none",0,"#66b8e855")+
    line(16,top,146,top,blue,1.7)+line(22,top+5,45,top+5,metal,1.25)+line(108,top+3,136,top+3,blue,1.25)+
    line(67,tab,86,tab,gold,1.7)+path("M87 68.5H104L119 53",gold,1.1)+
    note(131,57,"TAB",gold,12)+rivets(29,124,6,20)+
    note(81,148,"Tab · 17.5 gal",gold);
}
export function tankCheck(sampled,short,low) {
  const amount=short?12:18;
  const row=(y,text,val,c)=>label(175,y,text,metal,"start",14)+label(272,y,val,c,"end",16);
  return (sampled?cutaway(amount):group(fitting("cap",false,true),-34,11,0,.86))+
    box(166,20,114,120,"#0c1826",edge,8)+note(223,40,"USABLE GAL",steel,12)+
    line(175,49,271,49,edge)+row(69,"Gauge",low?"LOW":"~18",low?gold:ink)+
    row(96,"Plan","16",ink)+line(175,107,271,107,edge)+
    row(128,"Tank",sampled?amount:"—",sampled?blue:steel);
}

function glass(l,r) {
  const x=g=>33+8*g;
  const pointer=(g,side)=>{
    const c=g<5?gold:ink;
    return group(path(side==="L"?"M0 0L-14 -21H14Z":"M0 0L-14 21H14Z",face,.8,c)+
      note(0,side==="L"?-6:17,side,face,14),x(g),71);
  };
  return box(8,6,264,148,slate,edge,9)+box(14,12,252,136,"#04090f",steel,6)+
    note(140,34,"FUEL QTY GAL",ink,16)+
    box(33,65,40,12,"#e1bf3d","none",0)+box(73,65,152,12,"#377953","none",0)+
    line(x(24),71,x(26),71,steel,1.2)+line(33,61,33,81,"#fa624b",3.4)+
    [10,20,26].map(n=>line(x(n),61,x(n),81,metal,1.15)).join("")+
    [0,10,20,26].map(n=>note(x(n),109,n===26?"F":n,ink,14)).join("")+
    pointer(l,"L")+pointer(r,"R");
}
function round(l,r) {
  const dial=(s,g)=>{
    const angle=n=>37-74*n/26.5;
    const xx=n=>s*(8+39*Math.cos(rad(angle(n)))), yy=n=>39*Math.sin(rad(angle(n)));
    const xxText=n=>s*(8+54*Math.cos(rad(angle(n)))), yyText=n=>54*Math.sin(rad(angle(n)));
    return path(`M${xx(0)} ${yy(0)}A39 39 0 0 ${s<0?1:0} ${xx(26.5)} ${yy(26.5)}`,steel,1.2)+
      [0,5,10,15,20,26.5].map(n=>group(line(s*39,0,s*(n%10===5?36:32),0,n===0?"#ff725d":ink,n===0?3:1.5),s*8,0,s*angle(n))).join("")+
      [0,10,20,26.5].map(n=>note(xxText(n),yyText(n)+4,n===26.5?"F":n,ink,12)).join("")+
      group(path(`M0 -2.3L${s*39} 0L0 2.3Z`,ink,1,ink),8*s,0,s*angle(g))+
      dot(8*s,0,4.45,slate,steel)+dot(8*s,0,1.8,metal)+note(s*18,37,s<0?"L":"R",ink,14);
  };
  return group(box(-85,-76,170,152,slate,edge,11)+
    many(4,i=>group(dot(0,0,4.2,edge,steel)+line(-2.6,0,2.6,0,shadow,1.45),i%2?73:-73,i<2?-64:64,i*36))+
    dot(0,0,74,alloy,steel)+dot(0,0,70,face,edge,1.35)+
    path("M-69 -14A70 70 0 0 1 33 -62",metal,1.1)+
    note(0,-48,"FUEL",ink,14)+note(0,-30,"GAL",metal,11)+
    line(0,-22,0,23,edge)+dial(-1,l)+dial(1,r),92,80);
}

export function fuelIndications(id,panel,sampled,fault) {
  const g=panel==="g", cruise=id==="review", read=sampled||id==="quantity";
  const low=id==="gauges"&&fault;
  const indicated=cruise?fault?8:14:18;
  const l=low?2:indicated, r=indicated;
  const right=(y,t,c=metal,size=13)=>note(230,y,t,c,size);

  const alert=low?(g?"LOW FUEL L":"L LOW FUEL"):"";
  const cue=cruise?"Plan 14/side":alert;
  const tag=cue?box(g?69:185,g?118:104,g?142:90,21,low?"#39280e":slate,low?gold:steel,3)+
    note(g?140:230,g?133:119,cue,low?gold:metal,g?14:12):"";
  return (g?glass(l,r):round(l,r)+
    right(45,"US GAL",steel)+(read?right(70,"L ~"+l,low?gold:ink,16)+right(92,"R ~"+r,ink,16):right(79,"L  /  R",metal,15)))+tag;
}
