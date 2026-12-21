// PHAK 5, AFH 10. Level, steady and coordinated in still air.
// Speed changes the radius and turn rate, not the required load at a given bank.
import {frame,slider} from "./base.js?v=c7741bf882";
import {s} from "../core/util.js?v=c7741bf882";
import {line,rad,label,box,dot,path,arrow,group,many,gold,ink,blue,dim} from "./plot.js?v=c7741bf882";
import {ridges,edge,steel,shadow,tailView} from "./drafting.js?v=c7741bf882";
import {levelTurn} from "./turn-space.js?v=c7741bf882";

const cx=165, cy=119, unit=76;
export function turnForces(bank,kt) {
  const n=1/Math.cos(rad(bank)), v=levelTurn(kt,bank);
  return {load:n,lift:2000*n,side:2000*Math.tan(rad(bank)),stall:Math.sqrt(n),rate:v.deg,radius:bank?v.feet:null};
}

const lbs=l=>Math.round(l).toLocaleString("en-US")+" lb";
function vectors(a,{lift,side}) {
  const x=cx+unit*side/2000, y=cy-unit;
  const tag=(x,y,t,c,w)=>box(x-w/2,y-16,w,22,shadow,c+"70",5)+label(x,y,t,c,"middle",14);
  return tailView(cx,cy,a,.61)+
    line(cx-7,cy-unit,cx+7,cy-unit,blue,2)+
    (a?line(cx,cy,cx,y,blue,2.3,"4 3")+line(cx,y,x,y,blue,1.8,"4 3"):"")+
    arrow(cx,cy,cx,cy+unit,ink,2.6,9)+arrow(cx,cy,x,y,gold,3,9)+dot(cx,cy,3.8,shadow,ink)+
    tag(x,28,"Lift "+lbs(lift),gold,118)+tag(cx,215,"Weight 2,000 lb",ink,134)+
    (a>=20?path("M6 115h24M6 122h24",steel,.9)+label(17,101,a+"°",ink,"middle",14):"");
}

export function mount(host) {
  const F=frame(host,{cls:"principle turn-load capin",heading:true,corners:{tl:"Hold altitude",tr:"AFH 10 · PHAK 5"}});
  const svg=s("svg",{class:"full",role:"img",viewBox:"0 0 360 310"},F.stage);
  svg.innerHTML=box(0,119,360,110,"#122337","none",0)+ridges(119,29)+
    many(10,i=>line(180+(i-4.5)*25,120,180+(i-4.5)*95,229,"#1d344d",.8))+
    many(5,i=>line(0,120+i*i*6,360,120+i*i*6,"#1d344d",.8))+
    line(0,cy,360,cy,steel,1,"5 5")+line(0,229,360,229,edge);
  const layer=s("g",{},svg);
  const bank=slider(F.ctrl,{label:"Bank",min:0,max:60,step:5,value:45,fmt:v=>v+"°",oninput:draw});
  const speed=slider(F.ctrl,{label:"True airspeed",min:80,max:120,step:5,value:100,fmt:v=>v+" kt",oninput:draw});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const a=bank.value,v=speed.value,p=turnForces(a,v);
    const values=[["Load",p.load.toFixed(2)+" g"],["Stall speed","+"+Math.round((p.stall-1)*100)+"%"],
      ["Turn rate",p.rate.toFixed(1)+"°/s"],["Radius",p.radius?Math.round(p.radius).toLocaleString("en-US")+" ft":"Straight"]];
    layer.innerHTML=vectors(a,p)+values.map(([name,val],i)=>group(
      label(12,0,name,dim,"start",14)+label(168,0,val,i<2?gold:ink,"end",15),i%2*180,259+35*Math.floor(i/2))).join("");
    const cue=a?"Lift still supports 2,000 lb":"Lift acts straight up";
    const body=a?`The blue dashes show how the lift splits. The vertical part stays at 2,000 lb. The sideways force of ${lbs(p.side)} turns the airplane.`:
      "With the wings level, the full 2,000 lb acts vertically. Tip the wing and watch how much more lift it takes to hold altitude.";
    svg.setAttribute("aria-label",`Rear view. ${a}° of bank at ${v} kt true. Lift ${lbs(p.lift)}. ${body} ${values.map(r=>r.join(" ")).join(". ")}.`);
    F.explain(`<b>${cue}</b><p>${body}</p><p class="assumptions">Steady, coordinated flight in still air. Stall speed change is relative to 1 g. Use 60° only for comparison here.</p>`);
  }
  draw();
  return {destroy(){F.destroy();}};
}
