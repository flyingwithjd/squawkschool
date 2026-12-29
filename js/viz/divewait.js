// The AIM uses the maximum planned MSL altitude, even with a pressurized
// cabin. The path below the surface is a schematic, never a dive schedule.
import {boat,diver} from "./health-art.js?v=f818a7bc6f";
import {chips,slider} from "./base.js?v=f818a7bc6f";
import {weatherWindow} from "./weather-window.js?v=f818a7bc6f";
import {path,line,box,label,dot,many,num,gold,ink,blue,dim} from "./plot.js?v=f818a7bc6f";
import {ridges,aircraft,shadow,steel,edge} from "./drafting.js?v=f818a7bc6f";
import {sea} from "./weather-art.js?v=f818a7bc6f";

function scene(msl,stop,wait,elapsed){
  const marker=18+13.5*elapsed;
  const y=122-msl/125,limit=122-8000/125;
  const trace=stop?"M127 204L154 177H186L225 128":"M127 204L225 128";
  return box(0,0,360,122,"#122136","none",0)+ridges(122,27)+
    line(7,limit,msl>=6000&&msl<=10000?120:353,limit,steel,1.1,"4 3")+
    label(14,limit-7,"8,000 ft",dim,"start",15)+
    label(346,y+5,num(msl)+" ft",gold,"end",16)+
    line(232,y,253,y,gold,1.5)+aircraft(177,y,106)+
    box(0,122,360,100,"#0d2639","none",0)+sea(0,122,360)+
    many(6,i=>path(`M${16+34*i} 132l-34 90h${10+i%2*15}l30 -90Z`,"none",0,"#76cffe0a"))+
    path("M0 208L31 203 47 205 65 201 92 207 114 204 143 210 190 208 210 211 250 206 309 207 330 203 360 206V226H0Z",edge,1,"#122031")+
    boat()+diver()+path(trace,blue,1.65)+
    (stop?line(154,177,186,177,gold,3.5)+dot(154,177,3,gold)+dot(186,177,3,gold):"")+
    path("M216 129L225 128 223 137",blue,1.7)+
    label(346,155,"Decompression",dim,"end",14)+
    label(346,175,stop?"Stop required":"No stop needed",stop?gold:ink,"end",14)+
    box(0,219,360,76,shadow,edge,0)+label(16,240,elapsed+" h since dive",ink,"start",14)+
    label(344,240,"AIM ≥ "+wait+" h",gold,"end",16)+
    many(24,i=>box(18+13.5*i,250,12,10,i<wait?"#886235":"#1d3046",i<wait?gold:edge,1.25))+
    line(marker,249,marker,262,shadow,4)+line(marker,249,marker,262,ink,2)+
    path(`M${marker-5} 244h10l-5 6Z`,"none",0,ink)+
    [0,6,12,18,24].map(t=>label(t===24?338:18+t*13.5,281,t+" h",t===wait?gold:dim,"middle",14)).join("");
}
export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"dive","Single scuba dive",295,"AIM 8-1-2");
  const dive=chips(F.ctrl,[["n","No stop required"],["d","Stop required"]],initial.stop?"d":"n",render,{label:"Required decompression stop"});
  const alt=slider(F.ctrl,{label:"Highest altitude",min:4000,max:12000,step:500,value:initial.altitude??8000,fmt:t=>num(t)+" ft MSL",oninput:render});
  const hours=slider(F.ctrl,{label:"Since surfacing",min:0,max:24,step:1,value:initial.hours??15,fmt:n=>n+" h",oninput:render});
  function render(){
    const stop=dive.value==="d",msl=alt.value,high=msl>8000,wait=stop||high?24:12;
    const reason=high?"Above 8,000 ft MSL, the AIM recommends at least 24 hours after any scuba dive. Even a pressurized airplane could lose cabin pressure.":
      stop?"The dive required a decompression stop. Even on the lower route, the AIM recommends at least 24 hours. A dive medicine specialist may recommend longer.":
      "No decompression stop was required and the flight stays at or below 8,000 ft MSL. The AIM recommends at least 12 hours. Try 8,500 ft.";
    const elapsed=hours.value;
    const difference=elapsed<wait?`${wait-elapsed} h short of the AIM minimum`:"AIM minimum reached";
    draw(scene(msl,stop,wait,elapsed),elapsed+" hours since surfacing. "+(stop?"With":"Without")+" a required decompression stop, then flying to "+num(msl)+" ft MSL. "+reason,
      difference,reason,
      "For planning, the FAA’s medical brochure advises at least 24 hours after any scuba dive. A timer alone can’t tell you if someone is fit to fly.");
  }
  render();
  return F;
}
