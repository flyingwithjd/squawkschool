// PHAK 5, AFH 10. Level, steady and coordinated in still air.
// Speed changes the radius and turn rate, not the required load at a given bank.
import {frame,slider} from "./base.js?v=0e62e41bda";
import {s} from "../core/util.js?v=0e62e41bda";
import {line,rad,label,box,dot,path,arrow,grid,poly,many,gold,ink,blue,dim} from "./plot.js?v=0e62e41bda";
import {ridges,edge,steel,shadow,tailView,overhead,bearing} from "./drafting.js?v=0e62e41bda";
import {levelTurn} from "./turn-space.js?v=0e62e41bda";

const cx=165, cy=119, unit=76;
export function turnForces(bank,kt,weight=2000) {
  const n=1/Math.cos(rad(bank)), v=levelTurn(kt,bank);
  return {load:n,lift:weight*n,side:weight*Math.tan(rad(bank)),stall:Math.sqrt(n),rate:v.deg,radius:bank?v.feet:null};
}

const lbs=l=>Math.round(l).toLocaleString("en-US")+" lb";
function vectors(a,{lift,side},weight) {
  const x=cx+unit*side/weight, y=cy-unit;
  const tag=(x,y,t,c,w)=>box(x-w/2,y-16,w,22,shadow,c+"70",5)+label(x,y,t,c,"middle",14);
  const end=bearing(cx,cy,270+a,111);
  const angle=a?path(`M${cx-111} ${cy}A111 111 0 0 1 ${end.join(" ")}`,blue,1.5)+
    line(...bearing(cx,cy,270+a,100),...bearing(cx,cy,270+a,117),blue,1.5)+
    tag(27,Math.min(cy-14,cy-111*Math.sin(rad(a/2))+4),a+"°",blue,43):"";
  return angle+tailView(cx,cy,a,.61)+
    line(cx-7,cy-unit,cx+7,cy-unit,blue,2)+
    (a?line(cx,cy,cx,y,blue,2.3,"4 3")+line(cx,y,x,y,blue,1.8,"4 3"):"")+
    arrow(cx,cy,cx,cy+unit,ink,2.6,9)+arrow(cx,cy,x,y,gold,3,9)+dot(cx,cy,3.8,shadow,ink)+
    tag(x,28,"Lift "+lbs(lift),gold,118)+tag(cx-32,215,"Weight "+lbs(weight),ink,134);
}

// Both traces start east, with the selected bank already established.
// Keep one scale and one clock so airspeed changes are visible on the map.
export function turnPoint(bank,kt,seconds){
  const {deg,feet}=levelTurn(kt,bank),angle=deg*seconds;
  return {
    east:bank?feet*Math.sin(rad(angle)):kt*seconds*1852/3600/.3048,
    south:bank?feet*(1-Math.cos(rad(angle))):0,
    heading:90+angle
  };
}

function tracks(a,v){
  const at=(kt,t)=>{
    const {east,south}=turnPoint(a,kt,t);
    return [16+.116*east,277+.116*south];
  };
  const trace=kt=>poly(Array.from({length:21},(_,i)=>at(kt,i/4)));
  const [x,y]=at(v,5);
  return label(32,252,v+" kt",gold,"start",14)+path(trace(v),gold,2.7)+many(4,i=>dot(...at(v,i+1),2.8,gold,shadow,1))+
    `<g stroke-dasharray="4 4">${path(trace(80),blue,1.9)}</g>`+
    dot(...at(80,5),3.4,shadow,blue,1.7)+dot(...at(v,0),3.4,ink)+
    dot(x,y,15,shadow+"cf",gold+"a5")+
    overhead(x,y,34,turnPoint(a,v,5).heading);
}

export function mount(host, {initial}={}) {
  const weight=initial?.weight??2000;
  const F=frame(host,{cls:"principle turn-load capin",heading:true,corners:{tl:"Hold altitude",tr:"AFH 10 · PHAK 5"}});
  const svg=s("svg",{class:"full",role:"img",viewBox:"0 0 360 368"},F.stage);
  svg.innerHTML=box(0,119,360,110,"#122337","none",0)+ridges(119,29)+
    many(10,i=>line(180+(i-4.5)*25,120,180+(i-4.5)*95,229,"#1d344d",.8))+
    many(5,i=>line(0,120+i*i*6,360,120+i*i*6,"#1d344d",.8))+
    line(0,cy,360,cy,steel,1,"5 5")+line(0,229,360,229,edge)+
    box(0,230,172,138,"#0a1625","none",0)+grid(11,263,150,96,8,5)+line(172,230,172,368,edge)+
    line(10,247,27,247,gold,2.6)+
    line(87,247,106,247,blue,2,"4 3")+label(111,252,"80 kt",blue,"start",14);
  const layer=s("g",{},svg);
  const bank=slider(F.ctrl,{label:"Bank",min:0,max:60,step:5,value:initial?.bank??45,fmt:v=>v+"°",oninput:draw});
  const speed=slider(F.ctrl,{label:"True airspeed",min:80,max:120,step:5,value:100,fmt:v=>v+" kt",oninput:draw});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const a=bank.value,v=speed.value,p=turnForces(a,v,weight);
    const values=[["Load",p.load.toFixed(2)+" g"],["Stall speed","+"+Math.round((p.stall-1)*100)+"%"],
      ["Turn rate",p.rate.toFixed(1)+"°/s"],["Radius",p.radius?Math.round(p.radius).toLocaleString("en-US")+" ft":"Straight"]];
    layer.innerHTML=vectors(a,p,weight)+tracks(a,v)+values.map(([name,val],i)=>{
      const y=253+i*33;
      return label(182,y,name,dim,"start",14)+label(351,y,val,i<2?gold:ink,"end",15);
    }).join("");
    const cue=a?"Lift still supports "+lbs(weight):"Lift acts straight up";
    const body=a?`The blue dashes show how the lift splits. The vertical part stays at ${lbs(weight)}. The sideways force of ${lbs(p.side)} turns the airplane.`:
      `With the wings level, the full ${lbs(weight)} acts vertically. Tip the wing and watch how much more lift it takes to hold altitude.`;
    const turn=kt=>(turnPoint(a,kt,5).heading-90).toFixed(1)+"°";
    const compare=!a?"Both tracks go straight ahead. Bank right to start the turn.":
      v===80?"Both tracks match at 80 kt. Increase speed and watch the turn open up.":
      `In 5 seconds you turn ${turn(v)} at ${v} kt. The blue track turns ${turn(80)} at 80 kt with the same load factor.`;
    svg.setAttribute("aria-label",`Rear view. ${a}° of bank at ${v} kt true. Lift ${lbs(p.lift)}. ${body} ${values.map(r=>r.join(" ")).join(". ")}. Overhead view. ${compare}`);
    F.explain(`<b>${cue}</b><p>${body}</p><p>${compare}</p><p class="assumptions">Coordinated level flight in still air. The track shows five seconds with dots one second apart. Stall speed change is relative to 1 g. Use 60° only for comparison here.</p>`);
  }
  draw();
  return {destroy(){F.destroy();}};
}
