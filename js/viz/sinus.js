// Simplified frontal section. Pair the location of referred pain with
// a magnified view of the passage, keeping the airway separate from the ear.
import { chips } from "./base.js?v=c7741bf882";
import { weatherWindow,stream } from "./weather-window.js?v=c7741bf882";
import { halo,flip,metal,edge,steel,shadow } from "./drafting.js?v=c7741bf882";
import { path,dot,group,label,many,blue,ink,red,gold } from "./plot.js?v=c7741bf882";

const face=path("M0 6C38 6 71 20 68 85C83 68 87 93 74 118Q72 127 62 126L57 156Q50 176 18 201Q14 204 0 204",metal,1.4,"#1c3045")+
  path("M0 19C30 16 63 35 56 72L62 89L56 113L63 123Q55 126 45 145L43 171L29 179L9 189L0 189",steel,.85,"#112236")+
  path("M52 32L45 42L53 56M63 46L62 69L66 84M76 86Q80 102 66 111L65 122M60 123L42 136L44 154M49 165L56 135M9 195L23 189",edge,.95)+
  path("M8 84Q28 65 51 79Q60 92 49 102C39 112 10 103 8 84Z",steel,1,shadow)+
  path("M11 88Q30 75 47 88Q33 100 11 88Z",metal,1.15,"#35516f")+
  dot(29,87,6,edge,metal,.75)+dot(29,87,3.6,shadow)+dot(27,85,1.15,ink)+
  path("M8 76Q24 61 51 72",metal,2.7)+
  path("M2 76Q5 98 14 119L10 133L2 130Z",steel,1,"#0c1b2a")+
  path("M7 111L16 124Q20 133 11 135L5 136M8 95L10 108",metal,1.25)+
  path("M0 144Q32 143 41 149L38 168Q23 175 0 174M0 181L25 178",edge,.95);
function half(brow,cheek,ache){
  const sinus=c=>c?red:blue;
  return face+
    path("M6 66C2 56 4 38 9 39C12 28 21 29 23 38C35 31 45 41 36 55Q34 60 16 60L9 73Z",sinus(brow),1.6,brow?"#733633":"#164365")+
    path("M8 55Q10 38 18 40M22 45Q30 40 33 45",sinus(brow),1)+
    path("M12 103L28 111Q37 115 49 107Q53 123 38 135L24 140L19 132Q22 113 12 111Z",sinus(cheek),1.6,cheek?"#733633":"#164365")+
    path("M29 116L41 116M23 126L26 135L35 132",sinus(cheek),.9)+
    many(4,i=>group(path("M-4 2L-3 -10L0 -16L3 -10L4 2Q2 4 -4 2Z",ache&&i>1?gold:metal,1,ache&&i>1?"#725022":"#253a4f")+
      path("M-3 -3Q-1 -5 3 -3",steel,.75),4.5+9*i,159-i*.9,-i*4))+
    (ache?halo(28,154,19):"")+
    (brow||cheek?group(path("M-4 -4L4 4M4 -4L-4 4",ink,2.4),brow?9:13,brow?69:107):"");
}
function passage(blocked){
  const wall=path("M-20 -51Q-47 -40 -52 -11L-52 20Q-44 44 -14 51L15 51L17 21L50 21V-21H17L15 -51Z",edge,1.15,"#32465c")+
    path("M-44 -14L-30 -35M-23 -39L-13 -45M-43 17L-23 38M-6 45L-13 43M31 -16H47M26 16H48",steel,1.1);
  const throat=blocked?"Q6 -9 15 -2T36 -9H50V9H36Q19 0 15 2T7 8":"Q9 -10 15 -10H50V10H14Q9 10 7 17";
  return wall+path("M7 -17"+throat+"C2 58 -54 39 -39 -8C-31 -44 3 -49 7 -17Z",blocked?red:blue,1.4,shadow)+
    (blocked?path("M10 -15Q14 -5 37 -11Q15 0 37 12Q9 4 8 16Q16 0 10 -15Z",red,1,"#833932")+
      path("M8 -6L20 6M20 -6L8 6",ink,2.6):
      stream("M50 0H-9Q-25 0 -21 16",[.22,.6,.92],blue));
}
const situations={
  open:["Clear","Open passage","Equal pressure","During descent, cabin pressure rises. Air can enter each sinus through a small opening into the nasal passages."],
  brow:["Brow pain","Frontal sinus","Pain above an eyebrow","Swelling can seal the small opening. The pressure inside the frontal sinus lags behind the cabin, causing intense pain over the brow."],
  cheek:["Toothache","Maxillary sinus","Pain in the cheek or upper teeth","The maxillary sinus sits above the upper teeth. A pressure difference here during descent can feel like a toothache."],
};
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"sinus","Sinus block",226,"AIM 8-1-2");
  const where=chips(F.ctrl,Object.entries(situations).map(([k,[n]])=>[k,n]),initial?.where??"open",render,{label:"Symptom"});
  function render(){
    const k=where.value,blocked=k!=="open",brow=k==="brow",cheek=k==="cheek";
    const [name,loc,title,why]=situations[k];
    const x=brow?106:114,y=brow?49:122,c=blocked?red:blue;
    const portrait=group(flip(half(false,false,false))+half(brow,cheek,cheek),90,4)+
      path(`M${x} ${y}H175L211 96`,c,1.25)+dot(x,y,3,c,shadow,1.1);
    const view=dot(271,102,61,shadow,c,1.3)+group(passage(blocked),271,102);
    draw(portrait+view+label(270,23,loc,ink,"middle",16)+
      label(270,187,blocked?"Swollen shut":"Air enters",c,"middle",16)+
      label(270,211,"During descent",metal),name+". "+loc+". "+why,title,why,
      "Stay on the ground when congested. See a physician if a block doesn’t clear shortly after landing.");
  }
  render();
  return F;
}
