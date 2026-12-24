// 172S NAV III §§3 and 7. A wall separates the airstreams. The alert
// follows cabin gas concentration while the exposure history persists.
import {ALARM, cleanCabin, airControls, airStep, coNote} from "./cabin-co.js?v=0307e35d86";
import {frame, loop} from "./base.js?v=0307e35d86";
import {s, reduced} from "../core/util.js?v=0307e35d86";
import {ink,dim,gold,blue,bg,red,line,path,box,dot,arrow,label,many,grid} from "./plot.js?v=0307e35d86";
import {steel,metal,edge,bracket,halo} from "./drafting.js?v=0307e35d86";

const stream=(d,c)=>`<path d="${d}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none" stroke-dasharray="4 12" class="air-dots"/>`;
const channel=(d,c=edge,w=17)=>path(d,steel,w+2.5)+path(d,bg,w)+path(d,c+"25",w-2);
const gate=(x,y,open)=>{
  const dx=open?10:0,dy=open?0:10;
  return line(x-dx,y-dy,x+dx,y+dy,bg,5.5)+line(x-dx,y-dy,x+dx,y+dy,open?ink:red,3)+dot(x,y,3.4,bg,metal,1.8);
};
const inlet="M12 53H39Q63 53 63 77V89";
const vent="M21 228H272Q306 228 306 194V178";
const tailpipe="M182 128H228Q248 128 248 148V191";
const outlet="M190 90H270Q304 90 304 117V144";
function cutaway({crack,air,heat,vents}){
  const c=crack?red:gold;
  return grid(8,8,344,229,12,8).replaceAll("#263b50","#263b5066")+
    bracket(8,8,344,235,9)+
    channel(inlet,blue)+channel(tailpipe,red,21)+channel(outlet,c)+channel(vent,blue)+
    box(38,75,176,104,"#193047",metal,15)+
    many(7,i=>dot(57+i*23,78,1,steel)+dot(57+i*23,176,1,steel))+
    box(45,82,162,90,"#533625",edge,11)+
    path("M48 111V86H55V71H71V88H46M207 100H199V84H207V82H220V98H207","none",0,"#1d3f58")+
    path("M186 83H226V97H186","none",0,"#533625")+
    path("M12 117H55Q62 117 65 110Q67 104 79 104H171Q190 104 190 117H219V139H190Q190 152 171 152H80Q67 152 65 145Q63 139 55 139H12",metal,2,"#49222a")+
    many(3,i=>box(85+i*34,109,8,38,"#6c3b37","#e88460",2)+many(4,j=>line(85+i*34,114+j*9,93+i*34,114+j*9,bg,2)))+
    stream("M13 128H225Q248 128 248 151V193",red)+arrow(248,186,248,197,red,2)+
    label(7,103,"Exhaust",red,"start",13)+arrow(12,128,31,128,red,2)+
    label(14,32,"Outside air",blue,"start",14)+label(171,65,"Shroud",ink,"middle",14)+line(171,68,171,77,dim,1)+
    label(259,33,"Heat valve",heat?gold:dim,"middle",14)+line(258,39,258,78,steel,1)+
    label(122,201,"Muffler",ink,"middle",14)+path("M122 188V152",dim,1)+dot(122,152,2.4,dim)+
    label(238,212,"Overboard",red,"middle",13)+
    (heat?stream(inlet,blue)+arrow(13,53,32,53,blue,2)+
      stream("M64 90H193",gold)+stream("M60 90Q50 90 50 105M51 147Q51 164 67 164H190Q201 164 201 146M202 112V90",gold)+
      stream(outlet,c)+arrow(304,126,304,142,c,2):"")+
    (crack?halo(123,104,30,red)+path("M121 114L128 108L119 104L124 99L119 94",bg,6)+path("M121 114L128 108L119 104L124 99L119 94",red,2.5)+
      stream(heat?"M131 114Q127 91 154 87L203 87":"M131 114Q127 91 154 87",red)+
      label(152,32,"Leak",red,"middle",15)+path("M151 39L117 54L117 90",red,1.4)+dot(117,90,2.5,red):"")+
    gate(258,90,heat)+
    label(16,215,"Cabin air",blue,"start",14)+
    (air?stream(vent,blue)+arrow(288,224,299,215,blue,2)+arrow(305,193,305,179,blue,2):"")+
    gate(164,228,air)+
    box(267,145,78,32,bg,vents?blue:steel)+label(306,166,"Cabin",ink,"middle",15)+
    (vents?many(2,i=>arrow(342,154+i*13,356,154+i*13,blue,1.5,5)):"");
}
export function mount(host,{initial}={}){
  const f=frame(host,{cls:"capin cabinheat sys-section",heading:true,corners:{tl:"Heat exchanger",tr:"172S · POH 7"}});
  const art=s("svg",{viewBox:"0 0 360 306",role:"img"},f.stage);
  const diagram=s("g",{},art), gauge=s("g",{},art);
  const m=cleanCabin();
  if(initial?.cabin==="leak") {
    m.crack=true;
    airStep(m,0,true);
  }
  if(initial?.cabin==="ventilated")
    Object.assign(m,{heat:false,air:true,vents:true,crack:true,exposed:true});
  const tell=airControls(f,m,draw);
  let last=-1;
  const animate=loop(f,(_,dt)=>{
    const more=airStep(m,dt/1000,reduced());
    detector();
    return more;
  });
  function detector(){
    const ppm=Math.round(m.ppm);
    if(ppm===last)return;
    last=ppm;
    const alarm=ppm>=ALARM;
    const c=alarm?red:m.exposed?gold:blue;
    gauge.innerHTML=box(10,254,340,43,"#0a111a",edge,6)+
      label(22,281,"Cabin CO",dim,"start",14)+
      label(168,282,ppm+" ppm",ink,"middle",17)+
      box(223,262,119,28,alarm?"#50231c":"#192838",c+"55",4)+
      label(282,281,alarm?"CO LVL HIGH":m.exposed?"Exposed":"Alert ≥ 50",c,"middle",14);
    tell();
  }
  function draw(){
    diagram.innerHTML=cutaway(m);
    art.setAttribute("aria-label",(m.crack?"Crack in muffler. ":"Intact muffler. ")+(m.heat?(m.crack?"Exhaust entering heat duct. ":"Warm air flows to cabin. "):"Heat valve shut. ")+(m.air?"Cabin air open. ":"Cabin air closed. ")+(m.vents?"Vents and windows open. ":"")+(m.exposed?"Exposure suspected.":""));
    last=-1;
    detector();
    animate.start();
  }
  f.explain(`<p>Blue shows fresh air. Amber shows heated air. Red follows exhaust. Watch which gases can reach the cabin.</p><details><summary>Detector and aircraft limits</summary><p>${coNote} <span class="src">POH 3, 7 · PHAK 17</span></p></details>`);
  draw();
  return { destroy:()=>f.destroy() };
}
