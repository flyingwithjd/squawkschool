// Short visual cues for ground and flight cross-checks. Depict the
// particular component to verify. No cockpit switch sequence is implied.
import {path,box,line,dot,label,group,many,arrow,ink,dim,gold,green,blue,red,bg} from "./plot.js?v=9607af86fd";
import {halo,overhead,aircraft,bearing,metal,steel,edge,shadow,yoke,tailView,hangar,pine} from "./drafting.js?v=9607af86fd";
import {restraints} from "./cockpit-details.js?v=9607af86fd";

const navy="#182c43";
const note=(a,b,c=gold)=>label(203,43,a,ink,"middle",14)+label(203,65,b,c,"middle",14);
const screw=(x,y)=>dot(x,y,2.2,shadow,steel,.8)+line(x-1.25,y+1,x+1.25,y-1,steel,.85);
const panel=(x,y,w,h)=>box(x,y,w,h,navy,edge,5)+
  [y+6,y+h-6].map(c=>screw(x+6,c)+screw(x+w-6,c)).join("");
export const prop=(x,y,angle=25,z=1)=>{
  const blade=path("M-3 -3L-6 -20Q-8 -32 -1 -44Q2 -45 5 -43L4 -22 3 -3Z",metal,1.1,"#26405c")+
    path("M-4 -39L-1 -44Q2 -45 5 -43L4 -38Z",ink,.7,ink)+path("M-4 -18L-2 -30 1 -38",steel,.8);
  return group(blade+group(blade,0,0,180)+dot(0,0,9,navy,metal)+dot(0,0,5,edge,steel)+dot(-2,-2,2,metal),x,y,angle,z);
};
function handprop(i){
  switch(i){
    case 0:return dot(55,50,35,"#0d1b2b",edge)+dot(55,50,29,navy,steel)+
      path("M36 46Q26 33 50 37V44Q34 54 36 46ZM75 46Q84 33 60 37V44Q76 54 75 46Z",steel,1,shadow)+prop(55,50,19)+
      group(path("M-14 -6L-6 -14H6L14 -6V6L6 14H-6L-14 6Z",red,1.5,"#532a29")+box(-6,-6,12,12,red,"none",1),95,72)+
      note("Starter clicks","Stop the attempt",red);
    case 1:return overhead(56,59,117)+path("M21 25Q56 -5 91 25L83 42H29Z",red,1.1,"#a94f3836")+
      line(23,29,89,29,red,2)+dot(56,29,3,red)+
      arrow(90,23,106,14,red,1.7,5)+arrow(22,23,6,14,red,1.7,5)+note("Treat as live","Stay clear",red);
    case 2:return hangar(38,79,2.32)+group(path("M-6 -34Q-23 -22 -9 -12L-7 -8V20A9 9 0 0 0 7 20V-8L9 -12Q23 -22 6 -34V-20L0 -16 -6 -20Z",metal,1.5,"#344e68")+
      path("M-3 -9V12",steel,1.2)+dot(0,20,3.6,shadow,metal),28,49,24,1.14)+
      aircraft(72,76,80).repeat(2)+note("Get help","Instructor and shop");
  }
}

const trim=()=>panel(9,9,53,82)+box(24,14,16,71,bg,steel,5)+
  many(15,j=>line(26,19+4.3*j,38,19+4.3*j,j===7?gold:edge,2))+
  box(44,25,8,50,bg,steel,1)+box(44,44,8,12,green,"none",1)+
  path("M42 50L53 46V54Z",gold,.8,gold)+
  panel(64,9,47,82)+box(75,18,8,63,shadow,edge,2)+
  many(4,j=>line(87,22+j*17,96,22+j*17,j?steel:gold,1.6))+
  path("M70 24V19L91 15 102 17 100 24Z",ink,1,metal)+
  many(3,j=>line(72,22+17*(j+1),80,22+17*(j+1),steel,1.1));
const gas=()=>panel(6,4,106,92)+dot(59,56,33,shadow,steel)+dot(59,56,28,navy,edge)+
  label(59,21,"BOTH",gold,"middle",14)+label(16,61,"L",dim,"middle",13)+label(102,61,"R",dim,"middle",13)+
  path("M51 76V49L59 28 67 49V76Z",gold,1.25,"#453723")+
  path("M59 32L63 44H55Z",gold,.7,gold)+dot(59,56,7,shadow,steel)+screw(59,56)+
  many(3,j=>line(54,67+3*j,64,67+3*j,metal,1));
const altimeter=()=>group(panel(13,5,90,90)+dot(58,50,40,bg,steel,2)+
  many(50,k=>line(...bearing(58,50,7.2*k,37),...bearing(58,50,7.2*k,k%5?34:31),metal,k%5?.8:1.45))+
  many(10,k=>label(...bearing(58,54,36*k,25),String(k),dim,"middle",11.8))+
  line(58,50,58,20,ink,2.2)+line(58,50,69,35,ink,3)+dot(58,50,3,metal,edge)+
  box(75,44,17,11,navy,gold,1)+many(3,j=>line(78+j*5,46,78+j*5,53,ink))+
  dot(20,83,8,shadow,metal)+line(16,85,24,81,steel,1.4),0,-2,0,.81)+
  path("M74 42H92V68",gold,1.2)+box(52,68,59,23,shadow,gold,3)+label(82,85,"29.92",gold,"middle",16);
