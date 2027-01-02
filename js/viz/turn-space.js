// A coordinated, constant-speed, level 90° turn through still air.
// Both traces begin at the same point with bank established. No roll-in
// or roll-out segment. Distances refer to the CG, not the drawn wingspan.
import { frame,slider,chips } from "./base.js?v=c2f8d58401";
import { s } from "../core/util.js?v=c2f8d58401";
import { box,label,line,path,grid,ink,blue,dim,gold } from "./plot.js?v=c2f8d58401";
import { overhead,tailView,edge,steel } from "./drafting.js?v=c2f8d58401";

import {levelTurn} from "./turn-rate.js?v=c2f8d58401";
export {levelTurn};
const ft=x=>Math.round(x).toLocaleString("en-US")+" ft";
const k=.046, start=28, bottom=221;
const arc=r=>`M${start} ${bottom}a${r} ${r} 0 0 1 ${r} -${r}h20`;

function map(){
  const river="M-9 117Q44 140 62 85C78 23 157 130 176 90Q208 11 228 78";
  return box(0,34,232,220,"#0c1b28","none",0)+
    path("M0 80L43 43 105 68 135 35M0 141L63 129 119 164 121 255M133 255L132 167 234 140M28 255L38 177 94 142",edge,.85)+
    path(river,"#2a4f65",6)+path(river,"#112e46",3.4)+
    grid(3,48,230,184,10,8)+
    line(12,18,31,18,gold,2.6)+label(38,23,"Your turn",gold,"start",14)+
    line(140,18,163,18,blue,2,"4 3")+label(171,23,"90 KTAS",blue,"start",14)+
    path("M214 192V156L210 165L214 161L218 165L214 156",steel,1.3,steel)+label(214,147,"N",ink,"middle",13)+
    line(0,34,360,34,edge)+line(232,34,232,254,edge)+
    path(`M149 225v5h${k*1000}v-5`,dim,1.5)+label(172,247,"1,000 ft",dim,"middle",13);
}
export function mount(host,opts={}){
  const F=frame(host,{cls:"principle turn-space capin",heading:true,corners:{tl:"Room to turn",tr:"PHAK 5"}});
  const plot=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  plot.innerHTML=map();
  const overlay=s("g",{},plot);
  const bank=chips(F.ctrl,[[20,"20°"],[30,"30°"],[45,"45°"]],opts.draft?.state?.bank??30,draw,{label:"Bank angle"});
  const speed=slider(F.ctrl,{label:"True airspeed",min:80,max:120,step:5,value:opts.draft?.state?.speed??120,fmt:v=>v+" kt",oninput:draw});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const a=+bank.value,v=speed.value,p=levelTurn(v,a),ref=levelTurn(90,a);
    const r=p.feet*k,x=start+r,y=bottom-r;
    const radius=ft(p.feet),rate=p.deg.toFixed(1)+"°/s",time=p.seconds.toFixed(1)+" s";
    const change=Math.round(Math.abs(p.feet/ref.feet-1)*100);
    const title=v===90?"Both paths coincide at 90 kt":`${change}% ${v>90?"more":"less"} radius at ${v} kt`;
    // The square corner is the center of this turn. Connect it to the
    // path at both ends without implying either line is a flight path.
    overlay.innerHTML=line(start,bottom,x,bottom,dim,1.3,"3 3")+
      line(x,bottom,x,y,dim,1.3,"3 3")+
      path(`M${x-6} ${bottom}v-6h6`,gold,1.35)+
      path(arc(r),gold,2.8)+
      `<g stroke-dasharray="4 4">${path(arc(ref.feet*k),blue,2.2)}</g>`+
      overhead(start,bottom,51)+overhead(x+11,y,52,90)+
      line(241,83,352,83,steel,.85,"3 4")+tailView(297,82,a,.29)+
      label(296,51,a+"° bank",ink,"middle",14)+
      [["Radius",radius],["Turn rate",rate],["90° turn",time]].map(([key,val],i)=>
        label(296,137+43*i,key,dim,"middle",13)+label(296,159+43*i,val,i?ink:gold,"middle",16)).join("");
    plot.setAttribute("aria-label",`${v} knots true, ${a}° of bank. Radius ${radius}, rate ${rate}, 90° in ${time}. ${title}.`);
    F.explain(`<b>${title}</b><p>The small square marks the center of your turn. The distance from there to the gold curve is your radius. ${v===90?"Change the airspeed and see how the gold path moves.":`At ${a}° of bank, compare ${radius} at ${v} kt with ${ft(ref.feet)} at 90 kt.`}</p><p class="assumptions">Steady, coordinated level turns in still air. Bank is already set. Aircraft enlarged for visibility.</p>`);
  }
  draw();
  return {destroy(){
    if(opts.draft)opts.draft.state={bank:bank.value,speed:speed.value};
    F.destroy();
  }};
}
