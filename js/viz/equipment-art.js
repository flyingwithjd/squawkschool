// Visual discrepancies in the 172S Nav III GFC 700 example. The single
// landing/taxi assembly in this example is on the left leading edge.
// Snapshot during a check, not a suggested switch configuration for flight.
import {ink,dim,blue,gold,red,green,line,box,dot,path,label,many,grid,group} from "./plot.js?v=c7741bf882";
import {metal,steel,edge,shadow,bracket,overhead,halo} from "./drafting.js?v=c7741bf882";
import {attitude,screw} from "./instrument-art.js?v=c7741bf882";

const fault=(x,y,r=10)=>dot(x,y,r,shadow,red,1.6)+
  group(path("M-4 -4L4 4M-4 4L4 -4",red,2.3),x,y,0,r/10);
const lamp=(x,y,c)=>halo(x,y,19,c)+dot(x,y,2.1,ink);
const plane=overhead(100,78,192).repeat(2);
function exterior(item){
  // Use the actual wing stations and rudder tip of skyhawk-overhead.png.
  const nav=lamp(176,57,green)+lamp(100,134,ink);
  if(item==="pos")return plane+nav+fault(24,57);
  if(item==="strobe")return plane+
    [24,176].map(x=>many(8,i=>group(line(0,-12,0,-16,steel,1.5),x,57,45*i))+fault(x,57)).join("");
  const reach=item==="land";
  const spread=reach?10:23,top=reach?6:19;
  return plane+path(`M48 48L${53-spread} ${top}Q53 ${top-4} ${53+spread} ${top}L58 48Z`,edge,1,"#172a3a")+
    many(3,i=>line(53,48,53+(i-1)*spread*.62,top+2,steel,1,"3 5"))+fault(53,49);
}
function panel(w,h){
  return box(100-w/2,76-h/2,w,h,"#19283a","#54718d",8)+
    many(4,i=>screw(100+(i%2?1:-1)*(w/2-8),76+(i<2?-1:1)*(h/2-8)));
}
function pfd(){
  return panel(156,114)+box(39,29,122,86,shadow,edge,3)+
    box(67,34,66,37,"#295777","none",0)+box(67,71,66,38,"#76583a","none",0)+
    line(67,71,133,71,ink,1.5)+path("M75 71H88L92 76M108 76L112 71H125",gold,2)+dot(100,71,2,gold)+
    many(3,i=>line(95,45+i*9,105,45+i*9,ink,1)+line(95,80+i*9,105,80+i*9,ink,1))+
    box(133,34,23,75,"#31445a",edge,1)+many(9,i=>line(133,i*8+39,i%2?137:141,i*8+39,ink,1.2))+
    path("M133 71l6 -6h17v12h-17Z",ink,1,shadow)+
    box(44,34,23,75,"#201c24",edge,1)+path("M44 34L67 109M44 109L67 34","#ff745f",3)+
    many(7,i=>box(44+i*16.5,120,12,6,shadow,edge,1));
}
function comm(){
  return panel(155,93)+box(40,44,120,37,"#060e18",edge,3)+
    label(49,68,"COM",dim,"start",14)+path("M89 49L151 76M89 76L151 49","#ff745f",2.5)+
    [53,147].map(x=>dot(x,99,12,shadow,edge,1.6)+dot(x,99,8,"#24384f",steel,1)+line(x,92,x,97,metal,1.6)).join("")+
    box(80,88,40,21,shadow,edge,4)+path("M88 95H112L107 92 M112 102H88L93 105",blue,1.5);
}
const items={
  pos:["Left wingtip","Steady red","Light out"],
  strobe:["Both wingtips","White flash","No strobes"],
  land:["Left wing","Landing beam","Light out"],
  taxi:["Left wing","Taxi beam","Light out"],
  main:["Primary display","Airspeed tape","Red X"],
  ai:["Standby gyro","Attitude","Unreliable"],
  comm:["VHF radio","Two-way voice","None working"]
};

export function discrepancy(item,night=false){
  const [where,what,how]=items[item];
  const art=item==="main"?pfd():item==="ai"?attitude(100,76,23,57)+fault(152,111,13)
    :item==="comm"?comm():exterior(item);
  const markup=box(0,0,360,152,night?"#09101f":"#101f30","none",8)+
    grid(10,9,180,134,9,7)+bracket(10,9,180,134,9,edge)+art+
    label(210,44,where,ink,"start",15)+label(210,70,what,dim,"start",15)+
    line(210,85,343,85,edge,1)+label(210,112,how,red,"start",16);
  return {markup,alt:[where,what,how].join(". ")+"."};
}

// Names match the four checks in §91.213(d)(2). A highlighted source
// is where to look next. Only the separate result can describe disposition.
const sources=["Design","List","Rules","ADs"];
function symbol(i,c){
  switch(i){
    case 0:
      return path("M-25 -15H25 M-25 -19V-11M25 -19V-11 M-21 -17L-25 -15 -21 -13M21 -17L25 -15 21 -13",c,1.2)+
        bracket(-27,-10,54,29,4,steel)+overhead(0,4,54).repeat(2);
    case 1:
      return path("M-19 -18H13L19 -12V18H-19ZM13 -18V-12H19",c,1.4,"#1b3046")+
        box(-14,-10,21,2,c)+box(-14,0,28,6,c+"55","none",0)+
        many(4,j=>line(-14,-5+j*6,14,-5+j*6,j===2?c:steel,1))+
        many(5,j=>line(j?j*5-6:-14,-5,j?j*5-6:-14,13,steel,1));
    case 2:
      return path("M-24 -13V17Q-12 13 0 19Q12 13 24 17V-13Z",steel,1.2,shadow)+
        path("M-22 -16Q-10 -20 0 -13Q10 -20 22 -16V13Q9 9 0 16Q-9 9 -22 13ZM0 -13V16",c,1.4,"#1a3044")+
        label(-11,5,"§",c,"middle",18)+many(5,j=>line(5,-9+j*4,17,-10+j*4,steel,1));
    case 3:
      return box(-21,-16,29,35,"#1b3046",c,3)+box(-13,-19,13,6,steel,c,2)+
        label(-7,3,"AD",c,"middle",14)+line(-16,9,1,9,steel,1)+line(-16,13,-5,13,steel,1)+
        group(path("M-4 14V-6Q-12 -13 -4 -20V-12H4V-20Q12 -13 4 -6V14C4 20 -4 20 -4 14Z",c,1.4,shadow)+dot(0,13,1.4,c),15,1,33);
  }
}
export function evidencePath(step,stop){
  return sources.map((name,i)=>{
    const c=i===step?stop?red:gold:i<step?blue:dim;
    return group((i===step?box(-39,-24,78,76,stop?"#321e24":"#282318",c,7):"")+
      symbol(i,c)+label(0,44,name,c,"middle",16)+
      (i<3?path("M43 -5l5 5 -5 5",i<step?blue:edge,1.6):""),45+90*i,27);
  }).join("");
}