function cigars(i){
  switch(i){
    case 0:return tailView(57,24,0,.33,1.5,-1.5)+
      arrow(18.4,15,18.4,5,gold,1.3,4)+arrow(95.6,30,95.6,41,gold,1.3,4)+
      yoke(57,73,-21,.79)+path("M71 44Q50 34 28 51",gold,1.2)+path("M27 52L30 45 34 50Z",gold,1,gold)+
      note("Turn yoke left","Left aileron up");
    case 1:return altimeter()+note("New setting","Check altimeter");
    case 2:return gas()+note("172S takeoff","Verify BOTH");
    case 3:return trim()+note("Departure setup","Trim and flaps");
    case 4:return panel(6,8,105,84)+label(58,28,"RPM drop",ink,"middle",14)+
      many(2,j=>label(24,51+j*23,j?"R":"L",dim)+box(36,38+j*23,60,15,shadow,edge,2)+
        box(36,38+j*23,j?46:38,15,"#276b78",blue,2)+label(54,51+j*23,j?"110":"90",ink,"middle",14))+
      note("Compare drops","Check both limits");
    case 5:return group(restraints(true,false),-13,10,0,.373)+note("Seat secured?","Check restraints");
  }
}

const takeoff=()=>path("M0 26H113V90H0Z","none",0,"#102437")+
  many(13,k=>pine(k*9,29,k%2?.47:.38))+hangar(79,33,.79)+
  path("M51 29H65L109 92H7Z",steel,1,"#243447")+
  many(6,k=>{
    const a=67/(1+.63*k),b=67/(1+.63*(k+.45));
    return path(`M${58-a*.028} ${28+a}H${58+a*.028}L${58+b*.028} ${28+b}H${58-b*.028}Z`,ink,.45,ink);
  })+aircraftPanel();
const aircraftPanel=()=>path("M0 87Q56 73 113 87V100H0Z",metal,1.25,shadow)+
  box(38,84,38,13,navy,steel,3)+many(5,k=>line(42+k*7.4,87,42+k*7.4,k===2?95:91,k===2?gold:dim,1.3));
function lca(i){
  switch(i){
    case 0:return tailView(57,48,0,.32)+halo(5,44,28,red)+halo(109,44,28,green)+halo(57,36,22,red)+
      path("M17 64L6 84H108L97 64",edge,.9)+many(4,k=>line(57,65+k*k*2,57,66+k*k*2+k,dim,1))+
      note("Exterior lights","Avoid glare");
    case 1:return panel(6,16,105,69)+box(14,25,89,30,shadow,edge,2)+
      label(34,45,"ALT",green,"middle",15)+label(75,46,"1200",ink,"middle",18)+
      many(4,j=>box(18+j*13,63,10,10,bg,steel,1))+dot(90,68,10,bg,steel)+line(90,61,90,65,metal,2)+
      note("Confirm code","Altitude reporting");
    case 2:return takeoff()+note("Before takeoff","Verify clearance");
  }
}

const mixture=()=>panel(12,7,92,86)+dot(58,50,37,shadow,edge)+dot(58,50,32,"#672f2a",red)+
  many(16,n=>group(path("M-3 -24L-2 -33H2L3 -24Z","#fd977c",.7,"#ad5640"),58,50,22.5*n))+
  dot(58,50,23,"#922f28","#ffc0a9",1.3)+dot(58,50,12,"#58261e",metal)+dot(58,50,8,"#883b2d",red)+
  path("M53 46Q58 42 63 46",ink,1.1);
function gumps(i){
  switch(i){
    case 0:return panel(8,8,101,84)+
      many(2,j=>label(35+j*47,30,j?"R":"L",ink)+box(17+j*47,36,36,42,bg,steel,2)+
        box(20+j*47,j?57:45,30,j?18:30,"#285171",blue,1)+
        many(5,k=>line(18+j*47,40+8.3*k,(k%2?22:26)+j*47,40+8.3*k,metal)))+
      note("Enough to go around?","Check selection");
    case 1:return panel(13,7,91,86)+label(58,27,"GEAR",metal)+
      [[58,43],[37,69],[79,69]].map(([x,y])=>dot(x,y,12,bg,steel)+dot(x,y,7,green,"#c8fff0",1.4)+
        path(`M${x-4} ${y}l3 3 5 -6`,"#124434",1.65)).join("")+note("Retractable gear","Down and locked");
    case 2:return mixture()+note("Mixture","Use the POH setting");
    case 3:return prop(58,50,41)+note("Fixed pitch","No blue control");
    case 4:return group(restraints(true,false),-13,10,0,.373)+note("Before landing","Belts and switches");
  }
}
export const flightChecks={handprop,cigars,lca,gumps};
