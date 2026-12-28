// Idealized pressure systems, north up. AWH 10.3 and PHAK 12.
// Only the arrow transforms change between frames. Respect offscreen and reduced motion.
import { chips,sceneClock } from "./base.js?v=0e62e41bda";
import { weatherWindow } from "./weather-window.js?v=0e62e41bda";
import { overhead } from "./drafting.js?v=0e62e41bda";
import { path,line,dot,box,group,poly,many,label,arrow,ink,dim,gold,blue,red } from "./plot.js?v=0e62e41bda";

const ring=[33,54,75];
export function windPoint(lane,u,surface,high){
  // SVG angles increase clockwise. Reverse both position order and tangent
  // for air spiraling in toward a low, including on the still diagram.
  const phase=high?u:1-u;
  const sweep=surface?1.85:2*Math.PI;
  const r=surface?24+53*phase:ring[lane];
  const a=lane*Math.PI/2+sweep*phase;
  const tangent=a+Math.atan2(r*sweep,surface?53:0)+(high?0:Math.PI);
  return [r*Math.cos(a),r*Math.sin(a),tangent*180/Math.PI];
}

function tailwind(high,east){
  const y=high===east?-75:75,dir=east?1:-1;
  return group(
    box(-75,-15,150,30,"#091425ed","#638cae",15)+
    line(-62*dir,0,-31*dir,0,blue,1.5,"5 3")+
    overhead(-11*dir,0,44,east?90:270)+
    arrow(17*dir,0,61*dir,0,gold,2.8,8),0,y);
}

function area(high,mode,steps){
  const surface=mode==="sfc",route=mode==="east"||mode==="west",east=mode==="east";
  const col=high?blue:red;
  let art=ring.map(r=>dot(0,0,r,col+"06","none")+
    `<circle r="${r}" fill="none" stroke="${surface?"#839bb6":"#6a829b"}" stroke-width="1.15" ${surface?'stroke-dasharray="3.5 4"':""}/>`).join("");
  for(let i=0;i<(surface?4:3);i++){
    if(surface)art+=path(poly(Array.from({length:37},(_,k)=>windPoint(i,k/36,true,high).slice(0,2))),gold+"a6",1.65);
    const count=surface?2:i+3;
    for(let k=0;k<count;k++){
      steps.push(t=>windPoint(i,((k+.5)/count+t*(surface ? .19 : .074))%1,surface,high));
      art+=`<path data-flow d="M-5-4L5 0L-5 4L-3 0Z" fill="${gold}" stroke="#141b21" stroke-width=".65"/>`;
    }
  }
  const direction=high?"Clockwise":"Counterclockwise";
  const side=high===east?"North":"South";
  const system=high?"high":"low";
  return group(art+dot(0,0,19,col+"12",col+"80",1)+label(0,7,high?"H":"L",col,"middle",23)+
    label(0,-101,route?side+" of "+system:high?"High pressure":"Low pressure",ink,"middle",15)+
    (route?tailwind(high,east):"")+
    label(0,110,direction+(surface?(high?", out":", in"):""),dim,"middle",14.5),
    high?90:270,124);
}

export function mount(host,{initial}={}){
  const {F,svg,draw}=weatherWindow(host,"circ","Northern Hemisphere",248,"North up");
  const clock=sceneClock(F);
  const captions={
    sfc:["Wind cuts across the rings",
      "Near the ground, friction slows the air. The sideways Coriolis deflection weakens while the pressure gradient still pushes toward lower pressure. Air spirals out of the high and into the low.",
      "Follow a gold arrow across the dashed lines of equal pressure. Compare the paths aloft."],
    aloft:["Wind follows the rings",
      "Above the friction layer, large-scale winds tend to run nearly parallel to lines of equal pressure at a given altitude. The high turns clockwise and the low turns counterclockwise.",
      "Imagine flying east. Where do the arrows point the same way as your airplane?"],
    east:["Eastbound with a tailwind",
      "In this winds-aloft example, air flows east across the north side of the high and the south side of the low. That wind comes from the west.",
      "Reverse your direction. Check the actual route forecast before choosing an altitude."],
    west:["Westbound with a tailwind",
      "Air flows west across the south side of the high and the north side of the low. The pressure systems have kept their rotation. You changed which winds help you.",
      "This sketch shows a pattern aloft. Use the forecast along your route, including any hazards."]
  };
  function show(mode){
    const steps=[], [title,detail,tip]=captions[mode];
    const art=many(12,i=>line(15+i*30,0,15+i*30,248,"#273d545e",.8))+
      many(8,i=>line(0,19+i*30,360,19+i*30,"#273d545e",.8))+
      area(true,mode,steps)+area(false,mode,steps);
    draw(art,"Northern Hemisphere, north up. "+detail,title,detail,tip);
    const heads=svg.querySelectorAll("[data-flow]");
    clock.update=t=>steps.forEach((step,i)=>{
      const [x,y,a]=step(t);
      heads[i].setAttribute("transform",`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)})`);
    });
    clock.update(clock.seconds);
  }
  const start=Object.hasOwn(captions,initial?.mode)?initial.mode:"sfc";
  chips(F.ctrl,[["sfc","Surface"],["aloft","Aloft"],["east","Fly east"],["west","Fly west"]],start,show,{label:"Airflow and winds aloft"});
  show(start);
  return F;
}
