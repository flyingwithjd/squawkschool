// Share the seated view between Taxi wind and the hands-on control lesson.
// The travel is exaggerated so forward/back remains legible in a phone inset.
import {box,dot,group,line,path,many,gold} from "./plot.js?v=9607af86fd";
import {steel,edge,shadow,metal,flip,yoke} from "./drafting.js?v=9607af86fd";
import {s} from "../core/util.js?v=9607af86fd";

const screw=(x,y)=>dot(x,y,3.3,shadow,steel)+line(x-2,y+1,x+2,y-1,steel);
export function drawYoke(parent){
  const svg=s("svg",{viewBox:"0 0 220 170",width:"100%",height:"100%","aria-hidden":true},parent);
  const panel=path("M6 6H214V27H141L131 39H89L79 27H6Z",edge,1.2,"#142438")+
    screw(18,16)+screw(202,16)+path("M31 17H83M137 17H189",edge,1.4)+
    box(94,10,32,22,shadow,steel,7)+line(107,5,113,5,gold,2);
  const travel=path("M0 0V60",edge,1)+many(7,i=>line(0,i*10,i===3?9:4,i*10,i===3?steel:edge,1.4));
  svg.innerHTML=panel+group(travel,8,63)+group(flip(travel),212,63);
  const shaft=s("g",{},svg);
  shaft.innerHTML=box(-9,0,18,1,"#17293c","none",0)+
    many(4,i=>line([-9,-5,3,9][i],0,[-9,-5,3,9][i],1,i===1?metal:edge,i===1?1.7:1.2));
  const witness=s("g",{},svg);
  witness.innerHTML=path("M6 0H18 M202 0H214",gold,3);
  const wheel=s("g",{class:"pf-wheel"},svg);
  wheel.innerHTML=yoke(0,0,0,1,"var(--rim,#bfd4eb)","var(--grip,#182c42)");
  return (roll,pull)=>{
    const scale=1.49+.19*pull, y=93+16*pull;
    shaft.setAttribute("transform",`translate(110 14) scale(1 ${y-14})`);
    wheel.setAttribute("transform",`translate(110 ${y}) rotate(${40*roll}) scale(${scale})`);
    wheel.classList.toggle("active",Math.abs(roll)>.05||Math.abs(pull)>.05);
    witness.setAttribute("transform",`translate(0 ${93+pull*30})`);
  };
}

export function drawPedals(parent){
  const svg=s("svg",{viewBox:"0 0 220 110",width:"100%",height:"100%","aria-hidden":true},parent);
  const rails=path("M-11 3L-15 107H15L11 3Z",edge,1,shadow)+
    many(2,i=>path(`M${i?6:-6} 5L${i?9:-9} 106`,steel,1.4));
  const pedal=path("M-23 -30L-16 -36H16L23 -30 27 26 22 34H-22L-27 26Z",metal,1.8,"#13273b")+
    path("M-19 -25L-14 -30H14L19 -25 20 -5H-20Z M-20 5H20L22 25H-22Z",steel,1,shadow)+
    many(4,i=>line(-15,-23+i*4,15,-23+i*4,steel,1.5))+
    many(5,i=>line(-13+i*6.5,10,-14+i*7,21,edge,1.8))+
    path("M-29 -3H29V3H-29Z",metal,1.15,"#334d62")+screw(-21,0)+screw(21,0)+
    path("M-26 29H26",steel,1.2);
  const sides=[-1,1].map(d=>{
    const x=110+52*d;
    s("g",{transform:`translate(${x} 0)`},svg).innerHTML=rails;
    const face=s("g",{class:"pf-pedal"},svg);
    face.innerHTML=pedal;
    return {x,d,face};
  });
  return yaw=>{
    for(const {x,d,face} of sides){
      const p=d*yaw;
      face.setAttribute("transform",`translate(${x-d*p*3} ${54-p*15}) scale(${1-.095*p})`);
      face.classList.toggle("active",p>.05);
    }
  };
}
