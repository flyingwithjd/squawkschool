// Fictional plan views. Hatch direction and color follow the FAA
// Aeronautical Chart User's Guide, VFR terms and symbols, pp. 17–20.
import {chips} from "./base.js?v=826de2cfe4";
import {weatherWindow} from "./weather-window.js?v=826de2cfe4";
import {mapBackground} from "./map-ink.js?v=826de2cfe4";
import {overhead,shadow} from "./drafting.js?v=826de2cfe4";
import {line,path,label,box,dot,many,grid,group,gold,ink,poly} from "./plot.js?v=826de2cfe4";

const blue="#80c5ff",magenta="#ff9ed7";
const types={
  P:["Prohibited","P-81","Stay outside the boundary","Check the vertical limits too. To fly within this area you need authorization from the using agency. An acknowledgment from the tower does not grant it.","14 CFR 73.83 · AIM 3-4-2"],
  R:["Restricted","R-9901","Check whether restrictions apply","Compare your time and altitude with the chart table and current notices. Verify status. If restrictions apply, obtain the required advance permission from the using or controlling agency or go around.","14 CFR 73.13 · AIM 3-4-3"],
  W:["Warning","W-804","Check the offshore hazard","A W identifies a warning area extending from 3 NM offshore. Dangerous activity can take place over domestic or international waters. Check activity and consider a detour.","AIM 3-4-4"],
  MOA:["Military operations area","CYPRESS MOA","Allow for fast, maneuvering traffic","Check with Flight Service for current activity. Before flying VFR through an active MOA, contact the controlling agency for advisories. Use extreme caution even though the MOA itself requires no VFR clearance.","AIM 3-4-5"],
  A:["Alert","A-812","Scan for unusual activity","An A and number warn of concentrated training or unusual operations. Both the pilots training here and those crossing share the same collision avoidance responsibility.","AIM 3-4-6"],
  NSA:["National security area","AVOID FLIGHT","Plan to avoid the area","Look for the security note alongside the broken magenta boundary. Voluntary avoidance can become mandatory under a temporary prohibition. Check NOTAMs.","AIM 3-4-8 · 14 CFR 99.7"],
  CFA:["Controlled firing area","","No boundary on the chart","The spotters or radar watch for approaching aircraft. They suspend the hazardous activity immediately if an airplane might be approaching. The CFA itself requires no route change.","AIM 3-4-7"]
};
const outline=[[97,34],[200,20],[273,52],[249,164],[161,179],[93,151]];
function hatched(color){
  const ticks=outline.map(([x,y],i)=>{
    const [a,b]=outline[(i+1)%outline.length],d=Math.hypot(a-x,b-y),n=Math.round(d/4);
    return group(many(n,j=>line((j+.5)*d/n,0,(j+.5)*d/n,7,color,1.2)),x,y,Math.atan2(b-y,a-x)*180/Math.PI);
  }).join("");
  return path(poly(outline)+"Z",color,1.7,color+"11")+ticks;
}
const coast=path("M56 -3L48 20Q52 48 61 50T65 80L49 101Q56 116 53 131L47 142 63 172 70 210H365V-6Z","#72b6e3",1.4,"#102e47")+
  path("M62 0L54 19Q58 43 66 46T71 86L57 104Q65 118 62 129L55 143 68 169 75 203","#436a90",1.2)+
  many(39,i=>{const x=82+i*19%277,y=12+i*33%190;return line(x,y,x+10+i%10,y,"#244764",1);});
function area(k,text){
  const color=["P","R","W"].includes(k)?blue:magenta;
  let boundary="",name="";
  if(k!=="CFA"){
    boundary=k==="NSA"?`<path d="${poly(outline)}Z" stroke="${magenta}" stroke-width="3" stroke-dasharray="12 6" fill="${magenta}0d"/>`:hatched(color);
    const w=text.length*10+18;
    name=box(182-w/2,59,w,26,shadow,"none",4)+label(182,78,text,color,"middle",17);
  }
  const course=line(64,107,335,107,shadow,4)+line(64,107,335,107,gold,1.9,"7 4")+
     dot(333,107,5,shadow,gold,2)+dot(333,107,1.6,gold)+
     overhead(38,107,66,90);
  return grid(0,0,360,204,12,7)+mapBackground()+(k==="W"?coast:"")+
    boundary+name+course+
    box(91,122,178,26,shadow,"none",4)+label(180,140,k==="CFA"?"No chart symbol":"Planned track →",k==="CFA"?ink:gold,"middle",16);
}
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"sua-chart","Practice chart",204,"Plan view");
  const opt=chips(F.ctrl,["P","R","W","A","MOA","NSA","CFA"],initial?.area??"R",render,{label:"Area type"});
  for(const b of opt.el.children)b.setAttribute("aria-label",b.dataset.v+" · "+types[b.dataset.v][0]);
  function render(){
    const k=opt.value,[type,symbol,decision,info,ref]=types[k];
    const mark=k==="CFA"?"No chart symbol.":k==="NSA"?"Broken magenta boundary with an avoidance note.":
      (["P","R","W"].includes(k)?"Blue":"Magenta")+" hatching, labeled "+symbol+".";
    F.root.querySelector(".tr").textContent=k==="CFA"?"Uncharted":k==="NSA"?"Dashed":["P","R","W"].includes(k)?"Blue":"Magenta";
    draw(area(k,symbol),`${type}. ${mark} A planned eastbound route crosses here.`,type,decision+". "+info,ref+" · Fictional area");
  }
  render();
  return {destroy(){F.destroy();}};
}
