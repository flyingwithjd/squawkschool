// A cue to recognize after opening a card or answering a situation.
// Draw in the left 114 units. Reserve the right side for the two-line takeaway.
import {ink,gold,dim,bg,blue,red,green,group,path,box,line,dot,many,label,arrow,cloud} from "./plot.js?v=c7741bf882";
import {metal,edge,steel,shadow,overhead,aircraft,hangar,mast,pine,bearing,halo} from "./drafting.js?v=c7741bf882";
import {profile} from "./pilot-profile.js?v=c7741bf882";
import {river,town,hills,runwayIcon} from "./map-ink.js?v=c7741bf882";

const navy="#182c43";
const note=(a,b,c=gold)=>label(203,43,a,ink,"middle",14)+label(203,65,b,c,"middle",14);
const clock=(x,y,z=1,h=10,m=10,c=gold)=>group(
  dot(0,0,31,shadow,edge,3)+dot(0,0,27,navy,metal,1.2)+
  many(12,j=>line(...bearing(0,0,j*30,j%3?20:17),...bearing(0,0,j*30,24),dim,j%3?1.3:2))+
  line(0,0,...bearing(0,0,h*30+m*.5,13),ink,3.3)+line(0,0,...bearing(0,0,m*6,21),c,2.3)+dot(0,0,3,c,shadow),x,y,0,z);
const phone=(x,y,z=1)=>group(
  box(-24,-39,48,78,navy,steel,7)+box(-20,-34,40,67,shadow,edge,4)+line(-6,-30,6,-30,steel,1.5)+
  line(-8,29,8,29,steel,1.3)+
  path("M-16 -21H13V-3H-8L-14 2V-3H-16Z",steel,.9,"#244364")+
  line(-11,-15,6,-15,ink,1.5)+line(-11,-10,1,-10,dim,1.5)+
  path("M-9 6H16V18H14V22L9 18H-9Z",gold,.8,"#3d3223")+
  many(3,j=>dot(-3+j*6,12,1.5,gold)),x,y,0,z);
const sock=(x,y,z=1)=>group(
  line(0,-39,0,0,dim,1.75)+line(-5,0,5,0,steel,2)+dot(0,-41,2,gold)+
  path("M0 -35L10 -42V-29Z",steel,.9)+path("M10 -42L42 -34V-29H10Z",gold,1.1,"#bc6c32")+
  path("M16 -40L22 -39V-29H16ZM29 -37L35 -36V-29H29Z",ink,.65,ink)+line(10,-42,10,-29,metal,1.5),x,y,0,z);
function pave(i){
  switch(i){
    case 0:return profile(30,54,.55,{headset:true})+
      box(61,19,48,58,navy,steel)+box(61,24,48,9,edge)+
      many(5,k=>line(65,39+k*8,105,39+k*8,steel,.8))+
      path("M81 33V71M95 33V71",steel,.9)+path("M66 37l3 -2 4 1 5 -1M84 36h7m7 0h5",gold,1.3)+
      note("Pilot logbook","Little recent flying");
    case 1:return aircraft(58,34,104,0,false)+
      line(9,68,108,68,steel,1.6)+box(24,64,53,8,"#29504f",green,1)+
      path("M91 65L85 55H97Z",gold,1,gold)+many(9,k=>line(10+k*12,73,10+k*12,77,steel))+
      label(91,91,"CG",gold,"middle",13)+note("Loaded airplane","CG beyond aft limit");
    case 2:return mast(89,73,1.85)+mast(72,73,1.02)+hangar(37,73,.94)+
      sock(15,73,1.1)+line(5,73,111,73,steel)+path("M25 24H62M14 17H35",blue,.9)+arrow(32,17,56,17,blue,1.6,5)+
      note("Airport conditions","Towers and wind");
    case 3:return phone(43,50)+clock(84,59,.9,11,52)+note("Friends waiting","Time pressure");
  }
}
export const decisions={pave};
