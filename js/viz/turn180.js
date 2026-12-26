// AFH 18. A turn is conditional on terrain and a safe route. Compare the
// same time in a moving air mass and in still air. No predicted cloud edge.
import {slider,chips} from "./base.js?v=ca0d48736e";
import {weatherWindow} from "./weather-window.js?v=ca0d48736e";
import {levelTurn} from "./turn-rate.js?v=ca0d48736e";
import {headingText} from "./magnetic-card.js?v=ca0d48736e";
import {hi} from "./round-gauges.js?v=ca0d48736e";
import {edge,steel,halo,overhead,shadow} from "./drafting.js?v=ca0d48736e";
import {box,arrow,line,dot,path,label,poly,grid,many,group,ink,dim,gold,blue,rad} from "./plot.js?v=ca0d48736e";

const speed=100;
export function reversal(bank,wind,degrees){
  const {deg,feet}=levelTurn(speed,bank),r=feet*.3048/1852;
  const seconds=degrees/deg,drift=wind*seconds/3600;
  return {heading:90+degrees,deg,seconds,drift,east:r*Math.sin(rad(degrees)),south:r*(1-Math.cos(rad(degrees)))+drift};
}
function airplane(cx,cy,heading){
  // Keep the projecting nose and the rear stabilizer legible at map scale.
  return halo(cx,cy,25,gold)+dot(cx,cy,19,shadow,gold+"a8",1)+
    group(path("M-2 -4V-10L0 -12 2 -10V-4H16V-1L2 0 1 8H5V10H-5V8H-1L-2 0 -16 -1V-4Z",gold,.8,"#bb8541")+
      path("M-3 -12H3M-1.6 -6H1.6",ink,1.1),cx,cy,heading)+overhead(cx,cy,40,heading);
}
const scale=44, x=88, y=41;
const at=({east,south})=>[x+east*scale,y+south*scale];
const nm=d=>Math.abs(d).toFixed(2)+" NM";
const clock=s=>Math.floor(Math.round(s)/60)+":"+String(Math.round(s)%60).padStart(2,"0");
const windText=w=>w===0?"Calm":Math.abs(w)+" kt from "+(w>0?"N":"S");
const moves=n=>n?nm(n)+(n>0?" S":" N"):"None";
function map(bank,wind,deg,p){
  const [cx,cy]=at(p);
  const trace=(n,w)=>poly(Array.from({length:Math.ceil(n/2)+1},(_,i)=>at(reversal(bank,w,Math.min(i*2,n)))));
  const [ex,ey]=at(reversal(bank,wind,180));
  const [,ref]=at(reversal(bank,0,180));
  const drift=wind?line(54,ey,ex,ey,blue,1.2,"3 3")+line(54,ref,ex,ref,steel,1.3,"3 3")+
    arrow(54,ref,54,ey,blue,2,5):"";
  const swath="M-12 103L41 107 69 91 127 107 171 81 215 86";
  return box(0,0,210,260,"#0c1a2b","none",0)+
    path("M18 0L31 58 46 75 68 75 115 124 139 178 183 198 202 224 M158 0V60L199 97 M2 160L57 167 123 154 162 160 210 125 M124 226L149 203 198 208",edge+"8c",1)+
    path(swath,"#233e57",5)+path(swath,"#103048",2.6)+
    grid(0,0,209,242,9,11)+
    // Wind acts on entry too, while the nose is still pointing east.
    arrow(6,y-82*wind/speed,x-10,y-10*wind/speed,dim,1.8,6)+
    dot(x,y,3,gold)+path(trace(180,wind),gold+"59",3)+
    (wind?`<path d="${trace(180,0)}" stroke="${dim}" stroke-width="1.45" fill="none" stroke-dasharray="4 4"/>`:"")+
    drift+dot(ex,ey,3,gold)+
    (deg?path(trace(deg,wind),gold,3.3):"")+
    line(117,231,161,231,ink,1.5)+many(2,i=>line(117+i*44,227,117+i*44,235,ink,1.5))+
    label(139,249,"1 NM",dim,"middle",15)+label(189,23,"N",ink,"middle",15)+arrow(189,55,189,30,ink,1.4,6)+
    (wind?many(3,i=>arrow(184+i*7,wind>0?194:222,184+i*7,wind>0?222:194,blue,1.4,5)):"")+
    airplane(cx,cy,p.heading);
}
export function mount(host,{draft={},initial}={}){
  const {F,draw,svg}=weatherWindow(host,"lost-horizon","Track in a turn",308,"AFH 18");
  let bank=draft.bank??10,wind=draft.wind??16;
  const progress=slider(F.ctrl,{label:"Heading change",min:0,max:180,step:5,value:draft.degrees??initial?.degrees??90,fmt:v=>v+"°",oninput:render});
  chips(F.ctrl,[[5,"5° bank"],[10,"10° bank"]],bank,v=>{bank=v;render();},{label:"Established right bank"});
  chips(F.ctrl,[16,0,-16].map(w=>[w,windText(w)]),wind,v=>{wind=v;render();},{label:"Wind blowing from"});
  function render(){
    const degrees=progress.value,p=reversal(bank,wind,degrees),hdg=headingText(p.heading);
    Object.assign(draft,{bank,wind,degrees});
    const south=nm(p.south),shift=moves(p.drift);
    const art=map(bank,wind,degrees,p)+
      line(210,0,210,255,edge)+label(285,163,hdg,ink,"middle",21)+
      label(285,190,speed+" KT TAS",dim,"middle",15)+
      label(285,213,"R "+bank+"° BANK",dim,"middle",15)+
      label(285,237,p.deg.toFixed(2)+"°/s",gold,"middle",18)+
      box(0,256,360,52,shadow,"none",0)+line(0,256,360,256,edge)+
      [["TIME",clock(p.seconds)],["WIND DRIFT",shift],["FROM START",nm(Math.hypot(p.south,p.east))]].map(([key,val],i)=>{
        const a=[49,171,298][i];
        return label(a,275,key,dim,"middle",14)+label(a,298,val,i===1?blue:ink,"middle",17);
      }).join("");
    const headline=degrees===180?"Opposite heading, different track":degrees===0?"A turn needs room":"Watch the heading and track";
    const detail=degrees===180?`At ${hdg} you’re ${south} south of the turn entry. Even in calm air the turn moves you two radii sideways. You still need a safe route to visual conditions.`:
      "The airplane starts eastbound at 090°. Gold traces the ground track. "+(wind?"The dashed line shows calm air. The blue arrow measures drift by the end of the turn.":"Try adding wind. It shifts your path even with the same bank and heading change.");
    draw(art,`${windText(wind)}. From 090° in a ${bank}° right bank. After ${Math.round(p.seconds)} seconds, heading ${hdg}, ${nm(p.east)} east and ${south} ${p.south<0?"north":"south"} of the start. Displacement due to wind ${shift}.`,
      headline,detail,"Assume a safe route confirmed for this example. Level, coordinated turn at 100 kt true airspeed. Roll-in and rollout time excluded.");
    const face=hi(p.heading);
    for(const [k,v] of Object.entries({x:218,y:6,width:134,height:134,"aria-hidden":true}))face.setAttribute(k,v);
    svg.append(face);
  }
  render();
  return F;
}
