// The width and times are invented for this example. A charted
// centerline alone cannot answer how far training activity extends.
import {chips} from "./base.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {mapBackground} from "./map-ink.js?v=9342e66129";
import {overhead,shadow,steel} from "./drafting.js?v=9342e66129";
import {line,path,box,dot,label,gold,blue,grid,ink,arrow,group} from "./plot.js?v=9342e66129";

function fast(x,y) {
  const jet=path("M0 -23Q3 -21 4 -8L19 11 19 15 4 10 3 15 9 20 9 23 1 20 0 23 -1 20 -9 23 -9 20 -3 15 -4 10 -19 15 -19 11 -4 -8Q-3 -21 0 -23Z",ink,1.2,"#2d4c66")+
    path("M0 -17V15M-5 -5L-4 9M5 -5L4 9M-6 5L-16 12M6 5L16 12",steel,1);
  return group(jet,x,y,180,.86);
}
function plot(route,dist,show) {
  const x=204-dist*31,west=204-3*31,east=204+2*31;
  const band=show?box(west,0,east-west,210,"#94d1ff20","none",0)+
    line(west,0,west,210,blue,1.3,"6 3")+line(east,0,east,210,blue,1.3,"6 3")+
    arrow(201,77,west+3,77,blue,1.5,5)+arrow(207,77,east-3,77,blue,1.5,5)+
    label(156,69,"3 NM",blue,"middle",15)+label(235,69,"2 NM",blue,"middle",15)+
    fast(133,32)+fast(245,170):"";
  return grid(0,0,360,210,12,7)+mapBackground()+
    line(204,0,204,210,"#a7b4c7",4)+line(204,0,204,210,"#48596b",2.4)+
    path("M198 41L204 51L210 41 M198 185L204 195L210 185",ink,2.5)+
    box(158,10,92,25,shadow,"none",3)+label(204,28,route,ink,"middle",17)+
    band+line(8,119,347,119,shadow,4)+arrow(8,119,347,119,gold,1.5,7)+
    overhead(x,119,66,90)+dot(x,119,3.4,gold,shadow,1)+
    box(9,173,140,27,shadow,"none",4)+label(79,192,dist+" NM west",gold,"middle",16);
}
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"mtr-view","Military routes",210,"Exercise only");
  const route=chips(F.ctrl,["VR1207","IR21"],initial?.route==="IR21"?"IR21":"VR1207",render,{label:"Route"});
  const pos=chips(F.ctrl,[[5,"5 NM west"],[2,"2 NM west"]],2,render,{label:"Your position relative to the line"});
  const brief=chips(F.ctrl,[["map","Chart only"],["detail","Add briefing"]],"map",render,{label:"Sources"});
  function render(){
    const show=brief.value==="detail",dist=pos.value,k=route.value;
    const info=k==="VR1207"?"All segments are at or below 1,500 ft AGL. At 5,500 ft MSL over terrain at 4,300 ft you’re only 1,200 ft up.":
      "Read IR21 as IR021. At least one segment exceeds 1,500 ft AGL. Find the altitudes in use here.";
    const band="This fictional briefing puts training activity up to 3 NM west and 2 NM east of the line.";
    const where=show?dist===2?"Already inside the example width":"2 NM to the example edge":"Does the line give you room?";
    const detail=show?band+" The jets illustrate possible positions. Check timing, width and altitudes with Flight Service.":
      "You’re "+dist+" NM west of the centerline and flying east. How soon could you meet traffic? Add the briefing for this segment.";
    draw(plot(k,dist,show),k+" runs south. You are "+dist+" NM west, heading east. "+detail,where,detail,info);
  }
  render();
  return F;
}
